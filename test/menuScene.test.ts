import { describe, expect, it } from "vitest";
import { CUT_SECONDS, menuCamera, menuHorde, SHOT_SECONDS } from "../src/client/menuScene";
import { MAP, pointInsideBox } from "../src/shared/map";

const LOOP = SHOT_SECONDS * 3;
const times = Array.from({ length: LOOP * 4 }, (_, i) => i / 4);

describe("cenário vivo do menu", () => {
  it("a câmera nunca atravessa parede, caixote ou plataforma", () => {
    for (const t of times) {
      const c = menuCamera(t);
      expect(MAP.boxes.some((b) => pointInsideBox(b, c.x, c.y, c.z)), `t=${t}`).toBe(false);
    }
  });

  it("escurece só na troca de plano", () => {
    expect(menuCamera(SHOT_SECONDS).cut).toBe(1);
    expect(menuCamera(SHOT_SECONDS / 2).cut).toBe(0);
    expect(menuCamera(SHOT_SECONDS - CUT_SECONDS / 2).cut).toBeCloseTo(0.5);
  });

  it("a horda anda em chão livre e fica sempre à frente da câmera", () => {
    for (const t of times) {
      const c = menuCamera(t);
      for (const z of menuHorde(t)) {
        const inside = MAP.boxes.some((b) => pointInsideBox(b, z.pos.x, 1, z.pos.z));
        expect(inside, `${z.classId} t=${t} x=${z.pos.x} z=${z.pos.z}`).toBe(false);
        const ahead = -Math.sin(c.yaw) * (z.pos.x - c.x) - Math.cos(c.yaw) * (z.pos.z - c.z);
        expect(ahead, `${z.classId} t=${t}`).toBeGreaterThan(1.5);
      }
    }
  });

  it("usa ids negativos (o primeiro snapshot remove os figurantes) e não mostra nome", () => {
    const ids = menuHorde(0).map((z) => z.id);
    expect(ids.every((id) => id < -1)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(menuHorde(0).every((z) => z.name === "")).toBe(true);
  });

  it("com movimento reduzido a horda fica parada", () => {
    expect(menuHorde(9, false).map((z) => z.pos)).toEqual(menuHorde(1, false).map((z) => z.pos));
    expect(menuHorde(9, false).every((z) => z.speed === 0)).toBe(true);
  });
});
