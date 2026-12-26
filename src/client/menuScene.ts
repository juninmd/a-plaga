import { worldX, worldZ } from "../shared/map";
import type { PlayerState } from "../shared/protocol";

// ===== Cenário vivo do menu: a câmera passeia pelo mapa de verdade enquanto a horda patrulha =====
// Funções puras (tempo → câmera/horda); o main.ts só repassa ao renderer. Os figurantes usam ids negativos:
// o primeiro snapshot do servidor não os contém, então o próprio laço de limpeza os remove ao entrar na partida.

interface Point {
  x: number;
  y: number;
  z: number;
}

interface Shot {
  from: Point;
  to: Point;
  /** Para onde a câmera olha no começo e no fim do plano. */
  lookFrom: Point;
  lookTo: Point;
  /** Saída da horda e direção em que ela anda (vetor unitário no plano XZ). */
  horde: { x: number; z: number; dirX: number; dirZ: number };
}

const at = (col: number, row: number, y: number): Point => ({ x: worldX(col), y, z: worldZ(row) });

/** Duração de cada plano e do corte (escurece e volta), em segundos. */
export const SHOT_SECONDS = 16;
export const CUT_SECONDS = 0.7;

// A mira fica à esquerda da horda: o painel do menu ocupa esse lado da tela e os zumbis aparecem no lado livre.
const SHOTS: Shot[] = [
  // Praça do T spawn, onde a infecção começa
  { from: at(18.6, 21.3, 1.6), to: at(18.2, 21.35, 1.3), lookFrom: at(13, 21.75, 1.8), lookTo: at(13, 21.7, 1.7), horde: { x: worldX(15.1), z: worldZ(21.1), dirX: 1, dirZ: 0 } },
  // Long: a rua mais comprida do mapa, com a horda subindo na direção da câmera
  { from: at(23.3, 13.2, 1.5), to: at(23.2, 13.5, 1.25), lookFrom: at(23.55, 18, 1.75), lookTo: at(23.5, 18, 1.6), horde: { x: worldX(22.5), z: worldZ(16.5), dirX: 0, dirZ: -1 } },
  // Mid
  { from: at(12.6, 4.2, 1.5), to: at(12.75, 4.5, 1.25), lookFrom: at(13.15, 9, 1.75), lookTo: at(13.1, 9, 1.6), horde: { x: worldX(12.1), z: worldZ(7.4), dirX: 0, dirZ: -1 } },
];

const HORDE: { classId: string; scale: number; color: number; side: number; back: number; speed: number }[] = [
  { classId: "classic", scale: 1, color: 0x4caf50, side: 0.2, back: 0, speed: 0.62 },
  { classId: "tank", scale: 1.3, color: 0x8d6e63, side: -1.9, back: 2.6, speed: 0.55 },
  { classId: "runner", scale: 1, color: 0xffb300, side: 1.9, back: 1.7, speed: 0.7 },
  { classId: "smoker", scale: 1, color: 0x7cb342, side: 1.1, back: 5.2, speed: 0.58 },
  { classId: "spitter", scale: 1, color: 0x26a69a, side: -1.0, back: 6.4, speed: 0.6 },
];

export interface MenuCamera extends Point {
  yaw: number;
  pitch: number;
  /** 0 = imagem limpa, 1 = tela preta (corte entre planos). */
  cut: number;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function shotAt(time: number): { shot: Shot; local: number } {
  const index = Math.floor(time / SHOT_SECONDS) % SHOTS.length;
  return { shot: SHOTS[index], local: time % SHOT_SECONDS };
}

export function menuCamera(time: number): MenuCamera {
  const { shot, local } = shotAt(time);
  const t = local / SHOT_SECONDS;
  const x = mix(shot.from.x, shot.to.x, t);
  const y = mix(shot.from.y, shot.to.y, t);
  const z = mix(shot.from.z, shot.to.z, t);
  const dx = mix(shot.lookFrom.x, shot.lookTo.x, t) - x;
  const dy = mix(shot.lookFrom.y, shot.lookTo.y, t) - y;
  const dz = mix(shot.lookFrom.z, shot.lookTo.z, t) - z;
  const edge = Math.min(local, SHOT_SECONDS - local);
  return { x, y, z, yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)), cut: Math.max(0, 1 - edge / CUT_SECONDS) };
}

/** Figurantes do plano atual. `walking` falso (movimento reduzido) deixa a horda parada. */
export function menuHorde(time: number, walking = true): PlayerState[] {
  const { shot, local } = shotAt(time);
  const { x, z, dirX, dirZ } = shot.horde;
  return HORDE.map((h, i) => {
    const walked = walking ? local * h.speed : 0;
    return {
      id: -100 - i,
      name: "",
      team: "zombie",
      classId: h.classId,
      pos: { x: x + dirX * (walked - h.back) - dirZ * h.side, y: 0, z: z + dirZ * (walked - h.back) + dirX * h.side },
      yaw: Math.atan2(-dirX, -dirZ),
      pitch: 0,
      hp: 1,
      maxHp: 1,
      alive: true,
      speedMult: 1,
      scale: h.scale,
      color: h.color,
      isBoss: false,
      weapon: "",
      abilityReady: false,
      ammo: 0,
      reserve: 0,
      kills: 0,
      infections: 0,
      deaths: 0,
      streak: 0,
      armor: 0,
      invisible: false,
      reloading: false,
      crouching: false,
      speed: walking ? h.speed * 2 : 0,
      vel: { x: 0, y: 0, z: 0 },
    };
  });
}
