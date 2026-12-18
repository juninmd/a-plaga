import { join, normalize, sep } from "node:path";

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".bin": "application/octet-stream",
  ".wasm": "application/wasm",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".wav": "audio/wav",
};

/** Content-Type de um arquivo estático pelo sufixo; binário como fallback. */
export function mimeType(filePath: string): string {
  const dot = filePath.lastIndexOf(".");
  return (dot >= 0 ? MIME[filePath.slice(dot).toLowerCase()] : undefined) ?? "application/octet-stream";
}

/** Resolves a request path inside `root`; null when it escapes (a sibling such as `dist-server` shares the `dist` prefix). */
export function resolveInside(root: string, requestPath: string): string | null {
  const file = normalize(join(root, requestPath));
  return file === root || file.startsWith(root + sep) ? file : null;
}

/** Decoded pathname of a request URL; null when it is malformed (bad %-escape, NUL byte) and must get a 400, not a 500. */
export function decodeRequestPath(rawUrl: string): string | null {
  try {
    const path = decodeURIComponent(new URL(rawUrl, "http://localhost").pathname);
    return path.includes("\0") ? null : path;
  } catch {
    return null;
  }
}
