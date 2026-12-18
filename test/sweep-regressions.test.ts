import { describe, expect, it } from "vitest";
import { Game } from "../src/server/game";
import { botBrain } from "../src/server/bots";
import { damage } from "../src/server/combat";
import { dropAmmoPack, updatePickups } from "../src/server/abilities";
import { createEntity, setTime, shootRay } from "../src/server/physics";
import { MAP, worldX, worldZ } from "../src/shared/map";
import { BALANCE, HUMAN_CLASSES, ZOMBIE_CLASSES } from "../src/shared/balance";
import { mimeType } from "../src/server/staticPath";

class FakeCtx {
  send() {}
}

function gameWithPlayers(n: number): Game {
  const g = new Game();
  for (let i = 0; i < n; i++) g.addPlayer(`P${i}`, new FakeCtx());
  return g;
}

const MID = { x: worldX(12), z: worldZ(13) };

describe("sweep regressions — combate", () => {
  it("não acerta alvo atrás do atirador", () => {
    const shooter = createEntity(1, "s", HUMAN_CLASSES[0], "human", true);
    const target = createEntity(2, "t", ZOMBIE_CLASSES[0], "zombie", true);
    shooter.pos = { x: MID.x, y: 0, z: MID.z };
    target.pos = { x: MID.x, y: 0, z: MID.z + 5 };
    const res = shootRay({ x: MID.x, y: 1.6, z: MID.z }, { x: 0, y: 0, z: -1 }, [shooter, target], shooter.id, 100);
    expect(res.hit).toBe(false);
  });

  it("morte por queda não vira kill/infecção creditada a si mesma", () => {
    const g = gameWithPlayers(1);
    setTime(100);
    const e = g.players[0];
    e.spawnProtectUntil = 0;
    e.hp = 1;
    const ap = g.getAp(e.id);
    damage(g, e, e, 999, false, 0);
    expect(e.alive).toBe(false);
    expect(e.kills).toBe(0);
    expect(e.infections).toBe(0);
    expect(g.getAp(e.id)).toBe(ap);
  });

  it("explosão do boomer credita o boomer, não o humano que atirou", () => {
    const g = gameWithPlayers(3);
    setTime(100);
    const h1 = g.players[0];
    const boomer = g.players[1];
    const victim = g.players[2];
    boomer.team = "zombie";
    g.applyClass(boomer, "boomer");
    boomer.alive = true;
    boomer.hp = boomer.maxHp;
    boomer.spawnProtectUntil = 0;
    boomer.pos = { x: 0, y: 0, z: 0 };
    victim.team = "human";
    victim.alive = true;
    victim.hp = 10;
    victim.spawnProtectUntil = 0;
    victim.pos = { x: 1, y: 0, z: 0 };
    h1.team = "human";
    h1.alive = true;
    h1.spawnProtectUntil = 0;
    h1.pos = { x: 10, y: 0, z: 0 };

    damage(g, boomer, h1, 99999, false, 0);
    expect(victim.alive).toBe(false);
    expect(victim.team).toBe("zombie");
    expect(h1.kills).toBe(1);
    expect(boomer.kills).toBe(1);
  });
});

describe("sweep regressions — mundo e rounds", () => {
  it("um ammo pack é consumido por um único jogador no mesmo tick", () => {
    const g = gameWithPlayers(2);
    setTime(100);
    const [a, b] = g.players;
    a.pos = { x: 0, y: 0, z: 0 };
    b.pos = { x: 0, y: 0, z: 0 };
    a.reserve = 0;
    b.reserve = 0;
    const before = g.getAp(a.id) + g.getAp(b.id);
    dropAmmoPack(g, { x: 0, y: 0, z: 0 });
    updatePickups(g);
    const gained = g.getAp(a.id) + g.getAp(b.id) - before;
    expect(g.pickups.length).toBe(0);
    expect(gained).toBe(10);
  });

  it("spawn de novo round restaura o maxHp da classe", () => {
    const g = gameWithPlayers(1);
    setTime(0);
    const e = g.players[0];
    e.preferredClass = "assault";
    e.maxHp = 100 + BALANCE.lastHumanBonusHp;
    e.hp = e.maxHp;
    g.spawnAtRandom(e);
    expect(e.maxHp).toBe(100);
    expect(e.hp).toBe(100);
  });

  it("orçamento de A* é isolado entre salas", () => {
    const makeRoom = () => {
      const g = new Game(botBrain);
      const human = g.addPlayer("H", new FakeCtx());
      g.ensureBots();
      const bots = g.players.filter((p) => p.isBot);
      for (const b of bots) {
        b.team = "zombie";
        g.applyClass(b, "classic");
        b.alive = true;
        b.pos = { x: MAP.zombieSpawns[0].pos.x, y: 0, z: MAP.zombieSpawns[0].pos.z };
      }
      g.players.find((p) => p.id === human)!.pos = { x: MAP.spawns[0].pos.x, y: 0, z: MAP.spawns[0].pos.z };
      g.serverTime = 5;
      setTime(5);
      return { g, bots };
    };
    const roomA = makeRoom();
    const roomB = makeRoom();
    for (const b of roomA.bots.slice(0, 4)) botBrain.think(b, roomA.g);
    const firstB = roomB.bots[0];
    botBrain.think(firstB, roomB.g);
    expect(firstB.botState?.path?.length ?? 0).toBeGreaterThan(0);
  });
});

describe("sweep regressions — HTTP estático", () => {
  it("serve content-type correto para texturas, gltf e bin", () => {
    expect(mimeType("/textures/brick.jpg")).toBe("image/jpeg");
    expect(mimeType("/models/props/Barrel_01/Barrel_01.gltf")).toBe("model/gltf+json");
    expect(mimeType("/models/props/Barrel_01/Barrel_01.bin")).toBe("application/octet-stream");
  });
});
