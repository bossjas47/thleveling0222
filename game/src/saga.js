// มหากาพย์: แม่ทัพ · ประมงที่ท่าเรือ · ภัยพิบัติปลายฤดูกาล
// (ตัดกองเรือ โจรสลัด เกาะสมบัติ ไปรวมเป็นเส้นทางการค้าทางเรือใน civic.js แล้ว · ตัดราชวงศ์ ทายาท อภิเษกแล้ว ผู้เล่นคือผู้ปกครองอยู่แล้ว)
// ไม่แตะหน้าจอ ผลซ้ำได้เสมอ เรียกจาก sim.js ผ่าน api
import { terr } from "./terr.js";
import { dsin, dcos } from "./dmath.js";
import { CFG, MONSTERS } from "./config.js";
import { passable } from "./world.js";
import { rulerRank, seasonYear } from "./realm.js";
import { raidLvl } from "./frontier.js";
import { spawnBeasts, news } from "./events.js";

const DAY = CFG.DAY, YEAR = DAY * CFG.DAYS_PER_SEASON * 4, hyp = (x, y) => Math.sqrt(x * x + y * y);
const adult = (s, p) => (s.t - p.born) / YEAR >= CFG.ADULT_AGE;
export const CATA_YEAR = 40, CHAMP_COST = 150;
// แม่ทัพแต่ละคนมีสกิลติดตัว 1 อย่าง (p.champ = ลำดับ + 1)
export const CHAMP_SKILLS = [{ name: "โล่เหล็ก", desc: "รับความเสียหายน้อยลง 40%" }, { name: "คลั่งศึก", desc: "พลังชีวิตต่ำกว่าครึ่ง โจมตีแรงขึ้น 60%" }, { name: "ผู้นำทัพ", desc: "นักสู้ในกองตีแรงขึ้น 45% (ปกติ 25%)" }, { name: "นักล่าอสูร", desc: "ตีสัตว์ประหลาดแรง 2 เท่า" }];
export function saga(s) {
  const R = s.realm;
  if (!R.saga) R.saga = { cata: null };
  for (const nat of s.nations) if (nat.cataPts === undefined) nat.cataPts = 0;
  return R.saga;
}
// ตัดระบบขอพร ศรัทธา ปาฏิหาริย์ พลังเทพ และเกราะคุ้มเมืองแล้ว: โลกที่บันทึกก่อนหน้านั้นแปลงศรัทธาที่สะสมไว้เป็นทอง 1 ต่อ 1
// ทำครั้งเดียวตอนโหลด (แปลงแล้ว nat.faith หายไป จึงไม่แปลงซ้ำ) · เรียกจาก restoreInto ทั้งบนเซิร์ฟเวอร์และเครื่องผู้เล่น ผลจึงตรงกันทุกเครื่อง
export const FAITH_GOLD = 1;
export function unfaith(s) {
  for (const nat of s.nations) {
    if (nat.faith === undefined) continue;
    const g = Math.max(0, Math.floor((Number(nat.faith) || 0) * FAITH_GOLD));
    delete nat.faith; delete nat.aegis;
    if (!g) continue;
    nat.gold = (nat.gold || 0) + g;
    if (nat.player) news(s, nat, "quest", `ยกเลิกระบบขอพรและปาฏิหาริย์แล้ว ศรัทธาที่สะสมไว้ ${g} แปลงเป็นทอง ${g} เข้าคลัง`, nat.cx, nat.cy, "ศรัทธาแปลงเป็นทอง", "good");
  }
}
const count = (s, nat, type) => { let k = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === type) k++; return k; };
export const champsOf = (s, id) => s.people.filter(p => p.alive && p.nation === id && p.champ);
export const champLimit = nat => 1 + rulerRank(nat);
// แม่ทัพสั่งการ: นักสู้ใกล้ตัวไม่เกิน 6 คนรับคำสั่งเดียวกัน (fn ตั้งคำสั่งให้แต่ละคน)
export function band(s, p, fn) {
  if (!p.champ) return;
  let k = 0;
  for (const q of s.people) if (q.lead === p.id && q.alive && q.nation === p.nation && !q.controlled && q !== p) { fn(q); k++; }      // กองประจำตัว ตามไปทุกที่
  if (k) return;
  for (const q of s.people) { if (k >= 6) break; if (q !== p && q.alive && q.nation === p.nation && q.cls && !q.champ && !q.controlled && adult(s, q) && hyp(q.x - p.x, q.y - p.y) <= 8) { fn(q); k++; } }
}

/* ---------- ทุกชั่วโมง: ภัยพิบัติปลายฤดูกาล ---------- */
export function stepSaga(s, api) {
  const S = saga(s);
  // ภัยพิบัติปลายฤดูกาล: ประตูอสูรเปิดกลางแผนที่ ส่งฝูงอสูรตีทุกประเทศเป็นระลอกจนกว่าจะถูกทำลาย
  const R = s.realm;
  if (!S.cata && !R.winner && seasonYear(s) >= CATA_YEAR) {
    const n = s.world.n, players = s.nations.filter(o => o.player).length; let gx = n >> 1, gy = n >> 1;
    for (let r = 0; r < 60; r++) { let ok = false; for (let a = 0; a < 16 && !ok; a++) { const x = Math.round(n / 2 + dcos(a * 0.39) * r * 2), y = Math.round(n / 2 + dsin(a * 0.39) * r * 2); if (passable(s.world.tile[y * n + x]) && !s.nations.some(q => hyp(q.cx - x, q.cy - y) < terr(q) + 10)) { gx = x; gy = y; ok = true; } } if (ok) break; }
    const hp = Math.round(MONSTERS.gate.hp * (1 + 0.5 * Math.max(0, players - 1)));
    s.beasts.push({ id: s.nextId++, kind: "gate", lvl: raidLvl(s), x: gx + 0.5, y: gy + 0.5, hp, max: hp, dmg: MONSTERS.gate.dmg, target: -1, world: true, gate: true, hold: 0, gone: false, until: 1e12, hit: {}, aid: {} });
    S.cata = { wave: 0, nextAt: s.t + DAY, done: false, x: gx, y: gy };
    for (const o of s.nations) if (o.player) api.news(s, o, "boss", `ประตูอสูรเปิดขึ้นกลางแผนที่ ฝูงอสูรจะบุกทุกประเทศทุก 2 วันและแรงขึ้นทุกระลอก จนกว่าจะมีคนทำลายประตู (เข้าร่างไปตี สั่งทหารไปตี หรือส่งหน่วยพิเศษไปช่วยที่แท็บกองทัพ) รางวัลแบ่งตามความเสียหาย`, gx, gy, "ภัยพิบัติปลายฤดูกาล", "bad");
  }
  const C = S.cata;
  if (C && !C.done && s.t >= C.nextAt && s.beasts.some(b => b.gate && !b.gone)) {
    C.wave++; C.nextAt = s.t + 2 * DAY;
    for (const nat of s.nations) if (!(nat.player && !nat.online)) nat.cataPts = (nat.cataPts || 0) - 8;      // ประตูยังเปิด ทุกประเทศเสียเกียรติยศทุกระลอก
    for (const nat of s.nations) {
      if (nat.pop < 6 || (nat.player && !nat.online) || s.beasts.filter(b => b.target === nat.id).length > 14) continue;
      const cnt = Math.min(12, 3 + C.wave), at = spawnBeasts(s, api, nat, "demon", cnt, raidLvl(s) + C.wave);
      if (at) api.news(s, nat, "raid", `ฝูงอสูรระลอกที่ ${C.wave} จำนวน ${cnt} ตัวกำลังเข้าเมือง ปราบได้ตัวละ 2 เกียรติยศ · ประตูยังเปิดอยู่ ทุกประเทศเสียเกียรติยศ 8`, at[0], at[1], `ภัยพิบัติ ระลอก ${C.wave}`, "bad");
    }
  }
}
// ประตูอสูร (เรียกจาก stepWorldBoss ทุกนาทีเกม)
export function stepGate(s, api, b, i) {
  const C = saga(s).cata;
  if (b.gone || b.hp <= 0) {
    s.beasts.splice(i, 1); if (C) C.done = true;
    let total = 0; for (const k in b.hit) total += b.hit[k];
    for (const k in b.hit) {
      const nat = s.nations[k], share = b.hit[k] / Math.max(1, total); if (share < 0.03) continue;
      const g = 200 + Math.round(1500 * share), e = Math.max(1, Math.round(10 * share)), pts = Math.round(150 * share);
      nat.gold += g; nat.ess = (nat.ess || 0) + e; nat.cataPts = (nat.cataPts || 0) + pts;
      api.news(s, nat, "boss", `ประตูอสูรถูกทำลายแล้ว เราทำความเสียหาย ${Math.round(share * 100)}% ได้ทอง ${g} แก่นดันเจี้ยน ${e} และเกียรติยศ ${pts}`, b.x, b.y, "ปิดประตูอสูรสำเร็จ", "good");
    }
    for (const o of s.nations) if (o.player && !(b.hit[o.id] > 0)) api.news(s, o, "boss", "ประตูอสูรถูกประเทศอื่นทำลายแล้ว ฝูงอสูรหยุดบุก", b.x, b.y, "ภัยพิบัติสงบ", "good");
    for (const q of s.beasts) if (q.kind === "demon") q.until = Math.min(q.until || 1e12, s.t + 120);
    return;
  }
  if ((s.t + b.id * 7) % 60 !== 0) return;
  if (Object.keys(b.hit).length) for (const o of s.nations) if (!o.player && o.troops >= 2 && !b.aid[o.id]) b.aid[o.id] = 1;
  for (const k in b.aid) {
    const nat = s.nations[k]; if (nat.troops < 1) continue;
    const d = Math.min(b.hp, nat.troops * 5); b.hp -= d; b.hit[k] = (b.hit[k] || 0) + d;
    if (b.hp <= 0) { b.hp = 0; b.gone = true; break; }
  }
}

/* ---------- ทุกวัน: ประมงที่ท่าเรือ · แม่ทัพของประเทศที่ระบบคุม ---------- */
export function dailySaga(s, api) {
  saga(s);
  for (const nat of s.nations) { let np = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === "port" && !b.broken) np += 1 + 0.5 * ((b.lv || 1) - 1); if (np) nat.food += Math.round(30 * np); }      // ขั้นละ +50%      // ประมง (การค้าทางเรือย้ายไปเป็นเส้นทางการค้าทางเรือ)
  // ประเทศที่ระบบคุมยกย่องนักสู้เก่งสุดเป็นแม่ทัพ
  for (const nat of s.nations) if (!nat.player && nat.gold >= CHAMP_COST + 300 && champsOf(s, nat.id).length < 1) { const c = s.people.filter(p => p.alive && p.nation === nat.id && p.cls && !p.undead && adult(s, p)).sort((a, b) => (b.lvl || 1) - (a.lvl || 1))[0]; if (c) { c.champ = true; nat.gold -= CHAMP_COST; } }
}
// เกณฑ์กองประจำตัวแม่ทัพ: นักสู้ที่ยังไม่มีสังกัด 6 คนที่อยู่ใกล้ที่สุด
function muster(s, p) {
  for (const q of s.people) if (q.lead === p.id) q.lead = 0;
  const c = s.people.filter(q => q !== p && q.alive && q.nation === p.nation && q.cls && !q.champ && !q.lead && !q.undead && adult(s, q)).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y) || a.id - b.id).slice(0, 6);
  for (const q of c) q.lead = p.id;
  return c.length;
}
export function sagaCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error });
  switch (cmd.type) {
    case "champion": {
      const p = s.people.find(q => q.id === cmd.person);
      if (!p || !p.alive || p.nation !== nat.id || p.undead || !adult(s, p)) return fail("ไม่ใช่ประชากรของคุณ");
      if (!p.cls) return fail("ต้องเป็นนักสู้ที่มีอาชีพแล้ว");
      if (p.champ) return fail("เป็นแม่ทัพอยู่แล้ว");
      if (champsOf(s, nat.id).length >= champLimit(nat)) return fail(`ยศตอนนี้มีแม่ทัพได้ ${champLimit(nat)} คน เลื่อนยศเพื่อเพิ่ม`);
      if (nat.gold < CHAMP_COST) return fail(`ทองไม่พอ ต้องใช้ ${CHAMP_COST}`);
      nat.gold -= CHAMP_COST; p.champ = CHAMP_SKILLS[cmd.skill] ? cmd.skill + 1 : p.id % 4 + 1; p.lvl = Math.min(99, (p.lvl || 1) + 2); p.life = undefined; muster(s, p);
      api.news(s, nat, "hero", `${p.name} ได้รับแต่งตั้งเป็นแม่ทัพ สกิลติดตัว "${CHAMP_SKILLS[p.champ - 1].name}" พลังชีวิต 2.5 เท่า โจมตี 2 เท่า มีกองประจำตัว 6 คนที่ตามไปทุกคำสั่ง`, p.x, p.y, "แต่งตั้งแม่ทัพ", "good");
      return { ok: true };
    }
    case "muster": {
      const p = s.people.find(q => q.id === cmd.person); if (!p || !p.alive || p.nation !== nat.id || !p.champ) return fail("ไม่ใช่แม่ทัพของคุณ");
      return { ok: true, n: muster(s, p) };
    }
  }
  return null;
}
