// อาคารจาก gonna5 (src/g5/*) ใช้ในเจ็ดอาณาจักร: ทาสีครั้งเดียวตอนวาดอาคารครั้งแรก แล้วย้อมธงและผ้าเป็นสีชาติต่อประเทศ
// ภาพเป็นมุมเฉียงจาก gonna5 จุดยึด (ox, oy) = กลางฐานอาคาร
import { makeBuildings, makePens, penKey, C } from "./g5/buildings.js";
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
const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

/** ภาพอาคาร key ย้อมผ้าเป็นสี color: { cv, w, h, ox, oy, lights } หรือ null ถ้าไม่มี key นี้ */
export function g5(key, color) {
  const ck = key + color;
  let a = cache.get(ck);
  if (a !== undefined) return a;
  bake(); if (PENS[key]) pen();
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
  camp: b => `tent${b.id % 2}`,
  mine: () => "smelter", smith: () => "smithy", healer: () => "hut1", bakery: () => "hut0",
  academy: () => "keep1", workshop: () => "keep0", tavern: () => "house2-1",
  tower: () => "tower", wall: () => "wallx", port: () => "harbor", dojo: () => "yard", shipyard: () => "shipyard",
  // ชนิดที่ gonna5 ไม่มีตรงตัว: ใช้ภาพที่ใกล้เคียงที่สุด
  quarry: () => "wallsitey", well: () => "shipyard", sawmill: () => "smithy", ranch: (b, L) => (L >= 3 ? "pen3" : L === 2 ? "pen2" : "pen"), stable: () => "smithy",
  monument: () => "drill", pillar: () => "tower", siege: () => "shipyard", wonder: () => "hall4", town: () => "hall2",
};
/** key ของภาพ gonna5 สำหรับอาคาร b ระดับ L (ไม่มีคู่ = null) */
export const g5Key = (b, L) => (KEY[b.type] ? KEY[b.type](b, L) : null);
/** เมืองหลวงตามขั้นเมือง 1–5 = hall0–hall4 */
export const g5Hall = clv => `hall${Math.max(0, Math.min(4, (clv || 1) - 1))}`;
/** ไซต์ก่อสร้างตามความคืบหน้า 0..1 */
export const g5Site = f => `site${Math.min(2, Math.floor(f * 3))}`;
