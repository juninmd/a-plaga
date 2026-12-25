import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Só o suficiente do DOM para os menus: eventos, classes e filhos (o projeto não usa jsdom)
class FakeEl extends EventTarget {
  hiddenClasses = new Set<string>();
  classList = {
    toggle: (c: string, on?: boolean) => {
      const next = on ?? !this.hiddenClasses.has(c);
      if (next) this.hiddenClasses.add(c);
      else this.hiddenClasses.delete(c);
      return next;
    },
  };
  textContent = "";
  className = "";
  children: FakeEl[] = [];
  set innerHTML(_: string) {
    this.children = [];
  }
  appendChild(c: FakeEl) {
    this.children.push(c);
  }
  querySelector() {
    return this;
  }
  click() {
    this.dispatchEvent(new Event("click"));
  }
}

const els = new Map<string, FakeEl>();
const el = (id: string) => {
  if (!els.has(id)) els.set(id, new FakeEl());
  return els.get(id)!;
};

vi.stubGlobal("document", { getElementById: el, createElement: () => new FakeEl(), pointerLockElement: null });
vi.mock("../src/client/audio", () => ({ audio: { buy() {} } }));

const { setupShop, toggleShop } = await import("../src/client/shop");
const { setupScore, toggleScore } = await import("../src/client/hud");
const { state } = await import("../src/client/state");

describe("menus fecham sem teclado", () => {
  beforeEach(() => {
    els.clear();
    state.id = 1;
    state.team = "human";
    state.ui.shopOpen = false;
    state.ui.scoreOpen = false;
    setupShop();
    setupScore();
  });

  it("o ✕ fecha o menu de compra", () => {
    toggleShop(true);
    el("shop-close").click();
    expect(state.ui.shopOpen).toBe(false);
    expect(el("shop").hiddenClasses.has("hidden")).toBe(true);
  });

  it("tocar fora do cartão fecha o menu de compra", () => {
    toggleShop(true);
    el("shop").click();
    expect(state.ui.shopOpen).toBe(false);
  });

  it("o voltar sai da categoria sem fechar e só aparece dentro dela", () => {
    toggleShop(true);
    expect(el("shop-back").hiddenClasses.has("hidden")).toBe(true);
    el("shop-list").children[0].click();
    expect(el("shop-title").textContent).toBe("PISTOLAS");
    expect(el("shop-back").hiddenClasses.has("hidden")).toBe(false);
    el("shop-back").click();
    expect(state.ui.shopOpen).toBe(true);
    expect(el("shop-title").textContent).toBe("COMPRAR");
  });

  it("o placar fecha no ✕ e no toque fora", () => {
    toggleScore(true);
    el("score-close").click();
    expect(state.ui.scoreOpen).toBe(false);
    toggleScore(true);
    el("scoreboard").click();
    expect(state.ui.scoreOpen).toBe(false);
  });

  it("os botões existem na página, com nome para leitor de tela", () => {
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    for (const id of ["shop-back", "shop-close", "score-close"]) expect(html).toMatch(new RegExp(`<button id="${id}"[^>]*aria-label="`));
  });
});
