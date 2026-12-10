// A boss rune stone: a weathered standing stone with one sigil cut into its face. The sigil is lit from inside
// in the stone's own color, breathes, and a spark of light travels along its strokes; motes rise off it.
// `sigil` (0..19) picks the mark and the cut of the stone, so every boss gets a stone of its own.
import { fit, clamp, rand, TAU, WHITE, hex, mix } from "../../core/index.js";
import { glint, blobShadow, pool } from "./_lib.js";

export const meta = {
  name: "Rune stone",
  desc: "A carved standing stone, lit from the top left, with one glowing sigil that breathes while a spark runs along its strokes; motes drift up. sigil 0..19 picks the mark and the stone's cut.",
  tags: ["pickup", "rune", "stone", "sigil", "boss", "relic", "loop"],
  size: [44, 52],
  origin: [22, 46],
  duration: 3.2,
  loop: true,
  fps: 12,
  bg: "ground",
  options: { palette: ["#06142a", "#0e2c5a", "#17509a", "#2a80d8", "#58b4ff", "#9adcff", "#dcf4ff", "#ffffff"], sigil: 0, seed: 5 },
};

const STONE = ["#121019", "#24212d", "#3b3746", "#595465", "#7d7789", "#a39db0"].map(hex);
// three cuts of stone (outline, clockwise from bottom left; y up is negative): menhir, tablet, broken shard
const CUTS = [
  [[-9, 0], [-10, -14], [-8, -27], [-3, -34], [3, -35], [8, -29], [10, -15], [9, 0]],
  [[-10, 0], [-10, -22], [-7, -30], [0, -33], [7, -30], [10, -22], [10, 0]],
  [[-9, 0], [-11, -12], [-9, -24], [-5, -28], [-2, -35], [4, -30], [7, -32], [10, -18], [9, 0]],
];
// sigils: strokes in a box x -5..5, y -7..7 (y down), one per boss
const SIGILS = [
  [[[0, -7], [0, 7]], [[-5, -4], [5, 4]], [[-5, 4], [5, -4]], [[-2, -7], [0, -5], [2, -7]], [[-2, 7], [0, 5], [2, 7]]],               // 0 frost star
  [[[-4, 7], [-4, -4], [0, -7], [4, -4], [4, 7]], [[0, -1], [0, 3]], [[-1, -2], [1, -2]]],                                          // 1 sealed gate
  [[[-3, -7], [-5, 5]], [[1, -7], [-1, 7]], [[5, -7], [3, 5]]],                                                 // 2 old claws
  [[[0, -7], [4, -3], [0, 1], [-4, -3], [0, -7]], [[0, 1], [0, 7]], [[-3, 5], [3, 5]]],                                             // 3 orb on a staff
  [[[-5, 4], [-5, -4], [-2, 0], [0, -7], [2, 0], [5, -4], [5, 4], [-5, 4]], [[-3, 7], [3, 7]]],                                     // 4 crown
  [[[0, -7], [0, 4]], [[-4, -2], [4, -2]], [[-2, 5], [0, 7], [2, 5], [0, 3], [-2, 5]]],                                             // 5 blade and drop
  [[[0, -7], [5, 0], [0, 7], [-5, 0], [0, -7]], [[0, -3], [2, 0], [0, 3], [-2, 0], [0, -3]]],                                       // 6 door in a door
  [[[3, -7], [-3, -1], [2, -1], [-3, 7]], [[-5, -5], [-3, -7]], [[3, 7], [5, 5]]],                                                  // 7 bolt
  [[[-5, -6], [5, 6]], [[5, -6], [-5, 6]], [[0, -7], [0, 7]], [[-3, -3], [3, -3], [3, 3], [-3, 3], [-3, -3]]],                      // 8 web
  [[[-5, 7], [0, -7], [5, 7], [-5, 7]], [[0, -7], [-1, -1], [1, 2], [0, 7]]],                                           // 9 cracked mountain
  [[[4, -7], [-3, -5], [-4, -2], [3, 0], [4, 3], [-3, 5], [-4, 7]], [[4, -7], [5, -5]]],                                            // 10 serpent
  [[[-5, 1], [0, -4], [5, 1]], [[-5, 6], [0, 1], [5, 6]], [[0, -8], [0, -5]], [[-3, -6], [-2, -4]], [[3, -6], [2, -4]]],            // 11 rising flame
  [[[-3, 1], [0, -1], [3, 1], [3, 5], [0, 7], [-3, 5], [-3, 1]], [[-5, -4], [-4, -2]], [[-4, -4], [-5, -2]], [[0, -7], [0, -4]], [[-1, -6], [1, -6]], [[5, -4], [4, -2]], [[4, -4], [5, -2]]],     // 12 paw
  [[[-4, -6], [4, -6], [5, 0], [2, 3], [-2, 3], [-5, 0], [-4, -6]], [[-2, -2], [-2, -1]], [[2, -2], [2, -1]], [[-2, 3], [-2, 7]], [[0, 3], [0, 7]], [[2, 3], [2, 7]]],   // 13 crowned skull
  [[[-5, -7], [-5, -2], [-2, 2], [2, 2], [5, -2], [5, -7]], [[0, 2], [0, 7]], [[-2, 5], [2, 5]]],                                   // 14 horns
  [[[0, 7], [0, -7]], [[-4, -7], [-4, -1], [0, 2]], [[4, -7], [4, -1], [0, 2]], [[-5, -5], [-3, -5]], [[3, -5], [5, -5]]],          // 15 three heads
  [[[-5, -6], [5, -6], [0, 7], [-5, -6]], [[0, -3], [0, 2]]],                                                                       // 16 the pit
  [[[0, 7], [0, -3]], [[0, 2], [-4, -2]], [[0, 0], [4, -4]], [[0, -3], [-3, -7]], [[0, -3], [2, -7]], [[-2, 7], [2, 7]]],           // 17 tree
  [[[-3, -1], [0, -4], [3, -1], [3, 3], [0, 6], [-3, 3], [-3, -1]], [[-3, -1], [-5, -7]], [[3, -1], [5, -7]], [[0, -1], [0, 3]], [[-4, 8], [4, 8]]],   // 18 horned throne
  [[[-5, 0], [-2, -4], [2, -4], [5, 0], [2, 4], [-2, 4], [-5, 0]], [[0, -1], [0, 1]], [[-4, 7], [4, -7]]],                                 // 19 the unseen eye
];

const inside = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };

function stone(p, cut, seed, tint) {
  const K = STONE.map((c, i) => mix(c, tint, i < 2 ? 0.3 : 0.16)), top = cut.reduce((m, q) => Math.min(m, q[1]), 0);
  p.shade(-13, -37, 13, 1, (px, py, out) => {
    const x = px + 0.5, y = py + 0.5; if (!inside(cut, x, y)) return;
    const edge = !inside(cut, x - 1.1, y) || !inside(cut, x + 1.1, y) || !inside(cut, x, y - 1.1) || py > -1;
    if (edge) { out.c = K[0]; return; }
    const litL = !inside(cut, x - 2.1, y), litT = !inside(cut, x, y - 2.1), dark = !inside(cut, x + 3.1, y), dark2 = !inside(cut, x + 5.1, y);
    const band = (py - top) / -top;                                             // 0 at the top, 1 at the foot
    out.c = litT && !dark ? K[5] : litL ? K[4] : dark ? K[1] : dark2 ? K[2] : band > 0.86 ? K[2] : (px + py * 2) % 9 === 0 && rand(seed, px, py) > 0.55 ? K[2] : K[3];
  });
  const crack = (x, y, n, dx) => { for (let i = 0; i < n; i++) { const cx = x + Math.round(i * dx + (rand(seed, i, x + 9) > 0.6 ? 1 : 0)), yy = y + i; if (inside(cut, cx + 2.5, yy + 0.5) && inside(cut, cx - 1.5, yy + 0.5)) { p.px(cx, yy, K[1]); p.px(cx - 1, yy, K[4]); } } };
  crack(5 + (seed % 3), -9, 5, -0.4); crack(-6 + (seed % 2), top + 6, 4, 0.5);
}

export function drawBack(p, t, o) {
  const C = fit(o.palette, 8), ph = (t / meta.duration) % 1;
  blobShadow(p, 0, 15, 0.5, 3);
  pool(p, 0, 1, 20, 6, C[3], 0.22 + 0.1 * Math.sin(ph * TAU));
}

export function draw(p, t, o) {
  const C = fit(o.palette, 8), ph = (t / meta.duration) % 1, k = clamp(Math.round(o.sigil ?? 0), 0, SIGILS.length - 1), cut = CUTS[k % 3], S = SIGILS[k], cy = -17 + (k % 3 === 2 ? 2 : 0);
  stone(p, cut, 11 + k * 7, C[2]);
  for (const [x, y] of [[-12, 0], [-11, 1], [11, 0], [12, 1], [-6, 1], [5, 1]]) p.px(x, y, STONE[k % 2 ? 2 : 1]);                 // rubble at the foot
  const breath = 0.5 + 0.5 * Math.sin(ph * TAU), hot = breath > 0.55 ? C[6] : C[5];
  const each = fn => { for (const st of S) for (let i = 0; i + 1 < st.length; i++) fn(st[i], st[i + 1]); };
  each((a, b) => { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.line(a[0] + dx, cy + a[1] + dy, b[0] + dx, cy + b[1] + dy, STONE[0]); });   // the groove: a dark rim around the cut
  each((a, b) => p.line(a[0], cy + a[1], b[0], cy + b[1], breath > 0.3 ? C[5] : C[4]));
  each((a, b) => { if (Math.abs(a[0] - b[0]) <= Math.abs(a[1] - b[1])) p.line(a[0], cy + a[1], b[0], cy + b[1], hot, 0.5 + 0.5 * breath); p.glowLine(a[0], cy + a[1], b[0], cy + b[1], 3, C[4], 0.1 + 0.14 * breath); });   // upright strokes burn brighter
  // a spark runs along the strokes, one stroke after another
  { let total = 0; const segs = []; for (const st of S) for (let i = 0; i + 1 < st.length; i++) { const L = Math.hypot(st[i + 1][0] - st[i][0], st[i + 1][1] - st[i][1]); segs.push([st[i], st[i + 1], total, L]); total += L; }
    for (const off of [0, 0.5]) { const d = ((ph + off) % 1) * total; for (const [a, b, s0, L] of segs) if (d >= s0 && d < s0 + L) { const u = (d - s0) / L, x = a[0] + (b[0] - a[0]) * u, y = cy + a[1] + (b[1] - a[1]) * u; p.px(x, y, WHITE); p.light(x, y, C[5], 0.9); p.glow(x, y, 4, C[4], 0.3); } } }
  p.glow(0, cy, 15, C[3], 0.3 + 0.22 * breath);
  { const g = (ph * 2) % 1; if (g < 0.2) { const top = cut.reduce((m, q) => (q[1] < m[1] ? q : m)); glint(p, top[0] - 2, top[1] + 3, g < 0.07 || g > 0.14 ? 1 : 2, C[6], 0.3); } }
  for (let j = 0; j < 6; j++) {                                                                                                   // motes drifting up, each on its own loop
    const u = (ph * (1 + (j % 2)) + rand(o.seed, j)) % 1, x = (rand(o.seed, j, 1) - 0.5) * 24 + Math.sin((u + j) * TAU) * 1.4, y = -6 - u * 32 - rand(o.seed, j, 2) * 5;
    const a = Math.sin(u * Math.PI); if (a < 0.3) continue;
    p.px(x, y, a > 0.8 ? WHITE : C[5]); p.light(x, y, C[4], 0.5 * a);
  }
}
