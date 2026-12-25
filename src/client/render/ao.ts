import * as THREE from "three";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";

/** Brilhos, chamas e etiquetas não têm volume: no passe de normais do AO viravam placas opacas (quadrados pretos nas paredes). */
export function castsNoOcclusion(o: THREE.Object3D): boolean {
  if (o instanceof THREE.Sprite) return true;
  return o instanceof THREE.Mesh && !Array.isArray(o.material) && (o.material as THREE.Material).depthWrite === false;
}

/** GTAO que ignora o que não escreve profundidade. */
export class SolidAOPass extends GTAOPass {
  private hidden: THREE.Object3D[] = [];

  override render(...args: Parameters<GTAOPass["render"]>) {
    this.scene.traverse((o) => {
      if (o.visible && castsNoOcclusion(o)) this.hidden.push(o);
    });
    for (const o of this.hidden) o.visible = false;
    super.render(...args);
    for (const o of this.hidden) o.visible = true;
    this.hidden.length = 0;
  }
}
