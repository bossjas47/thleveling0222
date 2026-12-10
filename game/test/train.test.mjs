// ทดสอบทักษะฝึกฝน (รอบ 2): โควตาต่อวัน เกณฑ์ระดับ บททดสอบ การปลด ปุ่ม t0..t2 ผลตามระดับ เซฟเก่า และลานทดสอบ
import { generateWorld } from "../src/world.js";
import { createSim, step, command, slay } from "../src/sim.js";
const TRN = await import("../src/train.js"), LD = await import("../src/loadout.js"), PU = await import("../src/padui.js");
const { createAction, enter, update, enterCave, leaveCave, trInfo, trialText } = await import("../src/action.js");
const { DASH_MP, hit, maxHp: maxHpOf } = await import("../src/action.js");
const { CFG } = await import("../src/config.js"), WD = await import("../src/world.js");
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
  b.h.tower = 30; ok(TRN.trLv(b, "hand") === 0 && /ปิดแล้ว 0 ครั้ง/.test(TRN.trLockText(b, "hand")), "ยังไม่ปิดเกตครบ ยังไม่ได้หัตถ์บัญชา");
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
// ---------- รอบ 5A: ทักษะติดตัว 6 อย่าง · นิยาม การปลด ผลตามระดับ เซฟ ----------
const N5 = ["swim", "ride", "parry", "back", "sense", "tough"];
const lvl = (b, id, L) => { const q = S(b, id); q.p = L >= 3 ? TRN.TR_L3 : L === 2 ? 600 : 0; q.ok = L >= 3 ? 1 : 0; };
{
  ok(TRN.TR_IDS.length === 11 && TRN.TR_IDS.slice(0, 5).join() === "dash,run,stl,hand,med" && TRN.TR_IDS.slice(5).join() === N5.join() && TRN.TR_ACT.join() === "stl,hand,med", "ทักษะรอบ 5A ต้องต่อท้าย ไม่เลื่อนของเดิม และไม่เพิ่มปุ่ม");
  ok(N5.every(id => { const T = TRN.TRAIN[id]; return T.kind === "ติดตัว" && T.lv.length === 3 && T.trial && T.from && T.open && TRN.T5[id]; }), "ทักษะรอบ 5A ต้องเป็นแบบติดตัวและมีบททดสอบครบ");
  const b = bag(); ok(N5.every(id => TRN.trLv(b, id) === 0 && TRN.gain(b, id, 10, day(1)) === null), "ทักษะรอบ 5A ต้องเริ่มแบบล็อกและไม่ได้แต้ม");
  for (const [id, key, n] of [["swim", "sw", 200], ["parry", "pr", 20], ["back", "bk", 100], ["sense", "dg", 50], ["tough", "sx", 300]]) {
    ok(TRN.trLockText(b, id).includes(`ตอนนี้ 0/${n}`), `ข้อความปลด${TRN.TRAIN[id].name}ต้องบอกความคืบหน้า`);
    ok(TRN.trCount(b, key, n - 1) === null && TRN.trLv(b, id) === 0 && TRN.trCount(b, key) === id && TRN.trLv(b, id) === 1 && TRN.trCount(b, key) === null, `${TRN.TRAIN[id].name}ต้องปลดที่ ${n} ครั้งเดียว`);
  }
  ok(TRN.trLv(b, "ride") === 0 && /มีพาหนะ/.test(TRN.trLockText(b, "ride")), "ยังไม่มีพาหนะ ขี่พาหนะต้องล็อก");
  b.h.mount = { kind: "wolf", lvl: 1, own: ["wolf"] }; ok(TRN.trLv(b, "ride") === 1 && TRN.rideSp(b) === 1 && !TRN.rideKeep(b), "มีพาหนะแล้วต้องได้ขี่พาหนะ Lv1 (เหมือนเดิม)");
  lvl(b, "ride", 2); ok(TRN.rideSp(b) === 1.15 && TRN.rideKeep(b), "ขี่พาหนะ Lv2 ต้องเร็วขึ้น 15% และไม่ตก");
  const sw = [0, 1, 2, 3].map(L => { const B = bag(); if (L) { TRN.trCount(B, "sw", 200); lvl(B, "swim", L); } return B; });
  ok(sw.map(B => TRN.swimSp(B)).join() === "0.55,0.7,0.85,1" && sw.map(B => TRN.swimDash(B)).join() === "false,false,true,true", "ความเร็วว่ายและแดชในน้ำตามระดับผิด");
  const all = { mx: 1, my: 0, attack: true, skill: true, path: 2, alt: true, wsk: 1, charge: true, art: true, trk: 0, dash: true };
  ok(J(TRN.swimIn(sw[0], all)) === J({ ...all, attack: false, skill: false, path: -1, alt: false, wsk: 0, charge: false, art: false, trk: -1 }), "Lv0 ในน้ำต้องกดอะไรไม่ได้เหมือนเดิม");
  ok(TRN.swimIn(sw[1], all).attack === true && TRN.swimIn(sw[2], all).skill === false && TRN.swimIn(sw[3], all) === all, "ว่ายน้ำ Lv1–2 ตีปกติได้ · Lv3 ใช้ได้ทุกปุ่ม");
  // เซฟ: ตัวนับใหม่ที่เสียซ่อมได้ · ขนาด h.trn ตอนฝึกครบทุกทักษะ (เซิร์ฟเวอร์ทิ้งเซฟเกิน 24,000 ตัวอักษร)
  const bad = { trn: { s: { swim: { p: "x" } }, u: { pr: "7", bk: -3, sw: "x", dg: Infinity, sx: 12.7 } } }, t = TRN.trOf(bag(bad));
  ok(t.u.pr === 7 && t.u.bk === 0 && t.u.sw === 0 && t.u.dg === 0 && t.u.sx === 12 && S(bag(bad), "swim").p === 0, "ตัวนับรอบ 5A ที่เสียต้องซ่อมได้");
  const F = bag({ mount: { kind: "wolf", lvl: 3 } }); TRN.trOf(F);
  for (const id of TRN.TR_IDS) Object.assign(S(F, id), { p: TRN.TR_L3, ok: 1, d: 20261210, q: 151.83333333333334 });
  Object.assign(F.h.trn.u, { st: 123456, md: 12345, pr: 20, bk: 100, sw: 200, dg: 50, sx: 300 });
  const size = J(F.h.trn).length; ok(N5.every(id => TRN.trLv(F, id) === 3) && size < 1100, `h.trn ฝึกครบต้องเล็ก (ได้ ${size})`);
  console.log(`ทักษะติดตัวรอบ 5A: นิยาม การปลด ผลตามระดับ เซฟ (ฝึกครบทุกทักษะ h.trn = ${size} ตัวอักษร) ✔`);
}

// ---------- รอบ 5A ในเกม: ว่ายน้ำ ขี่พาหนะ ปัดป้อง ลอบแทง สัมผัสอันตราย ร่างกายทรหด + ลานทดสอบ ----------
{
  const s = createSim(generateWorld()); for (let i = 0; i < 600; i++) step(s);
  const p = s.people.find(q => q.nation === 1 && q.alive) || s.people.find(q => q.alive);
  const rr = command(s, { type: "possess", nation: p.nation, person: p.id, cls: "sword" }); if (!rr.ok) throw new Error("สิงร่างไม่ได้: " + rr.error);
  const a = createAction(s); a.onSlay = (id, c) => slay(s, id, c); enter(a, p); a.wall = () => day(12);
  const ev = []; a.onTrain = (id, r) => ev.push([id, r]); a.onTrial = (id, okk, x) => ev.push(["trial", id, okk, x]);
  const B = a.bag, P = id => S(B, id).p, rand0 = a.rand;
  const inp = o => ({ mx: 0, my: 0, attack: false, skill: false, potion: false, path: -1, trk: -1, ...o });
  const run = (sec, o = {}) => { for (let i = 0; i < Math.round(sec * 60) && a.hero; i++) update(a, 1 / 60, inp(typeof o === "function" ? o() : o)); };
  const fresh = () => { a.monsters.length = 0; a.hazards.length = 0; a.shots.length = 0; a.seq.length = 0; a.parryT = 0; a.evadeT = 0; a.dashT = 0; a.dashCd = 0; a.mp = 999; a.psn = null; a.chill = 0; a.rand = rand0; p.hp = maxHpOf(a, p); };
  const mob = (x, y, o = {}) => { const m = { id: a.nextId++, kind: "skeleton", lvl: 1, x, y, hp: 1e6, max: 1e6, dmg: 5, cd: 99, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, saw: 1, ...o }; a.monsters.push(m); return m; };
  const trial = id => { leaveCave(a); fresh(); a.mounted = false; enterCave(a, 3000 + TRN.TR_IDS.indexOf(id), 3, `บททดสอบ${TRN.TRAIN[id].name}`, { tag: "trial", tr: id, lvl: p.lvl }); const T = a.trial; ok(T && T.id === id && !T.done, `ลานทดสอบ${id}ต้องเริ่มได้`); return T; };
  const done = (T, sec, f) => { for (let i = 0; i < sec * 60 && a.hero && !T.done; i++) update(a, 1 / 60, inp(f ? f() : {})); return T.done; };

  // ว่ายน้ำ: ลานทดสอบเป็นทะเลสาบเต็มความกว้าง · ความเร็วตามระดับเทียบเดินบนบก · ว่ายแล้วปลด · ตีในน้ำ · แดชในน้ำ
  let T = trial("swim"); const W = a.cave;
  ok([8, 30, 50, 70].every(x => W.tile[45 * W.n + x] === WD.T.WATER) && T.lim > 5 && /วงเขียว/.test(trialText(a)), "ลานว่ายน้ำต้องเป็นทะเลสาบเต็มความกว้างและมีเวลาจำกัด");
  const pace = (x, y, my) => { p.x = x; p.y = y; T.t = 0; const y0 = p.y; run(0.5, { my }); return Math.abs(p.y - y0) / 0.5; };
  const land = pace(39.5, 62, 1), sw0 = pace(39.5, 46.5, -1); ok(a.swim && near(sw0 / land, 0.55, 0.03), `ว่าย Lv0 ต้อง 55% ของเดิน (ได้ ${(sw0 / land).toFixed(3)})`);
  ok(B.h.trn.u.sw >= 1 && TRN.trLv(B, "swim") === 0, "ว่ายแล้วต้องนับช่องเพื่อปลด");
  a.atkCd = 0; a.swing = 0; run(1 / 60, { attack: true }); ok(!(a.swing > 0), "ว่ายน้ำ Lv0 ต้องตีในน้ำไม่ได้เหมือนเดิม");
  B.h.trn.u.sw = 199; ev.length = 0; pace(39.5, 46.5, -1); ok(TRN.trLv(B, "swim") === 1 && ev.some(e => e[0] === "swim" && e[1].open), "ว่ายครบ 200 ช่องต้องปลดว่ายน้ำ");
  const sp = [1, 2, 3].map(L => { lvl(B, "swim", L); return pace(39.5, 46.5, -1) / land; });
  ok(near(sp[0], 0.7, 0.03) && near(sp[1], 0.85, 0.03) && near(sp[2], 1, 0.03), `ความเร็วว่าย Lv1–3 ผิด (${sp.map(v => v.toFixed(3)).join(", ")})`);
  lvl(B, "swim", 1); S(B, "swim").q = 0; const p0 = P("swim"); pace(39.5, 50, -1); pace(39.5, 50, -1); pace(39.5, 50, -1); pace(39.5, 50, -1); pace(39.5, 50, -1); pace(39.5, 50, -1);
  ok(P("swim") - p0 >= 1, `ว่าย 5 ช่องต้องได้ +1 (ได้ ${(P("swim") - p0).toFixed(2)})`);
  a.atkCd = 0; a.swing = 0; p.x = 39.5; p.y = 46.5; run(1 / 60, { attack: true }); ok(a.swing > 0, "ว่ายน้ำ Lv1 ต้องตีปกติในน้ำได้");
  const dmgAt = (L, wet) => { lvl(B, "swim", L); p.x = 39.5; p.y = wet ? 46.5 : 62; run(1 / 60); a.rand = () => 0.5; const m = mob(p.x + 1, p.y, { dirX: -1 }); hit(a, m, 1000, 0, 0); a.rand = rand0; a.monsters.length = 0; return 1e6 - m.hp; };
  const dl = dmgAt(1, false), d1 = dmgAt(1, true), d3 = dmgAt(3, true); ok(near(d1 / dl, 0.5, 0.01) && near(d3 / dl, 1, 0.01), `ตีในน้ำ Lv1 แรงครึ่งเดียว Lv3 เต็มแรง (${(d1 / dl).toFixed(3)} / ${(d3 / dl).toFixed(3)})`);
  lvl(B, "swim", 1); S(B, "swim").q = 0; const p1 = P("swim"); a.r5.swH = 0; dmgAt(1, true); ok(P("swim") - p1 === 2, "ตีโดนตอนอยู่ในน้ำต้องได้ +2");
  for (const [L, can] of [[1, false], [2, true]]) { lvl(B, "swim", L); p.x = 39.5; p.y = 46.5; a.dashCd = 0; a.dashT = 0; a.mp = 999; run(1 / 60, { dash: true, my: -1 }); ok((a.dashT > 0 || a.dashCd > 0) === can, `ว่ายน้ำ Lv${L} แดชในน้ำ${can ? "ได้" : "ไม่ได้"}`); }
  // ลานทดสอบว่ายน้ำ: ว่ายตรงไปวงเขียว = ผ่าน · ยืนเฉย = หมดเวลา
  lvl(B, "swim", 2); T = trial("swim");
  ok(done(T, T.lim + 1, () => { const d = Math.hypot(T.goal.x - p.x, T.goal.y - p.y) || 1; return { mx: (T.goal.x - p.x) / d, my: (T.goal.y - p.y) / d }; }) === 1 && S(B, "swim").ok === 1 && T.t < T.lim, `ว่ายข้ามทะเลสาบต้องผ่าน (ใช้ ${T.t.toFixed(1)}/${T.lim} วิ)`);
  ok(!a.hazards.some(z => z.goal), "จบบททดสอบแล้วต้องเก็บวงเขียวและน้ำวน");
  S(B, "swim").ok = 0; T = trial("swim"); ok(done(T, T.lim + 2) === -1 && ev.some(e => e[0] === "trial" && e[1] === "swim" && e[3] === "หมดเวลา") && S(B, "swim").ok === 0, "ยืนเฉยต้องหมดเวลา");
  console.log(`ทักษะติดตัวรอบ 5A: ว่ายน้ำ ความเร็ว ${[0.55, ...sp].map(v => v.toFixed(2)).join("/")} ของเดิน ตีและแดชในน้ำ ลานทดสอบ ✔`);

  // ขี่พาหนะ: ปลดเมื่อมีพาหนะ · ขี่ทางไกลนอกเมือง +0.2/วิ · ฆ่าตอนขี่ +3 · Lv2 เร็ว 15% ไม่ตกเมื่อโดนตี · Lv3 แดชพุ่งชน
  leaveCave(a); fresh(); ok(TRN.trLv(B, "ride") === 0, "ยังไม่มีพาหนะต้องล็อก"); B.h.mount = { kind: "wolf", lvl: 1, own: ["wolf"] }; ok(TRN.trLv(B, "ride") === 1, "มีพาหนะต้องปลดขี่พาหนะ");
  const w = s.world, wn = w.n, capD = (x, y) => Math.min(...s.nations.map(q => Math.hypot(q.cx + 0.5 - x, q.cy + 0.5 - y)));
  let wild = null; for (let y = 8; y < wn - 8 && !wild; y++) for (let x = 8; x < wn - 20 && !wild; x++) { let okk = capD(x, y) > CFG.TERRITORY + 10; for (let k = 0; k < 14 && okk; k++) okk = WD.passable(w.tile[y * wn + x + k]); if (okk) wild = { x: x + 0.5, y: y + 0.5 }; }
  ok(wild, "ต้องหาทุ่งนอกเมืองได้");
  const at = () => { p.x = wild.x; p.y = wild.y; a.monsters.length = 0; a.hazards.length = 0; a.shots.length = 0; };
  at(); a.mounted = true; S(B, "ride").q = 0; const r0 = P("ride"); run(6, () => { a.monsters.length = 0; p.x = wild.x + 2; p.y = wild.y; return { mx: 1 }; });
  ok(a.mounted && P("ride") - r0 === 1, `ขี่ทางไกลนอกเมือง 6 วิต้องได้ +1 (ได้ ${P("ride") - r0})`);
  at(); a.mounted = true; const r1 = P("ride"), k1 = mob(p.x + 1, p.y, { hp: 1, max: 1e6 }); run(1 / 60); hit(a, k1, 1e6, 0, 0); ok(P("ride") - r1 === 3, "ฆ่ามอนตอนขี่ต้องได้ +3");
  const smack = L => { lvl(B, "ride", L); at(); a.mounted = true; a.rand = () => 0.99; a.parryT = 1e9; mob(p.x + 0.8, p.y, { wind: 0.005, dmg: 5 }); const h0 = p.hp; run(2 / 60); a.rand = rand0; a.parryT = 0; return h0 > p.hp && a.mounted; };
  ok(smack(1) === false && smack(2) === true, "ขี่พาหนะ Lv1 โดนตีต้องตก · Lv2 ต้องไม่ตก");
  lvl(B, "ride", 3); at(); a.mounted = true; a.mp = 999; a.dashCd = 0; a.dashT = 0; const rm = mob(p.x + 1, p.y, { kind: "slime", hp: 50, max: 50, cd: 9 }), hp0 = rm.hp, rx0 = rm.x; run(3 / 60, { dash: true, mx: 1 });
  ok(rm.cc > 0.9 && rm.hp === hp0 && Math.abs(rm.x - rx0) > 1, `ขี่พาหนะ Lv3 แดชต้องชนศัตรูกระเด็นและมึน (cc ${rm.cc} ระยะ ${Math.abs(rm.x - rx0).toFixed(2)})`);
  // ลานทดสอบขี่: เร็วขึ้น 15% เทียบ Lv1 · ขี่วนชิดเนินหินชนะเงา · ยืนเฉยแพ้เงา
  const rideV = L => { lvl(B, "ride", L); const T = trial("ride"); const x0 = p.x; run(0.4, { mx: 1 }); ok(a.mounted && a.ride && T.g && T.g.life > 0, "ลานขี่ต้องให้อยู่บนหลังพาหนะและมีเงา"); return (p.x - x0) / 0.4; };
  const v1 = rideV(1), v2 = rideV(2); ok(near(v2 / v1, 1.15, 0.02), `ขี่พาหนะ Lv2 ต้องเร็วขึ้น 15% (ได้ ${(v2 / v1).toFixed(3)})`);
  T = trial("ride"); const C = T.c;
  ok(done(T, 60, () => { const an = Math.atan2(p.y - C.y, p.x - C.x) + 0.5, tx = C.x + Math.cos(an) * 6, ty = C.y + Math.sin(an) * 6, d = Math.hypot(tx - p.x, ty - p.y) || 1; return { mx: (tx - p.x) / d, my: (ty - p.y) / d }; }) === 1 && S(B, "ride").ok === 1 && T.gacc < 6 * Math.PI, `ขี่ชิดเนินหิน 3 รอบต้องชนะเงา (เงา ${(T.gacc / 2 / Math.PI).toFixed(2)} รอบ)`);
  run(2 / 60); ok(!a.allies.includes(T.g), "จบแล้วต้องเก็บเงา");
  S(B, "ride").ok = 0; T = trial("ride"); ok(done(T, 60) === -1 && ev.some(e => e[0] === "trial" && e[1] === "ride" && e[3] === "เงาเข้าเส้นชัยก่อน"), "ยืนเฉยต้องแพ้เงา");
  console.log(`ทักษะติดตัวรอบ 5A: ขี่พาหนะ แต้ม ไม่ตก เร็ว ${(v2 / v1).toFixed(2)} เท่า พุ่งชน ลานแข่งกับเงา ✔`);

  // ปัดป้อง: ปัดสำเร็จนับปลด · +2 · กดพอดี +5 · Lv2 กดพอดีปัดได้แน่นอน · Lv3 สะท้อนและมึน
  leaveCave(a); B.h.mount = null; enterCave(a, 7, 1, "ลานฝึก"); fresh(); p.x = 39.5; p.y = 66;
  const swing = (o = {}) => { const m = mob(p.x + 0.9, p.y, { wind: o.wind || 0.005, dmg: 5, ...o.m }); const h0 = p.hp; run(o.sec || 2 / 60, o.inp || {}); return { m, hit: p.hp < h0 }; };
  const rest = () => run(0.5);
  B.h.trn.u.pr = 19; a.rand = () => 0; ev.length = 0; let r = swing(); a.rand = rand0; ok(!r.hit && TRN.trLv(B, "parry") === 1 && ev.some(e => e[0] === "parry" && e[1].open), "ปัดสำเร็จครบ 20 ครั้งต้องปลดปัดป้อง");
  fresh(); S(B, "parry").q = 0; let q0 = P("parry"); a.rand = () => 0; r = swing(); a.rand = rand0; ok(!r.hit && P("parry") - q0 === 2, "ปัดสำเร็จต้องได้ +2");
  fresh(); rest(); q0 = P("parry"); a.rand = () => 0; r = swing({ wind: 0.05, sec: 6 / 60, inp: { attack: true } }); a.rand = rand0; ok(!r.hit && P("parry") - q0 === 5, `ปัดจังหวะพอดีต้องได้ +5 (ได้ ${P("parry") - q0})`);
  fresh(); rest(); a.rand = () => 0.99; r = swing({ wind: 0.05, sec: 6 / 60, inp: { attack: true } }); a.rand = rand0; ok(r.hit, "Lv1 กดพอดีแต่ทอยไม่ผ่านต้องโดนตี");
  lvl(B, "parry", 2); fresh(); rest(); a.rand = () => 0.99; r = swing({ wind: 0.05, sec: 6 / 60, inp: { attack: true } }); a.rand = rand0; ok(!r.hit, "Lv2 กดโจมตีตอนง้างจบพอดีต้องปัดได้แน่นอน");
  fresh(); rest(); a.parryT = 0; a.rand = () => 0.99; r = swing(); a.rand = rand0; ok(r.hit, "Lv2 ไม่ได้กดพอดีและทอยไม่ผ่านต้องโดนตี");
  fresh(); rest(); run(0.1, { attack: true }); run(0.05); a.rand = () => 0.99; r = swing({ wind: 0.05, sec: 6 / 60, inp: { attack: true } }); a.rand = rand0; ok(r.hit, "รัวปุ่มโจมตี (กดห่างกันไม่ถึง 0.35 วิ) ต้องไม่นับปัดพอดี");
  lvl(B, "parry", 3); fresh(); rest(); a.rand = () => 0.99; r = swing({ wind: 0.05, sec: 6 / 60, inp: { attack: true }, m: { dmg: 40 } }); a.rand = rand0;
  ok(!r.hit && r.m.cc > 0.8 && a.texts.some(t => t.text === "สะท้อน!"), `Lv3 ปัดพอดีต้องสะท้อนดาเมจและศัตรูมึน (มึน ${r.m.cc})`);
  // ลานทดสอบปัดป้อง: กดโจมตีตอนอัศวินง้างเหลือไม่ถึง 0.12 วิ ครบ 10 ครั้ง = ผ่าน · ยืนเฉยเลือดลด = ไม่ผ่าน
  lvl(B, "parry", 2); T = trial("parry"); ok(T.boss && T.boss.kind === "troop0" && /ปัดพอดี 0\/10/.test(trialText(a)), "ลานปัดป้องต้องมีอัศวินฝึก");
  p.hp = maxHpOf(a, p); ok(done(T, 40, () => ({ attack: T.boss.wind > 0 && T.boss.wind < 0.12 })) === 1 && T.n >= 10 && S(B, "parry").ok === 1, `กดพอดี 10 ครั้งต้องผ่าน (ได้ ${T.n})`);
  S(B, "parry").ok = 0; T = trial("parry"); p.hp = maxHpOf(a, p); ok(done(T, 60) === -1 && ev.some(e => e[0] === "trial" && e[1] === "parry" && e[3] === "เลือดเหลือน้อยเกินไป"), "ยืนเฉยให้อัศวินตีต้องไม่ผ่าน");
  console.log("ทักษะติดตัวรอบ 5A: ปัดป้อง ปลด แต้ม +2/+5 กดพอดีปัดแน่นอน สะท้อน ลานอัศวินฝึก ✔");

  // ลอบแทง: ตีด้านหลัง (ฝั่งตรงข้ามที่หัน) หรือศัตรูยังไม่รู้ตัว · ปลด 100 ครั้ง · +10/20/30% · Lv2 เลือดไหล · Lv3 คริแน่นอนทุก 3 วิ · ฆ่าจากหลัง +3
  leaveCave(a); enterCave(a, 7, 1, "ลานฝึก"); fresh(); p.x = 39.5; p.y = 66; run(1 / 60);
  const stab = (back, o = {}) => { a.rand = () => 0.5; const m = mob(p.x + (back ? -1 : 1), p.y, { dirX: -1, ...o }); hit(a, m, 1000, 0, 0); a.rand = rand0; a.monsters.length = 0; return { m, d: 1e6 - m.hp }; };
  B.h.trn.u.bk = 98; ev.length = 0; stab(true); ok(TRN.trLv(B, "back") === 0 && B.h.trn.u.bk === 99, "ตีจากด้านหลังต้องนับเพื่อปลด"); stab(false); ok(B.h.trn.u.bk === 99, "ตีด้านหน้าต้องไม่นับ");
  stab(false, { saw: undefined }); ok(TRN.trLv(B, "back") === 1 && ev.some(e => e[0] === "back" && e[1].open), "ตีศัตรูที่ยังไม่รู้ตัวต้องนับเป็นด้านหลังและปลดลอบแทง");
  const front = stab(false).d, b1 = stab(true).d; lvl(B, "back", 2); const r2 = stab(true), b2 = r2.d; lvl(B, "back", 3); run(3.1); const b3c = stab(true).d, b3 = stab(true).d;
  ok(near(b1 / front, 1.1, 0.01) && near(b2 / front, 1.2, 0.01) && near(b3 / front, 1.3, 0.01) && b3c > b3 * 1.2, `ลอบแทง +10/20/30% และ Lv3 คริแน่นอน (${[b1, b2, b3, b3c].map(v => (v / front).toFixed(2)).join(" ")})`);
  ok(r2.m.bleed === 3 && near(r2.m.bleedD, Math.round(b2 * 0.1), 1), "ลอบแทง Lv2 ต้องเลือดไหล 3 วิ รวม 30%");
  lvl(B, "back", 1); S(B, "back").q = 0; run(0.3); q0 = P("back"); stab(true, { hp: 10 }); ok(P("back") - q0 === 4, `แทงหลังจนตายต้องได้ +1 +3 (ได้ ${P("back") - q0})`);
  // ลานทดสอบลอบแทง: ตีด้านหน้าไม่เข้า · ตีหลังเข้า · ล้มหัวหน้าค่าย = ผ่าน
  lvl(B, "back", 2); T = trial("back"); const H5 = T.boss; ok(H5 && H5.r5c && H5.elite, "ลานลอบแทงต้องมีหัวหน้าค่าย");
  a.rand = () => 0.5; H5.dirX = 1; H5.saw = 1; let h5 = H5.hp; p.x = H5.x + 1; p.y = H5.y; hit(a, H5, 500, 0, 0); ok(H5.hp === h5, "หัวหน้าค่ายต้องไม่เข้าดาเมจด้านหน้า");
  p.x = H5.x - 1; hit(a, H5, 500, 0, 0); ok(H5.hp < h5, "หัวหน้าค่ายต้องเข้าดาเมจด้านหลัง"); H5.hp = 1; hit(a, H5, 500, 0, 0); a.rand = rand0;
  ok(done(T, 1) === 1 && S(B, "back").ok === 1, "ล้มหัวหน้าค่ายต้องผ่าน");
  S(B, "back").ok = 0; T = trial("back"); p.hp = maxHpOf(a, p); ok(done(T, 90) === -1 && ev.some(e => e[0] === "trial" && e[1] === "back" && e[3] === "เลือดเหลือน้อยเกินไป"), "ยืนให้หัวหน้าค่ายตีต้องไม่ผ่าน");
  console.log("ทักษะติดตัวรอบ 5A: ลอบแทง ด้านหลัง/ไม่รู้ตัว +10/20/30% เลือดไหล คริ ลานหัวหน้าค่าย ✔");

  // สัมผัสอันตราย: หลบวงเตือนของจ่าฝูงนับปลด · หลบพ้น +2 · Lv2 วงอยู่นานขึ้น 0.15 · หลบท่าง้าง +2 · ลูกศรเตือน
  leaveCave(a); enterCave(a, 7, 1, "ลานฝึก"); fresh(); p.x = 39.5; p.y = 66;
  const ring = (o = {}) => { const m = mob(p.x + 30, p.y, { elite: true }); const z = { x: p.x, y: p.y, r: 1.5, t: 0.3, max: 0.3, dmg: 10, m, ...o }; a.hazards.push(z); run(3 / 60); p.x += 3; run(0.4); p.x -= 3; a.monsters.length = 0; return z; };
  B.h.trn.u.dg = 49; ev.length = 0; ring(); ok(TRN.trLv(B, "sense") === 1 && ev.some(e => e[0] === "sense" && e[1].open), "หลบวงเตือนของจ่าฝูงครบ 50 ต้องปลดสัมผัสอันตราย");
  S(B, "sense").q = 0; q0 = P("sense"); ring(); ok(P("sense") - q0 === 2, "หลบวงเตือนพ้นต้องได้ +2");
  q0 = P("sense"); { const z = { x: p.x, y: p.y, r: 1.5, t: 0.3, max: 0.3, dmg: 10, m: mob(p.x + 30, p.y) }; a.hazards.push(z); a.evadeT = 1e9; run(0.5); a.evadeT = 0; } ok(P("sense") === q0, "ยืนอยู่ในวงจนระเบิดต้องไม่ได้แต้ม");
  lvl(B, "sense", 2); { const z = { x: p.x + 5, y: p.y, r: 1, t: 1, max: 1, dmg: 10, m: mob(p.x + 30, p.y) }; a.hazards.push(z); run(1 / 60); ok(z.max > 1.14 && z.max < 1.46 && z.t > 1.1, `Lv2 วงเตือนต้องอยู่นานขึ้น 0.15 วิ (${z.max})`); a.hazards.length = 0; a.monsters.length = 0; }
  run(0.4); q0 = P("sense"); { const m = mob(p.x + 1, p.y, { wind: 0.3 }); run(2 / 60); p.x -= 3; run(0.4); a.monsters.length = 0; p.x += 3; } ok(P("sense") - q0 === 2, "ถอยพ้นท่าง้างต้องได้ +2");
  { const v = { x0: p.x - 10, y0: p.y - 10, x1: p.x + 10, y1: p.y + 10 }, far = mob(p.x + 15, p.y, { wind: 0.2, hitH: a.now }), ch = mob(p.x - 15, p.y, { chT: a.now }), el = mob(p.x + 2, p.y, { elite: true, slamT: 2.5 });
    lvl(B, "sense", 1); const m1 = TRN.senseMarks(a, v); lvl(B, "sense", 3); const m3 = TRN.senseMarks(a, v);
    ok(m1.length === 1 && m1[0].m === far && m1[0].k === 2, "Lv1 ต้องเตือนเฉพาะศัตรูนอกจอที่ง้างใส่เรา");
    ok(m3.some(q => q.m === ch && q.k === 1) && m3.some(q => q.m === el && q.k === 0 && q.t === 2.5) && m3.length === 3, "Lv3 ต้องเห็นตัวที่ไล่จากนอกจอและจังหวะท่าพิเศษของจ่าฝูง");
    a.monsters.length = 0; }
  // ลานทดสอบสัมผัสอันตราย: ยืนเฉยโดนครบ 3 ไม่ผ่าน · หลบได้หมด (ช่วงหลบพลิ้ว) อยู่ครบ 60 วิ ผ่าน
  lvl(B, "sense", 2); T = trial("sense"); p.hp = maxHpOf(a, p); ok(done(T, 30) === -1 && T.hit >= 3 && p.hp > 0, "ยืนเฉยกลางฝนอุกกาบาตต้องไม่ผ่าน");
  T = trial("sense"); p.hp = maxHpOf(a, p); ok(done(T, 62, () => { a.evadeT = a.now + 1; return {}; }) === 1 && T.hit === 0 && S(B, "sense").ok === 1 && !a.hazards.some(z => z.tv), "รอดครบ 60 วิต้องผ่านและเก็บอุกกาบาตที่ค้าง");
  console.log("ทักษะติดตัวรอบ 5A: สัมผัสอันตราย ปลด หลบวง/ท่าง้าง +2 วงนานขึ้น ลูกศรเตือน ลานฝนอุกกาบาต ✔");

  // ร่างกายทรหด: วินาทีติดสถานะนับปลด · Lv1 สั้นลง 15% · Lv2 พิษเบาลง 30% ไฟลด 30% · Lv3 ล้างเองทุก 30 วิ · ระหว่างสู้ +1/วิ · รอดจากโดนตีหนัก +1
  leaveCave(a); enterCave(a, 7, 1, "ลานฝึก"); fresh(); p.x = 39.5; p.y = 66;
  B.h.trn.u.sx = 297; ev.length = 0; a.psn = { t: 2.5, d: 1 }; run(2.1); ok(TRN.trLv(B, "tough") === 0 && B.h.trn.u.sx === 299, `ติดพิษ 2 วิต้องนับ 2 (ได้ ${B.h.trn.u.sx})`);
  a.chill = 2; run(1.1); ok(TRN.trLv(B, "tough") === 1 && ev.some(e => e[0] === "tough" && e[1].open), "ติดสถานะครบ 300 วิต้องปลดร่างกายทรหด");
  const last = (o, L) => { lvl(B, "tough", L); fresh(); a.psn = { t: 10, d: 1, ...o }; let t = 0; while (a.psn && t < 20) { run(0.05); t += 0.05; } return t; };
  const t1 = last({}, 1), t3 = last({}, 3); ok(near(t1, 8.5, 0.1), `ทรหด Lv1 พิษ 10 วิต้องเหลือ 8.5 วิ (ได้ ${t1.toFixed(2)})`);
  ok(t3 > 0.9 && t3 < 1.2, `ทรหด Lv3 ต้องล้างสถานะเองหลังติดราว 1 วิ (ได้ ${t3.toFixed(2)})`);
  a.psn = { t: 10, d: 1 }; run(2); ok(a.psn && a.psn.t > 6, "ล้างสถานะได้ทุก 30 วิ (ครั้งที่สองต้องรอ)");
  lvl(B, "tough", 2); fresh(); a.psn = { t: 5, d: 10 }; run(1 / 60); ok(near(a.psn.d, 7), "ทรหด Lv2 พิษต้องเบาลง 30%");
  { fresh(); const z = { x: p.x, y: p.y, r: 1.5, t: 0.05, max: 0.05, dmg: 100, m: { kind: "magmatitan", dmg: 100 } }; a.hazards.push(z); a.rand = () => 0.5; run(0.7); a.rand = rand0; ok(near(z.dmg, 70), `ทรหด Lv2 วงไฟยักษ์ลาวาต้องลด 30% (ได้ ${z.dmg})`); }
  { fresh(); const z = { x: p.x, y: p.y, r: 1.5, t: 0.05, max: 0.05, dmg: 100, m: { kind: "orc", dmg: 100 } }; a.hazards.push(z); a.rand = () => 0.5; run(0.7); a.rand = rand0; ok(z.dmg === 100, "วงที่ไม่ใช่ไฟต้องไม่ลด"); }
  lvl(B, "tough", 1); fresh(); S(B, "tough").q = 0; q0 = P("tough"); mob(p.x + 8, p.y); a.psn = { t: 99, d: 0.1 }; a.r5.g.tough = 0; run(3.02); ok(P("tough") - q0 === 3, `ติดพิษระหว่างมีศัตรูใกล้ 3 วิต้องได้ +3 (ได้ ${P("tough") - q0})`);
  fresh(); q0 = P("tough"); run(1.1); p.hp -= maxHpOf(a, p) * 0.2; run(1 / 60); ok(P("tough") - q0 === 1, "รอดจากโดนตีหนักต้องได้ +1");
  // ลานทดสอบร่างกายทรหด: ยืนในหนองพิษ 40 วิ (หลบฟองพิษ) = ผ่าน · เลือดต่ำกว่า 15% = ไม่ผ่าน
  lvl(B, "tough", 2); T = trial("tough"); const A5 = T.c; p.hp = maxHpOf(a, p); p.x = A5.x; p.y = A5.y;
  ok(done(T, 45, () => { a.evadeT = a.now + 1; return {}; }) === 1 && S(B, "tough").ok === 1 && p.hp < maxHpOf(a, p) * 0.7 && !a.hazards.some(z => z.r5t || z.goal), `ยืนในหนองพิษครบ 40 วิต้องผ่าน (เลือดเหลือ ${Math.round(p.hp / maxHpOf(a, p) * 100)}%)`);
  S(B, "tough").ok = 0; T = trial("tough"); p.hp = maxHpOf(a, p) * 0.1; ok(done(T, 1) === -1, "เลือดต่ำกว่า 15% ต้องไม่ผ่าน");
  leaveCave(a);
  console.log("ทักษะติดตัวรอบ 5A: ร่างกายทรหด ปลด สั้นลง พิษ/ไฟเบาลง ล้างเอง แต้ม ลานหนองพิษ ✔");
}
console.log("ทักษะฝึกฝนผ่านทั้งหมด ✔");
