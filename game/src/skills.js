// ระบบสกิลของจักรพรรดิ: แต้มสกิลจากการเลเวลอัป อัปสกิลได้ทีละระดับ (สูงสุด 10) มานาตามค่าปัญญา
// ช่อง 0..3 = สกิลประจำสาย (สายสัตว์ป่าและมังกรมีชุดสกิลร่างแปลงใช้ระดับร่วมกับช่องเดียวกัน) · ช่อง 4 = สกิลอาชีพ
// ตำราเผ่า 8 ท่า (รอบ 3): ท่า 1-4 = ช่อง 0..3 ตามเดิม · ท่า 5-8 = ช่อง 5..8 (ข้ามช่อง 4 เซฟเก่าที่ยาว 5 ช่องจึงใช้ต่อได้) · อัลติที่เลือก = ช่อง 9
// ไม่แตะ DOM ใช้ได้ทั้งในเกมและในชุดทดสอบ
import { feeK } from "./price.js";
import { CLASSES, PATHS } from "./config.js";
import { ldOf, defLd } from "./loadout.js";
import { gearBonus } from "./gear.js";
import { H, rankOf, eff, stEff, clsSkill } from "./hunter.js";
import { soulFx } from "./soul.js";

export const SK_MAX = 10, CLS = 4, ULT = 9, SL_N = 10, SLOTS5 = [0, 1, 2, 3, CLS];
export const BOOK = [0, 1, 2, 3, 5, 6, 7, 8], SLOTS = [0, 1, 2, 3, CLS, 5, 6, 7, 8, ULT];     // ท่าในตำรา 1..8 → ช่องใน h.sl · ทุกช่องที่มี
export const SK_REQ = [1, 3, 6, 10, 1, 15, 20, 28, 36, 25];  // เลเวลจักรพรรดิที่ปลดแต่ละช่อง: ตำรา 1·3·6·10 · สกิลอาชีพ · ตำรา 15·20·28·36 · อัลติ 25
export const ULT_SWAP = 300, ultSwapCost = bag => ULT_SWAP * feeK(bag), skResetCost = bag => 100 * feeK(bag);                                 // เปลี่ยนอัลติที่เลือกไว้ใช้ทอง (ระดับที่อัปไว้อยู่ครบ)
const freshSl = () => [1, 0, 0, 0, 1, 0, 0, 0, 0, 0];       // ช่องแรกกับสกิลอาชีพได้ระดับ 1 ฟรี
export const bookIx = i => BOOK.indexOf(i);                  // ช่องใน h.sl → ท่าที่ในตำรา (−1 = ไม่ใช่ท่าในตำรา)
// เผ่านี้มีช่อง i ไหม (เผ่าที่ยังไม่ได้ตำราใหม่มี 4 ท่าเดิม ไม่มีอัลติให้เลือก)
export const hasSk = (nation, i) => { const P = PATHS[nation]; if (!P) return false; if (i === CLS) return true; if (i === ULT) return !!P.ults; const b = BOOK.indexOf(i); return b >= 0 && b < P.skills.length; };
export const slotsOf = nation => [...BOOK.filter(i => hasSk(nation, i)), ...(hasSk(nation, ULT) ? [ULT] : []), CLS];   // ลำดับในหน้าสกิล
export const ultOf = h => (h && (h.ul === 0 || h.ul === 1) ? h.ul : -1);
export const TITLES = ["จักรพรรดิมรณะ", "จักรพรรดิเงา", "จักรพรรดิสัตว์ป่า", "จักรพรรดิโรคระบาด", "จักรพรรดิน้ำแข็ง", "จักรพรรดิเพลิง", "จักรพรรดิมังกร"];
export const titleOf = nation => TITLES[nation] || "จักรพรรดิ";
export const DRAGON_MAX = 100;

// เลเวลจักรพรรดิ = เลเวลอัปสะสมทุกร่าง + 1 (ร่างตายแล้วเลเวลร่างเริ่มใหม่ แต่ความก้าวหน้าของจักรพรรดิอยู่ครบ)
export const empLv = h => (h.lvls || 0) + 1;

// ---------- อัปสกิล 5 ขั้น (2.0): แทน 10 ระดับเล็ก · ระดับภายในของแต่ละขั้น = 1·2·3·6·10 ตรงกับจุดปลดแขนงเดิม (3/6/10) สูตรและแขนงเดิมจึงใช้ต่อได้
// ขั้น 2 พลัง +15% (1 แต้ม) · ขั้น 3 แขนงแรก (2) · ขั้น 4 แขนงสอง พักสั้นลง (2) · ขั้น 5 แขนงสุดท้าย (4) · รวม 9 แต้มเท่าระบบเดิม
export const STAGES = [1, 2, 3, 6, 10], STAGE_MAX = 5;
export const stageOf = L => (L >= 10 ? 5 : L >= 6 ? 4 : L >= 3 ? 3 : L >= 2 ? 2 : L >= 1 ? 1 : 0);
export const nextLv = L => (L >= SK_MAX ? SK_MAX : STAGES[stageOf(L)]);          // ระดับภายในของขั้นถัดไป (ยังไม่เรียน → 1)
const ST_COST = [0, 1, 2, 4, 6, 10];                                              // แต้มสะสมถึงขั้น s (เรียน 1 แต้ม · ช่องแรกกับสกิลอาชีพได้ฟรี หักออกใน skSpent)
export const stageCost = L => ST_COST[stageOf(nextLv(L))] - ST_COST[stageOf(L)]; // แต้มที่ใช้ขึ้นขั้นถัดไป
const ST_POW = [0.8, 0.8, 0.92, 1.05, 1.25, 1.375], ST_CD = [1, 1, 1, 0.96, 0.88, 0.8];
const snapLv = L => (stageOf(L) ? STAGES[stageOf(L) - 1] : 0);
// เตรียมข้อมูล และแปลงความก้าวหน้าจากระบบเดิม (ความชำนาญ ตำรา) เป็นแต้มสกิลคืนให้
// nation (ถ้าให้มา): ตำราใหม่ของเผ่ามาถึง (PATHS[n].book.v) คืนแต้มสกิลทั้งหมดให้จัดใหม่ฟรีครั้งเดียว จำไว้ใน h.bk
export function skSync(bag, nation) {
  const h = H(bag);
  if (h.sv !== 2) {
    let back = h.books || 0;
    if (h.as) for (const i in h.as) back += Math.max(0, (h.as[i] || 0) - 1) * 2;
    h.spb = (h.spb || 0) + back; h.books = 0; h.sv = 2;
    h.sl = freshSl();
    if (h.rs && Array.isArray(h.rs[3]) && h.rs[3].length) {   // รูนของสกิลอาชีพเดิมอยู่ช่อง 3 ย้ายไปช่องใหม่ (4)
      if (!(Array.isArray(h.rs[4]) && h.rs[4].length)) h.rs[4] = h.rs[3];
      else { if (!h.runes) h.runes = {}; for (const id of h.rs[3]) h.runes[id] = (h.runes[id] || 0) + 1; }
      h.rs[3] = [];
    }
  }
  if (!Array.isArray(h.sl) || h.sl.length < 5) h.sl = freshSl();             // เซฟเก่ายาว 5 ช่อง: เติมช่องใหม่เป็น 0
  for (let i = 0; i < SL_N; i++) h.sl[i] = Math.max(0, Math.min(SK_MAX, Math.floor(Number(h.sl[i]) || 0))); h.sl.length = SL_N;
  if (h.sl[0] < 1) h.sl[0] = 1; if (h.sl[CLS] < 1) h.sl[CLS] = 1;
  if (!h.s5) {                                         // แปลงเซฟระบบ 10 ระดับ ครั้งเดียว: ระดับ 9 ปัดขึ้นเป็นขั้น 5 · ที่เหลือปัดลงแล้วคืนแต้มส่วนเกิน · ไม่มีใครติดลบ
    h.s5 = 1; for (let i = 0; i < SL_N; i++) if (h.sl[i] === 9) h.sl[i] = 10;
    for (let i = 0; i < SL_N; i++) h.sl[i] = snapLv(h.sl[i]);
    if (h.sl[0] < 1) h.sl[0] = 1; if (h.sl[CLS] < 1) h.sl[CLS] = 1;
    const lack = skSpent(h) - skTotal(h); if (lack > 0) h.spb = (h.spb || 0) + lack;
  }
  for (let i = 0; i < SL_N; i++) h.sl[i] = snapLv(h.sl[i]);
  if (!(h.dl >= 1)) h.dl = 1; h.dl = Math.min(DRAGON_MAX, Math.floor(h.dl));
  const P = PATHS[nation], v = P && P.book ? P.book.v : 0;
  if (v && !((h.bk || 0) >= v)) {
    if (skSpent(h) > 0 || (h.br && Object.keys(h.br).length)) h.bkN = 1;      // มีแต้มที่ลงไว้: บอกผู้เล่นครั้งเดียว
    h.sl = freshSl(); h.br = {}; h.bk = v;
    if (h.mx && h.mx[3] && P.ults && P.ults.some(u => u.from === 3)) { h.mx[ULT] = (h.mx[ULT] || 0) + h.mx[3]; delete h.mx[3]; }   // ท่าเดิมที่ย้ายไปเป็นอัลติ: ดาวชำนาญตามไปด้วย
  }
  if (P) {
    for (const i of BOOK) if (!hasSk(nation, i) && h.sl[i]) h.sl[i] = 0;          // ท่าตำราที่ถูกลบ: คืนแต้ม (skPts คิดจาก sl)
    if (h.ld && Array.isArray(h.ld.s)) for (const s of h.ld.s) if (Array.isArray(s)) for (let j = 0; j < s.length; j++) if (/^p[4-7]$/.test(s[j] || "") && !hasSk(nation, BOOK[+s[j][1]])) s[j] = null;
    if (P.ults && h.ul >= 0 && !P.ults[h.ul]) h.ul = 0;                              // อัลติที่ถูกลบ: ย้ายไปอัลติที่เหลือ ฟรี
    if (P.ults && P.ults.length === 1 && ultOf(h) < 0 && empLv(h) >= SK_REQ[ULT]) { h.ul = 0; const L = ldOf(h); if (L.u === defLd().u) L.u = "u"; }
  }
  return h;
}
export const skLv = (bag, i) => { const h = bag.h; return h && h.sv === 2 && h.sl ? h.sl[i] || 0 : i === 0 || i === CLS ? 1 : 0; };
export const skTotal = h => 1 + (h.lvls || 0) + rankOf(h) * 2 + (h.spb || 0);
export const skSpent = h => h.sl.reduce((a, L) => a + ST_COST[stageOf(L)], 0) - 2;
export const skPts = bag => { const h = skSync(bag); return skTotal(h) - skSpent(h); };
// อัปสกิลช่อง i ได้ไหม: คืนข้อความเหตุผลถ้าไม่ได้ · nation = เช็กด้วยว่าเผ่านี้มีช่องนี้
export function skWhy(bag, i, nation) {
  const h = skSync(bag), L = h.sl[i];
  if (!SLOTS.includes(i) || (typeof nation === "number" && !hasSk(nation, i))) return "ไม่มีสกิลนี้";
  if (L >= SK_MAX) return "ระดับสูงสุดแล้ว";
  if (empLv(h) < SK_REQ[i]) return `ปลดที่เลเวลจักรพรรดิ ${SK_REQ[i]}`;
  if (i === ULT && ultOf(h) < 0) return "เลือกอัลติก่อน";
  if (skPts(bag) < stageCost(L)) return `แต้มสกิลไม่พอ (ต้องใช้ ${stageCost(L)})`;
  return "";
}
export function skUp(bag, i, nation) { if (skWhy(bag, i, nation)) return false; const h = skSync(bag); h.sl[i] = nextLv(h.sl[i]); return true; }
export function skWipe(bag) { const h = skSync(bag); h.sl = freshSl(); h.br = {}; }      // ล้างแต้มสกิลโดยไม่คิดทอง (ใช้ตอนรีเซ็ตเลเวล)
export function skReset(bag) { const h = skSync(bag); if (bag.gold < skResetCost(bag)) return false; bag.gold -= skResetCost(bag); h.sl = freshSl(); h.br = {}; return true; }
// อัลติ: ถึงเลเวลจักรพรรดิ 25 เลือก 1 ใน 2 (เลือกครั้งแรกฟรี เปลี่ยนทีหลังใช้ทอง) · ปุ่มอัลติยังเป็นค่าเริ่มต้นอยู่ = ใส่อัลติให้เลย
export function ultPick(bag, nation, k) {
  const h = skSync(bag), P = PATHS[nation]; if (!P || !P.ults || !P.ults[k]) return "ไม่มีอัลติให้เลือก";
  if (empLv(h) < SK_REQ[ULT]) return `ปลดที่เลเวลจักรพรรดิ ${SK_REQ[ULT]}`;
  if (h.ul === k) return "";
  if (ultOf(h) >= 0) { if (bag.gold < ultSwapCost(bag)) return `เปลี่ยนอัลติใช้ ${ultSwapCost(bag)} ทอง`; bag.gold -= ultSwapCost(bag); }
  h.ul = k; const L = ldOf(h); if (L.u === defLd().u) L.u = "u";
  return "";
}

/* ---------- แขนงวิวัฒน์: ถึงระดับ 3 / 6 / 10 เลือกได้ 1 ใน 2 ทาง (เปลี่ยนทีหลังได้ เสียทอง) ----------
   ผลแต่ละทางเป็นชิ้นส่วนกลางที่ใช้ได้กับทุกสกิลในหมวดเดียวกัน: โจมตี · อัญเชิญ · เสริมพลัง · ควบคุม */
export const BR_LV = [3, 6, 10], BR_SWAP = 150; export const brSwapCost = bag => BR_SWAP * feeK(bag);
export const BRANCH = {
  rk:     { name: "ขยายวง",       icon: "waves",   desc: "รัศมี ระยะ และวงระเบิดของสกิลกว้างขึ้น 30%" },
  mul:    { name: "อัดแน่น",       icon: "burst",  desc: "ดาเมจของสกิลนี้ +18%" },
  echo:   { name: "เสียงก้อง",     icon: "swoosh",   desc: "ร่ายซ้ำเองอีกครั้งหลัง 0.6 วินาที แรง 45% ไม่ใช้มานา" },
  ls:     { name: "ดูดวิญญาณ",    icon: "drop",  desc: "ฟื้นเลือด 8% ของดาเมจที่สกิลนี้ทำ (สูงสุด 12% ของเลือดเต็มต่อครั้ง)" },
  exec:   { name: "ประหาร",       icon: "fang",   desc: "ศัตรูที่เลือดต่ำกว่า 30% โดนสกิลนี้แรงขึ้น 40%" },
  flow:   { name: "วงจรมานา",     icon: "flake",   desc: "ฆ่าด้วยสกิลนี้ได้ คืนมานา 25% ของที่ใช้ และพักสกิลลด 0.5 วินาทีต่อตัว (สูงสุด 4 ตัว)" },
  cd:     { name: "พักไว",         icon: "dash",   desc: "เวลาพักของสกิลนี้ลดลง 22%" },
  mp:     { name: "ประหยัดมานา",   icon: "spore",   desc: "มานาที่ใช้ลดลง 30%" },
  wave:   { name: "คลื่นปลุกพลัง", icon: "mountain",   desc: "ตอนร่ายปล่อยคลื่นกระแทกรอบตัว แรง 120% และผลักศัตรูออก" },
  heal:   { name: "พรชีวิต",       icon: "heart",   desc: "ตอนร่ายฟื้นเลือด 6% ของเลือดเต็ม" },
  ward:   { name: "ม่านพลัง",      icon: "shield",  desc: "ตอนร่ายได้ม่านกันดาเมจ 80% นาน 1.2 วินาที" },
  s_hp:   { name: "ร่างแกร่ง",     icon: "golem",  desc: "ลูกน้องจากสกิลนี้เลือด +40%" },
  s_dmg:  { name: "เขี้ยวคม",      icon: "claw",    desc: "ลูกน้องจากสกิลนี้ดาเมจ +30%" },
  s_spd:  { name: "ฝีเท้าลม",      icon: "dash",   desc: "ลูกน้องเดินเร็วขึ้น 30% และตีถี่ขึ้น 20%" },
  s_cap:  { name: "ทวีจำนวน",      icon: "pack",  desc: "มีลูกน้องได้เพิ่มอีก 2 ตน · สกิลที่เรียกทีละฝูงได้เพิ่มครั้งละ 1 ตน" },
  s_boom: { name: "ระเบิดวิญญาณ",  icon: "burst",  desc: "ลูกน้องล้มแล้วระเบิดใส่ศัตรูรอบตัว แรง 200%" },
  s_link: { name: "สายใยชีวิต",    icon: "heart",   desc: "ลูกน้องตีโดนแล้วฟื้นเลือดให้คุณ (รวมสูงสุด 3% ของเลือดเต็มต่อวินาที)" },
  b_dur:  { name: "ยืดเวลา",       icon: "eye",   desc: "บัฟของสกิลนี้อยู่นานขึ้น 50%" },
  b_heal: { name: "ฟื้นฟู",         icon: "heart",   desc: "ระหว่างบัฟฟื้นเลือด 1.5% ของเลือดเต็มต่อวินาที" },
  b_spd:  { name: "ฝีเท้าเทพ",     icon: "wing",   desc: "ระหว่างบัฟเดินเร็วขึ้น 20%" },
  b_dmg:  { name: "พลังล้น",       icon: "sword",    desc: "ระหว่างบัฟดาเมจทุกอย่าง +15%" },
  b_def:  { name: "กายเหล็ก",      icon: "shield",  desc: "ระหว่างบัฟรับดาเมจลดลง 20%" },
};
export const BR_CAT = {
  blast:   [["rk", "mul"], ["echo", "ls"], ["exec", "flow"]],
  summon:  [["s_hp", "s_dmg"], ["s_spd", "s_cap"], ["s_boom", "s_link"]],
  buff:    [["b_dur", "wave"], ["b_heal", "b_spd"], ["b_dmg", "b_def"]],
  control: [["rk", "mp"], ["wave", "cd"], ["heal", "ward"]],
  support: [["mp", "cd"], ["wave", "ward"], ["heal", "mul"]],
};
export const CAT_NAME = { blast: "สกิลโจมตี", summon: "สกิลอัญเชิญ", buff: "สกิลเสริมพลัง", control: "สกิลควบคุม", support: "สกิลฟื้นฟู" };
const T_CAT = { dmlance: "blast", dmbreath: "blast", dmgate: "summon", dmblood: "buff", dmemp: "blast", pspike: "blast", pswarm: "blast", pevolve: "control", pcocoon: "buff", pqueen: "summon", rauth: "control", sstab: "blast", sdagger: "blast", sunseal: "buff", sexec: "blast", soulspear: "blast", rhand: "control", soulswap: "support", legion: "buff", deathrealm: "summon", none: "buff", raise: "summon", extract: "summon", knight: "summon", pack: "summon", roach: "summon", golem: "summon", firesol: "summon", shspike: "control",
  dwing: "control", dboil: "buff", dgold: "support", dheart: "buff", droar: "control",   // ตำราเผ่ามังกร (รอบ 3) · dclaw dsky dtail = สกิลโจมตี
  hunt: "buff", frenzy: "buff", thorns: "buff", scales: "buff", domain: "buff", bridge: "buff", guard: "buff",
  howl: "control", roar: "control", parasite: "control", heal: "support",
  bonearmor: "support", debt: "control", soulchain: "control", bonerush: "buff", debtnight: "buff", veil: "control", pin: "control", devour: "support", twin: "buff", recall: "support",   // ตำราเผ่า (รอบ 3)
  icering: "blast", icewall: "control", snowstep: "control", frostarmor: "buff", iceage: "control", icetomb: "control", icedim: "control", ancient: "summon",   // เอลฟ์น้ำแข็ง (ทุบผลึก = วง)
  dsclaw: "control", firewall: "control", bellows: "support", brand: "control", lavaform: "buff", fprison: "control", dfear: "control",   // อสูรเพลิง (รอบ 3) · หอก ห่าหอก ฝนเพลิง มังกรเพลิง = สกิลโจมตี
  prey: "control", leap: "control", herb: "support", packhowl: "buff", wolfking: "summon", bloodmoon: "buff", chitin: "buff", hiveswap: "support", queen: "summon" };
export const catOf = type => T_CAT[type] || "blast";
export const brOf = (bag, i) => { const h = skSync(bag); return (h.br && h.br[i]) || [-1, -1, -1]; };
// เลือกแขนง k (0..2) ทาง c (0/1) ของช่อง i · คืนข้อความเหตุผลถ้าเลือกไม่ได้
export function brPick(bag, i, k, c) {
  const h = skSync(bag); if (!SLOTS.includes(i) || !(k >= 0 && k < 3) || (c !== 0 && c !== 1)) return "เลือกไม่ได้";
  if (h.sl[i] < BR_LV[k]) return `อัปสกิลถึงระดับ ${BR_LV[k]} ก่อน`;
  if (!h.br) h.br = {}; const b = h.br[i] || (h.br[i] = [-1, -1, -1]);
  if (b[k] === c) return "";
  if (b[k] >= 0) { if (bag.gold < brSwapCost(bag)) return `เปลี่ยนแขนงใช้ ${brSwapCost(bag)} ทอง`; bag.gold -= brSwapCost(bag); }
  b[k] = c; return "";
}
// แขนงที่ถึงระดับแล้วแต่ยังไม่ได้เลือก (−1 = ไม่มี)
export const brPending = (bag, i) => { const L = skLv(bag, i), b = brOf(bag, i); return BR_LV.findIndex((lv, k) => L >= lv && b[k] < 0); };
// ผลที่เลือกไว้ของช่อง i ตามชนิดสกิลที่กำลังใช้ (ร่างแปลงใช้ทางเดียวกันแต่ผลตามหมวดของท่านั้น)
export function brMods(bag, i, type) {
  const b = brOf(bag, i), C = BR_CAT[catOf(type)], o = {};
  for (let k = 0; k < 3; k++) if (b[k] >= 0) o[C[k][b[k]]] = 1;
  return o;
}
// ผลรวมของแขนงอัญเชิญทุกช่องของสาย (ใช้กับลูกน้องถาวรที่ปล่อยจากกองทัพ)
export function brSum(bag, nation) {
  const P = PATHS[nation], o = {}; if (!P) return o;
  P.skills.forEach((d, b) => { if (catOf(d.type) === "summon") Object.assign(o, brMods(bag, BOOK[b], d.type)); });
  const u = P.ults && P.ults[ultOf(bag.h)]; if (u && catOf(u.type) === "summon") Object.assign(o, brMods(bag, ULT, u.type));
  return o;
}

/* ---------- ดาวชำนาญ: ใช้สกิลจริงบ่อย ๆ ได้ดาว (สูงสุด 5) แต่ละดาวแรงขึ้น 3% ---------- */
export const MX_STEPS = [20, 60, 150, 400, 1000];
export const mxStars = n => MX_STEPS.filter(s => (n || 0) >= s).length;
export const mxOf = (bag, i) => { const h = H(bag); return (h.mx && h.mx[i]) || 0; };
export const mxPow = (bag, i) => 1 + 0.03 * mxStars(mxOf(bag, i));
export function mxAdd(bag, i, n = 1) { const h = H(bag); if (!h.mx) h.mx = {}; const b = mxStars(h.mx[i]); h.mx[i] = (h.mx[i] || 0) + n; return mxStars(h.mx[i]) > b ? mxStars(h.mx[i]) : 0; }
export const SK_TIER = L => (L >= 10 ? 3 : L >= 6 ? 2 : L >= 3 ? 1 : 0);
export const TIER_NAME = ["ฝึกหัด", "ชำนาญ", "เชี่ยวชาญ", "ปรมาจารย์"];

// ผลของระดับ: แรงขึ้น 5% ต่อระดับ · ระดับ 3 มานาลด 10% · ระดับ 6 แรงขึ้นอีก 10% · ระดับ 10 พักสั้นลงอีก 20%
export const skPow = L => ST_POW[stageOf(L)];
export const skCdK = L => ST_CD[stageOf(L)];
/* ---------- ราคามานาตามขั้นของสกิล: % ของหลอดพื้นฐานตามเลเวลร่าง (140 + 3 ต่อเลเวล) ----------
   เล็ก 6% · กลาง 10% · ใหญ่ 15.5% · อัลติ 28.5% → เลเวล 60 = 19 / 32 / 49 / 90 · ระดับสกิล 3 ขึ้นไปลด 10%
   (รอบ 5B: วัดแล้วเดิมตีค้างกดทุกสกิล 60 วิไม่หมด · ค่านี้ไม่อัป INT หมดราว 15 วิ INT 60 ราว 58 วิ) */
export const MP_TIER = { S: 0.06, M: 0.1, L: 0.155, U: 0.285 };
export const TIER_TH = { S: "เล็ก", M: "กลาง", L: "ใหญ่", U: "อัลติ" };
export const mpBase = lvl => 140 + 3 * Math.max(0, (lvl || 1) - 1);
export const tierMp = (t, lvl) => Math.max(1, Math.round((MP_TIER[t] || MP_TIER.M) * mpBase(lvl)));
export const wsTier = d => (d.ult ? "L" : (d.mp || 0) <= 12 ? "S" : "M");      // ท่าอาวุธ: ท่าไม้ตาย = ใหญ่
export const skMp = (def, L, lvl) => (def && def.tier ? Math.round(tierMp(def.tier, lvl) * (L >= 3 ? 0.9 : 1)) : 0);
export const clsMp = (L, lvl) => Math.round(tierMp("S", lvl) * (L >= 3 ? 0.9 : 1));
export const wsMp = (d, lvl) => tierMp(wsTier(d), lvl);
export const MILESTONES = { 2: "พลัง +15%", 3: "เลือกแขนงแรก · พลัง +14% · มานาที่ใช้ลดลง 10%", 6: "เลือกแขนงที่สอง · พลัง +19% · คูลดาวน์สั้นลง 8%", 10: "เลือกแขนงสุดท้าย · พลัง +10% · คูลดาวน์สั้นลงอีก 9%" };

// คำอธิบายสกิลแต่ละช่องตามสายและร่าง · ul = อัลติที่เลือกไว้ (h.ul) ใช้กับช่อง ULT · ร่างแปลงไม่เปลี่ยนอัลติ
export function skDef(nation, i, form, ul) {
  if (i === CLS) return null;
  const P = PATHS[nation]; if (!P) return null;
  if (i === ULT) return (P.ults && P.ults[ul]) || null;
  const b = BOOK.indexOf(i); if (b < 0) return null;
  return (form && P.form ? P.form.skills[b] : P.skills[b]) || null;
}
export const clsDef = (cls, bag) => (bag ? clsSkill(bag, cls) : (CLASSES[cls] || CLASSES.sword).skill);
export const formReq = nation => (PATHS[nation] && PATHS[nation].form ? PATHS[nation].form.lvl : 0);
export const formOpen = (bag, nation) => !!(PATHS[nation] && PATHS[nation].form) && empLv(H(bag)) >= formReq(nation);

// มานา: หลอด = หลอดพื้นฐาน + ปัญญา 6 ต่อแต้ม · ระหว่างสู้ฟื้นช้า (0.8% ของหลอดพื้นฐาน + 0.01% ต่อแต้มปัญญา)
// ไม่ตีและไม่โดนตี 4 วินาที = นอกการต่อสู้ ฟื้น 8% ของหลอดต่อวินาที · ตีปกติโดนคืนมานา (ดู atkMp)
export const MP_INT = 3, MP_CALM = 4, MP_CALM_K = 0.08, MPOT_K = 0.4, MPOT_CD = 20;
export const manaMax = (bag, lvl) => { const h = H(bag); return Math.round((mpBase(lvl) + MP_INT * stEff(h).int + gearBonus(bag).mp) * Math.max(0.5, 1 + (soulFx(h).mp || 0) / 100)); };
export const manaRegen = (bag, lvl) => { const h = H(bag); return (0.008 + 0.00003 * stEff(h).int) * mpBase(lvl) * (1 + gearBonus(bag).mpr / 100) * Math.max(0.3, 1 + (soulFx(h).mreg || 0) / 100); };
export const calmRegen = (bag, lvl) => MP_CALM_K * manaMax(bag, lvl);
// ตีปกติโดนศัตรู: คืน 0.5% ของหลอดพื้นฐานต่อการตี 0.5 วินาที (อาวุธตีเร็วได้ต่อครั้งน้อยลงตามสัดส่วน ต่อวินาทีเท่ากัน)
export const atkMp = (lvl, atkCd) => 0.005 * mpBase(lvl) * Math.max(0.4, Math.min(1.8, (atkCd || 0.5) / 0.5));

// ขีดจำกัดลูกน้องถาวรตามระดับสกิลช่องแรกของสาย
export const SUMS = { undead: 0, shadow: 1, roach: 3, golem: 4, fire: 5 };
export const sumSlot = sum => (sum === "fire" ? 2 : 0);          // ช่องสกิลที่ใช้เรียกลูกน้องชนิดนี้ (ทหารไฟอยู่ช่อง 3)
// สติปัญญาเพิ่มจำนวนลูกน้อง: ทุก per แต้ม (หลังหักผลตอบแทนลดลง) +1 ตน ไม่เกิน max
export const intSum = (bag, per, max) => Math.min(max, Math.floor(eff(H(bag).st.int || 0) / per));
export function sumCap(bag, sum) {
  const L = skLv(bag, sumSlot(sum));
  const more = (brSum(bag, SUMS[sum]).s_cap ? 2 : 0) + intSum(bag, 25, 4);      // สติปัญญา: ทุก 25 แต้ม +1 ตน (สูงสุด +4)
  return sum === "shadow" ? Infinity : sum === "undead" ? 10 + Math.floor(empLv(H(bag)) / 5) + more : sum === "golem" ? 1 + Math.floor(L / 2) + more : sum === "roach" ? 2 + L + more : sum === "fire" ? 2 + Math.floor(L / 2) + more : 0;
}

// ร่างมังกร: อัปด้วยทองทีละขั้น ถึงขั้น 100
export const dragonLv = bag => skSync(bag).dl;
export const dragonCost = (L, bag) => (10 + 6 * L) * feeK(bag);
export const dragonMul = L => 1.25 + 0.005 * (L - 1);
export const crushR = L => (L >= DRAGON_MAX ? 9 : L >= 50 ? 2 + (L - 50) * 0.08 : 0);   // รัศมีทำลายภูเขา (0 = ยังทำไม่ได้)
export function dragonUp(bag) { const h = skSync(bag), c = dragonCost(h.dl, bag); if (h.dl >= DRAGON_MAX || bag.gold < c) return false; bag.gold -= c; h.dl++; return true; }
