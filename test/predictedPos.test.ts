import { describe, expect, it } from "vitest";
import { predictedPos, setPredictedPos } from "../src/client/predictedPos";

describe("posição prevista do jogador", () => {
  it("reutiliza o buffer e reflete o último frame", () => {
    expect(predictedPos()).toBeNull();
    setPredictedPos(1, 2, 3);
    const first = predictedPos()!;
    expect(first).toEqual({ x: 1, y: 2, z: 3 });
    setPredictedPos(4, 5, 6);
    expect(predictedPos()).toBe(first);
    expect(first).toEqual({ x: 4, y: 5, z: 6 });
  });
});
