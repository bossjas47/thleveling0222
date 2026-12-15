// จองช่องงาน (แนวคิดจาก gonna5 city.js world.reserved): ชาวบ้านที่เลือกช่องตัดไม้ หาของป่า หรือปลูกป่าแล้ว
// คนอื่นข้ามช่องนั้น ไม่รุมช่องเดียวกัน · ไร่ อาคารประจำ ใช้ b.worker อยู่แล้ว · ไซต์ก่อสร้างจำกัดคนต่อไซต์อยู่แล้ว
// สถานะจริงเก็บบนตัวคน (p.rsv = ช่องที่จอง, -1 = ไม่ได้จอง) จึงถูกบันทึกพร้อมเซฟ
// ตารางค้นเร็ว ช่อง→คน สร้างใหม่จากรายชื่อคนเมื่อรายการคนเปลี่ยนตัว (โหลดเซฟ ล้างคนตายรายวัน เริ่มฤดูใหม่) ไม่ต้องบันทึก
export const RSV_JOBS = { wood: 1, forage: 1, plant: 1, rock: 1 };
const TAB = new WeakMap();
function table(s) {
  let m = TAB.get(s.people);
  if (!m) {
    m = new Map();
    for (const p of s.people) if (p.alive && p.rsv >= 0 && RSV_JOBS[p.job] && !m.has(p.rsv)) m.set(p.rsv, p);
    TAB.set(s.people, m);
  }
  return m;
}
const holds = (q, i) => q.alive && q.rsv === i && !!RSV_JOBS[q.job];
// คนที่จองช่องนี้อยู่ (ไม่มี = null)
export function holder(s, i) { const q = table(s).get(i); return q && holds(q, i) ? q : null; }
// ช่องนี้มีคนอื่นจองไว้แล้ว
export function taken(s, i, p) { const q = holder(s, i); return !!q && q !== p; }
export function reserve(s, p, i) {
  if (p.rsv >= 0) unreserve(s, p);
  p.rsv = i; table(s).set(i, p);
}
export function unreserve(s, p) {
  if (!(p.rsv >= 0)) return;
  const m = table(s); if (m.get(p.rsv) === p) m.delete(p.rsv);
  p.rsv = -1;
}
