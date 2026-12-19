// เครื่องมือวัดความกดดันของบอส (ไม่ใช่ชุดทดสอบ): node test/bossbal.mjs · K=kind1,kind2 เลือกเฉพาะตัว · บอทยืนนิ่งไม่หลบ = กรณีเลวร้ายสุด
// เครื่องมือวัดสมดุล (ไม่ใช่ชุดทดสอบผ่าน/ไม่ผ่าน): node test/balance.mjs
// บอทยืนตี + กดสกิลเผ่าทุกช่อง + สกิลอาวุธทุกท่า ใส่หุ่น 40 วินาที ด้วยมานาและความเหนื่อยจริง · เทียบกับมอนของเกตเลเวลเดียวกัน
import { generateWorld } from "../src/world.js";
import { createSim } from "../src/sim.js";
import { PATHS } from "../src/config.js";
import * as SK from "../src/skills.js";
import * as HN from "../src/hunter.js";
import * as GR from "../src/gear.js";
import * as ACT from "../src/action.js";
import { GATE_T, gateMobs, GATE_BOSS_HP, GATE_LIVE, GATE_HP_K, GATE_BOSS_K } from "../src/peril.js";
import { lvRank } from "../src/price.js";
const s = createSim(generateWorld()), used = new Set(), T = 40, DT = 1 / 20;
const LV = [94], NAMES = PATHS.map(p => p.race);
const I = (o = {}) => ({ mx: 0, my: 0, attack: false, skill: false, potion: false, awake: false, path: -1, alt: false, aim: null, wsk: 0, swap: false, ...o });
function hero(n, lvl, fat = true) {
  const a = ACT.createAction(s); for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop", "onMastery", "onBody", "onHunter"]) a[k] = () => {};
  const p = s.people.find(q => q.alive && q.nation === n && !q.controlled && !q.shade && !used.has(q.id)) || s.people.find(q => q.alive && q.nation === n && !q.controlled); used.add(p.id);
  p.cls = "sword"; p.lvl = lvl; a.bag.h = { sv: 2, lvls: lvl - 1 }; SK.skSync(a.bag, n); const h = HN.H(a.bag);
  const q = lvRank(lvl), r = GR.rng(77 + lvl); a.bag.eq = {}; for (const ty of [0, 5, 6, 9, 10, 11, 7]) { const it = GR.makeGear(r, 5000 + ty, ty, q, lvl); if (it && it.slot && !a.bag.eq[it.slot]) a.bag.eq[it.slot] = it; }
  { const left = HN.statLeft(h), st = Math.floor(left * 0.6), vi = left - st; if (left > 0) HN.addStats(a.bag, { str: st, vit: vi }); }      // แต้มสถานะ: พละกำลัง 60% ร่างกาย 40%
  if (lvl >= 25) SK.ultPick(a.bag, n, 0);
  for (let guard = 0, any = true; any && guard < 400; guard++) { any = false; for (let i = 0; i < SK.SL_N; i++) if (SK.skPts(a.bag) > 0 && SK.skUp(a.bag, i, n)) any = true; }      // แต้มสกิล: ไล่อัปทุกช่องเท่า ๆ กัน
  ACT.enter(a, p); a.fat = fat; a.spawnIn = 1e9; a.syncT = 1e9; a.monsters.length = 0; p.hp = ACT.maxHp(a, p); return { a, p };
}
const dummy = (a, x, y) => { const m = { id: a.nextId++, kind: "orc", lvl: 1, x, y, hp: 1e12, max: 1e12, dmg: 0, cd: 1e9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, speed: 0 }; a.monsters.push(m); return m; };
function dps(n, lvl, count, fat = true) {
  const { a, p } = hero(n, lvl, fat), ms = [], x0 = p.x, y0 = p.y; for (let k = 0; k < count; k++) { const m = dummy(a, 0, 0); m.max = ACT.gateRef(lvl).hp; ms.push(m); } let f = 0;   // เลือดสูงสุดเท่ามอนจริง (ท่าที่คิดเป็น % ของเลือดสูงสุด เช่นพื้นน้ำแข็ง จะไม่เพี้ยน)
  const place = () => ms.forEach((m, k) => { const an = count > 1 ? k * 6.283 / count : 0; m.x = p.x + Math.cos(an) * 1.1; m.y = p.y + Math.sin(an) * 1.1; m.hp = Math.max(m.hp, 1e11); m.cc = 0; });
  let dmg = 0, prev = ms.map(m => m.hp);
  for (let t = 0; t < T && a.hero; t += DT, f++) { p.hp = ACT.maxHp(a, p); p.x = x0; p.y = y0; place(); prev = ms.map(m => m.hp);
    ACT.update(a, DT, I({ attack: true, path: f % 12 < 10 ? f % 12 : -1, skill: f % 12 === 10, wsk: f % 6 === 3 ? 1 + (Math.floor(f / 6) % 4) : 0 }));
    ms.forEach((m, k) => { if (m.hp < prev[k]) dmg += prev[k] - m.hp; }); }
  const o = { dps: dmg / T, hp: ACT.maxHp(a, p), allies: a.allies.length, mp: a.mp }; if (a.hero) ACT.leave(a); return o;
}
// มอนเกตเลเวลเดียวกันตีจักรพรรดิ 15 วิ: เลือดที่เสียต่อวินาที (ไม่หลบ ไม่ตีกลับ)
function taken(n, lvl) { const { a, p } = hero(n, lvl, true), ref = ACT.gateRef(lvl), mh = ACT.maxHp(a, p); const m = dummy(a, p.x + 0.8, p.y); m.dmg = ref.dmg; m.cd = 0; m.speed = 2; m.lvl = lvl; let lost = 0, hits = 0;
  for (let t = 0; t < 15 && a.hero; t += DT) { const h0 = p.hp; m.hp = 1e11; ACT.update(a, DT, I()); if (a.hero && p.hp < h0) { lost += h0 - p.hp; hits++; p.hp = mh; } }
  if (a.hero) ACT.leave(a); return { per: hits ? lost / hits : 0, dps: lost / 15, mh }; }

import { MONSTERS } from "../src/config.js";
const KINDS = process.env.K ? process.env.K.split(",") : ["dgboss", "boss", "wboss", "orcmage", "iceemp", "bloodknight", "archmage", "stormknight", "spiderq", "magmatitan", "nagaking", "redwyrm", "rockbear", "lichking", "minotaur", "hydra", "abyssknight", "eldertreant", "demonemp"];
const L = 94, ref = ACT.gateRef(L), out = [];
for (const kd of KINDS) { const row = [kd];
  for (const frac of [0.9, 0.4]) { let lost = 0, mh = 0, runs = 0, big = 0;
    for (const n of [2, 4]) { const { a, p } = hero(n, L, true); mh = ACT.maxHp(a, p); a.cave = null;
      const m = { id: a.nextId++, kind: kd, lvl: L, x: p.x + 4, y: p.y, hp: 1e9, max: 1e9, base: 1e9, elite: true, dmg: ref.dmg * 2.2, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, inst: true, mech: 1, alert: 99 }; a.monsters.push(m); m.called = true; let big0 = 0; a.onHurtN = d => { lost += d; big = Math.max(big, d / mh); p.hp += d; };
      let dead = 0; for (let t = 0; t < 30; t += DT) { m.hp = m.max * frac; for (const q of a.monsters) if (q !== m) q.hp = 0; p.hp = mh * 50; ACT.update(a, DT, I()); if (!a.hero) { dead++; break; } }
      runs++; if (process.env.DBG) console.log(kd, frac, "dead", dead, "dist", Math.hypot(m.x - p.x, m.y - p.y).toFixed(1), "rage", m.rage, "cc", m.cc, "hp%", (m.hp / m.max).toFixed(2)); if (a.hero) ACT.leave(a); }
    row.push((lost / runs / 30 / mh * 100).toFixed(1) + "%/วิ สูงสุด" + Math.round(big * 100) + "%"); }
  out.push(row); console.log(row[0].padEnd(13), "ปกติ:", row[1].padEnd(22), "คลั่ง:", row[2]); }
process.exit(0);
