// สมาคมนักล่า: ความก้าวหน้าของผู้เล่นเอง (ติดตัวข้ามร่าง เก็บใน bag.h)
// ระดับนักล่า E–S · ภารกิจสมาคมรายวันและค่าหัว · แต้มสถานะ · ผังสกิล · คลาสขั้นสูง · ชุดเซ็ต ตีบวก อัญมณี · ฉายาและความสำเร็จ
import { rankK, feeK } from "./price.js";
import { wlK } from "./wlevel.js";
import { CFG, CLASSES, MONSTERS } from "./config.js";
import { gearBonus } from "./gear.js";
import { hash } from "./world.js";
import { soulOf, soulFx, ranks, spentAll, soulLearn, rk as srk } from "./soul.js";

export const HRANKS = ["E", "D", "C", "B", "A", "S"], HRANK_REP = [0, 100, 300, 700, 1500, 3000];
// ค่าสถานะ 5 อย่างแบบ Solo Leveling: ค่า = 10 + เลเวลอัปสะสม + แต้มที่ลงเอง (เลเวลอัป ทุกค่า +1 เอง) · แต้มอิสระได้จากภารกิจประจำวันครบ (3) ระดับนักล่า และเควสพิเศษ
// ค่าที่เป็นความเร็วหรือโอกาสโค้งเข้าเพดาน v/(v+K): ทุกแต้มยังมีผลแต่ไม่เกินเพดาน · ไม่มีการลดทอนและขีดทะลุแล้ว
export const STATS = {
  str: ["พลัง", "ดาเมจกายภาพ (ตีปกติและสกิลส่วนกายภาพ) +0.8% · ทหารที่เรียกโจมตีแรงขึ้น · ผลักศัตรูไกลขึ้น"],
  vit: ["ความอึด", "ชีวิต +0.8% · ลดดาเมจที่รับ (สูงสุด 30%) · ฮีล โล่ บัฟ และชีวิตทหารเพิ่ม"],
  agi: ["ความว่องไว", "เดินเร็ว ตีถี่ ร่ายไว พักแดชสั้นลง (สูงสุด 40%) · หลบการโจมตีอัตโนมัติ (สูงสุด 30%)"],
  int: ["สติปัญญา", "ดาเมจเวท (สกิลและตีปกติส่วนเวท) +0.8% · มานา +3 · ฟื้นมานาเร็วขึ้น"],
  per: ["ประสาทสัมผัส", "วงเตือนท่าศัตรูนานขึ้น · มองเห็นไกลขึ้น · ลูกศรเตือนอันตรายนอกจอ · สัมผัสพลังผิดปกติของเกต (แดงแฝง/วัดแรงค์พลาด) · รู้ทัน: ลดดาเมจครึ่งแล้วตีสวน"],
};
export const STAT_BASE = 10, eff = n => n;
// ค่าจริงของแต่ละค่า (พื้นฐาน + เลเวล + แต้มที่ลง)
export const STAT_PER_LV = 5;                       // เลเวลอัปได้แต้มสถานะไปลงเอง 5 แต้ม (เท่ากับระบบเดิมที่ทุกค่า +1 เอง)
export const stEff = h => { const b = STAT_BASE, st = (h && h.st) || {}, o = {}; for (const k of ["str", "vit", "agi", "int", "per"]) o[k] = b + (st[k] || 0); return o; };
export const MS_AT = [50, 100, 150];
// ขีดทะลุ: ลงแต้มจริงถึง 50/100/150 (ไม่นับลดทอน)
export const MILES = {
  str: [["หมัดหนัก", "จังหวะสุดท้ายของชุดตีปกติทำให้ศัตรูทั่วไปล้ม 0.5 วิ"], ["แรงกดทับ", "ตีผลึกโล่และหอรบแรงขึ้น 30% ตีหัวหน้าและบอสแรงขึ้น 10%"], ["ฟาดซ้ำ", "ตีปกติมีโอกาส 10% ฟาดซ้ำทันทีฟรี (แรงครึ่งหนึ่ง)"]],
  vit: [["กายไม่ล้ม", "ไม่ช้าลงจากเวทน้ำแข็งและใยของศัตรู"], ["เลือดเหล็ก", "ฟื้นเลือด 0.5% ต่อวินาทีแม้กำลังสู้"], ["ปราการเนื้อ", "ดาเมจครั้งเดียวที่เกิน 20% ของเลือดสูงสุด ส่วนที่เกินลดลงครึ่ง"]],
  agi: [["ภาพติดตา", "แดชทิ้งภาพติดตาให้ศัตรูตีหลอก (ทุก 4 วิ)"], ["โลกเชื่องช้า", "ศัตรูง้างนานขึ้นอีก 15% หลบฉิวเฉียดแล้วตีครั้งถัดไปแรง +30%"], ["ก้าวไร้เงา", "แดชผ่านศัตรูทำดาเมจ 80% ของพลังโจมตี"]],
  int: [["จิตตั้งมั่น", "สกิลแรกหลังไม่ได้ร่ายมา 5 วิ แรงขึ้น 20%"], ["ธารมานาไหลกลับ", "สกิลที่โดนศัตรูคืนมานา 10% ของที่ใช้"], ["ร่ายซ้อน", "ทุกสกิลที่ 5 ไม่ใช้มานาและพักสั้นลงครึ่งหนึ่ง"]],
  per: [["ตาเห็นจุดอ่อน", "ศัตรูที่กำลังง้างมีจุดอ่อนเรืองแสง ตีตอนนั้นติดคริแน่นอน"], ["สัมผัสภัย", "วงเตือนของศัตรูอยู่นานขึ้นอีก 0.3 วิ"], ["นัยน์ตานักล่า", "ตีคริแล้วเป้ารับดาเมจ +8% นาน 3 วิ"]],
};
export const msOn = () => false;          // ขีดทะลุถอดออกแล้ว (ค่าโตเองตามเลเวล)
// สัดส่วนกายภาพของตีปกติตามอาชีพ (ที่เหลือเป็นเวท ได้จากสติปัญญา)
export const CLS_PH = { sword: 1, saber: 1, great: 1, shield: 1, fighter: 1, assassin: 1, bow: 0.8, mage: 0.2, healer: 0.3 };
// สัดส่วนกายภาพของสกิลประจำเผ่า [ร่างคน, ร่างแปลง]
export const NAT_PH = [[0.2, 0.2], [0.6, 0.6], [0.8, 0.8], [0.2, 0.2], [0.3, 0.3], [0.1, 0.1], [0.6, 0.8]];
// ผลของค่าสถานะทุกช่องทาง (ค่าเป็นสัดส่วน 0.1 = 10%) · ใช้ทั้งในเกมและในหน้าต่างสถานะ
export function statFx(st) {
  const V = k => (st && st[k]) || 0, str = V("str"), vit = V("vit"), agi = V("agi"), int = V("int"), per = V("per"), cv = (v, cap, K) => cap * v / (v + K);
  return {
    phys: 0.008 * str, mag: 0.008 * int,      // แยกขาด: พลัง = กายภาพ · สติปัญญา = เวท (สัดส่วนต่อเผ่าดู NAT_PH)
    kb: cv(str, 0.5, 200), sAtk: 0.002 * str + 0.002 * int,
    hp: 0.008 * vit, taken: cv(vit, 0.3, 300), cguard: cv(vit, 0.25, 300), sup: 0.004 * vit, sHp: 0.004 * vit,
    move: cv(agi, 0.4, 150), aspd: cv(agi, 0.4, 150), cast: cv(agi, 0.3, 150), dashCd: cv(agi, 0.4, 150), sSpd: cv(agi, 0.3, 150), dodge: cv(agi, 0.3, 300),
    react: cv(per, 0.4, 200), sight: cv(per, 0.5, 300), counter: cv(per, 0.2, 400), sense: cv(per, 0.6, 300),
    cd: 0, mp: 3 * int, mreg: 0.005 * int, dur: 0, cost: 0,
    crit: 0, cdmg: 0, rad: 0, stc: 0, gold: 0,
  };
}
export const TREE = {
  edge:  { name: "คมกล้า", branch: "สายคม", desc: "โจมตี +4% ต่อขั้น" },
  crit:  { name: "จุดตาย", branch: "สายคม", need: "edge", desc: "คริติคอล +3% ต่อขั้น" },
  exec:  { name: "ปลิดชีพ", branch: "สายคม", need: "crit", desc: "ศัตรูที่เลือดต่ำกว่า 30% โดนแรงขึ้น 10% ต่อขั้น" },
  skin:  { name: "ผิวเหล็ก", branch: "สายเกราะ", desc: "รับความเสียหายน้อยลง 4% ต่อขั้น" },
  leech: { name: "ดูดกลืน", branch: "สายเกราะ", need: "skin", desc: "ฟื้นเลือด 2% ของความเสียหายที่ทำ ต่อขั้น" },
  second:{ name: "ลมหายใจสุดท้าย", branch: "สายเกราะ", need: "leech", desc: "รอดจากการโจมตีถึงตาย 1 ครั้ง เหลือเลือด 30% (พัก 180/120/60 วินาที)" },
  haste: { name: "ร่ายไว", branch: "สายเวท", desc: "สกิลคลาสคูลดาวน์เร็วขึ้น 5% ต่อขั้น" },
  brew:  { name: "ปรุงยา", branch: "สายเวท", need: "haste", desc: "ยาฟื้นพลังแรงขึ้น 15% ต่อขั้น" },
  wise:  { name: "ปราชญ์", branch: "สายเวท", need: "brew", desc: "ประสบการณ์ +8% ต่อขั้น" },
};
// คลาสขั้นสูง: ร่างเลเวล 20 ขึ้นไปเลือกได้ 1 ใน 2 ต่อคลาส เลือกแล้วติดตัวผู้เล่นตลอดกับคลาสนั้น
const A = (name, desc, m) => ({ name, desc, ...m });
export const ADV = {
  sword:    [A("อัศวินดาบ", "โจมตี +15% ชีวิต +15%", { atk: 1.15, hp: 1.15 }), A("จอมดาบพเนจร", "โจมตี +30% เร็ว +8%", { atk: 1.3, speed: 1.08 })],
  saber:    [A("นักดาบสายลม", "เร็ว +15% คริติคอล +10%", { speed: 1.15, crit: 0.1 }), A("กระบี่ราชองครักษ์", "โจมตี +20% ชีวิต +10%", { atk: 1.2, hp: 1.1 })],
  great:    [A("ผู้ทลายกำแพง", "โจมตี +35%", { atk: 1.35 }), A("ยักษ์เหล็ก", "ชีวิต +30% รับความเสียหาย −10%", { hp: 1.3, taken: 0.9 })],
  shield:   [A("ปราการ", "ชีวิต +35% รับความเสียหาย −15%", { hp: 1.35, taken: 0.85 }), A("อัศวินศักดิ์สิทธิ์", "ชีวิต +15% โจมตี +20%", { hp: 1.15, atk: 1.2 })],
  fighter:  [A("หมัดเทพ", "โจมตี +25% คริติคอล +8%", { atk: 1.25, crit: 0.08 }), A("นักสู้เหล็กไหล", "ชีวิต +25% เร็ว +8%", { hp: 1.25, speed: 1.08 })],
  bow:      [A("พรานเหยี่ยว", "คริติคอล +15% โจมตี +10%", { crit: 0.15, atk: 1.1 }), A("นักแม่นธนูหลวง", "โจมตี +28%", { atk: 1.28 })],
  mage:     [A("จอมเวท", "โจมตี +30% สกิลไวขึ้น 10%", { atk: 1.3, cd: 0.9 }), A("นักเวทศึก", "ชีวิต +30% โจมตี +12%", { hp: 1.3, atk: 1.12 })],
  healer:   [A("นักบุญ", "ชีวิต +25% สกิลไวขึ้น 20%", { hp: 1.25, cd: 0.8 }), A("ผู้พิพากษา", "โจมตี +30%", { atk: 1.3 })],
  assassin: [A("เงามรณะ", "คริติคอล +20%", { crit: 0.2 }), A("นักฆ่าพายุ", "เร็ว +12% โจมตี +18%", { speed: 1.12, atk: 1.18 })],
};
export const ADV_LVL = 20, ADV_LV2 = 50, ADV_LV3 = 100, LV_CAP = 300;
// เลื่อนขั้นต่อ: ขั้น 2 (เลเวล 50) และขั้น 3 (เลเวล 100) แตกต่อจากสายที่เลือกในขั้นแรก · [อาชีพ] = [[สาย 1 ขั้น 2, ขั้น 3], [สาย 2 ขั้น 2, ขั้น 3]]
const NAMES2 = {
  sword:    [["แม่ทัพดาบ", "ขุนศึกดาบสุริยัน"], ["นักดาบไร้เงา", "ปรมาจารย์ดาบพันคม"]],
  saber:    [["กระบี่วายุ", "เทพกระบี่พายุคลั่ง"], ["องครักษ์เงาจันทร์", "แม่ทัพกระบี่ราชวัง"]],
  great:    [["ผู้ทลายป้อม", "ผู้ผ่าภูผา"], ["ยักษ์ทองแดง", "ยักษ์นิรันดร์"]],
  shield:   [["กำแพงมีชีวิต", "ปราการพันปี"], ["อัศวินแสงอรุณ", "ผู้พิทักษ์แห่งรุ่งอรุณ"]],
  fighter:  [["หมัดอัสนี", "หมัดฟ้าถล่ม"], ["กายวชิระ", "ร่างเพชรอมตะ"]],
  bow:      [["พรานอินทรี", "พรานเทพนภา"], ["ธนูพันลูก", "ธนูพิฆาตดารา"]],
  mage:     [["มหาเวท", "จอมปราชญ์อัคนีดารา"], ["เวทศึกเหล็ก", "ขุนพลมนตรา"]],
  healer:   [["มหานักบุญ", "ผู้ประทานชีวิต"], ["ผู้พิพากษาสวรรค์", "ตุลาการแห่งแสง"]],
  assassin: [["เงาไร้เสียง", "มัจจุราชเงา"], ["พายุใบมีด", "เทพพายุสังหาร"]],
};
// สกิลอาชีพร่างใหม่ตามขั้น: ขั้น 2 แรงขึ้น วงกว้างขึ้น · ขั้น 3 เพิ่มคลื่นพลังซ้ำหลังร่าย (ท่าไม้ตาย)
export const CLS_EVO = {
  sword: ["พายุฟันหมุน", "วงจักรพันดาบ"], saber: ["แทงทะลวงสายฟ้า", "ประกายกระบี่พันลี้"], great: ["ผ่าปฐพีแยก", "ทลายพสุธา"],
  shield: ["โล่ศิลาเหล็ก", "ป้อมปราการแสง"], fighter: ["หมัดทะลวงอัสนี", "หมัดฟ้าถล่มดิน"], bow: ["ห่าธนูห้าดอก", "ฝนธนูดารา"],
  mage: ["ระเบิดเวทคู่", "อุกกาบาตมนตรา"], healer: ["ฟื้นพลังศักดิ์สิทธิ์", "พรแห่งชีวิต"], assassin: ["พริบตาเงา", "พริบตามรณะ"], dual: ["กากบาทพายุ", "กากบาทพันคม"],
};
const KDESC = { atk: "โจมตี", hp: "ชีวิต", speed: "เร็ว", crit: "คริติคอล", taken: "รับความเสียหาย", cd: "สกิลไวขึ้น" };
function tierOf(m, k) {                                  // ขั้นถัดไปได้ค่าตามธีมเดิมของสาย ขั้น 2 = 80% ขั้น 3 = 120% ของขั้นแรก
  const o = {}, d = [];
  for (const key in m) {
    if (!KDESC[key]) continue;
    if (key === "crit") { o.crit = +(m.crit * k).toFixed(3); d.push(`${KDESC.crit} +${Math.round(o.crit * 100)}%`); }
    else if (key === "taken" || key === "cd") { o[key] = +(1 - (1 - m[key]) * k).toFixed(3); d.push(key === "cd" ? `${KDESC.cd} ${Math.round((1 - o[key]) * 100)}%` : `${KDESC.taken} −${Math.round((1 - o[key]) * 100)}%`); }
    else { o[key] = +(1 + (m[key] - 1) * k).toFixed(3); d.push(`${KDESC[key]} +${Math.round((o[key] - 1) * 100)}%`); }
  }
  return { o, d: d.join(" ") };
}
export const ADV2 = {};
for (const cls in NAMES2) ADV2[cls] = NAMES2[cls].map((pair, b) => pair.map((name, t) => {
  const base = ADV[cls][b], { o, d } = tierOf(base, t ? 1.2 : 0.8);
  return { ...o, name, desc: `${d} · สกิลอาชีพเป็น "${CLS_EVO[cls][t]}"${t ? " มีคลื่นพลังซ้ำ" : ""}` };
}));
export const advTier = (bag, cls) => { const h = H(bag); return !h.adv[cls] ? 0 : Math.max(1, Math.min(3, (h.adt && h.adt[cls]) || 1)); };
export const advNext = (bag, cls) => { const h = H(bag), t = advTier(bag, cls); return t >= 1 && t < 3 && ADV2[cls] ? ADV2[cls][h.adv[cls] - 1][t - 1] : null; };
export const advNextLv = t => (t === 1 ? ADV_LV2 : t === 2 ? ADV_LV3 : ADV_LVL);
export const advName = (bag, cls) => { const h = H(bag), t = advTier(bag, cls); return !t ? "" : t === 1 || !ADV2[cls] ? ADV[cls][h.adv[cls] - 1].name : ADV2[cls][h.adv[cls] - 1][t - 2].name; };
// สกิลอาชีพที่ใช้จริงตามขั้น (ฟื้น/ตั้งโล่ขึ้นน้อยกว่าสกิลโจมตี)
export function clsSkill(bag, cls) {
  const base = (CLASSES[cls] || CLASSES.sword).skill, t = bag ? advTier(bag, cls) : 0; if (t < 2) return base;
  const soft = base.type === "heal" || base.type === "guard", k = t === 2 ? (soft ? 1.12 : 1.3) : (soft ? 1.25 : 1.6);
  return { ...base, name: CLS_EVO[cls] ? CLS_EVO[cls][t - 2] : base.name, power: +(base.power * k).toFixed(3), radius: +(base.radius * (t === 2 ? 1.15 : 1.3)).toFixed(2), cd: +(base.cd * (t === 3 ? 0.85 : 1)).toFixed(2), tier: t };
}
export const SETS = [
  { name: "นักล่าเงา", desc: "คริติคอล +8% (2 ชิ้น) / +16% (3 ชิ้น)", crit: 0.08 },
  { name: "ผู้พิทักษ์", desc: "รับความเสียหาย −10% (2 ชิ้น) / −20% (3 ชิ้น)", taken: 0.1 },
  { name: "จอมเวท", desc: "สกิลคลาสไวขึ้น 12% (2 ชิ้น) / 24% (3 ชิ้น)", cd: 0.12 },
  { name: "ราชันย์", desc: "โจมตีและชีวิต +6% (2 ชิ้น) / +12% (3 ชิ้น)", all: 0.06 },
];
export const GEMS = { atk: ["ทับทิม", "โจมตี"], hp: ["ไพลิน", "ชีวิต"], def: ["มรกต", "กันภัย"] };
export const MAX_UP = 10, UP_CHANCE = [1, 1, 1, 0.85, 0.7, 0.55, 0.45, 0.35, 0.25, 0.2];
export const upPrice = it => 15 * ((it.up || 0) + 1) * (it.q + 1) * rankK(it.q);
// ตีบวกมีผลจริง: ค่าของ +10%/ขั้น · อาวุธ +n ดาเมจผู้กล้า +3%/ขั้น · ชิ้นอื่นรวมกันชีวิตผู้กล้า +1%/ขั้น
export const UP_STAT = 0.1, UP_ATK = 0.03, UP_HP = 0.01, UP_SAFE = 8;      // ตั้งแต่ +8 พลาดแล้วลด 1 ขั้น (ใช้อัญมณี 1 เม็ดกันได้)
export const upHero = eq => { let atk = 0, hp = 0; for (const s in eq || {}) { const it = eq[s]; if (!it || !it.up) continue; if (s === "weapon") atk += it.up * UP_ATK; else if (s !== "off") hp += it.up * UP_HP; } return { atk, hp }; };
export const GEM_ATK = { weapon: 1, off: 1, gloves: 1 };     // ทับทิมให้โจมตีเฉพาะอาวุธและถุงมือ · ชิ้นอื่นนับเป็นไพลิน (ชีวิต)
const gemOf = it => (it.gem === "atk" && it.slot && !GEM_ATK[it.slot] ? "hp" : it.gem);
export const gemBonus = (it, key) => (gemOf(it) !== key ? 0 : key === "atk" ? 3 + Math.round((it.lvl || 1) * 0.8) : key === "hp" ? 15 + (it.lvl || 1) * 4 : 2 + Math.round((it.lvl || 1) * 0.4));
export const itemStat = (it, key) => Math.round((it[key] || 0) * (1 + UP_STAT * (it.up || 0)) * wlK(it)) + gemBonus(it, key);     // ตีบวก +10%/ขั้น · เลเวลอาวุธ +3%/เลเวล

export const ACH = [
  { id: "k1", name: "นักล่าฝึกหัด", desc: "ล่าสัตว์ประหลาด 25 ตัว", ok: h => h.kills >= 25 },
  { id: "k2", name: "ผู้กวาดล้าง", desc: "ล่าสัตว์ประหลาด 300 ตัว", ok: h => h.kills >= 300 },
  { id: "k3", name: "หายนะของฝูงอสูร", desc: "ล่าสัตว์ประหลาด 1500 ตัว", ok: h => h.kills >= 1500 },
  { id: "e1", name: "ผู้ล้มจ่าฝูง", desc: "ล้มตัวหัวหน้า 10 ตัว", ok: h => h.elites >= 10 },
  { id: "e2", name: "เพชฌฆาตจ่าฝูง", desc: "ล้มตัวหัวหน้า 80 ตัว", ok: h => h.elites >= 80 },
  { id: "b1", name: "ผู้พิชิตถ้ำ", desc: "ล้มผู้เฝ้าดันเจี้ยน 1 ตน", ok: h => h.bosses >= 1 },
  { id: "b2", name: "จ้าวแห่งใต้พิภพ", desc: "ล้มผู้เฝ้าดันเจี้ยน 12 ตน", ok: h => h.bosses >= 12 },
  { id: "f1", name: "ผู้หยั่งลึก", desc: "ผ่านดันเจี้ยนถึงชั้น 5", ok: h => h.floors >= 5 },
  { id: "g1", name: "เศรษฐีนักล่า", desc: "ได้ทองจากการล่ารวม 2000", ok: h => h.goldWon >= 2000 },
  { id: "u1", name: "ช่างตีบวก", desc: "ตีบวกของถึง +5", ok: h => h.maxUp >= 5 },
  { id: "u2", name: "ผู้ครอบครองของ +10", desc: "ตีบวกของถึง +10", ok: h => h.maxUp >= 10 },
  { id: "q1", name: "คนของสมาคม", desc: "ทำภารกิจสมาคมสำเร็จ 10 ครั้ง", ok: h => h.quests >= 10 },
  { id: "r1", name: "นักล่าระดับ B", desc: "ขึ้นถึงระดับ B", ok: h => rankOf(h) >= 3 },
  { id: "r2", name: "นักล่าระดับ S", desc: "ขึ้นถึงระดับ S", ok: h => rankOf(h) >= 5 },
  { id: "a1", name: "ผู้ก้าวข้ามขีดจำกัด", desc: "เลือกคลาสขั้นสูง", ok: h => Object.keys(h.adv).length >= 1 },
  { id: "l1", name: "ผู้ตื่นรู้", desc: "เลเวลอัปรวม 30 ครั้ง", ok: h => h.lvls >= 30 },
  { id: "w_blood", name: "ผู้พิชิตจันทร์เลือด", desc: "กิจกรรมจันทร์เลือดถึงขั้นทอง", ok: h => (h.wkt || []).includes("blood") },
  { id: "w_ice", name: "ผู้ฝ่ายุคน้ำแข็ง", desc: "กิจกรรมยุคน้ำแข็งถึงขั้นทอง", ok: h => (h.wkt || []).includes("ice") },
  { id: "w_orc", name: "ผู้หยุดทัพออร์ก", desc: "กิจกรรมออร์กบุกทั้งทวีปถึงขั้นทอง", ok: h => (h.wkt || []).includes("orc") },
  { id: "w_harvest", name: "เจ้าแห่งเทศกาล", desc: "เทศกาลเก็บเกี่ยวถึงขั้นทอง", ok: h => (h.wkt || []).includes("harvest") },
  { id: "w_arcane", name: "ผู้ขี่พายุเวท", desc: "กิจกรรมพายุเวทถึงขั้นทอง", ok: h => (h.wkt || []).includes("arcane") },
];

export function H(bag) {
  if (!bag.h) bag.h = { cb: 1 };                    // กระเป๋าใหม่ไม่มีสิทธิ์รับของชดเชยการรีเซ็ตโลก (เฉพาะผู้เล่นที่มีความก้าวหน้าอยู่ก่อน)
  const h = bag.h, d = { rep: 0, kills: 0, elites: 0, bosses: 0, floors: 0, goldWon: 0, maxUp: 0, lvls: 0, quests: 0, gems: 0, title: "" };
  for (const k in d) if (h[k] === undefined) h[k] = d[k];
  if (!h.st || h.st.int === undefined) h.st = { str: 0, vit: 0, agi: 0, int: 0, per: 0 }; if (h.stv !== 3 && h.stv !== 4 && h.stv !== 5 && h.stv !== 6) h.stv = 3;
  if (h.stv === 3) { h.stv = 4; const old = (h.lvls || 0) * 3 + (h.bonus || 0); h.st = { str: 0, vit: 0, agi: 0, int: 0, per: 0 }; h.bonus = Math.floor(old / 3); if (old > 0) h.stNw = 1; delete h.frR; }
  if (h.stv === 4) { h.stv = 5; const st = h.st; if (st.str + st.vit + st.agi + st.int + st.per > 0) { h.frR = 1; h.stNw = 2; } }      // แยกพลัง/สติปัญญา + ว่องไวคุ้มขึ้น: ใครลงแต้มไว้แล้วได้ล้างฟรี 1 ครั้ง     // ระบบค่าสถานะแบบต้นฉบับ: คืนแต้มทั้งหมด ชดเชยแต้มอิสระ 1 ใน 3 ของที่เคยได้ if (h.rep !== undefined && !Number.isFinite(h.rep)) h.rep = 0; if (h.repFix !== 2) { h.repFix = 2; const est = (h.kills || 0) + (h.elites || 0) * 4 + (h.bosses || 0) * 25; if (est > (h.rep || 0) && (h.rep || 0) < 3000) h.rep = Math.max(h.rep || 0, est); }      // แต้มสมาคมหายจากบัคปาร์ตี้อีเวนต์: กู้คืนอย่างน้อยเท่าที่ได้จากการล่า
  if (h.stv === 5) { h.stv = 6; const L = Math.max(0, Math.floor(h.lvls || 0)); if (L > 0) { for (const k of ["str", "vit", "agi", "int", "per"]) h.st[k] = (h.st[k] || 0) + L; h.frR = 1; h.stNw = 3; } }      // กลับมาลงแต้มเอง: ค่าที่ได้จากเลเวลเดิมกลายเป็นแต้มที่ลงไว้แล้ว (พลังเท่าเดิม) + ล้างแต้มฟรี 1 ครั้ง
  for (const k of ["lvls", "bonus"]) if (h[k] !== undefined && !Number.isFinite(h[k])) h[k] = 0; for (const k in h.st) if (!Number.isFinite(h.st[k])) h.st[k] = 0;
  { const l = statLeft(h); if (l < 0) h.bonus = (h.bonus || 0) - l; }                // แต้มติดลบ (เซฟย้อน/ค่าเพี้ยน): เติมแต้มพิเศษให้พอดี ไม่ริบค่าที่ลงไปแล้ว
  if (!h.sk) h.sk = {}; if (!h.adv) h.adv = {}; if (!h.got) h.got = []; if (!h.q) h.q = { day: -1, list: [] };
  if (h.cls2 === "dual") delete h.cls2;              // อาชีพดาบคู่ยุบแล้ว (รอบ 6A-1): อาวุธรองที่เป็นดาบคู่ให้เลือกใหม่
  return h;
}
// ร่างที่เคยเป็นดาบคู่เลือกสายใหม่: ย้ายความคืบหน้าของดาบคู่ (เลื่อนขั้น ความชำนาญ) ไปสายใหม่ ถ้าสายนั้นยังไม่มีของตัวเอง
export function takeDual(h, cls) {
  if (!h || !cls || cls === "dual") return;
  if (h.adv && h.adv.dual && !h.adv[cls]) { h.adv[cls] = h.adv.dual; if (h.adt && h.adt.dual) h.adt[cls] = h.adt.dual; }
  if (h.wm && h.wm.dual) h.wm[cls] = Math.max(Number(h.wm[cls]) || 0, Number(h.wm.dual) || 0);
  if (h.adv) delete h.adv.dual; if (h.adt) delete h.adt.dual; if (h.wm) delete h.wm.dual; if (h.ws) delete h.ws.dual; if (h.wb) delete h.wb.dual;
}
export const rankOf = h => { let r = 0; for (let i = 0; i < HRANK_REP.length; i++) if (h.rep >= HRANK_REP[i]) r = i; return r; };
export const statLeft = h => Math.max(0, Math.floor(h.lvls || 0)) * STAT_PER_LV + rankOf(h) * 5 + (h.bonus || 0) - (h.st.str + h.st.vit + h.st.agi + h.st.int + h.st.per);
// แต้มแผนภูมิวิญญาณ: ทุก 2 เลเวล · ระดับนักล่า · เลื่อนขั้นอาชีพ 2/3 · หอคอยชั้น 50/100/150/200 · ปราบบอสเรดครั้งแรก
const advPts = h => { const t = Math.max(1, ...Object.values(h.adt || {}).map(Number).filter(x => x > 0)); return t >= 3 ? 6 : t >= 2 ? 3 : 0; };
const bits = v => { let n = 0; for (let i = 0; i < 8; i++) if (v & (1 << i)) n++; return n; };
export const soulPts = h => Math.floor((h.lvls || 0) / 2) + rankOf(h) * 2 + advPts(h) + 2 * Math.min(4, Math.max(Math.floor(Math.min(200, towerDone(h)) / 50), Math.floor((h.gates || 0) / 10))) + 2 * bits(h.rd || 0);
export const skillLeft = h => soulPts(h) - spentAll(ranks(h));

/* ---------- สกิลกดใช้: ต้องปลดล็อกทีละช่อง แล้วฝึกระดับ 1 ถึง 5 ---------- */
// ช่อง 0..2 = สกิลประจำสาย · ช่อง 3 = สกิลอาชีพ · ปลดแล้วติดตัวผู้เล่นข้ามร่าง
const towerDone = (h, n) => Math.max(h.tower || 1, ((n && n.tower) || 0) + 1) - 1;
export const AS_REQ = {
  3: { lvl: 1, text: "ได้ตั้งแต่เริ่มเล่น", have: () => [1, 1] },      // สกิลอาชีพมีให้ใช้ตั้งแต่แรก ผู้เล่นใหม่จะได้ไม่เจอปุ่มล็อกทั้งแถว
  0: { lvl: 8, text: "ล้มตัวหัวหน้า 3 ตัว", have: h => [h.elites, 3] },
  1: { lvl: 16, text: "ปิดเกต 1 ครั้ง", have: (h, n) => [towerDone(h, n) >= 5 ? 1 : (h.gates || 0) + (n ? n.gatesWon || 0 : 0), 1] },      // เดิม: ผ่านหอคอยชั้น 5 (คนที่ผ่านแล้วยังนับ)
  2: { lvl: 26, text: "ปิดเกต 1 ครั้ง หรือร่วมปราบบอสโลก 1 ครั้ง", have: (h, n) => [(h.gates || 0) + (n ? (n.gatesWon || 0) + (n.bossKills || 0) : 0), 1] },
};
export const AS_ORDER = [3, 0, 1, 2], AS_MAX = 5;
// ความชำนาญ: ระดับขึ้นจากการใช้สกิลใส่ศัตรูจริง · ระดับ 3 ขึ้นไปต้องมีตำราไว้ทะลวงขั้น
const AS_USE = [0, 0, 30, 100, 240, 500], AS_BK = [0, 0, 0, 1, 1, 2];   // จำนวนครั้งสะสมที่ต้องใช้ และตำราที่ต้องจ่ายเพื่อขึ้นถึงระดับนั้น
export const asLv = (bag, i) => { const h = bag.h; return (h && h.as && h.as[i]) || 0; };
export const asPow = L => 0.6 + 0.1 * (L - 1), asCd = L => 1.3 - 0.075 * (L - 1);
const asx = (h, i) => { if (!h.asx) h.asx = {}; if (h.asx[i] === undefined) h.asx[i] = AS_USE[(h.as && h.as[i]) || 1]; return h.asx[i]; };
export const asProg = (bag, i) => { const h = H(bag), L = asLv(bag, i); return L && L < AS_MAX ? { have: Math.min(asx(h, i), AS_USE[L + 1]), need: AS_USE[L + 1], bk: AS_BK[L + 1] } : null; };
// ตรวจการปลดล็อก คืนช่องที่เพิ่งปลด · ผู้เล่นเก่า (ก่อนมีระบบนี้) ได้ช่องตามเลเวลทันทีโดยไม่ต้องทำบททดสอบ
export function asSync(bag, lvl, nat) {
  const h = H(bag), out = [];
  if (!h.as) { h.as = {}; if (h.lvls > 0 || h.kills > 0) { const L = Math.max(lvl, h.lvls + 1); for (const i of AS_ORDER) if (L >= AS_REQ[i].lvl) h.as[i] = 1; } }
  for (const i of AS_ORDER) { if (h.as[i]) continue; const q = AS_REQ[i], v = q.have(h, nat); if (lvl >= q.lvl && v[0] >= v[1]) { h.as[i] = 1; out.push(i); } }
  return out;
}
export function asUp(bag, i) {
  const h = H(bag), g = asProg(bag, i); if (!g || g.have < g.need || (h.books || 0) < g.bk) return false;
  h.books = (h.books || 0) - g.bk; h.as[i] = asLv(bag, i) + 1; return true;
}
// ใช้สกิลใส่ศัตรู 1 ครั้ง: ความชำนาญ +1 ถ้าครบและไม่ต้องใช้ตำราก็ขึ้นระดับเอง คืนระดับใหม่ (0 = ยังไม่ขึ้น)
export function asUse(bag, i) {
  const h = H(bag), L = asLv(bag, i); if (!L || L >= AS_MAX) return 0;
  const v = asx(h, i); h.asx[i] = v + 1; const g = asProg(bag, i);
  return g.have >= g.need && !g.bk && asUp(bag, i) ? L + 1 : 0;
}
// ล่าชนิดเดิมซ้ำในวันเดียวเกิน 100 ตัว (ในเกตไม่นับ) รางวัลเหลือครึ่ง
export const FATIGUE = 100;
export function tire(bag, kind, day) { const h = H(bag); if (!h.fat || h.fat.d !== day) h.fat = { d: day, k: {} }; h.fat.k[kind] = (h.fat.k[kind] || 0) + 1; return h.fat.k[kind] > FATIGUE ? 0.5 : 1; }
const sk = (h, id) => h.sk[id] || 0;
const setCount = bag => { const c = [0, 0, 0, 0]; for (const s in bag.eq || {}) { const it = bag.eq[s]; if (it && it.set !== undefined && (s !== "off" || bag.dw)) c[it.set]++; } return c; };
const setK = (bag, i) => { const c = setCount(bag)[i]; return c >= 3 ? 2 : c >= 2 ? 1 : 0; };
export const setsWorn = bag => setCount(bag).map((c, i) => (c >= 2 ? `${SETS[i].name} ${c} ชิ้น` : "")).filter(Boolean);
const adv = (h, cls) => (h.adv[cls] ? ADV[cls][h.adv[cls] - 1] : null);
export const ADV_ATK = 0.55;                          // โบนัสโจมตีจากคลาสขั้นสูงทุกขั้นรวมกัน คิด 55%
function advSum(h, cls) {                              // รวมค่าทุกขั้นที่เลื่อนแล้ว (บวกกันก่อนแล้วค่อยคูณ)
  const a = adv(h, cls); if (!a) return {};
  const t = Math.min(3, (h.adt && h.adt[cls]) || 1), all = [a]; for (let i = 0; i < t - 1 && ADV2[cls]; i++) all.push(ADV2[cls][h.adv[cls] - 1][i]);
  const o = { atk: 1, hp: 1, speed: 1, crit: 0, taken: 1, cd: 1 };
  for (const x of all) { if (x.atk) o.atk += x.atk - 1; if (x.hp) o.hp += x.hp - 1; if (x.speed) o.speed += x.speed - 1; if (x.crit) o.crit += x.crit; if (x.taken) o.taken -= 1 - x.taken; if (x.cd) o.cd -= 1 - x.cd; }
  o.atk = 1 + (o.atk - 1) * ADV_ATK;
  return o;
}
export const advOf = (bag, cls) => adv(H(bag), cls);

// ตัวคูณทั้งหมดที่ตัวเกมหลักเรียกใช้
export function mods(bag, cls) {
  const h = H(bag), a = advSum(h, cls), ach = Math.min(16, h.got.length) * 0.005, king = setK(bag, 3) * SETS[3].all;
  // โบนัสทุกแหล่งบวกรวมกันก่อนแล้วค่อยคูณครั้งเดียว (เดิมคูณทบกันทุกชั้นจนพลังพุ่งเกินสัตว์ประหลาด)
  const F = statFx(stEff(h)), G = gearBonus(bag);          // F = ผลค่าสถานะ · G = ค่าเสริมและคุณสมบัติพิเศษจากอุปกรณ์ตามแรงค์
  const S = soulFx(h), P = k => (S[k] || 0) / 100, r = S.r, R = id => srk(r, id);     // แผนภูมิวิญญาณ
  return {
    atk: 1 + P("atk") + ((a.atk || 1) - 1) + king + ach + 0.02 * rankOf(h) + G.atk / 100,
    hp: 1 + F.hp + ((a.hp || 1) - 1) + king + ach + G.hpp / 100 + P("hp"),
    speed: Math.max(0.5, 1 + F.move + ((a.speed || 1) - 1) + G.swift / 100 + P("spd")),
    crit: Math.max(0, Math.min(0.4, F.crit + (a.crit || 0) + setK(bag, 0) * SETS[0].crit + G.crit / 100 + Math.max(0, P("crit"))) + Math.min(0, P("crit"))),
    critMul: Math.min(2.2, Math.min(2.0, 1.5 + F.cdmg + G.cdmg / 100) + P("cdmg")),
    exec: 1 + 0.06 * R("exec"),
    taken: Math.max(0.6, 1 - F.taken - P("dr") - (1 - (a.taken || 1)) - setK(bag, 1) * SETS[1].taken - G.tough / 100),
    leech: P("leech") * (R("kBlood") ? 2 : 1) + G.leech / 100,
    cd: Math.max(0.5, 1 - F.cd - P("cd") - (1 - (a.cd || 1)) - setK(bag, 2) * SETS[2].cd - G.haste / 100 - (G.sp.focus || 0)),
    skill: 1 + P("sp") * 0.5, phys: F.phys, mag: F.mag, F, atkSpd: 1 + F.aspd,
    potion: 1 + P("pot"), xp: 1 + P("xp") + G.xp / 100, gold: 1 + F.gold + G.gold / 100 + P("gold"), sp: G.sp,
    second: R("second") ? [0, 180, 120, 60][Math.min(3, R("second"))] : 0,
    boss: 1 + P("boss"), loot: 1 + P("loot"), mount: 1 + P("mount"), ahp: Math.max(0.3, 1 + P("ahp")), aatk: 1 + P("aatk") + F.sAtk, aspd: 1 + P("aspd") + F.sSpd, so: S,
  };
}

/* ---------- ภารกิจสมาคมรายวัน + ค่าหัว ---------- */
const KINDS = ["slime", "wolf", "goblin", "skeleton", "golem"];
export const bountyKind = (seed, day) => KINDS[Math.floor(hash(day, 91, seed) * KINDS.length)];
export function quests(bag, seed, t) {
  const h = H(bag), day = Math.floor(t / CFG.DAY);
  if (h.q.day !== day) {
    const r = rankOf(h), list = [];
    for (let i = 0; i < 3; i++) {
      const v = hash(day, i, seed + 5), ty = ["kill", "kind", "elite", "gold", "boss"][(Math.floor(hash(day, 9, seed + 5) * 4) + i) % (r >= 1 ? 5 : 4)];
      const need = ty === "kill" ? 8 + r * 4 + Math.floor(v * 6) : ty === "kind" ? 4 + r * 2 + Math.floor(v * 3) : ty === "elite" ? 1 + Math.floor(r / 2) + Math.floor(v * 2) : ty === "gold" ? 40 + r * 40 + Math.floor(v * 40) : 1;
      const kind = KINDS[Math.floor(v * KINDS.length)];
      list.push({ ty, kind, need, have: 0, done: 0, gold: 0, rep: ty === "boss" ? 60 : ty === "elite" ? 40 : 25 });
    }
    h.q = { day, list };
  }
  return h.q.list;
}
export const questText = q => (q.ty === "kill" ? `ล่าสัตว์ประหลาด ${q.need} ตัว` : q.ty === "kind" ? `ล่า${MONSTERS[q.kind].name} ${q.need} ตัว` : q.ty === "elite" ? `ล้มตัวหัวหน้า ${q.need} ตัว` : q.ty === "gold" ? `หาทองจากการล่า ${q.need}` : "ล้มผู้เฝ้าดันเจี้ยน 1 ตน");
export function claimQuest(bag, i) {
  const h = H(bag), q = h.q.list[i]; if (!q || q.done || q.have < q.need) return null;
  q.done = 1; h.rep += q.rep; h.quests++;
  if (!h.q.all && h.q.list.every(x => x.done)) { h.q.all = 1; h.bonus = (h.bonus || 0) + 3; q.all = 1; }   // ทำภารกิจประจำวันครบ 3 อย่าง: แต้มสถานะพิเศษ 1 แต้ม
  return q;
}
// เรียกเมื่อสัตว์ประหลาดตาย คืนแต้มสมาคมที่ได้
export function onKill(bag, seed, t, m, gold, guardian, floor) {
  const h = H(bag), list = quests(bag, seed, t); let rep = m.elite ? 5 : 1;
  h.kills++; h.goldWon += gold; if (m.elite) h.elites++;
  if (guardian) { h.bosses++; h.floors = Math.max(h.floors, floor || 1); rep += 25; }
  const bounty = m.kind === bountyKind(seed, Math.floor(t / CFG.DAY)); if (bounty) rep += 2;
  for (const q of list) { if (q.done) continue; if (q.ty === "kill" || (q.ty === "kind" && q.kind === m.kind) || (q.ty === "elite" && m.elite) || (q.ty === "boss" && guardian)) q.have++; else if (q.ty === "gold") q.have += gold; }
  h.rep += rep; return { rep, bounty };
}
// ตรวจความสำเร็จใหม่ คืนรายชื่อที่เพิ่งได้
export function achieve(bag) { const h = H(bag), out = []; for (const a of ACH) if (!h.got.includes(a.id) && a.ok(h)) { h.got.push(a.id); out.push(a); if (!h.title) h.title = a.id; } return out; }
export const titleName = id => { const a = ACH.find(a => a.id === id); return a ? a.name : ""; };

/* ---------- คำสั่งฝั่งผู้เล่น (แก้ bag ตรง ๆ) ---------- */
export function addStat(bag, k) { const h = H(bag); if (!STATS[k] || statLeft(h) < 1 || false) return false; h.st[k]++; return true; }
export function learn(bag, id, nation) { const h = H(bag); soulOf(h); return soulLearn(h, id, (h.lvls || 0) + 1, soulPts(h), nation || 0); }
export function advanceUp(bag, cls, lvl) { const h = H(bag), t = advTier(bag, cls); if (!ADV2[cls] || t < 1 || t >= 3 || lvl < advNextLv(t)) return false; if (!h.adt) h.adt = {}; h.adt[cls] = t + 1; return true; }
export function advance(bag, cls, lvl, i) { const h = H(bag); if (!ADV[cls] || h.adv[cls] || lvl < ADV_LVL || !(i === 0 || i === 1)) return false; h.adv[cls] = i + 1; return true; }
// guard = ใช้อัญมณี 1 เม็ดกันลดขั้นตอนพลาด (มีผลเฉพาะ +8 ขึ้นไป) · คืน { ok, win, up, drop, cost }
export function upgrade(bag, it, roll, guard) {
  const h = H(bag), up = it.up || 0; if (up >= MAX_UP) return { ok: false, error: "ตีบวกถึงขีดสุดแล้ว" };
  const c = upPrice(it); if (bag.gold < c) return { ok: false, error: `ต้องใช้ทอง ${c}` };
  const g = guard && up >= UP_SAFE; if (g && !(h.gems >= 1)) return { ok: false, error: "อัญมณีไม่พอสำหรับกันลดขั้น" };
  bag.gold -= c; if (g) h.gems--;
  if (roll < UP_CHANCE[up]) { it.up = up + 1; h.maxUp = Math.max(h.maxUp || 0, it.up); return { ok: true, win: true, up: it.up, cost: c }; }
  const drop = up >= UP_SAFE && !g; if (drop) it.up = up - 1;
  return { ok: true, win: false, up: it.up || 0, drop, cost: c };
}
export function socket(bag, it, key) { const h = H(bag); if (!GEMS[key] || h.gems < 1) return false; h.gems--; it.gem = key; return true; }
export const RESET_G = 100, resetCost = bag => RESET_G * feeK(bag);
export const reset = bag => { const h = H(bag); if (!h.frR && bag.gold < resetCost(bag)) return false; if (h.frR) h.frR = 0; else bag.gold -= resetCost(bag); h.st = { str: 0, vit: 0, agi: 0, int: 0, per: 0 }; return true; };
// ลงแต้มหลายค่าพร้อมกัน (หน้าต่างสถานะ: กด + ไว้ก่อนแล้วยืนยัน) · ถ้าแต้มไม่พอไม่ลงเลย
export function addStats(bag, add) { const h = H(bag); let n = 0; for (const k in add) { if (!STATS[k] || !(add[k] >= 0) || add[k] !== Math.floor(add[k])) return false; n += add[k]; } if (n < 1 || n > statLeft(h)) return false; for (const k in add) h.st[k] += add[k]; return true; }
