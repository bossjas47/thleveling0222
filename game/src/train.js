// ทักษะฝึกฝน (รอบ 2): ใช้จริงบ่อย ๆ แล้วเก่งขึ้นเอง Lv1–3 · ช้าโดยตั้งใจ (ความเร็วกลาง: Lv3 ราว 3 สัปดาห์ถ้าเล่นวันละชั่วโมง)
// เก็บใน bag.h.trn อยู่กับจักรพรรดิ ไม่หายเมื่อร่างตาย · ไม่แตะ DOM ใช้ได้ทั้งในเกมและในชุดทดสอบ
//   h.trn = { v, s: { [id]: { p: แต้มสะสม, ok: ผ่านบททดสอบแล้ว, d: วันของโควตา, q: แต้มดิบที่ได้วันนี้ } }, u: { st: ฆ่ามอนที่ยังไม่เห็นเรา, md: มานาหมดระหว่างสู้,
//     pr: ปัดสำเร็จ, bk: ตีจากด้านหลัง, sw: ช่องที่ว่าย, dg: หลบวงเตือนของบอส, sx: วินาทีที่ติดสถานะ } } · ตัวนับรอบ 5A หยุดนับเมื่อปลดแล้ว (เซฟไม่โตเรื่อย ๆ)
import { H } from "./hunter.js";
import { tierMp } from "./skills.js";
import { CFG, MONSTERS } from "./config.js";
import { T as TL } from "./world.js";
import * as BL from "./blade.js";

export const TR_Q = 150, TR_OVER = 0.15, TR_L2 = 600, TR_L3 = TR_L2 + 3000, TR_RESET_H = 6;   // โควตาต่อวันต่อทักษะ · เกินโควตาได้ 15% · แต้มสะสมถึง Lv2 / Lv3 · ตัดรอบวัน 06:00 น.
// ข้อความตามแผน (แถว TR): ชื่อ กลุ่ม แบบ ปลด ฝึกจาก ผล Lv1–3 บททดสอบ · icon = รูปปุ่ม
export const TRAIN = {
  dash: { name: "แดช", grp: "เคลื่อนที่", kind: "กดใช้", icon: "dash", open: "มีตั้งแต่เริ่ม Lv1 คือแดชตอนนี้",
    from: "แดชตอนมีศัตรูเห็นเรา +1 · แดชหลบท่าที่กำลังง้างหรือวงเตือน +4 · แดชนอกการต่อสู้ไม่นับ",
    lv: ["ระยะและพักเท่าตอนนี้ (พัก 1.1 วินาที มานา 12)", "ระยะ +25% พัก −15% มานา −25%", "ระยะ +50% แดชได้ 2 ครั้งติด ช่วงหลบทุกอย่างนานขึ้น 0.1 วินาที"],
    trial: "หลบลูกธนู 40 ลูกใน 45 วินาที โดนได้ไม่เกิน 3" },
  run: { name: "วิ่ง", grp: "เคลื่อนที่", kind: "ติดตัว", icon: "wing", open: "มีตั้งแต่เริ่ม",
    from: "วิ่งตอนมีศัตรูไล่ +1 ต่อวินาที · วิ่งทางไกลนอกเมือง +0.2 ต่อวินาที",
    lv: ["เร็ว 1.55 เท่า กินมานา 6 ต่อวินาที", "กินมานาน้อยลง 40%", "นอกการต่อสู้ไม่กินมานา เร็วขึ้นอีก 8% วิ่งชนมอนตัวเล็กกระเด็น"],
    trial: "วิ่งหนีฝูงหมาป่าจากกลางป่าถึงประตูปลายลานโดยไม่โดนกัด" },
  stl: { name: "ล่องหน", grp: "เอาตัวรอด", kind: "กดใช้", icon: "eye", open: "ฆ่ามอนสเตอร์ที่ยังไม่เห็นเรา 30 ตัว",
    from: "อยู่ใกล้ศัตรูโดยไม่ถูกเห็น +1 ต่อวินาที · ฆ่าตอนล่องหน +5",
    lv: ["หายตัว 4 วินาที เดินช้าลง 30% ตีแล้วหลุด ตีแรกแรงขึ้น 50% (ขั้นเล็ก พัก 20 วินาที)", "7 วินาที เดินเร็วเกือบปกติ ศัตรูที่ไล่อยู่ลืมเรา", "10 วินาที ฆ่าแล้วยังหายตัวต่อได้ 1 ครั้ง ตีจากหลังแรง 2 เท่า"],
    trial: "แอบผ่านค่ายก็อบลินไปแตะธงกลางค่ายโดยไม่ถูกเห็น" },
  hand: { name: "หัตถ์บัญชา", grp: "ต่อสู้", kind: "กดใช้", icon: "fist", open: "ปิดเกต 5 ครั้ง",
    from: "ขัดท่าที่กำลังง้าง +4 · โยนศัตรูชนตัวอื่น +3 · ดึงซากศพหรือผลักศัตรู +1",
    lv: ["มือไร้ร่างผลักศัตรู 1 ตัวกระเด็น 3 ช่อง ไม่มีเป้าก็ดึงซากศพรอบตัว 8 ช่อง (ขั้นเล็ก พัก 8 วินาที)", "ยกศัตรูลอย 1.5 วินาทีแล้วโยนไปทางที่หัน ชนตัวอื่นเสียเลือดทั้งคู่", "ทุก 30 วินาที กวาดศัตรูทั้งวงรัศมี 3 ช่องมาทุ่มรวมกัน ขัดท่าใหญ่ของบอสได้"],
    trial: "ขัดท่าใหญ่ของหุ่นบอสเกต 5 ครั้งในการสู้ครั้งเดียว" },
  med: { name: "สมาธิ", grp: "เอาตัวรอด", kind: "กดใช้", icon: "soul", open: "มานาหมดระหว่างสู้ 20 ครั้ง",
    from: "นั่งสมาธิตอนมีศัตรูในระยะ 10 ช่อง +1 ต่อวินาที",
    lv: ["นั่งนิ่ง ฟื้นมานา 2 เท่าจนกว่าจะขยับ ใช้ได้แม้กำลังสู้", "3 เท่า และสกิลถัดไปแรงขึ้น 10%", "ได้โล่มานา: ดาเมจ 20% หักจากมานาแทนเลือด"],
    trial: "นั่งสมาธิกลางวงศัตรู 30 วินาทีโดยไม่หลุด" },
  // รอบ 5A: ทักษะติดตัว 6 อย่าง (ไม่มีปุ่ม ทำงานเอง) · ต่อท้ายเพื่อไม่ให้เลขลานทดสอบของทักษะเดิมเลื่อน
  swim: { name: "ว่ายน้ำ", grp: "เคลื่อนที่", kind: "ติดตัว", icon: "waves", open: "ว่ายน้ำสะสม 200 ช่อง",
    from: "ว่าย 5 ช่อง +1 · ตีโดนตอนอยู่ในน้ำ +2",
    lv: ["ว่ายเร็ว 70% ของเดิน (เดิม 55%) ตีปกติในน้ำได้แรงครึ่งเดียว", "ว่ายเร็ว 85% แดชในน้ำได้", "ว่ายเร็วเท่าเดิน ตีและร่ายในน้ำได้เต็มแรง"],
    trial: "ว่ายข้ามทะเลสาบใหญ่ไปวงเขียวฝั่งเหนือภายในเวลาที่กำหนด (ระวังน้ำวน)" },
  ride: { name: "ขี่พาหนะ", grp: "เคลื่อนที่", kind: "ติดตัว", icon: "mount", open: "มีพาหนะ",
    from: "ขี่ทางไกลนอกเมือง +0.2 ต่อวินาที · ฆ่ามอนตอนขี่ (หรือเพิ่งลงจากหลังไม่ถึง 1 วินาที) +3",
    lv: ["ขี่ได้ตามปกติ (เร็วตามพาหนะ โดนตีแล้วตกจากหลัง)", "พาหนะเร็วขึ้น 15% โดนตีไม่ตกพาหนะ", "แดชตอนขี่เป็นพุ่งชน ศัตรูกระเด็นและมึน 1 วินาที (บอสไม่สะเทือน)"],
    trial: "แข่งขี่ 3 รอบสนามรอบเนินหินในลานฝึก ชนะเงาของตัวเอง" },
  parry: { name: "ปัดป้อง", grp: "ต่อสู้", kind: "ติดตัว", icon: "shield", open: "ถืออาวุธประชิดแล้วปัดสำเร็จ 20 ครั้ง",
    from: "ปัดสำเร็จ +2 · ปัดจังหวะพอดี (กดโจมตีภายใน 0.2 วินาทีก่อนโดนตี) +5",
    lv: ["ปัดได้ตามโอกาสของอาวุธและความชำนาญเหมือนเดิม", "โอกาส +50% และกดโจมตีตอนศัตรูง้างจบพอดีปัดได้แน่นอน", "ปัดพอดีสะท้อนดาเมจ 50% ศัตรูมึน 1 วินาที (บอสไม่มึน)"],
    trial: "ประลองกับอัศวินมรณะในลานฝึก ปัดพอดี 10 ครั้งก่อนเลือดเหลือ 30%" },
  back: { name: "ลอบแทง", grp: "ต่อสู้", kind: "ติดตัว", icon: "dart", open: "ตีศัตรูจากด้านหลัง 100 ครั้ง",
    from: "ตีโดนจากด้านหลังหรือตอนศัตรูยังไม่รู้ตัว +1 · ฆ่าจากด้านหลัง +3",
    lv: ["ตีจากด้านหลัง +10%", "+20% และเลือดไหล 3 วินาที (รวม 30% ของดาเมจครั้งนั้น)", "+30% และคริติคอลแน่นอนจากด้านหลังทุก 3 วินาที"],
    trial: "ล้มจ่าฝูงออร์กโดยตีจากด้านหลังเท่านั้น (ตีด้านหน้าไม่เข้า)" },
  sense: { name: "สัมผัสอันตราย", grp: "เอาตัวรอด", kind: "ติดตัว", icon: "burst", open: "หลบวงเตือนของบอสหรือจ่าฝูง 50 ครั้ง",
    from: "หลบวงเตือนหรือท่าง้างได้โดยไม่โดน +2",
    lv: ["ลูกศรรอบตัวชี้ศัตรูที่ง้างหรือร่ายวงใส่เราจากนอกจอ", "เห็นวงเตือนเร็วขึ้น 0.15 วินาที", "ลูกศรบอกศัตรูทุกตัวที่ไล่เราจากนอกจอ และเห็นจังหวะท่าพิเศษของบอสและจ่าฝูง"],
    trial: "รอดจากฝนอุกกาบาตในลานฝึก 60 วินาที (โดนครบ 3 ลูกไม่ผ่าน)" },
  tough: { name: "ร่างกายทรหด", grp: "เอาตัวรอด", kind: "ติดตัว", icon: "heart", open: "ติดพิษหรือหนาวเหน็บรวม 300 วินาที",
    from: "ทุกวินาทีที่ติดสถานะระหว่างสู้ +1 · รอดจากการโดนตีหนัก (10% ของชีวิตขึ้นไป) +1",
    lv: ["สถานะผิดปกติ (พิษ หนาวเหน็บ) สั้นลง 15%", "สั้นลง 30% ดาเมจพิษและไฟลด 30%", "สั้นลง 45% และล้างสถานะเองทุก 30 วินาที"],
    trial: "ยืนในหนองพิษให้ครบ 40 วินาทีโดยไม่ตาย (เลือดต่ำกว่า 15% ไม่ผ่าน)" },
};
export const TR_IDS = Object.keys(TRAIN), TR_ACT = ["stl", "hand", "med"];        // ช่องปุ่ม "t0" "t1" "t2" = ทักษะแบบกดใช้ 3 ท่า (แดชมีปุ่มของตัวเอง)
// ผลตามระดับ (ช่อง 0 = ยังไม่ปลด)
export const DASH_LV = [null, { d: 1, cd: 1, mp: 1 }, { d: 1.25, cd: 0.85, mp: 0.75 }, { d: 1.5, cd: 0.85, mp: 0.75, two: 1, ev: 0.1 }];
export const RUN_LV = [null, { mp: 1, sp: 1 }, { mp: 0.6, sp: 1 }, { mp: 0.6, sp: 1.08, free: 1, ram: 1 }];
export const STL_LV = [null, { t: 4, slow: 0.7, k: 1.5 }, { t: 7, slow: 0.95, k: 1.5, lose: 1 }, { t: 10, slow: 0.95, k: 1.5, lose: 1, re: 1, back: 2 }];
export const HAND_LV = [null, { push: 3, pull: 8 }, { lift: 1.5 }, { sweep: 3 }];
export const MED_LV = [null, { k: 2 }, { k: 3, next: 1.1 }, { k: 3, next: 1.1, sh: 0.2 }];
export const STL_CD = 20, HAND_CD = 8, HAND_BIG_CD = 30, MED_CD = 1.5;
export const UNLOCK = { stl: ["st", 30], med: ["md", 20], swim: ["sw", 200], parry: ["pr", 20], back: ["bk", 100], sense: ["dg", 50], tough: ["sx", 300] }, HAND_FLOOR = 30, HAND_GATES = 5;
// มานาของท่ากดใช้: ล่องหนและหัตถ์บัญชาขั้นเล็ก (กวาดทั้งวงขั้นกลาง) · สมาธิไม่ใช้มานา
export const trMp = (id, lvl, big) => (id === "med" ? 0 : tierMp(big ? "M" : "S", lvl));

// วันของโควตา: ใช้วันที่จริงตามนาฬิกาเครื่องแบบเวลาท้องถิ่น (ไม่ใช่วันในเกม) ตัดรอบ 06:00 น. ตามแผน · เล่นตอนตีสองยังนับเป็นโควตาของเมื่อวาน
export const trDay = now => { const d = new Date(now - TR_RESET_H * 3600e3); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const num = v => (Number.isFinite(+v) && +v > 0 ? +v : 0);
// เตรียมข้อมูล: เซฟเก่าไม่มี h.trn ก็สร้างให้ (h.tr เป็นของแผนภูมิวิญญาณ ห้ามใช้ซ้ำ) · ค่าเสียซ่อมเป็น 0 · ตรวจเต็มครั้งเดียวแล้วจำด้วย v
export function trOf(bag) {
  const h = H(bag); let T = h.trn;
  if (T && T.v === TR_IDS.length && T.s && T.u) return T;      // v = จำนวนทักษะที่ตรวจแล้ว (เพิ่มทักษะรอบหน้า ตรวจใหม่เอง)
  if (!T || typeof T !== "object" || Array.isArray(T)) T = h.trn = {};
  if (!T.s || typeof T.s !== "object" || Array.isArray(T.s)) T.s = {};
  if (!T.u || typeof T.u !== "object" || Array.isArray(T.u)) T.u = {};
  for (const id of TR_IDS) { const s = T.s[id] && typeof T.s[id] === "object" ? T.s[id] : (T.s[id] = {}); s.p = Math.min(TR_L3, num(s.p)); s.ok = s.ok ? 1 : 0; s.d = Math.floor(num(s.d)); s.q = num(s.q); }
  for (const id in UNLOCK) { const k = UNLOCK[id][0]; T.u[k] = Math.floor(num(T.u[k])); }
  T.v = TR_IDS.length; return T;
}
// ปลดแล้วหรือยัง: แดชกับวิ่งมีตั้งแต่เริ่ม · ล่องหน/สมาธิตามตัวนับ · หัตถ์บัญชาได้ทุกคนหลังผ่านหอคอยชั้น 30 (h.tower = ชั้นถัดไปที่จะลง)
export function trOpen(bag, id) {
  if (!TRAIN[id]) return false; const u = UNLOCK[id];
  if (u) return trOf(bag).u[u[0]] >= u[1];
  if (id === "hand") return Math.floor(H(bag).tower || 1) - 1 >= HAND_FLOOR || (H(bag).gates || 0) >= HAND_GATES;      // หอคอยถูกยกเลิก: คนที่เคยผ่านชั้น 30 ยังนับ
  if (id === "ride") return !!H(bag).mount;                    // ขี่พาหนะ: ปลดเมื่อมีพาหนะ (h.mount)
  return true;
}
export const trLv = (bag, id) => { if (!trOpen(bag, id)) return 0; const s = trOf(bag).s[id]; return s.p >= TR_L3 && s.ok ? 3 : s.p >= TR_L2 ? 2 : 1; };
export const trCanTrial = (bag, id) => trLv(bag, id) === 2 && !trOf(bag).s[id].ok;          // บททดสอบมีเฉพาะก่อนขึ้น Lv3 สอบได้ตั้งแต่ Lv2
export const trReady = (bag, id) => trCanTrial(bag, id) && trOf(bag).s[id].p >= TR_L3;      // แต้มครบแล้ว รอผ่านบททดสอบ
export const trToday = (bag, id, now) => { const s = trOf(bag).s[id]; return s && s.d === trDay(now) ? s.q : 0; };
// ได้แต้มฝึก: 150 แต้มแรกของวันได้เต็ม เกินแล้วได้ 15% · ทักษะที่ยังไม่ปลดหรือ Lv3 แล้วไม่นับ
// คืน { up: ระดับใหม่ } · { ready: 1 } แต้มครบรอบททดสอบ · null
export function gain(bag, id, pts, now) {
  if (!(pts > 0) || !Number.isFinite(pts)) return null; const L0 = trLv(bag, id); if (!L0 || L0 >= 3) return null;
  const s = trOf(bag).s[id], k = trDay(now); if (s.d !== k) { s.d = k; s.q = 0; }
  const full = Math.min(pts, Math.max(0, TR_Q - s.q)), p0 = s.p; s.q += pts; s.p = Math.min(TR_L3, s.p + full + (pts - full) * TR_OVER);
  const L1 = trLv(bag, id); if (L1 > L0) return { up: L1 };
  return p0 < TR_L3 && s.p >= TR_L3 && !s.ok ? { ready: 1 } : null;
}
// ผ่านบททดสอบ: ตั้งธง แล้วเกณฑ์ Lv3 (แต้มครบ 3,600) ก็ใช้ได้ · คืนระดับหลังผ่าน
export function trPass(bag, id) { if (!trCanTrial(bag, id)) return 0; trOf(bag).s[id].ok = 1; return trLv(bag, id); }
// นับความคืบหน้าการปลด (st = ฆ่ามอนที่ยังไม่เห็นเรา · md = มานาหมดระหว่างสู้) · คืน id ของทักษะที่เพิ่งปลด
export function trCount(bag, key, n = 1) {
  const id = Object.keys(UNLOCK).find(i => UNLOCK[i][0] === key); if (!id) return null;
  const was = trOpen(bag, id); trOf(bag).u[key] += n; return !was && trOpen(bag, id) ? id : null;
}
export function trLockText(bag, id) {
  const T = TRAIN[id]; if (!T) return ""; const u = UNLOCK[id];
  if (u) return `ปลดเมื่อ${T.open} (ตอนนี้ ${Math.min(u[1], trOf(bag).u[u[0]])}/${u[1]})`;
  if (id === "hand") return `ปลดเมื่อ${T.open} (ตอนนี้ปิดแล้ว ${H(bag).gates || 0} ครั้ง)`;
  if (id === "ride") return `ปลดเมื่อ${T.open} (ยังไม่มี · หาได้ที่เมนูตัวละคร > ตื่นพลังและพาหนะ)`;
  return "";
}
// ความคืบหน้าในระดับนี้ 0..1 และเป้าแต้มถัดไป
export function trProg(bag, id) {
  const L = trLv(bag, id), p = trOf(bag).s[id].p; if (L >= 3) return { k: 1, goal: TR_L3, p };
  const lo = L >= 2 ? TR_L2 : 0, goal = L >= 2 ? TR_L3 : TR_L2; return { k: Math.max(0, Math.min(1, (p - lo) / (goal - lo))), goal, p };
}

/* ---------- รอบ 5A: ทักษะติดตัว 6 อย่าง · ตรรกะทั้งหมดอยู่ที่นี่ action.js เรียกผ่านตะขอบรรทัดเดียว ----------
   K = ชุดเครื่องมือจาก action.js (TK): gain open say hit power maxHp def moveBy foes heavy big addAlly poison end arena mob goal sr wild spd + ค่าคงที่ถ้ำ
   สถานะระหว่างเล่นอยู่ใน a.r5 (ไม่เซฟ) · ระดับ 0 = ยังไม่ปลด ต้องทำงานเหมือนเดิมทุกอย่าง (ไม่สุ่มเพิ่ม) */
export const SWIM_LV = [{ sp: 0.55, atk: 0 }, { sp: 0.7, atk: 0.5 }, { sp: 0.85, atk: 0.5, dash: 1 }, { sp: 1, atk: 1, dash: 1, all: 1 }];   // sp = ความเร็วว่ายเทียบเดิน · atk = แรงตีปกติในน้ำ
export const RIDE_LV = [null, { sp: 1 }, { sp: 1.15, keep: 1 }, { sp: 1.15, keep: 1, ram: 1 }];
export const PARRY_LV = [null, {}, { more: 0.5, sure: 1 }, { more: 0.5, sure: 1, refl: 0.5, stun: 1 }];
export const BACK_LV = [null, { k: 1.1 }, { k: 1.2, bleed: 0.3 }, { k: 1.3, bleed: 0.3, crit: 3 }];
export const SENSE_LV = [null, { warn: 1 }, { warn: 1, early: 0.15 }, { warn: 1, early: 0.15, all: 1 }];
export const TOUGH_LV = [null, { cut: 0.15 }, { cut: 0.3, dot: 0.7 }, { cut: 0.45, dot: 0.7, clean: 30 }];
export const PF_WIN = 0.2, PF_GAP = 0.35;          // ปัดพอดี: กดโจมตีภายใน 0.2 วิก่อนโดน · กดครั้งก่อนต้องห่างเกิน 0.35 วิ (รัวปุ่มไม่นับ)
const R5 = a => a.r5 || (a.r5 = { pt: -9, pp: -9, pu: -9, atk: false, g: {}, sw: 0, sxA: 0, dn: 0, dsh: false });
const acc = (a, K, id, n) => { const g = R5(a).g, v = (g[id] || 0) + n; if (v < 1) { g[id] = v; return; } const w = Math.floor(v); g[id] = v - w; K.gain(a, id, w); };   // แต้มทีละเศษ: รวมให้ครบ 1 ก่อนบันทึก (เซฟไม่รก)
const cnt = (a, K, id, n) => { const u = UNLOCK[id]; if (u && !trOpen(a.bag, id)) K.open(a, trCount(a.bag, u[0], n)); };    // ตัวนับปลด: ปลดแล้วหยุดนับ
const meleeP = cls => BL.parryOK(cls);                                     // อาวุธที่ปัดได้ (ประชิดทุกแบบ)
const timed = (a, R) => a.now - R.pt <= PF_WIN && R.pt - R.pp >= PF_GAP && R.pt > R.pu;
const BIGK = k => !!(MONSTERS[k] && MONSTERS[k].hp >= 1000);              // ชนิดบอส (เลือดฐานหลักพัน)
const fire = z => z.fx === "flame" || !!(z.m && (z.m.kind === "magmatitan" || (z.m.kind === "redwyrm" && z.fx !== "roar")));   // วงไฟของยักษ์ลาวา/มังกรเพลิง

// ว่ายน้ำ: ความเร็ว · แดชในน้ำ · ปุ่มที่ใช้ได้ในน้ำ (Lv0 = เหมือนเดิม ตีไม่ได้)
export const swimSp = bag => SWIM_LV[trLv(bag, "swim")].sp;
export const swimDash = bag => !!SWIM_LV[trLv(bag, "swim")].dash;
export function swimIn(bag, input) { const S = SWIM_LV[trLv(bag, "swim")]; return S.all ? input : { ...input, attack: !!S.atk && !!input.attack, skill: false, path: -1, alt: false, wsk: 0, charge: false, art: false, trk: -1 }; }
export const trWet = a => !!(a.trial && a.trial.id === "swim");          // ลานทดสอบว่ายน้ำ: ในถ้ำลงน้ำได้
// ขี่พาหนะ: Lv2 เร็วขึ้น 15% · โดนตีไม่ตก
export const rideSp = bag => { const S = RIDE_LV[trLv(bag, "ride")]; return S ? S.sp : 1; };
export const rideKeep = bag => { const S = RIDE_LV[trLv(bag, "ride")]; return !!(S && S.keep); };
export const trRiding = a => !!(a.trial && a.trial.id === "ride" && !a.trial.done && H(a.bag).mount);   // ลานทดสอบขี่: อยู่บนหลังตลอด

// ทุกเฟรม (หลังเดินและกดปุ่ม): จำจังหวะกดโจมตี · ระยะว่าย · ขี่ทางไกล · พุ่งชน · ท่าง้างในระยะ · สถานะผิดปกติ
export function tick5(a, p, dt, input, K) {
  const R = R5(a), B = a.bag, now = a.now;
  if (R.hid !== p.id) { R.hid = p.id; R.hp = p.hp; R.lx = p.x; R.ly = p.y; }
  const at = !!input.attack; if (at && !R.atk) { R.pp = R.pt; R.pt = now; } R.atk = at;          // ขอบขาขึ้นของปุ่มโจมตี
  const mv = Math.hypot(p.x - R.lx, p.y - R.ly); R.lx = p.x; R.ly = p.y;
  if (a.swim && mv < 2) { R.sw += mv; if (R.sw >= 1) { const n = Math.floor(R.sw); R.sw -= n; cnt(a, K, "swim", n); acc(a, K, "swim", n / 5); } }   // ว่าย 5 ช่อง +1 (วาร์ปไกลไม่นับ)
  if (a.mounted) { R.rdT = now; if (a.moving && K.wild(a, p)) acc(a, K, "ride", 0.2 * dt); }
  const dn = a.dashT > 0; if (dn && !R.dsh) R.dn++; R.dsh = dn;
  if (dn && a.mounted && trLv(B, "ride") >= 3) ram(a, p, R, K);
  if (trLv(B, "sense")) for (const m of a.monsters) { if (m.wind > 0) { if (!m.r5in && !m.pvp && Math.hypot(m.x - p.x, m.y - p.y) < 1.5) m.r5in = 1; } else if (m.r5in) m.r5in = 0; }
  tough(a, p, dt, R, K);
  R.hp = p.hp;
}
function ram(a, p, R, K) {                                // ขี่พาหนะ Lv3: แดชตอนขี่ชนศัตรูกระเด็นและมึน 1 วิ (บอสไม่สะเทือน) · ไม่มีดาเมจ
  for (const m of a.monsters) {
    if (!(m.hp > 0) || m.r5ram === R.dn || m.pvp || m.pyl || m.still || Math.hypot(m.x - p.x, m.y - p.y) > 1.3) continue;
    m.r5ram = R.dn; if (K.heavy(m)) continue;
    const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; for (let k = 0; k < 5; k++) K.moveBy(a, m, dx / d * 0.5, dy / d * 0.5);
    m.cc = Math.max(m.cc || 0, 1); m.wind = 0; a.events.push({ type: "hit", x: m.x, y: m.y - 0.4, ang: Math.atan2(dy, dx) });
    if (!(R.ramS > a.now)) { R.ramS = a.now + 0.6; K.say(a, m.x, m.y - 2, "พุ่งชน!", "#ffd24a"); }
  }
}
function tough(a, p, dt, R, K) {                           // ร่างกายทรหด: นับวินาทีติดสถานะ · สถานะสั้นลง · พิษเบาลง · ล้างสถานะเอง
  const st = !!(a.psn && a.psn.t > 0) || a.chill > 0, S = TOUGH_LV[trLv(a.bag, "tough")];
  if (st) {
    R.sxA += dt; if (R.sxA >= 1) { const n = Math.floor(R.sxA); R.sxA -= n; cnt(a, K, "tough", n); }
    if (K.foes(a, p, 10) || a.calm < 4) acc(a, K, "tough", dt);
    if (S) {
      const x = dt * S.cut / (1 - S.cut); if (a.psn) a.psn.t -= x; if (a.chill > 0) a.chill -= x;       // เวลาเดินเร็วขึ้น = สั้นลงตามสัดส่วน
      if (S.dot && a.psn && !a.psn.r5) { a.psn.r5 = 1; a.psn.d *= S.dot; }                            // พิษก้อนใหม่: ดาเมจ −30%
      if (S.clean && (R.stT = (R.stT || 0) + dt) >= 1 && !(a.now - R.clT < S.clean)) { R.clT = a.now; R.stT = 0; a.psn = null; a.chill = 0; K.say(a, p.x, p.y - 2, "ล้างสถานะ!", "#9aff9a"); a.events.push({ type: "heal", x: p.x, y: p.y }); }   // ติดต่อเนื่อง 1 วิ
    }
  } else R.stT = 0;
  if (R.hp > p.hp && p.hp > 0 && !(R.thT > a.now) && R.hp - p.hp >= K.maxHp(a, p) * 0.1) { R.thT = a.now + 1; K.gain(a, "tough", 1); }   // รอดจากการโดนตีหนัก
}
function dodge(a, K) { const R = R5(a); if (R.dgT > a.now) return; R.dgT = a.now + 0.3; K.gain(a, "sense", 2); }
// วงเตือน (ทุกเฟรมก่อนระเบิด): Lv2 เห็นเร็วขึ้น · จำว่าเราเคยอยู่ในวง · ตอนระเบิด: หลบพ้น +2 (วงของบอส/จ่าฝูงนับปลด) · ไฟลด 30% · อุกกาบาตลานทดสอบ
export function hzTick(a, p, z, K) {
  if (!p) return; const arrow = z.vol !== undefined && !z.tv;
  if (!z.r5) { z.r5 = 1; if (!z.goal && !arrow && trLv(a.bag, "sense") >= 2) { z.t += SENSE_LV[2].early; z.max += SENSE_LV[2].early; } }
  if (z.goal || arrow || !(z.dmg > 0 || z.tv)) return;
  const din = Math.hypot(p.x - z.x, p.y - z.y) < z.r; if (din) z.hin = 1;
  if (z.t > 0) return;
  if (z.tv) meteor(a, p, z, din, K);
  else if (din && fire(z) && trLv(a.bag, "tough") >= 2) z.dmg *= TOUGH_LV[2].dot;      // ทรหด Lv2: ไฟลด 30% (พวกพ้องในวงเดียวกันได้ลดด้วย)
  if (z.hin && !din) { dodge(a, K); if (z.m && K.big(z.m)) cnt(a, K, "sense", 1); }
}
export function windDodge(a, p, m, K) { if (!m.r5in) return; m.r5in = 0; dodge(a, K); }      // ศัตรูง้างจบตอนเราหลุดระยะแล้ว
function meteor(a, p, z, din, K) {                         // ลานทดสอบสัมผัสอันตราย: โดน = −8% ของชีวิต (ไม่ตาย) นับครั้ง · ปิดวงเองไม่ให้เข้าขั้นตอนลูกธนู
  const T = a.trial; a.events.push({ type: "firestorm", x: z.x, y: z.y, size: z.r }); z.fx = "none";
  if (din && T && T.id === "sense" && !T.done && !(a.dashT > 0) && !(a.evadeT > a.now)) { T.hit++; p.hp = Math.max(1, p.hp - Math.round(K.maxHp(a, p) * 0.08)); a.calm = 0; a.hurt = 0.25; K.say(a, p.x, p.y - 1.6, `โดนอุกกาบาต ${T.hit}/3`, "#ff9a8a"); }
  z.r = 0;
}

// ปัดป้อง: ตะขอก่อนการปัดปกติ (Lv2+) · คืน true = ปัดได้ (ไม่โดนตี)
export function pryPre(a, m, K) {
  const p = a.hero; if (!p || a.form || m.id === undefined || !(m.hp > 0) || m.pvp || a.buff.stealth > 0 || !meleeP(p.cls) || trLv(a.bag, "parry") < 2) return false;
  const R = R5(a), dual = !!a.bag.dw;                    // ถือสองมือ: สวนกลับสองดาบ
  if (!timed(a, R)) {                                         // ไม่ได้กดพอดี: ทอยโบนัสให้รวมแล้วโอกาส ×1.5 (พักปัดตามเดิม)
    if (a.parryT > a.now) return false; const c0 = BL.parryChance(p.cls, BL.wmLv(H(a.bag), p.cls)), c = dual ? Math.max(0.18, c0) : c0;
    if (!(a.rand() < PARRY_LV[2].more * c / (1 - c))) return false;
  }
  riposte(a, p, m, K, dual); pryHit(a, m, K); return true;
}
function riposte(a, p, m, K, dual) {                         // ผลเหมือนการปัดปกติของอาวุธนั้น (สวนกลับ พักปัด ฟื้นเลือดจากผังวิญญาณ)
  K.say(a, p.x, p.y - 1.7, "ปัดป้อง!", "#e8f4ff");
  if (dual) { a.parryT = a.now + 3; const pw = K.power(a, p) * 0.8; for (let j = 0; j < 2; j++) a.seq.push({ t: 0.08 + j * 0.11, cx: null, f: () => cut(a, m, pw, 3, K, j ? -0.7 : 0.7, 1.2) }); return; }
  const wL = BL.wmLv(H(a.bag), p.cls), sr = K.sr(a, "parry"), mh = K.maxHp(a, p);
  a.parryT = a.now + BL.PARRY_CD * (1 - 0.15 * sr); a.parried = (a.parried || 0) + 1; if (sr) p.hp = Math.min(mh, p.hp + mh * 0.04 * sr);
  const pw = K.power(a, p) * BL.riposte(wL); a.seq.push({ t: 0.1, cx: null, f: () => cut(a, m, pw, 3.2, K, null, 1.4) });
}
function cut(a, m, pw, rr, K, ang, size) { const h = a.hero; if (!h || m.hp <= 0) return; const dx = m.x - h.x, dy = m.y - h.y, q = Math.hypot(dx, dy) || 1; if (q > rr) return; K.hit(a, m, pw, dx / q, dy / q); a.events.push({ type: "slash", x: m.x, y: m.y - 0.4, ang: ang === null ? Math.atan2(dy, dx) : ang, size }); }
// ปัดสำเร็จ (ทุกทาง): นับปลด · +2 หรือปัดพอดี +5 · ลานทดสอบนับ · Lv3 ปัดพอดีสะท้อน 50% และศัตรูมึน 1 วิ
export function pryHit(a, m, K) {
  const p = a.hero; if (!p || !meleeP(p.cls)) return; const R = R5(a), L = trLv(a.bag, "parry");
  cnt(a, K, "parry", 1); if (!L) return;
  if (!timed(a, R)) { K.gain(a, "parry", 2); return; }
  R.pu = R.pt; K.gain(a, "parry", 5); K.say(a, p.x, p.y - 2.4, "ปัดพอดี!", "#ffe27a");
  const T = a.trial; if (T && T.id === "parry" && !T.done) T.n++;
  if (L >= 3 && m.hp > 0) { const pr = a.proc; a.proc = true; K.hit(a, m, m.dmg * PARRY_LV[3].refl, 0, 0); a.proc = pr; if (!K.heavy(m)) { m.cc = Math.max(m.cc || 0, PARRY_LV[3].stun); m.wind = 0; } K.say(a, m.x, m.y - 2.2, "สะท้อน!", "#9fd0ff"); }
}

// ตีโดน (ในฟังก์ชัน hit ก่อนคิดตัวคูณอื่น): ว่ายน้ำ (แต้ม/แรงในน้ำ) · ลอบแทง (ด้านหลังหรือยังไม่รู้ตัว) · หัวหน้าค่ายลานทดสอบรับเฉพาะด้านหลัง
// คืน null = ไม่เปลี่ยน · { k: ตัวคูณดาเมจ, crit: บังคับคริ } · k = 0 = ตีไม่เข้าเลย (hit จบทันที ไม่ติดผลอื่นต่อ)
export function trHit(a, m, dmg, me0, crit, K) {
  const p = a.hero; if (!p || m.pvp || m.pyl || m.still) return null;
  if (!me0) return m.r5c && a.byAlly ? { k: 0, crit: false } : null;          // หัวหน้าค่าย: ลูกน้องตีไม่เข้า (เลือดไหลจากการแทงหลังยังเข้า)
  const R = R5(a), B = a.bag, now = a.now; let k = 1, cr = false;
  if (a.swim) { const S = SWIM_LV[trLv(B, "swim")]; if (S.atk) k *= S.atk; if (!(R.swH > now)) { R.swH = now + 0.5; K.gain(a, "swim", 2); } }
  const dx = p.x - m.x, back = (Math.abs(dx) > 0.15 && dx * (m.dirX || 1) < 0) || (!m.saw && !(m.alert > 0) && m.chT === undefined && !m.r5c);
  if (back) {
    m.bsH = now; cnt(a, K, "back", 1); if (!(R.bkT > now)) { R.bkT = now + 0.25; K.gain(a, "back", 1); }
    const S = BACK_LV[trLv(B, "back")];
    if (S) { k *= S.k; if (S.bleed && m.hp > 0) { m.bleedD = Math.max(m.bleed > 0 ? m.bleedD || 0 : 0, Math.max(1, Math.round(dmg * k * S.bleed / 3))); m.bleed = 3; }
      if (S.crit && !crit && !(R.bcT > now)) { R.bcT = now + S.crit; cr = true; } }
  } else if (m.r5c) { k = 0; if (!(R.r5cS > now)) { R.r5cS = now + 1.2; K.say(a, m.x, m.y - 2.6, "ต้องตีจากด้านหลัง!", "#ffb08a"); } }
  return k === 1 && !cr ? null : { k, crit: cr };
}
// ฆ่าได้ (หลังมอนตาย ไม่นับมอนลานทดสอบ): ฆ่าจากด้านหลัง +3 · ฆ่าตอนขี่ (หรือเพิ่งลงไม่ถึง 1 วิ) +3
export function trKill(a, m, K) {
  if (a.byAlly || m.pvp || m.pyl || !a.hero) return; const R = R5(a);
  if (m.bsH === a.now) K.gain(a, "back", 3);
  if (a.mounted || a.now - (R.rdT === undefined ? -9 : R.rdT) < 1) K.gain(a, "ride", 3);
}

// สัมผัสอันตราย: Lv1 ลูกศรรอบตัว (ศัตรูนอกจอที่ง้างหรือร่ายวงใส่เรา) · Lv3 ศัตรูนอกจอที่ไล่เรา + ป้ายจังหวะท่าพิเศษของบอสและจ่าฝูง
// เกมนี้ไม่มีศัตรูล่องหนและจ่าฝูงไม่มีท่าพิเศษเฉพาะ: Lv3 จึงอ่านตัวจับเวลาท่าพิเศษที่มีจริง (บอส มอนท่าพิเศษที่เป็นจ่าฝูง)
const SPEC = ["slamT", "rainT", "blinkT", "rockT", "chargeT", "boltT", "tailT", "roarT", "poolT", "novaT", "gustT", "eggT", "diveT", "chainT", "biteT", "beamT", "shotT", "skT", "cleaveT", "bigT"];
export function senseMarks(a, v) {                         // v = กรอบที่เห็นบนจอ (พิกัดโลก) { x0, y0, x1, y1 } · คืน [{ m, k: 2 ง้างใส่เรา | 1 ไล่เรา | 0 ป้าย, t }]
  const p = a.hero, L = p ? trLv(a.bag, "sense") : 0, out = []; if (!L) return out;
  const own = new Set(); for (const z of a.hazards) if (!z.goal && z.m && z.r > 0 && Math.hypot(z.x - p.x, z.y - p.y) < z.r + 1.5) own.add(z.m);
  for (const m of a.monsters) {
    if (!(m.hp > 0) || m.pyl || m.still || m.pvp) continue;
    if (!(m.x >= v.x0 && m.x <= v.x1 && m.y >= v.y0 && m.y <= v.y1)) {
      if ((m.wind > 0 && a.now - (m.hitH === undefined ? -9 : m.hitH) < 0.3) || own.has(m)) out.push({ m, k: 2 });
      else if (L >= 3 && m.chT !== undefined && a.now - m.chT < 1.5) out.push({ m, k: 1 });
    } else if (L >= 3 && (m.elite || m.inst || m.beast || m.wild || m.mech || BIGK(m.kind))) {
      let t = Infinity; for (const f of SPEC) if (typeof m[f] === "number" && m[f] < t) t = m[f]; if (t < 60) out.push({ m, k: 0, t });
    }
  }
  return out;
}
export function senseDraw(ctx, a, cam, W, Hh, dpr) {        // วาดบนผืนผ้าใบที่ main.js ส่งมา (ไม่แตะ DOM เอง) · ลูกศรวางเป็นวงรอบตัวเรา (ขอบจอมีปุ่มบังบนมือถือ)
  const p = a.hero; if (!p || !trLv(a.bag, "sense")) return;
  const s = cam.s, ms = senseMarks(a, { x0: -cam.x / s, y0: -cam.y / s, x1: (W - cam.x) / s, y1: (Hh - cam.y) / s }); if (!ms.length) return;
  const hx = cam.x + p.x * s, hy = cam.y + (p.y - 0.7) * s, R = Math.min(W, Hh) * 0.28, pulse = 0.65 + 0.35 * Math.sin(a.now * 10);
  ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.font = `800 ${11 * dpr}px system-ui,'Noto Sans Thai',sans-serif`;
  for (const q of ms) {
    const m = q.m, sx = cam.x + m.x * s, sy = cam.y + m.y * s;
    if (q.k === 0) { const tx = q.t <= 0 ? "ท่าพิเศษพร้อม!" : `ท่าพิเศษ ${q.t.toFixed(1)} วิ`, ty = sy - (MONSTERS[m.kind] && MONSTERS[m.kind].scale || 1) * 2.9 * s;
      ctx.globalAlpha = 1; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = "rgba(0,0,0,.85)"; ctx.strokeText(tx, sx, ty); ctx.fillStyle = q.t <= 0.5 ? "#ff8a6a" : "#ffd27a"; ctx.fillText(tx, sx, ty); continue; }
    const an = Math.atan2(sy - hy, sx - hx), ex = hx + Math.cos(an) * R, ey = hy + Math.sin(an) * R, r = (q.k === 2 ? 16 : 11) * dpr;
    ctx.globalAlpha = q.k === 2 ? pulse : 0.7; ctx.fillStyle = q.k === 2 ? "#ff4a3a" : "#ffb04a"; ctx.strokeStyle = "rgba(0,0,0,.8)"; ctx.lineWidth = 2 * dpr;
    ctx.beginPath(); ctx.moveTo(ex + Math.cos(an) * r, ey + Math.sin(an) * r); ctx.lineTo(ex + Math.cos(an + 2.5) * r, ey + Math.sin(an + 2.5) * r); ctx.lineTo(ex + Math.cos(an - 2.5) * r, ey + Math.sin(an - 2.5) * r); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

/* ---------- ลานทดสอบรอบ 5A (ก่อน Lv3): set = จัดลาน · tick = ทุกเฟรม · txt = แถบบนจอ ---------- */
const ARENA = K => ({ x: K.CX, y: K.IN.y - 10 });
function fin(a, T, K, ok, why) {                           // เก็บของลานเราเองก่อนส่งต่อให้ trialEnd (ลบวงเป้าหมาย ลูกธนู มอนลานทดสอบ)
  for (let i = a.hazards.length - 1; i >= 0; i--) if (a.hazards[i].r5t) a.hazards.splice(i, 1);
  if (T.g) T.g.life = 0;
  K.end(a, ok, why);
}
export const T5 = {
  swim: {                                                   // ทะเลสาบเต็มความกว้างลาน 27 ช่อง · น้ำวน 3 จุดดูดเข้าหา · เวลา = ว่าย Lv2 ตรง ๆ ×1.5
    set(a, p, T, K) {
      const c = a.cave, n = c.n, Y0 = 33, Y1 = 60;
      K.arena(a, K.CX, 64, 5.5); K.arena(a, K.CX, 29, 4.5);
      for (let y = Y0; y < Y1; y++) for (let x = K.O; x < K.O + K.S; x++) { const i = y * n + x; c.tile[i] = TL.WATER; c.elev[i] = CFG.SEA - 0.1; c.temp[i] = Math.max(c.temp[i], 0.55); }
      p.x = K.CX; p.y = Y1 + 1.5; T.goal = { x: K.CX, y: Y0 - 2.5 }; K.goal(a, T.goal, 1.5);
      for (const [dx, y] of [[-4, 41], [5, 47], [-2, 53]]) a.hazards.push({ x: K.CX + dx, y, r: 1.6, t: 1e6, max: 1e6, dmg: 0, m: K.DUMMY, col: "90,170,255", fx: "none", goal: 1, ext: 1, pull: 2.2 });
      const v = K.spd(a, p); T.lim = Math.ceil(((Y1 - Y0) / (SWIM_LV[2].sp * v) + 4 / v) * 1.5);
    },
    tick(a, p, dt, T, K) {
      if (Math.hypot(p.x - T.goal.x, p.y - T.goal.y) < 1.5) return fin(a, T, K, true);
      if (T.t >= T.lim) return fin(a, T, K, false, "หมดเวลา");
    },
    txt: (a, T) => `ว่ายไปวงเขียวฝั่งเหนือ เหลือ ${Math.max(0, Math.ceil(T.lim - T.t))} วิ · เลี่ยงน้ำวน`,
  },
  ride: {                                                   // สนามวงแหวนรอบเนินหิน · เงาวิ่งเลนกลาง (รัศมี 8) เร็วกว่าความเร็วขี่ของเรา 15% · ใครครบ 3 รอบก่อนชนะ
    set(a, p, T, K) {
      const C = T.c = { x: K.CX, y: K.IN.y - 22 }, c = a.cave, n = c.n;
      K.arena(a, C.x, C.y, 11.5);
      for (let y = Math.floor(C.y - 5); y <= C.y + 5; y++) for (let x = Math.floor(C.x - 5); x <= C.x + 5; x++) if (Math.hypot(x + 0.5 - C.x, y + 0.5 - C.y) < 4.5) { const i = y * n + x; c.tile[i] = TL.MOUNT; c.elev[i] = CFG.SEA + 0.3; }
      p.x = C.x; p.y = C.y + 8; T.pa = T.ga = Math.atan2(p.y - C.y, p.x - C.x); T.acc = T.gacc = 0;
      if (!H(a.bag).mount) return;
      a.mounted = true; T.vg = K.spd(a, p) * 1.15;
      T.g = K.addAlly(a, "troop1", "เงาของตัวเอง", p.x, p.y, 1e6, 0, 0, 0.3, "shadow"); Object.assign(T.g, { decoy: 1, troop: false });
    },
    tick(a, p, dt, T, K) {
      if (!H(a.bag).mount || !T.g) return fin(a, T, K, false, "ไม่มีพาหนะ");
      const C = T.c, an = Math.atan2(p.y - C.y, p.x - C.x); let d = an - T.pa; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; T.acc += d; T.pa = an;
      const w = T.vg / 8 * dt; T.ga += w; T.gacc += w; const g = T.g; g.life = 0.3; g.x = C.x + Math.cos(T.ga) * 8; g.y = C.y + Math.sin(T.ga) * 8; g.dirX = Math.sin(T.ga) > 0 ? -1 : 1;
      if (Math.abs(T.acc) >= 6 * Math.PI) return fin(a, T, K, true);
      if (T.gacc >= 6 * Math.PI) return fin(a, T, K, false, "เงาเข้าเส้นชัยก่อน");
    },
    txt: (a, T) => `ขี่รอบเนินหิน รอบ ${Math.min(3, Math.floor(Math.abs(T.acc || 0) / (2 * Math.PI)))}/3 · เงา ${Math.min(3, Math.floor((T.gacc || 0) / (2 * Math.PI)))}/3`,
  },
  parry: {                                                  // อัศวินฝึก: ง้างนาน 0.7 วิทุก 1.4 วิ ตีครั้งละ 5% ของชีวิต · เลือดไม่หมด (ฟื้นเอง)
    set(a, p, T, K) {
      const A = ARENA(K); K.arena(a, A.x, A.y, 7); p.x = A.x; p.y = A.y + 1;
      const B = T.boss = K.mob(a, "troop0", { x: A.x, y: A.y - 1.5 }, { alert: 99, r5k: 1 }); B.hp = B.max = B.hp * 30; B.dmg = K.maxHp(a, p) * 0.05 + K.def(a);
    },
    tick(a, p, dt, T, K) {
      const B = T.boss; if (!meleeP(p.cls)) return fin(a, T, K, false, "ต้องถืออาวุธประชิด");
      if (T.n >= 10) return fin(a, T, K, true);
      if (p.hp < K.maxHp(a, p) * 0.3) return fin(a, T, K, false, "เลือดเหลือน้อยเกินไป");
      if (B.hp < B.max * 0.3) B.hp = B.max;
      if (B.wind > 0 && !B.r5w) { B.r5w = 1; B.wind = 0.7; B.cd = Math.max(B.cd, 1.4); B.dirX = p.x < B.x ? -1 : 1; K.say(a, B.x, B.y - 2.4, "ง้าง!", "#ffb08a"); }
      else if (!(B.wind > 0)) B.r5w = 0;
    },
    txt: (a, T) => `ปัดพอดี ${T.n}/10 · กดโจมตีตอนอัศวินง้างใกล้จบ`,
  },
  back: {                                                   // หัวหน้าค่ายออร์ก: รับดาเมจเฉพาะด้านหลัง · ง้าง 0.9 วิ (หันหาเรา) ฟาดพลาดแล้วเซ 1.2 วิ ช่วงนั้นอ้อมไปแทงหลัง
    set(a, p, T, K) {
      const A = ARENA(K); K.arena(a, A.x, A.y, 8); p.x = A.x; p.y = A.y + 4;
      const B = T.boss = K.mob(a, "orc", { x: A.x, y: A.y - 3 }, { elite: true, alert: 99, r5c: 1 }); B.hp = B.max = Math.round(B.hp * 4); B.dmg = K.maxHp(a, p) * 0.06 + K.def(a);
    },
    tick(a, p, dt, T, K) {
      const B = T.boss; if (!(B.hp > 0) || !a.monsters.includes(B)) return fin(a, T, K, true);
      if (p.hp < K.maxHp(a, p) * 0.3) return fin(a, T, K, false, "เลือดเหลือน้อยเกินไป");
      if (B.wind > 0 && !B.r5w) { B.r5w = 1; B.wind = 0.9; B.cd = Math.max(B.cd, 2); B.dirX = p.x < B.x ? -1 : 1; K.say(a, B.x, B.y - 2.4, "ง้าง!", "#ffb08a"); }
      else if (B.r5w && !(B.wind > 0)) { B.r5w = 0; if (!(B.cc > 0)) { B.cc = 1.2; K.say(a, B.x, B.y - 2.4, "เซ!", "#c8d0a0"); } }
    },
    txt: (a, T) => `จ่าฝูงออร์กเหลือ ${T.boss ? Math.max(0, Math.ceil(T.boss.hp / T.boss.max * 100)) : 0}% · ตีเข้าเฉพาะด้านหลัง`,
  },
  sense: {                                                  // อุกกาบาตตกถี่ขึ้นเรื่อย ๆ (ลูกแรกของชุดเล็งดักทางที่เดิน) · 60 วิ · โดน 3 ลูกไม่ผ่าน
    set(a, p, T, K) { const A = ARENA(K); K.arena(a, A.x, A.y, 9); p.x = A.x; p.y = A.y; T.sp = 1.5; },
    tick(a, p, dt, T, K) {
      if (T.hit >= 3) return fin(a, T, K, false, "โดนอุกกาบาต 3 ลูก");
      if (T.t >= 60) return fin(a, T, K, true);
      if ((T.sp -= dt) > 0) return;
      T.sp = Math.max(0.6, 1.4 - T.t * 0.013); const n = 1 + (T.t > 25 ? 1 : 0) + (T.t > 45 ? 1 : 0);
      for (let k = 0; k < n; k++) { const an = a.rand() * 6.283, r = k ? 1.5 + a.rand() * 3.5 : 0, bx = k ? p.x : p.x + (a.hvx || 0) * 0.5, by = k ? p.y : p.y + (a.hvy || 0) * 0.5;
        a.hazards.push({ x: bx + Math.cos(an) * r, y: by + Math.sin(an) * r, r: 1.3, t: 1, max: 1, dmg: 0, m: K.DUMMY, fx: "none", vol: -1, tv: 1 }); }
    },
    txt: (a, T) => `หลบอุกกาบาต ${Math.floor(T.t)}/60 วิ · โดน ${T.hit}/3`,
  },
  tough: {                                                  // หนองพิษรัศมี 3.2: อยู่ในวงติดพิษตลอด (2% ของชีวิตต่อวิ ไม่ตาย) ฟองพิษผุดทุก 3.2 วิ · ทั้งลานไม่ฟื้นเลือดเอง
    set(a, p, T, K) { const A = T.c = ARENA(K); K.arena(a, A.x, A.y, 8); p.x = A.x; p.y = A.y + 5.5; T.pz = 0; T.bb = 3; a.hazards.push({ x: A.x, y: A.y, r: 3.2, t: 1e6, max: 1e6, dmg: 0, m: K.DUMMY, col: "120,220,60", fx: "none", goal: 1, ext: 1 }); },
    tick(a, p, dt, T, K) {
      const mh = K.maxHp(a, p), A = T.c, inn = Math.hypot(p.x - A.x, p.y - A.y) < 3.2; a.calm = 0;
      if (p.hp < mh * 0.15) return fin(a, T, K, false, "เลือดเหลือน้อยเกินไป");
      if (inn) { T.n += dt; if ((T.pz -= dt) <= 0) { T.pz = 1; K.poison(a, 2, mh * 0.02); } }
      if ((T.bb -= dt) <= 0) { T.bb = 3.2; const an = a.rand() * 6.283, r = a.rand() * 2.2; a.hazards.push({ x: inn ? p.x : A.x + Math.cos(an) * r, y: inn ? p.y : A.y + Math.sin(an) * r, r: 1.2, t: 1, max: 1, dmg: mh * 0.1 + K.def(a), m: K.DUMMY, fx: "toxic", r5t: 1 }); }
      if (T.n >= 40) return fin(a, T, K, true);
    },
    txt: (a, T) => `ยืนในหนองพิษ ${Math.floor(T.n)}/40 วิ · เลือดห้ามต่ำกว่า 15%`,
  },
};
