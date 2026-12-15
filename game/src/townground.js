// พื้นในเมืองแบบ gonna5 (src/terrain/shader.js grass mud / dirt / cobbles): ดินโคลนรอบอาคาร ทางดินอัดตามรอยเดิน
// ถนนหินในเมืองขั้นตำบลขึ้นไป · ขอบโค้งหยักตามธรรมชาติ ไม่เป็นเส้นตรงตามตาราง
// แต่ละช่องเลือกภาพ 16×16 ตามเพื่อนบ้าน 8 ทิศ (รวมแนวทแยง) × ลายสุ่ม 8 แบบ วาดครั้งแรกแล้วเก็บไว้ใช้ซ้ำ
// ฝั่งหน้าจออย่างเดียว
import { fbm, rand, clamp } from "../vendor/pixelfx/core/index.js";
import { G5, lift } from "./g5ground.js";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const bay = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];
const MUD = G5.mud.map(lift), SLATE = G5.slate.map(lift), SNOW = G5.snow.map(lift);
const dq = (r, v, x, y) => r[clamp(Math.floor(clamp(v) * (r.length - 1) + bay(x, y)), 0, r.length - 1)];

// สีของพิกเซล (x, y) ในลาย (ชนิด kind, ลายที่ s): 0 ดินโคลน · 1 ทางดินอัด · 2 ถนนหิน
function texel(kind, x, y, s) {
  if (kind === 2) {                                   // ก้อนหินเรียงสลับแถว ขอบปูนมืด มุมบนซ้ายรับแสง
    const row = Math.floor(y / 3), off = (row & 1) * 2, col = Math.floor((x + off) / 4), fx = (x + off) / 4 - col, fy = y / 3 - row;
    if (fx < 0.16 || fy < 0.2) return SLATE[1];
    let v = 0.45 + rand(col, row, s + 77) * 0.3; if (fy < 0.45 && fx < 0.6) v += 0.18; else if (fy > 0.8) v -= 0.12;
    return dq(SLATE, v, x, y);
  }
  let v = kind === 1 ? 0.65 + fbm(x / 6, y / 6, s + 71, 2) * 0.45 : 0.42 + fbm(x / 5, y / 5, s + 9, 3) * 0.5;
  if (rand(x, y, s + 73) < (kind === 1 ? 0.03 : 0.02)) v += 0.3;          // เม็ดกรวด
  else if (kind === 0 && rand(x, y, s + 75) < 0.03) v -= 0.3;               // แอ่งน้ำขัง
  return dq(MUD, v, x, y);
}
const CACHE = new Map();
// เพื่อนบ้าน 8 ทิศ: บิต 1 บน · 2 ขวา · 4 ล่าง · 8 ซ้าย · 16 บนขวา · 32 ล่างขวา · 64 ล่างซ้าย · 128 บนซ้าย (1 = พื้นชนิดเดียวกัน)
// ขอบแบบ gonna5 (shader.js roadAt/grass): ไม่ไล่จางเป็นแถบตรงตามตาราง แต่คิด "ระยะถึงขอบผืน" จริงในช่อง
// มุมนอกโค้งมน มุมในเว้าโค้งรอบจุดมุม แล้วบิดระยะด้วยนอยส์ให้ขอบหยักไม่ซ้ำกัน · ขอบติดเพื่อนบ้านชนิดเดียวกันนอยส์เป็นศูนย์ รอยต่อจึงเนียน
const TAU = Math.PI * 2;
/** ภาพ 16×16 ของช่อง · mask 8 ทิศ · variant 0..7 ลายสุ่ม · snow 0..1 หิมะเกาะ */
export function groundTile(kind, mask, variant, snow) {
  // มุมทแยงมีผลเฉพาะเมื่อสองด้านที่ติดมุมนั้นเป็นพื้นเดียวกันทั้งคู่ ตัดบิตที่ไม่มีผลทิ้งให้แคชซ้ำกันได้มาก
  const N = mask & 1, E = mask & 2, S = mask & 4, W = mask & 8;
  mask &= 15 | (N && E ? 16 : 0) | (S && E ? 32 : 0) | (S && W ? 64 : 0) | (N && W ? 128 : 0);
  const key = ((kind * 256 + mask) * 8 + variant) * 4 + Math.round(snow * 3);
  let c = CACHE.get(key); if (c) return c;
  c = document.createElement("canvas"); c.width = c.height = 16;
  const g = c.getContext("2d"), im = g.createImageData(16, 16), d = im.data, s = variant * 31 + kind * 7;
  const inset = kind === 2 ? 0.1 : kind === 1 ? 0.2 : 0.22, R = kind === 2 ? 0.3 : 0.5;      // ขอบร่นเข้ามาในช่อง · รัศมีมุมนอก
  const amp = kind === 2 ? 0.07 : 0.2, band = kind === 2 ? 0.06 : 0.12;                       // แรงบิดขอบ · ความกว้างแถบ dither
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const u = (x + 0.5) / 16, w = (y + 0.5) / 16, dN = w, dE = 1 - u, dS = 1 - w, dW = u;
    let e = 1, win = 1;                                // e ระยะถึงขอบผืน (หน่วยช่อง) · win นอยส์เฉพาะช่องจางเป็น 0 ที่รอยต่อกับเพื่อนบ้าน
    if (N) win = Math.min(win, dN * 3); else e = Math.min(e, dN);
    if (E) win = Math.min(win, dE * 3); else e = Math.min(e, dE);
    if (S) win = Math.min(win, dS * 3); else e = Math.min(e, dS);
    if (W) win = Math.min(win, dW * 3); else e = Math.min(e, dW);
    const out = (a, b) => { if (a < R && b < R) e = Math.min(e, R - Math.hypot(R - a, R - b)); };      // มุมนอก: โค้งมน
    if (!N && !E) out(dN, dE); if (!S && !E) out(dS, dE); if (!S && !W) out(dS, dW); if (!N && !W) out(dN, dW);
    if (N && E && !(mask & 16)) e = Math.min(e, Math.hypot(dN, dE)); if (S && E && !(mask & 32)) e = Math.min(e, Math.hypot(dS, dE));      // มุมใน: เว้าโค้งรอบจุดมุม
    if (S && W && !(mask & 64)) e = Math.min(e, Math.hypot(dS, dW)); if (N && W && !(mask & 128)) e = Math.min(e, Math.hypot(dN, dW));
    if (e < 1) {
      // นอยส์ฐานวนครบรอบพอดีหนึ่งช่อง (ต่อกันได้ทุกช่อง) + นอยส์เฉพาะลายของช่องนี้
      const base = Math.sin(TAU * (u + 0.31)) * Math.cos(TAU * (w + 0.12)) * 0.45 + Math.sin(TAU * (2 * u - w + 0.07)) * 0.3 + Math.cos(TAU * (u + 2 * w + 0.4)) * 0.25;
      const own = fbm(x / 3.2 + variant * 9, y / 3.2 + kind * 5, s + 41, 2) * 2.2;
      const dd = e + (base * 0.45 + own * win) * amp - inset;
      if (dd < 0 || dd / band < bay(x + 1, y + 2)) continue;      // นอกขอบ · แถบแคบที่ขอบโปร่งแบบ dither
    }
    let col = texel(kind, x + (variant & 3) * 16, y, s);
    // หิมะ: ลายฐานวนครบรอบหนึ่งช่อง + ลายเฉพาะช่องที่จางเป็น 0 ที่ขอบช่อง กองหิมะจึงต่อเนื่องข้ามช่อง ไม่เห็นเป็นตาราง
    if (snow > 0 && (Math.sin(TAU * (u + 2 * w + 0.2)) * 0.5 + Math.cos(TAU * (2 * u - w + 0.55)) * 0.5) * 0.3 + fbm(x / 4 + variant * 3, y / 4, s + 81, 2) * Math.min(1, 4 * Math.min(u, 1 - u, w, 1 - w)) + 0.5 < snow * (kind === 1 ? 0.45 : 0.8) && rand(x, y, s + 83) < 0.85) col = dq(SNOW, 0.55 + rand(x, y, s + 85) * 0.3, x, y);
    const j = (y * 16 + x) * 4; d[j] = col[0]; d[j + 1] = col[1]; d[j + 2] = col[2]; d[j + 3] = 255;
  }
  g.putImageData(im, 0, 0); CACHE.set(key, c); return c;
}
