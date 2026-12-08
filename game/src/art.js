// งานภาพชุดใหม่ วาดด้วยเครื่องมือของ pixelfx (Painter ชุดสีไล่ระดับ และการ dither)
// ต้นไม้ ของประดับพื้น และสิ่งก่อสร้าง ทุกชิ้นวาดลงเฟรมแล้วแปลงเป็นแคนวาส
import { createFrame, composite, painterFor, hex, mix, ramp, RAMP } from "../vendor/pixelfx/core/index.js";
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

export const HOUSE = { w: 30, h: 32, win: [[19, 21, 4, 4]] };
function house(color, variant) {
  const Rf = roofRamp(color);
  return paint(HOUSE.w, HOUSE.h, p => {
    groundShadow(p, 16, 30, 13, 2.2);
    p.rect(21, 4, 4, 10, STONE[3]); p.rect(24, 4, 1, 10, STONE[1]); p.rect(20, 3, 6, 2, STONE[4]); p.rect(20, 4, 6, 1, STONE[2]);   // ปล่องไฟ
    p.rect(4, 17, 22, 11, PLASTER[3]); p.rect(19, 17, 7, 11, PLASTER[2]); p.rect(4, 17, 22, 2, PLASTER[1]);
    bricks(p, 3, 27, 24, 3, STONE, 5 + variant, 5, 3);                                           // ฐานหิน
    for (const x of [4, 11, 18, 25]) p.rect(x, 17, 1, 10, TIMBER[1]);                            // โครงไม้
    p.rect(4, 17, 22, 1, TIMBER[0]); p.rect(4, 22, 22, 1, TIMBER[1]);
    p.line(5, 26, 10, 23, TIMBER[2]); p.line(24, 26, 19, 23, TIMBER[2]); p.line(5, 18, 10, 21, TIMBER[2]);
    p.rect(13, 20, 5, 7, TIMBER[2]); p.rect(13, 19, 5, 1, TIMBER[0]); p.rect(14, 19, 3, 1, TIMBER[2]);   // ประตู
    p.rect(15, 20, 1, 7, TIMBER[0]); p.px(16, 23, hex("#e8c060"));
    p.rect(19, 21, 4, 4, GLASS); p.rect(20.5, 21, 1, 4, TIMBER[0]); p.rect(19, 22.5, 4, 1, TIMBER[0]);
    p.px(19, 21, hex("#7fa8d8"));
    if (variant) { p.rect(6, 23, 3, 3, GLASS); p.rect(7, 23, 1, 3, TIMBER[0]); }
    gableRoof(p, 1, 29, 3, 17, Rf, variant === 2);
    p.rect(1, 17, 28, 1, Rf[0], 0.7);
  });
}

export const STORE = { w: 34, h: 30 };
function store(color) {
  const Rf = roofRamp("#6a6478"), PL = RAMP.wood, B = roofRamp(color);
  return paint(STORE.w, STORE.h, p => {
    groundShadow(p, 17, 28, 15, 2.2);
    p.rect(4, 14, 26, 13, PL[4]);
    for (let x = 4; x < 30; x += 3) p.rect(x, 14, 1, 13, PL[2]);
    p.rect(24, 14, 6, 13, PL[2], 0.5); p.rect(4, 14, 26, 2, PL[2]);
    bricks(p, 3, 26, 28, 2, STONE, 9, 5, 2);
    p.rect(11, 17, 12, 10, PL[1]); p.rect(11, 16, 12, 1, PL[0]); p.rect(16.5, 17, 1, 10, PL[0]);
    p.line(11, 17, 16, 26, PL[3]); p.line(22, 17, 17, 26, PL[3]); p.rect(11, 17, 12, 2, B[3]); p.rect(11, 18, 12, 1, B[1]);
    gableRoof(p, 1, 33, 2, 14, Rf, false);
    // ถังไม้และลัง
    p.rect(26, 21, 5, 6, PL[3]); p.rect(26, 22, 5, 1, STONE[2]); p.rect(26, 25, 5, 1, STONE[2]); p.rect(30, 21, 1, 6, PL[1]);
    p.rect(1, 21, 6, 6, PL[5]); p.rect(1, 21, 6, 1, PL[3]); p.rect(1, 26, 6, 1, PL[2]); p.line(1, 21, 6, 26, PL[3]);
  });
}

// ค่ายประจำสาย 7 แบบ: สุสาน แท่นเงา คอกสัตว์ รังแมลง หอธนูน้ำแข็ง เตาหลอม รังไข่มังกร
export const CAMP = { w: 34, h: 36 };
function camp(color, kind) {
  const B = roofRamp(color), PL = RAMP.wood;
  return paint(CAMP.w, CAMP.h, p => {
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

// สิ่งก่อสร้างเศรษฐกิจ: เหมืองหิน เหมืองเหล็ก ตลาด โรงตีเหล็ก กระท่อมหมอ กำแพง
export const ECO = { w: 34, h: 34 };
function eco(color, kind) {
  const B = roofRamp(color), PL = RAMP.wood;
  return paint(ECO.w, ECO.h, p => {
    groundShadow(p, 17, 32, 15, 2.2);
    if (kind === "quarry") {
      p.ellipse(17, 26, 15, 6, STONE[1]); p.ellipse(17, 25, 12, 4.5, STONE[2]);
      for (const [x, y, w, h, c] of [[5, 18, 8, 8, 4], [12, 14, 9, 11, 5], [20, 19, 8, 7, 3], [25, 23, 6, 5, 4]]) { p.rect(x, y, w, h, STONE[c]); p.rect(x, y, w, 1, STONE[6]); p.rect(x + w - 1, y, 1, h, STONE[1]); }
      p.line(6, 30, 13, 22, PL[3]); p.rect(12, 20, 4, 2, STONE[5]);
    } else if (kind === "mine") {
      p.tri(17, 6, 2, 31, 32, 31, STONE[2]); p.tri(17, 9, 7, 31, 17, 31, STONE[4]);
      p.rect(11, 19, 12, 12, hex("#0a0a10")); p.rect(10, 18, 2, 13, PL[3]); p.rect(22, 18, 2, 13, PL[3]); p.rect(9, 17, 16, 2, PL[4]);
      p.rect(13, 28, 8, 3, PL[2]); p.rect(14, 26, 6, 2, hex("#8a5a3c")); p.px(15, 26, hex("#d0906a")); p.px(18, 26, hex("#d0906a"));
    } else if (kind === "market") {
      for (const x of [3, 30]) p.rect(x, 12, 1, 20, PL[2]);
      p.rect(3, 22, 28, 9, PL[4]); p.rect(3, 22, 28, 1, PL[5]); p.rect(3, 30, 28, 1, PL[1]);
      for (let i = 0; i < 7; i++) p.rect(2 + i * 4.3, 8, 4.3, 7, i % 2 ? B[3] : hex("#e8e0cc"));
      for (let i = 0; i < 7; i++) p.tri(4.1 + i * 4.3, 17.5, 2 + i * 4.3, 15, 6.3 + i * 4.3, 15, i % 2 ? B[2] : hex("#c8c0aa"));
      for (const [x, c] of [[6, hex("#d04a3a")], [11, hex("#e8b43c")], [16, hex("#5aa84a")], [21, hex("#d04a3a")], [26, hex("#e8b43c")]]) p.circle(x, 21, 1.6, c);
    } else if (kind === "smith") {
      bricks(p, 4, 16, 26, 16, STONE, 11);
      gableRoof(p, 2, 32, 7, 17, roofRamp("#4a4650"), false);
      p.rect(23, 2, 5, 9, STONE[2]); p.rect(22, 1, 7, 2, STONE[4]); p.px(25, 0, hex("#ff9a3a"));
      p.rect(8, 21, 9, 11, hex("#1a0c08")); p.rect(9, 26, 7, 5, hex("#e0541c")); p.rect(10, 28, 5, 3, hex("#ffc04a"));
      p.rect(20, 26, 7, 2, STONE[1]); p.rect(22, 28, 3, 4, STONE[2]); p.rect(19, 25, 9, 1, STONE[5]);
    } else if (kind === "healer") {
      p.rect(7, 17, 20, 15, hex("#d8ccb0")); p.rect(7, 17, 20, 1, PL[2]); p.rect(7, 17, 1, 15, PL[2]); p.rect(26, 17, 1, 15, PL[2]);
      gableRoof(p, 4, 30, 7, 18, roofRamp("#4a8a5a"), true);
      p.rect(14, 23, 6, 9, PL[1]); p.rect(15, 12, 4, 1, hex("#e83a3a")); p.rect(16.5, 10.5, 1, 4, hex("#e83a3a"));
      p.rect(22, 21, 3, 3, hex("#7fa8d8")); p.rect(2, 27, 4, 5, hex("#3a7a3a")); p.px(3, 26, hex("#b4ff5a")); p.px(5, 27, hex("#ff8ab0"));
    } else if (kind === "well") {
      p.ellipse(17, 27, 9, 4, STONE[1]); bricks(p, 9, 20, 16, 8, STONE, 17, 4, 3); p.ellipse(17, 20, 8, 3, STONE[4]); p.ellipse(17, 20, 6, 2, hex("#2a5a9a")); p.px(15, 20, hex("#9fd0ff"));
      p.rect(9, 8, 1, 13, PL[2]); p.rect(24, 8, 1, 13, PL[2]); p.tri(17, 3, 6, 10, 28, 10, B[2]); p.tri(17, 4, 9, 10, 17, 10, B[4]); p.rect(16.5, 10, 1, 6, PL[4]); p.rect(15, 15, 4, 3, PL[3]);
    } else {                                         // กำแพง
      bricks(p, 2, 16, 30, 16, STONE, 13);
      for (let x = 2; x < 32; x += 6) p.rect(x, 12, 4, 4, STONE[4]);
      p.rect(2, 16, 30, 1, STONE[6]); p.rect(13, 22, 8, 10, hex("#2a1c10")); p.rect(13, 21, 8, 1, STONE[1]);
      for (let x = 14; x < 21; x += 2) p.rect(x, 22, 1, 10, PL[3]);
      p.rect(16, 3, 1, 9, STONE[1]); p.rect(17, 3, 6, 4, B[3]); p.rect(17, 6, 6, 1, B[1]);
    }
  });
}

export const CASTLE = { w: 88, h: 96, win: [[14, 52, 3, 5], [71, 52, 3, 5], [42, 32, 4, 6], [42, 46, 4, 6], [29, 62, 3, 4], [56, 62, 3, 4]] };
function castle(color) {
  const Rf = roofRamp(color);
  return paint(CASTLE.w, CASTLE.h, p => {
    groundShadow(p, 44, 92, 40, 4);
    const tower = (x, y, w, h, seed, roofH) => {
      bricks(p, x, y, w, h, STONE, seed);
      for (let i = 0; i < w; i += 4) p.rect(x - 1 + i, y - 3, 3, 3, STONE[4]);                // ใบเสมา
      p.rect(x - 1, y, w + 2, 2, STONE[5]); p.rect(x - 1, y + 2, w + 2, 1, STONE[1]);
      const cx = x + w / 2;
      p.tri(cx, y - 4 - roofH - 1, x - 3, y - 2, x + w + 3, y - 2, Rf[0]);
      p.tri(cx, y - 4 - roofH, x - 2, y - 3, x + w + 2, y - 3, (px, py) => (px < cx - 1 ? (Math.floor(py / 3) % 2 ? Rf[4] : Rf[3]) : Math.floor(py / 3) % 2 ? Rf[2] : Rf[1]));
      p.line(cx, y - 4 - roofH, x - 2, y - 3, Rf[5]);
    };
    // กำแพงหลักและประตูเมือง
    bricks(p, 14, 58, 60, 34, STONE, 21);
    for (let i = 0; i < 60; i += 5) p.rect(14 + i, 54, 3, 4, STONE[4]);
    p.rect(13, 58, 62, 2, STONE[5]); p.rect(13, 60, 62, 1, STONE[1]);
    tower(34, 30, 20, 62, 31, 16);                                                              // หอกลาง
    tower(6, 46, 16, 46, 41, 12); tower(66, 46, 16, 46, 51, 12);                                // หอข้าง
    p.ellipse(44, 78, 8, 9, TIMBER[0]); p.rect(36, 78, 16, 14, TIMBER[0]);                      // ซุ้มประตู
    p.ellipse(44, 78.5, 6.5, 7.5, TIMBER[2]); p.rect(37.5, 79, 13, 13, TIMBER[2]);
    for (let x = 39; x < 50; x += 3) p.rect(x, 73, 1, 19, TIMBER[0]);
    p.rect(37.5, 83, 13, 1, STONE[2]); p.rect(37.5, 88, 13, 1, STONE[2]); p.px(47, 85, hex("#e8c060"));
    for (const [x, y, w, h] of CASTLE.win) { p.rect(x - 1, y - 1, w + 2, h + 2, STONE[1]); p.rect(x, y, w, h, GLASS); p.px(x, y, hex("#7fa8d8")); }
    for (const x of [24, 60]) {                                                                 // ธงแขวนสีประจำประเทศ
      p.rect(x, 64, 5, 12, Rf[3]); p.rect(x + 3, 64, 2, 12, Rf[1]); p.rect(x, 64, 5, 1, hex("#e8c060"));
      p.tri(x, 76, x + 5, 76, x + 2.5, 79, Rf[3]); p.px(x + 2, 69, hex("#ffe9a0")); p.px(x + 1, 70, hex("#ffe9a0")); p.px(x + 3, 70, hex("#ffe9a0")); p.px(x + 2, 71, hex("#ffe9a0"));
    }
    p.rect(43.5, 2, 1, 9, TIMBER[0]); p.tri(44, 2, 54, 5, 44, 8, Rf[4]); p.tri(44, 5, 54, 5, 44, 8, Rf[2]);    // ธงยอดหอ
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
    nations: NATIONS.map(n => ({ house: [0, 1, 2].map(v => house(n.color, v)), store: store(n.color), camp: camp(n.color, NATIONS.indexOf(n)), eco: Object.fromEntries(["quarry", "mine", "market", "smith", "healer", "well", "wall"].map(k => [k, eco(n.color, k)])), castle: castle(n.color) })),
    farms: farmSheet(), site: siteSheet(),
  };
}
