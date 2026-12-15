// คลังเมือง (แนวคิดจาก gonna5 city.js/military.js): ภาษีหลายขั้น ซื้อของที่ขาดด้วยทองตอนสร้าง/อัปเกรด
// ไซต์ค้างคืนครึ่งและห้ามวางซ้ำช่วงหนึ่ง คูลดาวน์งานฉลอง และสถานะคลังถังแตก · เป็นส่วนหนึ่งของตัวจำลอง (ห้ามสุ่มหรือใช้เวลาจริง)
import { CFG } from "./config.js";

const DAY = CFG.DAY;

/* ---------- ภาษี 5 ขั้น (คีย์เดิม low/normal/high ยังใช้ได้กับเซฟเก่า) ---------- */
// rate = ทอง/ผู้ใหญ่/วัน · birth = ตัวคูณเด็กเกิด · work = ตัวคูณความเร็วงาน · mood = ความสุขเป้าหมาย
export const TAXES = {
  none:   { name: "งดเก็บ", rate: 0, birth: 1.3, work: 1.05, mood: 15 },
  low:    { name: "ต่ำ", rate: 0.5, birth: 1.2, work: 1, mood: 10 },
  normal: { name: "ปกติ", rate: 1, birth: 1, work: 1, mood: 0 },
  high:   { name: "สูง", rate: 2, birth: 0.7, work: 0.85, mood: -15 },
  harsh:  { name: "ขูดรีด", rate: 3, birth: 0.5, work: 0.7, mood: -30 },
};
export const TAX_IDS = Object.keys(TAXES);
export const taxOf = nat => TAXES[nat.tax] || TAXES.normal;
export const taxStep = (nat, d) => TAX_IDS[Math.max(0, Math.min(TAX_IDS.length - 1, TAX_IDS.indexOf(nat.tax in TAXES ? nat.tax : "normal") + d))];

/* ---------- ซื้อไม้/หินที่ขาดด้วยทอง (ราคาคงที่ต่อหน่วย ประมาณ 1.5 เท่าราคาฐานตลาด แบบพ่อค้าใน gonna5) ---------- */
export const BUY_PRICE = { wood: 3, stone: 4 };
export const AI_BUY_RESERVE = 300;              // AI ซื้อเมื่อซื้อแล้วยังเหลือทองอย่างน้อยเท่านี้
const RES_NAME = { wood: "ไม้", stone: "หิน" };
// ของที่ขาด และทองที่ต้องจ่ายซื้อส่วนที่ขาด
export function shortfall(nat, cost) {
  const wood = Math.max(0, Math.ceil((cost.wood || 0) - (nat.wood || 0))), stone = Math.max(0, Math.ceil((cost.stone || 0) - (nat.stone || 0)));
  return { wood, stone, gold: wood * BUY_PRICE.wood + stone * BUY_PRICE.stone };
}
// ทองรวมที่ต้องใช้ถ้าซื้อส่วนที่ขาด (ค่าทองของสิ่งก่อสร้าง + ค่าซื้อของ)
export const buyTotal = (nat, cost) => (cost.gold || 0) + shortfall(nat, cost).gold;
const shortText = sh => [sh.wood ? `ไม้ ${sh.wood}` : "", sh.stone ? `หิน ${sh.stone}` : ""].filter(Boolean).join(" ");
// ข้อความถ้าจ่ายไม่ได้ ("" = จ่ายได้) · buy = ผู้เล่นยอมจ่ายทองซื้อส่วนที่ขาด
export function payBlock(nat, cost, buy) {
  const sh = shortfall(nat, cost), gold = Math.floor(nat.gold || 0);
  if (buy && sh.gold) {
    const need = (cost.gold || 0) + sh.gold;
    return gold >= need ? "" : `ทองไม่พอซื้อของที่ขาด (${shortText(sh)}) ต้องใช้ทองรวม ${need} (มี ${gold})`;
  }
  const hint = sh.gold ? ` · หรือซื้อส่วนที่ขาดด้วยทอง ${sh.gold}` : "";
  if (sh.wood) return `ไม้ไม่พอ ต้องใช้ ${cost.wood} (มี ${Math.floor(nat.wood || 0)}) · ตั้งคนไปตัดไม้เพิ่มในหน้าเมือง${hint}`;
  if (sh.stone) return `หินไม่พอ ต้องใช้ ${cost.stone} (มี ${Math.floor(nat.stone || 0)}) · สร้างเหมืองหินแล้วตั้งคนประจำ${hint}`;
  if (gold < (cost.gold || 0)) return `ทองไม่พอ ต้องใช้ ${cost.gold} (มี ${gold})`;
  return "";
}
// ซื้อส่วนที่ขาดเข้าคลัง (เรียกหลังตรวจ payBlock แล้ว) คืนทองที่จ่าย
export function buyShort(nat, cost) {
  const sh = shortfall(nat, cost); if (!sh.gold) return 0;
  nat.wood = (nat.wood || 0) + sh.wood; nat.stone = (nat.stone || 0) + sh.stone; nat.gold -= sh.gold;
  if (nat.today) nat.today.trade -= sh.gold;
  return sh.gold;
}
// AI ซื้อได้ไหม: ขาดของ คลังไม่ถังแตก และซื้อแล้วยังเหลือทองสำรอง
export const aiCanBuy = (nat, cost) => !nat.broke && (nat.gold || 0) - buyTotal(nat, cost) >= AI_BUY_RESERVE;

/* ---------- ไซต์ค้าง: คืนครึ่ง และห้ามวางช่องเดิมซ้ำ BLOCK_DAYS วัน ---------- */
export const STALL_REFUND = 0.5, BLOCK_DAYS = 10;
export const refundOf = d => ({ wood: Math.floor(d.wood * STALL_REFUND), stone: Math.floor((d.stone || 0) * STALL_REFUND), gold: Math.floor((d.gold || 0) * STALL_REFUND) });
export function blockSite(s, nat, i) { (nat.siteBlock ||= {})[i] = s.t + BLOCK_DAYS * DAY; }
export const siteBlocked = (s, nat, i) => !!(nat.siteBlock && nat.siteBlock[i] > s.t);
export function clearBlocks(s, nat) { const B = nat.siteBlock; if (!B) return; for (const k in B) if (B[k] <= s.t) delete B[k]; if (!Object.keys(B).length) delete nat.siteBlock; }

/* ---------- งานฉลอง: จัดได้ครั้งละ 1 ทุก FEAST_CD วัน (ทั้งผู้เล่นสั่ง AI และเหตุการณ์สุ่ม) ---------- */
export const FEAST_CD = 5;
export const feastWait = (s, nat) => Math.max(0, (nat.feastAt || 0) - s.t);      // นาทีเกมที่ต้องรอก่อนฉลองได้อีก (หน้าจอใช้แสดง)
export const waitText = m => (m >= DAY ? `${Math.ceil(m / DAY)} วัน` : `${Math.ceil(m / 60)} ชั่วโมง`);

/* ---------- คลังถังแตก: ทองหมดและจ่ายค่าบำรุงไม่ครบ ---------- */
export const BROKE_MOOD = 15, BROKE_WORK = 0.9;
// จ่ายค่าบำรุงประจำวัน คืน true ถ้าจ่ายครบ · ไม่ครบ = ถังแตก: ความสุขลด งานช้าลง ระบบไม่วางไซต์ใหม่ ค่ายไม่จ้างทหาร หน่วยพิเศษหนีทัพวันละ 1
export function payUpkeep(s, nat, up, api, unitName) {
  const full = nat.gold >= up;
  if (full) nat.gold -= up;
  else {
    nat.gold = 0;
    if (nat.troops > 0) { nat.troops--; api.news(s, nat, "trade", `คลังไม่พอจ่ายค่าเลี้ยงดู ${unitName} 1 หน่วยทิ้งกองทัพไป`, nat.cx, nat.cy, "ทองไม่พอเลี้ยงกองทัพ", "bad"); }
  }
  if (!full && !nat.broke) api.news(s, nat, "trade", `คลังถังแตก จ่ายค่าบำรุงไม่ครบ (ขาด ${Math.ceil(up)} ทอง) ราษฎรไม่พอใจ งานช้าลง หยุดวางไซต์ใหม่อัตโนมัติ`, nat.cx, nat.cy, "คลังถังแตก", "bad");
  if (full && nat.broke) api.news(s, nat, "trade", `คลังกลับมาจ่ายค่าบำรุงได้ครบแล้ว (ถังแตก ${nat.broke} วัน)`, nat.cx, nat.cy, "พ้นภาวะถังแตก", "good");
  if (full) delete nat.broke; else nat.broke = (nat.broke || 0) + 1;      // nat.broke = จำนวนวันที่ถังแตกติดกัน
  return full;
}
