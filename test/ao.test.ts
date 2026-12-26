import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { castsNoOcclusion } from "../src/client/render/ao";

describe("oclusão de ambiente", () => {
  it("ignora brilhos e aura, mantém o que é sólido", () => {
    expect(castsNoOcclusion(new THREE.Sprite())).toBe(true);
    expect(castsNoOcclusion(new THREE.Mesh(new THREE.SphereGeometry(), new THREE.MeshBasicMaterial({ depthWrite: false })))).toBe(true);
    expect(castsNoOcclusion(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()))).toBe(false);
    expect(castsNoOcclusion(new THREE.Group())).toBe(false);
  });
});
