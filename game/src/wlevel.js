// อาวุธโตตามการใช้ (รอบ 6A-3): เลเวลอาวุธ 1–20 เก็บใน it.wl · EXP ใน it.wx
// ได้ EXP ตอนฆ่ามอนขณะถือ (มือรองได้ครึ่ง) · ทุกเลเวลค่าพลังหลัก +3% · เลเวล 5/10/15/20 เลือกความสามารถ 1 ใน 2 (it.perk) เลือกแล้วเปลี่ยนไม่ได้
// ไฟล์นี้ไม่ import ใคร: gear.js hunter.js action.js และเซิร์ฟเวอร์ใช้ร่วมกันได้
export const WL_MAX = 20, WL_K = 0.03, PERK_AT = [5, 10, 15, 20];
export const wlNeed = L => Math.round(15 * L * (1 + L / 10));          // EXP จากเลเวล L ไป L+1 (รวมถึง 20 ≈ 6,500 แต้ม)
export const isW = it => !!it && it.slot === "weapon";
export const wlOf = it => (isW(it) ? Math.max(1, Math.min(WL_MAX, it.wl | 0 || 1)) : 1);
export const wlK = it => 1 + WL_K * (wlOf(it) - 1);                     // ตัวคูณค่าพลังหลัก
// เพิ่ม EXP คืนเลเวลใหม่ถ้าขึ้น (ไม่ขึ้นคืน 0)
export function wlAdd(it, n) {
  if (!isW(it) || !(n > 0)) return 0; const L0 = wlOf(it); if (L0 >= WL_MAX) return 0;
  let L = L0, x = (Number(it.wx) || 0) + n;
  while (L < WL_MAX && x >= wlNeed(L)) { x -= wlNeed(L); L++; }
  it.wl = L; it.wx = L >= WL_MAX ? 0 : Math.round(x * 10) / 10; return L > L0 ? L : 0;
}
// ความสามารถ: ประเภทอาวุธ → 4 ขั้น × 2 ตัวเลือก · fx ใช้ชื่อค่าเสริมเดียวกับ gear.js (นับรวมเพดานเดียวกัน)
const P = (name, fx) => ({ name, fx });
export const PERKS = {
  0:  [[P("คมกริบ", { crit: 4 }), P("หนักมือ", { atk: 5 })], [P("ดื่มโลหิต", { leech: 2 }), P("ใจเหล็ก", { hpp: 6 })], [P("แผลลึก", { cdmg: 15 }), P("ฝีเท้าดาบ", { swift: 5 })], [P("ราชันย์ดาบ", { atk: 10 }), P("ดาบไร้เงา", { crit: 6, cdmg: 10 })]],
  1:  [[P("น้ำหนักใบ", { atk: 6 }), P("ผิวหนา", { tough: 3 })], [P("ผ่าอก", { cdmg: 12 }), P("เลือดนักรบ", { hpp: 8 })], [P("กระหาย", { leech: 3 }), P("ยืนหยัด", { tough: 5 })], [P("ผู้ทลาย", { atk: 12 }), P("ยักษ์เหล็ก", { hpp: 10, tough: 4 })]],
  2:  [[P("ปลายแหลม", { crit: 4 }), P("ทหารราบ", { hpp: 5 })], [P("แทงทะลุ", { cdmg: 12 }), P("ระยะห่าง", { tough: 4 })], [P("ก้าวพุ่ง", { swift: 6 }), P("ฝึกหนัก", { atk: 7 })], [P("หอกมังกร", { atk: 10, crit: 3 }), P("กำแพงหอก", { tough: 6, hpp: 8 })]],
  3:  [[P("ตาเหยี่ยว", { crit: 5 }), P("สายตึง", { atk: 5 })], [P("ลมใต้ปีก", { swift: 5 }), P("ดึงเต็มแรง", { cdmg: 12 })], [P("สมาธินักล่า", { haste: 5 }), P("ศรอาบเลือด", { leech: 2 })], [P("พรานเทพ", { crit: 6, cdmg: 12 }), P("ฝนลูกศร", { atk: 12 })]],
  4:  [[P("ใจสงบ", { mpr: 20 }), P("พลังจิต", { atk: 5 })], [P("คลังมานา", { mp: 20 }), P("ร่ายไว", { haste: 4 })], [P("โล่เวท", { tough: 4 }), P("ปัญญา", { atk: 7 })], [P("มหาเวท", { atk: 10, haste: 4 }), P("ธารนิรันดร์", { mp: 30, mpr: 30 })]],
  12: [[P("คมเร็ว", { swift: 4 }), P("จุดตาย", { crit: 4 })], [P("เงาตาม", { cdmg: 12 }), P("ดูดชีวิต", { leech: 2 })], [P("ฝีเท้าแมว", { swift: 6 }), P("ปลิดชีพ", { crit: 5 })], [P("มัจจุราช", { crit: 6, cdmg: 15 }), P("พายุคม", { atk: 10, swift: 4 })]],
};
export const perksOf = it => (isW(it) && PERKS[it.ty]) || null;
export const perkList = it => (Array.isArray(it && it.perk) ? it.perk : []);
// ขั้นที่ปลดแล้วแต่ยังไม่ได้เลือก (-1 = ไม่มี)
export function perkPending(it) {
  if (!perksOf(it)) return -1; const n = perkList(it).length, L = wlOf(it);
  return n < PERK_AT.length && L >= PERK_AT[n] ? n : -1;
}
// เลือกความสามารถของขั้นถัดไป i = 0 | 1 · คืน true ถ้าได้
export function perkPick(it, i) {
  const t = perkPending(it); if (t < 0 || !(i === 0 || i === 1)) return false;
  it.perk = [...perkList(it), i]; return true;
}
// รวมค่าเสริมจากความสามารถที่เลือกแล้ว
export function perkFx(it) {
  const T = perksOf(it), o = {}; if (!T) return o;
  perkList(it).forEach((c, t) => { const pk = T[t] && T[t][c]; if (pk) for (const k in pk.fx) o[k] = (o[k] || 0) + pk.fx[k]; });
  return o;
}
// ตรวจค่าจากเครื่องผู้เล่น (เซิร์ฟเวอร์): เลเวล EXP และความสามารถต้องอยู่ในช่วงที่เป็นไปได้
export function cleanWl(it, o) {
  if (!isW(o)) return o;
  const L = Math.max(1, Math.min(WL_MAX, Math.floor(Number(it.wl) || 1))); if (L > 1) o.wl = L;
  const x = Number(it.wx); if (L < WL_MAX && Number.isFinite(x) && x > 0) o.wx = Math.min(wlNeed(L) - 0.1, Math.round(x * 10) / 10);
  if (Array.isArray(it.perk) && PERKS[o.ty]) { const n = PERK_AT.filter(v => L >= v).length, pk = it.perk.slice(0, n).filter(c => c === 0 || c === 1); if (pk.length) o.perk = pk; }
  return o;
}
