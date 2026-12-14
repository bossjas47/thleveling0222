// ทางดินจากรอยเดิน (แนวคิดจาก gonna5 src/rules/roads.js)
// ช่องในเมืองที่ชาวบ้านเดินผ่านบ่อยจะสึกเป็นทางดิน เดินเร็วขึ้น ×1.2 · รอยเดินจางลงทุกคืน จึงเป็นทางเฉพาะที่เดินซ้ำทุกวัน
// ทางที่ไม่มีใครเดินนานเกิน OVERGROW วันจะมีหญ้าขึ้นกลบ · สร้างอาคารทับทางก็หายไป
// เก็บใน s.realm.paths = { on: { ช่อง: วันที่เดินล่าสุด }, wear: { ช่อง: จำนวนก้าว } } (บันทึกไปกับโลก)
import { CFG } from "./config.js";
import { T } from "./world.js";

export const PATHS_CFG = {
  wear: 24,        // ก้าวบนช่องเดียว (หลังหักการจาง) ที่ทำให้กลายเป็นทางดิน
  decay: 0.6,      // รอยเดินที่เหลือข้ามคืน
  speed: 1.2,      // เดินบนทางดินเร็ว × เท่านี้
  radius: 16,      // ระยะจากเมืองหลวงที่ทางดินเกิดได้ (ช่อง ตามแนวแกน)
  overgrow: 6,     // วันที่ไม่มีใครเดินแล้วหญ้าขึ้นกลบ
};
const DAY = CFG.DAY;
const SOIL = { [T.GRASS]: 1, [T.DESERT]: 1, [T.BEACH]: 1, [T.SWAMP]: 1, [T.TUNDRA]: 1, [T.SNOW]: 1 };

export function paths(s) {
  return s.realm.paths || (s.realm.paths = { on: {}, wear: {} });
}
export const onPath = (s, i) => !!(s.realm.paths && s.realm.paths.on[i] !== undefined);

/** ชาวบ้านก้าวเข้าช่อง i (เรียกจาก follow ใน sim.js) */
export function tread(s, p, i) {
  if (p.controlled || p.undead || p.shade) return;
  const P = paths(s), day = Math.floor(s.t / DAY);
  if (P.on[i] !== undefined) { P.on[i] = day; return; }
  if (s.bgrid[i] >= 0 || !SOIL[s.world.tile[i]]) return;
  const nat = s.nations[p.nation], n = s.world.n;
  if (!nat || Math.abs(i % n - nat.cx) > PATHS_CFG.radius || Math.abs(((i / n) | 0) - nat.cy) > PATHS_CFG.radius) return;
  const k = (P.wear[i] || 0) + 1;
  if (k < PATHS_CFG.wear) { P.wear[i] = k; return; }
  delete P.wear[i];
  P.on[i] = day;
}

/** ขึ้นวันใหม่: รอยเดินจาง ทางที่ร้างนานหรือมีอาคารทับหายไป */
export function dailyPaths(s) {
  const P = s.realm.paths; if (!P) return;
  const day = Math.floor(s.t / DAY);
  for (const k in P.wear) { const v = Math.floor(P.wear[k] * PATHS_CFG.decay); if (v < 1) delete P.wear[k]; else P.wear[k] = v; }
  for (const k in P.on) if (day - P.on[k] > PATHS_CFG.overgrow || s.bgrid[k] >= 0 || !SOIL[s.world.tile[k]]) delete P.on[k];
}
