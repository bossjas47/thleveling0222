// งานภาพชุดใหม่ วาดด้วยเครื่องมือของ pixelfx (Painter ชุดสีไล่ระดับ และการ dither)
// ต้นไม้ ของประดับพื้น และสิ่งก่อสร้าง ทุกชิ้นวาดลงเฟรมแล้วแปลงเป็นแคนวาส
import { createFrame, composite, painterFor } from "../vendor/pixelfx/core/index.js";
import { hex, mix, ramp, RAMP } from "./grade.js";
import { NATIONS } from "./config.js";

export function paint(w, h, fn) {
  const f = createFrame(w, h), p = painterFor(f);
  fn(p);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"), img = g.createImageData(w, h);
  composite(f, img.data, null);
  g.putImageData(img, 0, 0);
  return c;
}
function rnd(seed) {
  let a = seed | 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const SHADOW = hex("#10141c");
const groundShadow = (p, cx, y, rx, ry) => p.ellipse(cx, y, rx, ry, SHADOW, 0.45);

/* ---------- ต้นไม้ ---------- */
const LEAF = [
  ramp(["#163a1c", "#215428", "#2f7434", "#45953e", "#67b54a", "#93d25e"]),   // ใบไม้ผลิ
  ramp(["#12321a", "#1b4a22", "#27682c", "#398636", "#52a340", "#78c050"]),   // ร้อน
  ramp(["#4a1c0a", "#7a2e0e", "#b04c12", "#d9761c", "#f0a22e", "#ffd060"]),   // ใบไม้ร่วง
  ramp(["#22362a", "#2e4a38", "#3e6148", "#52785a", "#6a906e", "#86a886"]),   // หนาว
];
const PINE = ramp(["#0e2a22", "#16402e", "#20583a", "#2e7248", "#428c56", "#5ea868"]);
const SNOWC = ramp(["#8fa6c8", "#b8cae4", "#dce6f4", "#f4f8fd", "#ffffff"]);
const BARK = RAMP.wood;

function broadleaf(L, size, snow, seed) {
  const R = rnd(seed), w = size * 2 + 6, h = size * 2 + 12, cx = w / 2, cy = size + 2;
  return paint(w, h, p => {
    groundShadow(p, cx, h - 3, size * 0.8, 2.5);
    p.rect(cx - 1.5, cy + size * 0.4, 3, h - 4 - (cy + size * 0.4), BARK[3]);
    p.rect(cx + 0.5, cy + size * 0.4, 1, h - 4 - (cy + size * 0.4), BARK[1]);
    p.rect(cx - 2.5, h - 5, 1, 1, BARK[2]); p.rect(cx + 1.5, h - 5, 1, 1, BARK[1]);
    // ก้อนใบ: ขอบมืด เนื้อใบ แล้วไล่แสงจากซ้ายบน
    const blobs = [[0, 0, size], [-size * 0.55, size * 0.25, size * 0.62], [size * 0.55, size * 0.3, size * 0.6], [0, -size * 0.35, size * 0.7]];
    for (const [dx, dy, r] of blobs) p.circle(cx + dx, cy + dy, r + 1, L[0]);
    for (const [dx, dy, r] of blobs) p.circle(cx + dx, cy + dy, r, (d, a) => {
      const lit = -Math.cos(a - Math.PI * 1.25) * d;                // -1 มืดสุด .. 1 สว่างสุด (แสงจากซ้ายบน)
      return lit > 0.45 ? L[4] : lit > 0.05 ? L[3] : lit > -0.4 ? L[2] : L[1];
    });
    for (let i = 0; i < size * 2.2; i++) {                           // กระจุกใบสว่างและเงาในพุ่ม
      const a = R() * 6.283, d = R() * size * 0.8, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.9;
      const up = x - cx + (y - cy) < 0;
      p.rect(x, y, 2, 1, up ? L[5] : L[1]); p.px(x + (up ? 0 : 1), y + 1, up ? L[4] : L[0]);
    }
    if (snow) {
      for (const [dx, dy, r] of blobs) p.ellipse(cx + dx - 0.5, cy + dy - r * 0.45, r * 0.8, r * 0.5, (d, a) => (Math.cos(a) < -0.2 ? SNOWC[4] : SNOWC[2]), d => (d < 0.75 ? 1 : 0.5));
    }
  });
}
function conifer(size, snow, seed) {
  const w = size * 2 + 4, h = size * 3 + 8, cx = w / 2, L = PINE;
  return paint(w, h, p => {
    groundShadow(p, cx, h - 3, size * 0.7, 2);
    p.rect(cx - 1, h - 7, 2, 4, BARK[2]); p.px(cx, h - 6, BARK[1]);
    const tiers = 4;
    for (let i = tiers - 1; i >= 0; i--) {
      const top = 1 + i * size * 0.55, half = size * (0.45 + i * 0.19), bot = top + size * 1.05;
      p.tri(cx, top - 1, cx - half - 1, bot + 1, cx + half + 1, bot + 1, L[0]);
      p.tri(cx, top, cx - half, bot, cx + half, bot, (x, y) => (x < cx - 1 ? (y > bot - 2 ? L[2] : L[3]) : y > bot - 2 ? L[1] : L[2]));
      p.tri(cx, top, cx - half * 0.55, bot - 2, cx - 1, bot - 3, L[4], 0.6);
      if (snow) { p.tri(cx, top, cx - half * 0.75, top + size * 0.6, cx + half * 0.5, top + size * 0.5, SNOWC[4]); p.tri(cx, top + 1, cx + half * 0.55, top + size * 0.55, cx + 1, top + size * 0.5, SNOWC[2]); }
    }
  });
}

/* ---------- ของประดับพื้น ---------- */
const ROCK = ramp(["#2e2a34", "#45404c", "#615b66", "#827c84", "#a39ea4", "#c6c2c6"]);
function boulder(r, snow, seed) {
  const R = rnd(seed), w = r * 2 + 4, h = r * 2 + 3, cx = w / 2, cy = h - r - 1;
  return paint(w, h, p => {
    groundShadow(p, cx + 1, h - 2, r, 1.6);
    p.ellipse(cx, cy, r + 1, r * 0.8 + 1, ROCK[0]);
    p.ellipse(cx, cy, r, r * 0.8, (d, a) => { const lit = -Math.cos(a - Math.PI * 1.25) * d; return lit > 0.4 ? ROCK[4] : lit > 0 ? ROCK[3] : lit > -0.45 ? ROCK[2] : ROCK[1]; });
    for (let i = 0; i < r; i++) p.px(cx - r * 0.5 + R() * r, cy - r * 0.3 + R() * r * 0.8, ROCK[1]);
    if (snow) p.ellipse(cx - 0.5, cy - r * 0.45, r * 0.75, r * 0.35, SNOWC[4]);
  });
}
// ภูเขา: ทรงยอดแหลมขอบหยัก สันเขาแบ่งด้านรับแสง (ซ้าย) กับด้านเงา (ขวา) ยอดมีหิมะขอบซิกแซก
function mountain(w, h, snow, seed) {
  const R = rnd(seed), ax = w * (0.4 + R() * 0.2), base = h - 2;
  const L = [[ax, 1]], Rt = [];
  for (let i = 1; i <= 4; i++) { const t = i / 4; L.push([ax - (ax - 1) * t + (i < 4 ? (R() - 0.5) * w * 0.14 : 0), 1 + (base - 1) * t]); }
  for (let i = 4; i >= 1; i--) { const t = i / 4; Rt.push([ax + (w - 2 - ax) * t + (i < 4 ? (R() - 0.5) * w * 0.14 : 0), 1 + (base - 1) * t]); }
  const pts = [...L, ...Rt], k1 = R() * 6, k2 = R() * 6, foot = w * (0.45 + R() * 0.2);
  const ridgeX = y => { const t = (y - 1) / (base - 1); return ax + (foot - ax) * t + Math.sin(t * 5 + k1) * w * 0.07 * t; };
  const spur = y => { const t = (y - 1) / (base - 1); return ax - w * 0.34 * t + Math.sin(t * 7 + k2) * w * 0.05; };
  const snowY = x => h * snow + Math.abs(((x + seed * 3) % 6) - 3) * 1.4 + (x > ridgeX(h * snow) ? 2 : 0);
  return paint(w, h, p => {
    groundShadow(p, w / 2 + 2, base, w * 0.48, 2.4);
    p.poly(pts.map(([x, y]) => [x + (x < ax ? -1 : 1), y + (y > base - 1 ? 1 : -1)]), ROCK[0]);
    p.poly(pts, (x, y) => {
      const lit = x < ridgeX(y), sp = lit && x < spur(y) && y > h * 0.35, n = ((x * 7 + y * 13 + seed) % 11) < 2;
      if (y < snowY(x)) return lit ? (sp ? SNOWC[2] : n ? SNOWC[3] : SNOWC[4]) : n ? SNOWC[0] : SNOWC[1];
      if (lit) return sp ? (n ? ROCK[2] : ROCK[3]) : n ? ROCK[5] : ROCK[4];
      return n ? ROCK[1] : y > base - 4 ? ROCK[1] : ROCK[2];
    });
    for (let y = 3; y < base; y++) { p.px(ridgeX(y), y, y < snowY(ridgeX(y)) ? SNOWC[2] : ROCK[1]); if (y > h * 0.35 && y % 2) p.px(spur(y), y, y < snowY(spur(y)) ? SNOWC[1] : ROCK[2]); }
    for (let i = 0; i < w / 3; i++) { const x = 3 + R() * (w - 6); p.px(x, base - R() * 3, ROCK[i % 2 ? 3 : 1]); }
  });
}
function tuft(G, seed) {
  const R = rnd(seed);
  return paint(7, 6, p => { for (let i = 0; i < 4; i++) { const x = 1 + i * 1.5, hgt = 2 + Math.floor(R() * 3); p.line(x, 5, x + (i - 1.5) * 0.6, 5 - hgt, i % 2 ? G[1] : G[4]); } });
}
function flowers(seed) {
  const R = rnd(seed), cols = ["#f25c8a", "#ffd84a", "#ffffff", "#b48cff", "#ff8a3c"].map(hex);
  return paint(10, 8, p => { for (let i = 0; i < 5; i++) { const x = 1 + R() * 8, y = 2 + R() * 5, c = cols[Math.floor(R() * cols.length)]; p.px(x, y + 1, hex("#2f7434")); p.px(x, y, c); if (R() < 0.5) p.px(x + 1, y, c); } });
}
function reeds() {
  return paint(8, 12, p => { for (let i = 0; i < 4; i++) { const x = 1 + i * 2; p.line(x, 11, x + (i % 2 ? 1 : 0), 3 + (i % 3), hex("#6f8f3c")); p.rect(x + (i % 2 ? 1 : 0) - 0.5, 2 + (i % 3), 1, 3, hex("#6a4424")); } });
}
function cactus() {
  const C = ramp(["#1f4a2a", "#2f6e38", "#48934a", "#6cb45c"]);
  return paint(11, 15, p => {
    groundShadow(p, 6, 13.5, 4, 1.4);
    p.rect(4, 2, 4, 12, C[2]); p.rect(4, 2, 1, 12, C[3]); p.rect(7, 2, 1, 12, C[0]); p.rect(5, 1, 2, 1, C[2]);
    p.rect(1, 6, 3, 2, C[2]); p.rect(1, 4, 2, 2, C[2]); p.px(1, 4, C[3]); p.rect(8, 8, 3, 2, C[1]); p.rect(9, 5, 2, 3, C[1]); p.px(10, 5, C[0]);
    p.px(5, 4, hex("#e8f0c0")); p.px(6, 8, hex("#e8f0c0")); p.px(5, 11, hex("#e8f0c0"));
  });
}

/* ---------- สิ่งก่อสร้าง ---------- */
const STONE = ramp(["#2a2832", "#3f3c48", "#585562", "#75727e", "#95929c", "#b8b6bc", "#d8d6da"]);
const PLASTER = ramp(["#8a7c62", "#b5a684", "#d6c8a4", "#ebe0c2", "#f8f0dc"]);
const TIMBER = ramp(["#24140a", "#3a2212", "#56341c", "#744a28"]);
const THATCH = ramp(["#5a4420", "#7c6230", "#a08442", "#c4a658", "#e0c878"]);
const GLASS = hex("#22304a"), LIT = hex("#ffd870");
function roofRamp(color) {
  const c = hex(color), k = hex("#0a0612"), w = hex("#fff4dc");
  return [mix(c, k, 0.72), mix(c, k, 0.5), mix(c, k, 0.25), c, mix(c, w, 0.25), mix(c, w, 0.5)];
}
// ก่ออิฐ: แถวอิฐสลับฟันปลา มีรอยปูนเข้มและอิฐสุ่มอ่อนแก่
function bricks(p, x, y, w, h, S, seed, bw = 6, bh = 4) {
  const R = rnd(seed);
  p.rect(x, y, w, h, S[3]);
  for (let r = 0; r * bh < h; r++) {
    const yy = y + r * bh, off = r % 2 ? bw / 2 : 0;
    p.rect(x, yy + bh - 1, w, 1, S[1]);
    for (let bx = -off; bx < w; bx += bw) {
      const x0 = Math.max(0, bx), x1 = Math.min(w, bx + bw - 1);
      if (x1 <= x0) continue;
      const t = R();
      if (t < 0.22) p.rect(x + x0, yy, x1 - x0, bh - 1, S[4]); else if (t > 0.8) p.rect(x + x0, yy, x1 - x0, bh - 1, S[2]);
      if (bx + bw - 1 < w && bx + bw - 1 >= 0) p.rect(x + bx + bw - 1, yy, 1, bh - 1, S[1]);
    }
  }
  p.rect(x, y, 1, h, S[5]); p.rect(x + w - 2, y, 2, h, S[2], 0.6); p.rect(x + w - 1, y, 1, h, S[1]);
}
function gableRoof(p, x0, x1, top, base, Rf, thatch) {
  const cx = (x0 + x1) / 2;
  p.tri(cx, top - 1, x0 - 1, base + 1, x1 + 1, base + 1, Rf[0]);
  p.tri(cx, top, x0, base, x1, base, (x, y) => {
    const row = Math.floor((y - top) / 3) % 2, left = x < cx;
    if (thatch) return left ? (row ? THATCH[3] : THATCH[2]) : row ? THATCH[2] : THATCH[1];
    return left ? (row ? Rf[4] : Rf[3]) : row ? Rf[2] : Rf[1];
  });
  for (let y = top + 3; y < base; y += 3) p.line(cx - (y - top) * (cx - x0) / (base - top), y, cx + (y - top) * (x1 - cx) / (base - top), y, thatch ? THATCH[0] : Rf[0], 0.55);
  p.line(cx, top, x0, base, thatch ? THATCH[4] : Rf[5]); p.line(x0 - 1, base, x1 + 1, base, Rf[0]);
}

// ---------- อาคารยุคกลางมุมเฉียง: เห็นผนังหน้า ผนังจั่วด้านขวา และหลังคาลาดมุงเป็นแถว ----------
const SLATE = ramp(["#1c2230", "#2b3446", "#3d485c", "#536074", "#6e7c90", "#8e9cae"]);
const SHINGLE = ramp(["#2a1a10", "#44291a", "#5e3b24", "#7a5030", "#96683e", "#b48652"]);
const CLAY = ramp(["#4a160e", "#742416", "#9c3a20", "#bc5430", "#d47648", "#e89a68"]);
const STRAW = ramp(["#4e3c1a", "#74602c", "#988040", "#b89e54", "#d4bc6c", "#ecd88c"]);
const DIRT = ramp(["#4a3a26", "#62492e", "#7c5e3a", "#977648", "#b08e5c"]);
const WALLS = {
  timber: { lit: PLASTER[3], mid: PLASTER[2], dark: PLASTER[1], beam: TIMBER[1] },
  stone: { lit: STONE[4], mid: STONE[3], dark: STONE[2], beam: STONE[1] },
  plank: { lit: RAMP.wood[4], mid: RAMP.wood[3], dark: RAMP.wood[2], beam: RAMP.wood[1] },
};
function cottage(p, o) {
  const { x, base, w, wh, dx = 8, dy = 5, rh = 11, wall = "timber", roof = SLATE, seed = 1 } = o;
  const W = WALLS[wall], R = rnd(seed), top = base - wh, ridge = base - dy / 2 - wh - rh;
  const B = [x + w, base], C = [x + w + dx, base - dy], C1 = [x + w + dx, base - dy - wh], R1 = [x + w + dx / 2, ridge], R0 = [x + dx / 2, ridge];
  // ผนังจั่วด้านขวา (ด้านเงา)
  p.poly([[B[0], B[1] + 1], [C[0] + 1, C[1] + 1], [C1[0] + 1, C1[1]], [R1[0], R1[1] - 1], [B[0], top]], STONE[0]);
  p.poly([B, C, C1, R1, [B[0], top]], (px, py) => {
    if (wall === "stone") { const row = Math.floor((py + (px - B[0]) * 0.6) / 3); return (Math.floor(px + row * 2) % 4 === 0 || Math.floor(py + (px - B[0]) * 0.6) % 3 === 0) ? STONE[1] : row % 3 ? W.dark : STONE[2]; }
    if (wall === "plank") return Math.floor(px) % 3 === 0 ? W.beam : W.dark;
    return W.dark;
  });
  if (wall === "timber") {
    p.line(B[0], top, C1[0], C1[1], W.beam); p.line(B[0] + dx / 2, base - dy / 2 - 1, R1[0], ridge + 2, W.beam);
    p.line(B[0], top, R1[0], ridge + 3, TIMBER[0], 0.6); p.line(C1[0], C1[1], R1[0], ridge + 3, TIMBER[0], 0.6); p.line(C[0], C[1], C1[0], C1[1], W.beam);
  }
  if (o.sideWin !== false) { const sx = B[0] + dx / 2 - 1, sy = base - dy / 2 - wh * 0.62; p.rect(sx, sy, 2, 3, GLASS); p.px(sx, sy, hex("#7fa8d8")); }
  // ผนังหน้า
  if (wall === "stone") bricks(p, x, top, w, wh, STONE, seed, 5, 3);
  else if (wall === "plank") { p.rect(x, top, w, wh, W.mid); for (let i = 0; i < w; i += 3) p.rect(x + i, top, 1, wh, W.dark); p.rect(x, top, 1, wh, W.lit); }
  else {
    p.rect(x, top, w, wh, W.lit); bricks(p, x, base - 2, w, 2, STONE, seed, 5, 2);
    const n = Math.max(2, Math.round(w / 7));
    for (let i = 0; i <= n; i++) p.rect(Math.round(x + (w - 1) * i / n), top, 1, wh - 2, W.beam);
    p.rect(x, top + Math.floor(wh / 2) - 1, w, 1, W.beam);
    for (let i = 0; i < n; i++) if (i % 2 === 0) p.line(x + (w - 1) * i / n + 1, base - 3, x + (w - 1) * (i + 1) / n - 1, top + wh / 2, TIMBER[2]);
  }
  p.rect(x, top, w, 2, STONE[0], 0.45);                       // เงาชายคา
  for (const [wx, wy, ww = 3, wwh = 3] of o.wins || []) { p.rect(x + wx - 1, top + wy - 1, ww + 2, wwh + 2, TIMBER[0]); p.rect(x + wx, top + wy, ww, wwh, GLASS); p.px(x + wx, top + wy, hex("#7fa8d8")); p.rect(x + wx - 1, top + wy + wwh, ww + 2, 1, TIMBER[2]); }
  if (o.door !== undefined) {
    const dw = o.doorW || 4, dh = Math.min(wh - 1, o.doorH || 7), d0 = x + o.door;
    p.rect(d0 - 1, base - dh - 1, dw + 2, dh + 1, TIMBER[0]); p.rect(d0, base - dh, dw, dh, o.doorC || TIMBER[2]); p.rect(d0 + dw - 1, base - dh, 1, dh, TIMBER[1]);
    if (dw >= 7) p.rect(d0 + Math.floor(dw / 2), base - dh, 1, dh, TIMBER[0]); else p.px(d0 + dw - 2, base - dh / 2, hex("#e8c060"));
  }
  // ปล่องไฟ (อยู่หลังสันหลังคา)
  if (o.chimney !== undefined) { const cx = x + o.chimney, cy = ridge - 4; p.rect(cx, cy, 4, 9, STONE[3]); p.rect(cx + 3, cy, 1, 9, STONE[1]); p.rect(cx - 1, cy - 1, 6, 2, STONE[5]); p.rect(cx - 1, cy, 6, 1, STONE[2]); }
  // หลังคาด้านหน้า: มุงเป็นแถว แถวล่างเข้ม สันสว่าง
  const e0 = [x - 2, top + 1], e1 = [x + w + 1, top + 1];
  p.poly([[e0[0] - 1, e0[1] + 1], [e1[0] + 1, e1[1] + 1], [R1[0] + 1, ridge - 1], [R0[0] - 1, ridge - 1]], roof[0]);
  p.poly([e0, e1, [R1[0], ridge], [R0[0], ridge]], (px, py) => {
    const t = py - ridge, row = Math.floor(t / 2), k = Math.floor(px + row * 3 + (o.thatch ? R() * 2 : 0));
    if (o.thatch) return t < 1 ? roof[5] : row % 2 ? (k % 3 ? roof[3] : roof[2]) : k % 4 ? roof[4] : roof[3];
    if (t < 1) return roof[5];
    if (Math.floor(t) % 2 === 1) return roof[1];
    return k % 4 === 0 ? roof[1] : (row + Math.floor(k / 4)) % 5 === 0 ? roof[4] : roof[3];
  });
  p.line(e0[0], e0[1], e1[0], e1[1], roof[0]); p.line(e0[0], e0[1] - 1, e1[0], e1[1] - 1, roof[2]);
  p.line(e1[0], e1[1], R1[0], ridge, roof[4]); p.line(e1[0] + 1, e1[1], R1[0] + 1, ridge, roof[0]);        // ปั้นลมด้านจั่ว
  p.line(R1[0] + 1, ridge, C1[0] + 1, C1[1] - 1, roof[1]); p.line(R1[0] + 1, ridge + 1, C1[0] + 1, C1[1], roof[0]);   // ชายหลังคาด้านหลัง
  p.line(R0[0], ridge, R1[0], ridge, roof[5]);
}
const barrel = (p, x, y) => { p.rect(x, y, 4, 5, RAMP.wood[3]); p.rect(x, y, 1, 5, RAMP.wood[5]); p.rect(x + 3, y, 1, 5, RAMP.wood[1]); p.rect(x, y + 1, 4, 1, STONE[2]); p.rect(x, y + 3, 4, 1, STONE[2]); };
const crate = (p, x, y, sz = 5) => { p.rect(x, y, sz, sz, RAMP.wood[4]); p.rect(x, y, sz, 1, RAMP.wood[5]); p.rect(x, y + sz - 1, sz, 1, RAMP.wood[1]); p.rect(x + sz - 1, y, 1, sz, RAMP.wood[2]); p.line(x, y, x + sz - 1, y + sz - 1, RAMP.wood[2]); };
const fence = (p, x, y, len) => { for (let i = 0; i < len; i += 4) { p.rect(x + i, y - 3, 1, 4, RAMP.wood[4]); p.px(x + i, y - 3, RAMP.wood[5]); } p.rect(x, y - 2, len - 2, 1, RAMP.wood[3]); };
const yard = (p, cx, y, rx, ry) => { p.ellipse(cx, y, rx, ry, DIRT[1]); p.ellipse(cx, y - 0.5, rx - 1.5, ry - 0.8, (d, a) => ((Math.floor(a * 9 + d * 7) % 4) ? DIRT[2] : DIRT[3])); };
const banner = (p, x, y, B) => { p.rect(x, y, 3, 5, B[3]); p.rect(x + 2, y, 1, 5, B[1]); p.px(x + 1, y + 5, B[3]); p.rect(x, y, 3, 1, hex("#e8c060")); };

export const HOUSE = { w: 40, h: 38, win: [[8, 26, 3, 3]], n: 4 };
const HOUSES = [
  { wall: "timber", roof: SLATE, wins: [[3, 3]], door: 12, chimney: 14 },
  { wall: "stone", roof: SHINGLE, wins: [[3, 3], [17, 3]], door: 10, chimney: 5 },
  { wall: "stone", roof: STRAW, thatch: true, wins: [[3, 3]], door: 13 },
  { wall: "timber", roof: CLAY, wins: [[3, 3], [17, 3]], door: 10, chimney: 16 },
];
function house(color, variant) {
  const H = HOUSES[variant], B = roofRamp(color);
  return paint(HOUSE.w, HOUSE.h, p => {
    yard(p, 19, 35, 18, 3); groundShadow(p, 22, 35, 16, 2);
    cottage(p, { x: 5, base: 35, w: 23, wh: 10, dx: 8, dy: 5, rh: 12, seed: 5 + variant * 7, ...H });
    banner(p, 5 + H.door + 5, 27, B);
    if (variant === 1) barrel(p, 1, 31); if (variant === 2) fence(p, 0, 36, 7); if (variant === 3) crate(p, 0, 31, 4);
    if (variant === 0) { p.rect(1, 33, 3, 3, hex("#3a7a3a")); p.px(2, 32, hex("#ff8ab0")); p.px(1, 33, hex("#ffd84a")); }
  });
}

// ชุดเครื่องมือวาดอาคาร ให้ tierart.js ใช้วาดส่วนต่อเติมของอาคารขั้น 2 และ 3 ในลายเส้นเดียวกัน
export const KIT = { cottage, bricks, barrel, crate, fence, yard, banner, groundShadow: (p, cx, y, rx, ry) => groundShadow(p, cx, y, rx, ry), roofRamp, HOUSES, STONE, PLASTER, TIMBER, SLATE, SHINGLE, CLAY, STRAW, DIRT, GLASS, LIT };
export const STORE = { w: 46, h: 42 };
function store(color) {
  const B = roofRamp(color);
  return paint(STORE.w, STORE.h, p => {
    yard(p, 22, 39, 21, 3); groundShadow(p, 25, 39, 19, 2.2);
    cottage(p, { x: 5, base: 39, w: 28, wh: 12, dx: 9, dy: 5, rh: 14, wall: "plank", roof: SHINGLE, door: 9, doorW: 9, doorH: 9, doorC: RAMP.wood[2], seed: 31, sideWin: false });
    p.rect(14, 28, 9, 1, B[3]); p.rect(14, 29, 9, 1, B[1]);
    barrel(p, 0, 34); barrel(p, 26, 34); crate(p, 30, 35, 5); crate(p, 1, 30, 4); p.rect(34, 37, 6, 3, STRAW[3]); p.rect(34, 37, 6, 1, STRAW[5]);
  });
}

// ค่ายประจำสาย 7 แบบ: สุสาน แท่นเงา คอกสัตว์ รังแมลง หอธนูน้ำแข็ง เตาหลอม รังไข่มังกร
export const CAMP = { w: 44, h: 42 };
// ค่ายตั้งบนลานดินเดียวกับอาคารอื่น มีรั้ว ธง และของวางรอบ ๆ
function camp(color, kind) {
  const core = campCore(color, kind), B = roofRamp(color);
  const base = paint(CAMP.w, CAMP.h, p => { yard(p, 22, 38, 21, 3.5); if (kind !== 3 && kind !== 6) fence(p, 0, 40, 9); });
  const top = paint(CAMP.w, CAMP.h, p => {
    if (kind === 0) { p.rect(38, 30, 4, 8, STONE[3]); p.rect(38, 29, 4, 1, STONE[5]); p.rect(39, 32, 2, 1, STONE[1]); }
    if (kind === 2) { p.rect(36, 34, 7, 4, STRAW[2]); p.rect(36, 34, 7, 1, STRAW[5]); barrel(p, 1, 33); }
    if (kind === 4 || kind === 5) { crate(p, 37, 33, 5); barrel(p, 1, 33); }
    if (kind === 1) for (const x of [2, 40]) { p.rect(x, 30, 2, 8, hex("#241e30")); p.px(x, 29, hex("#b48cff")); p.px(x + 1, 28, hex("#e0d0ff")); }
    p.rect(40, 14, 1, 12, TIMBER[0]); if (kind !== 1 && kind !== 3) { p.rect(35, 14, 5, 4, B[3]); p.rect(35, 17, 5, 1, B[1]); p.px(35, 18, B[3]); }
  });
  const c = document.createElement("canvas"); c.width = CAMP.w; c.height = CAMP.h;
  const g = c.getContext("2d"); g.drawImage(base, 0, 0); g.drawImage(core, 5, 4); g.drawImage(top, 0, 0);
  return c;
}
function campCore(color, kind) {
  const B = roofRamp(color), PL = RAMP.wood;
  return paint(34, 36, p => {
    groundShadow(p, 17, 34, 15, 2.4);
    const flag = (x, y) => { p.rect(x, y, 1, 9, STONE[1]); p.rect(x + 1, y, 5, 3, B[3]); p.rect(x + 1, y + 2, 5, 1, B[1]); };
    if (kind === 0) {                                // สุสานอัศวิน: ห้องเก็บศพหินกับป้ายหลุม
      bricks(p, 8, 16, 18, 17, STONE, 3);
      p.tri(17, 7, 5, 17, 29, 17, STONE[1]); p.tri(17, 9, 8, 17, 26, 17, STONE[4]);
      p.rect(14, 22, 6, 11, hex("#0c0a12")); p.rect(14, 21, 6, 1, STONE[1]); p.rect(16, 12, 2, 4, hex("#b48cff")); p.rect(15, 13, 4, 1, hex("#b48cff"));
      for (const x of [2, 28]) { p.rect(x, 26, 4, 7, STONE[3]); p.rect(x, 25, 4, 1, STONE[5]); p.rect(x + 1, 28, 2, 1, STONE[1]); }
    } else if (kind === 1) {                         // แท่นเงา: เสาหินดำกับเปลวเงา
      p.rect(6, 29, 22, 4, hex("#1a1622")); p.rect(8, 26, 18, 3, hex("#241e30")); p.rect(6, 29, 22, 1, hex("#3a3050"));
      p.tri(17, 2, 11, 26, 23, 26, hex("#0c0a12")); p.tri(17, 5, 14, 26, 17, 26, hex("#2c2440"));
      p.circle(17, 14, 2.4, hex("#8a5cff")); p.circle(17, 14, 1.2, hex("#e0d0ff"));
      for (const x of [9, 24]) { p.rect(x, 22, 1, 4, hex("#5a3cb0")); p.rect(x, 20, 1, 2, hex("#b48cff")); }
    } else if (kind === 2) {                         // คอกสัตว์ศึก: รั้วไม้กับเพิง
      p.rect(4, 18, 26, 15, hex("#5a4a30")); p.rect(4, 18, 26, 2, PL[2]);
      gableRoof(p, 2, 32, 8, 19, roofRamp("#7a5a34"), false);
      p.rect(12, 23, 10, 10, hex("#1c140c")); p.rect(12, 22, 10, 1, PL[1]);
      for (let x = 1; x < 34; x += 4) { p.rect(x, 27, 2, 7, PL[4]); p.rect(x, 27, 2, 1, PL[5]); }
      p.rect(0, 29, 34, 1, PL[3]); p.rect(15, 26, 2, 2, hex("#ffd76a")); p.rect(18, 26, 2, 2, hex("#ffd76a"));
      flag(27, 2);
    } else if (kind === 3) {                         // รังแมลง: เนินรังมีรู
      p.ellipse(17, 26, 14, 9, hex("#5c5a22")); p.ellipse(17, 20, 10, 9, hex("#74722c")); p.ellipse(16, 14, 6, 7, hex("#8c8a38"));
      p.ellipse(14, 12, 2, 3, hex("#a8a650"));
      for (const [x, y, r] of [[12, 24, 2.2], [21, 21, 1.8], [17, 15, 1.6], [24, 28, 1.6], [8, 29, 1.4]]) { p.circle(x, y, r, hex("#14160a")); p.px(x, y - r, hex("#2c3010")); }
      p.rect(27, 12, 2, 1, hex("#b4ff5a")); p.rect(5, 17, 2, 1, hex("#b4ff5a")); p.rect(22, 8, 1, 1, hex("#b4ff5a"));
    } else if (kind === 4) {                         // หอธนูน้ำแข็ง: หอสูงหลังคาน้ำแข็ง
      bricks(p, 11, 12, 12, 21, STONE, 5);
      p.rect(9, 12, 16, 2, STONE[5]); for (let x = 9; x < 25; x += 4) p.rect(x, 9, 3, 3, STONE[4]);
      p.tri(17, 0, 10, 10, 24, 10, hex("#bfe8ff")); p.tri(17, 2, 13, 10, 17, 10, hex("#ffffff")); p.tri(17, 0, 21, 10, 24, 10, hex("#7fc0e8"));
      p.rect(16, 17, 2, 5, hex("#0c1018")); p.rect(15, 26, 4, 7, hex("#0c1018")); p.rect(15, 25, 4, 1, STONE[1]);
      for (const x of [10, 14, 20]) p.tri(x + 1, 18, x, 14, x + 2, 14, hex("#dff4ff"));
    } else if (kind === 5) {                         // เตาหลอมอสูร: เตาหินปากแดง
      bricks(p, 5, 17, 24, 16, STONE, 7);
      p.rect(3, 15, 28, 3, STONE[1]); p.rect(20, 4, 7, 12, STONE[2]); p.rect(19, 3, 9, 2, STONE[4]);
      p.ellipse(15, 28, 6, 5, hex("#2a0c06")); p.ellipse(15, 29, 4.5, 3.5, hex("#d8421c")); p.ellipse(15, 30, 3, 2, hex("#ffb23a")); p.rect(14, 30, 2, 1, hex("#fff2b0"));
      p.rect(22, 1, 2, 2, hex("#ff7a2a")); p.px(24, 0, hex("#ffd76a")); flag(5, 6);
    } else {                                         // รังไข่มังกร: รังหินกับไข่ใบใหญ่
      p.ellipse(17, 29, 15, 5, STONE[2]); p.ellipse(17, 28, 12, 3.5, hex("#3a2a1c"));
      for (const [x, h] of [[3, 9], [8, 5], [26, 6], [30, 10]]) p.tri(x, 28 - h, x - 2, 30, x + 2, 30, STONE[4]);
      p.ellipse(17, 20, 6.5, 9, hex("#b8862c")); p.ellipse(15.5, 18, 4, 6.5, hex("#e0b446")); p.ellipse(14.5, 15.5, 1.6, 2.6, hex("#fff0a8"));
      for (const [x, y] of [[19, 14], [21, 21], [15, 25], [13, 21]]) p.rect(x, y, 2, 1, hex("#7a5410"));
      p.line(17, 12, 18, 15, hex("#5a3c08")); p.line(18, 15, 16, 17, hex("#5a3c08"));
    }
  });
}

// สิ่งก่อสร้างเศรษฐกิจ: เหมืองหิน เหมืองเหล็ก ตลาด โรงตีเหล็ก กระท่อมหมอ บ่อน้ำ กำแพง
export const ECO = { w: 44, h: 42 };
function eco(color, kind) {
  const B = roofRamp(color), PL = RAMP.wood, CREAM = [hex("#f2ead6"), hex("#cfc6ae")];
  return paint(ECO.w, ECO.h, p => {
    const stall = (x, y, w, c0, c1) => {               // แผงขายของ: เสาไม้ โต๊ะ และผ้าใบลายทาง
      p.rect(x, y + 7, 1, 9, PL[2]); p.rect(x + w - 1, y + 7, 1, 9, PL[2]);
      p.rect(x, y + 11, w, 5, PL[3]); p.rect(x, y + 11, w, 1, PL[5]); p.rect(x, y + 15, w, 1, PL[1]);
      for (let i = 0; i < w + 2; i++) { const st = Math.floor(i / 2) % 2; p.rect(x - 1 + i, y, 1, 7, st ? c0[0] : c1[0]); p.rect(x - 1 + i, y + 5, 1, 2, st ? c0[1] : c1[1]); if (i % 4 < 2) p.px(x - 1 + i, y + 7, st ? c0[1] : c1[1]); }
      p.rect(x - 1, y, w + 2, 1, hex("#ffffff"), 0.35);
    };
    if (kind === "quarry") {
      yard(p, 22, 37, 20, 4); p.ellipse(22, 33, 17, 7, STONE[1]); p.ellipse(22, 32, 14, 5, STONE[2]); p.ellipse(20, 31, 9, 3, STONE[3]);
      for (const [x, y, w, h, c] of [[6, 22, 9, 8, 4], [14, 17, 10, 12, 5], [24, 23, 9, 8, 3], [31, 28, 7, 6, 4], [3, 30, 6, 5, 3]]) { p.rect(x, y, w, h, STONE[c]); p.rect(x, y, w, 1, STONE[6]); p.rect(x, y, 1, h, STONE[5]); p.rect(x + w - 1, y, 1, h, STONE[1]); p.rect(x, y + h - 1, w, 1, STONE[1]); p.px(x + 2, y + 3, STONE[2]); }
      p.rect(36, 8, 2, 29, PL[3]); p.rect(37, 8, 1, 29, PL[1]); p.line(37, 9, 22, 13, PL[4]); p.line(37, 20, 28, 12, PL[2]); p.rect(22, 13, 1, 6, STONE[1]); p.rect(20, 19, 5, 4, STONE[5]); p.rect(20, 22, 5, 1, STONE[2]);   // ปั้นจั่นไม้
      p.line(3, 38, 9, 33, PL[4]); p.rect(8, 32, 3, 2, STONE[5]);
    } else if (kind === "mine") {
      yard(p, 22, 38, 20, 3);
      p.poly([[2, 38], [10, 14], [20, 6], [31, 12], [42, 38]], STONE[0]); p.poly([[3, 38], [11, 15], [20, 8], [30, 13], [41, 38]], (x, y) => (x < 20 - (y - 8) * 0.15 ? ((x * 3 + y * 5 | 0) % 9 < 2 ? STONE[5] : STONE[4]) : (x * 3 + y * 5 | 0) % 9 < 2 ? STONE[1] : STONE[2]));
      p.rect(14, 22, 14, 16, hex("#08080c")); p.ellipse(21, 23, 7, 4, hex("#08080c"));
      p.rect(12, 20, 3, 18, PL[3]); p.rect(27, 20, 3, 18, PL[3]); p.rect(14, 20, 1, 18, PL[1]); p.rect(29, 20, 1, 18, PL[1]); p.rect(11, 18, 20, 3, PL[4]); p.rect(11, 20, 20, 1, PL[1]);
      p.rect(16, 37, 12, 1, STONE[1]); p.rect(15, 39, 14, 1, STONE[1]);
      p.rect(31, 32, 9, 5, PL[2]); p.rect(31, 32, 9, 1, PL[4]); p.rect(32, 30, 7, 2, hex("#8a5a3c")); p.px(33, 30, hex("#d0906a")); p.px(36, 30, hex("#d0906a")); p.rect(32, 37, 2, 2, STONE[0]); p.rect(37, 37, 2, 2, STONE[0]);   // รถเข็นแร่
      p.px(21, 27, LIT); p.rect(20, 28, 3, 1, hex("#b47a20"));
    } else if (kind === "market") {
      yard(p, 22, 37, 21, 4);
      stall(3, 12, 17, [B[3], B[1]], CREAM); stall(24, 18, 17, [hex("#3f8a4a"), hex("#2a6234")], CREAM);
      for (const [x, y, c] of [[6, 22, "#d04a3a"], [10, 22, "#e8b43c"], [14, 22, "#5aa84a"], [27, 28, "#e8b43c"], [31, 28, "#d04a3a"], [35, 28, "#c98a3a"]]) { p.rect(x, y - 1, 3, 2, hex(c)); p.px(x, y - 1, hex("#ffffff"), 0.4); }
      barrel(p, 20, 30); crate(p, 1, 33, 5); crate(p, 7, 35, 4); p.rect(36, 36, 6, 3, STRAW[3]); p.rect(36, 36, 6, 1, STRAW[5]);
    } else if (kind === "smith") {
      yard(p, 22, 39, 21, 3); groundShadow(p, 25, 39, 18, 2);
      cottage(p, { x: 5, base: 39, w: 25, wh: 11, dx: 8, dy: 5, rh: 12, wall: "stone", roof: SLATE, chimney: 17, seed: 41, sideWin: false });
      p.rect(8, 30, 11, 9, hex("#140a08")); p.rect(7, 29, 13, 1, STONE[1]); p.rect(10, 34, 7, 5, hex("#c8401a")); p.rect(11, 36, 5, 3, hex("#ffb23a")); p.rect(12, 37, 3, 1, hex("#fff2b0"));
      p.rect(23, 5, 2, 2, hex("#ff7a2a")); p.px(24, 3, hex("#ffd76a"));
      p.rect(22, 34, 7, 2, STONE[1]); p.rect(24, 36, 3, 3, STONE[2]); p.rect(21, 33, 9, 1, STONE[5]);     // ทั่ง
      p.rect(33, 35, 5, 4, PL[2]); p.rect(33, 35, 5, 1, hex("#2a5a9a")); barrel(p, 0, 34);
    } else if (kind === "healer") {
      yard(p, 22, 38, 20, 3); groundShadow(p, 24, 38, 16, 2);
      cottage(p, { x: 7, base: 38, w: 21, wh: 10, dx: 8, dy: 5, rh: 12, wall: "timber", roof: STRAW, thatch: true, door: 9, wins: [[3, 3]], seed: 51 });
      p.rect(15, 21, 5, 5, hex("#f2ead6")); p.rect(17, 22, 1, 3, hex("#3f8a4a")); p.rect(16, 23, 3, 1, hex("#3f8a4a"));       // ป้ายหมอ
      for (let i = 0; i < 4; i++) { p.rect(1 + i * 2, 34 + (i % 2), 2, 3, hex(i % 2 ? "#3a7a3a" : "#4f9a4a")); p.px(1 + i * 2, 33 + (i % 2), hex(["#b4ff5a", "#ff8ab0", "#ffd84a", "#b48cff"][i])); }
      fence(p, 30, 40, 10);
    } else if (kind === "well") {
      yard(p, 22, 36, 14, 4); groundShadow(p, 23, 36, 11, 2);
      bricks(p, 13, 27, 18, 9, STONE, 17, 4, 3); p.ellipse(22, 27, 9, 3, STONE[5]); p.ellipse(22, 27, 7, 2, hex("#1c3c6a")); p.rect(19, 27, 3, 1, hex("#6fa8e0"));
      p.rect(13, 12, 2, 16, PL[3]); p.rect(29, 12, 2, 16, PL[3]); p.rect(14, 12, 1, 16, PL[1]); p.rect(30, 12, 1, 16, PL[1]);
      p.poly([[9, 14], [35, 14], [30, 5], [14, 5]], SHINGLE[0]); p.poly([[10, 13], [34, 13], [29, 6], [15, 6]], (x, y) => (Math.floor(y) % 2 ? SHINGLE[1] : Math.floor(x + y) % 4 ? SHINGLE[3] : SHINGLE[2])); p.rect(15, 6, 14, 1, SHINGLE[5]);
      p.rect(15, 17, 14, 1, PL[4]); p.rect(21.5, 18, 1, 5, PL[5]); p.rect(20, 22, 4, 3, PL[3]); p.rect(20, 22, 4, 1, STONE[2]);
      p.rect(33, 33, 4, 4, PL[3]); p.rect(33, 33, 4, 1, hex("#6fa8e0"));
    } else if (kind === "bakery") {                  // โรงอบขนมปัง: กระท่อมหลังคากระเบื้องดินเผา เตาอบโดมอิฐข้างบ้าน
      yard(p, 22, 39, 21, 3); groundShadow(p, 22, 39, 17, 2);
      cottage(p, { x: 4, base: 39, w: 21, wh: 10, dx: 8, dy: 5, rh: 12, wall: "timber", roof: CLAY, door: 3, wins: [[11, 3, 5, 3]], chimney: 13, seed: 61 });
      p.rect(15, 33, 7, 1, PL[5]); for (const x of [16, 18, 20]) { p.rect(x, 32, 1, 1, hex("#e0a850")); }               // ขนมปังวางหน้าต่าง
      p.ellipse(37, 33, 6, 6, CLAY[1]); p.ellipse(37, 32.5, 5, 5, CLAY[3]); p.ellipse(35.5, 31, 2.5, 2.5, CLAY[4]); p.rect(31, 33, 12, 6, CLAY[2]); p.rect(31, 38, 12, 1, CLAY[0]);
      p.ellipse(37, 35, 3, 2.6, hex("#1c0c06")); p.rect(34, 35, 6, 4, hex("#1c0c06")); p.rect(35, 37, 4, 2, hex("#e8641c")); p.rect(36, 38, 2, 1, hex("#ffd76a"));
      p.rect(36, 22, 2, 6, STONE[3]); p.rect(35, 21, 4, 1, STONE[5]);
      p.rect(26, 36, 5, 3, STRAW[2]); p.rect(26, 35, 5, 1, hex("#d09040")); p.px(27, 35, hex("#f0c878")); p.px(29, 35, hex("#f0c878"));
      p.rect(9, 24, 6, 4, PL[4]); p.rect(9, 24, 6, 1, PL[5]); p.ellipse(12, 26, 2, 1, hex("#e0a850"));                      // ป้ายร้าน
    } else if (kind === "academy") {                 // สำนักปราชญ์: ตึกหินกับหอดูดาวหลังคาสีประเทศ
      yard(p, 22, 39, 21, 3); groundShadow(p, 24, 39, 18, 2);
      cottage(p, { x: 4, base: 39, w: 24, wh: 12, dx: 8, dy: 5, rh: 11, wall: "stone", roof: SLATE, door: 9, doorW: 6, doorH: 8, wins: [[2, 3, 3, 4], [19, 3, 3, 4]], seed: 71 });
      bricks(p, 27, 8, 10, 24, STONE, 73, 5, 3); p.poly([[37, 32], [41, 29], [41, 6], [37, 8]], STONE[1]);
      p.rect(26, 8, 12, 2, STONE[5]); p.rect(26, 10, 12, 1, STONE[1]);
      p.tri(32, -3, 24, 8, 40, 8, B[0]); p.tri(32, -2, 25, 8, 33, 8, (x, y) => (Math.floor(y / 2) % 2 ? B[4] : B[3])); p.tri(32, -2, 33, 8, 39, 8, B[1]); p.tri(34, 0, 39, 8, 42, 6, B[0]);
      p.rect(30, 13, 4, 6, GLASS); p.rect(30, 13, 4, 1, hex("#7fa8d8")); p.rect(31, 22, 2, 4, GLASS);
      p.rect(13, 25, 6, 4, hex("#f2ead6")); p.rect(15.5, 25, 1, 4, hex("#8a6a3a")); p.rect(14, 26, 1, 1, hex("#5a5a66")); p.rect(17, 27, 1, 1, hex("#5a5a66"));   // ป้ายรูปหนังสือ
      p.rect(0, 35, 3, 4, PL[3]); p.rect(0, 35, 3, 1, hex("#f2ead6"));
    } else {                                         // กำแพง: ซุ้มประตูหินกับหอสองข้าง
      groundShadow(p, 22, 39, 20, 2.4);
      bricks(p, 2, 20, 40, 19, STONE, 13);
      for (let x = 2; x < 42; x += 6) { p.rect(x, 16, 4, 4, STONE[4]); p.rect(x, 16, 4, 1, STONE[6]); p.rect(x + 3, 16, 1, 4, STONE[2]); }
      p.rect(2, 20, 40, 1, STONE[6]);
      for (const x of [2, 32]) { bricks(p, x, 10, 10, 29, STONE, 19 + x, 5, 3); for (let i = 0; i < 10; i += 4) p.rect(x + i, 7, 3, 3, STONE[4]); p.rect(x - 1, 10, 12, 2, STONE[5]); p.rect(x + 4, 18, 2, 5, hex("#0c1018")); }
      p.ellipse(22, 29, 6, 6, TIMBER[0]); p.rect(16, 29, 12, 10, TIMBER[0]); p.ellipse(22, 29.5, 5, 5, TIMBER[2]); p.rect(17, 30, 10, 9, TIMBER[2]);
      for (let x = 18; x < 27; x += 3) p.rect(x, 25, 1, 14, TIMBER[0]); p.rect(17, 33, 10, 1, STONE[2]);
      p.rect(21, 1, 1, 9, TIMBER[0]); p.rect(22, 1, 7, 4, B[3]); p.rect(22, 4, 7, 1, B[1]);
    }
  });
}

export const CASTLE = { w: 88, h: 96, win: [[10, 64, 3, 5], [70, 64, 3, 5], [39, 34, 3, 6], [47, 34, 3, 6], [39, 48, 3, 5], [47, 48, 3, 5], [27, 76, 3, 4], [56, 76, 3, 4]] };
// ปราสาทมุมเฉียงแบบเดียวกับบ้าน: เห็นผนังหน้าและผนังข้างขวา หอมุมหลังคากรวยสีประจำประเทศ หอหลักอยู่หลังกำแพง
function castle(color) {
  const Rf = roofRamp(color), GOLD = hex("#e8c060");
  return paint(CASTLE.w, CASTLE.h, p => {
    yard(p, 44, 92, 42, 4); groundShadow(p, 47, 92, 40, 3.2);
    const side = (x, base, top, d) => p.poly([[x, base], [x + d, base - d * 0.6], [x + d, top - d * 0.6], [x, top]], (px, py) => { const v = Math.floor(py + (px - x) * 0.6); return v % 3 === 0 || Math.floor(px + Math.floor(v / 3) * 2) % 5 === 0 ? STONE[0] : Math.floor(v / 3) % 4 ? STONE[2] : STONE[1]; });
    const merlons = (x, y, w) => { for (let i = 0; i < w; i += 4) { p.rect(x + i, y - 3, 3, 3, STONE[4]); p.rect(x + i, y - 3, 3, 1, STONE[6]); p.rect(x + i + 2, y - 3, 1, 3, STONE[2]); } };
    const tower = (x, base, w, h, d, seed, roofH) => {
      const top = base - h, cx = x + w / 2;
      side(x + w, base, top, d);
      bricks(p, x, top, w, h, STONE, seed, 5, 3); p.rect(x, top, 1, h, STONE[5]);
      p.poly([[x + w, top + 3], [x + w + d + 1, top + 3 - d * 0.6], [x + w + d + 1, top - 1 - d * 0.6], [x + w, top - 1]], STONE[2]);
      p.rect(x - 1, top - 1, w + 2, 3, STONE[5]); p.rect(x - 1, top + 2, w + 2, 1, STONE[0], 0.6); merlons(x - 1, top - 1, w + 2);
      if (!roofH) return;
      const ry = top - 3, ax = cx + d / 3, ay = ry - roofH;
      p.tri(ax, ay - 1, x - 3, ry + 1, x + w + d + 2, ry + 1 - d * 0.5, Rf[0]);
      p.tri(ax, ay, x - 2, ry, x + w + 1, ry, (px, py) => { const t = py - ay, row = Math.floor(t / 2); return Math.floor(t) % 2 ? Rf[1] : Math.floor(px + row * 3) % 4 === 0 ? Rf[2] : px < ax - 1 ? Rf[4] : Rf[3]; });
      p.tri(ax, ay, x + w + 1, ry, x + w + d + 1, ry - d * 0.5, (px, py) => (Math.floor(py - ay) % 2 ? Rf[0] : Rf[1]));
      p.line(ax, ay, x - 2, ry, Rf[5]); p.rect(Math.round(ax), ay - 4, 1, 4, TIMBER[0]); p.rect(Math.round(ax) + 1, ay - 4, 3, 2, GOLD);
    };
    // หอหลัก (อยู่หลังกำแพง)
    tower(33, 74, 22, 46, 8, 31, 17);
    p.rect(33, 44, 22, 1, STONE[1]); p.rect(33, 58, 22, 1, STONE[1]);
    // ปีกอาคารสองข้างหอหลัก หลังคาจั่วสีประเทศ
    for (const [x, w] of [[19, 15], [55, 14]]) {
      bricks(p, x, 60, w, 16, STONE, 37 + x, 5, 3);
      p.poly([[x - 2, 61], [x + w + 1, 61], [x + w - 2, 51], [x + 2, 51]], Rf[0]); p.poly([[x - 1, 60], [x + w, 60], [x + w - 3, 52], [x + 3, 52]], (px, py) => (Math.floor(py) % 2 ? Rf[1] : Math.floor(px + py) % 4 ? Rf[3] : Rf[2])); p.rect(x + 3, 52, w - 5, 1, Rf[5]);
    }
    // กำแพงหน้าและผนังข้างขวา
    side(72, 92, 70, 9);
    bricks(p, 14, 70, 58, 22, STONE, 21, 6, 3); p.rect(13, 69, 60, 2, STONE[5]); p.rect(13, 71, 60, 1, STONE[0], 0.6); merlons(13, 69, 60);
    for (let x = 18; x < 70; x += 13) if (x < 34 || x > 52) { p.rect(x, 82, 1, 4, hex("#0c1018")); }                   // ช่องธนู
    // หอมุมหน้า
    tower(3, 92, 15, 36, 6, 41, 13); tower(65, 92, 15, 36, 7, 51, 13);
    // ซุ้มประตูเมือง ประตูไม้เสริมเหล็ก
    bricks(p, 33, 64, 22, 28, STONE, 61, 5, 3); p.rect(32, 63, 24, 2, STONE[5]); merlons(32, 63, 24); side(55, 92, 64, 4);
    p.ellipse(44, 80, 8, 8, STONE[0]); p.rect(36, 80, 16, 12, STONE[0]);
    p.ellipse(44, 80.5, 6.5, 6.5, TIMBER[2]); p.rect(37.5, 81, 13, 11, TIMBER[2]);
    for (let x = 39; x < 50; x += 3) p.rect(x, 75, 1, 17, TIMBER[0]);
    p.rect(37.5, 84, 13, 1, STONE[2]); p.rect(37.5, 89, 13, 1, STONE[2]); p.px(46, 86, GOLD); p.px(42, 86, GOLD);
    p.rect(36, 92, 16, 2, DIRT[3]); p.rect(38, 94, 12, 1, DIRT[2]);
    for (const [x, y, w, h] of CASTLE.win) { p.rect(x - 1, y - 1, w + 2, h + 2, STONE[0]); p.rect(x, y, w, h, GLASS); p.px(x, y, hex("#7fa8d8")); p.rect(x - 1, y + h, w + 2, 1, STONE[5]); }
    for (const x of [24, 59]) {                                                                 // ธงแขวนสีประจำประเทศ
      p.rect(x, 73, 5, 11, Rf[3]); p.rect(x + 3, 73, 2, 11, Rf[1]); p.rect(x, 73, 5, 1, GOLD);
      p.tri(x, 84, x + 5, 84, x + 2.5, 87, Rf[3]); p.px(x + 2, 77, hex("#ffe9a0")); p.px(x + 1, 78, hex("#ffe9a0")); p.px(x + 3, 78, hex("#ffe9a0")); p.px(x + 2, 79, hex("#ffe9a0"));
    }
    barrel(p, 20, 87); crate(p, 60, 87, 5); p.rect(83, 86, 1, 6, PLASTER[1]);
  });
}

// มหาวิหาร (สิ่งมหัศจรรย์): โถงหินสูง หอระฆังคู่ หน้าต่างกุหลาบ
export const WONDER = { w: 64, h: 80 };
function wonder(color) {
  const Rf = roofRamp(color), GOLD = hex("#e8c060"), GL = [hex("#3a6ad0"), hex("#d04a6a"), hex("#ffd76a")];
  return paint(WONDER.w, WONDER.h, p => {
    yard(p, 32, 76, 30, 4); groundShadow(p, 35, 76, 28, 3);
    cottage(p, { x: 12, base: 76, w: 34, wh: 26, dx: 12, dy: 7, rh: 20, wall: "stone", roof: SLATE, seed: 91, sideWin: false });
    for (const x of [8, 42]) {                         // หอระฆังคู่
      bricks(p, x, 26, 12, 50, STONE, 93 + x, 5, 3); p.poly([[x + 12, 76], [x + 16, 73.6], [x + 16, 23.6], [x + 12, 26]], STONE[1]);
      p.rect(x - 1, 25, 14, 2, STONE[5]); p.rect(x - 1, 27, 14, 1, STONE[0]);
      p.tri(x + 7, 3, x - 2, 26, x + 17, 24, Rf[0]); p.tri(x + 7, 4, x - 1, 25, x + 9, 25, (px, py) => (Math.floor(py / 2) % 2 ? Rf[4] : Rf[3])); p.tri(x + 7, 4, x + 9, 25, x + 16, 23, Rf[1]);
      p.rect(x + 7, -1, 1, 5, GOLD); p.rect(x + 5, 1, 5, 1, GOLD);
      p.rect(x + 4, 32, 4, 8, hex("#0c1018")); p.ellipse(x + 6, 32, 2, 2, hex("#0c1018")); p.rect(x + 5, 36, 2, 3, GOLD);      // ระฆัง
      p.rect(x + 4, 48, 4, 7, GLASS); p.px(x + 4, 48, GL[0]); p.px(x + 6, 50, GL[1]); p.px(x + 5, 53, GL[2]);
    }
    p.circle(31, 46, 6.5, STONE[0]); p.circle(31, 46, 5.5, (x, y) => GL[(Math.floor(Math.atan2(y - 46, x - 31) / (Math.PI / 4) + 8) % 3)]); p.circle(31, 46, 1.6, GOLD); p.line(25, 46, 37, 46, STONE[0]); p.line(31, 40, 31, 52, STONE[0]);
    p.ellipse(31, 64, 6.5, 6, STONE[0]); p.rect(24.5, 64, 13, 12, STONE[0]); p.ellipse(31, 64.5, 5, 5, TIMBER[2]); p.rect(26, 65, 10, 11, TIMBER[2]); p.rect(30.5, 60, 1, 16, TIMBER[0]); p.px(29, 69, GOLD); p.px(32, 69, GOLD);
    for (let i = 0; i < 3; i++) p.rect(23 - i, 76 + i, 16 + i * 2, 1, STONE[5 - i]);
    for (const x of [22, 38]) { p.rect(x, 56, 2, 20, STONE[5]); p.rect(x, 56, 2, 1, STONE[6]); }
    p.rect(30, 27, 2, 9, GOLD); p.rect(27, 30, 8, 2, GOLD);
  });
}

function farmSheet() {
  // 5 ช่อง: พืชระยะ 0–3 และไร่หน้าหนาว
  const E = RAMP.earth;
  return paint(16 * 5, 16, p => {
    for (let st = 0; st < 5; st++) {
      const ox = st * 16, R = rnd(st + 3);
      p.rect(ox, 0, 16, 16, E[3]);
      for (let y = 1; y < 16; y += 3) { p.rect(ox, y + 1, 16, 1, E[2]); p.rect(ox, y - 1, 16, 1, E[4], 0.35); }
      for (let y = 1; y < 16; y += 3) for (let x = 1 + (y % 2); x < 15; x += 2) {
        if (st === 1) p.px(ox + x, y, hex("#7cc048"));
        if (st === 2) { p.px(ox + x, y, hex("#357530")); p.px(ox + x, y - 1, hex("#7cc048")); }
        if (st === 3) { p.px(ox + x, y, hex("#4f9a3a")); p.px(ox + x, y - 1, hex("#f0c040")); if (R() < 0.5) p.px(ox + x, y - 2, hex("#ffe27a")); }
      }
      if (st === 4) for (let i = 0; i < 46; i++) p.px(ox + R() * 16, R() * 16, i % 3 ? hex("#f4f8fd") : hex("#c2d2ea"));
      p.rect(ox, 0, 16, 1, TIMBER[2]); p.rect(ox, 15, 16, 1, TIMBER[1]); p.rect(ox, 0, 1, 16, TIMBER[2]); p.rect(ox + 15, 0, 1, 16, TIMBER[1]);
      for (const [x, y] of [[0, 0], [15, 0], [0, 15], [15, 15], [7, 0], [7, 15]]) p.px(ox + x, y, TIMBER[3]);
    }
  });
}
function siteSheet() {
  return paint(30 * 3, 30, p => {
    for (let st = 0; st < 3; st++) {
      const ox = st * 30;
      groundShadow(p, ox + 15, 28, 12, 2);
      p.rect(ox + 4, 25, 22, 3, RAMP.earth[4]); bricks(p, ox + 4, 26, 22, 2, STONE, 3, 5, 2);
      if (st > 0) { p.rect(ox + 5, 19, 20, 7, PLASTER[2]); for (const x of [5, 12, 18, 24]) p.rect(ox + x, 19, 1, 7, TIMBER[1]); }
      if (st > 1) { p.rect(ox + 5, 13, 20, 6, PLASTER[3]); for (const x of [5, 12, 18, 24]) p.rect(ox + x, 13, 1, 6, TIMBER[1]); p.rect(ox + 5, 13, 20, 1, TIMBER[0]); }
      for (const x of [2, 27]) p.rect(ox + x, 6, 1, 22, TIMBER[3]);                             // นั่งร้าน
      p.rect(ox + 2, 12, 26, 1, TIMBER[2]); p.rect(ox + 2, 19, 26, 1, TIMBER[2]); p.line(ox + 2, 19, ox + 9, 12, TIMBER[2]); p.line(ox + 27, 19, ox + 20, 12, TIMBER[2]);
    }
  });
}

// ทางดิน: ก้อนดินขอบหยักใหญ่กว่าช่องเล็กน้อย วางซ้อนกันเป็นถนน
function roadSheet() {
  return paint(24 * 4, 24, p => {
    for (let v = 0; v < 4; v++) {
      const R = rnd(v + 77), cx = v * 24 + 12;
      const edge = a => 0.8 + 0.12 * Math.sin(a * 3 + v * 1.7) + 0.08 * Math.sin(a * 7 + v);
      p.ellipse(cx, 12, 11.5, 11.5, DIRT[1], (d, a) => (d < edge(a) ? 1 : 0)); p.ellipse(cx, 12, 11.5, 11.5, DIRT[2], (d, a) => (d < edge(a) - 0.12 ? 1 : 0));
      for (let i = 0; i < 14; i++) { const x = cx - 7 + R() * 14, y = 5 + R() * 14; p.px(x, y, i % 3 ? DIRT[3] : DIRT[1]); if (i % 5 === 0) p.px(x + 1, y, STONE[4]); }
    }
  });
}
export function buildArt() {
  const trees = [0, 1, 2, 3].map(season => ({
    broad: [0, 1, 2].map(v => broadleaf(LEAF[season], 7 + v, false, 11 + v + season * 7)),
    broadSnow: [0, 1, 2].map(v => broadleaf(LEAF[3], 7 + v, true, 11 + v)),
  }));
  const pine = [0, 1, 2].map(v => conifer(6 + v, false, v)), pineSnow = [0, 1, 2].map(v => conifer(6 + v, true, v));
  const G = [ramp(["#2f6b2e", "#3f8a36", "#57a53f", "#74bd4b", "#98d45e"]), ramp(["#27602a", "#35802f", "#4a9a37", "#62b041", "#84c650"]),
    ramp(["#5e6a26", "#7f8530", "#a39a3c", "#c2ad4a", "#dcc45e"]), ramp(["#56705a", "#6b8668", "#839b78", "#9aae8a", "#b2c2a0"])];
  return {
    trees, pine, pineSnow,
    boulder: [0, 1, 2].map(v => boulder(3 + v, false, v + 5)), boulderSnow: [0, 1, 2].map(v => boulder(3 + v, true, v + 5)),
    hill: [0, 1, 2].map(v => mountain(26 + v * 4, 22 + v * 3, 0.0, v + 61)), hillSnow: [0, 1, 2].map(v => mountain(26 + v * 4, 22 + v * 3, 0.55, v + 61)),
    peak: [0, 1, 2].map(v => mountain(38 + v * 5, 38 + v * 5, 0.42, v + 71)), peakSnow: [0, 1, 2].map(v => mountain(38 + v * 5, 38 + v * 5, 0.8, v + 71)),
    tuft: G.map((g, i) => [0, 1].map(v => tuft(g, i * 3 + v))), flowers: [0, 1, 2].map(v => flowers(v + 40)), reeds: reeds(), cactus: cactus(),
    nations: NATIONS.map(n => ({ house: [0, 1, 2, 3].map(v => house(n.color, v)), store: store(n.color), camp: camp(n.color, NATIONS.indexOf(n)), eco: Object.fromEntries(["quarry", "mine", "market", "smith", "healer", "well", "wall", "bakery", "academy"].map(k => [k, eco(n.color, k)])), castle: castle(n.color), wonder: wonder(n.color) })),
    farms: farmSheet(), site: siteSheet(), road: roadSheet(),
  };
}
