// ความเหนื่อย (หลอดที่สาม) และระบบร่างกาย (แขนขาหัก/ขาด) ของจักรพรรดิ · มีผลตั้งแต่เลเวล 1 · แก้ตัวเลขที่นี่
export const FAT = { max: 100, atk: 4 / 3, dash: 3, run: 5 / 3, parry: 10 / 3, ws: 12 / 3, regen: 40, walk: 15, wait: 0.4, strK: 0.002, strMax: 0.5 };      // run = ต่อวินาที · regen = ต่อวินาทีหลังยืนนิ่ง wait วินาที
export const BODY = { breakHit: 0.50, cutHit: 0.75, splint: 10, potP: 0.15 };      // โดนตีครั้งเดียวเกิน 25% ของเลือดสูงสุด = หัก · ส่วนที่หักอยู่โดนซ้ำเกิน 40% = ขาด · potP = โอกาสบอสเกตดรอปยาคืนร่าง
export const PARTS = { ra: "แขนขวา", la: "แขนซ้าย", rl: "ขาขวา", ll: "ขาซ้าย" }, PART_IDS = Object.keys(PARTS), ST_TH = ["ปกติ", "หัก", "ขาด"];
export const bodyOf = bag => { let b = bag.bd; if (!b || typeof b !== "object") b = bag.bd = {}; for (const k of PART_IDS) if (!(b[k] >= 0 && b[k] <= 2)) b[k] = 0; if (b.hand !== "la") b.hand = "ra"; return b; };
const strOf = bag => (bag.h && bag.h.st && bag.h.st.str) || 0;
FAT.on = false;      // ระบบความเหนื่อยปิดแล้ว (ตี แดช วิ่ง ปัด ท่าอาวุธ ไม่ใช้แรง) · ระบบร่างกายบาดเจ็บยังอยู่
export const fatCost = (bag, k) => (FAT.on ? FAT[k] * (1 - Math.min(FAT.strMax, FAT.strK * strOf(bag))) : 0);
export const armOK = bag => { const b = bodyOf(bag); return b[b.hand] === 0; };            // แขนที่ถืออาวุธใช้ได้ไหม
export const anyArm = bag => { const b = bodyOf(bag); return b.ra === 0 || b.la === 0; };
export const canDash = bag => { const b = bodyOf(bag); return b.rl === 0 && b.ll === 0; };  // ขาหักข้างใดข้างหนึ่ง: แดชและวิ่งไม่ได้
export const canWalk = bag => { const b = bodyOf(bag); return b.rl < 2 && b.ll < 2; };      // ขาขาด: เดินไม่ได้
export const hurtParts = bag => { const b = bodyOf(bag); return PART_IDS.filter(k => b[k] > 0).map(k => `${PARTS[k]}${ST_TH[b[k]]}`); };
// โดนตี frac = ดาเมจ / เลือดสูงสุด · คืน { part, lv } เมื่อมีส่วนที่หักหรือขาดเพิ่ม
export function bodyHit(bag, frac, rand) {
  if (!(frac >= BODY.breakHit)) return null; const b = bodyOf(bag), k = PART_IDS[Math.floor(rand() * 4) % 4];
  if (b[k] === 1 && frac >= BODY.cutHit) { b[k] = 2; return { part: k, lv: 2 }; }
  if (b[k] === 0) { b[k] = 1; return { part: k, lv: 1 }; }
  return null;
}
export const swapHand = bag => { const b = bodyOf(bag); b.hand = b.hand === "ra" ? "la" : "ra"; return b.hand; };
export const splint = bag => { const b = bodyOf(bag); let n = 0; for (const k of PART_IDS) if (b[k] === 1) { b[k] = 0; n++; } return n; };          // เฝือก/หมอ: รักษาส่วนที่หักทั้งหมด
export const regrow = bag => { const b = bodyOf(bag); if (!(bag.rg > 0)) return false; const k = PART_IDS.find(q => b[q] === 2); if (!k) return false; b[k] = 0; bag.rg--; return k; };   // ยาคืนร่าง: ต่อส่วนที่ขาด 1 ส่วน
export const bodyReset = bag => { const b = bodyOf(bag); for (const k of PART_IDS) b[k] = 0; };      // ตายแล้วเกิดใหม่ ร่างกายครบ
