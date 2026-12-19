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
const LV = [7, 22, 39, 64, 94, 130], NAMES = PATHS.map(p => p.race);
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
const fmt = v => (v >= 1e6 ? (v / 1e6).toFixed(2) + "M" : v >= 1e3 ? (v / 1e3).toFixed(1) + "k" : Math.round(v) + ""), pad = (t, n) => String(t).padEnd(n), R = {};
console.log("== ดาเมจต่อวินาที เป้าเดียว (เปิดความเหนื่อย) ==\n" + pad("เผ่า", 20) + LV.map(l => pad("Lv" + l, 9)).join(""));
for (let n = 0; n < 7; n++) { R[n] = LV.map(l => dps(n, l, 1)); console.log(pad(NAMES[n], 20) + R[n].map(o => pad(fmt(o.dps), 9)).join("")); }
console.log("\n== ดาเมจต่อวินาที รวม 6 เป้าล้อมตัว ==\n" + pad("เผ่า", 20) + LV.map(l => pad("Lv" + l, 9)).join("")); const A = {};
for (let n = 0; n < 7; n++) { A[n] = LV.map(l => dps(n, l, 6)); console.log(pad(NAMES[n], 20) + A[n].map(o => pad(fmt(o.dps), 9)).join("")); }
console.log("\n== เทียบค่าเฉลี่ย 7 เผ่า (100 = เท่าค่าเฉลี่ย) · เป้าเดียว / 6 เป้า ==");
for (let n = 0; n < 7; n++) console.log(pad(NAMES[n], 20) + LV.map((l, i) => { const m1 = [0, 1, 2, 3, 4, 5, 6].reduce((x, k) => x + R[k][i].dps, 0) / 7, m6 = [0, 1, 2, 3, 4, 5, 6].reduce((x, k) => x + A[k][i].dps, 0) / 7; return pad(`${Math.round(R[n][i].dps / m1 * 100)}/${Math.round(A[n][i].dps / m6 * 100)}`, 9); }).join(""));
console.log("\n== ไม่เปิดความเหนื่อย: ดาเมจเป้าเดียวเพิ่มกี่เท่า (Lv39) =="); console.log([0, 1, 2, 3, 4, 5, 6].map(n => `${NAMES[n]} ×${(dps(n, 39, 1, false).dps / R[n][2].dps).toFixed(2)}`).join(" · "));
console.log("\n== มอนสเตอร์ของเกตเทียบจักรพรรดิเลเวลเดียวกัน (ค่าเฉลี่ย 7 เผ่า) ==");
console.log(pad("เกต", 8) + pad("เลือดมอน", 10) + pad("ฆ่า1ตัว", 9) + pad("มอนตี/ครั้ง", 12) + pad("%เลือดเรา", 10) + pad("ตายใน(1ตัว)", 13) + pad("มอนทั้งเกต", 11) + pad("เคลียร์(นาที)", 14) + "บอส(นาที)");
LV.forEach((l, i) => { const r = lvRank(l), ref = ACT.gateRef(l); ref.hp *= GATE_HP_K[r]; const d1 = [0, 1, 2, 3, 4, 5, 6].reduce((x, k) => x + R[k][i].dps, 0) / 7, d6 = [0, 1, 2, 3, 4, 5, 6].reduce((x, k) => x + A[k][i].dps, 0) / 7; let per = 0, td = 0, mh = 0; for (let n = 0; n < 7; n++) { const t = taken(n, l); per += t.per / 7; td += t.dps / 7; mh += t.mh / 7; }
  const mobs = gateMobs({ id: 1, rank: r, lv: l }), tot = mobs * ref.hp * 1.1, boss = tot * GATE_BOSS_HP * GATE_BOSS_K[r];
  console.log(pad("EDCBAS"[r] + " Lv" + l, 8) + pad(fmt(ref.hp), 10) + pad((ref.hp / d1).toFixed(1) + " วิ", 9) + pad(fmt(per), 12) + pad((per / mh * 100).toFixed(1) + "%", 10) + pad((mh / td).toFixed(1) + " วิ", 13) + pad(mobs + " ตัว", 11) + pad((tot / d6 / 60).toFixed(1), 14) + (boss / d1 / 60).toFixed(1)); });
process.exit(0);
