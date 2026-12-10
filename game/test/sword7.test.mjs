// รอบ 7: ชุดท่าดาบตามดาบที่ถือ (ดาบปกติ 5 แบบ + ดาบตำนาน 6 เล่ม) · node test/sword7.test.mjs
import { createSim } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import * as ACT from "../src/action.js";
import * as SW from "../src/sword.js";
import { makeGear } from "../src/gear.js";
import { makeLegend } from "../src/legend.js";
import { WSK } from "../src/wskill.js";
let fail = 0; const ok = (c, t) => { if (!c) { fail++; console.log("FAIL", t); } };
const s = createSim(generateWorld()), I = (o = {}) => ({ mx: 0, my: 0, attack: false, skill: false, potion: false, awake: false, path: -1, alt: false, aim: null, wsk: 0, swap: false, trk: -1, ...o });
const setup = (key, cls = "sword") => {
  const a = ACT.createAction(s); a.onSlay = () => {}; const p = s.people.find(q => q.alive && q.nation === 2 && !q.controlled);
  if (p._tx === undefined) { p._tx = p.x; p._ty = p.y; } p.x = p._tx; p.y = p._ty; p.cls = cls; p.lvl = 20; a.bag.h = { sv: 2, sl: [5, 5, 5, 5, 5], lvls: 20 };
  if (key) { const it = key[0] === "v" ? makeGear(Math.random, 77, 0, 2, 5, 4, +key[1]) : makeLegend(key, 77, 5)[0]; it.wl = 10; a.bag.eq.weapon = it; if (key === "L04") { const o = makeLegend(key, 78, 5)[1]; if (o) a.bag.eq.off = o; } }
  ACT.enter(a, p); a.mp = 9999; p.hp = ACT.maxHp(a, p); a.spawnIn = 1e9; return { a, p };
};
const mob = (a, p, dx, extra = {}) => { const m = { id: a.nextId++, kind: "golem", lvl: 1, x: p.x + dx, y: p.y, hp: 1e7, max: 1e7, dmg: 0, cd: 9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, ...extra }; a.monsters.push(m); return m; };
const run = (a, t, inp) => { for (let k = 0; k < t / 0.05; k++) { ACT.update(a, 0.05, k === 0 ? I(inp) : I()); if (!a.hero) break; } };
const prime = (a, key, m) => { const S = a.ss || (ACT.swGauge(a), a.ss); S.blood = 100; S.heat = 100; if (key === "v3") { m.dp = 2; m.dpT = a.now + 20; } if (key === "L04") { m.vn = 6; m.vnT = a.now + 20; } };

// 1) ทุกชุด ทุกท่า: ใช้ได้ ไม่พัง ทำดาเมจ (หรือมีผลของท่า)
for (const key of SW.SET_IDS) {
  { const { a } = setup(key); ok(SW.ssKey(a) === key, `${key}: ถือแล้วต้องได้ชุดท่าของดาบ (ได้ ${SW.ssKey(a)})`); ACT.leave(a); }
  for (let j = 1; j <= 4; j++) {
    const { a, p } = setup(key), m = mob(a, p, 1.3), d = SW.SETS[key].sk[j - 1]; run(a, 0.05, {}); prime(a, key, m);
    const w = ACT.wslot(a, j); ok(w && w.def.name === d.name && w.open, `${key} ท่า ${j}: ปุ่มต้องเป็น ${d.name} และเปิดอยู่`);
    if (d.pas) { ok(!ACT.update(a, 0.05, I({ wsk: j })) && a.hero, `${key} ท่า ${j} ติดตัว`); ACT.leave(a); continue; }
    run(a, d.ch ? 2.6 : 0.4, { wsk: j }); if (d.x === "form" || d.x === "petal" || d.kind === "stealth") run(a, 0.6, { attack: true });
    run(a, 2.6, {});
    const dealt = 1e7 - m.hp, fx = d.x === "form" || d.x === "veil" || d.x === "bshield" || d.x === "dark" || d.x === "statue" || d.kind === "stealth";
    ok(a.hero && Number.isFinite(p.x) && Number.isFinite(p.hp) && Number.isFinite(m.hp), `${key} ท่า ${j} ${d.name}: ค่าพัง`);
    ok(a.wcd[key][j - 1] > 0 || d.re, `${key} ท่า ${j} ${d.name}: ต้องติดคูลดาวน์ (${a.wcd[key][j - 1]})`);
    ok(dealt > 0 || fx, `${key} ท่า ${j} ${d.name}: ต้องทำดาเมจ`);
    ACT.leave(a);
  }
}
// 2) ไม่ใช่ดาบ / ร่างสัตว์ / อาชีพอื่น ใช้ท่าของอาชีพเหมือนเดิม
{ const { a } = setup(null); ok(SW.ssKey(a) === null && ACT.wslot(a, 1).def.name === WSK.sword[0].name, "ไม่ถือดาบ ใช้ท่าอาชีพเดิม"); ACT.leave(a); }
{ const { a } = setup("v2", "bow"); ok(SW.ssKey(a) === null, "อาชีพธนูถือดาบ ไม่ได้ชุดดาบปกติ"); ACT.leave(a); }
{ const { a } = setup("L01", "bow"); ok(SW.ssKey(a) === null, "อาชีพธนูถือดาบตำนาน ไม่ได้ชุดท่า"); ACT.leave(a); }
// 3) สกิลพิเศษต้องอาวุธเลเวล 10
{ const { a } = setup("v0"); a.bag.eq.weapon.wl = 9; ok(!ACT.wslot(a, 4).open && ACT.wslot(a, 4).req === SW.SP_WL && ACT.wslot(a, 3).open, "สกิลพิเศษปิดเมื่ออาวุธเลเวล 9"); ACT.leave(a); }
// 4) กลไก
{ const { a, p } = setup("v0"), m = mob(a, p, 1.2); for (let i = 0; i < 6; i++) run(a, 0.5, { attack: true }); ok(a.ss.tempo >= 3, `จังหวะต้องสะสมจากฟันปกติ (${a.ss.tempo})`); run(a, 0.3, { wsk: 1 }); ok(a.ss.tempo === 0, "ใช้ท่าแล้วจังหวะรีเซ็ต"); ACT.leave(a); }
{ const dmg = hold => { const { a, p } = setup("v1"), m = mob(a, p, 1.5); a.rand = () => 0.5; run(a, hold, { wsk: 1 }); run(a, 1.5, { wsk: 1 }); const r = 1e7 - m.hp; ACT.leave(a); return r; };
  const lo = dmg(0.1), hi = dmg(1.2); ok(lo > 0 && hi > lo * 1.5, `ชาร์จนานต้องแรงกว่า (${lo} -> ${hi})`); }
{ const { a, p } = setup("v1"); a.mp = 0; run(a, 3, { wsk: 1 }); ok(!a.ss.chg, "มานาไม่พอ: การชาร์จต้องไม่ค้าง"); ACT.leave(a); }
{ const { a, p } = setup("v2"), m = mob(a, p, 1.2); run(a, 1, { wsk: 3 }); run(a, 1, { wsk: 1 }); ok(a.ss.flow === 1, `ท่าไม่ซ้ำได้ท่วงท่า (${a.ss.flow})`); a.wcd.v2[0] = 0; run(a, 1, { wsk: 1 }); ok(a.ss.flow === 0, "ท่าซ้ำ ท่วงท่าหาย"); ACT.leave(a); }
{ const { a, p } = setup("v2"), m = mob(a, p, 1.2, { dmg: 50 }); run(a, 0.05, { wsk: 2 }); const h0 = p.hp; a.rand = () => 0.99; ACT.hurtHero ? 0 : 0; ACT.leave(a); }
{ const { a, p } = setup("v3"), m = mob(a, p, 1.2); run(a, 0.3, { wsk: 1 }); ok(m.dp === 1 && m.dpT > a.now, "เล็งจุดตายต้องแปะจุดตาย"); a.wcd.v3[0] = 0; run(a, 0.3, { wsk: 1 }); ok(m.dp === 2, "ซ้ำแล้วเพิ่มขั้น"); ACT.leave(a); }
{ const { a, p } = setup("v3"), m = mob(a, p, 1.2, { hp: 100, max: 1000 }); run(a, 0.05, {}); m.dp = 1; m.dpT = a.now + 9; run(a, 0.5, { wsk: 4 }); ok(m.hp <= 0 || !a.monsters.includes(m), "เส้นตายเดียว: มอนเลือดต่ำกว่า 25% ต้องตาย"); ACT.leave(a); }
{ const { a, p } = setup("v4"), m = mob(a, p, 1.2); run(a, 0.05, {}); ok(!ACT.wslot(a, 2).lack === false, "ถังว่าง: หอกเลือดต้องขึ้นว่าไม่พอ"); run(a, 0.5, { wsk: 2 }); ok(!(a.wcd.v4[1] > 0), "ถังไม่พอ ใช้หอกเลือดไม่ได้"); run(a, 1, { wsk: 1 }); ok(a.ss.blood >= 8, `ฟันเก็บเลือดเติมถัง (${a.ss.blood})`); ACT.leave(a); }
{ const { a, p } = setup("L02"), m = mob(a, p, 1.2); p.hp = 5; run(a, 0.3, { wsk: 1 }); ok(p.hp >= 1 && a.hero, "ท่าจ่ายเลือดต้องไม่ฆ่าผู้กล้า"); ACT.leave(a); }
{ const { a, p } = setup("L04"), m = mob(a, p, 1.2); run(a, 1.5, { wsk: 1 }); ok(m.vn >= 4, `เขี้ยวรัวเพิ่มพิษ (${m.vn})`); ACT.leave(a); }
{ const { a, p } = setup("L05"), m = mob(a, p, 1.2); for (let i = 0; i < 8; i++) run(a, 0.5, { attack: true }); ok(m.frozen > 0 || m.cold > 0, "ฟันแล้วเป้าต้องเย็น/แข็ง"); ACT.leave(a); }
{ const { a, p } = setup("L06"); run(a, 2.5, {}); ok(a.ss.silent === true, "ไม่มีศัตรู 2 วินาทีต้องได้เงียบ"); ACT.leave(a); }
// 5) แรงรวม: หมุนท่า + ฟันปกติ เทียบกับฟันปกติอย่างเดียวของดาบเล่มเดียวกัน (ชุดเดิม WSK.sword ได้ราว 1.7 เท่า)
const dps = (key, skills) => { const { a, p } = setup(key), m = mob(a, p, 1.3, { kind: "orc" }); let sd = 7; a.rand = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let t = 0; t < 20 / 0.05; t++) { p.hp = ACT.maxHp(a, p); a.mp = 9999; if (Math.hypot(p.x - p._tx, p.y - p._ty) > 3) { p.x = p._tx; p.y = p._ty; } m.x = p.x + 1.3; m.y = p.y; let w = 0; if (skills) for (let j = 1; j <= 4; j++) { const q = ACT.wslot(a, j); if (q && q.open && q.cd <= 0 && !q.lack && !q.def.pas) { w = j; break; } } if (a.ss && a.ss.chg) w = 0; ACT.update(a, 0.05, I({ wsk: w, attack: true })); }
  ACT.leave(a); return Math.round((1e7 - m.hp) / 20); };
for (const key of [null, ...SW.SET_IDS]) { const b = dps(key, 0), d = dps(key, 1), r = d / b; console.log(`DPS ${key || "ชุดเดิม"} ${key ? SW.SETS[key].name : ""}: ฟันปกติ ${b} · หมุนท่า ${d} (${r.toFixed(2)}x)`); ok(r > 1.4 && r < 2.4, `${key}: หมุนท่าต้องได้ 1.4–2.4 เท่าของฟันปกติ (${r.toFixed(2)})`); }
console.log(fail ? `ล้มเหลว ${fail} ข้อ` : "sword7: ผ่านทั้งหมด"); process.exit(fail ? 1 : 0);
