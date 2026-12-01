/* =====================================================================
   3D DIORAMA — hero scene + project cover stills (Three.js)
   Style: clean isometric product render. Rounded blocks, soft sun
   shadows + hemisphere light, ACES tone mapping, GTAO ambient occlusion.
   Palette follows the site: off-white, greys, near-black, one slate accent.
   ===================================================================== */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const C = {
  paper: 0xF4F3EF, white: 0xFFFFFF, g1: 0xE4E2DC, g2: 0xCBC9C2, g3: 0x9C9A94, g4: 0x62615C,
  ink: 0x2E2E2C, black: 0x1B1A19, acc: 0x3F5A73, accLt: 0x9DB3C8, skin: 0xF3D5C3,
  blush: 0xEBB5AA, lip: 0xB8746C, screen: 0x2A2B2A, leaf: 0x7E9381, metal: 0xD9D7D0
};
const EXPOSURE = 1.05;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- small helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutBack = (p) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
const easeOutCubic = (p) => 1 - Math.pow(1 - p, 3);
function seeded(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const matCache = new Map();
function M(color, o = {}) {
  const key = color + "|" + (o.r ?? 0.6) + "|" + (o.m ?? 0) + "|" + (o.side || 0);
  if (!o.unique && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, roughness: o.r ?? 0.6, metalness: o.m ?? 0, side: o.side || THREE.FrontSide });
  if (o.e) { m.emissive = new THREE.Color(color); m.emissiveIntensity = o.e; }
  if (!o.unique) matCache.set(key, m);
  return m;
}
function mesh(geo, mat) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; }
function at(o, x = 0, y = 0, z = 0) { o.position.set(x, y, z); return o; }
function rot(o, x = 0, y = 0, z = 0) { o.rotation.set(x, y, z); return o; }
function grp(...kids) { const g = new THREE.Group(); kids.forEach((k) => g.add(k)); return g; }
function box(w, h, d, color, o = {}) {
  const r = Math.min(o.rad ?? Math.min(w, h, d) * 0.24, Math.min(w, h, d) / 2 - 1e-4);
  return mesh(new RoundedBoxGeometry(w, h, d, o.seg ?? 3, r), o.mat || M(color, o));
}
function cyl(rt, rb, h, color, o = {}) { return mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 28), o.mat || M(color, o)); }
function sph(r, color, o = {}) { return mesh(new THREE.SphereGeometry(r, o.seg ?? 24, Math.round((o.seg ?? 24) * 0.75)), o.mat || M(color, o)); }
function tor(r, t, color, arc = Math.PI * 2, o = {}) { return mesh(new THREE.TorusGeometry(r, t, 12, 48, arc), o.mat || M(color, o)); }
/* a bar between two points (for line charts, links) */
function bar(a, b, t, color, o = {}) {
  const v = new THREE.Vector3().subVectors(b, a), len = v.length();
  const m = box(len + t, t, t, color, { rad: t * 0.45, ...o });
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), v.normalize());
  return m;
}
function extrude(shape, depth, color, o = {}) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: depth * 0.3, bevelSize: depth * 0.3, bevelSegments: 3, curveSegments: 24 });
  g.center();
  return mesh(g, M(color, o));
}

/* ---------- scene context: animation hooks ---------- */
function Ctx() { return { anims: [], pops: [] }; }
function pop(ctx, obj, delay) {
  ctx.pops.push({ obj, delay, y: obj.position.y, s: obj.scale.clone() });
  return obj;
}
function runPops(ctx, t) {
  for (const p of ctx.pops) {
    const k = clamp((t - p.delay) / 0.6);
    const s = Math.max(0.0001, easeOutBack(k));
    p.obj.scale.set(p.s.x * s, p.s.y * s, p.s.z * s);
    p.obj.position.y = p.y - (1 - easeOutCubic(k)) * 0.9;
    p.obj.visible = k > 0;
  }
}

/* =====================================================================
   PROPS
   ===================================================================== */

/* SCG extruder: motor, coupling, gearbox, heated barrel, hopper, die, cutter */
function extruder(ctx) {
  const g = new THREE.Group();
  g.add(at(box(2.75, 0.16, 0.66, C.g4), 0.2, 0.08, 0));
  const motor = at(box(0.5, 0.46, 0.5, C.g3), -0.85, 0.39, 0);
  g.add(motor);
  for (let i = 0; i < 3; i++) g.add(at(box(0.53, 0.035, 0.54, C.g4, { rad: 0.012 }), -0.85, 0.27 + i * 0.12, 0));
  const spin = at(new THREE.Group(), -0.53, 0.42, 0);
  const disc = rot(cyl(0.15, 0.15, 0.08, C.ink), 0, 0, Math.PI / 2);
  spin.add(disc, at(box(0.09, 0.27, 0.05, C.g1, { rad: 0.02 }), 0, 0, 0), at(box(0.09, 0.05, 0.27, C.g1, { rad: 0.02 }), 0, 0, 0));
  g.add(spin);
  ctx.anims.push((t) => { spin.rotation.x = t * 5; });
  g.add(at(box(0.38, 0.52, 0.56, C.g2), -0.28, 0.42, 0));
  const barrel = rot(cyl(0.12, 0.12, 1.3, C.metal, { r: 0.35, m: 0.6 }), 0, 0, Math.PI / 2);
  g.add(at(barrel, 0.55, 0.48, 0));
  for (let i = 0; i < 4; i++) {
    const x = 0.12 + i * 0.3;
    g.add(at(rot(cyl(0.155, 0.155, 0.13, C.ink), 0, 0, Math.PI / 2), x, 0.48, 0));
    const led = at(sph(0.03, C.accLt, { unique: true, e: 0.2 }), x, 0.48, 0.16);
    g.add(led);
    ctx.anims.push((t) => { led.material.emissiveIntensity = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 3 - i * 0.9)); });
  }
  g.add(at(box(0.14, 0.32, 0.3, C.g3), 0.25, 0.27, 0), at(box(0.14, 0.32, 0.3, C.g3), 0.95, 0.27, 0));
  // hopper + pellets
  g.add(at(box(0.16, 0.14, 0.16, C.g2), 0.02, 0.64, 0));
  const hop = at(cyl(0.25, 0.08, 0.36, C.white, { seg: 24 }), 0.02, 0.88, 0);
  g.add(hop, at(tor(0.25, 0.025, C.g2), 0.02, 1.06, 0));
  g.children[g.children.length - 1].rotation.x = Math.PI / 2;
  const rnd = seeded(7);
  for (let i = 0; i < 7; i++) {
    const p = sph(0.035, i % 3 ? C.white : C.accLt, { seg: 10 });
    const ox = (rnd() - 0.5) * 0.18, oz = (rnd() - 0.5) * 0.18, ph = rnd();
    g.add(p);
    ctx.anims.push((t) => {
      const k = (t * 0.7 + ph) % 1;
      p.position.set(0.02 + ox * (1 - k), 1.55 - k * 0.6, oz * (1 - k));
      p.scale.setScalar(k > 0.92 ? (1 - k) / 0.08 : 1);
    });
  }
  // die, strand, cutter with spinning blade
  g.add(at(box(0.14, 0.24, 0.24, C.g4), 1.24, 0.48, 0));
  const strand = at(rot(cyl(0.022, 0.022, 0.24, C.white), 0, 0, Math.PI / 2), 1.43, 0.48, 0);
  g.add(strand);
  g.add(at(box(0.3, 0.42, 0.36, C.g2), 1.68, 0.37, 0));
  const blade = at(new THREE.Group(), 1.68, 0.42, 0.19);
  blade.add(rot(cyl(0.11, 0.11, 0.025, C.ink), Math.PI / 2, 0, 0), at(box(0.2, 0.03, 0.035, C.accLt, { rad: 0.01 }), 0, 0, 0.02));
  g.add(blade);
  ctx.anims.push((t) => { blade.rotation.z = -t * 7; strand.scale.y = 1 + 0.06 * Math.sin(t * 9); });
  // control panel with blinking lights
  const panel = at(box(0.36, 0.56, 0.08, C.white), -0.45, 0.44, -0.42);
  g.add(panel);
  [C.acc, C.g3, C.accLt].forEach((c, i) => {
    const l = at(sph(0.035, c, { unique: true, e: 0.3 }), -0.55 + i * 0.1, 0.6, -0.37);
    g.add(l);
    ctx.anims.push((t) => { l.material.emissiveIntensity = ((t * 1.6 + i * 0.37) % 1) < 0.5 ? 0.9 : 0.1; });
  });
  g.add(at(box(0.24, 0.12, 0.02, C.screen, { rad: 0.008 }), -0.45, 0.4, -0.375));
  return g;
}

/* Monitor with a live dashboard: KPI tiles, bars, donut */
function dashboard(ctx, opt = {}) {
  const g = new THREE.Group();
  g.add(at(box(0.62, 0.06, 0.42, C.g2), 0, 0.03, 0));
  g.add(at(box(0.09, 0.6, 0.09, C.g3), 0, 0.33, -0.05));
  const mon = at(new THREE.Group(), 0, 1.02, 0);
  rot(mon, -0.06, 0, 0);
  mon.add(box(1.7, 1.06, 0.09, C.ink, { rad: 0.04 }));
  mon.add(at(box(1.58, 0.94, 0.02, C.screen, { rad: 0.01 }), 0, 0, 0.046));
  const z = 0.065;
  mon.add(at(box(1.44, 0.05, 0.012, C.g4, { rad: 0.005 }), 0, 0.39, z));
  [C.g1, C.g1, C.accLt].forEach((c, i) => mon.add(at(box(0.42, 0.18, 0.03, c, { rad: 0.012 }), -0.49 + i * 0.49, 0.22, z)));
  const bars = [];
  for (let i = 0; i < 7; i++) {
    const b = box(0.1, 1, 0.035, i === 6 ? C.acc : C.g2, { rad: 0.015 });
    mon.add(at(b, -0.66 + i * 0.13, 0, z));
    bars.push(b);
  }
  ctx.anims.push((t) => bars.forEach((b, i) => {
    const h = 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(t * (opt.still ? 0 : 1.4) + i * 0.85 + 1));
    b.scale.y = h; b.position.y = -0.4 + h / 2;
  }));
  mon.add(at(rot(tor(0.13, 0.045, C.g4), 0, 0, 0), 0.5, -0.18, z));
  const donut = at(tor(0.13, 0.05, C.white, Math.PI * 1.35), 0.5, -0.18, z + 0.008);
  mon.add(donut);
  ctx.anims.push((t) => { donut.rotation.z = opt.still ? 0.6 : t * 0.8; });
  mon.add(at(box(0.3, 0.035, 0.012, C.g4, { rad: 0.006 }), 0.5, -0.38, z));
  g.add(mon);
  return g;
}

/* Tablet with a checklist that ticks itself */
function tablet(ctx, opt = {}) {
  const g = new THREE.Group();
  g.add(at(box(0.9, 0.12, 0.26, C.g3), 0, 0.06, 0.25));
  const tab = at(new THREE.Group(), 0, 0.5, -0.02);
  rot(tab, -0.95, 0, 0);
  tab.add(box(0.92, 1.2, 0.06, C.ink, { rad: 0.03 }));
  tab.add(at(box(0.82, 1.08, 0.015, C.white, { rad: 0.006 }), 0, 0, 0.032));
  tab.add(at(box(0.42, 0.06, 0.012, C.ink, { rad: 0.005 }), -0.16, 0.44, 0.042));
  for (let i = 0; i < 4; i++) {
    const y = 0.26 - i * 0.22, warn = opt.warn && i === 2;
    tab.add(at(box(0.13, 0.13, 0.02, warn ? C.g2 : C.g1, { rad: 0.02 }), -0.28, y, 0.045));
    tab.add(at(box(0.4 - i * 0.04, 0.045, 0.012, C.g2, { rad: 0.005 }), 0.06 - i * 0.02, y, 0.042));
    const tick = at(new THREE.Group(), -0.28, y, 0.06);
    tick.add(at(rot(box(0.07, 0.028, 0.02, C.acc, { rad: 0.008 }), 0, 0, -0.8), -0.022, -0.01, 0));
    tick.add(at(rot(box(0.12, 0.028, 0.02, C.acc, { rad: 0.008 }), 0, 0, 0.9), 0.025, 0.012, 0));
    if (warn) { tick.clear(); tick.add(at(box(0.026, 0.07, 0.02, C.ink, { rad: 0.008 }), 0, 0.012, 0), at(box(0.026, 0.026, 0.02, C.ink, { rad: 0.008 }), 0, -0.04, 0)); }
    tab.add(tick);
    ctx.anims.push((t) => {
      const k = opt.still ? 1 : clamp(((t % 5.2) - 0.5 - i * 0.8) / 0.35);
      const out = opt.still ? 1 : 1 - clamp(((t % 5.2) - 4.8) / 0.3);
      tick.scale.setScalar(Math.max(0.0001, easeOutBack(k) * out));
    });
  }
  g.add(tab);
  return g;
}

/* KGI candlestick chart on a board */
function candles(ctx, opt = {}) {
  const g = new THREE.Group();
  const n = opt.n || 7, w = opt.w || 1.5;
  g.add(at(box(w, 0.08, 0.5, C.g1), 0, 0.04, 0));
  g.add(at(box(w, 1.3, 0.06, C.white, { rad: 0.03 }), 0, 0.72, -0.2));
  [0.4, 0.7, 1.0, 1.28].forEach((y) => g.add(at(box(w - 0.16, 0.012, 0.012, C.g2, { rad: 0.005 }), 0, y, -0.165)));
  const data = [[0.2, 0.32, 0.12, 0.4], [0.32, 0.26, 0.2, 0.38], [0.26, 0.42, 0.22, 0.48], [0.42, 0.5, 0.36, 0.58], [0.5, 0.44, 0.38, 0.55], [0.44, 0.62, 0.4, 0.7], [0.62, 0.78, 0.58, 0.86], [0.78, 0.9, 0.72, 0.98]];
  const items = [];
  for (let i = 0; i < n; i++) {
    const [o, c, lo, hi] = data[i % data.length], up = c > o, last = i === n - 1;
    const cg = at(new THREE.Group(), -w / 2 + 0.2 + i * ((w - 0.4) / (n - 1)), 0.08, 0);
    const s = 1.08;
    cg.add(at(cyl(0.012, 0.012, (hi - lo) * s, C.ink, { seg: 8 }), 0, ((hi + lo) / 2) * s, 0));
    const h = Math.max(0.05, Math.abs(c - o) * s);
    cg.add(at(box(0.11, h, 0.11, last ? C.acc : up ? C.white : C.ink, { rad: 0.025 }), 0, ((o + c) / 2) * s, 0));
    g.add(cg); items.push(cg);
  }
  const arrow = at(new THREE.Group(), w / 2 - 0.2, 1.25, 0);
  arrow.add(at(cyl(0, 0.08, 0.14, C.acc, { seg: 20 }), 0, 0, 0));
  g.add(arrow);
  ctx.anims.push((t) => {
    const ph = opt.still ? 6 : t % 8;
    items.forEach((cg, i) => {
      const k = clamp((ph - 0.3 - i * 0.42) / 0.4), out = 1 - clamp((ph - 7.5) / 0.4);
      cg.scale.set(1, Math.max(0.0001, easeOutBack(k) * out), 1);
    });
    const ka = clamp((ph - 0.3 - n * 0.42) / 0.4) * (1 - clamp((ph - 7.5) / 0.4));
    arrow.scale.setScalar(Math.max(0.0001, easeOutBack(ka)));
    arrow.position.y = 1.24 + 0.05 * Math.sin(t * 3);
  });
  return g;
}

/* Trophy on a plinth */
function trophy(ctx, opt = {}) {
  const g = new THREE.Group();
  g.add(at(box(0.56, 0.34, 0.56, C.white), 0, 0.17, 0));
  g.add(at(box(0.4, 0.12, 0.4, C.ink, { rad: 0.03 }), 0, 0.4, 0));
  const cup = at(new THREE.Group(), 0, 0.46, 0);
  const gold = M(0xEDEBE5, { r: 0.28, m: 0.5 });
  cup.add(at(cyl(0.05, 0.09, 0.06, 0, { mat: gold }), 0, 0.03, 0));
  cup.add(at(cyl(0.035, 0.045, 0.2, 0, { mat: gold }), 0, 0.16, 0));
  const pts = [[0, 0], [0.06, 0], [0.11, 0.035], [0.16, 0.12], [0.18, 0.24], [0.185, 0.33], [0.17, 0.33], [0.165, 0.25], [0.145, 0.14], [0.1, 0.07], [0, 0.06]].map((p) => new THREE.Vector2(p[0], p[1]));
  cup.add(at(mesh(new THREE.LatheGeometry(pts, 40), gold), 0, 0.25, 0));
  [-1, 1].forEach((s) => cup.add(at(rot(tor(0.075, 0.016, 0, Math.PI, { mat: gold }), 0, 0, s * -Math.PI / 2), s * 0.18, 0.45, 0)));
  cup.add(at(rot(box(0.05, 0.05, 0.05, C.acc, { rad: 0.012 }), Math.PI / 4, 0, Math.PI / 4), 0, 0.64, 0));
  g.add(cup);
  const sparks = [0, 1, 2].map((i) => {
    const s = at(mesh(new THREE.OctahedronGeometry(0.035), M(C.accLt, { e: 0.4 })), 0, 0, 0);
    g.add(s); return s;
  });
  ctx.anims.push((t) => {
    cup.rotation.y = opt.still ? 0.4 : t * 0.7;
    sparks.forEach((s, i) => {
      const a = t * 1.2 + i * 2.1;
      s.position.set(Math.cos(a) * 0.32, 0.75 + 0.12 * Math.sin(a * 1.3), Math.sin(a) * 0.32);
      s.scale.setScalar(opt.still ? 1 : 0.6 + 0.4 * Math.sin(t * 4 + i));
    });
  });
  return g;
}

function plant(ctx) {
  const g = new THREE.Group();
  g.add(at(cyl(0.16, 0.12, 0.26, C.white), 0, 0.13, 0), at(cyl(0.14, 0.14, 0.02, C.g4), 0, 0.26, 0));
  const leaves = new THREE.Group(); leaves.position.y = 0.26;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, l = sph(0.1, C.leaf, { seg: 14 });
    l.scale.set(0.45, 1.5, 0.9);
    leaves.add(rot(at(l, Math.cos(a) * 0.07, 0.15 + (i % 2) * 0.05, Math.sin(a) * 0.07), Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4));
  }
  g.add(leaves);
  ctx.anims.push((t) => { leaves.rotation.z = Math.sin(t * 1.3) * 0.06; });
  return g;
}

function mug(ctx) {
  const g = new THREE.Group();
  g.add(at(cyl(0.11, 0.1, 0.22, C.white), 0, 0.11, 0), at(cyl(0.095, 0.095, 0.01, 0x6B5444), 0, 0.215, 0));
  g.add(at(rot(tor(0.06, 0.018, C.white), 0, 0, 0), 0.12, 0.12, 0));
  for (let i = 0; i < 3; i++) {
    const m = new THREE.MeshStandardMaterial({ color: C.white, transparent: true, opacity: 0.6, roughness: 1 });
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), m);
    g.add(s);
    ctx.anims.push((t) => {
      const k = (t * 0.45 + i / 3) % 1;
      s.position.set(Math.sin(k * 6 + i) * 0.03, 0.27 + k * 0.4, 0);
      s.scale.setScalar(0.6 + k);
      m.opacity = 0.55 * (1 - k);
    });
  }
  return g;
}

function dataCube(ctx, color, phase) {
  const c = box(0.16, 0.16, 0.16, color, { rad: 0.04 });
  const g = grp(c);
  ctx.anims.push((t) => { c.position.y = 0.06 * Math.sin(t * 1.6 + phase); c.rotation.y = t * 0.8 + phase; c.rotation.x = 0.4; });
  return g;
}

/* =====================================================================
   THE CHARACTER — long hair, centre part, white university blouse
   ===================================================================== */
function character(ctx) {
  const g = new THREE.Group();
  const skin = M(C.skin, { r: 0.7 }), hair = M(C.black, { r: 0.5 }), shirt = M(C.white, { r: 0.7 });
  [-1, 1].forEach((s) => {
    g.add(at(box(0.2, 0.12, 0.3, C.black, { r: 0.35 }), s * 0.13, 0.06, 0.03));
    g.add(at(box(0.15, 0.52, 0.15, 0, { mat: skin }), s * 0.13, 0.38, 0));
  });
  g.add(at(cyl(0.3, 0.45, 0.5, C.ink, { seg: 18, r: 0.75 }), 0, 0.82, 0));
  g.add(at(cyl(0.305, 0.305, 0.07, C.black), 0, 1.07, 0));
  g.add(at(box(0.13, 0.08, 0.03, C.metal, { r: 0.25, m: 0.9, rad: 0.01 }), 0, 1.07, 0.3));
  const torso = at(box(0.66, 0.5, 0.42, 0, { mat: shirt, rad: 0.13 }), 0, 1.34, 0);
  g.add(torso);
  [-1, 1].forEach((s) => g.add(at(rot(box(0.18, 0.05, 0.13, 0, { mat: shirt, rad: 0.02 }), 0.25, 0, s * -0.55), s * 0.085, 1.58, 0.15)));
  [1.47, 1.36, 1.25].forEach((y) => g.add(at(sph(0.022, C.g3, { seg: 10 }), 0, y, 0.212)));
  g.add(at(rot(cyl(0.045, 0.045, 0.02, C.acc, { m: 0.4, r: 0.4 }), Math.PI / 2, 0, 0), -0.17, 1.47, 0.215));
  g.add(at(cyl(0.08, 0.09, 0.14, 0, { mat: skin }), 0, 1.64, 0));
  const arms = [-1, 1].map((s) => {
    const a = at(new THREE.Group(), s * 0.38, 1.55, 0);
    a.add(at(rot(box(0.2, 0.26, 0.24, 0, { mat: shirt, rad: 0.08 }), 0, 0, s * 0.12), s * 0.04, -0.1, 0));
    a.add(at(box(0.12, 0.34, 0.12, 0, { mat: skin, rad: 0.05 }), s * 0.07, -0.38, 0));
    a.add(at(sph(0.075, 0, { mat: skin }), s * 0.07, -0.58, 0));
    g.add(a); return a;
  });
  // head
  const head = at(new THREE.Group(), 0, 1.7, 0);
  head.rotation.order = "YXZ";
  head.add(at(box(0.9, 0.92, 0.84, 0, { mat: skin, rad: 0.34 }), 0, 0.46, 0));
  const eyes = [-1, 1].map((s) => {
    const e = at(new THREE.Group(), s * 0.19, 0.43, 0.405);
    const ball = sph(0.075, C.black, { seg: 18, r: 0.3 }); ball.scale.set(1, 1.25, 0.5);
    e.add(ball, at(sph(0.022, C.white, { seg: 8 }), 0.025, 0.045, 0.035));
    head.add(e);
    const b = at(sph(0.075, C.blush, { seg: 14 }), s * 0.28, 0.29, 0.385); b.scale.set(1.3, 0.6, 0.3);
    head.add(b);
    head.add(at(rot(box(0.15, 0.032, 0.03, C.black, { rad: 0.012 }), 0, 0, s * 0.06), s * 0.19, 0.59, 0.405));
    return e;
  });
  head.add(at(rot(tor(0.045, 0.013, C.lip, Math.PI), 0, 0, Math.PI), 0, 0.27, 0.418));
  // hair: two halves with a centre part, long back panel, side curtains
  [-1, 1].forEach((s) => {
    head.add(at(rot(box(0.5, 0.26, 0.92, 0, { mat: hair, rad: 0.125 }), 0, 0, s * -0.22), s * 0.24, 0.85, -0.02));
    head.add(at(rot(box(0.19, 1.3, 0.34, 0, { mat: hair, rad: 0.09 }), 0, 0, s * 0.04), s * 0.47, 0.22, 0.1));
  });
  head.add(at(box(1.0, 1.6, 0.4, 0, { mat: hair, rad: 0.2 }), 0, 0.12, -0.3));
  g.add(head);

  // motion: breathe, blink, wave once after the build, head follows the target
  const look = { yaw: 0, pitch: 0 };
  ctx.anims.push((t, dt, input) => {
    torso.scale.y = 1 + 0.015 * Math.sin(t * 2);
    const blink = (t % 4.3) < 0.12 || ((t + 0.25) % 9.1) < 0.1;
    eyes.forEach((e) => { e.scale.y = blink ? 0.12 : 1; });
    const w = clamp((t - 1.4) / 1.6);
    const wave = w > 0 && w < 1 ? Math.sin(w * Math.PI) : 0;
    arms[1].rotation.z = 0.08 + wave * 2.3 + (wave ? Math.sin(t * 14) * 0.18 * wave : 0);
    arms[0].rotation.z = -0.08 - 0.03 * Math.sin(t * 2);
    arms[1].rotation.x = arms[0].rotation.x = 0.03 * Math.sin(t * 2);
    const ty = input ? input.yaw : 0, tp = input ? input.pitch : 0;
    const k = 1 - Math.exp(-dt * 8);
    look.yaw += (ty - look.yaw) * k; look.pitch += (tp - look.pitch) * k;
    head.rotation.y = look.yaw; head.rotation.x = look.pitch;
    head.rotation.z = -look.yaw * 0.08;
    g.rotation.y = g.userData.baseYaw + look.yaw * 0.12;
  });
  g.userData.baseYaw = 0;
  return g;
}

/* =====================================================================
   COVER-ONLY PROPS
   ===================================================================== */
function lineChart(ctx) {
  const g = new THREE.Group();
  g.add(at(box(0.5, 0.05, 0.34, C.g2), 0, 0.025, 0), at(box(0.07, 0.4, 0.07, C.g3), 0, 0.22, -0.04));
  const p = at(new THREE.Group(), 0, 0.85, 0);
  p.add(box(1.4, 0.92, 0.06, C.white, { rad: 0.03 }));
  const z = 0.045;
  p.add(at(box(0.03, 0.66, 0.02, C.ink, { rad: 0.01 }), -0.56, 0, z), at(box(1.14, 0.03, 0.02, C.ink, { rad: 0.01 }), 0.01, -0.32, z));
  for (let i = 0; i < 9; i++) p.add(at(box(0.07, 0.018, 0.015, C.g3, { rad: 0.006 }), -0.46 + i * 0.12, -0.06, z));
  const ys = [0.28, 0.22, 0.25, 0.1, 0.06, -0.02, -0.06, -0.14];
  const pts = ys.map((y, i) => new THREE.Vector3(-0.48 + i * 0.145, y, z + 0.01));
  for (let i = 0; i < pts.length - 1; i++) p.add(bar(pts[i], pts[i + 1], 0.035, C.g4));
  p.add(at(sph(0.06, C.acc), pts[7].x, pts[7].y, z + 0.02));
  p.add(at(box(0.3, 0.12, 0.03, C.accLt, { rad: 0.03 }), 0.38, 0.32, z));
  g.add(p);
  return g;
}
function db(color = C.white, top = C.acc) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) g.add(at(cyl(0.26, 0.26, 0.15, i === 2 ? color : color), 0, 0.08 + i * 0.18, 0));
  g.add(at(cyl(0.2, 0.2, 0.012, top), 0, 0.165 + 2 * 0.18, 0));
  [0, 1, 2].forEach((i) => g.add(at(sph(0.022, C.g3, { seg: 8 }), 0.12, 0.08 + i * 0.18, 0.23)));
  return g;
}
function pin(color) {
  const g = new THREE.Group();
  g.add(at(sph(0.13, color), 0, 0.42, 0), at(rot(cyl(0.11, 0, 0.27, color, { seg: 20 }), 0, 0, 0), 0, 0.25, 0));
  g.add(at(sph(0.05, C.white, { seg: 12 }), 0, 0.44, 0.11));
  g.add(at(cyl(0.08, 0.08, 0.01, C.g3), 0, 0.005, 0));
  return g;
}
function house(color, roof) {
  const g = new THREE.Group();
  g.add(at(box(0.36, 0.3, 0.36, color, { rad: 0.03 }), 0, 0.15, 0));
  const r = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.42, 3), M(roof)); r.rotation.set(0, 0, Math.PI / 2); r.scale.set(1, 1, 0.75);
  g.add(at(r, 0, 0.38, 0), at(box(0.08, 0.14, 0.02, C.g4, { rad: 0.01 }), 0, 0.07, 0.18));
  return g;
}
function phone(w = 0.62, h = 1.15) {
  const g = new THREE.Group();
  g.add(box(w, h, 0.07, C.ink, { rad: 0.06 }));
  g.add(at(box(w - 0.07, h - 0.1, 0.015, C.white, { rad: 0.03 }), 0, 0, 0.036));
  g.add(at(box(0.16, 0.025, 0.01, C.ink, { rad: 0.008 }), 0, h / 2 - 0.08, 0.046));
  return g;
}
function browser() {
  const g = new THREE.Group();
  g.add(box(1.7, 1.1, 0.07, C.white, { rad: 0.04 }));
  g.add(at(box(1.62, 0.12, 0.02, C.g1, { rad: 0.02 }), 0, 0.46, 0.04));
  [0, 1, 2].forEach((i) => g.add(at(sph(0.022, i === 0 ? C.acc : C.g3, { seg: 8 }), -0.72 + i * 0.07, 0.46, 0.055)));
  g.add(at(box(0.7, 0.05, 0.02, C.white, { rad: 0.02 }), 0.05, 0.46, 0.05));
  g.add(at(box(0.6, 0.07, 0.02, C.ink, { rad: 0.02 }), -0.45, 0.26, 0.04));
  for (let i = 0; i < 3; i++) g.add(at(box(0.44, 0.44, 0.02, C.g1, { rad: 0.03 }), -0.52 + i * 0.52, -0.1, 0.04));
  g.add(at(box(0.32, 0.08, 0.02, C.ink, { rad: 0.03 }), -0.58, -0.43, 0.04));
  return g;
}
function mystery(color, ribbon) {
  const g = new THREE.Group();
  g.add(at(box(0.44, 0.38, 0.44, color, { rad: 0.04 }), 0, 0.19, 0));
  g.add(at(box(0.48, 0.1, 0.48, color, { rad: 0.03 }), 0, 0.42, 0));
  g.add(at(box(0.08, 0.5, 0.47, ribbon, { rad: 0.02 }), 0, 0.24, 0), at(box(0.47, 0.5, 0.08, ribbon, { rad: 0.02 }), 0, 0.24, 0));
  [-1, 1].forEach((s) => g.add(at(rot(tor(0.06, 0.022, ribbon), 0, 0, s * 0.6), s * 0.06, 0.52, 0)));
  return g;
}
function shieldShape() {
  const s = new THREE.Shape();
  s.moveTo(0, 0.5); s.bezierCurveTo(0.2, 0.42, 0.32, 0.42, 0.4, 0.4);
  s.lineTo(0.4, 0.05); s.bezierCurveTo(0.4, -0.25, 0.15, -0.42, 0, -0.5);
  s.bezierCurveTo(-0.15, -0.42, -0.4, -0.25, -0.4, 0.05); s.lineTo(-0.4, 0.4);
  s.bezierCurveTo(-0.32, 0.42, -0.2, 0.42, 0, 0.5);
  return s;
}
function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.35); s.bezierCurveTo(-0.1, -0.25, -0.42, -0.05, -0.42, 0.14);
  s.bezierCurveTo(-0.42, 0.34, -0.18, 0.42, 0, 0.24); s.bezierCurveTo(0.18, 0.42, 0.42, 0.34, 0.42, 0.14);
  s.bezierCurveTo(0.42, -0.05, 0.1, -0.25, 0, -0.35);
  return s;
}
function tick(color, s = 1) {
  const g = new THREE.Group();
  g.add(at(rot(box(0.12 * s, 0.05 * s, 0.05 * s, color, { rad: 0.015 * s }), 0, 0, -0.8), -0.04 * s, -0.02 * s, 0));
  g.add(at(rot(box(0.22 * s, 0.05 * s, 0.05 * s, color, { rad: 0.015 * s }), 0, 0, 0.9), 0.045 * s, 0.025 * s, 0));
  return g;
}
function figure(body, headC = C.skin, hairC = C.black) {
  const g = new THREE.Group();
  g.add(at(cyl(0.2, 0.3, 0.6, body), 0, 0.3, 0));
  g.add(at(sph(0.2, headC), 0, 0.78, 0));
  const h = sph(0.215, hairC); h.scale.set(1, 0.7, 1); g.add(at(h, 0, 0.86, -0.03));
  return g;
}
function truck() {
  const g = new THREE.Group();
  g.add(at(box(1.1, 0.5, 0.52, C.white, { rad: 0.05 }), -0.15, 0.42, 0));
  g.add(at(box(0.42, 0.44, 0.5, C.ink, { rad: 0.07 }), 0.65, 0.39, 0));
  g.add(at(box(0.04, 0.2, 0.42, C.accLt, { rad: 0.015 }), 0.865, 0.46, 0));
  g.add(at(box(1.6, 0.1, 0.46, C.g4, { rad: 0.03 }), 0.05, 0.15, 0));
  [-0.5, -0.2, 0.62].forEach((x) => [-1, 1].forEach((s) => g.add(at(rot(cyl(0.11, 0.11, 0.09, C.black), Math.PI / 2, 0, 0), x, 0.11, s * 0.24))));
  for (let i = 0; i < 4; i++) g.add(at(box(0.2, 0.36, 0.02, C.g1, { rad: 0.01 }), -0.55 + i * 0.27, 0.42, 0.265));
  return g;
}
function gasTank() {
  const g = new THREE.Group();
  g.add(at(mesh(new THREE.CapsuleGeometry(0.28, 0.42, 8, 24), M(C.white)), 0, 0.5, 0));
  g.add(at(cyl(0.29, 0.29, 0.06, C.acc), 0, 0.32, 0), at(cyl(0.29, 0.29, 0.06, C.acc), 0, 0.66, 0));
  g.add(at(cyl(0.2, 0.22, 0.14, C.g4), 0, 0.06, 0));
  g.add(at(cyl(0.05, 0.06, 0.12, C.metal, { m: 0.8, r: 0.3 }), 0, 0.98, 0), at(rot(tor(0.07, 0.018, C.ink), Math.PI / 2, 0, 0), 0, 1.06, 0));
  return g;
}

/* =====================================================================
   SCENES
   ===================================================================== */
function slab(w, d, ctx) {
  const g = new THREE.Group();
  g.add(at(box(w, 0.42, d, C.paper, { rad: 0.2, r: 0.85 }), 0, -0.21, 0));
  g.add(at(box(w - 0.3, 0.3, d - 0.3, C.g1, { rad: 0.14, r: 0.85 }), 0, -0.5, 0));
  if (ctx) pop(ctx, g, 0);
  return g;
}
function place(ctx, parent, obj, x, z, ry = 0, delay = null, s = 1) {
  obj.position.set(x, obj.position.y, z); obj.rotation.y = ry; obj.scale.setScalar(s);
  parent.add(obj);
  if (delay != null) pop(ctx, obj, delay);
  return obj;
}

function heroScene(ctx) {
  const world = new THREE.Group();
  world.add(slab(5.2, 4.0, ctx));
  const d = (i) => 0.12 + i * 0.1;
  place(ctx, world, extruder(ctx), 0.75, -1.45, 0, d(1), 1.0);
  place(ctx, world, dashboard(ctx), -1.65, -0.75, 0.55, d(2), 1.0);
  place(ctx, world, tablet(ctx), -1.65, 1.05, 0.55, d(3), 1.15);
  place(ctx, world, candles(ctx), 1.55, 0.95, 0.62, d(4), 1.0);
  place(ctx, world, trophy(ctx), -0.45, 1.5, 0.3, d(5), 1.3);
  place(ctx, world, plant(ctx), 2.25, -0.4, 0, d(6), 1.3);
  place(ctx, world, mug(ctx), -2.3, 0.15, 0.4, d(6), 1.3);
  [[0.6, 1.65, C.g1], [1.0, -0.4, C.accLt], [-0.6, -1.5, C.white]].forEach((c, i) => {
    const cube = dataCube(ctx, c[2], i * 2); cube.position.y = 0.2;
    place(ctx, world, cube, c[0], c[1], 0, d(7 + i), 1.3);
  });
  const ch = character(ctx);
  ch.userData.baseYaw = 0.55;
  place(ctx, world, ch, 0, 0.1, 0.55, d(4), 1.2);
  return { world, character: ch };
}

const COVERS = {
  line(ctx, w) {
    place(ctx, w, extruder(ctx), -0.75, 0.15, 0.25, null, 0.82);
    place(ctx, w, lineChart(ctx), 1.0, -0.45, -0.35);
    place(ctx, w, dataCube(ctx, C.accLt, 1), 0.3, 0.6, 0);
  },
  dashboard(ctx, w) {
    place(ctx, w, dashboard(ctx, { still: true }), 0.2, -0.45, -0.2);
    [[-1.25, 0.35, C.g3], [-1.3, -0.45, C.g3], [1.3, 0.55, C.acc], [1.6, -0.1, C.g3], [1.45, -0.75, C.g3]].forEach((d) => place(ctx, w, db(C.white, d[2]), d[0], d[1], 0, null, 0.75));
    place(ctx, w, mug(ctx), -0.35, 0.65, 0, null, 1.3);
  },
  tablet(ctx, w) {
    place(ctx, w, tablet(ctx, { still: true, warn: true }), -0.2, 0.05, 0.3, null, 1.35);
    const op = figure(C.g4, C.skin, C.black);
    const hat = mesh(new THREE.SphereGeometry(0.24, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M(C.white));
    op.add(at(hat, 0, 0.9, 0), at(cyl(0.27, 0.27, 0.025, C.white), 0, 0.9, 0.02), at(box(0.05, 0.06, 0.46, C.accLt, { rad: 0.02 }), 0, 1.12, 0));
    place(ctx, w, op, 1.05, 0.3, -0.4, null, 1.05);
    const env = new THREE.Group();
    env.add(box(0.6, 0.38, 0.05, C.white, { rad: 0.03 }));
    [-1, 1].forEach((s) => env.add(at(rot(box(0.38, 0.03, 0.02, C.g3, { rad: 0.01 }), 0, 0, s * 0.5), s * 0.15, 0.08, 0.03)));
    env.add(at(sph(0.07, C.acc), 0.27, 0.17, 0.04));
    env.position.y = 1.1; env.rotation.z = 0.12;
    place(ctx, w, env, 0.95, -0.55, -0.3);
    const valve = new THREE.Group();
    valve.add(at(rot(cyl(0.1, 0.1, 0.9, C.g3), 0, 0, Math.PI / 2), 0, 0.12, 0), at(cyl(0.05, 0.05, 0.25, C.g4), 0, 0.3, 0), at(rot(tor(0.14, 0.03, C.acc), Math.PI / 2, 0, 0), 0, 0.44, 0));
    place(ctx, w, valve, -1.25, -0.6, 0.2);
  },
  candles(ctx, w) {
    place(ctx, w, candles(ctx, { still: true, n: 8, w: 2.2 }), -0.2, -0.25, 0.25);
    const coins = new THREE.Group();
    for (let i = 0; i < 5; i++) coins.add(at(cyl(0.2, 0.2, 0.06, C.g2, { m: 0.35, r: 0.35 }), (i % 2) * 0.015, 0.04 + i * 0.065, 0));
    for (let i = 0; i < 3; i++) coins.add(at(cyl(0.2, 0.2, 0.06, C.g2, { m: 0.35, r: 0.35 }), 0.45, 0.04 + i * 0.065, 0.1));
    place(ctx, w, coins, 1.35, 0.85, 0);
    const medal = new THREE.Group();
    medal.add(at(rot(box(0.1, 0.4, 0.03, C.acc, { rad: 0.01 }), 0, 0, 0.3), -0.07, 0.62, 0), at(rot(box(0.1, 0.4, 0.03, C.ink, { rad: 0.01 }), 0, 0, -0.3), 0.07, 0.62, 0));
    medal.add(at(rot(cyl(0.17, 0.17, 0.05, C.metal, { m: 0.9, r: 0.25 }), Math.PI / 2, 0, 0), 0, 0.3, 0.02), at(rot(tick(C.ink, 0.8), 0, 0, 0), 0, 0.3, 0.06));
    medal.add(at(box(0.5, 0.06, 0.3, C.g2), 0, 0.03, 0), at(box(0.06, 0.8, 0.06, C.g3), 0, 0.4, -0.12));
    place(ctx, w, medal, -1.55, 0.75, 0.3);
  },
  schema(ctx, w) {
    const a = place(ctx, w, db(C.white, C.g3), -1.2, -0.5);
    const b = place(ctx, w, db(C.white, C.acc), 0.2, -0.75);
    const c = place(ctx, w, db(C.white, C.g3), -0.4, 0.75);
    const p = (o) => new THREE.Vector3(o.position.x, 0.12, o.position.z);
    w.add(bar(p(a), p(b), 0.05, C.g3), bar(p(a), p(c), 0.05, C.g3), bar(p(b), p(c), 0.05, C.g3));
    const sh = extrude(shieldShape(), 0.08, C.ink, { r: 0.4 });
    const shield = grp(sh, at(tick(C.white, 1.4), 0, 0.02, 0.09));
    shield.position.y = 0.75;
    place(ctx, w, shield, 1.4, 0.15, -0.35, null, 1.15);
    const folder = new THREE.Group();
    folder.add(at(box(0.7, 0.08, 0.5, C.g2, { rad: 0.03 }), 0, 0.04, 0), at(box(0.66, 0.04, 0.46, C.white, { rad: 0.015 }), 0, 0.1, 0), at(box(0.66, 0.04, 0.46, C.g1, { rad: 0.015 }), 0.03, 0.15, -0.02));
    place(ctx, w, folder, 1.55, 1.0, 0.3);
  },
  gauge(ctx, w) {
    const g = new THREE.Group();
    g.add(at(box(1.9, 0.12, 0.4, C.g1), 0, 0.06, 0));
    const segs = [[C.g2, 0, 0.33], [C.g3, 0.33, 0.66], [C.acc, 0.66, 1]];
    segs.forEach(([c, a, b]) => { const s = tor(0.78, 0.09, c, Math.PI * (b - a) - 0.04); s.rotation.z = Math.PI * (1 - b) + 0.02; g.add(at(s, 0, 0.14, 0)); });
    const needle = at(new THREE.Group(), 0, 0.14, 0.12);
    needle.add(at(box(0.62, 0.05, 0.04, C.ink, { rad: 0.02 }), 0.3, 0, 0)); needle.rotation.z = 0.62;
    g.add(needle, at(rot(cyl(0.08, 0.08, 0.06, C.ink), Math.PI / 2, 0, 0), 0, 0.14, 0.12));
    place(ctx, w, g, -0.55, -0.55, 0.25);
    const hosp = new THREE.Group();
    hosp.add(at(box(0.9, 0.9, 0.7, C.white, { rad: 0.05 }), 0, 0.45, 0), at(box(0.5, 0.35, 0.72, C.g1, { rad: 0.04 }), 0.55, 0.18, 0));
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) hosp.add(at(box(0.16, 0.14, 0.02, C.accLt, { rad: 0.02 }), -0.25 + c * 0.25, 0.42 + r * 0.24, 0.355));
    hosp.add(at(box(0.2, 0.22, 0.02, C.g4, { rad: 0.02 }), 0, 0.12, 0.355));
    hosp.add(at(box(0.34, 0.1, 0.1, C.acc, { rad: 0.03 }), 0, 1.08, 0), at(box(0.1, 0.34, 0.1, C.acc, { rad: 0.03 }), 0, 1.08, 0));
    place(ctx, w, hosp, 1.35, 0.15, -0.4);
    [[-1.4, 0.95], [-0.95, 1.05], [-0.5, 0.95]].forEach((p, i) => place(ctx, w, figure(i === 1 ? C.g3 : C.white, C.skin, C.g2), p[0], p[1], 0.3, null, 0.6));
  },
  map(ctx, w) {
    const m = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const p = box(0.75, 0.04, 1.5, i === 1 ? C.g1 : C.white, { rad: 0.015 });
      p.rotation.z = i === 1 ? -0.12 : 0.12; m.add(at(p, -0.72 + i * 0.73, 0.1, 0));
    }
    const route = [[-0.95, -0.4], [-0.5, 0.1], [0, -0.1], [0.4, 0.35], [0.85, 0.05]].map((p) => new THREE.Vector3(p[0], 0.2, p[1]));
    for (let i = 0; i < route.length - 1; i++) m.add(bar(route[i], route[i + 1], 0.045, C.accLt));
    place(ctx, w, m, -0.3, 0.05, 0.15);
    [[-1.25, -0.4, C.g3], [-0.3, 0.0, C.acc], [0.6, 0.35, C.g3]].forEach((p, i) => { const pp = pin(p[2]); pp.position.y = 0.16; place(ctx, w, pp, p[0], p[1], 0, null, i === 1 ? 1.25 : 1); });
    [[1.45, -0.65, C.white, C.ink], [1.85, -0.1, C.g1, C.g4], [1.5, 0.6, C.white, C.acc]].forEach((h) => place(ctx, w, house(h[2], h[3]), h[0], h[1], -0.3));
  },
  web(ctx, w) {
    const b = browser(); b.position.y = 0.75; b.rotation.x = -0.05;
    place(ctx, w, grp(at(box(0.5, 0.05, 0.3, C.g2), 0, 0.025, 0), at(box(0.07, 0.3, 0.07, C.g3), 0, 0.17, -0.02), b), -0.25, -0.55, 0.15);
    place(ctx, w, mystery(C.white, C.acc), 1.25, 0.35, -0.3, null, 1.4);
    place(ctx, w, mystery(C.g1, C.ink), 1.55, -0.6, 0.4, null, 1.1);
    place(ctx, w, mystery(C.white, C.ink), -1.25, 0.65, 0.5, null, 1.1);
    const card = grp(box(0.5, 0.03, 0.32, C.ink, { rad: 0.012 }), at(box(0.1, 0.035, 0.08, C.metal, { m: 0.8, r: 0.3, rad: 0.01 }), -0.13, 0.005, -0.04));
    card.position.y = 0.03; place(ctx, w, card, 0.35, 0.95, -0.2);
  },
  device(ctx, w) {
    place(ctx, w, gasTank(), -1.2, -0.3, 0);
    const dev = new THREE.Group();
    dev.add(at(box(0.6, 0.7, 0.4, C.white, { rad: 0.08 }), 0, 0.35, 0));
    dev.add(at(rot(cyl(0.13, 0.13, 0.04, C.acc), Math.PI / 2, 0, 0), 0, 0.45, 0.2), at(box(0.3, 0.06, 0.02, C.ink, { rad: 0.02 }), 0, 0.2, 0.2));
    dev.add(at(sph(0.035, C.accLt, { e: 0.6 }), 0.2, 0.6, 0.2));
    place(ctx, w, dev, -0.2, 0.25, 0.2);
    const pipe = bar(new THREE.Vector3(-0.92, 0.95, -0.3), new THREE.Vector3(-0.2, 0.45, 0.25), 0.05, C.g3);
    w.add(pipe);
    const ph = phone(); ph.position.y = 0.72; ph.rotation.x = -0.15;
    ph.add(at(box(0.36, 0.17, 0.02, C.acc, { rad: 0.08 }), 0, 0.2, 0.05), at(sph(0.065, C.white), 0.08, 0.2, 0.065));
    [0, 1, 2].forEach((i) => ph.add(at(box(0.4 - i * 0.07, 0.04, 0.012, C.g2, { rad: 0.01 }), -0.02, -0.08 - i * 0.1, 0.045)));
    place(ctx, w, grp(at(box(0.45, 0.08, 0.3, C.g2), 0, 0.04, 0.05), ph), 1.25, -0.2, -0.35);
    const flame = grp(at(cyl(0.16, 0.18, 0.12, C.g4), 0, 0.06, 0), at(cyl(0, 0.1, 0.22, C.accLt, { seg: 16 }), 0, 0.23, 0));
    place(ctx, w, flame, 0.85, 0.95, 0);
  },
  chat(ctx, w) {
    const ph = phone(0.75, 1.4);
    [[-0.08, 0.38, 0.45, C.g1], [0.1, 0.17, 0.42, C.acc], [-0.06, -0.06, 0.48, C.g1], [0.1, -0.3, 0.36, C.accLt]].forEach((b) => ph.add(at(box(b[2], 0.15, 0.03, b[3], { rad: 0.06 }), b[0], b[1], 0.055)));
    ph.position.y = 0.9; ph.rotation.x = -0.1;
    place(ctx, w, grp(at(box(0.55, 0.08, 0.3, C.g2), 0, 0.04, 0.05), ph), -0.1, -0.4, 0.1);
    const herb = new THREE.Group();
    for (let i = 0; i < 4; i++) { const l = sph(0.2, C.leaf, { seg: 16 }); l.scale.set(0.45, 0.1, 1); herb.add(rot(at(l, Math.cos(i * 1.6) * 0.18, 0.08 + i * 0.02, Math.sin(i * 1.6) * 0.18), 0.2, i * 1.6, 0)); }
    herb.add(at(cyl(0.02, 0.02, 0.5, 0x6E7E6F, { seg: 8 }), 0, 0.05, 0)); herb.children[herb.children.length - 1].rotation.z = Math.PI / 2;
    place(ctx, w, herb, -1.45, 0.65, 0.4);
    const bottle = grp(at(cyl(0.18, 0.18, 0.46, C.white), 0, 0.23, 0), at(cyl(0.19, 0.19, 0.12, C.ink), 0, 0.52, 0), at(cyl(0.185, 0.185, 0.2, C.g1), 0, 0.25, 0));
    place(ctx, w, bottle, 1.35, 0.35, 0);
    [[1.0, 0.0], [1.7, 0.0], [1.0, 0.75], [1.7, 0.75]].forEach((c, i) => {
      const corner = grp(at(box(0.16, 0.04, 0.04, C.acc, { rad: 0.015 }), (i % 2 ? -1 : 1) * 0.06, 0, 0), at(box(0.04, 0.04, 0.16, C.acc, { rad: 0.015 }), 0, 0, (i < 2 ? 1 : -1) * 0.06));
      corner.position.y = 0.04; place(ctx, w, corner, c[0], c[1] - 0.02);
    });
    place(ctx, w, grp(at(rot(mesh(new THREE.CapsuleGeometry(0.06, 0.12, 6, 12), M(C.acc)), 0, 0, Math.PI / 2), 0, 0.06, 0)), 0.65, 0.95, 0.5);
  },
  chain(ctx, w) {
    const xs = [-1.5, -0.55, 0.4];
    xs.forEach((x, i) => {
      const b = grp(at(box(0.6, 0.6, 0.6, i === 1 ? C.ink : C.white, { rad: 0.08 }), 0, 0.3, 0));
      [0, 1, 2].forEach((k) => b.add(at(box(0.36 - k * 0.06, 0.04, 0.02, i === 1 ? C.g3 : C.g2, { rad: 0.01 }), -0.03, 0.42 - k * 0.1, 0.305)));
      b.add(at(rot(box(0.12, 0.12, 0.12, C.acc, { rad: 0.03 }), 0.6, 0.6, 0), 0, 0.68, 0));
      place(ctx, w, b, x, -0.6);
      if (i < 2) {
        const l1 = at(rot(tor(0.12, 0.035, C.g4), 0, 0, 0), x + 0.4, 0.32, -0.6), l2 = at(rot(tor(0.12, 0.035, C.g3), 0, Math.PI / 2, 0), x + 0.55, 0.32, -0.6);
        w.add(l1, l2);
      }
    });
    const scale = grp(at(box(2.0, 0.08, 0.8, C.g2, { rad: 0.03 }), 0, 0.04, 0), at(box(1.9, 0.02, 0.06, C.acc, { rad: 0.01 }), 0, 0.085, 0.36));
    place(ctx, w, scale, 0.2, 0.7);
    const t = truck(); t.position.y = 0.08; place(ctx, w, t, 0.15, 0.7, 0);
    const cam = grp(at(box(0.08, 1.1, 0.08, C.g3), 0, 0.55, 0), at(box(0.32, 0.16, 0.2, C.white, { rad: 0.04 }), 0.08, 1.12, 0.05), at(rot(cyl(0.05, 0.05, 0.04, C.ink), Math.PI / 2, 0, 0), 0.1, 1.12, 0.17));
    cam.children[1].rotation.y = -0.4;
    place(ctx, w, cam, 1.7, -0.3, -0.6);
  },
  people(ctx, w) {
    place(ctx, w, figure(C.white), -0.75, 0.25, 0.3);
    place(ctx, w, figure(C.ink, C.skin, C.g4), 0.55, 0.3, -0.3);
    const bub = new THREE.Group();
    bub.add(box(0.9, 0.6, 0.12, C.g1, { rad: 0.06 }), at(rot(box(0.18, 0.18, 0.1, C.g1, { rad: 0.03 }), 0, 0, Math.PI / 4), -0.2, -0.3, 0));
    const ht = extrude(heartShape(), 0.06, C.acc, { r: 0.4 }); ht.scale.setScalar(0.6);
    bub.add(at(ht, 0, 0.02, 0.1));
    bub.position.y = 1.55; bub.rotation.y = 0.2;
    place(ctx, w, bub, -0.05, -0.1);
    const books = new THREE.Group();
    [[C.ink, 0.62], [C.white, 0.56], [C.acc, 0.6], [C.g2, 0.5]].forEach((b, i) => books.add(rot(at(box(b[1], 0.1, 0.42, b[0], { rad: 0.02 }), 0, 0.05 + i * 0.105, 0), 0, i * 0.15 - 0.2, 0)));
    place(ctx, w, books, 1.55, 0.75, 0);
    place(ctx, w, plant(ctx), -1.7, -0.6, 0);
    place(ctx, w, mug(ctx), -1.6, 0.85, 0);
  }
};

/* =====================================================================
   RENDERING
   ===================================================================== */
/* Find the linear colour that comes out of ACES + sRGB as the page colour,
   so the canvas blends into the page with no visible edge. */
function acesOut(c) {
  const e = EXPOSURE / 0.6, v = [c[0] * e, c[1] * e, c[2] * e];
  const i = [0.59719 * v[0] + 0.35458 * v[1] + 0.04823 * v[2], 0.07600 * v[0] + 0.90834 * v[1] + 0.01566 * v[2], 0.02840 * v[0] + 0.13383 * v[1] + 0.83777 * v[2]];
  const f = i.map((x) => (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.4329510) + 0.238081));
  return [1.60475 * f[0] - 0.53108 * f[1] - 0.07367 * f[2], -0.10208 * f[0] + 1.10813 * f[1] - 0.00605 * f[2], -0.00327 * f[0] - 0.07276 * f[1] + 1.07602 * f[2]];
}
function preToneColor(css) {
  const target = new THREE.Color(css);                 // linear (three converts from sRGB)
  const t = [target.r, target.g, target.b];
  let c = t.slice();
  for (let n = 0; n < 60; n++) {
    const o = acesOut(c);
    c = c.map((x, k) => clamp(x * (t[k] + 1e-4) / (Math.max(o[k], 1e-5) + 1e-4), 0, 60));
  }
  return new THREE.Color(c[0], c[1], c[2]);
}
function cssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function makeRenderer(canvas, opts = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!opts.preserve, powerPreference: "high-performance" });
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = EXPOSURE;
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  return r;
}
let envTex = null;
function lights(scene, renderer, size) {
  if (!envTex) envTex = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.32;
  const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xD9D4CA, 1.25);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xFFFBF2, 2.4);
  sun.position.set(-4, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const s = size;
  Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 30 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
}
function composerFor(renderer, scene, camera, w, h) {
  const comp = new EffectComposer(renderer);
  comp.addPass(new RenderPass(scene, camera));
  const ao = new GTAOPass(scene, camera, w, h);
  ao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.5, thickness: 1, scale: 1.1, samples: 16 });
  ao.blendIntensity = 0.85;
  comp.addPass(ao);
  comp.addPass(new OutputPass());
  return { comp, ao };
}
/* camera that fits a bounding sphere at any aspect ratio */
function fitCamera(cam, center, radius, az, el, margin = 1.08) {
  const fv = THREE.MathUtils.degToRad(cam.fov);
  const fh = 2 * Math.atan(Math.tan(fv / 2) * cam.aspect);
  const dist = (radius * margin) / Math.sin(Math.min(fv, fh) / 2);
  cam.position.set(center.x + dist * Math.cos(el) * Math.sin(az), center.y + dist * Math.sin(el), center.z + dist * Math.cos(el) * Math.cos(az));
  cam.lookAt(center);
  cam.near = dist * 0.3; cam.far = dist * 3; cam.updateProjectionMatrix();
  return dist;
}
/* crop the view so the given points fill the frame exactly, centred, at any aspect ratio */
function frameTight(cam, points, W, H, margin) {
  cam.updateMatrixWorld(); cam.clearViewOffset();
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const v = new THREE.Vector3();
  for (const p of points) {
    v.copy(p).project(cam);
    x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
  }
  const aspect = W / H;
  const rw = Math.max(((x1 - x0) / 2) * W, ((y1 - y0) / 2) * H * aspect) * margin, rh = rw / aspect;
  const cx = ((x0 + x1) / 2 + 1) / 2 * W, cy = (1 - (y0 + y1) / 2) / 2 * H;
  cam.setViewOffset(W, H, cx - rw / 2, cy - rh / 2, rw, rh);
}

function dispose(obj) {
  const shared = new Set(matCache.values());
  obj.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && !shared.has(o.material)) o.material.dispose(); });
}

/* ---------------- HERO ---------------- */
function startHero(canvas) {
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  const ctx = Ctx();
  const { world, character: ch } = heroScene(ctx);
  scene.add(world);
  lights(scene, renderer, 4.6);
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 100);
  let comp, ao, W = 0, H = 0;
  const center = new THREE.Vector3(0.3, 0.8, 0.1);

  function setBg() { scene.background = preToneColor(cssVar("--bg", "#F7F6F2")); }
  setBg();
  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    if (!comp) ({ comp, ao } = composerFor(renderer, scene, camera, W * dpr, H * dpr));
    comp.setPixelRatio(dpr); comp.setSize(W, H);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  // input: cursor (desktop) or tap (touch) → where she looks
  const input = { yaw: 0, pitch: 0 };
  let lastMove = -1e9, tx = 0, ty = 0;
  function aim(x, y) {
    const r = canvas.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.36;
    tx = clamp((x - cx) / Math.max(innerWidth * 0.45, 1), -1, 1);
    ty = clamp((y - cy) / Math.max(innerHeight * 0.55, 1), -1, 1);
    lastMove = performance.now();
  }
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") aim(e.clientX, e.clientY); }, { passive: true });
  addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") aim(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener("mouseleave", () => { lastMove = -1e9; });

  let visible = true, running = false, t0 = performance.now(), prev = t0;
  const startT = reduceMotion ? 6 : 0;
  function frame(now) {
    const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
    const t = startT + (now - t0) / 1000;
    const idle = now - lastMove > 2600;
    const e = (v) => Math.sign(v) * (1 - Math.pow(1 - Math.abs(v), 2));
    input.yaw = idle ? (reduceMotion ? 0 : Math.sin(t * 0.45) * 0.18) : e(tx) * 0.85;
    input.pitch = idle ? (reduceMotion ? 0 : 0.04 + Math.sin(t * 0.3) * 0.05) : e(ty) * 0.38;
    runPops(ctx, t);
    ctx.anims.forEach((f) => f(t, dt, input));
    world.position.y = reduceMotion ? 0 : Math.sin(t * 0.8) * 0.04;
    // slow orbit + gentle push-in over the first seconds + a touch of parallax
    const push = 1 + 0.14 * (1 - easeOutCubic(clamp(t / 2.4)));
    const az = 0.62 + (reduceMotion ? 0 : Math.sin(t * 0.12) * 0.07) + input.yaw * 0.035;
    fitCamera(camera, center, 3.05 * push, az, 0.58 - input.pitch * 0.03, W / H < 0.95 ? 1.1 : 1.0);
    comp.render(dt);
    if (visible && !document.hidden) requestAnimationFrame(frame); else running = false;
  }
  function run() { if (!running) { running = true; prev = performance.now(); requestAnimationFrame(frame); } }
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) run(); }).observe(canvas);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && visible) run(); });
  run();
  canvas.classList.add("ready");
  return { setBg: () => { setBg(); if (!running) comp.render(0); } };
}

/* ---------------- COVERS (rendered once to still images) ---------------- */
let coverRenderer = null;
const coverCache = new Map();
const queue = [];
let busy = false;

function coverKey(type, w, h) { return type + "|" + w + "x" + h + "|" + cssVar("--cover-bg", "#EEECE7"); }
function renderCover(type, w, h) {
  if (!coverRenderer) {
    coverRenderer = makeRenderer(document.createElement("canvas"), { preserve: true });
    coverRenderer.setPixelRatio(1);
  }
  const renderer = coverRenderer;
  renderer.setSize(w, h, false);
  const scene = new THREE.Scene();
  scene.background = preToneColor(cssVar("--cover-bg", "#EEECE7"));
  const ctx = Ctx();
  const world = new THREE.Group(), props = new THREE.Group();
  (COVERS[type] || COVERS.line)(ctx, props);
  ctx.anims.forEach((f) => f(6, 0.016, null));
  // size the slab to the props so every cover is filled edge to edge
  props.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(props);
  props.position.set(-(bb.min.x + bb.max.x) / 2, 0, -(bb.min.z + bb.max.z) / 2);
  const sw = Math.max(bb.max.x - bb.min.x + 0.8, 2.8), sd = Math.max(bb.max.z - bb.min.z + 0.8, 2.0);
  world.add(slab(sw, sd), props);
  scene.add(world);
  lights(scene, renderer, Math.max(sw, sd) * 0.75);
  const camera = new THREE.PerspectiveCamera(24, w / h, 1, 100);
  fitCamera(camera, new THREE.Vector3(0, bb.max.y * 0.24, 0), 0.5 * Math.hypot(sw, sd) * 0.74, 0.62, 0.6, w / h > 2 ? 1.25 : 1.0);
  // frame what is actually there: the slab plus each prop's own bounds
  const pts = [], tmp = new THREE.Box3();
  const addBox = (bx) => { for (let i = 0; i < 8; i++) pts.push(new THREE.Vector3(i & 1 ? bx.max.x : bx.min.x, i & 2 ? bx.max.y : bx.min.y, i & 4 ? bx.max.z : bx.min.z)); };
  addBox(new THREE.Box3(new THREE.Vector3(-sw / 2, -0.65, -sd / 2), new THREE.Vector3(sw / 2, 0, sd / 2)));
  world.updateMatrixWorld(true);
  props.traverse((o) => { if (o.isMesh) addBox(tmp.setFromObject(o)); });
  frameTight(camera, pts, w, h, w / h > 2 ? 1.15 : 1.08);
  const { comp } = composerFor(renderer, scene, camera, w, h);
  comp.setSize(w, h);
  comp.render(0);
  const url = renderer.domElement.toDataURL("image/webp", 0.9);
  comp.passes.forEach((p) => p.dispose && p.dispose());
  comp.dispose && comp.dispose();
  dispose(world);
  return url;
}
function sizeFor(el) {
  const r = el.getBoundingClientRect();
  let w = r.width, h = r.height;
  if (w < 40 || h < 40) { w = 400; h = 260; }
  const scale = Math.min(2, Math.max(1, (window.devicePixelRatio || 1)));
  const tw = Math.min(1400, Math.round(w * scale)), th = Math.round(tw * (h / w));
  return [tw, th];
}
function pump() {
  if (busy || !queue.length) return;
  busy = true;
  const el = queue.shift();
  const type = el.dataset.scene;
  try {
    const [w, h] = sizeFor(el);
    const key = coverKey(type, w, h);
    let url = coverCache.get(key);
    if (!url) { url = renderCover(type, w, h); coverCache.set(key, url); }
    let img = el.querySelector("img.render");
    if (!img) { img = new Image(); img.className = "render"; img.alt = ""; el.appendChild(img); }
    img.onload = () => el.classList.add("rendered");
    img.src = url;
    el.dataset.ra = (w / h).toFixed(3);
  } catch (err) { console.warn("cover render failed", type, err); }
  busy = false;
  setTimeout(pump, 16);
}
/* re-render a cover if its box changes shape (e.g. the big featured card after fonts load) */
const coverRO = new ResizeObserver((entries) => {
  for (const e of entries) {
    const el = e.target, r = e.contentRect;
    if (!el.dataset.ra || r.width < 40 || r.height < 40) continue;
    if (Math.abs(r.width / r.height / +el.dataset.ra - 1) > 0.08) {
      clearTimeout(el._rt); el._rt = setTimeout(() => requestCover(el), 200);
    }
  }
});
function requestCover(el) {
  if (!el || !el.dataset.scene) return;
  if (!el._observed) { el._observed = true; coverRO.observe(el); }
  if (!queue.includes(el)) queue.push(el);
  pump();
}
function rerenderAll() { document.querySelectorAll(".cover[data-scene]").forEach(requestCover); }

/* ---------------- boot ---------------- */
function boot() {
  const test = document.createElement("canvas");
  if (!(test.getContext("webgl2") || test.getContext("webgl"))) throw new Error("WebGL unavailable");
  const heroCanvas = document.getElementById("hero-3d");
  const hero = heroCanvas ? startHero(heroCanvas) : null;
  window.dioramaCover = requestCover;
  const pending = window.__coverQueue || [];
  window.__coverQueue = [];
  setTimeout(() => { pending.forEach(requestCover); rerenderAll(); }, reduceMotion ? 0 : 900);
  const onTheme = () => { if (hero) hero.setBg(); rerenderAll(); };
  new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", onTheme);
}
try { boot(); } catch (err) { console.warn("3D disabled:", err); if (window.heroFallback) window.heroFallback(); }
