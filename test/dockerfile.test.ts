import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const dockerfile = readFileSync(join(__dirname, "..", "Dockerfile"), "utf8");
const server = readFileSync(join(__dirname, "..", "src", "server", "index.ts"), "utf8");

// Último estágio (FROM ...) = imagem que vai para produção.
const runtime = dockerfile.slice(dockerfile.lastIndexOf("\nFROM "));
const joined = runtime.replace(/\\\n\s*/g, " ");

describe("Dockerfile (imagem de runtime)", () => {
  it("declara HEALTHCHECK no estágio final", () => {
    expect(joined).toMatch(/^HEALTHCHECK\s/m);
  });

  it("o HEALTHCHECK bate na rota /health que o servidor expõe, na porta de PORT", () => {
    const line = joined.split("\n").find((l) => l.startsWith("HEALTHCHECK")) ?? "";
    expect(line).toContain("/health");
    expect(line).toContain("process.env.PORT");
    expect(server).toContain('path === "/health"');
  });

  it("o HEALTHCHECK usa só o Node (node:alpine não tem curl)", () => {
    const line = joined.split("\n").find((l) => l.startsWith("HEALTHCHECK")) ?? "";
    expect(line).toMatch(/CMD \["node",|CMD node /);
    expect(line).not.toMatch(/\b(curl|wget)\b/);
  });

  it("não leva devDependencies para a imagem final", () => {
    expect(dockerfile).toMatch(/npm prune --omit=dev/);
  });
});
