// ทหารเกณฑ์ประจำค่าย (แนวคิดและตัวเลขจาก gonna5 src/rules/military.js): เกณฑ์ชาวเมืองผู้ใหญ่เข้าประจำค่ายทหาร
// - ค่ายขั้น 1–3 รับทหารได้ ARMY.cap คน · ทหารรวมไม่เกินครึ่งหนึ่งของผู้ใหญ่ในเมือง
// - ทหารไม่ทำงานของชาวบ้าน: เดินลาดตระเวนรอบเมือง เห็นผู้บุกรุกก็เข้าตี · คนที่ไม่เคยฝึกอาชีพได้อาชีพนักสู้ระหว่างเป็นทหาร
// - ทุกวัน: ค่าจ้างคนละ ARMY.wage ทอง กินอาหารเพิ่มคนละ ARMY.meal · คลังไม่พอจ่าย คนที่ไม่ได้ค่าจ้างหนีทัพกลับไปเป็นชาวบ้าน
// - เมืองมีความสุขและคลังพอจ่าย: มีอาสาสมัครมาสมัครเองวันเว้นวัน (ปิดได้)
// - ประเทศที่ระบบคุม: เกณฑ์ไว้เฝ้าเมืองเล็กน้อย มีศึกหรือผู้บุกรุกแล้วเกณฑ์เพิ่ม หมดศึกปลดกลับไปทำงาน
// สถานะ: p.sol = 1 ทหาร (มีอาชีพอยู่ก่อน) | 2 ทหาร (ได้อาชีพตอนเกณฑ์ ปลดแล้วคืนเป็นชาวบ้าน) · p.solP = 1 เส้นลาดตระเวนที่ระบบตั้งให้ · nat.sol = จำนวนทหาร · nat.volunteer
import { CFG, PATHS, CLASSES } from "./config.js";
import { passable } from "./world.js";
import { hyp } from "./dmath.js";

const DAY = CFG.DAY, YEAR = DAY * CFG.DAYS_PER_SEASON * 4;
export const ARMY = {
  cap: [0, 4, 8, 12],           // ค่ายขั้น 1–3 รับทหารได้กี่คน
  wage: 2, meal: 1,             // ทองและอาหารเพิ่มต่อคนต่อวัน
  maxShare: 0.5,                // ทหารไม่เกินสัดส่วนนี้ของผู้ใหญ่
  volHappy: 65, volShare: 0.2,  // อาสาสมัคร: ความสุขอย่างน้อยเท่านี้ และทหารยังไม่ถึงสัดส่วนนี้
  volDays: 5,                   // คลังต้องจ่ายค่าจ้างได้อย่างน้อยกี่วัน ถึงจะมีอาสาสมัคร
  keep: 0.08, war: 0.25,        // ระบบคุม: สัดส่วนทหารยามสงบ · ยามมีศึก
  see: 10, town: 14,            // ทหารเห็นผู้บุกรุกไกลเท่านี้จากตัว · หรือผู้บุกรุกเข้าใกล้เมืองหลวงเท่านี้
};
const DEF_CLS = Object.keys(CLASSES)[0];
const lv = b => Math.max(1, Math.min(3, b.lv || 1));
const adult = (s, p) => (s.t - p.born) / YEAR >= CFG.ADULT_AGE;
const camps = (s, nat) => s.buildings.filter(b => b.nation === nat.id && b.type === "camp" && !b.broken);
export const armyCap = (s, nat) => camps(s, nat).reduce((a, b) => a + ARMY.cap[lv(b)], 0);
export const soldiersOf = (s, nat) => s.people.filter(p => p.alive && p.nation === nat.id && p.sol);
const canServe = (s, p) => p.alive && !p.sol && !p.controlled && !p.undead && !p.merc && !p.shade && !p.sea && p.cls !== "healer" && adult(s, p);
/** เกณฑ์ได้อีกกี่คน (ติดที่ค่ายหรือสัดส่วนผู้ใหญ่) */
export function draftRoom(s, nat) { const n = soldiersOf(s, nat).length; return Math.max(0, Math.min(armyCap(s, nat) - n, Math.floor(nat.adults * ARMY.maxShare) - n)); }

function enlist(s, api, p) {
  p.sol = p.cls ? 1 : 2;
  if (!p.cls) { p.cls = DEF_CLS; p.lvl = 1; p.xp = 0; p.hp = -1; }
  api.release(s, p); api.setJob(s, p, null); p.carry = null; p.path = null; p.wait = 0; if (p.state !== "sleep") p.state = "idle";
}
export function discharge(s, api, p) {
  if (p.sol === 2) { p.cls = null; p.mount = 0; }
  p.sol = undefined; if (p.solP) { p.patrol = null; p.pk = 0; p.solP = undefined; }
  p.atk = null;
}
/** เกณฑ์ k คน: คนที่มีอาชีพนักสู้อยู่แล้วไปก่อน คืนจำนวนที่เกณฑ์ได้ */
export function draft(s, api, nat, k) {
  let n = Math.min(k, draftRoom(s, nat)), got = 0; if (n <= 0) return 0;
  for (const pass of [1, 0]) for (const p of s.people) { if (got >= n) break; if (p.nation !== nat.id || !canServe(s, p) || !!p.cls !== !!pass) continue; enlist(s, api, p); got++; }
  nat.sol = (nat.sol || 0) + got;
  return got;
}
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
/** งานของทหาร (เรียกจาก chooseJob): ตั้งเส้นลาดตระเวนรอบเมืองให้ถ้ายังไม่มีคำสั่ง */
export function soldierJob(s, api, p, nat) {
  if (!p.patrol && !(p.post >= 0)) {
    const n = s.world.n, r = 5 + Math.min(6, Math.floor(nat.pop / 15)), a = (p.id * 5 + Math.floor(s.t / DAY)) % 8, b = (a + 2 + p.id % 3) % 8, ok = i => passable(s.world.tile[i]) && s.bgrid[i] < 0;
    const t1 = api.ringSearch(s, nat.cx + DIRS[a][0] * r, nat.cy + DIRS[a][1] * r, 0, 3, ok), t2 = api.ringSearch(s, nat.cx + DIRS[b][0] * r, nat.cy + DIRS[b][1] * r, 0, 3, ok);
    if (t1 >= 0 && t2 >= 0 && t1 !== t2) { p.patrol = [t1, t2]; p.pk = 0; p.order = t1; p.solP = 1; }
    else p.wait = 60;
  } else p.wait = 20;
  return true;
}
/** ทุก 30 นาที: ทหารที่ว่างมือเข้าตีผู้บุกรุกที่เห็น */
export function stepArmy(s) {
  if (!s.beasts.length) return;
  for (const p of s.people) {
    if (!p.alive || !p.sol || p.atk || p.controlled) continue;
    const nat = s.nations[p.nation]; let best = null, bd = 1e9;
    for (const b of s.beasts) {
      if (b.gone || b.hp <= 0 || b.target !== p.nation || b.from === p.nation) continue;
      const d = hyp(b.x - p.x, b.y - p.y);
      if ((d <= ARMY.see || hyp(b.x - nat.cx, b.y - nat.cy) <= ARMY.town) && d < bd) { bd = d; best = b; }
    }
    if (best) p.atk = { k: "m", id: best.id, n: -1 };
  }
}
/** ทุกวัน: ค่าจ้าง อาหาร หนีทัพ อาสาสมัคร และการเกณฑ์ของประเทศที่ระบบคุม */
export function dailyArmy(s, api) {
  const day = Math.floor(s.t / DAY);
  for (const nat of s.nations) {
    let list = soldiersOf(s, nat);
    const cap = armyCap(s, nat);
    if (!list.length && !cap) { nat.sol = 0; continue; }
    for (const p of list) if (p.solP) { p.patrol = null; p.pk = 0; p.solP = undefined; }      // เปลี่ยนเส้นลาดตระเวนทุกวัน
    const lim = Math.min(cap, Math.floor(nat.adults * ARMY.maxShare));
    if (list.length > lim) { for (const p of list.slice(lim)) discharge(s, api, p); if (nat.player) api.logEvent(s, nat.id, `ค่ายทหารรับได้ ${lim} คน ทหาร ${list.length - lim} คนถูกปลดกลับไปเป็นชาวบ้าน`); list = list.slice(0, lim); }
    const paid = Math.min(list.length, Math.floor(Math.max(0, nat.gold) / ARMY.wage));
    if (paid) { nat.gold -= paid * ARMY.wage; if (nat.today) nat.today.upkeep -= paid * ARMY.wage; }
    if (paid < list.length) {
      for (const p of list.slice(paid)) discharge(s, api, p);
      api.logEvent(s, nat.id, `คลังไม่พอจ่ายค่าจ้าง ทหาร ${list.length - paid} คนหนีทัพกลับไปเป็นชาวบ้าน`);
      list = list.slice(0, paid);
    }
    if (PATHS[nat.id].eat > 0) nat.food = Math.max(0, nat.food - list.length * ARMY.meal);
    let n = list.length;
    if (nat.player) {
      if (nat.volunteer !== false && nat.happy >= ARMY.volHappy && n < Math.floor(nat.adults * ARMY.volShare) && nat.gold >= (n + 1) * ARMY.wage * ARMY.volDays && (day + nat.id) % 2 === 0 && draft(s, api, nat, 1)) { n++; api.logEvent(s, nat.id, `มีอาสาสมัครมาสมัครเป็นทหาร 1 คน (รวม ${n})`); }
    } else if (!nat.dormant) {
      const threat = s.beasts.some(b => !b.gone && b.hp > 0 && (b.target === nat.id || b.from === nat.id) && !b.world);
      const want = Math.max(0, Math.min(lim, Math.floor(nat.adults * (threat ? ARMY.war : ARMY.keep)), Math.floor((nat.gold - 60) / (ARMY.wage * 6))));
      if (n < want) n += draft(s, api, nat, Math.min(2, want - n));
      else if (n > want + 1 && !threat) { discharge(s, api, list[n - 1]); n--; }
    }
    nat.sol = n;
  }
}
/** คำสั่งของผู้เล่น: draft { k } · discharge { k | person } · volunteer { on } */
export function armyCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error });
  switch (cmd.type) {
    case "draft": {
      if (!armyCap(s, nat)) return fail("ต้องมีค่ายประจำสายก่อน");
      const k = Math.max(1, Math.min(30, Math.floor(Number(cmd.k) || 1)));
      if (draftRoom(s, nat) <= 0) return fail(soldiersOf(s, nat).length >= armyCap(s, nat) ? "ค่ายทหารเต็มแล้ว สร้างหรืออัปเกรดค่ายเพิ่ม" : "ทหารเกินครึ่งของผู้ใหญ่ไม่ได้");
      const got = draft(s, api, nat, k); if (!got) return fail("ไม่มีผู้ใหญ่ว่างให้เกณฑ์");
      return { ok: true, n: got, total: nat.sol };
    }
    case "discharge": {
      let list = soldiersOf(s, nat);
      if (cmd.person !== undefined) list = list.filter(p => p.id === cmd.person); else list = list.slice(Math.max(0, list.length - Math.max(1, Math.min(60, Math.floor(Number(cmd.k) || 1)))));
      if (!list.length) return fail("ไม่มีทหารให้ปลด");
      for (const p of list) discharge(s, api, p);
      nat.sol = Math.max(0, (nat.sol || 0) - list.length);
      return { ok: true, n: list.length, total: nat.sol };
    }
    case "volunteer": nat.volunteer = !!cmd.on; return { ok: true, on: nat.volunteer };
  }
  return null;
}
