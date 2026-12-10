// เกตรอบ 3: ชิ้นส่วนมอน (มอนแต่ละชนิดดรอปของตัวเอง แบ่ง 5 สายคราฟ) · แก่นจ้าวเกตจากบอส · สูตรคราฟด้วยชิ้นส่วน + หินมานา
// ไม่แตะหน้าจอ: ใช้ได้ทั้งเกมและชุดทดสอบ · ของเก็บในกระเป๋าผู้กล้า bag.pt = { ชนิดมอน: จำนวน } · bag.core = [จำนวนแก่นตามแรงค์ E..S]
import { MONSTERS } from "./config.js";

export const LINES = { w: "อาวุธ", a: "เกราะ", c: "เครื่องประดับ", m: "เวทและยา", t: "เมือง" };
export const PART = {
  orc: ["w", "เขี้ยวออร์ก"], highorc: ["w", "งาไฮออร์ก"], wolf: ["w", "เขี้ยวหมาป่า"], lizardman: ["w", "กรงเล็บกิ้งก่า"], lancer: ["w", "ปลายหอกปีศาจ"], hound: ["w", "เขี้ยวหมาป่านรก"], naga: ["w", "เกล็ดคมนาคา"], goblin: ["w", "มีดสนิมก็อบลิน"],
  ant: ["a", "เปลือกมดสองขา"], boneguard: ["a", "แผ่นเกราะกระดูก"], ironbeetle: ["a", "เปลือกด้วงเหล็ก"], crystalcrab: ["a", "กระดองผลึก"], abysssquire: ["a", "เศษเกราะเหวลึก"], bullkin: ["a", "เขาควายศึก"],
  cavebat: ["c", "ปีกค้างคาวถ้ำ"], spider: ["c", "ใยแมงมุมพิษ"], hydraling: ["c", "เกล็ดลูกไฮดรา"], mimic: ["c", "เหรียญหีบกินคน"], ghoul: ["c", "เล็บกูล"],
  wisp: ["m", "ละอองวิญญาณ"], cultist: ["m", "หน้าคัมภีร์มืด"], fungus: ["m", "สปอร์เห็ดพิษ"], wraith: ["m", "เศษผ้าคลุมภูต"], iceelf: ["m", "ผลึกเอลฟ์น้ำแข็ง"],
  skeleton: ["t", "กระดูกเก่า"], gargoyle: ["t", "หินการ์กอยล์"], golem: ["t", "ก้อนน้ำแข็งโกเลม"], sproutling: ["t", "ไม้ต้นกล้าเดินได้"],
};
const hs = k => { let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return h; };
export const partOf = kind => PART[kind] || ["wacmt"[hs(kind) % 5], `ชิ้นส่วน${MONSTERS[kind] ? MONSTERS[kind].name : kind}`];      // มอนนอกตาราง: จัดสายให้คงที่ตามชื่อ

/* ---------- ตัวเลข (แก้ที่นี่) ---------- */
export const PART_P = 0.25;         // โอกาสที่มอนธรรมดาในเกตดรอปชิ้นส่วน
export const PART_ELITE = 1;        // โอกาสของตัวหัวหน้า
export const CORE_MIN = 1, CORE_MAX = 2;      // แก่นจ้าวเกตจากบอสเกต (สุ่มในช่วงนี้)
export const PART_RED = 2;          // เกตแดง: จำนวนชิ้นส่วนและแก่น ×เท่านี้
// คราฟอุปกรณ์ตามแรงค์ E..S: ชิ้นส่วนของสายนั้น · หินมานาแรงค์เดียวกัน · แก่นจ้าวเกตแรงค์เดียวกัน
export const CRAFT_T = [
  { parts: 6,  stones: 5,   core: 1 },   // E
  { parts: 10, stones: 12,  core: 1 },   // D
  { parts: 14, stones: 30,  core: 1 },   // C
  { parts: 20, stones: 50,  core: 1 },   // B
  { parts: 28, stones: 85,  core: 1 },   // A
  { parts: 36, stones: 105, core: 1 },   // S
];
export const GEAR_LINES = { w: [0, 1, 2, 3, 4, 12], a: [5, 6, 9, 10, 11], c: [7, 8] };      // ชนิดอุปกรณ์ (เลขใน gear.js TYPES) ที่แต่ละสายคราฟได้
// ของอื่น: sr = แรงค์หินที่ใช้ · give = สิ่งที่ได้ (หน้าจอเป็นคนแจก)
export const MISC = [
  { id: "mp",   line: "m", name: "ยามานา 3 ขวด",                 parts: 4,  sr: 0, stones: 2,  give: { mpots: 3 } },
  { id: "hp",   line: "m", name: "ยาชีวิต 3 ขวด",                 parts: 4,  sr: 0, stones: 2,  give: { potions: 3 } },
  { id: "book", line: "m", name: "ตำราสกิล 1 เล่ม (แต้มสกิล +1)", parts: 15, sr: 2, stones: 20, give: { spb: 1 } },
  { id: "iron", line: "t", name: "เหล็ก 40 เข้าคลังเมือง",        parts: 8,  sr: 0, stones: 0,  give: { iron: 40 } },
  { id: "ess",  line: "t", name: "แก่นดันเจี้ยน 2 เข้าคลังเมือง",  parts: 10, sr: 1, stones: 5,  give: { ess: 2 } },
];
export const gearRecipe = (line, rank) => ({ line, parts: CRAFT_T[rank].parts, sr: rank, stones: CRAFT_T[rank].stones, core: CRAFT_T[rank].core, rank });

const PT = bag => bag.pt || (bag.pt = {}), CO = bag => bag.core || (bag.core = [0, 0, 0, 0, 0, 0]), MS = bag => bag.ms || (bag.ms = [0, 0, 0, 0, 0, 0]);
export const partsOf = PT, coresOf = CO;
export const lineHave = (bag, line) => { let n = 0; const P = PT(bag); for (const k in P) if (partOf(k)[0] === line) n += P[k]; return n; };
// มอนในเกตตาย: สุ่มดรอป · คืน { kind, n, name } หรือ { core: rank, n } หรือ null
export function partDrop(bag, m, inst, rand) {
  const red = inst && inst.red ? PART_RED : 1;
  if (m.inst) { const n = (CORE_MIN + Math.floor(rand() * (CORE_MAX - CORE_MIN + 1))) * red, r = Math.max(0, Math.min(5, inst.rank | 0)); CO(bag)[r] += n; return { core: r, n }; }
  if (!m.gz || rand() >= (m.elite ? PART_ELITE : PART_P)) return null;
  const P = PT(bag); P[m.kind] = (P[m.kind] || 0) + red; return { kind: m.kind, n: red, name: partOf(m.kind)[1] };
}
// ขาดอะไรบ้าง ("" = ทำได้)
export function lack(bag, R) {
  const L = [], hp = lineHave(bag, R.line), hs2 = MS(bag)[R.sr] || 0, hc = R.core ? CO(bag)[R.rank] || 0 : 0, RK = "EDCBAS";
  if (hp < R.parts) L.push(`ชิ้นส่วนสาย${LINES[R.line]} ${hp}/${R.parts}`);
  if (R.stones && hs2 < R.stones) L.push(`หินมานา${RK[R.sr]} ${hs2}/${R.stones}`);
  if (R.core && hc < R.core) L.push(`แก่นจ้าวเกต${RK[R.rank]} ${hc}/${R.core}`);
  return L.join(" · ");
}
export const costText = R => `ชิ้นส่วนสาย${LINES[R.line]} ${R.parts}${R.stones ? ` · หินมานา${"EDCBAS"[R.sr]} ${R.stones}` : ""}${R.core ? ` · แก่นจ้าวเกต${"EDCBAS"[R.rank]} ${R.core}` : ""}`;
// จ่ายของ: ชิ้นส่วนหักจากกองที่มีมากสุดก่อน · คืน false ถ้าไม่พอ (ไม่หักอะไร)
export function pay(bag, R) {
  if (lack(bag, R)) return false;
  const P = PT(bag); let need = R.parts;
  for (const k of Object.keys(P).filter(k => partOf(k)[0] === R.line).sort((x, y) => P[y] - P[x])) { const t = Math.min(need, P[k]); P[k] -= t; need -= t; if (P[k] <= 0) delete P[k]; if (!need) break; }
  if (R.stones) MS(bag)[R.sr] -= R.stones; if (R.core) CO(bag)[R.rank] -= R.core;
  return true;
}
