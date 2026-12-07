import { describe, expect, it } from "vitest";
import { Game } from "../src/server/game";

class FakeCtx {
  messages: unknown[] = [];
  send(m: unknown) {
    this.messages.push(m);
  }
}

// Compras de itens são por round: o que foi comprado no round anterior não bloqueia o seguinte.
describe("Game — compras por round", () => {
  it("permite recomprar o mesmo item no round seguinte", () => {
    const g = new Game();
    const id = g.addPlayer("Eu", new FakeCtx());
    g.ap.set(id, 100);

    // O modo sorteado pode infectar o jogador; forçamos humano para isolar a regra de compra.
    g.startRound();
    const e = g.players.find((p) => p.id === id)!;
    e.team = "human";
    g.buyItem(e, "medkit");
    expect(g.owned.get(id)!.has("medkit")).toBe(true);
    expect(g.getAp(id)).toBe(80);

    g.startRound();
    e.team = "human";
    g.buyItem(e, "medkit");
    expect(g.getAp(id)).toBe(60);
    expect(g.owned.get(id)!.has("medkit")).toBe(true);
  });
});
