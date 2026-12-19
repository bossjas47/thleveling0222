// อาคารจาก gonna5 (src/g5/*) ใช้ในเจ็ดอาณาจักร: ทาสีครั้งเดียวตอนวาดอาคารครั้งแรก แล้วย้อมธงและผ้าเป็นสีชาติต่อประเทศ
// ภาพเป็นมุมเฉียงจาก gonna5 จุดยึด (ox, oy) = กลางฐานอาคาร
import { makeBuildings, makePens, penKey, campKey, C } from "./g5/buildings.js";
import { ramp as ramp0 } from "../vendor/pixelfx/core/index.js";

// สีผ้า (ธง ผ้าใบ ผ้าคลุมแผง) ทาด้วยสีเครื่องหมายก่อน แล้วค่อยแทนเป็นสีชาติ
const MARK = ["#fe01fd", "#fd02fb", "#fc03f9", "#fb04f7"];
const OUT = 0.55;                                          // ขอบภาพถูกทำให้มืด × เท่านี้ (outline ใน buildings.js)
let base = null;
const cache = new Map();

function bake() {
  if (base) return;
  const cloth = C.cloth; C.cloth = ramp0(MARK);
  try { base = makeBuildings(); } finally { C.cloth = cloth; }
}
// คอกสัตว์ของ gonna5 มีสองชั้น (หลัง/หน้า) รวมเป็นภาพเดียว · สร้างเมื่อมีคนขอครั้งแรก
// คอกขั้น 1–3 = คอก 2×2, 3×3, 4×4 ของ gonna5 (ขั้นสูงย่อภาพลงเล็กน้อยไม่ให้ทับอาคารข้าง ๆ: sc)
const PENS = { pen: [2, 1], pen2: [3, 0.8], pen3: [4, 0.7] };
function pen() {
  if (base.pen !== undefined) return;
  const P = makePens();
  for (const [key, [n, sc]] of Object.entries(PENS)) {
    const a = P[penKey(n, n, false, "back")], b = P[penKey(n, n, false, "front")];
    if (!a || !b) { base[key] = null; continue; }
    const rgba = new Uint8ClampedArray(a.rgba);
    for (let i = 0; i < rgba.length; i += 4) if (b.rgba[i + 3]) { rgba[i] = b.rgba[i]; rgba[i + 1] = b.rgba[i + 1]; rgba[i + 2] = b.rgba[i + 2]; rgba[i + 3] = b.rgba[i + 3]; }
    base[key] = { ...a, rgba, sc };
  }
}
// ลานล้อมรั้วที่มีของตั้งอยู่ข้างใน: ชั้นหลัง → ของ (เรียงจากหลังมาหน้า) → ชั้นหน้า · ตำแหน่งของ = ช่องห่างจากกลางลาน
// ค่ายทหารขั้น 1–3 = ค่ายรั้วไม้ 2×2, 3×3 แล้วเป็นป้อมหิน 4×4 ของ gonna5 · คอกม้า = คอก 3×2 มีโรงม้า
const YARDS = {
  camp1: [P => [P[campKey(2, 2, "palisade", "back")], P[campKey(2, 2, "palisade", "front")]], [["tent0", 0, -0.1]], 1],
  camp2: [P => [P[campKey(3, 3, "palisade", "back")], P[campKey(3, 3, "palisade", "front")]], [["tent0", -0.65, -0.1], ["tent1", 0.25, -0.75], ["drill", 0.55, 0.45]], 0.8],
  camp3: [P => [P[campKey(4, 4, "stone", "back")], P[campKey(4, 4, "stone", "front")]], [["tent1", -1.05, -0.4], ["tent0", -0.1, -1.1], ["tent0", 0.15, 0.2], ["hut1", 0.95, -0.75], ["drill", 0.9, 0.95]], 0.7],
  stable: [P => [P[penKey(3, 2, false, "back")], P[penKey(3, 2, false, "front")]], [["hut1", -0.75, -0.3]], 0.85],
};
let pens = null;
function yard(key) {
  if (base[key] !== undefined) return;
  const [layers, items, sc] = YARDS[key], [back, front] = layers(pens || (pens = makePens()));
  if (!back || !front) { base[key] = null; return; }
  const its = items.map(([k, tx, ty]) => ({ a: base[k], x: Math.round(back.ox + (tx - ty) * 16), y: Math.round(back.oy + (tx + ty) * 8), d: tx + ty })).filter(q => q.a).sort((p, q) => p.d - q.d);
  let top = 0; for (const q of its) top = Math.max(top, Math.ceil(q.a.oy - q.y));
  const w = back.w, h = back.h + top, rgba = new Uint8ClampedArray(w * h * 4), lights = [];
  const blit = (a, dx, dy) => { for (let y = 0; y < a.h; y++) { const Y = y + dy; if (Y < 0 || Y >= h) continue; for (let x = 0; x < a.w; x++) { const X = x + dx; if (X < 0 || X >= w) continue; const i = (y * a.w + x) * 4; if (!a.rgba[i + 3]) continue; const o = (Y * w + X) * 4; rgba[o] = a.rgba[i]; rgba[o + 1] = a.rgba[i + 1]; rgba[o + 2] = a.rgba[i + 2]; rgba[o + 3] = a.rgba[i + 3]; } } };
  blit(back, 0, top);
  for (const q of its) { const dx = Math.round(q.x - q.a.ox), dy = Math.round(q.y - q.a.oy) + top; blit(q.a, dx, dy); for (const l of q.a.lights || []) lights.push({ ...l, x: l.x + q.x - back.ox, y: l.y + q.y - back.oy }); }
  blit(front, 0, top);
  base[key] = { w, h, rgba, ox: back.ox, oy: back.oy + top, lights, sc };
}
const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/** ภาพอาคาร key ย้อมผ้าเป็นสี color: { cv, w, h, ox, oy, lights } หรือ null ถ้าไม่มี key นี้ */
export function g5(key, color) {
  const ck = key + color;
  let a = cache.get(ck);
  if (a !== undefined) return a;
  bake(); if (PENS[key]) pen(); if (YARDS[key]) yard(key);
  const src = base[key];
  if (!src) { cache.set(ck, null); return null; }
  const c = rgbOf(color), map = new Map();
  MARK.forEach((m, i) => {
    const k = [0.42, 0.62, 0.82, 1][i], to = c.map(v => Math.min(255, Math.round(v * k))), from = rgbOf(m);
    map.set(from.join(), to);
    map.set(from.map(v => (v * OUT) | 0).join(), to.map(v => (v * OUT) | 0));
  });
  const rgba = new Uint8ClampedArray(src.rgba);
  for (let i = 0; i < rgba.length; i += 4) {
    if (!rgba[i + 3]) continue;
    const t = map.get(rgba[i] + "," + rgba[i + 1] + "," + rgba[i + 2]);
    if (t) { rgba[i] = t[0]; rgba[i + 1] = t[1]; rgba[i + 2] = t[2]; }
  }
  const cv = document.createElement("canvas"); cv.width = src.w; cv.height = src.h;
  cv.getContext("2d").putImageData(new ImageData(rgba, src.w, src.h), 0, 0);
  a = { cv, w: src.w, h: src.h, ox: src.ox, oy: src.oy, lights: src.lights || [], sc: src.sc || 1 };
  cache.set(ck, a);
  return a;
}

// ชนิดอาคารของเรา → ภาพของ gonna5 (ชนิดที่ไม่มีคู่ยังใช้ภาพเดิมของเกม)
const TIER = L => (L >= 3 ? "-2" : L === 2 ? "-1" : "");
const KEY = {
  house: (b, L) => `house${b.id % 3}${TIER(L)}`,
  store: (b, L) => `storehouse${TIER(L)}`,
  market: (b, L) => `market${TIER(L)}`,
  temple: (b, L) => `church${TIER(L)}`,
  camp: (b, L) => (L >= 3 ? "camp3" : L === 2 ? "camp2" : "camp1"),
  mine: () => "smelter", smith: () => "smithy", healer: () => "hut1", bakery: () => "hut0",
  academy: () => "keep1", workshop: () => "keep0", tavern: () => "house2-1",
  tower: () => "tower", wall: () => "wallx", port: () => "harbor", dojo: () => "yard", shipyard: () => "shipyard",
  // ชนิดที่ gonna5 ไม่มีตรงตัว: ใช้ภาพที่ใกล้เคียงที่สุด
  quarry: () => "wallsitey", well: () => "shipyard", sawmill: () => "smithy", ranch: (b, L) => (L >= 3 ? "pen3" : L === 2 ? "pen2" : "pen"), stable: () => "stable",
  monument: () => "drill", pillar: () => "tower", siege: () => "shipyard", wonder: () => "hall4", town: () => "hall2",
};
/** key ของภาพ gonna5 สำหรับอาคาร b ระดับ L (ไม่มีคู่ = null) */
export const g5Key = (b, L) => (KEY[b.type] ? KEY[b.type](b, L) : null);
/** เมืองหลวงตามขั้นเมือง 1–5 = hall0–hall4 */
export const g5Hall = clv => `hall${Math.max(0, Math.min(4, (clv || 1) - 1))}`;
/** ไซต์ก่อสร้างตามความคืบหน้า 0..1 */
export const g5Site = f => `site${Math.min(2, Math.floor(f * 3))}`;
