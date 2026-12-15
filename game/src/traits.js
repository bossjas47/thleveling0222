// นิสัยชาวบ้าน (แนวคิดจาก gonna5 city.js TRAITS): ความเร็วรายงาน งานที่ชอบ ความสุข และความกล้า
// ค่าตั้งอยู่ใน config.js TRAITS · ไฟล์นี้เป็นแค่สูตร ใช้คณิตพื้นฐานเท่านั้น (deterministic)
import { TRAITS } from "./config.js";

export const traitOf = p => TRAITS[p.trait] || TRAITS[4];
// ความเร็วทำงานตามนิสัยสำหรับงานนี้ (แทน TRAITS[p.trait].work เดิม)
export const traitWork = (p, job) => { const T = traitOf(p); return T.work * ((T.jobs && T.jobs[job]) || 1); };
// บวกเป้าหมายความสุขรายคน (เรียกจาก society.js วันละครั้ง) · คนโลภรู้สึกเรื่องภาษีซ้ำอีกเท่า
export function traitMood(nat, p) {
  const T = traitOf(p);
  return (T.mood || 0) + (T.greedy ? (nat.tax === "low" ? 10 : nat.tax === "high" ? -15 : 0) : 0);
}
export const brave = p => !!traitOf(p).brave;

// งานที่ชอบ: ก่อนเข้าสูตรแบ่งคนตามสัดส่วนของเมือง คนที่มีงานโปรดจะเลือกงานนั้นก่อน ราว 3 ใน 5 ครั้ง
// เฉพาะตอนเมืองไม่ลำบาก (อาหารพอ 3 วันขึ้นไป) และงานนั้นยังจำเป็นอยู่ · ผู้เล่นตั้งกลุ่มงานเป็น "ต่ำ" = ไม่เลือกตามใจ
// สุ่มจากเลขประจำตัวกับชั่วโมง ไม่แตะลำดับสุ่มของโลก · คืนชื่อกลุ่มงาน หรือ null
export const LIKE_CHANCE = 60;
export function prefJob(s, p, nat, eats) {
  const like = traitOf(p).like; if (!like) return null;
  if (nat.prio && nat.prio[like] <= 0) return null;     // ต่ำหรือหยุด: ไม่ดึงไปงานที่ชอบ
  if (eats && nat.foodDays < 3) return null;
  const roll = (Math.imul(p.id, 2654435761) + Math.imul(Math.floor(s.t / 60) + 7, 40503)) >>> 0;
  if (roll % 100 >= LIKE_CHANCE) return null;
  if (like === "wood") return nat.wood < 600 ? like : null;
  if (like === "food") return eats && nat.foodDays < 30 ? like : null;
  return like;                                    // build/post: ฟังก์ชันงานเช็กเองว่ามีไซต์หรืออาคารว่างไหม
}
