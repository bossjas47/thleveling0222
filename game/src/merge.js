// เมืองรอบ 4: รวมอาคารเดิมเหลือราว 22 ชนิด แปลงโลกที่บันทึกไว้ครั้งเดียวตอนโหลด
// อาคารที่ถูกรวมเปลี่ยนชนิดโดยคงตำแหน่งไว้ ขั้นได้อย่างน้อยตาม MERGED (ไม่มีใครเสียผลเดิม):
//   ยุ้งฉาง → โกดัง · ธนาคาร → ตลาดขั้น 3 · เหมืองลึก → เหมืองเหล็กขั้น 2 · หอสังเกตการณ์ → หอคอย
//   คลังอาวุธ → ลานฝึกขั้น 2 · โรงพยาบาล → กระท่อมหมอขั้น 2 · โรงทอ/โรงบ่มไวน์/ร้านเพชรพลอย → โรงช่าง
// ตลาดมีได้แห่งเดียว: ธนาคารของประเทศที่มีตลาดอยู่แล้วถูกรื้อ คืนค่าก่อสร้างเต็ม และตลาดเดิมขึ้นเป็นขั้น 3
// แปลงแล้วไม่เหลือชนิดเดิม จึงไม่แปลงซ้ำ · ไม่ใช้ตัวสุ่ม ผลตรงกันทุกเครื่อง
import { BUILD, MERGED } from "./config.js";
import { news } from "./events.js";

const OLD = { granary: "ยุ้งฉาง", bank: "ธนาคาร", shaft: "เหมืองลึก", watch: "หอสังเกตการณ์", armory: "คลังอาวุธ", hospital: "โรงพยาบาล", weaver: "โรงทอผ้า", winery: "โรงบ่มไวน์", jeweler: "ร้านเพชรพลอย" };
export const OLD_COST = { bank: { wood: 20, stone: 60, gold: 150 } };      // คืนค่าธนาคารที่ซ้ำกับตลาด
const UNIQUE = { market: 1 };

// release(s, p) = ปลดคนประจำอาคาร (releaseWork ของ sim.js)
export function mergeBuildings(s, release) {
  const n = s.world.n, alive = b => !b.gone && b.type !== "gone", hit = s.nations.map(() => ({})), refund = s.nations.map(() => ({}));
  if (!s.buildings.some(b => MERGED[b.kind] || MERGED[b.type])) return;
  for (const b of s.buildings) {
    const old = MERGED[b.kind] ? b.kind : MERGED[b.type] ? b.type : null; if (!old) continue;
    const [to, minLv, make] = MERGED[old], nat = s.nations[b.nation];
    b.kind = to; if (b.type === old) b.type = to; if (make) b.make = make;
    if (!alive(b) || !nat) continue;
    const site = b.type === "site";
    if (UNIQUE[to]) {
      const same = q => q !== b && q.nation === b.nation && alive(q) && q.kind === to && !MERGED[q.kind], other = s.buildings.find(q => same(q) && q.type === to) || s.buildings.find(same);   // ของที่สร้างเสร็จแล้วมาก่อนไซต์ (เดิมเจอไซต์ก่อน ขั้นเลยไม่ถูกย้ายให้)
      if (other) {                                     // ซ้ำกับของที่มีอยู่: รื้อ คืนค่าก่อสร้างเต็ม ของเดิมได้ขั้นแทน
        const c = OLD_COST[old] || BUILD[to]; nat.wood += c.wood || 0; nat.stone += c.stone || 0; nat.gold += c.gold || 0;
        if (!site) other.lv = Math.max(other.lv || 1, minLv);
        for (const p of s.people) if (p.bld === b.id) { release(s, p); p.state = "idle"; }
        b.type = "gone"; b.gone = true; s.bgrid[b.y * n + b.x] = -1;
        refund[nat.id][old] = (refund[nat.id][old] || 0) + 1; continue;
      }
    }
    b.lv = Math.max(b.lv || 1, minLv);                // ไซต์ก็ได้ขั้นด้วย สร้างเสร็จแล้วขั้นติดไป
    hit[nat.id][old] = (hit[nat.id][old] || 0) + 1;
  }
  for (const nat of s.nations) {
    const L = Object.keys(hit[nat.id]), R = Object.keys(refund[nat.id]); if ((!L.length && !R.length) || !nat.player) continue;
    const parts = [...L.map(k => `${OLD[k]} ${hit[nat.id][k]} แห่งเป็น${BUILD[MERGED[k][0]].name}${MERGED[k][1] > 1 ? `ขั้น ${MERGED[k][1]}` : ""}`),
      ...R.map(k => `${OLD[k]} ${refund[nat.id][k]} แห่งซ้ำกับ${BUILD[MERGED[k][0]].name}เดิม รื้อแล้วคืนค่าก่อสร้างเต็ม`)];
    news(s, nat, "quest", `ปรับผังอาคารใหม่: ${parts.join(" · ")} ผลเดิมยังอยู่ครบ`, nat.cx, nat.cy, "ปรับผังอาคาร", "good");
  }
}
