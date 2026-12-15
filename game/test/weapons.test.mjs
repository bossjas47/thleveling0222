// รอบ 6A-2: อาวุธ 5 แบบต่อแรงค์ · อาวุธตำนาน 18 ชิ้น (ดรอปจากบอสเกต A/S · ตีจากเศษบอส) · ผลในการต่อสู้
import { generateWorld } from "../src/world.js";
import { createSim } from "../src/sim.js";
import * as GR from "../src/gear.js";
import * as LG from "../src/legend.js";
import * as ACT from "../src/action.js";
import * as HN from "../src/hunter.js";

const ok = (c, m) => { if (!c) throw new Error(m); };

// 5 แบบต่อแรงค์ ทุกประเภทอาวุธ · ชื่อไม่ซ้ำ · สายคม/สายโลหิตได้ค่าเสริมแน่นอน
{
  ok(GR.V_N === 5, "อาวุธต้องมี 5 แบบต่อแรงค์");
  const all = new Set();
  for (const ty of [1, 2, 3, 4]) for (let q = 0; q < 6; q++) for (let v = 0; v < 5; v++) { const n = GR.gearName(ty, q, v); ok(n && !all.has(n), `ชื่อซ้ำหรือว่าง ${ty}/${q}/${v}: ${n}`); all.add(n); }
  for (const ty of [0, GR.SHORT]) for (let v = 0; v < 5; v++) { const n = GR.gearName(ty, 2, v); ok(n && !all.has(n) && [0, 1, 3, 5].every(q => GR.gearName(ty, q, v) === n), `ดาบ/มีดสั้นแบบละเล่ม ชื่อเดียวทุกแรงค์ ${ty}/${v}: ${n}`); all.add(n); }
  { const o = { slot: "weapon", ty: 0, v: 4, q: 3, name: GR.VNAMES[0][3][3] }; GR.swRename(o); ok(o.name === "เขี้ยวอันทาเรส", "ของเก่าต้องเปลี่ยนเป็นชื่อดาบตามแบบ"); const c = { slot: "weapon", ty: 0, v: 1, name: "ดาบที่ตั้งชื่อเอง" }; GR.swRename(c); ok(c.name === "ดาบที่ตั้งชื่อเอง", "ชื่ออื่นไม่แตะ"); }
  const r = GR.rng(11);
  for (let q = 0; q < 6; q++) {
    const c = GR.makeGear(r, 1, 0, q, 10, 4, 3), l = GR.makeGear(r, 2, 1, q, 10, 4, 4);
    ok(c.fx && c.fx.crit > 0 && l.fx && l.fx.leech > 0, `แรงค์ ${q}: สายคม/สายโลหิตต้องได้ค่าเสริมแน่นอน`);
    ok(Object.keys(c.fx).length === Math.max(1, GR.RANKS[q].subs), `แรงค์ ${q}: จำนวนค่าเสริมสายคมผิด`);
    for (const k in c.fx) ok(c.fx[k] <= GR.affixCap(k, q), "ค่าเสริมเกินเพดาน");
  }
  const o = GR.cleanFx({ ty: 0, v: 4, gv: 2 }, { slot: "weapon", q: 2 }), bad = GR.cleanFx({ ty: 0, v: 9 }, { slot: "weapon", q: 2 });
  ok(o.v === 4 && bad.v === undefined, "ตรวจแบบอาวุธจากเครื่องผู้เล่นผิด");
  const cnt = [0, 0, 0, 0, 0]; for (let i = 0; i < 1000; i++) cnt[GR.makeGear(r, i, 2, 1, 5).v | 0]++;
  ok(cnt.every(n => n > 150), `สุ่มแบบต้องกระจาย (${cnt})`);
}

// ตาราง 18 ชิ้น · สร้าง · ดรอป
{
  ok(LG.LEG_IDS.filter(k => !LG.LEGENDS[k].ev).length === 18, "ต้องมีอาวุธตำนานจากเกต 18 ชิ้น");
  ok(LG.LEG_IDS.filter(k => LG.LEGENDS[k].ev).join() === "L19", "ของอีเวนต์: เคียวจักรพรรดิมด L19 เท่านั้น");
  for (const ty of [0, 1, 2, 3, 4, GR.SHORT]) { const L = LG.LEG_IDS.map(k => LG.LEGENDS[k]).filter(x => x.ty === ty && !x.ev); ok(L.length === 3 && L.filter(x => x.q === 5).length === 1, `ประเภท ${ty}: ต้องมี 3 ชิ้น (S 1 A 2)`); }
  for (const id of LG.LEG_IDS) {
    const L = LG.LEGENDS[id], its = LG.makeLegend(id, 500, 30);
    ok(its.length === (L.pair ? 2 : 1) && its.every(it => it.lg === id && it.name === L.name && it.q === L.q && it.ty === L.ty && it.atk > 0 && it.set === undefined), `สร้าง ${id} ผิด`);
    ok(L.text && L.lore && Object.keys(L.fx).length, `${id} ต้องมีคำอธิบายและเรื่องเล่า`);
  }
  ok(LG.shardOf(2, false) === 0 && LG.shardOf(3, false) === 1 && LG.shardOf(5, false) === 3 && LG.shardOf(4, true) === 4, "เศษบอสต่อแรงค์ผิด");
  const seq = v => { let i = 0; return () => v[i++ % v.length]; };
  ok(LG.rollLegend(seq([0.5]), 5) === null && LG.rollLegend(seq([0.01]), 3) === null, "เกตต่ำกว่า A หรือดวงไม่ถึงต้องไม่ดรอป");
  ok(LG.LEGENDS[LG.rollLegend(seq([0.01, 0.9, 0]), 4)].q === 4, "เกต A ต้องดรอปแรงค์ A");
  ok(LG.LEGENDS[LG.rollLegend(seq([0.01, 0.1, 0]), 5)].q === 5, "เกต S ต้องดรอปแรงค์ S ได้");
  // ชิ้นคู่ต้องใส่ครบสองมือ
  const [v1, v2] = LG.makeLegend("L04", 1, 10);
  ok(!LG.legFx({ eq: { weapon: v1 }, dw: 0 }) && !LG.legFx({ eq: { weapon: v1, off: v2 }, dw: 0 }), "เขี้ยวคู่เล่มเดียวต้องไม่มีผล");
  ok(LG.legFx({ eq: { weapon: v1, off: v2 }, dw: 1 }).aspd === 0.2, "เขี้ยวคู่ครบสองมือต้องมีผล");
}

// ผลในการต่อสู้
const s = createSim(generateWorld());
const setup = (cls, eq) => {
  const a = ACT.createAction(s); for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop"]) a[k] = () => {};
  const p = s.people.find(q => q.alive && q.nation === 0 && !q.controlled && !q.undead); p.cls = cls; p.lvl = 30; a.bag.eq = { ...eq }; ACT.enter(a, p); a.spawnIn = 1e9; a.monsters.length = 0; return { a, p };
};
const mob = (a, x, y, o) => { const m = { id: a.nextId++, kind: "orc", lvl: 5, x, y, hp: 1e7, max: 1e7, dmg: 0, cd: 99, speed: 0, def: 0, alert: 9, ...o }; a.monsters.push(m); return m; };
const run = (a, p, sec, inp, each) => { const said = new Set(); for (let t = 0; t < sec; t += 0.05) { if (each) each(); ACT.update(a, 0.05, { mx: 0, my: 0, ...inp }); for (const x of a.texts) said.add(x.text); a.texts.length = 0; } return said; };
const one = id => LG.makeLegend(id, 900, 30)[0];
{
  // ดาบผู้เฝ้าเกตแดง: เลือดต่ำแรงขึ้น
  const dmgAt = frac => { const { a, p } = setup("sword", { weapon: one("L02") }), m = mob(a, p.x + 1, p.y); run(a, p, 4, { attack: true }, () => { p.hp = Math.max(1, ACT.maxHp(a, p) * frac); m.x = p.x + 1; m.y = p.y; }); ACT.leave(a); return 1e7 - m.hp; };
  const hi = dmgAt(1), lo = dmgAt(0.2); ok(lo > hi * 1.25, `เลือดต่ำต้องแรงขึ้น (${hi} → ${lo})`);
}
{
  // ขวานโลหิตกระหาย: ดูดเลือด
  const { a, p } = setup("great", { weapon: one("L09") }), m = mob(a, p.x + 1, p.y); p.hp = 10;
  run(a, p, 2, { attack: true }, () => { m.x = p.x + 1; m.y = p.y; }); ok(p.hp > 10, "ขวานโลหิตต้องดูดเลือด"); ACT.leave(a);
}
{
  // ธนูสายฟ้า: เด้งไปตัวอื่น · หอกยามประตูนรก: แทงสวน · หอกทะลวง: โดนตัวหลังแถว
  const { a, p } = setup("bow", { weapon: one("L13") }), ms = [0, 1, 2, 3].map(i => mob(a, p.x + 3, p.y + i * 0.6 - 0.9));
  const said = run(a, p, 4, { attack: true }); ok(said.has("สายฟ้าเด้ง!") && ms.filter(m => m.hp < m.max).length >= 3, "ธนูสายฟ้าต้องเด้ง"); ACT.leave(a);
  const b = setup("shield", { weapon: one("L11") }), m2 = mob(b.a, b.p.x + 1, b.p.y);
  const s2 = run(b.a, b.p, 3, {}, () => { m2.x = b.p.x + 1; m2.y = b.p.y; }); ok(s2.has("แทงสวน!") && m2.hp < m2.max, "หอกยามต้องแทงสวนเอง"); ACT.leave(b.a);
  const c = setup("saber", { weapon: one("L10") }); c.a.face.x = 1; c.a.face.y = 0; const near = mob(c.a, c.p.x + 1, c.p.y), far = mob(c.a, c.p.x + 1 + 1.6 * 1.6, c.p.y);
  run(c.a, c.p, 3, { attack: true }, () => { near.x = c.p.x + 1; near.y = c.p.y; far.x = c.p.x + 3; far.y = c.p.y; }); ok(far.hp < far.max, "หอกทะลวงต้องโดนตัวหลังแถว"); ACT.leave(c.a);
}
{
  // คทาผู้ปลุกเงา: ฆ่าแล้วปลุกทหารเงา ไม่เกิน 3
  const { a, p } = setup("mage", { weapon: one("L16") }); a.rand = () => 0.01;
  for (let i = 0; i < 8; i++) { const m = mob(a, p.x + 1, p.y, { hp: 1, max: 50 }); ACT.hit(a, m, 1e6, 1, 0); }
  ok(a.allies.filter(u => u.lgS).length === 3, `ต้องปลุกทหารเงาได้ 3 ตัว (${a.allies.filter(u => u.lgS).length})`); ACT.leave(a);
}
{
  // บอสเกต S: เศษบอส +3 และดรอปอาวุธตำนาน (บังคับดวง)
  const { a, p } = setup("sword", {}); const h = HN.H(a.bag), sh0 = h.shard || 0;
  ACT.enterCave(a, 777, 6, "เกต", { tag: "gate", id: 1, rank: 5, lvl: 60, kinds: ["orc"], boss: { kind: "dgboss", name: "x", hp: 100, dmg: 1 } });
  const B = a.monsters.find(m => m.inst); a.rand = () => 0.01; ACT.hit(a, B, 1e9, 1, 0);
  ok(h.shard === sh0 + 3, `บอสเกต S ต้องให้เศษบอส 3 (${h.shard})`);
  ok([...a.bag.items, ...Object.values(a.bag.eq)].some(it => it && it.lg && LG.LEGENDS[it.lg].q === 5), "บอสเกต S ต้องดรอปอาวุธตำนาน");
}
console.log("อาวุธ (6A-2): 5 แบบต่อแรงค์ · ตำนาน 18 ชิ้น · ดรอป/เศษบอส · ผลในการต่อสู้ ผ่าน");

// ---------- 6A-3: อาวุธโตตามการใช้ ----------
{
  const WL = await import("../src/wlevel.js"), HN2 = await import("../src/hunter.js");
  const it = GR.makeGear(GR.rng(3), 1, 0, 2, 10), atk0 = HN2.itemStat(it, "atk");
  ok(WL.wlOf(it) === 1 && WL.perkPending(it) === -1, "อาวุธใหม่ต้องเลเวล 1");
  let ups = 0; for (let i = 0; i < 400; i++) if (WL.wlAdd(it, 1)) ups++;
  ok(WL.wlOf(it) >= 5 && ups === WL.wlOf(it) - 1, `ฆ่า 400 ตัวต้องได้เลเวล 5 ขึ้นไป (${WL.wlOf(it)})`);
  ok(HN2.itemStat(it, "atk") > atk0 && Math.abs(HN2.itemStat(it, "atk") / atk0 - WL.wlK(it)) < 0.08, "ค่าพลังต้องขึ้นตามเลเวลอาวุธ");
  ok(WL.perkPending(it) === 0 && !WL.perkPick(it, 2) && WL.perkPick(it, 1) && WL.perkPending(it) === -1 && !WL.perkPick(it, 0), "เลือกความสามารถได้ครั้งเดียวต่อขั้น");
  const b = GR.gearBonus({ eq: { weapon: it } }); ok(b.atk >= WL.PERKS[0][0][1].fx.atk, "ความสามารถต้องนับในค่ารวม");
  for (let i = 0; i < 20000; i++) WL.wlAdd(it, 1); ok(WL.wlOf(it) === 20 && !it.wx && WL.wlAdd(it, 5) === 0, "เลเวลสูงสุด 20");
  ok(WL.perkPending(it) === 1, "ขั้นต่อไปต้องรอเลือก");
  // เซิร์ฟเวอร์ตรวจ: เลเวลเกิน/ความสามารถเกินขั้น/ค่าแปลกถูกตัด
  const o = GR.cleanFx({ ty: 0, wl: 99, wx: 1e9, perk: [1, 0, 1, 1, 1, 7] }, { slot: "weapon", q: 2 }); ok(o.wl === 20 && !o.wx && o.perk.length === 4, "ตรวจเลเวลอาวุธผิด");
  const o2 = GR.cleanFx({ ty: 0, wl: 6, wx: 1e9, perk: [1, 1, 1] }, { slot: "weapon", q: 2 }); ok(o2.wl === 6 && o2.wx < WL.wlNeed(6) && o2.perk.length === 1, "ความสามารถต้องไม่เกินขั้นที่ปลด");
  const o3 = GR.cleanFx({ ty: 9, wl: 6 }, { slot: "helm", q: 2 }); ok(o3.wl === undefined, "ของที่ไม่ใช่อาวุธต้องไม่มีเลเวล");
  // ฆ่ามอนในเกม: มือหลักได้เต็ม มือรองได้ครึ่ง
  const w = GR.makeGear(GR.rng(4), 2, 0, 2, 10), off = GR.makeGear(GR.rng(5), 3, GR.SHORT, 2, 10);
  const { a, p } = setup("saber", { weapon: w, off }); p.lvl = 3;
  for (let i = 0; i < 60; i++) { const m = mob(a, p.x + 1, p.y, { hp: 1, max: 30, lvl: 5 }); ACT.update(a, 0.01, { mx: 0, my: 0 }); ACT.hit(a, m, 1e6, 1, 0); }
  ok(WL.wlOf(w) >= 3 && (w.wx || 0) + WL.wlOf(w) * 100 > (off.wx || 0) + WL.wlOf(off) * 100 && WL.wlOf(off) >= 2, `มือหลักต้องได้ EXP มากกว่ามือรอง (${WL.wlOf(w)}/${w.wx} · ${WL.wlOf(off)}/${off.wx})`);
  console.log(`อาวุธโตตามการใช้ (6A-3): เลเวล ${WL.wlOf(w)} มือรอง ${WL.wlOf(off)} · ความสามารถ 4 ขั้น ผ่าน`);
}
