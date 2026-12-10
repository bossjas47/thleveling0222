// ระบบดาบ: ความชำนาญอาวุธ · อัปท่าอาวุธรายท่า (แขนง) · ตีปกติเป็นชุด · ชาร์จฟัน · ปัดป้อง · ท่าลับ · ธาตุประจำอาวุธแรงค์ A–S · วัตถุดิบคราฟ
// ไม่แตะ DOM ใช้ได้ทั้งตัวต่อสู้ (action.js) หน้าจอ และเทสต์ · ความก้าวหน้าเก็บใน bag.h (wm = ความชำนาญ, ws = ระดับท่า, wb = แขนง)

/* ---------- ความชำนาญอาวุธ (แยกตามอาวุธ 11 แบบ) ---------- */
export const WM_XP = [0, 15, 40, 80, 140, 220, 330, 470, 650, 880, 1150];   // ค่าความชำนาญสะสมที่ต้องใช้ถึงขั้น 0..10
export const WM_MAX = WM_XP.length - 1;
export const WM_NAME = ["มือใหม่", "ฝึกหัด", "พอใช้", "ชำนาญ", "คล่องแคล่ว", "เชี่ยวชาญ", "ยอดฝีมือ", "ปรมาจารย์", "จอมยุทธ์", "เซียน", "ตำนาน"];
export const WM_CHARGE2 = 3;                         // ขั้นที่ชาร์จได้เต็ม (ระดับ 2)
export const WM_SECRET = WM_MAX;                      // ขั้นที่ชาร์จเต็มแล้วออกท่าลับ
export const wmXp = (h, cls) => (h && h.wm && Number(h.wm[cls])) || 0;
export const wmLv = (h, cls) => { const x = wmXp(h, cls); let L = 0; while (L < WM_MAX && x >= WM_XP[L + 1]) L++; return L; };
export const wmDmg = L => 1 + 0.03 * L;               // แรงขึ้น 3% ต่อขั้น (ทั้งตีปกติและสกิลตอนถืออาวุธนั้น)
export const wmSpd = L => 1 - 0.015 * L;              // ตีปกติเร็วขึ้น 1.5% ต่อขั้น
export const wmGain = (m, boss) => (boss ? 10 : m.elite ? 3 : 1);
// เพิ่มความชำนาญ คืนขั้นใหม่ถ้าเลื่อนขั้น (ไม่เลื่อนคืน 0)
export function wmAdd(h, cls, n) {
  if (!h || !cls) return 0; const L0 = wmLv(h, cls); if (!h.wm) h.wm = {};
  h.wm[cls] = Math.min(WM_XP[WM_MAX] + 50000, wmXp(h, cls) + n); const L1 = wmLv(h, cls); return L1 > L0 ? L1 : 0;
}

/* ---------- อัปท่าอาวุธรายท่า ---------- */
// ทุกขั้นความชำนาญได้ 2 แต้มของอาวุธนั้น · ท่าละ 0..5 · ระดับ 3 เลือกแขนง · ระดับ 5 ขั้นสุด (จังหวะ +1 หรือวงกว้างขึ้น)
export const WS_MAX = 5, WS_BR_LV = 3;
export const WS_BR = [
  null,
  { name: "คมกริบ", desc: "แรงขึ้นอีก 8%" },
  { name: "ไวดั่งลม", desc: "พักสั้นลง 25% ใช้มานาน้อยลง 25%" },
  { name: "ประทับสถานะ", desc: "ใส่สถานะประจำสายของคุณ (เปิดคอมโบ) ถ้าท่ามีสถานะอยู่แล้ว ศัตรูขยับไม่ได้นานขึ้น 50%" },
];
export const wsLv = (h, cls, j) => Math.max(0, Math.min(WS_MAX, (h && h.ws && h.ws[cls] && h.ws[cls][j - 1]) | 0));
export const wsBr = (h, cls, j) => { const b = (h && h.wb && h.wb[cls] && h.wb[cls][j - 1]) | 0; return b >= 1 && b <= 3 && wsLv(h, cls, j) >= WS_BR_LV ? b : 0; };
export const wsPts = (h, cls) => wmLv(h, cls) * 2;
export const wsUsed = (h, cls) => [1, 2, 3, 4].reduce((s, j) => s + wsLv(h, cls, j), 0);
export const wsLeft = (h, cls) => wsPts(h, cls) - wsUsed(h, cls);
export function wsUp(h, cls, j) {
  if (!(j >= 1 && j <= 4) || wsLeft(h, cls) < 1 || wsLv(h, cls, j) >= WS_MAX) return false;
  if (!h.ws) h.ws = {}; if (!h.ws[cls]) h.ws[cls] = [0, 0, 0, 0]; h.ws[cls][j - 1] = wsLv(h, cls, j) + 1; return true;
}
export function wsPick(h, cls, j, b) {
  if (!(j >= 1 && j <= 4) || !(b >= 1 && b <= 3) || wsLv(h, cls, j) < WS_BR_LV) return false;
  if (!h.wb) h.wb = {}; if (!h.wb[cls]) h.wb[cls] = [0, 0, 0, 0]; h.wb[cls][j - 1] = b; return true;
}
// ล้างแต้มท่าของอาวุธนั้น (ฟรี เปลี่ยนแนวได้)
export function wsReset(h, cls) { if (h.ws) delete h.ws[cls]; if (h.wb) delete h.wb[cls]; }
const MULTI = { arc: 1, circle: 1, chain: 1, wave: 1, rain: 1, shot: 1 };
// ท่าหลังรวมระดับและแขนง: pk = ตัวคูณแรง, ck = ตัวคูณพัก, mk = ตัวคูณมานา, d = นิยามท่าที่ปรับแล้ว
export function wsMod(h, cls, j, d, pathSt) {
  const L = wsLv(h, cls, j), b = wsBr(h, cls, j), o = { L, b, pk: 1 + 0.06 * L, ck: 1 - 0.04 * L, mk: 1, d };
  if (b === 1) o.pk *= 1.08;
  if (b === 2) { o.ck *= 0.75; o.mk = 0.75; }
  if (L >= WS_MAX || b === 3) {
    const q = { ...d };
    if (L >= WS_MAX) { if (MULTI[d.kind] && (d.n || 1) > 1) q.n = (d.n || 1) + 1; else { if (d.r) q.r = d.r * 1.25; if (d.ar) q.ar = d.ar * 1.25; } }
    if (b === 3) { if (d.st) q.cc = (d.cc || 0) * 1.5; else if (pathSt) { q.st = pathSt; q.cc = 0.6; } }
    o.d = q;
  }
  return o;
}

/* ---------- ตีปกติเป็นชุด ---------- */
// อาวุธเร็วชุดละ 4 จังหวะ อาวุธอื่นชุดละ 3 · จังหวะสุดท้ายแรงและกว้างขึ้น ผลักศัตรู (ดาบคู่มีชุด 6 ของตัวเองอยู่แล้ว)
const FAST = { saber: 1, fighter: 1, assassin: 1 };
export const comboLen = cls => (FAST[cls] ? 4 : 3);
export const comboFin = L => 1.6 + 0.04 * L;          // ตัวคูณจังหวะสุดท้าย ขึ้นตามความชำนาญ
export const COMBO_GAP = 1.4;                         // ตีต่อกันภายในเวลานี้ถึงนับเป็นชุดเดียวกัน

/* ---------- ปัดป้อง (อาวุธระยะประชิดทุกแบบ) ---------- */
const MELEE = { sword: 1, saber: 1, great: 1, shield: 1, fighter: 1, assassin: 1 };
export const parryOK = cls => !!MELEE[cls];
export const parryChance = (cls, L) => (MELEE[cls] ? (0.04 + 0.01 * L) * (cls === "shield" ? 2 : 1) : 0);
export const PARRY_CD = 4;
export const riposte = L => 0.8 + 0.05 * L;

/* ---------- ชาร์จฟัน ---------- */
// กดค้างปุ่มชาร์จ ปล่อยแล้วออกท่า · ชาร์จ 0.45 วิ = ระดับ 1 · 1.1 วิ (ความชำนาญขั้น 3) = ระดับ 2 แรงกว่าและกว้างกว่า
// ความชำนาญขั้น 10 ชาร์จเต็มแล้วออกท่าลับแทน (พัก 15 วิ ใช้มานา 30) · ไม่ใช้มานาสำหรับชาร์จธรรมดา
export const CH_T1 = 0.45, CH_T2 = 1.1, CH_MAX = 1.6, CH_CD = 0.6, SECRET_CD = 15, SECRET_MP = 30;
export const chargeLv = (t, L) => (t >= CH_T2 && L >= WM_CHARGE2 ? 2 : t >= CH_T1 ? 1 : 0);
export const CHARGE = {
  sword:    { name: "ฟันชาร์จ",        kind: "arc", n: 2, gap: 0.12, r: 2.8, arc: 1.5, pw: 1.3, step: 0.6, icon: "sword" },
  saber:    { name: "แทงพุ่งชาร์จ",     kind: "dash", r: 5, pw: 2.4, icon: "dart" },
  great:    { name: "ผ่าพสุธาชาร์จ",    kind: "circle", n: 1, r: 3.4, pw: 2.8, st: "stun", cc: 0.8, icon: "mountain" },
  shield:   { name: "กระแทกโล่ชาร์จ",   kind: "dash", r: 3.5, pw: 2.1, st: "stun", cc: 1, kb: 1, icon: "shield" },
  fighter:  { name: "หมัดชาร์จ",        kind: "arc", n: 1, r: 2.2, arc: 1.0, pw: 3.0, st: "air", cc: 0.8, kb: 1, icon: "fist" },
  bow:      { name: "ศรชาร์จ",          kind: "shot", n: 1, pw: 2.7, pierce: 1, speed: 24, icon: "dart" },
  mage:     { name: "ลูกเวทชาร์จ",       kind: "shot", n: 1, pw: 2.5, boom: 2.2, speed: 14, icon: "fireball" },
  healer:   { name: "แสงชาร์จ",         kind: "shot", n: 1, pw: 2.1, pierce: 1, heal: 0.05, icon: "flake" },
  assassin: { name: "แทงเงาชาร์จ",      kind: "dash", r: 4.5, pw: 2.3, crit: 1, icon: "fang" },
  dual:     { name: "ไขว้คมชาร์จ",       kind: "arc", n: 4, gap: 0.06, r: 2.4, arc: 1.3, pw: 0.72, step: 0.3, icon: "cross" },     // ท่าถือสองมือ (ดาบ กระบี่ แอสซาซิน + มือรอง) ไม่ใช่อาชีพ
};
// ท่าลับ (ความชำนาญขั้น 10 + ชาร์จเต็ม): ชุดท่าต่อกัน at = เวลาเริ่มของแต่ละท่า
export const SECRET = {
  sword:    { name: "สิบทิศพิฆาต",      seq: [{ kind: "circle", n: 3, gap: 0.12, r: 3, pw: 1.1 }, { at: 0.42, kind: "wave", n: 4, gap: 0.1, r: 12, pw: 1.5 }] },
  saber:    { name: "อสนีพันแทง",       seq: [{ kind: "chain", n: 10, gap: 0.07, r: 7, pw: 1.1, crit: 1 }] },
  great:    { name: "ปฐพีแยก",          seq: [{ kind: "leap", r: 8, ar: 4, pw: 3.6, st: "stun", cc: 1.2 }, { at: 0.35, kind: "circle", n: 2, gap: 0.2, r: 3.6, pw: 1.4 }] },
  shield:   { name: "กำแพงเหล็กสวรรค์", seq: [{ kind: "guard", t: 5, taunt: 6, reflect: 1, pw: 2.4 }, { at: 0.3, kind: "circle", n: 3, gap: 0.3, r: 3.2, pw: 1.2, st: "stun", cc: 0.6 }] },
  fighter:  { name: "หมัดพันพิโรธ",     seq: [{ kind: "arc", n: 16, gap: 0.045, r: 2, arc: 1.1, pw: 0.42, lock: 1, fin: 3.2 }] },
  bow:      { name: "ฝนดาราตก",         seq: [{ kind: "shot", n: 5, spread: 0.16, pw: 1.4, pierce: 1, speed: 22 }, { at: 0.3, kind: "rain", n: 8, gap: 0.12, r: 2.8, pw: 0.9 }] },
  mage:     { name: "สุริยคราส",        seq: [{ kind: "pull", r: 7, ar: 3, pw: 1.8 }, { at: 0.5, kind: "rain", n: 6, gap: 0.18, r: 3.2, pw: 1.3, icon: "meteor" }] },
  healer:   { name: "อรุณสวรรค์",       seq: [{ kind: "heal", n: 1, heal: 0.5, all: 1, r: 3.5, pw: 1.8 }, { at: 0.3, kind: "rain", n: 3, gap: 0.25, r: 3, pw: 1.4, st: "stun", cc: 0.8 }] },
  assassin: { name: "ราตรีพันเงา",      seq: [{ kind: "chain", n: 8, gap: 0.09, r: 7, pw: 1.4, crit: 1 }, { at: 0.8, kind: "stealth", t: 2 }] },
  dual:     { name: "พายุพันคม",        seq: [{ kind: "chain", n: 12, gap: 0.07, r: 7, pw: 0.95, crit: 1 }, { at: 0.9, kind: "circle", n: 2, gap: 0.12, r: 3, pw: 1.3 }] },     // ท่าถือสองมือ
};

/* ---------- ธาตุประจำอาวุธแรงค์ A–S ---------- */
// ตีปกติมีโอกาสใส่สถานะของธาตุ (A 10% · S 15%) · ปุ่ม "ท่าติดเล่ม" ใช้ท่าประจำธาตุ (พัก 14 วิ มานา 25 · S แรงกว่า 30%)
export const ELEM = [
  { id: "fire",    name: "เพลิง",   color: "#ff8a3c", st: "burn",   cc: 0,   art: { name: "เพลิงผลาญ",        kind: "wave", n: 2, gap: 0.2, r: 9, pw: 1.8, icon: "fireball" } },
  { id: "ice",     name: "น้ำแข็ง", color: "#bfeaff", st: "frozen", cc: 0.8, art: { name: "วงน้ำแข็งพันปี",    kind: "circle", n: 1, r: 3.4, pw: 2.0, cc: 1.4, icon: "flake" } },
  { id: "thunder", name: "อสนี",    color: "#ffe45c", st: "stun",   cc: 0.5, art: { name: "อสนีโซ่ตรวน",      kind: "chain", n: 5, gap: 0.08, r: 7, pw: 1.3, cc: 0.6, icon: "burst" } },
  { id: "shadow",  name: "เงา",     color: "#b9a8ff", st: "root",   cc: 0.7, art: { name: "เงาตรึงวิญญาณ",     kind: "pull", r: 6, ar: 2.6, pw: 1.8, cc: 1.2, icon: "eye" } },
  { id: "venom",   name: "พิษ",     color: "#9be04a", st: "poison", cc: 0,   art: { name: "หมอกพิษกัดกร่อน",   kind: "rain", n: 4, gap: 0.3, r: 2.6, pw: 0.75, icon: "spikes" } },
  { id: "wind",    name: "วายุ",    color: "#d8f4ff", st: "air",    cc: 0.7, art: { name: "พายุหมุนวายุ",      kind: "circle", n: 5, gap: 0.15, r: 2.8, pw: 0.7, cc: 0.8, icon: "swoosh" } },
];
for (const e of ELEM) e.art.st = e.st;
export const ART_CD = 14, ART_MP = 25;
const hash = n => { let x = (n | 0) ^ 0x5bd1e995; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x = Math.imul(x ^ (x >>> 12), 0x297a2d39); return (x ^ (x >>> 15)) >>> 0; };
// ธาตุของชิ้น (กำหนดตายตัว): อาวุธแรงค์ A ขึ้นไปเท่านั้น
export const elFor = it => (Number.isInteger(it.craft) ? it.craft % ELEM.length : hash((it.id | 0) * 31 + (it.ty | 0)) % ELEM.length);
export const hasEl = it => !!it && it.slot === "weapon" && (it.q | 0) >= 4;
export function elSync(it) { if (!it || typeof it !== "object") return; if (hasEl(it)) { if (!(Number.isInteger(it.el) && it.el >= 0 && it.el < ELEM.length)) it.el = elFor(it); } else delete it.el; }
export const elOf = it => (hasEl(it) && Number.isInteger(it.el) && ELEM[it.el] ? ELEM[it.el] : null);
export const elChance = it => ((it.q | 0) >= 5 ? 0.15 : 0.1);
export const elPow = it => ((it.q | 0) >= 5 ? 1.3 : 1);

/* ---------- วัตถุดิบคราฟ (เข้าคลังประเทศ) ---------- */
// ฆ่ามอนได้เหล็กและแก่นดันเจี้ยน (ไม่นับมอนที่อ่อนเกินไป) · ย่อยของในกระเป๋าเป็นวัตถุดิบ
export function matDrop(rand, m, boss, lvl) {
  const L = Math.max(1, lvl | 0), o = { iron: 0, ess: 0 };
  if (boss) { o.iron = 4 + Math.floor(L / 10); o.ess = 1 + Math.floor(L / 40); }
  else if (m.elite) { if (rand() < 0.45) o.iron = 2 + Math.floor(L / 15); if (rand() < 0.08) o.ess = 1; }
  else if (rand() < 0.12) o.iron = 1 + Math.floor(L / 25);
  return o;
}
export const SALV_IRON = [1, 2, 4, 6, 10, 15], SALV_ESS = [0, 0, 0, 1, 2, 4];
export const salvage = it => { const q = Math.max(0, Math.min(5, it.q | 0)), up = Math.max(0, Math.min(10, it.up | 0)); return { iron: SALV_IRON[q] + up, ess: SALV_ESS[q] + (up >= 7 ? 1 : 0) }; };
export const salvageAll = list => list.reduce((o, it) => { const s = salvage(it); o.iron += s.iron; o.ess += s.ess; return o; }, { iron: 0, ess: 0 });
export const LOOT_IRON = 80, LOOT_ESS = 8;              // ต่อคำสั่งหนึ่งครั้ง (เซิร์ฟเวอร์จำกัดต่อวันอีกชั้น)
export const MAT_DAY = { iron: 600, ess: 40 };          // เพดานต่อผู้เล่นต่อวันในเกม (รวมดรอปและย่อย)
// ของคราฟเลเวลตามผู้กล้า: เลเวลของ = max(ขั้นวัสดุ × 2, เลเวลผู้กล้า)
export const craftLvl = (base, heroLvl) => Math.max(base | 0, Math.min(200, heroLvl | 0));
