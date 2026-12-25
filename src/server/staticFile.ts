import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { promisify } from "node:util";
import { brotliCompress, constants, gzip } from "node:zlib";
import { mimeType } from "./staticPath.js";

const brotli = promisify(brotliCompress);
const gz = promisify(gzip);

type Encoding = "br" | "gzip" | "identity";

export interface StaticResponse {
  status: 200 | 304;
  headers: Record<string, string>;
  body?: Buffer;
}

interface Entry {
  mtimeMs: number;
  size: number;
  body: Buffer;
  etag: string;
  /** Versões comprimidas, feitas uma vez por arquivo; a promessa evita comprimir em dobro em pedidos simultâneos. */
  packed: Map<Encoding, Promise<Buffer>>;
}

/** Texto e malha (GLB, .bin) comprimem bem; JPEG, PNG e WOFF2 já vêm comprimidos. */
const COMPRESSIBLE = /^(text\/|application\/json|application\/octet-stream|image\/svg\+xml|model\/)/;
const MIN_BYTES = 1024;

/** Nomes gerados pelo Vite em `assets/` têm o hash do conteúdo; os demais (modelos, texturas, HTML) são revalidados. */
export function cacheControl(requestPath: string): string {
  return /^\/assets\/.+-[\w-]{8}\.\w+$/.test(requestPath) ? "public, max-age=31536000, immutable" : "no-cache";
}

/** Melhor codificação que o cliente aceita; `q=0` recusa. */
export function pickEncoding(accept: string | undefined): Encoding {
  const accepted = new Set<string>();
  for (const part of (accept ?? "").toLowerCase().split(",")) {
    const [name, ...params] = part.split(";").map((s) => s.trim());
    if (name && !params.some((p) => /^q=0(\.0*)?$/.test(p))) accepted.add(name);
  }
  return accepted.has("br") ? "br" : accepted.has("gzip") ? "gzip" : "identity";
}

function matches(ifNoneMatch: string | undefined, etag: string): boolean {
  if (!ifNoneMatch) return false;
  return ifNoneMatch.split(",").some((t) => t.trim() === "*" || t.trim().replace(/^W\//, "") === etag.replace(/^W\//, ""));
}

/** Serve os arquivos do cliente com ETag, cache e compressão, guardando o resultado na memória. */
export class StaticFiles {
  private readonly entries = new Map<string, Entry>();

  async respond(
    file: string,
    requestPath: string,
    req: { "accept-encoding"?: string | string[]; "if-none-match"?: string },
  ): Promise<StaticResponse> {
    const entry = await this.load(file);
    const type = mimeType(file);
    const headers: Record<string, string> = { "content-type": type, "cache-control": cacheControl(requestPath), etag: entry.etag };
    const canPack = COMPRESSIBLE.test(type) && entry.body.length >= MIN_BYTES;
    if (canPack) headers.vary = "accept-encoding";
    if (matches(req["if-none-match"], entry.etag)) return { status: 304, headers };

    const encoding = canPack ? pickEncoding(String(req["accept-encoding"] ?? "")) : "identity";
    const body = encoding === "identity" ? entry.body : await this.pack(entry, encoding);
    if (encoding !== "identity") headers["content-encoding"] = encoding;
    headers["content-length"] = String(body.length);
    return { status: 200, headers, body };
  }

  private async load(file: string): Promise<Entry> {
    const { mtimeMs, size } = await stat(file);
    const known = this.entries.get(file);
    if (known && known.mtimeMs === mtimeMs && known.size === size) return known;
    const body = await readFile(file);
    // Fraco (W/): o mesmo ETag vale para as versões comprimidas e para a original
    const etag = `W/"${createHash("sha1").update(body).digest("base64url")}"`;
    const entry: Entry = { mtimeMs, size, body, etag, packed: new Map() };
    this.entries.set(file, entry);
    return entry;
  }

  private pack(entry: Entry, encoding: "br" | "gzip"): Promise<Buffer> {
    let out = entry.packed.get(encoding);
    if (!out) {
      out =
        encoding === "br"
          ? brotli(entry.body, { params: { [constants.BROTLI_PARAM_QUALITY]: 9, [constants.BROTLI_PARAM_SIZE_HINT]: entry.body.length } })
          : gz(entry.body);
      entry.packed.set(encoding, out);
      out.catch(() => entry.packed.delete(encoding));
    }
    return out;
  }
}
