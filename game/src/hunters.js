// มนุษย์ฮันเตอร์: ประชาชนผู้ใหญ่ทุกคนตื่นพลัง มีแรงค์ E–S และสาย 6 สาย (ยังทำงานในเมืองตามเดิม)
// แรงค์และสายตั้งต้นคิดจากเลขประจำตัว จึงไม่ต้องย้ายข้อมูลโลกเก่า · เลเวล/แรงค์ที่เลื่อนแล้วเก็บบนตัวคน (hl hx hr)
import { GATE_T } from "./peril.js";
import { CFG } from "./config.js";
export const H_RANKS = "EDCBAS", H_ODDS = [0.45, 0.28, 0.15, 0.08, 0.035, 0.005];      // โอกาสตื่นพลังแต่ละแรงค์
export const HUN_PARTY = 4;                 // พาเข้าเกตได้กี่คน
export const HUN_UP_P = 0.15;               // เลเวลตันแล้วหลอดเต็มอีกรอบ: โอกาสตื่นพลังซ้ำ เลื่อนแรงค์
export const HUN_REST = 1;                  // ล้มในเกต: พักกี่วันในเกม
// ro = บทบาทของ AI ลูกน้อง (0 แนวหน้า 1 สนับสนุน 2 ตีไกล 3 นักล่า) · hp/dmg = ตัวคูณเทียบมอนเลเวลเดียวกัน
export const H_LINES = {
  fighter:  { name: "นักสู้",   ro: 0, hp: 1.0, dmg: 1.0,  tint: "#e0b070", sk: { id: "cleave", name: "ฟันกวาด",   cd: 6, desc: "ฟันรอบตัว 2.4 ช่อง แรง 2 เท่า" } },
  tank:     { name: "แทงค์",    ro: 0, hp: 2.0, dmg: 0.55, tint: "#8fa8c8", sk: { id: "taunt",  name: "ยั่วยุ",     cd: 8, desc: "มอนในระยะ 6 ช่องหันมาตีตัวเอง และรับดาเมจลดลงครึ่งหนึ่ง 4 วิ" } },
  mage:     { name: "นักเวท",   ro: 2, hp: 0.6, dmg: 1.2,  tint: "#b48cff", sk: { id: "blast",  name: "ระเบิดเวท", cd: 7, desc: "ระเบิดจุดที่มอนรวมกัน รัศมี 2.6 ช่อง แรง 2.5 เท่า" } },
  healer:   { name: "ฮีลเลอร์", ro: 1, hp: 0.7, dmg: 0.4,  tint: "#8fe0a0", sk: { id: "mend",   name: "ฟื้นฟู",     cd: 9, desc: "ฮีลจักรพรรดิและพวกในระยะ 7 ช่อง 8% ของเลือดสูงสุด" } },
  ranger:   { name: "นักธนู",   ro: 2, hp: 0.7, dmg: 1.1,  tint: "#d8d070", sk: { id: "pierce", name: "ศรเจาะ",    cd: 5, desc: "ยิงเป้าเดียว แรง 3 เท่า เลือกตัวเอลีตก่อน" } },
  assassin: { name: "นักฆ่า",   ro: 3, hp: 0.8, dmg: 1.3,  tint: "#c86a8a", sk: { id: "stab",   name: "ลอบแทง",    cd: 6, desc: "วาร์ปไปหลังมอนที่เลือดน้อยสุด แทงแรง 3.5 เท่า" } },
};
export const LINE_IDS = Object.keys(H_LINES);
const hash = (id, salt) => { let t = (Math.imul(id | 0, 0x9e3779b1) ^ Math.imul(salt, 0x85ebca6b)) >>> 0; t ^= t >>> 15; t = Math.imul(t, 0x2c1b3c6d) >>> 0; t ^= t >>> 12; t = Math.imul(t, 0x297a2d39) >>> 0; t ^= t >>> 15; return (t >>> 0) / 4294967296; };
const rank0 = id => { let v = hash(id, 1), r = 0; for (; r < 5; r++) { v -= H_ODDS[r]; if (v < 0) break; } return r; };
export const hRank = p => (p.hr !== undefined ? p.hr : rank0(p.id));
export const hLine = p => LINE_IDS[Math.floor(hash(p.id, 2) * LINE_IDS.length)];
export const hLv = p => p.hl || 1;
export const hCap = r => GATE_T[r].lv[1] - GATE_T[r].lv[0] + 1;                     // เลเวลฮันเตอร์สูงสุดของแรงค์
export const hLevel = p => { const r = hRank(p); return Math.min(GATE_T[r].lv[1], GATE_T[r].lv[0] + hLv(p) - 1); };      // เลเวลต่อสู้จริง (ช่วงเดียวกับมอนของเกตแรงค์นั้น)
export const hNeed = l => 60 + 40 * l;
export const hXpGate = (rank, red) => 80 * (rank + 1) * (red ? 2 : 1);              // ประสบการณ์ต่อคนเมื่อปิดเกต
export const hTag = p => `[${H_RANKS[hRank(p)]}] ${H_LINES[hLine(p)].name} ลว.${hLv(p)}`;
export const isHunter = (s, p) => !!p && p.alive && !p.undead && (s.t - p.born) / (CFG.DAY * CFG.DAYS_PER_SEASON * 4) >= CFG.ADULT_AGE;
// สถิติในเกต: ref = { hp, dmg } ของมอนธรรมดาเลเวลเดียวกัน (action.js gateRef)
export const hStats = (p, ref) => { const L = H_LINES[hLine(p)]; return { max: Math.round(ref.hp * 3 * L.hp), dmg: ref.hp / 6 * L.dmg }; };

// ให้ประสบการณ์ฮันเตอร์ (คำสั่งของโลก ทุกเครื่องได้ผลเดียวกัน)
export function hunterGain(s, p, xp, api) {
  const out = { lv: 0, up: 0 }; p.hx = (p.hx || 0) + xp;
  for (let k = 0; k < 60 && p.hx >= hNeed(hLv(p)); k++) {
    p.hx -= hNeed(hLv(p)); const r = hRank(p);
    if (hLv(p) < hCap(r)) { p.hl = hLv(p) + 1; out.lv++; }
    else if (r < 5 && api.rand(s) < HUN_UP_P) { p.hr = r + 1; p.hl = 1; out.up++; }
  }
  return out;
}
export function hunterCommand(s, nat, cmd, api) {
  if (cmd.type !== "hunterXp") return null;
  const ids = Array.isArray(cmd.ids) ? cmd.ids.slice(0, 8) : [], xp = Math.max(0, Math.min(2000, Math.floor(Number(cmd.xp) || 0))), ups = [];
  for (const id of ids) { const p = s.people.find(q => q.id === id && q.nation === nat.id); if (!isHunter(s, p) || p.controlled) continue; const o = hunterGain(s, p, xp, api); if (o.up) { ups.push(p.name); api.news(s, nat, "boss", `${p.name} ตื่นพลังซ้ำ เลื่อนเป็นฮันเตอร์แรงค์ ${H_RANKS[hRank(p)]}!`, p.x, p.y, "ตื่นพลังซ้ำ", "good"); } }
  return { ok: true, xp, ups };
}
