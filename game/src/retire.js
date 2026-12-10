// ตัดและรวมระบบเก่า (รอบ 5): แปลงโลกที่บันทึกไว้ก่อนตัดระบบ ทำครั้งเดียวตอนโหลด
// สายลับ สหพันธ์ สภาโลก คว่ำบาตร · ชนชั้น 3 ชั้น · ราชวงศ์ ทายาท อภิเษก · เวทเมืองและมานา · กองเรือ โจรสลัด เกาะสมบัติ
// ทุกข้อลบฟิลด์เก่าทิ้งหลังแปลง จึงไม่แปลงซ้ำ (แบบเดียวกับ unfaith ใน saga.js) · ไม่ใช้ตัวสุ่ม
// เรียกจาก restoreInto ทั้งบนเซิร์ฟเวอร์และเครื่องผู้เล่น ผลจึงตรงกันทุกเครื่อง
import { TECH } from "./config.js";
import { news } from "./events.js";

export const MANA_GOLD = 1;                              // มานาเมือง 1 = ทอง 1 (เหมือนศรัทธา)
export const SHIP_REFUND = { wood: 80, gold: 40 };       // ราคาต่อเรือรบเดิม คืนให้ลำละเท่านี้
export const SPELL_ESS = 2;                              // เวทที่ไม่มีวิทยาการคู่กัน คืนแก่นดันเจี้ยนเท่าค่าเรียนเดิม
// เวทที่เคยเรียนไว้ → วิทยาการที่ให้ผลแบบเดียวกัน (ฝนทิพย์กับเยียวยาเป็นเวทพื้นฐานที่ทุกเมืองรู้อยู่แล้ว ไม่นับเป็นการเรียน)
// ตาทิพย์ (สอดแนม) อุกกาบาต (โจมตี) ชำระแผ่นดิน (เสาชำระทำหน้าที่นี้อยู่แล้ว) ไม่มีวิทยาการคู่กัน
export const SPELL_TECH = { rain: "irrigation", heal: "herbal", ward: "warding", haste: "swift" };

export function retire(s) {
  const R = s.realm || {}, S = R.saga;
  // สายลับ สหพันธ์ สภาโลก คว่ำบาตร: ปิดไปเฉย ๆ (ค่าใช้จ่ายจ่ายไปตอนสั่งแล้ว ไม่มีทองค้างจึงไม่ต้องคืน)
  // พันธมิตรที่เกิดจากสหพันธ์เป็นสนธิสัญญาธรรมดาใน s.pacts อยู่แล้ว จึงคงอยู่ต่อ
  if (R.intr) delete R.intr;
  for (const nat of s.nations) { delete nat.counter; delete nat.spyAt; }
  // ชนชั้น 3 ชั้น และกฎที่มีผลแค่กับสายลับหรือชนชั้น
  for (const nat of s.nations) { delete nat.cls3; if (nat.laws) { delete nat.laws.curfew; delete nat.laws.faith; } }
  // ราชวงศ์: ทายาท รัชกาล มรดก คู่อภิเษก · คู่อภิเษกที่อยู่ต่างเมืองเป็นชาวเมืองธรรมดาของเมืองที่อยู่ตอนนี้
  // รุ่น (nat.gen) ไม่เพิ่มอีกแล้ว แต่เก็บค่าเดิมไว้เพราะเกียรติยศนับรวมอยู่ อันดับจะได้ไม่ตก
  for (const nat of s.nations) { delete nat.heir; delete nat.crownAt; delete nat.reign; delete nat.legacy; }
  for (const p of s.people) { if ("royal" in p) delete p.royal; if ("consort" in p) delete p.consort; }
  if (S && S.wed) delete S.wed;
  // เวทเมือง: มานาที่สะสมไว้แปลงเป็นทอง · เวทที่เรียนไว้กลายเป็นวิทยาการ
  for (const nat of s.nations) {
    if (nat.mana === undefined && nat.spells === undefined && nat.ward === undefined && nat.hasteT === undefined) continue;
    const g = Math.max(0, Math.floor((Number(nat.mana) || 0) * MANA_GOLD)), got = [];
    let ess = 0;
    if (!nat.tech) nat.tech = {};
    for (const k in nat.spells || {}) { const t = SPELL_TECH[k]; if (t && TECH[t]) { if (!nat.tech[t]) { nat.tech[t] = 1; got.push(TECH[t].name); } } else ess += SPELL_ESS; }
    delete nat.mana; delete nat.spells; delete nat.ward; delete nat.hasteT;
    if (g) nat.gold = (nat.gold || 0) + g;
    if (ess) nat.ess = (nat.ess || 0) + ess;
    if (nat.player && (g || got.length || ess)) news(s, nat, "quest", `ยกเลิกเวทเมืองแล้ว${g ? ` มานาที่สะสมไว้ ${g} แปลงเป็นทอง ${g} เข้าคลัง` : ""}${got.length ? ` · เวทที่เรียนไว้กลายเป็นวิทยาการ: ${got.join(" ")}` : ""}${ess ? ` · เวทที่ไม่มีวิทยาการคู่กันคืนเป็นแก่นดันเจี้ยน ${ess}` : ""}`, nat.cx, nat.cy, "เวทเมืองย้ายไปเป็นวิทยาการ", "good");
  }
  // กองเรือ: เรือรบทุกลำ (ทั้งที่จอดอยู่และที่ออกทะเล) คืนเป็นไม้และทองตามราคาต่อเรือ · ของที่เรือขนอยู่เข้าคลัง · ทหารบนเรือขนทหารขึ้นฝั่งที่เมืองหลวง
  if (S && (S.fleets || S.isles || S.nextFleet !== undefined || S.carved !== undefined)) {
    for (const f of S.fleets || []) {
      const from = s.nations[f.from]; if (!from) continue;
      from.ships = (from.ships || 0) + (f.n || 0);
      for (const g in f.cargo || {}) from[g] = (from[g] || 0) + (Number(f.cargo[g]) || 0);
    }
    delete S.fleets; delete S.isles; delete S.carved; delete S.nextFleet;
  }
  for (const p of s.people) if (p.aboard) { const home = s.nations[p.nation]; delete p.aboard; p.x = home.cx + 0.5; p.y = home.cy + 1.5; p.path = null; p.order = -1; p.state = "idle"; }
  for (const nat of s.nations) {
    if (nat.ships === undefined) continue;
    const k = Math.max(0, Math.floor(Number(nat.ships) || 0)); delete nat.ships;
    if (!k) continue;
    nat.gold = (nat.gold || 0) + k * SHIP_REFUND.gold; nat.wood = (nat.wood || 0) + k * SHIP_REFUND.wood;
    if (nat.player) news(s, nat, "trade", `ยกเลิกกองเรือแล้ว เรือรบ ${k} ลำคืนเป็นทอง ${k * SHIP_REFUND.gold} และไม้ ${k * SHIP_REFUND.wood} · ท่าเรือยังให้ปลาและเปิดเส้นทางการค้าทางเรือได้ที่แท็บคลัง`, nat.cx, nat.cy, "กองเรือคืนเป็นทองและไม้", "good");
  }
}
