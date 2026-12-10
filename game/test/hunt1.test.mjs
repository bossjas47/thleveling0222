// ฮันเตอร์รอบ 1: แรงค์ สาย เลเวล เลื่อนแรงค์ ตามเข้าเกต สกิลประจำสาย บาดเจ็บ
import { GATE_T, GATE_LIVE, GATE_ZONE_R, GATE_MOB_X, GATE_RED_X, GATE_BOSS_HP, GATE_NODES, gateLvl, gateMobs, gateStones } from "../src/peril.js";
import * as ACT from "../src/action.js";
import * as HU from "../src/hunters.js";
import { CFG } from "../src/config.js";
import { createSim, command } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const s = createSim(generateWorld()), inp = (o = {}) => ({ mx: 0, my: 0, attack: false, skill: false, potion: false, path: -1, ...o });
// แรงค์กระจายตามโอกาส และคงที่ต่อคน
{ const cnt = [0, 0, 0, 0, 0, 0], ln = {}; for (let id = 1; id <= 20000; id++) { const q = { id }; cnt[HU.hRank(q)]++; ln[HU.hLine(q)] = (ln[HU.hLine(q)] || 0) + 1; }
  for (let r = 0; r < 6; r++) ok(Math.abs(cnt[r] / 20000 - HU.H_ODDS[r]) < 0.012, `สัดส่วนแรงค์ ${HU.H_RANKS[r]} = ${(cnt[r] / 200).toFixed(1)}%`);
  ok(Object.keys(ln).length === 6 && Object.values(ln).every(n => n > 2800 && n < 3900), "สาย 6 สายกระจายใกล้เคียงกัน");
  ok(HU.hRank({ id: 77 }) === HU.hRank({ id: 77 }) && HU.hRank({ id: 77, hr: 4 }) === 4, "แรงค์คงที่ และใช้ค่าที่เลื่อนแล้ว");
  console.log("แรงค์ใน 20,000 คน:", cnt.map((n, r) => `${HU.H_RANKS[r]} ${n}`).join(" · ")); }
// เลเวลอัปและเลื่อนแรงค์ผ่านคำสั่งของโลก
const adults = s.people.filter(q => q.nation === 5 && HU.isHunter(s, q)); ok(adults.length >= 3, `มีผู้ใหญ่ ${adults.length} คน`);
{ const q = adults[0]; q.hr = 0; q.hl = 1; q.hx = 0; const r = command(s, { type: "hunterXp", nation: 5, ids: [q.id], xp: HU.hNeed(1) + 5 }); ok(r.ok && q.hl === 2 && q.hx === 5, `ได้ประสบการณ์แล้วเลเวล 2 (${q.hl}, ${q.hx})`);
  ok(HU.hLevel(q) === GATE_T[0].lv[0] + 1, "เลเวลต่อสู้ตามช่วงของแรงค์");
  q.hl = HU.hCap(0); let ups = 0; for (let k = 0; k < 200 && q.hr === 0; k++) { command(s, { type: "hunterXp", nation: 5, ids: [q.id], xp: HU.hNeed(q.hl) }); ups++; } ok(q.hr === 1 && q.hl === 1, `เลเวลตันแล้วตื่นพลังซ้ำเป็น D หลัง ${ups} รอบ`);
  const o = s.people.find(x => x.nation !== 5 && x.alive); const l0 = o.hl; command(s, { type: "hunterXp", nation: 5, ids: [o.id], xp: 2000 }); ok(o.hl === l0, "ให้ประสบการณ์คนชาติอื่นไม่ได้"); }
// ตามเข้าเกต: สถิติ สกิล และบาดเจ็บ
const mk = lvl => { const a = ACT.createAction(s); const p = s.people.find(q => q.alive && q.nation === 5 && HU.isHunter(s, q)); p.cls = "sword"; p.lvl = lvl; p.xp = 0; a.onSlay = () => {}; ACT.enter(a, p); return a; };
const inst = g => ({ tag: "gate", id: g.id, rank: g.rank, red: g.red, lvl: gateLvl(g), mobs: gateMobs(g), zones: GATE_T[g.rank].zones, elite: GATE_T[g.rank].elite, live: GATE_LIVE, zoneR: GATE_ZONE_R, mobX: GATE_MOB_X, redX: GATE_RED_X, bossK: GATE_BOSS_HP, stones: gateStones(g), left: gateStones(g), nodes: GATE_NODES });
{ const g = { id: 61, rank: 2, lv: 35 }, a = mk(35); ACT.enterCave(a, 161, 3, "g", inst(g)); const p = a.hero, hurt = [];
  a.onHunter = u => hurt.push(u.pid);
  const L = HU.LINE_IDS.map((line, i) => ({ pid: 9000 + i, name: "ฮ" + i, line, rank: 2, lvl: 35, tag: "t" }));
  ok(ACT.addHunters(a, L) === 6 && ACT.huntersOut(a).length === 6 && ACT.addHunters(a, L) === 0, "เพิ่มฮันเตอร์ 6 สาย และไม่ซ้ำ");
  const ref = ACT.gateRef(35), tank = a.allies.find(u => u.line === "tank"), mage = a.allies.find(u => u.line === "mage"); ok(tank.max === Math.round(ref.hp * 3 * 2) && mage.max < tank.max && mage.dmg > tank.dmg, "แทงค์เลือดเยอะ นักเวทตีแรง");
  const dead0 = a.cave.gate.total; let said = new Set(), t = 0, kills0 = a.cave.gate.left;
  while (t < 40 && a.hero) { p.hp = 1e9; a.mp = 1e9; a.shield = 1e12; a.shieldT = a.now + 99; ACT.update(a, 0.05, inp({ my: -1 })); for (const x of a.texts) said.add(x.text); for (const u of a.allies) if (u.hun && u.line !== "tank") u.hp = u.max; t += 0.05; }
  const names = HU.LINE_IDS.map(k => HU.H_LINES[k].sk.name), used = names.filter(n => said.has(n)); ok(used.length >= 5, `สกิลประจำสายถูกใช้ ${used.length}/6: ${used.join(" ")}`);
  ok(a.cave.gate.left < kills0, `ฮันเตอร์ช่วยฆ่ามอน (เหลือ ${a.cave.gate.left}/${kills0})`);
  { const b = mk(35); b.onHunter = u => hurt.push(u.pid); ACT.enterCave(b, 161, 3, "g", inst({ id: 61, rank: 2, lv: 35 })); ACT.addHunters(b, [L[0]]); ACT.setOrder(b, "attack"); const v = b.allies.find(u => u.hun), q = b.hero;
    for (let i = 0; i < 1600 && b.allies.includes(v) && b.hero; i++) { q.hp = 1e9; b.shield = 1e12; b.shieldT = b.now + 99; v.hp = Math.min(v.hp, 0.5); v.ret = 0; ACT.update(b, 0.05, inp({ my: -1 })); } }
  ok(hurt.length >= 1, `ฮันเตอร์ล้มแล้วแจ้งบาดเจ็บ (${hurt.length})`);
  ACT.leaveCave(a); ok(ACT.huntersOut(a).length === 0, "ออกจากเกตแล้วฮันเตอร์กลับเมือง"); }
console.log(fails ? `ฮันเตอร์รอบ 1: ไม่ผ่าน ${fails} ข้อ` : "ฮันเตอร์รอบ 1: ผ่านทั้งหมด"); process.exit(fails ? 1 : 0);
