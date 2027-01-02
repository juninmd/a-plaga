import { describe, expect, it } from "vitest";
import { esc } from "../src/client/hud";

describe("esc (HTML de nome vindo de outro jogador)", () => {
  it("escapa aspas: esc() também é usado dentro de atributos", () => {
    expect(esc('x" onmouseover="alert(1)')).toBe(
      "x&quot; onmouseover=&quot;alert(1)",
    );
    expect(esc("o'clock")).toBe("o&#39;clock");
  });

  it("continua escapando &, < e > sem duplicar o & das entidades", () => {
    expect(esc("<b>A & B</b>")).toBe("&lt;b&gt;A &amp; B&lt;/b&gt;");
    expect(esc("Jogador")).toBe("Jogador");
  });
});
