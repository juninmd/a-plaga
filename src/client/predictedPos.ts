import type { Vec3 } from "../shared/protocol";

// Posição do jogador local já prevista (o radar acompanha o frame, não o snapshot de 20 Hz).
// Reutiliza o mesmo objeto para não alocar a 60 fps; consumidores leem na hora.
const current: Vec3 = { x: 0, y: 0, z: 0 };
let ready = false;

export function setPredictedPos(x: number, y: number, z: number) {
  current.x = x;
  current.y = y;
  current.z = z;
  ready = true;
}
export function predictedPos(): Vec3 | null {
  return ready ? current : null;
}
