// อุปกรณ์แบ่งตามแรงค์ E D C B A S
// แรงค์กำหนด: ความแรงของค่าพลังหลัก · จำนวนค่าเสริมสุ่ม (0-3) · คุณสมบัติพิเศษประจำประเภท (A ขั้นหนึ่ง S ขั้นสอง)
// ไฟล์นี้ไม่ใช้ DOM: ตัวจำลอง เซิร์ฟเวอร์ และหน้าจอใช้ร่วมกันได้
import { rankK } from "./price.js";
import { elSync } from "./blade.js";
import { perkFx, cleanWl } from "./wlevel.js";

export const RANKS = [
  { id: "E", word: "ธรรมดา",   color: "#b8b2a0", k: 1,   subs: 0, rf: 0.8 },
  { id: "D", word: "ดี",       color: "#7ddc6a", k: 1.6, subs: 1, rf: 1 },
  { id: "C", word: "หายาก",    color: "#5fb4ff", k: 2.4, subs: 2, rf: 1.25 },
  { id: "B", word: "ยอดเยี่ยม", color: "#b98cff", k: 3.1, subs: 2, rf: 1.55 },
  { id: "A", word: "ตำนาน",    color: "#ffb23a", k: 3.8, subs: 3, rf: 1.9 },
  { id: "S", word: "เทพ",      color: "#ff4f5e", k: 5,   subs: 3, rf: 2.4 },
];
export const RANK_MAX = RANKS.length - 1;
export const rankName = q => `${RANKS[q] ? RANKS[q].id : "E"}`;

// คุณสมบัติพิเศษ: v[0] = แรงค์ A, v[1] = แรงค์ S
const pct = v => `${Math.round(v * 1000) / 10}%`;
export const SPECIALS = {
  bleed:  { name: "คมโลหิต",     v: [0.3, 0.5],     text: v => `ฟันแล้วศัตรูเลือดไหล 3 วินาที เสียหายรวม ${pct(v)} ของแรงฟัน` },
  cleave: { name: "ผ่าเกราะ",     v: [0.2, 0.35],    text: v => `แรงขึ้น ${pct(v)} ใส่หัวหน้า บอส และสิ่งก่อสร้าง` },
  reach:  { name: "ทะลวงแนว",    v: [0.25, 0.4],    text: v => `ระยะโจมตีปกติไกลขึ้น ${pct(v)}` },
  twin:   { name: "ลูกซ้อน",      v: [0.15, 0.25],   text: v => `โอกาส ${pct(v)} โจมตีปกติซ้ำอีกครั้ง (แรง 60%)` },
  flow:   { name: "ธารมานา",     v: [0.15, 0.25],   text: v => `สกิลใช้มานาน้อยลง ${pct(v)}` },
  regen:  { name: "พลังพฤกษา",   v: [0.01, 0.018],  text: v => `ฟื้นชีวิต ${pct(v)} ของชีวิตสูงสุดทุกวินาที` },
  thorns: { name: "หนามเหล็ก",   v: [0.3, 0.5],     text: v => `สะท้อน ${pct(v)} ของดาเมจที่โดนกลับใส่ผู้ตี` },
  blood:  { name: "กระหายเลือด", v: [0.03, 0.05],   text: v => `ติดคริติคอลแล้วฟื้นชีวิต ${pct(v)} ของชีวิตสูงสุด` },
  ward:   { name: "พรผู้พิทักษ์", v: [45, 30],       text: v => `ชีวิตต่ำกว่า 30% ได้โล่ลดดาเมจ 80% นาน 3 วินาที (ทุก ${v} วินาที)` },
  focus:  { name: "จิตสงบ",      v: [0.08, 0.14],   text: v => `คูลดาวน์สกิลลดลง ${pct(v)}` },
  combo:  { name: "หมัดพายุ",    v: [2, 3],         text: v => `โจมตีปกติครั้งที่ 4 แรง ×${v}` },
  dodge:  { name: "ก้าวสายลม",   v: [0.08, 0.14],   text: v => `โอกาส ${pct(v)} หลบการโจมตีของศัตรูได้ทั้งหมด` },
  fang:   { name: "คมคู่",        v: [0.25, 0.45],   text: v => `ถือสองมือ: มือรองฟันแรงขึ้น ${pct(v)}` },
};

// 12 ประเภท (ลำดับตรงกับ WTYPES ใน config.js และไอคอนใน gearart.js) · ชื่อของแต่ละแรงค์ E..S
export const TYPES = [
  { slot: "weapon", name: "ดาบ",      atk: 2,             sp: "bleed",  names: ["ดาบสนิม", "ดาบเหล็ก", "ดาบคมกริบ", "ดาบอาคม", "ดาบราชันย์", "ดาบสุริยคราส"] },
  { slot: "weapon", name: "ขวาน",     atk: 2.3,           sp: "cleave", names: ["ขวานตัดไม้", "ขวานศึก", "ขวานผ่าศิลา", "ขวานเลือดคลั่ง", "ขวานยักษ์ภูผา", "ขวานพิฆาตดารา"] },
  { slot: "weapon", name: "หอก",      atk: 1.7, def: 0.5, sp: "reach",  names: ["หอกไม้ไผ่", "หอกทหาร", "หอกปลายเงิน", "หอกวายุ", "หอกมังกรเหิน", "หอกทะลวงฟ้า"] },
  { slot: "weapon", name: "ธนู",      atk: 1.8, hp: 3,    sp: "twin",   names: ["ธนูไม้", "ธนูพราน", "ธนูเขาสัตว์", "ธนูเงาจันทร์", "ธนูอินทรีทอง", "ธนูดาวตก"] },
  { slot: "weapon", name: "คทา",      atk: 1.6, hp: 5,    sp: "flow",   names: ["ไม้เท้าเก่า", "คทาฝึกหัด", "คทาผลึก", "คทาวิญญาณ", "คทาจอมปราชญ์", "คทาห้วงจักรวาล"] },
  { slot: "armor",  name: "เกราะเบา",  def: 0.6, hp: 6,    sp: "regen",  names: ["เสื้อหนังขาด", "เกราะหนังฟอก", "เกราะหนังหมาป่า", "เกราะเกล็ดพราย", "เกราะหนังพยัคฆ์", "อาภรณ์พฤกษาเทพ"] },
  { slot: "armor",  name: "เกราะหนัก", def: 1, hp: 3.5,    sp: "thorns", names: ["เกราะสังกะสี", "เกราะเหล็ก", "เกราะเหล็กกล้า", "เกราะอัศวินดำ", "เกราะผู้พิทักษ์", "เกราะเทพสงคราม"] },
  { slot: "charm",  name: "แหวน",     atk: 0.8, hp: 4,    sp: "blood",  names: ["แหวนทองแดง", "แหวนเงิน", "แหวนทับทิม", "แหวนโลหิต", "แหวนราชวงศ์", "แหวนเจ้าชีวิต"] },
  { slot: "charm",  name: "สร้อย",    atk: 0.3, hp: 10,   sp: "ward",   names: ["สร้อยลูกปัด", "สร้อยเงิน", "จี้นิลกาฬ", "จี้ผู้พิทักษ์", "สร้อยเทวา", "ดวงใจนิรันดร์"] },
  { slot: "helm",   name: "หมวก",     def: 0.5, hp: 4,    sp: "focus",  names: ["หมวกหนัง", "หมวกเหล็ก", "หมวกนักรบ", "มาลัยปราชญ์", "มงกุฎเหล็กดำ", "มงกุฎจักรพรรดิ"] },
  { slot: "gloves", name: "ถุงมือ",    atk: 0.9, def: 0.2, sp: "combo",  names: ["ถุงมือผ้า", "ถุงมือหนัง", "สนับมือเหล็ก", "กำปั้นอัสนี", "กำปั้นพายุ", "หัตถ์เทพสายฟ้า"] },
  { slot: "boots",  name: "รองเท้า",   def: 0.3, hp: 5,    sp: "dodge",  names: ["รองเท้าฟาง", "รองเท้าหนัง", "รองเท้าเดินทาง", "รองเท้าเงาแมว", "รองเท้าสายลม", "ปีกเท้าเทพวายุ"] },
];
// ดาบสั้น (ประเภทที่ 12): ถือมือเดียวได้ทุกอาชีพ · สายดาบ กระบี่ แอสซาซินใส่ช่อง "มือรอง" ได้อีกเล่ม (ดาบก็ได้ ไม่ต้องเหมือนกัน) · ตกจากมอนเท่านั้น ไม่มีให้ตี
export const SHORT = 12;
TYPES.push({ slot: "weapon", name: "ดาบสั้น", atk: 1.35, sp: "fang", names: ["ดาบสั้นสนิม", "ดาบสั้นเหล็ก", "ดาบสั้นปีกนางแอ่น", "ดาบสั้นเงาอสนี", "ดาบสั้นเขี้ยวพยัคฆ์", "ดาบสั้นจันทราคราส"] });
export const isShort = it => !!it && it.slot === "weapon" && it.ty === SHORT;
export const offOK = it => !!it && it.slot === "weapon" && (it.ty === SHORT || it.ty === 0);     // ใส่มือรองได้: ดาบสั้นและดาบ
export const TYPES_OF = {}; TYPES.forEach((t, i) => { (TYPES_OF[t.slot] ||= []).push(i); });

// ค่าเสริมสุ่ม: base = ค่าที่แรงค์ D (ตัวคูณ rf ของแรงค์) · neg = แสดงเป็นลบ (ลดคูลดาวน์ ลดดาเมจที่รับ)
export const AFFIX = {
  atk:   { name: "โจมตี",        unit: "%", base: 3 },
  crit:  { name: "คริติคอล",     unit: "%", base: 2 },
  cdmg:  { name: "แรงคริติคอล",  unit: "%", base: 8 },
  leech: { name: "ดูดเลือด",      unit: "%", base: 1.5 },
  haste: { name: "คูลดาวน์สกิล",  unit: "%", base: 3, neg: true },
  mp:    { name: "มานาสูงสุด",    unit: "",  base: 8 },
  mpr:   { name: "ฟื้นมานา",      unit: "%", base: 10 },
  tough: { name: "ดาเมจที่รับ",   unit: "%", base: 2.5, neg: true },
  swift: { name: "ความเร็ว",      unit: "%", base: 3 },
  hpp:   { name: "ชีวิต",         unit: "%", base: 4 },
  gold:  { name: "ทองจากมอน",    unit: "%", base: 6 },
  xp:    { name: "ประสบการณ์",    unit: "%", base: 5 },
};
export const POOL = {
  weapon: ["atk", "crit", "cdmg", "leech"], helm: ["mp", "haste", "xp", "hpp"], armor: ["tough", "hpp", "mpr", "leech"],
  gloves: ["crit", "cdmg", "atk", "swift"], boots: ["swift", "tough", "gold", "hpp"], charm: ["mp", "mpr", "haste", "gold", "xp", "crit"],
};
// เพดานรวมจากของทุกชิ้น กันเอาของมาซ้อนจนเกินเกม
const CAP = { crit: 25, haste: 25, tough: 25, leech: 10, swift: 30, cdmg: 80, atk: 40, hpp: 40, mpr: 120, mp: 150, gold: 60, xp: 50 };
export const affixCap = (key, q) => Math.round(AFFIX[key].base * RANKS[q].rf * 1.15 * 10) / 10;     // ค่าสูงสุดที่สุ่มได้ (เซิร์ฟเวอร์ใช้ตรวจ)

export const rng = seed => { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const r1 = v => Math.round(v * 10) / 10;

// สุ่มค่าเสริมตามแรงค์ (ไม่ซ้ำชนิด)
export function rollAffixes(rand, slot, q, dsub = 0) {
  const pool = [...(POOL[slot] || POOL.charm)], out = {}, R = RANKS[q] || RANKS[0], n = Math.max(0, R.subs + dsub);
  for (let i = 0; i < n && pool.length; i++) {
    const k = pool.splice(Math.floor(rand() * pool.length) % pool.length, 1)[0];
    out[k] = Math.min(affixCap(k, q), Math.max(0.1, r1(AFFIX[k].base * R.rf * (0.85 + rand() * 0.3))));
  }
  return out;
}
export const spLv = it => (it && TYPES[it.ty] ? (it.q >= 5 ? 1 : it.q === 4 ? 0 : -1) : -1);
export const spOf = it => { const L = spLv(it); return L < 0 ? null : { id: TYPES[it.ty].sp, ...SPECIALS[TYPES[it.ty].sp], val: SPECIALS[TYPES[it.ty].sp].v[L], lv: L }; };

// อาวุธแต่ละแรงค์มี 5 แบบ: สมดุล (ชื่อเดิม) · สายพลัง · สายเทคนิค · สายคม · สายโลหิต (ชื่อตามประเภท × แรงค์ E..S)
// fix = ค่าเสริมที่ได้แน่นอน (นับรวมในจำนวนค่าเสริมของแรงค์ · แรงค์ E ก็ได้ 1 อย่าง)
export const VARIANT = [
  { name: "สมดุล", atk: 1, dsub: 0, desc: "ค่าพลังและค่าเสริมตามมาตรฐาน" },
  { name: "สายพลัง", atk: 1.15, dsub: -1, desc: "โจมตี +15% แต่ค่าเสริมน้อยลง 1 อย่าง" },
  { name: "สายเทคนิค", atk: 0.9, dsub: 1, desc: "โจมตี −10% แต่ได้ค่าเสริมเพิ่ม 1 อย่าง" },
  { name: "สายคม", atk: 0.95, dsub: 0, fix: "crit", desc: "โจมตี −5% แต่ได้ค่าเสริมคริติคอลแน่นอน" },
  { name: "สายโลหิต", atk: 0.95, dsub: 0, fix: "leech", desc: "โจมตี −5% แต่ได้ค่าเสริมดูดเลือดแน่นอน" },
];
export const V_N = VARIANT.length;
export const VNAMES = {
  0: [["ดาบหักด้าม", "ดาบใหญ่ทหารรับจ้าง", "ดาบทลายโล่", "ดาบอสนีบาต", "ดาบพิฆาตอสูร", "ดาบมหาประลัย"], ["ดาบไม้ฝึกซ้อม", "ดาบบางนักดวล", "ดาบพลิ้วลม", "ดาบจันทร์เสี้ยว", "ดาบนภาคราม", "ดาบดารานิรันดร์"], ["ดาบเหลี่ยมคม", "ดาบนักล่าค่าหัว", "ดาบเงาพระจันทร์", "ดาบสายฟ้าเหนือ", "ดาบเพชฌฆาตเกต", "ดาบนิรันดร์กาล"], ["ดาบเลือดสนิม", "ดาบทหารรับจ้างเลือด", "ดาบกระหายศึก", "ดาบโลหิตอสูร", "ดาบสังเวยพันชีวิต", "ดาบเจ้าแห่งเลือด"]],
  1: [["ขวานบิ่น", "ขวานคนป่า", "ขวานกระดูกยักษ์", "ขวานพายุโลหิต", "ขวานทำลายป้อม", "ขวานวันสิ้นโลก"], ["ขวานมือเดียวเก่า", "ขวานขว้างนักล่า", "ขวานคู่ฟ้าแลบ", "ขวานพระจันทร์แดง", "ขวานหมาป่าเหล็ก", "ขวานเทพอัคคี"], ["ขวานใบบาง", "ขวานพรานภูเขา", "ขวานคมจันทร์เสี้ยว", "ขวานสายฟ้าแยก", "ขวานเพชฌฆาตยักษ์", "ขวานผ่ากาลเวลา"], ["ขวานคราบเลือด", "ขวานคนเถื่อน", "ขวานกินเนื้อ", "ขวานเลือดหมาป่า", "ขวานปีศาจกระหาย", "ขวานทะเลเลือด"]],
  2: [["หอกปลายทื่อ", "หอกทหารม้า", "หอกทะลวงเกราะ", "หอกสายฟ้าฟาด", "หอกราชสีห์", "หอกพิชิตสวรรค์"], ["หอกฝึกหัด", "หอกพรานป่า", "หอกใบไผ่เงิน", "หอกหงส์เหิน", "หอกวารีมรกต", "หอกดาวตก"], ["หอกปลายเข็ม", "หอกพรานกวาง", "หอกเขี้ยวงู", "หอกวิหคสายฟ้า", "หอกเพชฌฆาตมังกร", "หอกดาราตก"], ["หอกขอเกี่ยว", "หอกทหารป่าเถื่อน", "หอกเขี้ยวค้างคาว", "หอกกระหายโลหิต", "หอกจอมทัพเลือด", "หอกสูบวิญญาณ"]],
  3: [["ธนูสายขาด", "ธนูยาวทหาร", "ธนูเขาควายป่า", "ธนูทลายภูผา", "ธนูมังกรพิโรธ", "ธนูสุริยะดับ"], ["ธนูเด็กเลี้ยงแกะ", "ธนูสั้นพราน", "ธนูลมกระซิบ", "ธนูนกเงือก", "ธนูแสงจันทร์เต็มดวง", "ธนูทางช้างเผือก"], ["ธนูไม้ไผ่", "ธนูนักล่านก", "ธนูตาเหยี่ยว", "ธนูสายลมเหนือ", "ธนูพรานเงา", "ธนูดวงตาสวรรค์"], ["ธนูเอ็นวัว", "ธนูนักล่าหมาป่า", "ธนูเขี้ยวค้างคาว", "ธนูหนามเลือด", "ธนูราตรีโลหิต", "ธนูจันทร์สีเลือด"]],
  4: [["ไม้เท้าหัก", "คทาหินภูเขาไฟ", "คทาเพลิงกัลป์", "คทาอสนีโลกันต์", "คทาจอมอสูร", "คทามหาวินาศ"], ["กิ่งไม้วิเศษ", "คทาผู้ฝึกตน", "คทาธารน้ำแข็ง", "คทาดวงดาว", "คทาเทพพยากรณ์", "คทากาลเวลา"], ["ไม้เท้าปลายแหลม", "คทาผลึกใส", "คทาตาที่สาม", "คทาสายฟ้าแลบ", "คทาจ้าวมนตรา", "คทาแสงดาวเหนือ"], ["ไม้เท้ากระดูก", "คทาหมอผี", "คทาเลือดค้างคาว", "คทาโลหิตต้องสาป", "คทาจอมเวทเลือด", "คทาหัวใจอสูร"]],
  12: [["มีดทำครัว", "มีดพร้านักสู้", "ดาบสั้นฟันปลา", "ดาบสั้นเลือดเย็น", "ดาบสั้นเพชฌฆาต", "ดาบสั้นมัจจุราช"], ["มีดพับ", "ดาบสั้นนักเดินทาง", "ดาบสั้นขนนก", "ดาบสั้นเงาจันทร์", "ดาบสั้นสายลมเหนือ", "ดาบสั้นแสงอรุณ"], ["มีดเหลาไม้", "มีดนักล่าค่าหัว", "ดาบสั้นเงาแมว", "ดาบสั้นสายฟ้าเงียบ", "ดาบสั้นนักฆ่าเกต", "ดาบสั้นราตรีนิรันดร์"], ["มีดชำแหละ", "ดาบสั้นโจรป่า", "ดาบสั้นเขี้ยวค้างคาว", "ดาบสั้นโลหิตเย็น", "ดาบสั้นจ้าวแห่งเงาเลือด", "ดาบสั้นดื่มวิญญาณ"]],
};
// ดาบ (ty 0) และมีดสั้น (12): แต่ละแบบเป็นดาบในตำนานหนึ่งเล่ม ชื่อตามชุดท่า (sword.js SETS v0–v4 / s0–s4) ทุกแรงค์
export const SW_NAMES = { 0: ["ดาบเหล็กเก่า", "ดาบใหญ่ทหารรับจ้าง", "ดาบยาวราชาปีศาจ", "ความโกรธของคามิช", "เขี้ยวอันทาเรส"], 12: ["เขี้ยวพิษคาซาก้า", "มีดสังหารอัศวิน", "มีดบารูกา", "มีดคู่ราชาปีศาจ", "มีดกระหาย"] };
export const gearName = (ty, q, v) => (SW_NAMES[ty] ? SW_NAMES[ty][v | 0] : v && VNAMES[ty] ? VNAMES[ty][v - 1][q] : TYPES[ty].names[q]);
// ของเก่าที่ยังใช้ชื่อสุ่มตามแรงค์: เปลี่ยนเป็นชื่อดาบตามแบบ (ของตำนาน ของคราฟ ของถ้ำที่ตั้งชื่อเองไม่แตะ)
const OLD_SW = {}; for (const ty of [0, 12]) OLD_SW[ty] = new Set([...TYPES[ty].names, ...VNAMES[ty].flat()]);
export function swRename(it) { if (it && it.slot === "weapon" && !it.lg && SW_NAMES[it.ty] && OLD_SW[it.ty].has(it.name)) it.name = SW_NAMES[it.ty][(it.v | 0) % 5]; return it; }
export const varOf = it => VARIANT[(it && it.v) | 0] || VARIANT[0];
// ของใหม่หนึ่งชิ้น: ty = ประเภท (0-12), q = แรงค์ (0-5), lvl = เลเวลของ · v = แบบ (ไม่ใส่ = สุ่มจากเลขประจำชิ้น ไม่กินตัวสุ่ม)
export function makeGear(rand, id, ty, q, lvl, sets = 4, v) {
  const T = TYPES[ty], k = RANKS[q].k * (1 + lvl * 0.25);
  if (v === undefined) v = VNAMES[ty] ? (Math.imul(id | 0, 2654435761) >>> 0) % V_N : 0; if (!VNAMES[ty]) v = 0;
  const V = VARIANT[v], it = { id, slot: T.slot, ty, q, lvl, gv: 2, name: gearName(ty, q, v) }; if (v) it.v = v;
  for (const s of ["atk", "def", "hp"]) if (T[s]) it[s] = Math.round(T[s] * k * (s === "atk" ? V.atk : 1));
  const fx = rollAffixes(rand, T.slot, q, V.dsub);
  if (V.fix && !fx[V.fix]) { const ks = Object.keys(fx); if (ks.length >= Math.max(1, RANKS[q].subs + V.dsub)) delete fx[ks[ks.length - 1]]; fx[V.fix] = Math.min(affixCap(V.fix, q), Math.max(0.1, r1(AFFIX[V.fix].base * RANKS[q].rf))); }
  if (Object.keys(fx).length) it.fx = fx;
  if (q >= 3 || (q >= 1 && rand() < 0.4)) it.set = Math.floor(rand() * sets) % sets;
  elSync(it);                                         // อาวุธแรงค์ A–S ได้ธาตุประจำเล่ม
  return it;
}
// สุ่มประเภทจากช่อง
export const typeFor = (rand, slot) => { const L = TYPES_OF[slot] || TYPES_OF.weapon; return L[Math.floor(rand() * L.length) % L.length]; };
// ตารางแรงค์ที่ตก: แต่ละแหล่งมีโอกาสสะสม [E, D, C, B, A, S]
export const DROPS = {
  common: [0.6, 0.92, 1, 1, 1, 1],
  elite:  [0.3, 0.7, 0.92, 1, 1, 1],
  boss:   [0, 0.3, 0.65, 0.9, 0.99, 1],
  gift:   [0, 0, 0.6, 1, 1, 1],
  relic:  [0, 0, 0, 0, 0.8, 1],
  week:   [0, 0, 0, 0.55, 1, 1],
};
export const rollRank = (rand, table) => { const r = rand(), T = DROPS[table] || DROPS.common; for (let q = 0; q < T.length; q++) if (r < T[q]) return q; return 0; };

// ของคราฟ 10 ขั้นวัสดุ → แรงค์: ไม้ สำริด = E · เหล็ก เหล็กกล้า = D · เงิน ทอง = C · มิธริล เพชร = B · เกล็ดมังกร = A · เทพประทาน = S
export const CRAFT_RANK = [0, 0, 1, 1, 2, 2, 3, 3, 4, 5];
export const craftAffixes = (craft, slot, q) => rollAffixes(rng(9001 + craft * 7919), slot, q);

// แปลงของรุ่นเก่า (ความหายาก 5 ขั้น) เป็นแรงค์ · ค่าพลังเดิมคงไว้ ได้ค่าเสริมและคุณสมบัติตามแรงค์เพิ่ม
const OLD_Q = [0, 1, 2, 4, 5];
const OLD_TY = { helm: 9, gloves: 10, boots: 11 };
export function gearUp(it) {
  if (!it || typeof it !== "object" || it.gv === 2) return it;
  const rand = rng(((it.id | 0) * 2654435761) ^ 0x5bd1e995);
  if (Number.isInteger(it.craft)) { it.ty = Math.floor(it.craft / 10); it.q = CRAFT_RANK[it.craft % 10] ?? 0; }
  else {
    const oldQ = Math.max(0, Math.min(4, it.q | 0)); it.q = OLD_Q[oldQ];
    it.ty = OLD_TY[it.slot] ?? typeFor(rand, it.slot);
    if (oldQ < 4) it.name = TYPES[it.ty].names[it.q];       // ของถ้ำคงชื่อเดิม (บอกชั้นที่ได้มา)
  }
  if (TYPES[it.ty].slot !== it.slot) it.ty = (TYPES_OF[it.slot] || [0])[0];
  const fx = Number.isInteger(it.craft) ? craftAffixes(it.craft, it.slot, it.q) : rollAffixes(rand, it.slot, it.q);
  if (Object.keys(fx).length) it.fx = fx;
  it.gv = 2; return it;
}
export function gearSync(bag) {
  if (!bag) return; for (const it of bag.items || []) { elSync(gearUp(it)); swRename(it); } for (const s in bag.eq || {}) { elSync(gearUp(bag.eq[s])); swRename(bag.eq[s]); }
}

// รวมค่าเสริมและคุณสมบัติพิเศษจากของที่ใส่อยู่ · คุณสมบัติชนิดเดียวกันไม่ซ้อน ใช้ชิ้นที่แรงที่สุด
export function gearBonus(bag) {
  const o = { sp: {} }; for (const k in AFFIX) o[k] = 0;
  const eq = (bag && bag.eq) || {};
  for (const s in eq) {
    const it = eq[s]; if (!it || (s === "off" && !bag.dw)) continue;          // มือรองนับเฉพาะตอนถือสองมือ
    if (it.fx) for (const k in it.fx) if (AFFIX[k] && Number.isFinite(it.fx[k])) o[k] += it.fx[k];
    if (it.perk) { const pf = perkFx(it); for (const k in pf) if (AFFIX[k]) o[k] += pf[k]; }            // ความสามารถจากเลเวลอาวุธ
    const sp = spOf(it); if (sp) o.sp[sp.id] = sp.id === "ward" ? Math.min(o.sp[sp.id] || 1e9, sp.val) : Math.max(o.sp[sp.id] || 0, sp.val);
  }
  for (const k in CAP) o[k] = Math.min(CAP[k], o[k]);
  return o;
}
export const affixText = (k, v) => { const A = AFFIX[k]; return A ? `${A.name} ${A.neg ? "−" : "+"}${v}${A.unit}` : ""; };
export const fxLines = it => (it && it.fx ? Object.entries(it.fx).filter(([k]) => AFFIX[k]).map(([k, v]) => affixText(k, v)) : []);
// คะแนนรวมของชิ้น (ใช้เทียบว่าชิ้นไหนดีกว่า): ค่าเสริมและคุณสมบัติพิเศษนับด้วย
export const extraScore = it => (it && it.fx ? Object.values(it.fx).reduce((s, v) => s + (Number(v) || 0), 0) * 1.5 : 0) + (spLv(it) + 1) * 25;

// ตรวจของที่ผู้เล่นส่งมา (เซิร์ฟเวอร์และตลาดประมูล): ค่าเสริมต้องเป็นชนิดของช่องนั้นและไม่เกินเพดานแรงค์
export function cleanFx(it, o) {
  if (Number.isInteger(it.ty) && TYPES[it.ty] && TYPES[it.ty].slot === o.slot) o.ty = it.ty;
  if (it.fx && typeof it.fx === "object") {
    const fx = {}, pool = POOL[o.slot] || [], q = Math.max(0, Math.min(RANK_MAX, o.q | 0));
    for (const k of Object.keys(it.fx).slice(0, 4)) { const v = Number(it.fx[k]); if (pool.includes(k) && Number.isFinite(v) && v > 0) fx[k] = Math.min(affixCap(k, q), r1(v)); }
    if (Object.keys(fx).length) o.fx = fx;
  }
  if (it.gv === 2) o.gv = 2;
  if (o.slot === "weapon" && Number.isInteger(it.v) && it.v >= 1 && it.v < V_N && VNAMES[o.ty]) o.v = it.v;          // แบบของอาวุธ (สายพลัง เทคนิค คม โลหิต)
  cleanWl(it, o);                                                                               // เลเวลอาวุธ EXP ความสามารถ
  if (o.slot === "weapon" && (o.q | 0) >= 4 && Number.isInteger(it.el) && it.el >= 0 && it.el < 6) o.el = it.el;      // ธาตุประจำอาวุธ A–S
  return o;
}

// ร้านอาวุธ (รอบ 6B): แรงค์ E–B ทุกประเภท ทุกแบบ · ราคาจับต้องได้ (วัดแล้ว: ล่าต่อเนื่อง 15 นาทีได้ราว 500–1,500 ทอง)
// ของ A–S ไม่ขาย ได้จากบอสเกตหรือตีจากเศษบอสเท่านั้น · แรงค์ B ซื้อได้วันละ 1 ชิ้น
export const SHOP_TYPES = [0, 1, 2, 3, 4, SHORT], SHOP_RANKS = [0, 1, 2, 3], SHOP_BASE = [50, 150, 400, 1200], SHOP_B_DAY = 1;
export const shopPrice = (v, lvl, q = 2) => Math.round(rankK(q) * SHOP_BASE[Math.max(0, Math.min(3, q | 0))] * (1 + 0.1 * (v | 0)) * (1 + Math.max(0, lvl) / 50) / 10) * 10;
export function shopGear(id, ty, v, lvl, q = 2) {
  q = Math.max(0, Math.min(3, q | 0));
  const it = makeGear(rng(777 + ty * 31 + v * 7 + q * 101), id, ty, q, lvl, 4, v);
  delete it.set; return it;                         // ร้านไม่ขายชิ้นในชุดเซ็ต · ค่าเสริมตายตัวตามแบบ (ตัวอย่างตรงกับของที่ได้)
}
