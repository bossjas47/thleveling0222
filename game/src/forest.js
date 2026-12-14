// ป่างอกใหม่ (แนวคิดจาก gonna5 forest: SAPLING_DAYS, SPREAD, TARGET, REACH)
// - ต้นกล้า: ปลูกโดยคนปลูกป่า หรือป่าหว่านเมล็ดเอง · โตเป็นป่าใน FOREST.grow วัน
// - ป่าหว่านเมล็ด: ทุกวันรอบเมืองแต่ละประเทศ สุ่มช่องหญ้าที่ติดป่า งอกเป็นต้นกล้า (นอกลานเมือง ไม่ทับถนนหรือทางดิน)
// - คนปลูกป่า: ถ้าป่ารอบเมืองเหลือน้อยกว่า FOREST.target ชาวบ้านส่วนหนึ่งไปปลูกต้นกล้าแถวนอกเขตแดน
// เก็บใน s.realm.forest = { sap: { ช่อง: วันที่ปลูก } } (บันทึกไปกับโลก)
import { CFG } from "./config.js";
import { T } from "./world.js";
import { terr } from "./terr.js";
import { onPath } from "./paths.js";
import { onRoad } from "./civic.js";

export const FOREST = {
  grow: 4,          // ต้นกล้าโตเป็นป่า (วัน)
  seedTries: 160,   // ต่อประเทศต่อวัน: สุ่มช่องรอบเมืองเท่านี้ หาที่ให้ป่าหว่านเมล็ด
  seedP: 0.35,      // ช่องที่สุ่มได้และติดป่า งอกเป็นต้นกล้าด้วยโอกาสนี้
  reach: 22,        // หว่าน/ปลูก/นับป่า ไกลจากขอบเขตแดนได้ถึงเท่านี้
  core: 8,          // รอบเมืองหลวงไม่งอก (ลานเมือง)
  target: 60,       // นับป่าแบบสุ่มทุก 3 ช่อง ถ้าน้อยกว่านี้ถือว่าป่าเหลือน้อย ต้องปลูก
  plantShare: 0.12, // ตอนป่าเหลือน้อย ให้ผู้ใหญ่ไปปลูกป่าได้ถึงสัดส่วนนี้ (อย่างน้อย 1 คน)
  plantWork: 90,    // เวลาปลูกต้นกล้าหนึ่งต้น (นาทีเกม)
};

export function forest(s) {
  return s.realm.forest || (s.realm.forest = { sap: {} });
}
export const isSapling = (s, i) => !!(s.realm.forest && s.realm.forest.sap[i] !== undefined);

/** ช่องนี้ปลูกต้นกล้าได้ไหม: หญ้า ว่าง ไม่ใช่ถนน/ทางดิน ไม่มีต้นกล้าอยู่แล้ว ไม่อยู่ในลานเมืองของใคร */
export function plantable(s, i) {
  const n = s.world.n, x = i % n, y = (i / n) | 0;
  if (x < 2 || y < 2 || x >= n - 2 || y >= n - 2) return false;
  if (s.world.tile[i] !== T.GRASS || s.bgrid[i] >= 0 || isSapling(s, i) || onPath(s, i) || onRoad(s, i)) return false;
  for (const o of s.nations) if (Math.abs(o.cx - x) <= FOREST.core && Math.abs(o.cy - y) <= FOREST.core) return false;
  return true;
}
export function plant(s, i) {
  if (!plantable(s, i)) return false;
  forest(s).sap[i] = Math.floor(s.t / CFG.DAY);
  return true;
}

// นับป่ารอบเมืองแบบสุ่มทุก 3 ช่อง ในรัศมีเขตแดน + reach
function woodsNear(s, nat) {
  const n = s.world.n, R = terr(nat) + FOREST.reach, tile = s.world.tile; let c = 0;
  for (let y = nat.cy - R; y <= nat.cy + R; y += 3) for (let x = nat.cx - R; x <= nat.cx + R; x += 3) {
    if (x < 0 || y < 0 || x >= n || y >= n) continue;
    if (tile[y * n + x] === T.FOREST) c++;
  }
  return c;
}

/** ทุกวัน: ต้นกล้าโต · ป่าหว่านเมล็ดรอบเมือง · ดูว่าป่าเหลือน้อยไหม (nat.woodsLow) */
export function dailyForest(s, api) {
  const F = forest(s), n = s.world.n, tile = s.world.tile, day = Math.floor(s.t / CFG.DAY);
  for (const k in F.sap) {
    const i = +k;
    if (s.bgrid[i] >= 0 || tile[i] !== T.GRASS) { delete F.sap[k]; continue; }        // มีคนสร้างทับหรือพื้นเปลี่ยน
    if (day - F.sap[k] >= FOREST.grow) { delete F.sap[k]; tile[i] = T.FOREST; s.forestHp[i] = CFG.FOREST_HP; s.dirty.push(i); }
  }
  for (const nat of s.nations) {
    if (nat.dormant) continue;
    const R = terr(nat) + FOREST.reach;
    for (let k = 0; k < FOREST.seedTries; k++) {
      const x = nat.cx + Math.floor((api.rand(s) * 2 - 1) * R), y = nat.cy + Math.floor((api.rand(s) * 2 - 1) * R), i = y * n + x;
      if (x < 2 || y < 2 || x >= n - 2 || y >= n - 2 || tile[i] !== T.GRASS) continue;
      if (tile[i - 1] !== T.FOREST && tile[i + 1] !== T.FOREST && tile[i - n] !== T.FOREST && tile[i + n] !== T.FOREST) continue;
      if (api.rand(s) < FOREST.seedP) plant(s, i);
    }
    nat.woodsLow = woodsNear(s, nat) < FOREST.target;
  }
}

/** ที่ปลูกต้นกล้าใกล้ p: แถวนอกเขตแดนก่อน (ไม่แย่งที่สร้างเมือง) · -1 = ไม่มี */
export function plantSpot(s, nat, ringSearch) {
  const T0 = terr(nat);
  return ringSearch(s, nat.cx, nat.cy, T0 + 1, T0 + FOREST.reach, (i, x, y) => (x + y) % 2 === 0 && plantable(s, i) && s.world.moist[i] > 0.3);
}
