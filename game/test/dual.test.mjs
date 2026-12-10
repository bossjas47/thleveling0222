// รอบ 6A-1: ยุบอาชีพดาบคู่เป็นท่าถือสองมือของสายดาบ กระบี่ แอสซาซิน · แปลงเซฟเก่า · เลือกสายใหม่ฟรี
import { generateWorld } from "../src/world.js";
import { createSim, step, command, serializeSim, restoreSim } from "../src/sim.js";
import { CLASSES, DUAL_CLS, CFG } from "../src/config.js";
import * as GR from "../src/gear.js";
import * as HN from "../src/hunter.js";
import * as ACT from "../src/action.js";

const ok = (c, m) => { if (!c) throw new Error(m); };

// ของที่ใส่มือรองได้: ดาบสั้นและดาบเท่านั้น
{
  const r = GR.rng(3), g = ty => GR.makeGear(r, 100 + ty, ty, 2, 20);
  ok(GR.offOK(g(GR.SHORT)) && GR.offOK(g(0)), "ดาบสั้นและดาบต้องใส่มือรองได้");
  for (const ty of [1, 2, 3, 4]) ok(!GR.offOK(g(ty)), `${GR.TYPES[ty].name} ต้องใส่มือรองไม่ได้`);
  ok(!GR.offOK(null) && !GR.offOK(g(5)), "ของที่ไม่ใช่อาวุธต้องใส่มือรองไม่ได้");
}

// ถือสองมือเฉพาะ 3 สาย และต้องมีของมือรองที่ใส่ได้
{
  const s = createSim(generateWorld()), a = ACT.createAction(s);
  for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop"]) a[k] = () => {};
  const p = s.people.find(q => q.alive && q.nation === 0 && !q.undead && !q.child), r = GR.rng(5), sh = GR.makeGear(r, 1, GR.SHORT, 2, 20), ax = GR.makeGear(r, 2, 1, 2, 20);
  for (const cls of Object.keys(CLASSES)) {
    p.cls = cls; p.lvl = 20; a.bag.eq = { weapon: GR.makeGear(r, 3, 0, 2, 20), off: sh }; ACT.enter(a, p); ACT.update(a, 0.05, { mx: 0, my: 0 });
    ok(ACT.dualOn(a) === DUAL_CLS.includes(cls) && a.bag.dw === (DUAL_CLS.includes(cls) ? 1 : 0), `${cls}: ถือสองมือผิด`);
    a.bag.eq.off = ax; ACT.update(a, 0.05, { mx: 0, my: 0 }); ok(!ACT.dualOn(a) && !a.bag.dw, `${cls}: ขวานมือรองต้องไม่นับ`);
    ACT.leave(a);
  }
}

// แปลงเซฟ: ร่างดาบคู่ → กระบี่ชั่วคราว + ธงเลือกใหม่ · เชลยดาบคู่ → กระบี่ · สิงร่างแล้วเลือกสายใหม่ฟรี เลเวลคงเดิม
{
  const world = generateWorld(), s = createSim(world), orig = world.tile.slice();
  for (let i = 0; i < 300; i++) step(s);
  const ad = s.people.filter(q => q.alive && q.nation === 1 && !q.undead && !q.child && (s.t - q.born) / (CFG.DAY * CFG.DAYS_PER_SEASON * 4) >= CFG.ADULT_AGE);
  ok(ad.length >= 2, "ต้องมีผู้ใหญ่ให้ทดสอบ");
  const [h, n2] = ad; h.cls = "dual"; h.lvl = 37; h.xp = 5; n2.cls = "dual"; n2.lvl = 9;
  s.realm = s.realm || {}; s.realm.war2 = { prisoners: [{ id: 1, by: 2, from: 1, name: "x", cls: "dual", lvl: 5 }], nextId: 2 };
  const s2 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(serializeSim(s, orig))));
  const H2 = s2.people.find(q => q.id === h.id), N2 = s2.people.find(q => q.id === n2.id);
  ok(H2.cls === "saber" && H2.recls === 1 && H2.lvl === 37 && N2.cls === "saber" && N2.recls === 1, "ร่างดาบคู่ต้องเป็นกระบี่ชั่วคราวและได้ธงเลือกใหม่");
  ok(!s2.people.some(q => q.cls === "dual") && s2.realm.war2.prisoners[0].cls === "saber", "ต้องไม่เหลือดาบคู่ในเซฟ");
  // โหลดซ้ำไม่เปลี่ยนอะไรอีก
  const s3 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(serializeSim(s2, orig))));
  ok(s3.people.find(q => q.id === h.id).recls === 1, "โหลดซ้ำแล้วธงต้องยังอยู่");
  // สิงร่างโดยไม่เลือก = ใช้กระบี่ไปก่อน ธงยังอยู่ · เลือกอาชีพที่ไม่มีจริง = ไม่เปลี่ยน
  ok(command(s2, { type: "possess", nation: 1, person: h.id }).ok && H2.cls === "saber" && H2.recls === 1, "สิงร่างไม่เลือกต้องเป็นกระบี่และธงยังอยู่");
  for (const bad of ["dual", "__proto__", "toString", 7, null]) { command(s2, { type: "possess", nation: 1, person: h.id, cls: bad }); ok(H2.cls === "saber" && H2.recls === 1, `อาชีพผิด (${String(bad)}) ต้องไม่เปลี่ยน`); }
  ok(command(s2, { type: "possess", nation: 1, person: h.id, cls: "assassin" }).ok && H2.cls === "assassin" && !H2.recls && H2.lvl === 37 && H2.xp === 5, "เลือกสายใหม่ฟรีแล้วเลเวลต้องคงเดิม");
  command(s2, { type: "possess", nation: 1, person: h.id, cls: "mage" }); ok(H2.cls === "assassin", "เลือกฟรีได้ครั้งเดียว");
  // ร่างที่มีอาชีพอยู่แล้ว (ไม่มีธง) ส่งอาชีพมาก็ไม่เปลี่ยน
  ok(command(s2, { type: "possess", nation: 1, person: N2.id, cls: "bow" }).ok && N2.cls === "bow", "ร่างอดีตดาบคู่อีกคนเลือกได้");
}

// ข้อมูลผู้กล้า: อาวุธรองดาบคู่ถูกล้าง · ความคืบหน้าดาบคู่ย้ายไปสายใหม่
{
  const bag = { h: { cls2: "dual", adv: { dual: 2 }, adt: { dual: 3 }, wm: { dual: 900, saber: 100 }, ws: { dual: [1, 2, 0, 0] }, wb: { dual: [0, 1, 0, 0] } } };
  const h = HN.H(bag); ok(h.cls2 === undefined, "อาวุธรองดาบคู่ต้องถูกล้าง");
  HN.takeDual(h, "saber"); ok(h.adv.saber === 2 && h.adt.saber === 3 && h.wm.saber === 900 && !h.adv.dual && !h.wm.dual && !h.ws.dual && !h.wb.dual, "ความคืบหน้าดาบคู่ต้องย้ายไปสายใหม่");
  const h2 = { adv: { dual: 1, sword: 2 }, wm: { dual: 50, sword: 400 } }; HN.takeDual(h2, "sword"); ok(h2.adv.sword === 2 && h2.wm.sword === 400, "สายใหม่ที่มีของเดิมแล้วต้องไม่ถูกทับ");
}
console.log("ถือสองมือ (6A-1): มือรองใส่ได้เฉพาะดาบสั้น/ดาบ · 3 สาย · แปลงเซฟดาบคู่ + เลือกสายใหม่ฟรี ผ่าน");
