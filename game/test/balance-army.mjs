// วัดดาเมจรวมลูกน้อง: เหมือน test/balance.mjs แต่ป้อนศพให้สายอัญเชิญปลุกก่อนจับเวลา
import { generateWorld } from "../src/world.js";
import { createSim } from "../src/sim.js";
import { PATHS } from "../src/config.js";
import * as SK from "../src/skills.js";
import * as HN from "../src/hunter.js";
import * as GR from "../src/gear.js";
import * as ACT from "../src/action.js";
import { lvRank } from "../src/price.js";
const s = createSim(generateWorld()), used = new Set(), T = 40, DT = 1 / 20;
const LV = (process.argv[2] || "22,39,64,94").split(",").map(Number), NAMES = PATHS.map(p => p.race), INT = +(process.argv[3] || 0);
const I = (o = {}) => ({ mx: 0, my: 0, attack: false, skill: false, potion: false, awake: false, path: -1, alt: false, aim: null, wsk: 0, swap: false, ...o });
function hero(n, lvl) {
  const a = ACT.createAction(s); for (const k of ["onSlay", "onInst", "onSkill", "onCrush", "onBld", "onTroop", "onMastery", "onBody", "onHunter"]) a[k] = () => {};
  const p = s.people.find(q => q.alive && q.nation === n && !q.controlled && !q.shade && !used.has(q.id)) || s.people.find(q => q.alive && q.nation === n && !q.controlled); used.add(p.id);
  p.cls = "sword"; p.lvl = lvl; a.bag.h = { sv: 2, lvls: lvl - 1 }; SK.skSync(a.bag, n); const h = HN.H(a.bag);
  const q = lvRank(lvl), r = GR.rng(77 + lvl); a.bag.eq = {}; for (const ty of [0, 5, 6, 9, 10, 11, 7]) { const it = GR.makeGear(r, 5000 + ty, ty, q, lvl); if (it && it.slot && !a.bag.eq[it.slot]) a.bag.eq[it.slot] = it; }
  { const left = HN.statLeft(h), it = Math.floor(left * INT), st = Math.floor((left - it) * 0.6), vi = left - it - st; if (left > 0) HN.addStats(a.bag, { str: st, vit: vi, int: it }); }
  if (lvl >= 25) SK.ultPick(a.bag, n, 0);
  for (let guard = 0, any = true; any && guard < 400; guard++) { any = false; for (let i = 0; i < SK.SL_N; i++) if (SK.skPts(a.bag) > 0 && SK.skUp(a.bag, i, n)) any = true; }
  ACT.enter(a, p); a.fat = true; a.spawnIn = 1e9; a.syncT = 1e9; a.monsters.length = 0; p.hp = ACT.maxHp(a, p); return { a, p };
}
const dummy = (a, x, y) => { const m = { id: a.nextId++, kind: "orc", lvl: 1, x, y, hp: 1e12, max: 1e12, dmg: 0, cd: 1e9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, speed: 0 }; a.monsters.push(m); return m; };
function dps(n, lvl, count) {
  const { a, p } = hero(n, lvl), ms = [], x0 = p.x, y0 = p.y, ref = ACT.gateRef(lvl);
  // ป้อนศพมอนเลเวลเดียวกันรอบตัว แล้วกดสกิลช่องแรกซ้ำ ๆ 8 วินาที ให้สายอัญเชิญปลุกจนเต็ม
  for (let t = 0, f = 0; t < 8 && a.hero; t += DT, f++) { if (f % 10 === 0 && a.corpses.length < 6) for (let k = 0; k < 6; k++) a.corpses.push({ x: p.x + Math.cos(k) * 1.5, y: p.y + Math.sin(k) * 1.5, kind: "orc", lvl, max: ref.hp, dmg: ref.dmg, t: 30 }); a.mp = 1e6; p.hp = ACT.maxHp(a, p); ACT.update(a, DT, I({ path: f % 4 === 0 ? 0 : -1 })); for (let i = 0; i < 12; i++) if (a.cds) a.cds[i] = 0; }
  a.corpses.length = 0; a.mp = SK.manaMax(a.bag, lvl);
  for (let k = 0; k < count; k++) ms.push(dummy(a, 0, 0)); let f = 0;
  const place = () => ms.forEach((m, k) => { const an = count > 1 ? k * 6.283 / count : 0; m.x = p.x + Math.cos(an) * 1.1; m.y = p.y + Math.sin(an) * 1.1; m.hp = Math.max(m.hp, 1e11); m.cc = 0; });
  let dmg = 0, prev = ms.map(m => m.hp), al0 = a.allies.length;
  for (let t = 0; t < T && a.hero; t += DT, f++) { p.hp = ACT.maxHp(a, p); p.x = x0; p.y = y0; place(); prev = ms.map(m => m.hp);
    ACT.update(a, DT, I({ attack: true, path: f % 12 < 10 ? f % 12 : -1, skill: f % 12 === 10, wsk: f % 6 === 3 ? 1 + (Math.floor(f / 6) % 4) : 0 }));
    ms.forEach((m, k) => { if (m.hp < prev[k]) dmg += prev[k] - m.hp; }); }
  const o = { dps: dmg / T, allies: Math.max(al0, a.allies.length) }; if (a.hero) ACT.leave(a); return o;
}
const fmt = v => (v >= 1e3 ? (v / 1e3).toFixed(1) + "k" : Math.round(v) + ""), pad = (t, n) => String(t).padEnd(n);
for (const cnt of [1, 6]) { const R = {}; console.log(`\n== รวมลูกน้อง · ${cnt} เป้า · ดาเมจ/วิ (จำนวนลูกน้อง) · เทียบเฉลี่ย ==\n` + pad("เผ่า", 20) + LV.map(l => pad("Lv" + l, 18)).join(""));
  for (let n = 0; n < 7; n++) R[n] = LV.map(l => dps(n, l, cnt));
  for (let n = 0; n < 7; n++) console.log(pad(NAMES[n], 20) + LV.map((l, i) => { const m = [0, 1, 2, 3, 4, 5, 6].reduce((x, k) => x + R[k][i].dps, 0) / 7; return pad(`${fmt(R[n][i].dps)} (${R[n][i].allies}) ${Math.round(R[n][i].dps / m * 100)}`, 18); }).join("")); }
process.exit(0);
