// ระบบสกิลของจักรพรรดิ: แต้มสกิลจากการเลเวลอัป อัปสกิลได้ทีละระดับ (สูงสุด 10) มานาตามค่าปัญญา
// ช่อง 0..3 = สกิลประจำสาย (สายสัตว์ป่าและมังกรมีชุดสกิลร่างแปลงใช้ระดับร่วมกับช่องเดียวกัน) · ช่อง 4 = สกิลอาชีพ
// ไม่แตะ DOM ใช้ได้ทั้งในเกมและในชุดทดสอบ
import { CLASSES, PATHS } from "./config.js";
import { gearBonus } from "./gear.js";
import { H, rankOf, eff } from "./hunter.js";

export const SK_MAX = 10, CLS = 4, SLOTS5 = [0, 1, 2, 3, CLS];
export const SK_REQ = [1, 3, 6, 10, 1];                    // เลเวลจักรพรรดิที่ปลดช่อง 0..3 และสกิลอาชีพ
export const TITLES = ["จักรพรรดิมรณะ", "จักรพรรดิเงา", "จักรพรรดิสัตว์ป่า", "จักรพรรดิโรคระบาด", "จักรพรรดิน้ำแข็ง", "จักรพรรดิเพลิง", "จักรพรรดิมังกร"];
export const titleOf = nation => TITLES[nation] || "จักรพรรดิ";
export const DRAGON_MAX = 100;

// เลเวลจักรพรรดิ = เลเวลอัปสะสมทุกร่าง + 1 (ร่างตายแล้วเลเวลร่างเริ่มใหม่ แต่ความก้าวหน้าของจักรพรรดิอยู่ครบ)
export const empLv = h => (h.lvls || 0) + 1;

// เตรียมข้อมูล และแปลงความก้าวหน้าจากระบบเดิม (ความชำนาญ ตำรา) เป็นแต้มสกิลคืนให้
export function skSync(bag) {
  const h = H(bag);
  if (h.sv !== 2) {
    let back = h.books || 0;
    if (h.as) for (const i in h.as) back += Math.max(0, (h.as[i] || 0) - 1) * 2;
    h.spb = (h.spb || 0) + back; h.books = 0; h.sv = 2;
    h.sl = [1, 0, 0, 0, 1];                                  // ช่องแรกกับสกิลอาชีพได้ระดับ 1 ฟรี
    if (h.rs && Array.isArray(h.rs[3]) && h.rs[3].length) {   // รูนของสกิลอาชีพเดิมอยู่ช่อง 3 ย้ายไปช่องใหม่ (4)
      if (!(Array.isArray(h.rs[4]) && h.rs[4].length)) h.rs[4] = h.rs[3];
      else { if (!h.runes) h.runes = {}; for (const id of h.rs[3]) h.runes[id] = (h.runes[id] || 0) + 1; }
      h.rs[3] = [];
    }
  }
  if (!Array.isArray(h.sl) || h.sl.length !== 5) h.sl = [1, 0, 0, 0, 1];
  for (let i = 0; i < 5; i++) h.sl[i] = Math.max(0, Math.min(SK_MAX, Math.floor(Number(h.sl[i]) || 0)));
  if (h.sl[0] < 1) h.sl[0] = 1; if (h.sl[CLS] < 1) h.sl[CLS] = 1;
  if (!(h.dl >= 1)) h.dl = 1; h.dl = Math.min(DRAGON_MAX, Math.floor(h.dl));
  return h;
}
export const skLv = (bag, i) => { const h = bag.h; return h && h.sv === 2 && h.sl ? h.sl[i] || 0 : i === 0 || i === CLS ? 1 : 0; };
export const skTotal = h => 1 + (h.lvls || 0) + rankOf(h) * 2 + (h.spb || 0);
export const skSpent = h => h.sl.reduce((a, b) => a + b, 0) - 2;
export const skPts = bag => { const h = skSync(bag); return skTotal(h) - skSpent(h); };
// อัปสกิลช่อง i ได้ไหม: คืนข้อความเหตุผลถ้าไม่ได้
export function skWhy(bag, i) {
  const h = skSync(bag), L = h.sl[i];
  if (L >= SK_MAX) return "ระดับสูงสุดแล้ว";
  if (empLv(h) < SK_REQ[i]) return `ปลดที่เลเวลจักรพรรดิ ${SK_REQ[i]}`;
  if (skPts(bag) < 1) return "แต้มสกิลไม่พอ";
  return "";
}
export function skUp(bag, i) { if (!SLOTS5.includes(i) || skWhy(bag, i)) return false; skSync(bag).sl[i]++; return true; }
export function skReset(bag) { const h = skSync(bag); if (bag.gold < 100) return false; bag.gold -= 100; h.sl = [1, 0, 0, 0, 1]; return true; }

// ผลของระดับ: แรงขึ้น 5% ต่อระดับ · ระดับ 3 มานาลด 20% · ระดับ 6 แรงขึ้นอีก 10% · ระดับ 10 พักสั้นลงอีก 20%
export const skPow = L => (0.8 + 0.05 * (Math.max(1, L) - 1)) * (L >= 6 ? 1.1 : 1);
export const skCdK = L => (1 - 0.03 * (Math.max(1, L) - 1)) * (L >= 10 ? 0.8 : 1);
export const skMp = (def, L) => Math.round((def.mp || 0) * (L >= 3 ? 0.8 : 1));
export const MILESTONES = { 3: "มานาที่ใช้ลดลง 20%", 6: "แรงขึ้นอีก 10%", 10: "พักสกิลสั้นลงอีก 20%" };

// คำอธิบายสกิลแต่ละช่องตามสายและร่าง
export function skDef(nation, i, form) {
  if (i === CLS) return null;
  const P = PATHS[nation]; if (!P) return null;
  return form && P.form ? P.form.skills[i] : P.skills[i];
}
export const clsDef = cls => (CLASSES[cls] || CLASSES.sword).skill;
export const CLS_MP = 15;
export const formReq = nation => (PATHS[nation] && PATHS[nation].form ? PATHS[nation].form.lvl : 0);
export const formOpen = (bag, nation) => !!(PATHS[nation] && PATHS[nation].form) && empLv(H(bag)) >= formReq(nation);

// มานา: ปัญญายิ่งสูงยิ่งมาก และฟื้นเร็ว
export const manaMax = (bag, lvl) => { const h = H(bag); return Math.round(100 + 8 * eff(h.st.int || 0) + 2 * Math.max(0, (lvl || 1) - 1) + gearBonus(bag).mp); };
export const manaRegen = bag => { const h = H(bag); return (3 + 0.25 * eff(h.st.int || 0)) * (1 + gearBonus(bag).mpr / 100); };

// ขีดจำกัดลูกน้องถาวรตามระดับสกิลช่องแรกของสาย
export const SUMS = { undead: 0, shadow: 1, roach: 3, golem: 4 };
export function sumCap(bag, sum) {
  const L = skLv(bag, 0);
  return sum === "shadow" ? 3 + 2 * L : sum === "undead" ? 2 + L : sum === "golem" ? 1 + Math.floor(L / 2) : sum === "roach" ? 2 + L : 0;
}

// ร่างมังกร: อัปด้วยทองทีละขั้น ถึงขั้น 100
export const dragonLv = bag => skSync(bag).dl;
export const dragonCost = L => 10 + 6 * L;
export const dragonMul = L => 1.25 + 0.005 * (L - 1);
export const crushR = L => (L >= DRAGON_MAX ? 9 : L >= 50 ? 2 + (L - 50) * 0.08 : 0);   // รัศมีทำลายภูเขา (0 = ยังทำไม่ได้)
export function dragonUp(bag) { const h = skSync(bag), c = dragonCost(h.dl); if (h.dl >= DRAGON_MAX || bag.gold < c) return false; bag.gold -= c; h.dl++; return true; }
