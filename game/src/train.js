// ทักษะฝึกฝน (รอบ 2): ใช้จริงบ่อย ๆ แล้วเก่งขึ้นเอง Lv1–3 · ช้าโดยตั้งใจ (ความเร็วกลาง: Lv3 ราว 3 สัปดาห์ถ้าเล่นวันละชั่วโมง)
// เก็บใน bag.h.trn อยู่กับจักรพรรดิ ไม่หายเมื่อร่างตาย · ไม่แตะ DOM ใช้ได้ทั้งในเกมและในชุดทดสอบ
//   h.trn = { v, s: { [id]: { p: แต้มสะสม, ok: ผ่านบททดสอบแล้ว, d: วันของโควตา, q: แต้มดิบที่ได้วันนี้ } }, u: { st: ฆ่ามอนที่ยังไม่เห็นเรา, md: มานาหมดระหว่างสู้ } }
import { H } from "./hunter.js";
import { tierMp } from "./skills.js";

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
  hand: { name: "หัตถ์บัญชา", grp: "ต่อสู้", kind: "กดใช้", icon: "fist", open: "ผ่านหอคอยนิรันดร์ชั้น 30",
    from: "ขัดท่าที่กำลังง้าง +4 · โยนศัตรูชนตัวอื่น +3 · ดึงซากศพหรือผลักศัตรู +1",
    lv: ["มือไร้ร่างผลักศัตรู 1 ตัวกระเด็น 3 ช่อง ไม่มีเป้าก็ดึงซากศพรอบตัว 8 ช่อง (ขั้นเล็ก พัก 8 วินาที)", "ยกศัตรูลอย 1.5 วินาทีแล้วโยนไปทางที่หัน ชนตัวอื่นเสียเลือดทั้งคู่", "ทุก 30 วินาที กวาดศัตรูทั้งวงรัศมี 3 ช่องมาทุ่มรวมกัน ขัดท่าใหญ่ของบอสได้"],
    trial: "ขัดท่าใหญ่ของหุ่นบอสหอคอย 5 ครั้งในการสู้ครั้งเดียว" },
  med: { name: "สมาธิ", grp: "เอาตัวรอด", kind: "กดใช้", icon: "soul", open: "มานาหมดระหว่างสู้ 20 ครั้ง",
    from: "นั่งสมาธิตอนมีศัตรูในระยะ 10 ช่อง +1 ต่อวินาที",
    lv: ["นั่งนิ่ง ฟื้นมานา 2 เท่าจนกว่าจะขยับ ใช้ได้แม้กำลังสู้", "3 เท่า และสกิลถัดไปแรงขึ้น 10%", "ได้โล่มานา: ดาเมจ 20% หักจากมานาแทนเลือด"],
    trial: "นั่งสมาธิกลางวงศัตรู 30 วินาทีโดยไม่หลุด" },
};
export const TR_IDS = Object.keys(TRAIN), TR_ACT = ["stl", "hand", "med"];        // ช่องปุ่ม "t0" "t1" "t2" = ทักษะแบบกดใช้ 3 ท่า (แดชมีปุ่มของตัวเอง)
// ผลตามระดับ (ช่อง 0 = ยังไม่ปลด)
export const DASH_LV = [null, { d: 1, cd: 1, mp: 1 }, { d: 1.25, cd: 0.85, mp: 0.75 }, { d: 1.5, cd: 0.85, mp: 0.75, two: 1, ev: 0.1 }];
export const RUN_LV = [null, { mp: 1, sp: 1 }, { mp: 0.6, sp: 1 }, { mp: 0.6, sp: 1.08, free: 1, ram: 1 }];
export const STL_LV = [null, { t: 4, slow: 0.7, k: 1.5 }, { t: 7, slow: 0.95, k: 1.5, lose: 1 }, { t: 10, slow: 0.95, k: 1.5, lose: 1, re: 1, back: 2 }];
export const HAND_LV = [null, { push: 3, pull: 8 }, { lift: 1.5 }, { sweep: 3 }];
export const MED_LV = [null, { k: 2 }, { k: 3, next: 1.1 }, { k: 3, next: 1.1, sh: 0.2 }];
export const STL_CD = 20, HAND_CD = 8, HAND_BIG_CD = 30, MED_CD = 1.5;
export const UNLOCK = { stl: ["st", 30], med: ["md", 20] }, HAND_FLOOR = 30;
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
  for (const k of ["st", "md"]) T.u[k] = Math.floor(num(T.u[k]));
  T.v = TR_IDS.length; return T;
}
// ปลดแล้วหรือยัง: แดชกับวิ่งมีตั้งแต่เริ่ม · ล่องหน/สมาธิตามตัวนับ · หัตถ์บัญชาได้ทุกคนหลังผ่านหอคอยชั้น 30 (h.tower = ชั้นถัดไปที่จะลง)
export function trOpen(bag, id) {
  if (!TRAIN[id]) return false; const u = UNLOCK[id];
  if (u) return trOf(bag).u[u[0]] >= u[1];
  if (id === "hand") return Math.floor(H(bag).tower || 1) - 1 >= HAND_FLOOR;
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
  if (id === "hand") return `ปลดเมื่อ${T.open} (ตอนนี้ผ่าน ${Math.max(0, Math.floor(H(bag).tower || 1) - 1)} ชั้น)`;
  return "";
}
// ความคืบหน้าในระดับนี้ 0..1 และเป้าแต้มถัดไป
export function trProg(bag, id) {
  const L = trLv(bag, id), p = trOf(bag).s[id].p; if (L >= 3) return { k: 1, goal: TR_L3, p };
  const lo = L >= 2 ? TR_L2 : 0, goal = L >= 2 ? TR_L3 : TR_L2; return { k: Math.max(0, Math.min(1, (p - lo) / (goal - lo))), goal, p };
}
