// เกตรอบ 3: ชิ้นส่วนมอน แก่นจ้าวเกต และสูตรคราฟ
import * as PTS from "../src/parts.js";
import * as GR from "../src/gear.js";
import * as ACT from "../src/action.js";
import { MONSTERS } from "../src/config.js";
import { GATE_MOBS, GATE_SETS, GATE_T, GATE_LIVE, GATE_ZONE_R, GATE_MOB_X, GATE_RED_X, GATE_BOSS_HP, gateLvl, gateMobs } from "../src/peril.js";
import { craftLvl } from "../src/blade.js";
import { createSim } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
// ทุกมอนในเกตมีชิ้นส่วนชื่อไม่ซ้ำ และครบ 5 สาย
{ const ks = new Set(); for (const a of [...Object.values(GATE_MOBS), ...GATE_SETS]) a.forEach(k => ks.add(k)); const names = new Set(), lines = new Set();
  for (const k of ks) { ok(PTS.PART[k] && MONSTERS[k], `มอน ${k} ต้องมีชิ้นส่วนในตาราง`); const [l, n] = PTS.partOf(k); names.add(n); lines.add(l); }
  ok(names.size === ks.size, "ชื่อชิ้นส่วนไม่ซ้ำ"); ok(lines.size === 5, "ครบ 5 สาย"); ok(PTS.partOf("slime")[1].includes(MONSTERS.slime.name) && PTS.LINES[PTS.partOf("slime")[0]], "มอนนอกตารางก็มีชิ้นส่วน"); }
// อัตราดรอป
{ let s = 7; const rnd = () => { s = (s * 1103515245 + 12345) >>> 0; return s / 4294967296; }; const bag = {}, N = 4000;
  for (let i = 0; i < N; i++) PTS.partDrop(bag, { kind: "orc", gz: 1 }, { rank: 0 }, rnd); const p = bag.pt.orc / N; ok(Math.abs(p - PTS.PART_P) < 0.03, `มอนธรรมดาดรอป ~25% (${p.toFixed(3)})`);
  const b2 = {}; for (let i = 0; i < 100; i++) PTS.partDrop(b2, { kind: "wisp", gz: 1, elite: true }, { rank: 0 }, rnd); ok(b2.pt.wisp === 100, "ตัวหัวหน้าดรอปทุกตัว");
  const b3 = {}; for (let i = 0; i < 100; i++) PTS.partDrop(b3, { kind: "wisp", gz: 1, elite: true }, { rank: 0, red: 1 }, rnd); ok(b3.pt.wisp === 200, "เกตแดงชิ้นส่วน ×2");
  ok(PTS.partDrop({}, { kind: "orc" }, { rank: 0 }, () => 0) === null, "มอนนอกเกตไม่ดรอป");
  const b4 = {}; let mn = 9, mx = 0; for (let i = 0; i < 200; i++) { const d = PTS.partDrop(b4, { kind: "dgboss", inst: true }, { rank: 3 }, rnd); mn = Math.min(mn, d.n); mx = Math.max(mx, d.n); ok(d.core === 3, "แก่นตามแรงค์เกต"); } ok(mn === 1 && mx === 2 && b4.core[3] > 200, `บอสให้แก่น 1–2 (${mn}–${mx})`);
  ok(PTS.partDrop({}, { kind: "dgboss", inst: true }, { rank: 5, red: 1 }, () => 0.99).n === 4, "เกตแดงแก่น ×2"); }
// สูตรคราฟ: ขาด/จ่าย · ชิ้นส่วนสายเดียวกันใช้แทนกัน · สายอื่นใช้ไม่ได้
{ const bag = { pt: { orc: 4, wolf: 3, wisp: 50 }, ms: [5, 0, 0, 0, 0, 0], core: [1, 0, 0, 0, 0, 0] }, R = PTS.gearRecipe("w", 0);
  ok(PTS.lineHave(bag, "w") === 7 && PTS.lineHave(bag, "m") === 50, "นับชิ้นส่วนตามสาย"); ok(PTS.lack(bag, R) === "", "ของครบทำได้"); ok(PTS.lack(bag, PTS.gearRecipe("a", 0)).includes("0/6"), "ชิ้นส่วนสายอื่นใช้แทนไม่ได้");
  ok(PTS.pay(bag, R) && PTS.lineHave(bag, "w") === 1 && bag.ms[0] === 0 && bag.core[0] === 0 && bag.pt.wisp === 50, "จ่ายแล้วหักถูก"); ok(!PTS.pay(bag, R) && PTS.lineHave(bag, "w") === 1, "ของไม่พอไม่หัก");
  const b2 = { pt: { orc: 99 }, ms: [0, 0, 0, 0, 0, 200], core: [0, 0, 0, 0, 0, 0] }; ok(PTS.lack(b2, PTS.gearRecipe("w", 5)).includes("แก่นจ้าวเกตS 0/1"), "แรงค์ S ต้องมีแก่น S");
  for (let r = 0; r < 6; r++) { ok(PTS.CRAFT_T[r].stones <= GATE_T[r].stones, `แรงค์ ${r}: หินที่ใช้คราฟไม่เกินหินของเกตหนึ่งแห่ง`); for (const l of Object.keys(PTS.GEAR_LINES)) for (const ty of PTS.GEAR_LINES[l]) { const it = GR.makeGear(Math.random, 1, ty, r, craftLvl(GATE_T[r].lv[0], 40)); ok(it && it.q === r && it.lvl >= 40 && GR.TYPES[ty], `คราฟ ${l}/${ty} แรงค์ ${r} ได้ของ`); } }
  const b3 = { pt: { wisp: 8, skeleton: 8 }, ms: [4, 0, 0, 0, 0, 0] }; ok(PTS.pay(b3, PTS.MISC[0]) && PTS.pay(b3, PTS.MISC[1]) && b3.ms[0] === 0 && !b3.pt.wisp, "ปรุงยาสองครั้ง"); ok(PTS.pay(b3, PTS.MISC[3]) && !b3.pt.skeleton, "ของเข้าคลังไม่ใช้หิน"); }
// ในเกตจริง: ฆ่ามอนเกตแล้วชิ้นส่วนเข้ากระเป๋า · ฆ่าบอสได้แก่น
{ const s = createSim(generateWorld()), a = ACT.createAction(s), p = s.people.find(q => q.alive && q.nation === 5 && !q.child); p.cls = "sword"; p.lvl = 30; p.xp = 0; a.onSlay = () => {}; ACT.enter(a, p);
  const g = { id: 55, rank: 1, lv: 15 }; ACT.enterCave(a, 155, 2, "g", { tag: "gate", id: 55, rank: 1, lvl: gateLvl(g), mobs: gateMobs(g), zones: 5, elite: 1, live: GATE_LIVE, zoneR: GATE_ZONE_R, mobX: GATE_MOB_X, redX: GATE_RED_X, bossK: GATE_BOSS_HP, kinds: ["orc"], boss: { kind: "dgboss", name: "b", hp: 100, dmg: 1 } });
  const z = a.cave.gate.zs[0]; a.hero.x = z.x; a.hero.y = z.y; a.hero.hp = 1e9; ACT.update(a, 0.05, { mx: 0, my: 0, attack: false, skill: false, potion: false, path: -1 });
  const I = { mx: 0, my: 0, attack: true, skill: false, potion: false, path: -1 }, hit = m => { for (let i = 0; i < 60 && m.hp > 0; i++) { a.hero.hp = 1e9; m.hp = Math.min(m.hp, 1); m.x = a.hero.x + 0.9 * (a.face ? a.face.x || 1 : 1); m.y = a.hero.y + 0.9 * (a.face ? a.face.y : 0); ACT.update(a, 0.05, I); } };
  a.monsters = a.monsters.filter(q => q.inst || q === a.monsters.find(x => x.gz)); const m = a.monsters.find(q => q.gz); a.cave.gate.zs.forEach(z => { z.q.length = 0; }); const bs = a.monsters.find(q => q.inst); bs.x = a.hero.x + 30; bs.cd = 1e9;
  hit(m); ok(m.hp <= 0 && a.bag.pt && a.bag.pt.orc === 1, `ฆ่าตัวหัวหน้าในเกตได้ชิ้นส่วน (${JSON.stringify(a.bag.pt)})`);
  a.onInst = () => {}; hit(bs); ok(bs.hp <= 0 && a.bag.core && a.bag.core[1] >= 1, `ฆ่าบอสเกตได้แก่น (${JSON.stringify(a.bag.core)})`); }
console.log(fails ? `ไม่ผ่าน ${fails} ข้อ` : "เกตรอบ 3: ผ่านทั้งหมด"); process.exit(fails ? 1 : 0);
