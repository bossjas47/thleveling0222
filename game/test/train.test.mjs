// ทดสอบทักษะฝึกฝน (รอบ 2): โควตาต่อวัน เกณฑ์ระดับ บททดสอบ การปลด ปุ่ม t0..t2 ผลตามระดับ เซฟเก่า และลานทดสอบ
import { generateWorld } from "../src/world.js";
import { createSim, step, command, slay } from "../src/sim.js";
const TRN = await import("../src/train.js"), LD = await import("../src/loadout.js"), PU = await import("../src/padui.js");
const { createAction, enter, update, enterCave, leaveCave, trInfo, trialText } = await import("../src/action.js");
const { DASH_MP } = await import("../src/action.js");
const ok = (c, m) => { if (!c) throw new Error(m); }, J = JSON.stringify, near = (x, y, e = 1e-6) => Math.abs(x - y) <= e;
const day = (d, h = 12, mi = 0) => new Date(2026, 11, d, h, mi).getTime();      // เวลาท้องถิ่นของเครื่อง (โควตาใช้วันที่จริง)
const bag = (h = {}) => ({ gold: 0, h });
const S = (b, id) => TRN.trOf(b).s[id];

// ---------- โควตาต่อวัน: 150 แต้มแรกได้เต็ม เกินได้ 15% · ขึ้นวันใหม่ 06:00 น. ----------
{
  const b = bag(); ok(TRN.gain(b, "dash", 100, day(10)) === null && near(S(b, "dash").p, 100), "100 แต้มแรกต้องได้เต็ม");
  TRN.gain(b, "dash", 100, day(10, 20)); ok(near(S(b, "dash").p, 157.5) && S(b, "dash").q === 200, `เกินโควตาต้องได้ 15% (ได้ ${S(b, "dash").p})`);
  ok(TRN.trToday(b, "dash", day(10, 23)) === 200 && TRN.trToday(b, "dash", day(11, 7)) === 0, "แต้มวันนี้ต้องนับตามวันที่จริง");
  TRN.gain(b, "dash", 100, day(11, 5, 59)); ok(near(S(b, "dash").p, 172.5), "ก่อน 06:00 ยังเป็นวันเดิม (ยังเกินโควตา)");
  TRN.gain(b, "dash", 100, day(11, 6, 0)); ok(near(S(b, "dash").p, 272.5) && S(b, "dash").q === 100, "06:00 ขึ้นวันใหม่ โควตาเริ่มใหม่");
  ok(TRN.trDay(day(11, 5, 59)) === 20261210 && TRN.trDay(day(11, 6)) === 20261211, "รหัสวันตัดรอบ 06:00 ผิด");
  for (const bad of [0, -5, NaN, Infinity, "x", undefined]) ok(TRN.gain(b, "dash", bad, day(11, 8)) === null && near(S(b, "dash").p, 272.5), `แต้มเสีย ${bad} ต้องไม่นับ`);
  const r = bag(); TRN.gain(r, "run", 150, day(10)); TRN.gain(r, "run", 1000, day(10)); ok(near(S(r, "run").p, 300), "เกินโควตามากก็ได้แค่ 15%");
  console.log("ทักษะฝึกฝน: โควตา 150 ต่อวัน เกินได้ 15% ตัดรอบ 06:00 ✔");
}

// ---------- เกณฑ์ระดับและบททดสอบ: 600 = Lv2 · 3,600 + ผ่านบททดสอบ = Lv3 ----------
{
  const b = bag(); let t = day(1), r;
  ok(TRN.trLv(b, "dash") === 1 && !TRN.trCanTrial(b, "dash"), "แดชต้องเริ่ม Lv1 และยังสอบไม่ได้");
  ok(TRN.trPass(b, "dash") === 0 && !S(b, "dash").ok, "Lv1 ผ่านบททดสอบไม่ได้");
  for (let i = 0; i < 3; i++) { r = TRN.gain(b, "dash", 150, t); t += 86400e3; }
  ok(r === null && TRN.trLv(b, "dash") === 1, "450 แต้มยังเป็น Lv1");
  r = TRN.gain(b, "dash", 150, t); t += 86400e3; ok(J(r) === J({ up: 2 }) && TRN.trLv(b, "dash") === 2 && TRN.trCanTrial(b, "dash") && !TRN.trReady(b, "dash"), "ครบ 600 ต้องขึ้น Lv2 และสอบได้");
  for (let i = 0; i < 19; i++) { r = TRN.gain(b, "dash", 150, t); t += 86400e3; }
  ok(r === null && near(S(b, "dash").p, 3450), "ยังไม่ครบ 3,600");
  r = TRN.gain(b, "dash", 150, t); t += 86400e3;
  ok(J(r) === J({ ready: 1 }) && TRN.trLv(b, "dash") === 2 && TRN.trReady(b, "dash"), "แต้มครบแต่ยังไม่ผ่านบททดสอบต้องค้าง Lv2 และแจ้งพร้อมสอบ");
  ok(TRN.gain(b, "dash", 150, t) === null && S(b, "dash").p === TRN.TR_L3, "แต้มต้องหยุดที่ 3,600");
  ok(TRN.trPass(b, "dash") === 3 && TRN.trLv(b, "dash") === 3 && !TRN.trCanTrial(b, "dash"), "ผ่านบททดสอบตอนแต้มครบต้องขึ้น Lv3 ทันที");
  ok(TRN.gain(b, "dash", 150, t + 86400e3) === null, "Lv3 แล้วไม่ต้องนับแต้มต่อ");
  const e = bag(); S(e, "run").p = 700; ok(TRN.trPass(e, "run") === 2 && S(e, "run").ok === 1 && !TRN.trCanTrial(e, "run"), "สอบผ่านก่อนแต้มครบต้องตั้งธงไว้");
  S(e, "run").p = 3500; ok(J(TRN.gain(e, "run", 150, day(3))) === J({ up: 3 }) && TRN.trLv(e, "run") === 3, "ผ่านบททดสอบแล้ว แต้มครบต้องขึ้น Lv3 ทันที");
  const days = Math.ceil(TRN.TR_L3 / (TRN.TR_Q + (220 - TRN.TR_Q) * TRN.TR_OVER));
  ok(days >= 18 && days <= 26, `ความเร็วกลาง: เล่นวันละชั่วโมงต้องถึง Lv3 ราว 3 สัปดาห์ (ได้ ${days} วัน)`);
  console.log(`ทักษะฝึกฝน: Lv2 ที่ 600 · Lv3 ที่ 3,600 + บททดสอบ (เล่นวันละชั่วโมง ~${days} วัน) ✔`);
}

// ---------- การปลด: ล่องหน 30 ศพที่ยังไม่เห็นเรา · สมาธิ มานาหมด 20 ครั้ง · หัตถ์บัญชา หอคอยชั้น 30 ----------
{
  const b = bag();
  ok(TRN.trLv(b, "stl") === 0 && TRN.gain(b, "stl", 50, day(1)) === null && S(b, "stl").p === 0, "ล่องหนที่ยังไม่ปลดต้องไม่ได้แต้ม");
  ok(TRN.trCount(b, "st", 29) === null && TRN.trCount(b, "st") === "stl" && TRN.trLv(b, "stl") === 1 && TRN.trCount(b, "st") === null, "ฆ่าครบ 30 ต้องปลดล่องหนครั้งเดียว");
  ok(TRN.trCount(b, "md", 19) === null && TRN.trCount(b, "md") === "med" && TRN.trLv(b, "med") === 1, "มานาหมด 20 ครั้งต้องปลดสมาธิ");
  ok(/ตอนนี้ 0\/30/.test(TRN.trLockText(bag(), "stl")), "ข้อความปลดต้องบอกความคืบหน้า");
  b.h.tower = 30; ok(TRN.trLv(b, "hand") === 0 && /ผ่าน 29 ชั้น/.test(TRN.trLockText(b, "hand")), "ผ่าน 29 ชั้นยังไม่ได้หัตถ์บัญชา");
  b.h.tower = 31; ok(TRN.trLv(b, "hand") === 1, "ผ่านหอคอยชั้น 30 ต้องได้หัตถ์บัญชา");
  ok(TRN.trLv(bag(), "dash") === 1 && TRN.trLv(bag(), "run") === 1 && TRN.trLv(bag(), "nope") === 0, "แดชและวิ่งต้องมีตั้งแต่เริ่ม");
  console.log("ทักษะฝึกฝน: เงื่อนไขปลดล่องหน สมาธิ หัตถ์บัญชา ✔");
}

// ---------- เซฟเก่า: ไม่มีข้อมูลหรือข้อมูลเสียต้องซ่อมได้ และห้ามแตะแผนภูมิวิญญาณ (h.tr) ----------
{
  const soul = { v: 1, s: [{ a1: 1 }, {}], cur: 0, fr: 1, nw: 0 }, h = { tr: JSON.parse(J(soul)), lvls: 12 }, b = bag(h);
  const T = TRN.trOf(b); ok(J(h.tr) === J(soul) && h.trn === T && TRN.TR_IDS.every(id => J(T.s[id]) === J({ p: 0, ok: 0, d: 0, q: 0 })), "เซฟเก่าต้องได้ข้อมูลทักษะใหม่โดยแผนภูมิวิญญาณไม่เปลี่ยน");
  for (const bad of ["x", 5, null, [], { s: [], u: 7 }, { v: 5, s: null, u: {} }, { s: { dash: "x", run: { p: "abc", ok: "y", d: -3, q: NaN }, stl: { p: 99999 } }, u: { st: "3", md: -2 } }]) {
    const hb = { trn: bad }, B = bag(hb), t = TRN.trOf(B);
    ok(t === hb.trn && TRN.TR_IDS.every(id => { const s = t.s[id]; return Number.isFinite(s.p) && s.p >= 0 && s.p <= TRN.TR_L3 && (s.ok === 0 || s.ok === 1) && Number.isFinite(s.d) && Number.isFinite(s.q); }) && Number.isFinite(t.u.st) && Number.isFinite(t.u.md), `ข้อมูลเสีย ${J(bad)} ต้องซ่อมได้`);
    ok(TRN.trLv(B, "dash") >= 1 && TRN.gain(B, "dash", 10, day(2)) !== undefined, "ซ่อมแล้วต้องใช้งานต่อได้");
  }
  const g = { trn: { s: { stl: { p: 99999, ok: 1 } }, u: { st: "40" } } }; TRN.trOf(bag(g)); ok(g.trn.s.stl.p === TRN.TR_L3 && g.trn.u.st === 40 && TRN.trLv(bag(g), "stl") === 3, "ค่าเกินต้องหนีบไว้ที่ 3,600 และตัวนับที่เป็นข้อความต้องอ่านได้");
  const keep = { trn: TRN.trOf(bag({})) }; keep.trn.s.run.p = 1234; ok(TRN.trOf(bag(keep)).s.run.p === 1234, "ข้อมูลดีต้องเก็บไว้ตามเดิม");
  console.log("ทักษะฝึกฝน: เซฟเก่าและข้อมูลเสียซ่อมได้ ไม่ชนแผนภูมิวิญญาณ ✔");
}

// ---------- ปุ่ม: ref "t0".."t2" ใส่ชุดสกิลได้ · คีย์ลัดไม่ชนกัน ----------
{
  ok(["t0", "t1", "t2"].every(r => LD.REFS.includes(r)) && J(LD.refOf("t1", 9)) === J({ kind: "t", i: 1 }) && TRN.TR_ACT.length === 3, "ref ทักษะฝึกฝนผิด");
  const h = {}; ok(LD.setSlot(h, 0, 0, "t2") && h.ld.s[0][0] === "t2" && LD.setUlt(h, "t0") && h.ld.u === "t0", "ใส่ทักษะฝึกฝนลงช่องไม่ได้");
  const mine = { s: [["t0", "p1", "t1", "p3"], ["c", "w1", "w2", "t2"]], u: "w4" }; ok(LD.ldOf({ ld: mine }) === mine, "ชุดที่มีทักษะฝึกฝนต้องเก็บไว้ตามเดิม");
  const ids = PU.KEYACT.map(k => k[0]), codes = PU.KEYACT.flatMap(k => k[2]);
  ok(["t0", "t1", "t2"].every(id => ids.includes(id)) && new Set(codes).size === codes.length && !codes.some(PU.keyFixed), "คีย์ลัดทักษะฝึกฝนต้องไม่ชนคีย์อื่น");
  console.log("ทักษะฝึกฝน: ปุ่ม t0–t2 ใส่ชุดสกิลและคีย์ลัดได้ ✔");
}

// ---------- ในเกม: แต้มแดช ผลตามระดับ ท่ากดใช้ ลานทดสอบ ----------
{
  const s = createSim(generateWorld()); for (let i = 0; i < 600; i++) step(s);
  const p = s.people.find(q => q.nation === 1 && q.alive) || s.people.find(q => q.alive);
  const rr = command(s, { type: "possess", nation: p.nation, person: p.id, cls: "sword" }); if (!rr.ok) throw new Error("สิงร่างไม่ได้: " + rr.error);
  const a = createAction(s); a.onSlay = (id, c) => slay(s, id, c); enter(a, p); a.wall = () => day(10);
  const ev = []; a.onTrain = (id, r) => ev.push([id, r]); a.onTrial = (id, okk, x) => ev.push(["trial", id, okk, x]);
  const inp = o => ({ mx: 0, my: 0, attack: false, skill: false, potion: false, path: -1, trk: -1, ...o });
  // ย้ายไปลานโล่งในถ้ำ (ไม่มีน้ำ ไม่มีมอน) เพื่อคุมสถานการณ์
  enterCave(a, 7, 1, "ลานฝึก"); a.monsters.length = 0; a.hazards.length = 0; p.x = 39.5; p.y = 69.5;
  const fresh = () => { a.dashCd = 0; a.galeUsed = false; a.mp = 100; a.evadeT = 0; a.dashT = 0; };
  const mob = (dx, dy) => { const m = { id: a.nextId++, kind: "slime", lvl: 1, x: p.x + dx, y: p.y + dy, hp: 50, max: 50, dmg: 1, cd: 9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0 }; a.monsters.push(m); return m; };
  fresh(); update(a, 1 / 60, inp({ dash: true })); ok(S(a.bag, "dash").p === 0, "แดชตอนไม่มีศัตรูต้องไม่ได้แต้ม");
  const m = mob(5, 0); fresh(); update(a, 1 / 60, inp({ dash: true })); ok(near(S(a.bag, "dash").p, 1), `แดชตอนศัตรูเห็นต้องได้ +1 (ได้ ${S(a.bag, "dash").p})`);
  a.hazards.push({ x: p.x, y: p.y, r: 1.5, t: 9, max: 9, dmg: 0, m, col: "255,40,30" }); fresh(); update(a, 1 / 60, inp({ dash: true })); ok(near(S(a.bag, "dash").p, 5), `แดชหลบวงเตือนต้องได้ +4 (ได้ ${S(a.bag, "dash").p})`);
  a.hazards.length = 0; a.monsters.length = 0;
  // ผลตามระดับ: แดช Lv2 มานา −25% (12 → 9) พัก ×0.85 · Lv3 แดช 2 ครั้งติด
  fresh(); update(a, 1 / 60, inp({ dash: true })); const c1 = 100 - a.mp, d1 = a.dashCd;
  ok(c1 > DASH_MP - 0.5 && c1 < DASH_MP + 0.5 && near(d1, 1.1, 0.03), `แดช Lv1 ต้องใช้มานา 12 พัก 1.1 (ได้ ${c1.toFixed(2)} / ${d1.toFixed(2)})`);
  S(a.bag, "dash").p = 600; fresh(); update(a, 1 / 60, inp({ dash: true })); const c2 = 100 - a.mp, d2 = a.dashCd;
  ok(c2 > 8.5 && c2 < 9.5 && near(d2, 1.1 * 0.85, 0.03), `แดช Lv2 ต้องใช้มานา 9 พัก 0.94 (ได้ ${c2.toFixed(2)} / ${d2.toFixed(2)})`);
  S(a.bag, "dash").p = TRN.TR_L3; S(a.bag, "dash").ok = 1; fresh(); update(a, 1 / 60, inp({ dash: true })); ok(a.dashCd <= 0.2 && a.galeUsed, "แดช Lv3 ต้องแดชต่อได้อีกครั้งทันที");
  // ท่ากดใช้: ช่องที่ยังไม่ปลดใช้ไม่ได้ · ล่องหนหายตัวและพัก 20 วิ · สมาธิฟื้นมานา 2 เท่าแล้วหลุดเมื่อขยับ
  ok(trInfo(a, 0).open === false && trInfo(a, 0).def.name === "ล่องหน", "ล่องหนยังไม่ปลดต้องขึ้นว่าล็อก");
  fresh(); update(a, 1 / 60, inp({ trk: 0 })); ok(!(a.buff.vanish > 0), "ท่าที่ยังไม่ปลดต้องใช้ไม่ได้");
  TRN.trCount(a.bag, "st", 30); TRN.trCount(a.bag, "md", 20); fresh(); update(a, 1 / 60, inp({ trk: 0 }));
  ok(a.buff.vanish > 3.9 && a.tcd[0] > 19.9 && trInfo(a, 0).on && a.mp < 100, "ล่องหน Lv1 ต้องหายตัว 4 วิ พัก 20 วิ ใช้มานา");
  a.buff.vanish = 0; fresh(); update(a, 1 / 60, inp({ trk: 2 })); ok(a.med === 1 && a.mp >= 100, "สมาธิต้องนั่งได้โดยไม่ใช้มานา");
  a.mp = 10; a.calm = 0; const mp0 = a.mp; update(a, 0.5, inp({})); const g2 = a.mp - mp0; a.med = 0; a.mp = 10; a.calm = 0; update(a, 0.5, inp({})); const g1 = a.mp - 10;
  ok(g2 > g1 * 1.8, `สมาธิ Lv1 ต้องฟื้นมานาราว 2 เท่า (${g2.toFixed(2)} กับ ${g1.toFixed(2)})`);
  a.med = 1; update(a, 1 / 60, inp({ mx: 1 })); ok(a.med === 0, "ขยับแล้วสมาธิต้องหลุด");
  // บททดสอบแดช: ยืนเฉย ๆ โดนธนูเกิน 3 ลูก = ไม่ผ่าน · ไม่ตั้งธง
  leaveCave(a); S(a.bag, "dash").p = 700; S(a.bag, "dash").ok = 0;
  enterCave(a, 3000, 3, "บททดสอบแดช", { tag: "trial", tr: "dash", lvl: p.lvl });
  ok(a.trial && a.trial.id === "dash" && a.monsters.length === 0 && /ธนู 0\/40/.test(trialText(a)), "ลานทดสอบแดชต้องเริ่มถูก");
  for (let i = 0; i < 60 * 30 && !a.trial.done && a.hero; i++) update(a, 1 / 60, inp({}));
  ok(a.trial.done === -1 && a.trial.hit > 3 && S(a.bag, "dash").ok === 0 && ev.some(e => e[0] === "trial" && e[1] === "dash" && e[2] === false), "ยืนเฉย ๆ ต้องไม่ผ่านบททดสอบแดช");
  ok(!a.hazards.some(z => z.vol !== undefined), "จบบททดสอบแล้วต้องเก็บลูกธนูที่ค้าง");
  leaveCave(a); ok(a.trial === null && !a.cave, "ออกจากลานแล้วต้องล้างสถานะบททดสอบ");
  // บททดสอบล่องหน: หายตัวก่อนเข้าระยะมอง แล้วเดินไปแตะธง = ผ่าน ตั้งธงบททดสอบ
  S(a.bag, "stl").p = 700; a.tcd[0] = 0;
  enterCave(a, 3002, 3, "บททดสอบล่องหน", { tag: "trial", tr: "stl", lvl: p.lvl });
  const T = a.trial; ok(T.goal && a.monsters.length === 6 && a.monsters.every(m => m.trm), "ค่ายก็อบลินต้องมี 6 ตัว");
  let cast = 0;
  for (let i = 0; i < 60 * 40 && a.hero && !T.done; i++) {
    const d = Math.hypot(T.goal.x - p.x, T.goal.y - p.y), nd = Math.min(...a.monsters.map(m => Math.hypot(m.x - p.x, m.y - p.y))), want = nd < 11.5 && !cast && a.tcd[0] <= 0, go = want || nd >= 11.5 || a.buff.vanish > 0;
    if (want) cast = 1; update(a, 1 / 60, inp({ mx: go ? (T.goal.x - p.x) / d : 0, my: go ? (T.goal.y - p.y) / d : 0, trk: want ? 0 : -1 }));
  }
  ok(T.done === 1 && S(a.bag, "stl").ok === 1 && TRN.trLv(a.bag, "stl") === 2 && a.monsters.length === 0, "หายตัวแอบไปแตะธงต้องผ่านบททดสอบล่องหน");
  ok(S(a.bag, "stl").p > 700, "อยู่ใกล้ศัตรูโดยไม่ถูกเห็นต้องได้แต้มล่องหน");
  leaveCave(a);
  console.log("ทักษะฝึกฝน: แต้มแดช ผลตามระดับ ล่องหน สมาธิ และลานทดสอบ ✔");
}
console.log("ทักษะฝึกฝนผ่านทั้งหมด ✔");
