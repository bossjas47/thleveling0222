// มนุษย์ฮันเตอร์: ประชาชนผู้ใหญ่ทุกคนตื่นพลัง มีแรงค์ E–S และสาย 6 สาย (ยังทำงานในเมืองตามเดิม)
// แรงค์และสายตั้งต้นคิดจากเลขประจำตัว จึงไม่ต้องย้ายข้อมูลโลกเก่า · เลเวล/แรงค์ที่เลื่อนแล้วเก็บบนตัวคน (hl hx hr)
import { GATE_T, peril, gateStones, gateLeft, gateName, gateTrue } from "./peril.js";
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
// ลูกสืบทอดแรงค์: ฐาน = ค่าเฉลี่ยแรงค์พ่อแม่ ปัดขึ้น · สุ่มรอบฐาน แล้วเทียบกับการสุ่มแบบคนทั่วไป เอาผลที่ดีกว่า
export const INHERIT = [[0, 0.55], [-1, 0.25], [1, 0.17], [2, 0.03]];      // [ต่างจากฐานกี่ขั้น, โอกาส]
export function inheritRank(id, mr, fr, v) {
  const base = Math.ceil(((mr === undefined ? fr : mr) + (fr === undefined ? mr : fr)) / 2); let d = 0, x = v;
  for (const [k, p] of INHERIT) { x -= p; if (x < 0) { d = k; break; } }
  return Math.max(rank0(id), Math.max(0, Math.min(5, base + d)));
}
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
// ---------- ทีมสำรวจ: ส่งฮันเตอร์ไปเคลียร์เกตเอง (เราไม่ต้องเข้าเอง) หินมานาเข้าคลังหินของเมือง ----------
export const EX_POW = [1, 3, 8, 20, 45, 100], EX_NEED = [3, 9, 24, 60, 135, 300];      // พลังต่อคนตามแรงค์ · พลังที่เกตต้องการ (ราว 3 คนแรงค์เดียวกัน)
export const EX_TIME = 0.5, EX_DIE = 0.2, EX_HURT = 0.5, EX_AUTO_P = 0.8;             // ใช้เวลาครึ่งวัน · แพ้แบบพลังไม่ถึง 60%: ตายคนละ 20% · แพ้: บาดเจ็บคนละ 50% · ส่งอัตโนมัติเมื่อโอกาสชนะ ≥ 80%
export const hPow = p => EX_POW[hRank(p)] * (1 + 0.03 * (hLv(p) - 1));
export const exNeed = g => EX_NEED[g.rank] * (g.red ? 2 : 1) * (g.sp ? 2 : 1);
export const exChance = (pow, g) => Math.max(0.05, Math.min(0.95, 0.5 + 0.9 * (pow / exNeed(g) - 1)));
export const hBusy = (s, p) => p.exU > s.t;                                             // ออกสำรวจหรือพักฟื้นอยู่
const exList = s => { const P = peril(s); return P.ex || (P.ex = []); };
export const exOf = (s, nation) => exList(s).filter(e => e.nat === nation);
const freeH = (s, nat) => s.people.filter(p => p.nation === nat.id && !p.controlled && isHunter(s, p) && !hBusy(s, p));
function exSend(s, nat, g, team, api) {
  const until = s.t + EX_TIME * CFG.DAY, pow = team.reduce((x, p) => x + hPow(p), 0); for (const p of team) p.exU = until;
  exList(s).push({ nat: nat.id, gate: g.id, ids: team.map(p => p.id), until, pow });
  api.news(s, nat, "boss", `ทีมฮันเตอร์ ${team.length} คนออกไปเคลียร์${gateName(g)} โอกาสสำเร็จ ${Math.round(exChance(pow, g) * 100)}%`, g.x, g.y, "ทีมสำรวจออกเดินทาง", "");
  return { ok: true, until, chance: exChance(pow, g) };
}
export function stepHunters(s, api) {
  const P = peril(s), L = P.ex; 
  if (L && L.length) for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (s.t < e.until) continue; L.splice(i, 1);
    const nat = s.nations[e.nat], g = P.gates.find(q => q.id === e.gate), team = e.ids.map(id => s.people.find(p => p.id === id)).filter(p => p && p.alive);
    if (!g || !team.length) continue;                 // เกตถูกคนอื่นปิดไปก่อน: กลับมือเปล่า
    const pow = team.reduce((x, p) => x + hPow(p), 0), win = api.rand(s) < exChance(pow, g);
    if (win) { const n = gateLeft(s, g), r = api.command(s, { type: "gateClear", nation: nat.id, id: g.id }); if (!r || !r.ok) continue;
      const M = P.gm && P.gm[g.id]; if (M) M.mined = M.total; nat.ms = nat.ms || [0, 0, 0, 0, 0, 0]; nat.ms[g.rank] += n;
      const xp = hXpGate(g.rank, g.red), ups = []; for (const p of team) if (hunterGain(s, p, xp, api).up) ups.push(p.name);
      api.news(s, nat, "boss", `ทีมฮันเตอร์เคลียร์${gateTrue(g)}สำเร็จ ได้หินมานา ${n} ก้อนเข้าคลังหิน${ups.length ? ` · ${ups.join(", ")} เลื่อนแรงค์!` : ""}`, g.x, g.y, "ทีมสำรวจกลับมา", "good"); }
    else { const weak = pow < exNeed(g) * 0.6, dead = [], hurt = [];
      for (const p of team) { if (weak && api.rand(s) < EX_DIE) { dead.push(p.name); api.kill(s, p, `เสียชีวิตในเกต${gateTrue(g)}`); } else if (api.rand(s) < EX_HURT) { hurt.push(p.name); p.exU = s.t + HUN_REST * CFG.DAY; } }
      api.news(s, nat, "boss", `ทีมฮันเตอร์เคลียร์${gateTrue(g)}ไม่สำเร็จ${dead.length ? ` · เสียชีวิต: ${dead.join(", ")}` : ""}${hurt.length ? ` · บาดเจ็บ: ${hurt.join(", ")}` : ""}`, g.x, g.y, "ทีมสำรวจล้มเหลว", "bad"); }
  }
  // ส่งอัตโนมัติ (ฟังก์ชันนี้ถูกเรียกทุกชั่วโมงในเกม)
  for (const nat of s.nations) { if (!nat.hauto || !nat.player) continue; const busy = new Set(exList(s).map(e => e.gate)), free = freeH(s, nat).sort((a, b) => hPow(b) - hPow(a) || a.id - b.id).slice(0, HUN_PARTY); if (!free.length) continue;
    const pow = free.reduce((x, p) => x + hPow(p), 0), g = P.gates.filter(q => !busy.has(q.id) && exChance(pow, q) >= EX_AUTO_P).sort((a, b) => b.rank - a.rank || a.id - b.id)[0];
    if (g) exSend(s, nat, g, free, api); }
}
export function hunterCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error });
  if (cmd.type === "expedition" && cmd.ruin === undefined) {   // มี ruin = คณะสำรวจซากโบราณ (civic.js) ไม่ใช่ทีมฮันเตอร์เคลียร์เกต
    const P = peril(s), g = P.gates.find(q => q.id === cmd.gate); if (!g) return fail("เกตนี้ปิดไปแล้ว"); if (exList(s).some(e => e.gate === g.id)) return fail("มีทีมอื่นกำลังเคลียร์เกตนี้อยู่");
    const ids = Array.isArray(cmd.ids) ? [...new Set(cmd.ids)].slice(0, HUN_PARTY) : [], team = ids.map(id => s.people.find(p => p.id === id && p.nation === nat.id)).filter(p => p && !p.controlled && isHunter(s, p) && !hBusy(s, p));
    if (!team.length) return fail("ไม่มีฮันเตอร์ที่ว่าง"); return exSend(s, nat, g, team, api);
  }
  if (cmd.type === "huntAuto") { nat.hauto = cmd.on ? 1 : 0; return { ok: true, on: !!nat.hauto }; }
  if (cmd.type === "stoneTake") { const m = (nat.ms || [0, 0, 0, 0, 0, 0]).map(n => Math.floor(n || 0)); if (!m.some(n => n > 0)) return fail("คลังหินว่าง"); nat.ms = [0, 0, 0, 0, 0, 0]; return { ok: true, ms: m }; }
  if (cmd.type !== "hunterXp") return null;
  const ids = Array.isArray(cmd.ids) ? cmd.ids.slice(0, 8) : [], xp = Math.max(0, Math.min(2000, Math.floor(Number(cmd.xp) || 0))), ups = [];
  for (const id of ids) { const p = s.people.find(q => q.id === id && q.nation === nat.id); if (!isHunter(s, p) || p.controlled) continue; const o = hunterGain(s, p, xp, api); if (o.up) { ups.push(p.name); api.news(s, nat, "boss", `${p.name} ตื่นพลังซ้ำ เลื่อนเป็นฮันเตอร์แรงค์ ${H_RANKS[hRank(p)]}!`, p.x, p.y, "ตื่นพลังซ้ำ", "good"); } }
  return { ok: true, xp, ups };
}
