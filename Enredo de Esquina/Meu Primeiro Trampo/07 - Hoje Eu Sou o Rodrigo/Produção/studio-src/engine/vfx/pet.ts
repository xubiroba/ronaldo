// Story props that need their own shape: a blocky dog, a left sneaker, printed papers (banknote, power bill, sale sign)
// and a burst of dirt. Same contract as the other effects: everything is a pure function of the local frame.
//   motion  "keys": [{ f, pos:[x,y,z], rot:[x,y,z] deg, s, arc: height of the jump that ENDS on this key, ease }]
//           "show": [first, last] local frames the object is visible
//           "hand": { actor, side: "L"|"R", off:[x,y,z] }  -> the object rides that hand (see programs/reel.ts)
import * as THREE from "three";
import { ease, evalTrack } from "../core/ease";
import { hash01 } from "../core/rng";
import { vfx, type Vfx } from "./index";

const d2r = Math.PI / 180;
type MKey = { f: number; pos?: number[]; rot?: number[]; s?: number; arc?: number; ease?: string };

const mover = (obj: THREE.Object3D, p: Record<string, any>) => {
  const keys = (p.keys ?? [{ f: 0, pos: p.pos ?? [0, 0, 0] }]) as MKey[];
  let pos = keys[0].pos ?? p.pos ?? [0, 0, 0], rot = keys[0].rot ?? [0, 0, 0], s = keys[0].s ?? 1;
  const full = keys.map((k) => ({ ...k, pos: (pos = k.pos ?? pos), rot: (rot = k.rot ?? rot), s: (s = k.s ?? s) }));
  return (f: number) => {
    let a = full[0], b = full[0], u = 0;
    for (let i = 1; i < full.length; i++) {
      if (f <= full[i - 1].f) break;
      a = full[i - 1]; b = full[i];
      u = ease(b.ease ?? "easeOutCubic", Math.min(1, (f - a.f) / Math.max(1, b.f - a.f)));
    }
    const lerp = (x: number, y: number) => x + (y - x) * u;
    const lin = b.f > a.f ? Math.min(1, Math.max(0, (f - a.f) / (b.f - a.f))) : 0;
    obj.position.set(lerp(a.pos[0], b.pos[0]), lerp(a.pos[1], b.pos[1]) + 4 * (b.arc ?? 0) * lin * (1 - lin), lerp(a.pos[2], b.pos[2]));
    obj.rotation.set(lerp(a.rot[0], b.rot[0]) * d2r, lerp(a.rot[1], b.rot[1]) * d2r, lerp(a.rot[2], b.rot[2]) * d2r, "YXZ");
    obj.scale.setScalar(lerp(a.s, b.s));
    if (p.show) obj.visible = f >= p.show[0] && f <= p.show[1];
  };
};

const std = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const box = (parent: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};
const group = (parent: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };

// ---------------------------------------------------------------- the left sneaker
// Seen from above with the toe toward +Z. The inner side of a left foot is -X: it has the arch (a hollow) and the long
// big-toe corner; the outer side (+X) slopes away from the toe. Both copies use this one shape, never mirrored.
// A big "E" (esquerdo) on the toe cap makes "two left shoes" readable on a phone.
type Pt = [number, number];
const SOLE: Pt[][] = [
  [[0, -1.15]],
  [[-0.3, -1.18], [-0.5, -0.95], [-0.46, -0.62]],
  [[-0.4, -0.35], [-0.18, -0.2], [-0.24, 0.08]],
  [[-0.32, 0.36], [-0.68, 0.4], [-0.68, 0.78]],
  [[-0.68, 1.18], [-0.46, 1.36], [-0.2, 1.32]],
  [[0.24, 1.22], [0.6, 0.86], [0.64, 0.44]],
  [[0.68, 0.08], [0.46, -0.3], [0.48, -0.65]],
  [[0.52, -0.98], [0.32, -1.14], [0, -1.15]],
];
const outline = (k: number) => {
  const s = new THREE.Shape();
  s.moveTo(SOLE[0][0][0] * k, SOLE[0][0][1] * k);
  for (const [a, b, c] of SOLE.slice(1)) s.bezierCurveTo(a[0] * k, a[1] * k, b[0] * k, b[1] * k, c[0] * k, c[1] * k);
  return s;
};
const extrude = (shape: THREE.Shape, h: number, y: number, m: THREE.Material, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 16 });
  g.rotateX(Math.PI / 2); g.translate(0, y + h, 0);
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
};
export const sneaker = (color = "#e8342a") => {
  const g = new THREE.Group(), body = std(color, { emissive: new THREE.Color(color), emissiveIntensity: 0.1 }), white = std("#fbf7ee", { emissive: new THREE.Color("#fbf7ee"), emissiveIntensity: 0.12 }), dark = std("#2a1a1e");
  g.add(extrude(outline(1.06), 0.24, 0.0, white, 0.03), extrude(outline(0.94), 0.32, 0.28, body, 0.09));
  const cap = new THREE.Shape();                                          // white toe cap, following the same curve
  cap.moveTo(-0.55, 0.55); cap.bezierCurveTo(-0.72, 1.12, -0.5, 1.28, -0.2, 1.24); cap.bezierCurveTo(0.22, 1.15, 0.55, 0.85, 0.57, 0.46);
  cap.bezierCurveTo(0.2, 0.3, -0.25, 0.34, -0.55, 0.55);
  g.add(extrude(cap, 0.12, 0.66, white, 0.04));
  const E = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(128, 128, (c) => text(c, "E", 64, 70, 122, "#1d1420")) }));
  E.rotation.set(-Math.PI / 2, Math.PI, 0, "YXZ"); E.position.set(-0.1, 0.835, 0.76); g.add(E);
  const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.47, 0.5, 24), body);
  heel.position.set(0.0, 0.8, -0.62); heel.scale.z = 1.12; heel.castShadow = true; g.add(heel);
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 24), dark);
  hole.position.set(0.0, 1.06, -0.64); hole.scale.z = 1.2; g.add(hole);
  box(g, 0.46, 0.22, 0.62, body, -0.01, 0.72, -0.02);                      // instep
  for (let i = 0; i < 3; i++) box(g, 0.56, 0.07, 0.09, white, -0.02, 0.86, -0.22 + i * 0.2).rotation.y = i % 2 ? -0.22 : 0.22; // crossed laces
  const stripe = box(g, 0.07, 0.15, 0.9, white, 0.6, 0.46, -0.1); stripe.rotation.set(0.3, 0.1, 0);
  return g;
};
vfx.add("shoe", (p) => {
  const holder = new THREE.Group(), g = sneaker(p.color);
  holder.add(g);
  const move = mover(holder, p);
  return { object: holder, update: move };
});

// ---------------------------------------------------------------- printed papers
const canvasTex = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};
const text = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color: string, maxW?: number) => {
  c.fillStyle = color; c.font = `900 ${size}px "Arial Black", Arial, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(s, x, y, maxW);
};
const PAPERS: Record<string, { size: [number, number]; px: [number, number]; back: string; draw: (c: CanvasRenderingContext2D) => void }> = {
  note10: {
    size: [2.4, 1.2], px: [800, 400], back: "#d8636a",
    draw: (c) => {
      c.fillStyle = "#ef8a86"; c.fillRect(0, 0, 800, 400);
      c.strokeStyle = "#8c1f33"; c.lineWidth = 22; c.strokeRect(24, 24, 752, 352);
      c.fillStyle = "#fbd9cf"; c.beginPath(); c.ellipse(400, 200, 235, 140, 0, 0, Math.PI * 2); c.fill();
      text(c, "R$10", 400, 190, 170, "#8c1f33", 440);
      text(c, "DEZ REAIS", 400, 304, 46, "#8c1f33");
      for (const [x, y] of [[100, 95], [700, 305]]) text(c, "10", x, y, 80, "#8c1f33");
    },
  },
  bill: {
    size: [2.2, 2.9], px: [660, 870], back: "#e9e4d6",
    draw: (c) => {
      c.fillStyle = "#fffdf4"; c.fillRect(0, 0, 660, 870);
      c.fillStyle = "#ffd21f"; c.fillRect(0, 0, 660, 300);
      text(c, "CONTA", 330, 85, 128, "#14121a", 600);
      text(c, "DE LUZ", 330, 215, 128, "#14121a", 600);
      c.fillStyle = "#14121a"; c.beginPath();
      [[80, 335], [150, 335], [115, 410], [160, 410], [75, 520], [100, 435], [55, 435]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.fill();
      text(c, "VENCE 15/12", 405, 375, 50, "#4a4652");
      text(c, "R$ 187,40", 405, 465, 74, "#c01f28", 420);
      c.fillStyle = "#b9b4c0"; for (let i = 0; i < 4; i++) c.fillRect(60, 560 + i * 40, i === 3 ? 340 : 540, 14);
      c.fillStyle = "#14121a"; let x = 60; for (let i = 0; x < 600; i++) { const w = 4 + ((i * 7) % 11); c.fillRect(x, 735, w, 95); x += w + 5 + ((i * 3) % 6); }
      c.strokeStyle = "#14121a"; c.lineWidth = 12; c.strokeRect(6, 6, 648, 858);
    },
  },
  sale: {
    size: [5.4, 2.4], px: [900, 400], back: "#9a6a3c",
    draw: (c) => {
      c.fillStyle = "#fff6da"; c.fillRect(0, 0, 900, 400);
      c.strokeStyle = "#c8201c"; c.lineWidth = 40; c.strokeRect(20, 20, 860, 360);
      text(c, "VENDE-SE", 450, 208, 158, "#c8201c", 800);
    },
  },
};
vfx.add("paper", (p) => {
  const kind = PAPERS[p.kind as string];
  if (!kind) throw new Error(`unknown paper "${p.kind}"`);
  const [w, h] = kind.size, t = p.kind === "sale" ? 0.16 : 0.025;
  const face = new THREE.MeshBasicMaterial({ map: canvasTex(kind.px[0], kind.px[1], kind.draw), color: new THREE.Color().setScalar(p.glow ?? 0.93) });
  const edge = std(kind.back);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), [edge, edge, edge, edge, face, edge]);
  mesh.castShadow = true;
  const holder = new THREE.Group(); holder.add(mesh);
  const move = mover(holder, p);
  return { object: holder, update: move };
});

// ---------------------------------------------------------------- flying dirt
vfx.add("dirt", (p, seed) => {
  const g = new THREE.Group(), n = p.count ?? 26, f0 = p.f0 ?? 0, life = p.life ?? 18, size = p.size ?? 0.2;
  const cols = ["#5a3a22", "#6e4a2c", "#43291a"].map((c) => std(c));
  const bits = Array.from({ length: n }, (_, i) => {
    const m = box(g, size, size, size, cols[i % 3], 0, -9, 0);
    m.scale.setScalar(0.5 + hash01(i * 5 + 1, seed));
    return m;
  });
  const [x, y, z] = p.pos ?? [0, 0, 0], speed = p.speed ?? 0.22, up = p.up ?? 0.32, grav = p.gravity ?? 0.032;
  return {
    object: g,
    update: (f) => bits.forEach((m, i) => {
      const t = f - f0 - hash01(i * 11, seed) * (p.spread ?? 3);
      const a = hash01(i * 3 + 7, seed) * Math.PI * 2, v = speed * (0.35 + hash01(i * 13 + 2, seed));
      const vy = up * (0.5 + hash01(i * 17 + 5, seed));
      const yy = y + vy * t - 0.5 * grav * t * t;
      m.visible = t >= 0 && t < life * 2 && yy > -0.2;
      m.position.set(x + Math.cos(a) * v * Math.min(t, life), yy, z + Math.sin(a) * v * Math.min(t, life) * 0.6);
      m.rotation.set(t * 0.3 + i, t * 0.2, 0);
    }),
  };
});

// ---------------------------------------------------------------- the dog
// Faces +Z, paws at y = 0, about 3 studs tall. "pose": [{ f, v: { headYaw, headPitch, headRoll, bodyPitch, earL, earR,
// tail (wag amount 0..1), dig (0..1 front paws scratching), lookX, lookY, lids (0..1) }, ease }], "dirty": earth on the muzzle
vfx.add("dog", (p) => {
  const root = new THREE.Group();
  const fur = std("#d99a45"), light = std("#f6dcae"), ear = std("#6a3d20"), black = std("#1c1418", { roughness: 0.4 }), white = std("#ffffff", { emissive: new THREE.Color("#ffffff"), emissiveIntensity: 0.18 });
  const body = group(root, 0, 1.45, 0);
  box(body, 1.5, 1.3, 2.3, fur, 0, 0, -0.1);
  box(body, 1.0, 0.9, 0.2, light, 0, -0.15, 1.08);
  box(body, 1.56, 0.22, 0.3, std(p.collar ?? "#1f8a80"), 0, 0.55, 0.85);
  const legs = [[-0.48, 0.75], [0.48, 0.75], [-0.48, -0.95], [0.48, -0.95]].map(([x, z]) => {
    const hip = group(root, x, 1.1, z);
    box(hip, 0.46, 1.1, 0.5, fur, 0, -0.55, 0); box(hip, 0.5, 0.24, 0.62, light, 0, -0.98, 0.08);
    return hip;
  });
  const tail = group(body, 0, 0.45, -1.2);
  box(tail, 0.34, 1.0, 0.34, fur, 0, 0.4, -0.12).rotation.x = -0.35;
  const head = group(body, 0, 0.75, 1.0);
  box(head, 1.7, 1.45, 1.35, fur, 0, 0.55, 0.1);
  box(head, 1.0, 0.68, 0.75, light, 0, 0.22, 1.05);
  box(head, 0.46, 0.3, 0.2, black, 0, 0.5, 1.46);
  box(head, 0.5, 0.07, 0.04, black, 0, 0.07, 1.44);
  const ears = [-1, 1].map((sx) => {
    const g = group(head, sx * 0.82, 1.22, 0.0);
    box(g, 0.3, 1.15, 0.78, ear, sx * 0.14, -0.45, 0);
    return g;
  });
  const eyes = [-1, 1].map((sx) => {
    const g = group(head, sx * 0.4, 0.85, 0.79);
    box(g, 0.44, 0.46, 0.05, white, 0, 0, 0);
    const pupil = box(g, 0.21, 0.25, 0.04, black, 0, 0, 0.04);
    const lid = box(g, 0.5, 0.5, 0.05, fur, 0, 0.48, 0.07);
    box(g, 0.5, 0.1, 0.1, ear, 0, 0.33, 0.05);
    return { pupil, lid };
  });
  if (p.dirty) {
    const mud = std("#7a4a24", { roughness: 1 }), wet = std("#4a2c16", { roughness: 1 });
    // clods of earth: [x, y, z, size]  on the light muzzle, around the nose, one on the brow
    [[-0.36, 0.5, 1.46, 0.26], [-0.2, 0.62, 1.5, 0.2], [0.34, 0.3, 1.46, 0.3], [0.2, 0.2, 1.47, 0.18], [0.42, 0.52, 1.44, 0.17], [-0.34, 0.14, 1.45, 0.17], [0.04, 0.7, 1.47, 0.18], [0.14, 0.76, 1.2, 0.2], [-0.4, 0.66, 1.0, 0.18],
     [0.54, 1.22, 0.79, 0.16], [-0.1, -0.12, 1.2, 0.16], [0.0, 0.56, 1.58, 0.14]].forEach(([x, y, z, w], i) => { box(head, w * 0.85, w * 0.72, w * 0.5, i % 3 ? mud : wet, x, y, z).rotation.z = i * 0.9; });
    for (const x of [-0.48, 0.48]) box(legs[x < 0 ? 0 : 1], 0.54, 0.3, 0.66, mud, 0, -0.99, 0.1);
  }
  const keys = (p.pose ?? []) as { f: number; v: Record<string, number>; ease?: string }[];
  const channels = [...new Set(keys.flatMap((k) => Object.keys(k.v)))];
  const move = mover(root, p);
  return {
    object: root,
    update: (f) => {
      move(f);
      const v: Record<string, number> = {};
      for (const c of channels) v[c] = evalTrack(keys.filter((k) => c in k.v).map((k) => ({ f: k.f, v: k.v[c], ease: k.ease ?? "easeOutCubic" })), f);
      const g = (c: string, d = 0) => v[c] ?? d;
      head.rotation.set(g("headPitch") * d2r, g("headYaw") * d2r, g("headRoll") * d2r, "YXZ");
      body.rotation.x = g("bodyPitch") * d2r;
      body.position.y = 1.45 - Math.max(0, g("bodyPitch")) * 0.012 + Math.sin(f * 0.16) * 0.02;
      ears[0].rotation.z = -g("earL", 12) * d2r; ears[1].rotation.z = g("earR", 12) * d2r;
      tail.rotation.z = Math.sin(f * 0.75) * 0.55 * g("tail");
      legs[0].rotation.x = Math.sin(f * 1.15) * 0.75 * g("dig") - 0.25 * g("dig");
      legs[1].rotation.x = -Math.sin(f * 1.15) * 0.75 * g("dig") - 0.25 * g("dig");
      for (const e of eyes) {
        e.pupil.position.set(g("lookX") * 0.11, -g("lookY") * 0.1, 0.04);
        const lids = g("lids");
        e.lid.visible = lids > 0.02; e.lid.scale.y = lids; e.lid.position.y = 0.25 - 0.25 * lids;
      }
    },
  } as Vfx;
});
