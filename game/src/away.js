// รายงานตอนกลับมาจากออฟไลน์ (แนวคิดจาก gonna5 src/rules/absence.js)
// เซิร์ฟเวอร์ส่งคำสั่ง join online:false/true ในรอบเดียวกันให้ทุกเครื่อง จึงจดภาพรวมประเทศไว้ในโลกได้ตรงกันทุกเครื่อง:
// ออฟไลน์ = จด nat.away (ค่าก่อนออก + ตัวนับระหว่างไม่อยู่ + ข่าวสำคัญ) · กลับมา = สรุปเป็น nat.awayRep ให้หน้าจอแสดง
// รายงานผูกกับประเทศในโลก เปลี่ยนเครื่องหรือเปลี่ยนเบราว์เซอร์ก็ยังเห็น
import { CFG } from "./config.js";
import { terr } from "./terr.js";

const RES = ["food", "wood", "stone", "gold", "iron"];
const LOG_MAX = 12;
// ข่าวที่ไม่ต้องใส่ในรายงาน (เรื่องเล็กที่เกิดบ่อย)
const SKIP = { harvest: 1, merchant: 1, boss: 1 };   // boss = ประกาศทั้งโลก (เกตเปิด/ปิด บอสโลก ปาร์ตี้ ของวิเศษ) กลับมาก็ทำอะไรไม่ได้แล้ว
// ข่าวของประเทศเรา = เกิดในเขตแดน (ข่าวที่ส่งถึงทุกคนจะมีพิกัดของประเทศ/เกตต้นเรื่อง)

function snap(s, nat) {
  let bld = 0, ruin = 0;
  for (const b of s.buildings) if (b.nation === nat.id && b.type !== "gone" && b.type !== "site") { bld++; if (b.broken) ruin++; }
  const o = { pop: nat.pop, troops: nat.troops, bld, ruin, clv: nat.clv || 1, renown: Math.floor(nat.renown || 0) };
  for (const k of RES) o[k] = Math.floor(nat[k] || 0);
  return o;
}

/** ผู้เล่นออฟไลน์: จดภาพรวมไว้ (ออฟไลน์ซ้ำโดยยังไม่กลับมา = ใช้ภาพเดิม) */
export function goAway(s, nat) {
  if (nat.away || nat.dormant) return;
  delete nat.awayRep;
  nat.away = { t: s.t, before: snap(s, nat), born: 0, died: 0, built: 0, log: [] };
}

/** ผู้เล่นกลับมาออนไลน์: สรุปเป็น nat.awayRep (เก็บไว้จนออฟไลน์ครั้งถัดไป) */
export function comeBack(s, nat) {
  const A = nat.away; if (!A) return;
  delete nat.away;
  if (s.t - A.t < 30) return;                        // หลุดแป๊บเดียว ไม่ต้องรายงาน
  nat.awayRep = { from: A.t, to: s.t, before: A.before, now: snap(s, nat), born: A.born, died: A.died, built: A.built, log: A.log };
}

/** ตัวนับระหว่างไม่อยู่ (เรียกจาก sim.js / events.js) */
export function awayCount(nat, k) { if (nat && nat.away) nat.away[k]++; }
export function awayNews(nat, item) {
  const A = nat && nat.away; if (!A || SKIP[item.key]) return;
  const dx = item.x - nat.cx, dy = item.y - nat.cy; const near = terr(nat) + 10; if (dx * dx + dy * dy > near * near) return;
  A.log.push({ t: item.t, title: item.title, text: item.text, tone: item.tone });
  if (A.log.length > LOG_MAX) A.log.shift();
}

/** ระยะเวลาที่ไม่อยู่เป็นข้อความ */
export function awayLen(rep) {
  const m = rep.to - rep.from, d = Math.floor(m / CFG.DAY), h = Math.floor((m % CFG.DAY) / 60);
  return d ? `${d} วัน ${h} ชั่วโมงในเกม` : `${h} ชั่วโมงในเกม`;
}
