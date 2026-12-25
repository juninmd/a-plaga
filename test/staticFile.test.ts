import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { brotliDecompressSync, gunzipSync } from "node:zlib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { StaticFiles, cacheControl, pickEncoding } from "../src/server/staticFile";

const JS = "export const praga = 1;\n".repeat(400);
let dir: string;
let js: string;

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "a-plaga-"));
  js = join(dir, "index-CXWfUeUy.js");
  writeFileSync(js, JS);
  writeFileSync(join(dir, "photo.jpg"), Buffer.alloc(4096, 7));
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("cache e compressão dos arquivos do cliente", () => {
  it("comprime texto no formato que o navegador aceita", async () => {
    const files = new StaticFiles();
    const br = await files.respond(js, "/assets/index-CXWfUeUy.js", { "accept-encoding": "gzip, deflate, br" });
    expect(br.headers["content-encoding"]).toBe("br");
    expect(brotliDecompressSync(br.body!).toString()).toBe(JS);
    expect(br.headers["content-length"]).toBe(String(br.body!.length));
    const gz = await files.respond(js, "/assets/index-CXWfUeUy.js", { "accept-encoding": "gzip" });
    expect(gunzipSync(gz.body!).toString()).toBe(JS);
    const plain = await files.respond(js, "/assets/index-CXWfUeUy.js", {});
    expect(plain.headers["content-encoding"]).toBeUndefined();
    expect(plain.body!.toString()).toBe(JS);
    expect(plain.headers.vary).toBe("accept-encoding");
  });

  it("não recomprime imagem", async () => {
    const r = await new StaticFiles().respond(join(dir, "photo.jpg"), "/textures/photo.jpg", { "accept-encoding": "br" });
    expect(r.headers["content-encoding"]).toBeUndefined();
    expect(r.body!.length).toBe(4096);
  });

  it("responde 304 sem corpo quando o navegador já tem o arquivo", async () => {
    const files = new StaticFiles();
    const { headers } = await files.respond(js, "/x.js", {});
    const again = await files.respond(js, "/x.js", { "if-none-match": headers.etag });
    expect(again.status).toBe(304);
    expect(again.body).toBeUndefined();
  });

  it("um arquivo novo no mesmo caminho troca o ETag", async () => {
    const files = new StaticFiles();
    const file = join(dir, "index.html");
    writeFileSync(file, "<p>antes</p>");
    const a = await files.respond(file, "/index.html", {});
    writeFileSync(file, "<p>depois do deploy</p>");
    const b = await files.respond(file, "/index.html", { "if-none-match": a.headers.etag });
    expect(b.status).toBe(200);
    expect(b.body!.toString()).toContain("depois");
  });

  it("só os nomes com hash ficam em cache sem revalidar", () => {
    expect(cacheControl("/assets/three-Cd3GzS1k.js")).toContain("immutable");
    for (const p of ["/index.html", "/models/characters/soldier.glb", "/assets/logo.png"]) expect(cacheControl(p)).toBe("no-cache");
  });

  it("respeita q=0", () => {
    expect(pickEncoding("br;q=0, gzip")).toBe("gzip");
    expect(pickEncoding("gzip;q=0")).toBe("identity");
    expect(pickEncoding(undefined)).toBe("identity");
  });
});
