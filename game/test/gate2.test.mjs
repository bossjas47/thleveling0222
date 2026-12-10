// เกตรอบ 2: หินมานา แร่ การขุด (ผู้กล้า ทหาร ประชาชน) บัญชีหินของเกต
import { GATE_T, GATE_LIVE, GATE_ZONE_R, GATE_MOB_X, GATE_RED_X, GATE_BOSS_HP, GATE_GROW, GATE_NODES, GATE_MINE_T, GATE_MINE_SOL, GATE_MINE_CIT, gateLvl, gateMobs, gateStones, gateLeft, stonePrice, peril, GATE_SETS } from "../src/peril.js";
import * as ACT from "../src/action.js";
import { MONSTERS } from "../src/config.js";
import { createSim, command } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const s = createSim(generateWorld()), inp = (o = {}) => ({ mx: 0, my: 0, attack: false, skill: false, potion: false, path: -1, ...o });
const mk = () => { const a = ACT.createAction(s); const p = s.people.find(q => q.alive && q.nation === 5 && !q.child); p.cls = "sword"; p.lvl = 30; p.xp = 0; a.onSlay = () => {}; ACT.enter(a, p); return a; };
const inst = (g, left) => ({ tag: "gate", id: g.id, rank: g.rank, red: g.red, lvl: gateLvl(g), mobs: gateMobs(g), zones: GATE_T[g.rank].zones, elite: GATE_T[g.rank].elite, live: GATE_LIVE, zoneR: GATE_ZONE_R, mobX: GATE_MOB_X, redX: GATE_RED_X, bossK: GATE_BOSS_HP, stones: gateStones(g), left, nodes: GATE_NODES, mineT: GATE_MINE_T, mineS: GATE_MINE_SOL, mineC: GATE_MINE_CIT, kinds: GATE_SETS[0], boss: { kind: "dgboss", name: "b", hp: MONSTERS.dgboss.hp, dmg: MONSTERS.dgboss.dmg } });
const BASE = [20, 60, 160, 270, 460, 570], PRICE = [100, 1300, 2700, 4900, 6700, 9800];
for (let r = 0; r < 6; r++) { const [lo, hi] = GATE_T[r].lv;
  ok(gateStones({ id: 1, rank: r, lv: lo }) === BASE[r] && gateStones({ id: 1, rank: r, lv: hi }) === Math.round(BASE[r] * (1 + GATE_GROW)) && gateStones({ id: 1, rank: r, lv: lo, red: 1 }) === BASE[r] * 2 && stonePrice(r) === PRICE[r], `แรงค์ ${r}: จำนวนหินและราคา`);
  const g = { id: 20 + r, rank: r, lv: lo }, a = mk(); ACT.enterCave(a, 100 + g.id, r + 1, "g", inst(g)); const O = a.cave.ore;
  ok(O && O.nodes.length === GATE_T[r].zones * GATE_NODES && O.nodes.reduce((x, q) => x + q.n, 0) === BASE[r], `แรงค์ ${r}: แร่ ${O && O.nodes.length} ก้อน หินรวมครบ`);
}
// ผู้กล้าขุด: ยืนนิ่งข้างแร่ ~6 วินาทีหมดก้อน · เดินอยู่ไม่ขุด
{ const g = { id: 31, rank: 2, lv: 30 }, a = mk(); ACT.enterCave(a, 131, 3, "g", inst(g)); const O = a.cave.ore, nd = O.nodes[0], p = a.hero, n0 = nd.n; a.cave.gate.zs.forEach(z => { z.q.length = 0; }); a.monsters.length = 0;
  p.x = nd.x + 0.3; p.y = nd.y; for (let i = 0; i < 20; i++) { p.hp = 1e9; ACT.update(a, 0.05, inp({ mx: 1 })); p.x = nd.x + 0.3; p.y = nd.y; } ok(nd.n === n0, "เดินอยู่ต้องไม่ขุด");
  let t = 0; while (nd.n > 0 && t < 20) { p.hp = 1e9; ACT.update(a, 0.05, inp()); t += 0.05; } ok(Math.abs(t - GATE_MINE_T) < 0.6 && O.pend === n0, `ผู้กล้าขุดหมดก้อนใน ${t.toFixed(1)} วิ ได้ ${O.pend}/${n0}`);
  // ทหารขุด 50%
  const nd2 = O.nodes.filter(q => q.n > 0).sort((x, y) => Math.hypot(x.x - p.x, x.y - p.y) - Math.hypot(y.x - p.x, y.y - p.y))[0]; p.x = nd2.x + 3; p.y = nd2.y; ACT.rally(a, 1); const u = a.allies[0]; u.x = nd2.x + 0.5; u.y = nd2.y; a.mineOrd = "mine"; const pend0 = O.pend, m0 = nd2.n;
  t = 0; while (nd2.n > 0 && t < 40) { p.hp = 1e9; u.hp = u.max; ACT.update(a, 0.05, inp({ mx: 0 })); p.x = nd2.x + 3; p.y = nd2.y; t += 0.05; } ok(Math.abs(t - GATE_MINE_T / GATE_MINE_SOL) < 1.5 && O.pend - pend0 === m0, `ทหารขุดหมดก้อนใน ${t.toFixed(1)} วิ (ควร ~${GATE_MINE_T / GATE_MINE_SOL})`);
  // ประชาชน: ถือหินไว้เอง ตายแล้วหาย + แจ้งตายจริง · รอดแล้วออกเกตได้หิน
  a.mineOrd = null; const nd3 = O.nodes.filter(q => q.n > 0).sort((x, y) => Math.hypot(x.x - p.x, x.y - p.y) - Math.hypot(y.x - p.x, y.y - p.y))[0]; p.x = nd3.x + 3; p.y = nd3.y;
  const cz = s.people.filter(q => q.alive && q.nation === 5 && !q.controlled && !q.child).slice(0, 2); ok(ACT.addMiners(a, cz.map(q => ({ pid: q.id, name: q.name })), 0.3) === 2 && ACT.minersOut(a).length === 2, "ส่งประชาชน 2 คน");
  const M = ACT.minersOut(a); for (const c of M) { c.x = nd3.x + 0.4; c.y = nd3.y; } const pend1 = O.pend;
  for (let i = 0; i < 80; i++) { p.hp = 1e9; ACT.update(a, 0.05, inp()); p.x = nd3.x + 3; p.y = nd3.y; }
  ok(M[0].carry > 0 && M[1].carry > 0 && O.pend === pend1, `ประชาชนถือหินเอง (${M[0].carry}, ${M[1].carry}) ยังไม่เข้ากอง`);
  let dead = null; a.onMiner = c => { dead = c; }; const lost = M[0].carry, keep = M[1].carry; const mon = { id: a.nextId++, kind: "orc", lvl: 1, x: M[0].x + 0.5, y: M[0].y, hp: 1e9, max: 1e9, dmg: 1e7, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0 }; a.monsters.push(mon);
  for (let i = 0; i < 200 && !dead; i++) { p.hp = 1e9; M[1].hp = M[1].max; ACT.update(a, 0.05, inp()); p.x = nd3.x + 30; p.y = nd3.y; mon.x = M[0].x + 0.5; mon.y = M[0].y; }
  ok(dead && dead.pid === cz[0].id, "ประชาชนถูกมอนฆ่าได้ และแจ้งตัวจริง"); const k2 = M[1].carry;
  let got = -1; a.onOre = (I, n) => { got = n; }; const pend2 = O.pend; ACT.leaveCave(a); ok(got === pend2 + k2 && lost > 0, `ออกเกต: ได้หินของคนรอด (${k2}) ไม่ได้ของคนตาย (${lost}) รวมส่ง ${got}`);
  ok(!a.allies.some(c => c.miner), "ออกเกตแล้วประชาชนไม่ตามออกมาเป็นลูกน้อง");
}
// บัญชีหินของเกตในโลก: กันขุดซ้ำ · ปิดเกตแล้วยังขุดต่อได้ · ประชาชนตายจริง
{ const P = peril(s), g = { id: 777, x: 5, y: 5, rank: 1, lv: 15, until: s.t + 1e6 }; P.gates.push(g); const T = gateStones(g);
  let r = command(s, { type: "gateMine", nation: 5, id: 777, n: 25 }); ok(r.ok && r.n === 25 && r.rank === 1 && r.left === T - 25 && gateLeft(s, g) === T - 25, "ขุด 25 ก้อน");
  ok(command(s, { type: "gateClear", nation: 5, id: 777 }).ok, "ปิดเกต"); r = command(s, { type: "gateMine", nation: 5, id: 777, n: 9999 }); ok(r.ok && r.n === T - 25 && r.left === 0, "ปิดเกตแล้วยังขุดส่วนที่เหลือได้ และไม่เกินจำนวน");
  ok(command(s, { type: "gateMine", nation: 5, id: 777, n: 5 }).n === 0, "หมดแล้วไม่ได้เพิ่ม"); ok(!command(s, { type: "gateMine", nation: 5, id: 123456, n: 5 }).ok, "เกตที่ไม่มีจริงขุดไม่ได้");
  const a = mk(), g2 = { id: 40, rank: 1, lv: 15 }; ACT.enterCave(a, 140, 2, "g", inst(g2, 10)); ok(a.cave.ore.nodes.reduce((x, q) => x + q.n, 0) === 10, "เข้าเกตที่ถูกขุดไปแล้ว: แร่เหลือเท่าบัญชี");
  const q = s.people.find(x => x.alive && x.nation === 5 && !x.controlled && !x.child); ok(command(s, { type: "minerLoss", nation: 5, pid: q.id }).ok && !q.alive, "ประชาชนตายจริงในโลก");
  const f = s.people.find(x => x.alive && x.nation === 2); ok(!command(s, { type: "minerLoss", nation: 5, pid: f.id }).ok && f.alive, "สั่งให้คนของประเทศอื่นตายไม่ได้");
}
console.log(fails ? `ไม่ผ่าน ${fails} ข้อ` : "เกตรอบ 2: ผ่านทั้งหมด"); process.exit(fails ? 1 : 0);
