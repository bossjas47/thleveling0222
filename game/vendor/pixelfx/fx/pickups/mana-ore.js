// A vein of mana ore for a dungeon floor: a cluster of leaning crystals growing out of a rock, lit from the top
// left, light climbing up through them, glints on the tips, motes drifting up. `level` (0..1) is how much is
// left: crystals shorten and drop away as it is mined, down to bare rock with stubs.
import { fit, clamp, rand, TAU, WHITE, mix, scale, hex } from "../../core/index.js";
import { glint, blobShadow, pool } from "./_lib.js";

export const meta = {
  name: "Mana ore",
  desc: "Blue mana crystals growing from a rock: faceted, lit ridges, light pulsing up through them, tips glinting in turn, motes rising. level 0..1 mines it down to stubs.",
  tags: ["pickup", "crystal", "ore", "mana", "mine", "resource", "loop"],
  size: [56, 56],
  origin: [28, 48],
  duration: 3.2,
  loop: true,
  fps: 12,
  bg: "ground",
  options: { palette: ["#0a1430", "#14285c", "#1f4a9a", "#2f78d8", "#58aaff", "#9ad4ff", "#d8f2ff", "#ffffff"], level: 1, seed: 3 },
};

const STONE = ["#15131c", "#2a2733", "#454150", "#676273", "#8d8798"].map(hex);
// back to front: x of the base, height, width, lean (radians, + = right), how early it is mined away (0 = last)
const CRYS = [
  { x: -7.5, h: 19, w: 8, lean: -0.3, go: 0.55 },
  { x: 8.5, h: 16, w: 8, lean: 0.38, go: 0.35 },
  { x: 0.5, h: 29, w: 11, lean: 0.04, go: 0 },
  { x: -12.5, h: 9, w: 6.5, lean: -0.62, go: 0.8 },
  { x: 13, h: 8, w: 6, lean: 0.66, go: 0.7 },
  { x: 4, h: 13, w: 7.5, lean: 0.34, go: 0.2 },
  { x: -4.5, h: 10, w: 7, lean: -0.3, go: 0.45 },
];

function crystal(p, C, k, h, ph, i) {
  const s = Math.sin(k.lean), c = -Math.cos(k.lean), nx = -c, ny = s, by = -3 + (i > 4 ? 2.5 : i > 2 ? 1 : i === 2 ? -1 : 0);   // axis (s, c), normal (nx, ny)
  const at = (u, v) => [k.x + s * h * u + nx * v, by + c * h * u + ny * v];
  const hw = k.w / 2, sh = h > 12 ? 0.74 : 0.58, rg = -hw * 0.28;                                              // shoulder height, ridge offset
  const bl = at(0, -hw), br = at(0, hw), sl = at(sh, -hw), sr = at(sh, hw), tip = at(1, rg * 0.4), rb = at(0, rg), rs = at(sh, rg);
  p.poly([bl, sl, tip, sr, br], C[0]);                                                                      // silhouette (the dark rim)
  const inn = (pt, d = 1) => [pt[0] + (k.x + s * h * 0.5 - pt[0] > 0 ? d : -d) * 0.9, pt[1]];
  p.poly([inn(bl), inn(sl), rs, rb], C[4]);                                                                 // lit left face
  p.poly([rb, rs, inn(sr), inn(br)], C[2]);                                                                 // shaded right face
  p.poly([inn(sl), [tip[0], tip[1] + 1.2], rs], C[5]);                                                      // cap, lit side
  p.poly([rs, [tip[0], tip[1] + 1.2], inn(sr)], C[3]);                                                      // cap, shaded side
  { const m = at(sh * 0.45, rg); p.line(m[0], m[1], rs[0], rs[1], C[6]); p.line(rb[0], rb[1], m[0], m[1], C[5]); } p.line(rs[0], rs[1], tip[0], tip[1] + 1.5, C[7]);               // the ridge catches the light
  { const a = at(0.08, hw - 1.6), b = at(sh - 0.05, hw - 1.6); p.line(a[0], a[1], b[0], b[1], C[1]); }       // deep edge on the far side
  // light climbing up through it: a bright band across the lit face, a second fainter one behind
  for (const [off, col] of [[0, C[6]], [0.5, C[5]]]) {
    const u = ((ph * 2 + off + i * 0.17) % 1) * 1.25 - 0.1; if (u < 0.04 || u > sh - 0.04) continue;
    const a = at(u, -hw + 1.4), b = at(u + 0.07, rg - 0.6); p.line(a[0], a[1], b[0], b[1], col);
    if (!off) { const m = at(u, (rg - hw) / 2); p.glow(m[0], m[1], 5, C[4], 0.22); }
  }
  { const a = at(sh * 0.55, -hw + 1.3), b = at(sh - 0.08, -hw + 1.3); p.line(a[0], a[1], b[0], b[1], C[5]); }                    // a soft shine down the lit face
  return tip;
}

function rock(p) {
  const lump = (x, y, rx, ry) => p.shade(x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1, (px, py, out) => {
    const dx = (px - x) / rx, dy = (py - y) / ry, d = dx * dx + dy * dy; if (d > 1.18) return;
    out.c = d > 0.86 ? STONE[0] : dy < -0.35 && dx < 0.3 ? STONE[4] : dy < 0.05 ? STONE[3] : dx > 0.45 || dy > 0.5 ? STONE[1] : STONE[2];
  });
  lump(-12, -1.5, 8, 4.4); lump(11.5, -1, 8.5, 4); lump(-1, -1, 10, 4.2); lump(-1, 1.5, 20, 3.4);
  for (const [x, y] of [[-14, 0], [-6, -4], [7, 0], [15, -1], [1, 2], [-9, 2]]) p.px(x, y, STONE[1]);
  for (const [x, y] of [[-13, -4], [11, -3]]) p.px(x, y, STONE[4]);
}

export function drawBack(p, t, o) {
  const C = fit(o.palette, 8), ph = (t / meta.duration) % 1, lv = clamp(o.level ?? 1);
  blobShadow(p, 0, 22, 0.5, 4);
  if (lv > 0) pool(p, 0, 1, 26, 8, C[3], (0.2 + 0.1 * Math.sin(ph * TAU * 2)) * (0.4 + 0.6 * lv));
}

export function draw(p, t, o) {
  const C = fit(o.palette, 8), ph = (t / meta.duration) % 1, lv = clamp(o.level ?? 1), tips = [];
  // the three at the back stand behind the rock's front lip
  const live = CRYS.map((k, i) => ({ k, i, h: lv <= 0 ? 0 : k.h * (lv >= 1 ? 1 : clamp((lv - k.go * 0.8) / 0.35) * (0.55 + 0.45 * lv)) }));
  for (const c of live.slice(0, 3)) if (c.h >= 3) tips.push([crystal(p, C, c.k, c.h, ph, c.i), c.i]); else if (lv > 0 || c.i === 2) stub(p, C, c.k, lv);
  rock(p);
  for (const c of live.slice(3)) if (c.h >= 3) tips.push([crystal(p, C, c.k, c.h, ph, c.i), c.i]); else if (c.i % 2) stub(p, C, c.k, lv);
  if (lv <= 0) return;
  p.glow(0, -12, 20, C[3], 0.2 + 0.08 * Math.sin(ph * TAU * 2));
  for (const [tp, i] of tips) { const g = ((ph * 2 + i * 0.29) % 1); if (g < 0.22) glint(p, tp[0], tp[1] + 1, g < 0.07 || g > 0.15 ? 1 : 2, C[6], 0.35); }
  for (let j = 0; j < 7; j++) {                                                    // motes drifting up, each on its own loop
    const u = (ph * (1 + (j % 2)) + rand(o.seed, j) ) % 1, x = (rand(o.seed, j, 1) - 0.5) * 30 + Math.sin((u + j) * TAU) * 1.6, y = -4 - u * 30 - rand(o.seed, j, 2) * 6;
    const a = Math.sin(u * Math.PI); if (a < 0.25) continue;
    p.px(x, y, a > 0.8 ? WHITE : a > 0.5 ? C[6] : C[5]); p.light(x, y, C[4], 0.5 * a);
  }
}

// what is left of a mined crystal: a jagged dull stub
function stub(p, C, k, lv) {
  const x = k.x, y = -4, c0 = lv > 0 ? C[2] : STONE[2], c1 = lv > 0 ? C[4] : STONE[3];
  p.poly([[x - 2.5, y + 1], [x - 2, y - 2], [x - 0.5, y - 1], [x + 1, y - 3], [x + 2.5, y + 1]], STONE[0]);
  p.poly([[x - 1.6, y + 1], [x - 1.3, y - 1], [x, y], [x + 1, y - 1.6], [x + 1.6, y + 1]], c0); p.px(x - 1, y - 1, c1);
}
