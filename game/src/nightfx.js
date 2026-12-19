// แสงของวันและไฟกลางคืนแบบ gonna5 (src/art/lights.js, src/scenes/DayNight.js) สำหรับ Canvas2D
// - skyAt(ชั่วโมง): ตัวคูณสี r g b และการลดสีของแต่ละช่วงวัน กลางคืนฟ้าเย็นอมน้ำเงิน รุ่งเช้าอมชมพู เย็นแดดอุ่น
//   ฉากถูกคูณลงด้วยค่าเทียบกับเที่ยงวัน (พื้นคูณแสงเที่ยงไว้แล้วใน g5ground.js)
// - ไฟ: แสงหน้าต่าง วงแสงอุ่นบนพื้น (บวกสีแบบ lighter) และคบเพลิงหน้าอาคาร เปลวไฟ 6 เฟรมวนลูป
// ฝั่งหน้าจออย่างเดียว ไม่เกี่ยวกับตัวจำลองโลก
import { NOON } from "./g5ground.js";

// [ชั่วโมง, r, g, b, ลดสี] ไล่ค่าระหว่างจุด วนรอบ 24 ชั่วโมง
const KEYS = [
  [0, 0.34, 0.4, 0.66, 0.45],
  [4.5, 0.34, 0.4, 0.66, 0.45],
  [6, 0.9, 0.72, 0.68, 0.15],
  [8, 1.32, 1.24, 1.12, 0],
  [12, 1.34, 1.3, 1.22, 0],
  [16.5, 1.22, 1.12, 0.98, 0],
  [18.5, 1.0, 0.74, 0.6, 0.05],
  [20.5, 0.48, 0.48, 0.7, 0.3],
  [24, 0.34, 0.4, 0.66, 0.45],
];
/** แสงของชั่วโมงนั้น: { r, g, b } เทียบกับเที่ยง (0..1) · desat · night 0 กลางวัน ถึง 1 กลางดึก */
export function skyAt(hour) {
  const h = ((hour % 24) + 24) % 24;
  let i = 0; while (KEYS[i + 1][0] < h) i++;
  const [h0, ...a] = KEYS[i], [h1, ...b] = KEYS[i + 1], t = (h - h0) / (h1 - h0);
  const [r, g, bl, desat] = a.map((v, k) => v + (b[k] - v) * t);
  const night = Math.max(0, Math.min(1, (1 - (r + g + bl) / 3) / 0.5));
  return { r: Math.min(1, r / NOON[0]), g: Math.min(1, g / NOON[1]), b: Math.min(1, bl / NOON[2]), desat, night };
}

const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
let HALO = null;
/** วงแสงอุ่นนุ่ม ๆ (กลางสว่าง ขอบจาง) วาดแบบ lighter */
export function haloCanvas() {
  if (HALO) return HALO;
  const w = 64, h = 48, c = mk(w, h), g = c.getContext("2d"), im = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x + 0.5 - w / 2) / (w / 2), v = (y + 0.5 - h / 2) / (h / 2), d = Math.min(1, Math.sqrt(u * u + v * v)), j = (y * w + x) * 4;
    im.data[j] = 255; im.data[j + 1] = 150; im.data[j + 2] = 70; im.data[j + 3] = Math.round((1 - d) ** 2.4 * 255);
  }
  g.putImageData(im, 0, 0); return (HALO = c);
}

const FLAME = ["#4a1712", "#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#ffe26b"];
const WOOD = ["#0f0a07", "#24170e", "#3b2a1c", "#564028"], IRON = ["#0d0b12", "#26232d", "#45404f"];
const nz = (x, y) => { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); };
const sn = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, a = nz(ix, iy), b = nz(ix + 1, iy), c = nz(ix, iy + 1), d = nz(ix + 1, iy + 1), u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
export const FLAME_W = 7, FLAME_H = 11, FLAME_FRAMES = 6;
let FRAMES = null;
/** เปลวไฟคบเพลิงเฟรมที่ f (7×11 พิกเซล ฐานเปลวอยู่แถวล่างสุด กลางที่ x 3) */
export function flameFrame(f) {
  if (!FRAMES) FRAMES = Array.from({ length: FLAME_FRAMES }, (_, k) => {
    const c = mk(FLAME_W, FLAME_H), g = c.getContext("2d"), ph = k / FLAME_FRAMES * Math.PI * 2, lean = Math.sin(ph) * 0.6, tall = 7.2 + Math.sin(ph * 2 + 1) * 1.1;
    for (let y = 0; y < FLAME_H; y++) for (let x = 0; x < FLAME_W; x++) {
      const hgt = FLAME_H - 1 - y + 0.5, t = hgt / tall; if (t > 1) continue;
      const cx = 3.5 + lean * t * t * 2, half = 2.6 * Math.pow(1 - t, 0.75) * Math.min(1, 0.55 + t * 3);
      const n = sn(x * 0.6 + Math.cos(ph) * 1.2 + 9, y * 0.5 + Math.sin(ph) * 1.2 + 9), d = Math.abs(x + 0.5 - cx) / Math.max(half, 0.01);
      if (d > 1 + (n - 0.5) * 0.5) continue;
      const heat = 1 - 0.55 * d - 0.65 * t + (n - 0.5) * 0.2;
      g.fillStyle = FLAME[heat > 0.78 ? 6 : heat > 0.64 ? 5 : heat > 0.5 ? 4 : heat > 0.37 ? 3 : heat > 0.25 ? 2 : 1]; g.fillRect(x, y, 1, 1);
    }
    return c;
  });
  return FRAMES[((f % FLAME_FRAMES) + FLAME_FRAMES) % FLAME_FRAMES];
}
let POST = null;
/** เสาคบเพลิง 5×13 พิกเซล โคนเสาที่ (2, 12) · ปลอกเหล็กที่ y 3 เปลวไฟตั้งเหนือ y 1 */
export function torchPost() {
  if (POST) return POST;
  const c = mk(5, 13), g = c.getContext("2d"), px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  for (let x = 1; x <= 3; x++) { px(x, 1, WOOD[0]); px(x, 2, WOOD[1]); px(x, 3, IRON[x === 1 ? 2 : 1]); px(x, 12, WOOD[1]); }
  for (let y = 4; y < 12; y++) { px(2, y, WOOD[y < 6 ? 3 : 2]); px(3, y, WOOD[1]); }
  return (POST = c);
}
/** จุดตั้งคบเพลิงรอบอาคาร (พิกัดช่อง ตรงโคนเสา) */
export function torchSpots(type, x, y) {
  if (type === "capital") return [[x - 0.7, y + 1.45], [x + 1.7, y + 1.45]];
  if (type === "house") return (x + y) % 2 ? [[x + 1.02, y + 0.85]] : [[x - 0.02, y + 0.95]];
  if (type === "market" || type === "store" || type === "tavern") return [[x + 1.02, y + 0.95]];
  if (type === "temple" || type === "camp" || type === "gate") return [[x - 0.02, y + 0.95], [x + 1.02, y + 0.95]];
  return [];
}
