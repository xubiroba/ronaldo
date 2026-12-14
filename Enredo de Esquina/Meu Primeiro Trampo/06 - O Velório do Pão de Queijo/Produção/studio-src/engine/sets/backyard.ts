// A quiet home backyard: grass, a plank fence, soft bushes, a house corner, and a bed of earth with a dug hole.
// The background is kept low in contrast so that what stands on the bed reads on a phone screen.
import * as THREE from "three";
import { hash01 } from "../core/rng";
import { noiseCanvas, toTexture } from "../tex/textures";

export type BackyardParams = { fenceZ: number; bed: [number, number] | null; hole: boolean; grass: string; fence: string };
export const BACKYARD_DEFAULTS: BackyardParams = { fenceZ: -9, bed: [0, 0], hole: true, grass: "#7da863", fence: "#b99a72" };

export const buildBackyard = (scene: THREE.Scene, p: BackyardParams, seed: number) => {
  const std = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, ...o });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
    const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true; scene.add(mesh); return mesh;
  };
  const textured = (dark: string, light: string, rep: number, s: number) =>
    std("#ffffff", { map: toTexture(noiseCanvas({ size: 512, seed: s, dark, light, baseCells: 24, octaves: 5, contrast: 1.5, grain: 0.5 }), [rep, rep]) });
  const ground = add(new THREE.PlaneGeometry(300, 300), textured("#5f8a4c", p.grass, 22, seed + 1), 0, 0, 0, false);
  ground.rotation.x = -Math.PI / 2;
  const shades = [p.fence, "#a98a64", "#c4a67e"].map((c) => std(c));
  for (let i = -22; i <= 22; i++) {
    const h = 6.2 + hash01(i + 40, seed) * 0.35;
    add(new THREE.BoxGeometry(1.18, h, 0.3), shades[(i + 66) % 3], i * 1.25, h / 2, p.fenceZ);
    add(new THREE.BoxGeometry(0.84, 0.5, 0.3), shades[(i + 66) % 3], i * 1.25, h + 0.2, p.fenceZ);
  }
  for (const y of [1.4, 4.8]) add(new THREE.BoxGeometry(60, 0.45, 0.2), std("#92744f"), 0, y, p.fenceZ + 0.22);
  const leaf = ["#4f7f48", "#639456", "#417040"].map((c) => std(c));
  for (let i = 0; i < 26; i++) {
    const x = -15 + (i / 25) * 30 + (hash01(i * 3, seed) - 0.5) * 1.5, r = 0.55 + hash01(i * 7 + 1, seed) * 0.75;
    add(new THREE.IcosahedronGeometry(r, 1), leaf[i % 3], x, r * 0.6, p.fenceZ + 1.2 + hash01(i * 11, seed) * 0.5);
  }
  for (let i = 0; i < 70; i++) {                                        // tufts and a few small flowers in the grass
    const x = (hash01(i * 5 + 2, seed) - 0.5) * 22, z = p.fenceZ + 2 + hash01(i * 9 + 4, seed) * 16;
    if (p.bed && Math.abs(x - p.bed[0]) < 4.6 && Math.abs(z - p.bed[1]) < 3.6) continue;
    add(new THREE.ConeGeometry(0.11, 0.35 + hash01(i, seed) * 0.3, 4), leaf[i % 3], x, 0.18, z, false);
    if (i % 9 === 0) add(new THREE.BoxGeometry(0.2, 0.2, 0.2), std(i % 2 ? "#f4e27a" : "#f2f0ea"), x + 0.3, 0.3, z, false);
  }
  if (!p.bed) return;
  const [bx, bz] = p.bed;
  const soil = add(new THREE.CircleGeometry(3.6, 36), textured("#4e3220", "#8a603c", 3, seed + 5), bx, 0.012, bz, false);
  soil.rotation.x = -Math.PI / 2; soil.scale.set(1.15, 0.8, 1);
  const clod = ["#6e4a2c", "#5a3a22", "#80583a"].map((c) => std(c));
  if (p.hole) {
    const pit = add(new THREE.CircleGeometry(1.15, 28), new THREE.MeshBasicMaterial({ color: "#1a0e08" }), bx, 0.03, bz, false);
    pit.rotation.x = -Math.PI / 2; pit.scale.y = 0.72;
    for (let i = 0; i < 34; i++) {                                      // the rim of dug earth
      const a = (i / 34) * Math.PI * 2, s = 0.24 + hash01(i * 13, seed) * 0.28, back = Math.sin(a) < 0 ? 1.25 : 0.75;
      add(new THREE.BoxGeometry(s, s * back, s), clod[i % 3], bx + Math.cos(a) * 1.3, s * 0.3, bz + Math.sin(a) * 0.95).rotation.set(i, i * 2, i * 3);
    }
  }
  for (let i = 0; i < 30; i++) {
    const a = hash01(i * 17, seed) * Math.PI * 2, d = 1.8 + hash01(i * 19 + 3, seed) * 1.8, s = 0.09 + hash01(i * 23, seed) * 0.16;
    add(new THREE.BoxGeometry(s, s, s), clod[i % 3], bx + Math.cos(a) * d * 1.1, s / 2, bz + Math.sin(a) * d * 0.75, false).rotation.set(i, i, 0);
  }
};
