// พื้นในเมืองแบบ gonna5 (src/terrain/shader.js grass mud / dirt / cobbles): ดินโคลนรอบอาคาร ทางดินอัดตามรอยเดิน
// ถนนหินในเมืองขั้นตำบลขึ้นไป · ขอบไล่จางแบบ dither เข้ากับหญ้ารอบ ๆ ไม่เป็นสี่เหลี่ยม
// แต่ละช่องเลือกภาพ 16×16 ตามว่าเพื่อนบ้าน 4 ทิศเป็นพื้นชนิดเดียวกันไหม (16 แบบ) × ลายสุ่ม 4 แบบ วาดแล้วเก็บไว้ใช้ซ้ำ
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
/** ภาพ 16×16 ของช่อง · mask: บิต 1 ขึ้น 2 ขวา 4 ลง 8 ซ้าย = เพื่อนบ้านทิศนั้นเป็นพื้นชนิดเดียวกัน · snow 0..1 หิมะเกาะ */
export function groundTile(kind, mask, variant, snow) {
  const key = kind * 1000 + mask * 40 + variant * 4 + Math.round(snow * 3);
  let c = CACHE.get(key); if (c) return c;
  c = document.createElement("canvas"); c.width = c.height = 16;
  const g = c.getContext("2d"), im = g.createImageData(16, 16), d = im.data, s = variant * 31 + kind * 7;
  const soft = kind === 2 ? 0.2 : kind === 1 ? 0.5 : 0.75;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const u = (x + 0.5) / 16, w = (y + 0.5) / 16;
    let e = 1;                                        // ระยะถึงขอบที่ไม่ใช่พื้นชนิดเดียวกัน (0 ที่ขอบ)
    if (!(mask & 1)) e = Math.min(e, w); if (!(mask & 2)) e = Math.min(e, 1 - u); if (!(mask & 4)) e = Math.min(e, 1 - w); if (!(mask & 8)) e = Math.min(e, u);
    const n = fbm(x / 4 + variant * 5, y / 4, s + 41, 2) * (kind === 2 ? 0.3 : 0.6);
    if ((e + n) / soft < bay(x + 1, y + 2)) continue;   // ขอบไล่จางแบบ dither
    let col = texel(kind, x + variant * 16, y, s);
    if (snow > 0 && fbm(x / 4 + variant * 3, y / 4, s + 81, 2) + 0.5 < snow * (kind === 1 ? 0.45 : 0.8) && rand(x, y, s + 83) < 0.85) col = dq(SNOW, 0.55 + rand(x, y, s + 85) * 0.3, x, y);
    const j = (y * 16 + x) * 4; d[j] = col[0]; d[j + 1] = col[1]; d[j + 2] = col[2]; d[j + 3] = 255;
  }
  g.putImageData(im, 0, 0); CACHE.set(key, c); return c;
}
