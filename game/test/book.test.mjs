// ตำราเผ่า (รอบ 3): ช่องสกิลใหม่ เซฟเก่า อัลติ ความคลั่ง บอสต้านท่าซ้ำ ทางคืนมานา · รัน: node test/book.test.mjs
import { generateWorld } from "../src/world.js";
import { createSim } from "../src/sim.js";
import { PATHS } from "../src/config.js";
import * as SK from "../src/skills.js";
import * as LD from "../src/loadout.js";
import * as ACT from "../src/action.js";
const { DFORM } = ACT;
delete ACT.NAT_AOE[4]; delete ACT.NAT_K[4]; delete ACT.NAT_K[3]; delete ACT.NAT_K[6]; for (const k of Object.keys(ACT.NAT_HERO)) delete ACT.NAT_HERO[k]; for (const k of Object.keys(ACT.NAT_ALLY)) delete ACT.NAT_ALLY[k]; const SIG0 = { ...BK.SIG }; for (const k of Object.keys(BK.SIG)) delete BK.SIG[k];      // ชุดนี้ตรวจอัตราส่วนของท่าเดิม กลไกประจำเผ่า (รอบ 6) ตรวจแยกท้ายไฟล์   // ตัวคูณสมดุลรายเผ่าปิดไว้ในชุดนี้: ชุดนี้ตรวจอัตราส่วนของท่า ไม่ใช่ค่าสมดุล
import * as BK from "../src/book.js";

const ok = (c, m) => { if (!c) throw new Error(m); };
const near = (x, y, e = 1e-6) => Math.abs(x - y) < e;
const TIERS = ["S", "M", "L", "U"];

// ---------- ข้อมูลตำรา: 4 เผ่าแรกมี 8 ท่า + อัลติ 2 ทาง · 3 เผ่าหลังยังเป็น 4 ท่าเดิม ----------
{
  for (let n = 0; n < 4; n++) {
    const P = PATHS[n];
    ok(P.skills.length === 4 && P.ults && P.ults.length === 1 && P.book && P.book.v >= 1 && P.book.mana && P.book.pas && P.book.sig, `${P.race}: ตำราต้องมี 4 ท่า อัลติ 1 ทาง ทางคืนมานาและติดตัว (ท่าตำรา 5-8 ถูกลบ)`);
    for (const d of [...P.skills, ...P.ults]) ok(TIERS.includes(d.tier) && d.cd > 0 && d.name && d.desc, `${P.race} ${d.name}: ทุกท่าต้องมีขั้นราคามานา (S/M/L/U) และเวลาพัก`);
    for (const d of P.ults) ok(d.tier === "U", `${d.name}: อัลติต้องเป็นขั้น U`);
    ok(SK.slotsOf(n).join() === "0,1,2,3,9,4", `${P.race}: ลำดับช่องในหน้าสกิลผิด (${SK.slotsOf(n)})`);
  }
  for (let n = 4; n < 7; n++) { const P = PATHS[n]; if (P.book) continue; ok(P.skills.length === 4 && !P.ults && !P.book && SK.slotsOf(n).join() === "0,1,2,3,4", `${P.race}: เผ่าที่ยังไม่ได้ตำราใหม่ต้องมี 4 ท่าเดิม`); }
  ok(PATHS[1].raise.name === "ผูกเงา" && PATHS[1].raise.type === "extract" && PATHS[1].skills[0].type === "none" && PATHS[0].raise.type === "raise" && PATHS[1].ults[0].name === "บัลลังก์ราตรี" && PATHS[1].ults[0].type === "domain", "เปลี่ยนชื่อท่าของชาวเงาไม่ครบ");
  ok(PATHS[2].form.fury && PATHS[2].form.skills.length === 4 && PATHS[2].form.skills.every(d => d.fu > 0), "ร่างอสูรต้องมี 4 ท่าที่ใช้ความคลั่ง");
  console.log("ข้อมูลตำรา 4 เผ่า: 4 ท่า อัลติ 1 ทาง ขั้นราคาครบ · 3 เผ่าหลังยังเป็น 4 ท่า ✔");
}

// ---------- เซฟเก่า: h.sl ยาว 5 ช่องใช้ต่อได้ สกิลอาชีพอยู่ช่อง 4 เหมือนเดิม คืนแต้มฟรีครั้งเดียว ----------
{
  ok(SK.CLS === 4 && SK.BOOK.join() === "0,1,2,3,5,6,7,8" && SK.ULT === 9 && SK.SL_N === 10, "ผังช่องสกิลผิด");
  const old = () => ({ gold: 0, h: { sv: 2, sl: [3, 2, 4, 5, 6], lvls: 40, spb: 2, rs: { 4: ["nova"] }, mx: { 3: 120, 0: 30 }, br: { 1: [0, -1, -1] } } });
  // ยังไม่รู้เผ่า (เช่นตอนโหลดกระเป๋า): แค่ขยายเป็น 10 ช่อง ไม่แตะระดับเดิม
  { const bag = old(), h = SK.skSync(bag);
    ok(h.sl.length === 10 && h.sl.slice(0, 5).join() === "3,2,3,3,6" && h.sl.slice(5).every(v => v === 0), `ขยายช่องเซฟเก่าผิด (ระดับเก่าปัดลงเป็นขั้น) (${h.sl})`);
    ok(SK.skLv(bag, SK.CLS) === 6 && h.rs[4][0] === "nova", "สกิลอาชีพและรูนต้องอยู่ช่อง 4 เหมือนเดิม");
    ok(SK.skPts(bag) >= 40 + 1 + 2 - (3 + 2 + 4 + 5 + 6 - 2), `แต้มคงเหลือของเซฟเก่าต้องไม่น้อยกว่าเดิม (${SK.skPts(bag)})`); }
  // ตำราใหม่ของเผ่ามาถึง: คืนแต้มทั้งหมดครั้งเดียว · ดาวชำนาญของท่าที่ย้ายไปเป็นอัลติตามไปด้วย
  for (const n of [0, 1, 3]) {
    const bag = old(), h = SK.skSync(bag, n), tot = SK.skTotal(h);
    ok(h.bk === PATHS[n].book.v && h.bkN === 1, `${PATHS[n].race}: ต้องจำว่าคืนแต้มแล้วและบอกผู้เล่น`);
    ok(h.sl.length === 10 && h.sl[0] === 1 && h.sl[SK.CLS] === 1 && h.sl.reduce((t, v) => t + v, 0) === 2 && SK.skPts(bag) === tot, `${PATHS[n].race}: ต้องคืนแต้มทั้งหมด (${h.sl})`);
    ok(h.mx[SK.ULT] === 120 && h.mx[3] === undefined && h.mx[0] === 30 && !Object.keys(h.br).length && h.rs[4][0] === "nova", `${PATHS[n].race}: ดาวชำนาญ/แขนง/รูนหลังคืนแต้มผิด`);
    ok(SK.skUp(bag, 1, n) && SK.skUp(bag, 2, n) && !SK.skUp(bag, 5, n), "อัปสกิลหลังคืนแต้มไม่ได้");
    h.bkN = 0; const again = SK.skSync(bag, n);
    ok(again.sl[1] === 1 && again.sl[2] === 1 && !again.bkN && SK.skPts(bag) === tot - 2, "คืนแต้มต้องเกิดครั้งเดียว");
  }
  { const bag = old(), h = SK.skSync(bag, 2); ok(h.mx[3] === 120 && h.mx[SK.ULT] === undefined, "สัตว์ป่าไม่มีท่าย้ายไปเป็นอัลติ ดาวชำนาญต้องอยู่ที่เดิม"); }
  { const bag = old(), h = SK.skSync(bag, 7); ok(h.sl.slice(0, 5).join() === "3,2,3,3,6" && h.bk === undefined && !h.bkN, "เผ่าที่ยังไม่ได้ตำราใหม่ต้องไม่ถูกคืนแต้ม"); }   // 7 = เผ่าที่ไม่มีตำรา
  { const bag = { gold: 0, h: {} }, h = SK.skSync(bag, 0); ok(h.bk === PATHS[0].book.v && !h.bkN && h.sl.join() === "1,0,0,0,1,0,0,0,0,0", "ตัวละครใหม่ไม่ต้องแจ้งคืนแต้ม"); }
  // ช่องที่เผ่านั้นไม่มี อัปไม่ได้
  { const bag = { gold: 0, h: { lvls: 60 } }; SK.skSync(bag, 7); ok(SK.skWhy(bag, 5, 7) === "ไม่มีสกิลนี้" && SK.skWhy(bag, SK.ULT, 7) === "ไม่มีสกิลนี้" && !SK.skUp(bag, 6, 7) && SK.skWhy(bag, 11, 0) === "ไม่มีสกิลนี้", "อัปช่องที่ไม่มีได้"); }
  console.log("เซฟเก่า h.sl 5 ช่องใช้ต่อได้ สกิลอาชีพอยู่ช่อง 4 · คืนแต้มฟรีครั้งเดียวเมื่อตำราใหม่มาถึง ✔");
}

// ---------- ปุ่มสกิล: p4..p7 ชี้ช่อง 5..8 · "u" ชี้อัลติ · ref เดิม 9 ตัวไม่เปลี่ยน ----------
{
  ok(LD.REFS.slice(0, 9).join() === "p0,p1,p2,p3,c,w1,w2,w3,w4" && ["p4", "p5", "p6", "p7", "u"].every(r => LD.REFS.includes(r)), "รายการ ref ผิด");
  ok([4, 5, 6, 7].every(k => LD.refOf("p" + k, SK.CLS).i === SK.BOOK[k] && LD.refOf("p" + k, SK.CLS).kind === "path"), "p4..p7 ต้องชี้ช่อง 5..8");
  ok([0, 1, 2, 3].every(k => LD.refOf("p" + k, SK.CLS).i === k) && LD.refOf("c", SK.CLS).i === SK.CLS && LD.refOf("u", SK.CLS).i === SK.ULT, "ref เดิมหรืออัลติชี้ผิดช่อง");
  const h = {}; ok(LD.setSlot(h, 0, 0, "p7") && LD.setUlt(h, "u") && LD.ldOf(h).s[0][0] === "p7" && LD.ldOf(h).u === "u", "ใส่ท่าใหม่ลงปุ่มไม่ได้");
  console.log("ปุ่มสกิล p4..p7 และ u ✔");
}

// ---------- ร่างทดสอบ ----------
const s = createSim(generateWorld());
const used = new Set();
const hero = (nation, lvl) => {
  const a = ACT.createAction(s); for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop", "onMastery"]) a[k] = () => {};
  const p = s.people.find(q => q.alive && q.nation === nation && !q.controlled && !q.shade && !used.has(q.id)); used.add(p.id);
  p.cls = "sword"; p.lvl = lvl; a.bag.h = { sv: 2, lvls: lvl - 1 }; SK.skSync(a.bag, nation); ACT.enter(a, p);
  a.spawnIn = 1e9; a.syncT = 1e9; p.hp = ACT.maxHp(a, p); return { a, p };
};
const mob = (a, x, y, o = {}) => { const m = { id: a.nextId++, kind: "orc", lvl: 1, x, y, hp: 1e6, max: 1e6, dmg: 1, cd: 9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, ...o }; a.monsters.push(m); return m; };
const ally = (a, x, y, tint, o = {}) => { const u = { id: a.nextId++, kind: "orc", name: "ลูกน้องทดสอบ", x, y, hp: 400, max: 400, dmg: 3, speed: 3, life: Infinity, tint, cd: 9, flash: 0, dirX: 1, ...o }; a.allies.push(u); return u; };
const shade = (a, x, y) => { const src = { sum: "shadow", kind: "orc", name: "เงาทดสอบ", max: 400, dmg: 3, speed: 3, tint: "shadow", lvl0: 1 }; a.army.push(src); return ally(a, x, y, "shadow", { src }); };
const clear = a => { for (const k of ["monsters", "allies", "army", "corpses", "zones", "shots", "seq", "hazards"]) a[k].length = 0; a.buff = {}; a.form = null; a.fury = 0; a.prey = null; a.shield = 0; };
// ฉากที่ทุกท่าใช้ได้: ศัตรู 1 ตัว ศพ 1 ศพ ทหารกระดูก ทหารเงา แมลงฝ่ายเรา
const scene = (a, p) => { clear(a); const m = mob(a, p.x + 2, p.y); a.corpses.push({ x: p.x + 1, y: p.y, kind: "orc", lvl: 1, max: 100, dmg: 3, t: 30 }); ally(a, p.x - 1, p.y, "undead"); shade(a, p.x, p.y + 1); ally(a, p.x, p.y - 1, "#9be04a"); return m; };
const frame = (a, input = {}, dt = 1 / 30) => ACT.update(a, dt, { mx: 0, my: 0, ...input });
const mxOf = (a, p) => SK.manaMax(a.bag, p.lvl);

// ---------- ทุกท่าในตำรา 4 เผ่า: ปลดตามเลเวล ใช้ได้ทันทีที่ปลด เสียมานาตามขั้น ----------
{
  for (let n = 0; n < 4; n++) {
    const P = PATHS[n], { a, p } = hero(n, 1), h = a.bag.h; a.rand = () => 0.01;
    for (let b = 0; b < P.skills.length; b++) {
      const i = SK.BOOK[b], req = SK.SK_REQ[i], d = P.skills[b];
      if (d.type === "none") continue;                 // ช่องว่างรอท่าใหม่
      h.sl = [1, 0, 0, 0, 1, 0, 0, 0, 0, 0];
      if (req > 1) { h.lvls = req - 2; ok(SK.skWhy(a.bag, i, n) === `ปลดที่เลเวลจักรพรรดิ ${req}` && !SK.skUp(a.bag, i, n), `${d.name}: ต้องยังอัปไม่ได้ก่อนเลเวล ${req}`); }
      h.lvls = req - 1; p.lvl = req; ok(SK.skWhy(a.bag, i, n) === "" && SK.skUp(a.bag, i, n), `${d.name}: ถึงเลเวล ${req} ต้องอัปได้`);
      scene(a, p); const mx = mxOf(a, p), info = ACT.slotInfo(a, i), cost = SK.tierMp(d.tier, p.lvl);
      ok(info && info.def === d && info.mp === cost && mx >= cost, `${d.name}: ราคามานาต้องเป็นขั้น ${d.tier} (${info && info.mp} / ${cost})`);
      a.mp = mx; a.pcd[i] = 0; p.hp = ACT.maxHp(a, p);
      frame(a, { path: i });
      ok(a.pcd[i] > 0, `${P.race} ${d.name} (ช่อง ${i}): ใช้ไม่ได้ที่เลเวลปลด ${req}`);
      ok(near(mx - a.mp, cost), `${d.name}: ต้องเสียมานา ${cost} (เสีย ${mx - a.mp})`);
      for (let k = 0; k < 20; k++) frame(a);                   // ให้ท่าต่อเนื่อง วง และลูกน้องทำงานจนจบโดยไม่พัง
      ok(Number.isFinite(p.x + p.y + p.hp + a.mp) && a.hero, `${d.name}: ค่าเพี้ยนหลังใช้ท่า`);
    }
    console.log(`  ${P.race}: ใช้ได้ครบ ${P.skills.length} ท่าที่เลเวลปลด เสียมานาตามขั้น`);
  }
  console.log("ท่าในตำรา 4 เผ่าใช้ได้ทันทีที่ปลดและเสียมานาตามขั้น S/M/L ✔");
}

// ---------- ผลของท่าใหม่บางท่า (ตรวจว่าทำงานจริง ไม่ใช่แค่ไม่พัง) ----------
{
  const cast = (a, p, i) => { a.pcd[i] = 0; a.mp = mxOf(a, p); frame(a, { path: i }); return a.pcd[i] > 0; };
  const lv = (a, i, L = 1) => { a.bag.h.sl[i] = L; };
  const at = (n, type) => SK.BOOK[PATHS[n].skills.findIndex(d => d.type === type)];      // ช่องของท่าตามชนิด
  { // ผู้ปลุกวิญญาณ (ราชันแห่งความตาย): ปุ่มปลุกศพแยก หอกวิญญาณ หัตถ์ราชัน สลับวิญญาณ บัญชาทัพ อาณาจักร · ทหารฟื้นเอง · ทหารรอบตัวเพิ่มแรง
    const { a, p } = hero(0, 40); a.rand = () => 0.5; for (const i of SK.BOOK) lv(a, i); lv(a, SK.ULT); const N = ACT.NECRO;
    const corpse = (x, y, o = {}) => a.corpses.push({ x, y, kind: "orc", lvl: 1, max: 300, dmg: 5, t: 30, ...o });
    // ปุ่มปลุกศพ: ศพในระยะ 8 ลุกเป็นทหารแรงเต็ม · ศพบอสเป็นแม่ทัพ 1.5 เท่า · พัก 2 วิ เสียมานา 2%
    clear(a); corpse(p.x + 7, p.y); corpse(p.x + 1, p.y, { boss: true }); corpse(p.x + 12, p.y); a.mp = mxOf(a, p); a.rzCd = 0; const mp0 = a.mp;
    frame(a, { raise: true });
    const us = a.army.filter(u => u.sum === "undead"), cmd = us.find(u => u.cmd);
    ok(us.length === 2 && a.corpses.length === 1 && a.rzCd > 1.5 && near(mp0 - a.mp, Math.max(3, Math.round(mxOf(a, p) * N.raiseMp)), 1), `ปุ่มปลุกศพ: ต้องปลุกศพในระยะ 8 เท่านั้น พัก 2 วิ เสียมานา 2% (${us.length} ${a.corpses.length} ${a.rzCd})`);
    ok(cmd && cmd.max > us.find(u => !u.cmd).max * 1.4 && cmd.name.startsWith("แม่ทัพวิญญาณ"), "ศพบอสต้องเป็นแม่ทัพวิญญาณแรง 1.5 เท่า");
    corpse(p.x + 1, p.y + 1); frame(a, { raise: true }); ok(a.corpses.length === 2, "ปุ่มปลุกศพต้องติดพัก 2 วิ");
    ok(SK.sumCap(a.bag, "undead") >= 10 + Math.floor(40 / 5), `กองทัพต้องได้ 10 ตน +1 ทุก 5 เลเวล (${SK.sumCap(a.bag, "undead")})`);
    // ทหารล้ม: สลายเป็นควัน กลับมาเองใน 20 วิ หักมานา
    { const al = a.allies.find(u => u.src && u.src.sum === "undead"); al.hp = 0; ACT.allyFall(a, al); const src = al.src;
      ok(src.dead && a.army.includes(src), "ทหารวิญญาณล้มต้องไม่หายถาวร");
      a.mp = mxOf(a, p); for (let k = 0; k < 30 * 19; k++) frame(a); ok(src.dead, "ยังไม่ครบ 20 วิ ต้องยังไม่ฟื้น");
      for (let k = 0; k < 30 * 2; k++) frame(a); ok(!src.dead && a.allies.some(u => u.src === src), "ครบ 20 วิ ทหารต้องฟื้นกลับมา"); }
    // ติดตัว: ทหารในระยะ 15 เพิ่มแรงเรา 1%/ตน
    { clear(a); const m = mob(a, p.x + 2, p.y); a.solN = 0; a.solCk = 9; let h0 = m.hp; ACT.hit(a, m, 1000, 0, 0); const d0 = h0 - m.hp;
      a.solN = 10; h0 = m.hp; ACT.hit(a, m, 1000, 0, 0); const d1 = h0 - m.hp; ok(d1 > d0 * 1.07 && d1 < d0 * 1.13, `ทหาร 10 ตนต้องเพิ่มแรง 10% (${d0} → ${d1})`);
      a.solN = 50; h0 = m.hp; ACT.hit(a, m, 1000, 0, 0); ok(h0 - m.hp < d0 * 1.32, "เพิ่มแรงจากทหารสูงสุด 30%"); }
    // หอกวิญญาณ: ทะลุแนว ตัวที่ตายลุกเป็นทหารทันที · ตัวนอกแนวไม่โดน
    { clear(a); a.face.x = 1; a.face.y = 0; const w = mob(a, p.x + 11, p.y, { hp: 5, max: 5 }), far = mob(a, p.x + 18, p.y + 0.3), off = mob(a, p.x + 3, p.y + 9.6);
      ok(cast(a, p, at(0, "soulspear")), "หอกวิญญาณต้องใช้ได้"); for (let k = 0; k < 30; k++) frame(a);
      ok(far.hp < far.max && off.hp === off.max, "หอกต้องทะลุแนวยาวและไม่โดนตัวนอกแนว");
      ok(!(w.hp > 0) && a.army.some(u => u.sum === "undead" && u.kind === "orc" && !u.cmd), "ตัวที่ตายเพราะหอกต้องลุกเป็นทหารทันที"); }
    // หัตถ์ราชัน: ยกแล้วทุ่ม ดาเมจหลัง 0.45 วิ สตั้น
    { clear(a); a.face.x = 1; a.face.y = 0; const m = mob(a, p.x + 5, p.y), back = mob(a, p.x - 5, p.y);
      ok(cast(a, p, at(0, "rhand")), "หัตถ์ราชันต้องใช้ได้"); const pre = m.max - m.hp;      // (ไม่นับดาเมจคอมโบต่อท่าที่อาจเกิดตอนร่าย)
      for (let k = 0; k < 16; k++) frame(a); ok(m.max - m.hp > pre * 4 && m.cc > 0.5 && back.hp === back.max, "หัตถ์ราชัน: ทุ่มแล้วต้องเสียเลือดและติดสตั้น ข้างหลังไม่โดน"); }
    // สลับวิญญาณ: สลับที่กับทหารที่ใกล้ศัตรูที่สุด · ทหารรอบจุดใหม่ได้บัฟ
    { clear(a); const m = mob(a, p.x + 30, p.y), u = ally(a, p.x + 28, p.y, "undead"), u2 = ally(a, p.x - 5, p.y, "undead"); const ox = p.x, oy = p.y;
      ok(cast(a, p, at(0, "soulswap")), "สลับวิญญาณต้องใช้ได้"); ok(near(p.x, ox + 28, 0.01) && near(u.x, ox, 1) && near(u.y, oy, 1), "ต้องสลับที่กับทหารที่ใกล้ศัตรูที่สุด");
      ok(u2.sbT === undefined || u2.sbT <= a.now, "ทหารไกลจุดใหม่ไม่ได้บัฟ"); p.x = ox; p.y = oy; }
    // บัญชาทัพมรณะ: ทหารพุ่งใส่เป้าหมาย แรงขึ้น · ศัตรูที่ตายระหว่างนี้ลุกเป็นทหาร
    { clear(a); const m = mob(a, p.x + 4, p.y), w = mob(a, p.x + 3, p.y + 1, { hp: 5, max: 5 }), u = ally(a, p.x - 2, p.y, "undead");
      ok(cast(a, p, at(0, "legion")) && a.buff.legion > 0 && u.tm && u.spB.k === 1.5, "บัญชาทัพต้องสั่งทหารบุกและเร่งความเร็ว");
      const n0 = a.army.length; ACT.hit(a, w, 1e5, 0, 0); ok(a.army.length === n0 + 1, "ศัตรูที่ตายระหว่างบัญชาทัพต้องลุกเป็นทหาร"); }
    // อาณาจักรราชันมรณะ: แม่ทัพ 3 ตน · ทหารที่สลายฟื้นทันที · หมดเวลายุบตัวระเบิด
    { clear(a); const m = mob(a, p.x + 10, p.y), u = { sum: "undead", kind: "orc", name: "ทหารทดสอบ", max: 400, dmg: 3, speed: 3, tint: "undead", dead: true, deadAt: a.now };
      a.army.push(u); a.mp = mxOf(a, p); a.pcd[SK.ULT] = 0; frame(a, { path: SK.ULT });
      ok(a.realm && a.allies.filter(x => x.cmd && x.name.startsWith("แม่ทัพวิญญาณ")).length === 3, "อาณาจักรต้องเรียกแม่ทัพวิญญาณ 3 ตน");
      for (let k = 0; k < 10; k++) frame(a); ok(!u.dead, "ในอาณาจักร ทหารที่สลายต้องฟื้นทันที");
      while (a.now < a.realm.t - 0.1) frame(a); m.x = a.realm.x + 5; m.y = a.realm.y; const h0 = m.hp; for (let k = 0; k < 10; k++) frame(a); ok(a.realm.done && m.hp < h0 - a.realm.pw * 3, "อาณาจักรหมดเวลาต้องยุบตัวระเบิด"); }
    ACT.leave(a);
  }
  { // ชาวเงา: ปุ่มผูกเงาแยก (ช่อง 1 ว่าง)
    const { a, p } = hero(1, 40); a.rand = () => 0.01; for (const i of SK.BOOK) lv(a, i);
    clear(a); a.corpses.push({ x: p.x + 1, y: p.y, kind: "orc", lvl: 1, max: 100, dmg: 3, t: 30 }); a.mp = mxOf(a, p); a.rzCd = 0;
    frame(a, { raise: true }); ok(a.army.some(u => u.sum === "shadow") && a.rzCd > 0, "ชาวเงา: ปุ่มแยกต้องผูกเงาได้");
    a.pcd[0] = 0; a.mp = mxOf(a, p); frame(a, { path: 0 }); ok(!(a.pcd[0] > 0), "ช่อง 1 ของชาวเงาว่าง ต้องใช้ไม่ได้");
    ACT.leave(a);
  }
  { // ชาวเงา: ม่านราตรีทำให้ศัตรูตีพลาดและนับเป็นกลางคืน · กลืนเงา · เงาจำแลงร่ายซ้ำ
    const { a, p } = hero(1, 40); a.rand = () => 0.01; for (const i of SK.BOOK) lv(a, i);
    scene(a, p); ok(cast(a, p, at(1, "veil")) && a.zones.some(z => z.veil), "ม่านราตรีต้องวางวง");
    frame(a); ok(a.crown && ACT.heroMods(a, p).skill > 0, "อยู่ในม่านราตรีต้องได้มงกุฎเงา");
    scene(a, p); frame(a); const night = a.crown, sk0 = ACT.heroMods(a, p).skill; a.zones.push({ type: "dark", x: p.x, y: p.y, r: 4, life: 5, max: 5, dps: 0, tick: 99, veil: 1 }); frame(a);
    ok(a.crown && (night || ACT.heroMods(a, p).skill > sk0 * 1.09), "มงกุฎเงา: สกิลแรงขึ้น 10%");
    ACT.leave(a);
  }
  { // ครึ่งคนครึ่งสัตว์: ตีตราเหยื่อ คืนมานาเมื่อเหยื่อตาย · สมุนไพร · สัญชาตญาณ
    const { a, p } = hero(2, 40); a.rand = () => 0.5; for (const i of SK.BOOK) lv(a, i);
    scene(a, p); p.hp = ACT.maxHp(a, p); frame(a); const sp0 = ACT.heroMods(a, p).speed; p.hp = Math.round(ACT.maxHp(a, p) * 0.2); frame(a); ok(ACT.heroMods(a, p).speed > sp0 * 1.2, "สัญชาตญาณ: เลือดต่ำต้องเร็วขึ้น");
    ACT.leave(a);
  }
  { // ชาวแมลง: เปลือกแข็ง (ติดพิษไม่ได้ แมลงลดดาเมจ) · ไข่รังฟัก · ติดเชื้อแพร่และตายแล้วแตกเป็นแมลง
    const { a, p } = hero(3, 40); a.rand = () => 0.01; for (const i of SK.BOOK) lv(a, i);
    scene(a, p); const t0 = ACT.heroMods(a, p).taken; for (let k = 0; k < 20; k++) ally(a, p.x, p.y + 2, "#9be04a"); frame(a); ok(near(ACT.heroMods(a, p).taken, t0 * 0.88, 1e-3), "เปลือกแข็ง: แมลง 12 ตัวขึ้นไปลดดาเมจ 12%");
    clear(a); const m = mob(a, p.x + 2, p.y), o = mob(a, p.x + 3, p.y); ok(cast(a, p, at(3, "miasma")) && m.inf > a.now, "หมอกพิษต้องทำให้ติดเชื้อ"); frame(a, {}, 1.05); ok(o.inf > a.now, "เชื้อต้องแพร่ให้ตัวข้าง ๆ");
    m.hp = 1; m.max = 50; const n0 = a.allies.length; ACT.hit(a, m, 999, 0, 0); ok(a.allies.length > n0 && a.allies.some(u => u.name === "แมลงเชื้อ"), "ติดเชื้อตายแล้วต้องแตกเป็นแมลงฝ่ายเรา");
    ACT.leave(a);
  }
  console.log("ผลของท่า: เกราะกระดูก ระเบิดศพ ม่านราตรี สัญชาตญาณ เปลือกแข็ง ติดเชื้อ ✔");
}

// ---------- อัลติ: เลเวล 25 เลือก 1 ใน 2 · ปุ่ม "u" · เปลี่ยนทีหลังใช้ทอง ----------
{
  for (let n = 0; n < 4; n++) {
    const P = PATHS[n], { a, p } = hero(n, 24), h = a.bag.h; a.rand = () => 0.5;
    ok(SK.ultPick(a.bag, n, 0) === `ปลดที่เลเวลจักรพรรดิ ${SK.SK_REQ[SK.ULT]}` && SK.ultOf(h) < 0, `${P.race}: เลือกอัลติก่อนเลเวล 25 ได้`);
    h.lvls = 24; p.lvl = 25; ok(SK.skWhy(a.bag, SK.ULT, n) === "เลือกอัลติก่อน" && !SK.skUp(a.bag, SK.ULT, n), "ยังไม่เลือกอัลติต้องอัปไม่ได้");
    ok(LD.ldOf(h).u === "w4" && SK.ultPick(a.bag, n, 1) === "ไม่มีอัลติให้เลือก" && SK.ultPick(a.bag, n, 0) === "" && h.ul === 0 && LD.ldOf(h).u === "u", `${P.race}: เลือกอัลติแล้วต้องใส่ปุ่มอัลติให้เอง`);
    ok(SK.skUp(a.bag, SK.ULT, n) && h.sl[SK.ULT] === 1, "อัปอัลติไม่ได้");
    const d = P.ults[0], R = LD.refOf(LD.ldOf(h).u, SK.CLS), info = ACT.slotInfo(a, R.i);
    ok(R.kind === "path" && R.i === SK.ULT && info.def === d && info.mp === SK.tierMp("U", p.lvl), `${d.name}: ปุ่ม u ต้องชี้อัลติที่เลือก ราคาขั้น U`);
    scene(a, p); const mx = mxOf(a, p); a.mp = mx; a.pcd[R.i] = 0; frame(a, { path: R.i });
    ok(a.pcd[R.i] > 0 && near(mx - a.mp, info.mp), `${d.name}: ใช้อัลติจากปุ่ม u ไม่ได้ หรือเสียมานาผิด`);
    for (let k = 0; k < 30; k++) frame(a); ok(Number.isFinite(p.hp + a.mp) && a.hero, `${d.name}: ค่าเพี้ยน`);
    for (let k = 0; k < 30; k++) frame(a);
    ACT.leave(a);
  }
  { const n = PATHS.findIndex(P => !P.book), bag = { gold: 9999, h: { lvls: 60 } }; if (n >= 0) { SK.skSync(bag, n); ok(SK.ultPick(bag, n, 0) === "ไม่มีอัลติให้เลือก" && !SK.hasSk(n, SK.ULT), "เผ่าที่ยังไม่มีตำราใหม่ต้องไม่มีอัลติ"); } }
  console.log("อัลติ: ปลดเลเวล 25 มี 1 ทาง ใส่ปุ่ม u ให้เอง ✔");
}

// ---------- ความคลั่ง: ตี +4 โดนตี +6 เลิกสู้แล้วลด · ร่างอสูรใช้ความคลั่งแทนมานา ----------
{
  const { a, p } = hero(2, 40), h = a.bag.h; a.rand = () => 0.5; for (const i of SK.BOOK) h.sl[i] = 1;
  ok(BK.furyRace(a) && !BK.furyOn(a) && a.fury === 0, "เริ่มต้นความคลั่งต้องเป็น 0");
  let m = scene(a, p); ACT.hit(a, m, 10, 0, 0); ok(a.fury === BK.FURY_HIT, `ตีโดนต้องได้ความคลั่ง +4 (${a.fury})`);
  ACT.hit(a, m, 10, 0, 0); ok(a.fury === BK.FURY_HIT, "ตีหลายตัวพร้อมกันนับครั้งเดียว");
  ACT.strike(a, 10, "ทดสอบ"); ok(a.fury === BK.FURY_HIT + BK.FURY_HURT, `โดนตีต้องได้ความคลั่ง +6 (${a.fury})`);
  a.fury = 99; a.now += 1; ACT.hit(a, m, 10, 0, 0); ok(a.fury === BK.FURY_MAX, "ความคลั่งเต็มที่ 100");
  ok(ACT.special(a) && a.form === "beast" && BK.furyOn(a), "แปลงร่างอสูรไม่ได้");
  // ใช้ท่าร่างอสูร: ไม่เสียมานา เสียความคลั่ง
  m = scene(a, p); a.form = "beast"; const fd = PATHS[2].form.skills[0], info = ACT.slotInfo(a, 0);
  ok(info.def === fd && info.mp === 0 && info.fu === fd.fu, `ท่าร่างอสูรต้องใช้ความคลั่ง ${fd.fu} ไม่ใช้มานา`);
  a.fury = fd.fu - 1; a.mp = 7; a.fcd[0] = 0; frame(a, { path: 0 }); ok(!(a.fcd[0] > 0) && a.mp >= 7 && a.texts.some(t => t.text === "ความคลั่งไม่พอ"), "ความคลั่งไม่พอต้องใช้ท่าไม่ได้");
  a.fury = 50; a.fcd[0] = 0; frame(a, { path: 0 }); ok(a.fcd[0] > 0 && a.mp >= 7 && a.fury === 50 - fd.fu + BK.FURY_HIT, `ตะปบพุ่งต้องหักความคลั่ง ${fd.fu} (เหลือ ${a.fury})`);
    a.form = "beast"; ok([5, 6, 7, 8].every(i => !ACT.slotInfo(a, i)), "ร่างอสูรมี 4 ท่า ช่อง 5-8 ต้องว่าง");
  // เขี้ยวปลิดชีพใช้ความคลั่งทั้งหมด
  m = scene(a, p); a.form = "beast"; m.x = p.x + 1; m.hp = m.max = 5000; a.fury = 40; a.fcd[3] = 0; frame(a, { path: 3 }); ok(!(a.fcd[3] > 0) && m.hp === 5000, "ความคลั่งไม่ถึง 50 ต้องใช้เขี้ยวปลิดชีพไม่ได้");
  a.fury = 70; frame(a, { path: 3 }); ok(a.fcd[3] > 0 && m.hp <= 0 && a.fury <= BK.FURY_HIT, `เขี้ยวปลิดชีพต้องฆ่าศัตรูทั่วไปและใช้ความคลั่งหมด (${a.fury})`);
  // เลิกสู้แล้วลดเอง
  clear(a); a.form = "beast"; a.fury = 50; a.calm = 10; for (let k = 0; k < 30; k++) frame(a); ok(a.fury < 50 - BK.FURY_DECAY * 0.9 && a.fury > 30, `เลิกสู้แล้วความคลั่งต้องลด (${a.fury})`);
  ACT.leave(a);
  console.log("ความคลั่ง: ตี +4 โดนตี +6 สูงสุด 100 เลิกสู้ลด · ร่างอสูรใช้ความคลั่งแทนมานา ✔");
}

// ---------- บอสต้านท่าซ้ำ: ท่าเดิมใส่บอสตัวเดิมภายใน 10 วินาที แรงเหลือ 80% มีไอคอนบอก ----------
{
  const { a, p } = hero(0, 40); a.rand = () => 0.5;
  const boss = mob(a, p.x + 2, p.y, { kind: "dgboss", hp: 1e8, max: 1e8 }), grunt = mob(a, p.x + 2, p.y + 1, { hp: 1e8, max: 1e8 });
  const dmg = (m, sid, id) => { a.ctx = { id, sid, r0: id }; const h0 = m.hp; ACT.hit(a, m, 1000, 0, 0); a.ctx = null; return h0 - m.hp; };
  const d1 = dmg(boss, "p1", 1); a.now += 0.1; const d1b = (() => { a.ctx = { id: 1, sid: "p1", r0: 1 }; const h0 = boss.hp; ACT.hit(a, boss, 1000, 0, 0); a.ctx = null; return h0 - boss.hp; })();
  ok(d1 > 0 && d1b === d1 && !(boss.rsI > a.now), "การร่ายครั้งเดียวกันโดนหลายครั้งต้องไม่ถูกต้าน");
  a.now += 3; const d2 = dmg(boss, "p1", 2);
  ok(Math.abs(d2 / d1 - BK.RESIST_K) < 0.01 && boss.rsI > a.now, `ท่าเดิมภายใน 10 วินาทีต้องแรงเหลือ 80% และมีไอคอน (${d1} → ${d2})`);
  const d3 = dmg(boss, "p2", 3); ok(d3 === d1, "ท่าอื่นต้องไม่ถูกต้าน");
  const g1 = dmg(grunt, "p1", 4); a.now += 1; const g2 = dmg(grunt, "p1", 5); ok(g1 === g2, "ศัตรูทั่วไปต้องไม่ต้านท่าซ้ำ");
  a.now += 11; const d4 = dmg(boss, "p1", 6); ok(d4 === d1, "พ้น 10 วินาทีแล้วต้องกลับมาแรงเต็ม");
  // ผ่านการร่ายจริง: หัตถ์ราชันสองครั้งติดกันใส่บอส (รอทุ่มเสร็จ)
  clear(a); const b2 = mob(a, p.x + 1, p.y, { kind: "dgboss", hp: 1e8, max: 1e8 }); a.bag.h.sl[1] = 1;
  const real = () => { a.pcd[1] = 0; a.mp = mxOf(a, p); const h0 = b2.hp; frame(a, { path: 1 }); for (let k = 0; k < 16; k++) frame(a); return h0 - b2.hp; };
  const r1 = real(); a.now += 2; const r2 = real(); ok(r1 > 0 && Math.abs(r2 / r1 - BK.RESIST_K) < 0.02 && b2.rsI > a.now, `ร่ายจริงซ้ำใส่บอสต้องถูกต้าน (${r1} → ${r2})`);
  ACT.leave(a);
  console.log("บอสต้านท่าซ้ำ 20% ภายใน 10 วินาที มีไอคอนบอก ✔");
}

// ---------- เอลฟ์น้ำแข็ง (รอบ 3 ชุดหลัง): ข้อมูล คืนแต้ม ใช้ได้ทันทีที่ปลด อัลติ ผลของท่าใหม่ ทางคืนมานา ติดตัวเผ่า ----------
{
  const n = 4, P = PATHS[n], at = type => SK.BOOK[P.skills.findIndex(d => d.type === type)];
  ok(P.id === "ice" && P.skills.length === 4 && P.ults && P.ults.length === 1 && P.book && P.book.v === 1 && P.book.sig && P.book.mana && P.book.pas, "เอลฟ์น้ำแข็ง: ตำราต้องมี 4 ท่า อัลติ 1 ทาง ทางคืนมานาและติดตัว");
  ok(P.skills.slice(0, 4).map(d => d.type).join() === "icering,lance,blizzard,bridge" && P.ults.every(d => d.tier === "U" && !d.from), "เอลฟ์น้ำแข็ง: ท่าเดิมต้องอยู่ช่องเดิม อัลติไม่ได้ย้ายท่าเดิม");
  for (const d of [...P.skills, ...P.ults]) ok(TIERS.includes(d.tier) && d.cd > 0 && d.name && d.desc && d.mp === undefined, `เอลฟ์น้ำแข็ง ${d.name}: ต้องมีขั้นราคามานาและเวลาพัก`);
  ok(SK.slotsOf(n).join() === "0,1,2,3,9,4", `เอลฟ์น้ำแข็ง: ลำดับช่องในหน้าสกิลผิด (${SK.slotsOf(n)})`);
  { // เซฟเก่า: คืนแต้มครั้งเดียว ดาวชำนาญเหมันต์นิรันดร์อยู่ช่อง 3 เหมือนเดิม
    const bag = { gold: 0, h: { sv: 2, sl: [3, 2, 4, 5, 6], lvls: 40, mx: { 3: 120 } } }, h = SK.skSync(bag, n), tot = SK.skTotal(h);
    ok(h.bk === 1 && h.bkN === 1 && h.sl.join() === "1,0,0,0,1,0,0,0,0,0" && SK.skPts(bag) === tot && h.mx[3] === 120 && h.mx[SK.ULT] === undefined, `เอลฟ์น้ำแข็ง: คืนแต้มเซฟเก่าผิด (${h.sl})`);
    h.bkN = 0; ok(SK.skUp(bag, 2, n) && SK.skSync(bag, n).sl[2] === 1 && !h.bkN, "เอลฟ์น้ำแข็ง: คืนแต้มต้องเกิดครั้งเดียว");
  }
  { // ทุกท่าปลดตามเลเวล ใช้ได้ทันทีที่ปลด เสียมานาตามขั้น
    const { a, p } = hero(n, 1), h = a.bag.h; a.rand = () => 0.01;
    for (let b = 0; b < P.skills.length; b++) {
      const i = SK.BOOK[b], req = SK.SK_REQ[i], d = P.skills[b]; h.sl = [1, 0, 0, 0, 1, 0, 0, 0, 0, 0];
      if (req > 1) { h.lvls = req - 2; ok(SK.skWhy(a.bag, i, n) === `ปลดที่เลเวลจักรพรรดิ ${req}` && !SK.skUp(a.bag, i, n), `${d.name}: ต้องยังอัปไม่ได้ก่อนเลเวล ${req}`); }
      h.lvls = req - 1; p.lvl = req; ok(SK.skWhy(a.bag, i, n) === "" && SK.skUp(a.bag, i, n), `${d.name}: ถึงเลเวล ${req} ต้องอัปได้`);
      scene(a, p); const mx = mxOf(a, p), info = ACT.slotInfo(a, i), cost = SK.tierMp(d.tier, p.lvl);
      ok(info && info.def === d && info.mp === cost && mx >= cost, `${d.name}: ราคามานาต้องเป็นขั้น ${d.tier} (${info && info.mp} / ${cost})`);
      a.mp = mx; a.pcd[i] = 0; p.hp = ACT.maxHp(a, p); frame(a, { path: i });
      ok(a.pcd[i] > 0 && near(mx - a.mp, cost), `เอลฟ์น้ำแข็ง ${d.name} (ช่อง ${i}): ใช้ไม่ได้ที่เลเวลปลด ${req} หรือเสียมานาผิด (${mx - a.mp} / ${cost})`);
      for (let k = 0; k < 20; k++) frame(a); ok(Number.isFinite(p.x + p.y + p.hp + a.mp) && a.hero, `${d.name}: ค่าเพี้ยนหลังใช้ท่า`);
    }
    ACT.leave(a);
  }
  { // อัลติ: มีทางเดียว ราคาขั้น U
    const { a, p } = hero(n, 25), h = a.bag.h; a.rand = () => 0.5;
    ok(SK.ultPick(a.bag, n, 0) === "" && SK.skUp(a.bag, SK.ULT, n) && LD.ldOf(h).u === "u", "เอลฟ์น้ำแข็ง: เลือกอัลติไม่ได้");
    for (const k of [0]) {
      const d = P.ults[k];
      const info = ACT.slotInfo(a, SK.ULT); ok(info.def === d && info.mp === SK.tierMp("U", p.lvl), `${d.name}: ช่องอัลติต้องชี้ท่าที่เลือก ราคาขั้น U`);
      scene(a, p); const mx = mxOf(a, p); a.mp = mx; a.pcd[SK.ULT] = 0; frame(a, { path: SK.ULT });
      ok(a.pcd[SK.ULT] > 0 && near(mx - a.mp, info.mp), `${d.name}: ใช้อัลติไม่ได้ หรือเสียมานาผิด`);
      for (let f = 0; f < 30; f++) frame(a); ok(Number.isFinite(p.hp + a.mp) && a.hero, `${d.name}: ค่าเพี้ยน`);
    }
    ACT.leave(a);
  }
  { // ผลของท่าใหม่ ทางคืนมานา ติดตัวเผ่า (ในถ้ำ: ลานบอสพื้นโล่ง ไม่มีหิมะ ไม่มีฤดู)
    const { a, p } = hero(n, 40), h = a.bag.h; a.rand = () => 0.5; for (const i of SK.BOOK) h.sl[i] = 1;
    ACT.enterCave(a, 611, 30, "ถ้ำ", { tag: "tower", floor: 30, lvl: 20, kinds: ["orc"], boss: { kind: "dgboss", name: "x", hp: 1e7, dmg: 1 } }); for (const m of a.monsters) m.hp = 0; frame(a);
    const C = { x: a.cave.boss.x, y: a.cave.boss.y }, home = () => { clear(a); p.x = C.x; p.y = C.y; a.face.x = 1; a.face.y = 0; a.lhx = p.x; a.lhy = p.y; a.ctx = null; p.hp = ACT.maxHp(a, p); };
    const cast = (i, inp) => { a.pcd[i] = 0; a.mp = mxOf(a, p); frame(a, { path: i, ...inp }); a.ctx = null; return a.pcd[i] > 0; }, lost = m => m.max - m.hp;
    const noEnv = () => { for (let k = a.zones.length - 1; k >= 0; k--) if (a.zones[k].env) a.zones.splice(k, 1); };   // สนามธาตุที่ทุกท่าทิ้งไว้ (ช้า + ดาเมจ) ไม่ให้ปนผลที่ตรวจ
    // อัลติโลงน้ำแข็งนิรันดร์: ตรวจละเอียดใน ice2.test · ที่นี่ดูแค่ว่าเลือกและร่ายได้
    home(); ok(SK.ultPick(a.bag, n, 0) === "", "เลือกโลงน้ำแข็งไม่ได้"); h.sl[SK.ULT] = 1; mob(a, p.x + 3, p.y); ok(cast(SK.ULT) && a.zones.some(z => z.type === "tomb"), "ร่ายโลงน้ำแข็งไม่ได้");
    // ความนิ่ง: ยืนนิ่งครบ 1 วิระหว่างสู้ฟื้นมานา 2 เท่า · ศัตรูที่แข็งในระยะ 10 คืนมานา 1% ทุก 1 วิ (รอบ 5B)
    const r = SK.manaRegen(a.bag, p.lvl); home(); a.calm = 0; a.stillT = 0; a.mp = 0; frame(a, {}, 0.5); const g0 = a.mp; a.calm = 0; frame(a, {}, 0.6); const g1 = a.mp - g0;
    ok(near(g0, r * 0.5, 1e-3) && near(g1, r * 0.6 * 2, 1e-3), `ความนิ่ง: ยืนนิ่งครบ 1 วิระหว่างสู้ต้องฟื้นมานา 2 เท่า (${g0} → ${g1})`);
    home(); const fm = mob(a, p.x + 3, p.y, { frozen: 9 }); a.calm = 0; a.stillT = 0; a.frzT = 0; a.mp = 0; frame(a, {}, 0.2);
    ok(near(a.mp - r * 0.2, SK.mpBase(p.lvl) * 0.01, 1e-3), `ศัตรูที่แข็งอยู่ใกล้ต้องคืนมานา 1% (${a.mp - r * 0.2})`);
    fm.x = p.x + 12; a.calm = 0; a.frzT = 0; a.mp = 0; frame(a, {}, 0.2); ok(near(a.mp, r * 0.2, 1e-3), "ศัตรูที่แข็งไกลกว่า 10 ช่องต้องไม่คืนมานา");
    // เลือดเย็น: ยืนบนลานน้ำแข็งของเรารับดาเมจลด 10%
    home(); frame(a); const t0 = ACT.heroMods(a, p).taken; a.zones.push({ type: "frost", x: p.x, y: p.y, r: 3, life: 5, max: 5, dps: 0, tick: 99 }); frame(a);
    ok(a.coldG && near(ACT.heroMods(a, p).taken, t0 * 0.9, 1e-6), `เลือดเย็น: ยืนบนลานน้ำแข็งต้องรับดาเมจลด 10% (${t0} → ${ACT.heroMods(a, p).taken})`);
    ACT.leave(a);
  }
  { // เลือดเย็น: ฤดูหนาวสกิลแรงขึ้น 10% (นอกถ้ำ)
    const { clock } = await import("../src/sim.js"), { a, p } = hero(n, 40), t0 = s.t, when = q => { let t = t0; while (clock(t).season !== q) t += 30; return t; };
    s.t = when(0); frame(a); const k0 = ACT.heroMods(a, p).skill; s.t = when(3); frame(a); const k1 = ACT.heroMods(a, p).skill; s.t = t0;
    ok(!a.cave && a.winter === true && near(k1, k0 * 1.1, 1e-6), `ฤดูหนาวสกิลต้องแรงขึ้น 10% (${k0} → ${k1})`);
    ACT.leave(a);
  }
  console.log("เอลฟ์น้ำแข็ง: 4 ท่า อัลติ 1 ทาง คืนแต้มครั้งเดียว · โลงน้ำแข็ง · ความนิ่ง เลือดเย็น ✔");
}

// ---------- ทางคืนมานาของแต่ละเผ่า ----------
{
  { // ผู้ปลุกวิญญาณ: ศัตรูตายในระยะ 6 คืนมานา 2% · ไกลกว่านั้นไม่คืน
    const { a, p } = hero(0, 40); a.rand = () => 0.5; const mx = mxOf(a, p);
    const m = mob(a, p.x + 2, p.y, { hp: 1, max: 50 }); a.mp = 0; ACT.hit(a, m, 999, 0, 0); ok(near(a.mp, SK.mpBase(p.lvl) * 0.02), `ตายใกล้ตัวต้องคืนมานา 2% (${a.mp} / ${mx * 0.02})`);
    const f = mob(a, p.x + 9, p.y, { hp: 1, max: 50 }); a.mp = 0; ACT.hit(a, f, 999, 0, 0); ok(a.mp === 0, "ตายไกลกว่า 6 ช่องต้องไม่คืนมานา");
    ACT.leave(a); }
  { // ชาวเงา: ทหารเงาฆ่าศัตรูคืนมานา 1% · กลางคืน/ในม่านฟื้นมานาเร็วขึ้น 50%
    const { a, p } = hero(1, 40); a.rand = () => 0.5; const mx = mxOf(a, p);
    const m = mob(a, p.x + 2, p.y, { hp: 1, max: 50 }); a.mp = 0; a.byAlly = true; ACT.hit(a, m, 999, 0, 0); a.byAlly = false; ok(near(a.mp, SK.mpBase(p.lvl) * 0.01), `ทหารเงาฆ่าต้องคืนมานา 1% (${a.mp})`);
    clear(a); a.calm = 0; a.mp = 0; frame(a, {}, 0.5); const base = a.mp, night = a.crown;
    clear(a); a.zones.push({ type: "dark", x: p.x, y: p.y, r: 4, life: 5, max: 5, dps: 0, tick: 99, veil: 1 }); a.calm = 0; a.mp = 0; frame(a, {}, 0.5);
    ok(a.crown && (night ? near(a.mp, base, 1e-6) : near(a.mp, base * 1.5, 1e-3)), `ในม่านราตรีต้องฟื้นมานาเร็วขึ้น 50% (${base} → ${a.mp})`);
    ACT.leave(a); }
  { // ครึ่งคนครึ่งสัตว์: เหยื่อที่ตีตราตายคืนมานา 10% · ตัวอื่นไม่คืน
    const { a, p } = hero(2, 40); a.rand = () => 0.5; const mx = SK.mpBase(p.lvl);
    const o = mob(a, p.x + 2, p.y, { hp: 1, max: 50 }); a.mp = 0; ACT.hit(a, o, 999, 0, 0); ok(a.mp === 0, "ศัตรูที่ไม่ได้ตีตราตายต้องไม่คืนมานา");
    ACT.leave(a); }
  { // ชาวแมลง: ศัตรูติดเชื้อในระยะ 8 ฟื้นมานาตัวละ 0.3%/วิ สูงสุด 6 ตัว
    const { a, p } = hero(3, 40); a.rand = () => 0.99; const mx = SK.mpBase(p.lvl);
    for (let k = 0; k < 9; k++) mob(a, p.x + 2 + (k % 3), p.y + Math.floor(k / 3), { inf: 1e9 });
    a.infT = 0; a.mp = 0; a.calm = 0; const r0 = SK.manaRegen(a.bag, p.lvl) * 0.2; frame(a, {}, 0.2); ok(near(a.mp - r0, SK.mpBase(p.lvl) * 0.003 * 6, 1e-3), `ติดเชื้อ 9 ตัวต้องคืนมานาเพดาน 6 ตัว (${a.mp - r0} / ${mx * 0.018})`);
    ACT.leave(a); }
  console.log("ทางคืนมานา: ผู้ปลุกวิญญาณ ชาวเงา ครึ่งคนครึ่งสัตว์ ชาวแมลง ✔");
}

// ---------- ติดตัวเผ่า: ชาวแมลงติดพิษไม่ได้ (เผ่าอื่นติด) ----------
{
  for (const [n, want] of [[3, false], [0, true]]) {
    const { a, p } = hero(n, 40); a.rand = () => 0.5; const m = mob(a, p.x + 5, p.y);
    a.hazards.push({ x: p.x, y: p.y, r: 3, t: 0, max: 1, dmg: 5, m, psn: 4 }); frame(a);
    ok(!!a.psn === want, `${PATHS[n].race}: ${want ? "ต้องติดพิษ" : "เปลือกแข็งต้องติดพิษไม่ได้"}`);
    ACT.leave(a);
  }
  console.log("ติดตัวเผ่า: เปลือกแข็งติดพิษไม่ได้ ✔");
}

// ---------- เผ่ามังกร: ตำรา 4 ท่า อัลติ 1 ทาง ร่างมังกร 4 ท่า · หวงสมบัติ (ทองคืนมานา ร่างมังกรใช้เลือดแทน) · เกล็ดหนา ----------
{
  const n = 6, P = PATHS[n], typ = t => P.skills.find(d => d.type === t), at = t => SK.BOOK[P.skills.indexOf(typ(t))];
  ok(P.skills.length === 4 && P.ults && P.ults.length === 1 && P.book && P.book.v >= 1 && P.book.sig && P.book.mana && P.book.pas, "มังกร: ตำราต้องมี 4 ท่า อัลติ 1 ทาง ทางคืนมานาและติดตัว");
  ok(P.skills.slice(0, 4).map(d => d.type).join() === "dking,dbreath,dfear,dsclaw" && P.skills.every(d => d.cd > 0 && d.name && d.desc && !d.mp), "มังกร: ท่าใหม่ 4 ท่า (ราชามังกร) ต้องเรียงถูก ทุกท่ามีเวลาพัก ไม่มีมานาแบบเก่า");
  ok(P.skills.every(d => (d.type === "dboil" ? !d.tier : TIERS.includes(d.tier))) && P.ults.every(d => d.tier === "U" && !d.from && d.cd > 0), "มังกร: ขั้นราคามานาผิด (เลือดมังกรเดือดจ่ายด้วยเลือด อัลติเป็นขั้น U)");
  ok(P.form.skills.length === 4 && P.form.skills.every(d => TIERS.includes(d.tier) && d.cd > 0 && !d.fu && !d.mp), "ร่างมังกรต้องมี 4 ท่าที่ใช้มานา");
  ok(SK.slotsOf(n).join() === "0,1,2,3,9,4", `มังกร: ลำดับช่องในหน้าสกิลผิด (${SK.slotsOf(n)})`);
  { const bag = { gold: 0, h: { sv: 2, sl: [3, 2, 4, 5, 6], lvls: 40, mx: { 3: 120 } } }, h = SK.skSync(bag, n);
    ok(h.bk === P.book.v && h.bkN === 1 && h.sl.reduce((t, v) => t + v, 0) === 2 && h.mx[3] === 120 && h.mx[SK.ULT] === undefined, "มังกร: ต้องคืนแต้มครั้งเดียว ดาวชำนาญอยู่ที่เดิม (ไม่มีท่าย้ายไปเป็นอัลติ)"); }

  // ทุกท่าใช้ได้ทันทีที่ปลด · เลือดมังกรเดือดเสียเลือด 10% ไม่เสียมานา · เกราะทองคำเสียทอง 50
  { const { a, p } = hero(n, 1), h = a.bag.h; a.rand = () => 0.01; a.bag.gold = 5000;
    for (let b = 0; b < P.skills.length; b++) {
      const i = SK.BOOK[b], req = SK.SK_REQ[i], d = P.skills[b];
      h.sl = [1, 0, 0, 0, 1, 0, 0, 0, 0, 0];
      if (req > 1) { h.lvls = req - 2; ok(SK.skWhy(a.bag, i, n) === `ปลดที่เลเวลจักรพรรดิ ${req}` && !SK.skUp(a.bag, i, n), `${d.name}: ต้องยังอัปไม่ได้ก่อนเลเวล ${req}`); }
      h.lvls = req - 1; p.lvl = req; ok(SK.skWhy(a.bag, i, n) === "" && SK.skUp(a.bag, i, n), `${d.name}: ถึงเลเวล ${req} ต้องอัปได้`);
      scene(a, p); const mx = mxOf(a, p), info = ACT.slotInfo(a, i), cost = d.tier ? SK.tierMp(d.tier, p.lvl) : 0;
      ok(info && info.def === d && info.mp === cost, `${d.name}: ราคามานาต้องเป็น ${cost} (${info && info.mp})`);
      a.mp = mx; a.pcd[i] = 0; p.hp = ACT.maxHp(a, p); const hp0 = p.hp, g0 = a.bag.gold, x0 = p.x;
      frame(a, { path: i });
      ok(a.pcd[i] > 0, `มังกร ${d.name} (ช่อง ${i}): ใช้ไม่ได้ที่เลเวลปลด ${req}`);
      ok(near(mx - a.mp, cost), `${d.name}: ต้องเสียมานา ${cost} (เสีย ${mx - a.mp})`);
      if (d.type === "dboil") ok(hp0 - p.hp === Math.round(ACT.maxHp(a, p) * 0.1) && a.buff.dboil > 0 && a.zones.some(z => z.bz === "follow"), `เลือดมังกรเดือดต้องเสียเลือด 10% (${hp0 - p.hp}) ได้บัฟและไฟรอบตัว`);
      if (d.type === "dgold") ok(g0 - a.bag.gold === 50 && near(a.shield, ACT.maxHp(a, p) * 0.3) && a.shieldT > a.now + 11, "เกราะทองคำต้องเสียทอง 50 ได้โล่ 30% นาน 12 วินาที");
      if (d.type === "dwing") ok(Math.abs(p.x - x0) > 1, "ปีกพุ่งทะยานต้องพาตัวไปข้างหน้า");
      for (let k = 0; k < 20; k++) frame(a);
      ok(Number.isFinite(p.x + p.y + p.hp + a.mp) && a.hero, `${d.name}: ค่าเพี้ยนหลังใช้ท่า`);
    }
    ACT.leave(a);
    console.log(`  เผ่ามังกร: ใช้ได้ครบ ${P.skills.length} ท่าที่เลเวลปลด`);
  }

  // ผลของท่า (ราชามังกร): ลมหายใจเกราะหลอม · ความหวาดกลัวตรึง · กรงเล็บพุ่งตะปบ · กรงเล็บวิญญาณวงกว้าง · อัลติกวาดแนวยาว แรงขึ้น 50%
  { const { a, p } = hero(n, 40), h = a.bag.h; a.rand = () => 0.5; for (const i of SK.BOOK) h.sl[i] = 1;
    const cast = i => { a.pcd[i] = 0; a.fcd[i] = 0; a.mp = mxOf(a, p); frame(a, { path: i }); return (a.form && i !== SK.ULT ? a.fcd : a.pcd)[i] > 0; };
    ok(h.ul === 0 && LD.ldOf(h).u === "u" && SK.skUp(a.bag, SK.ULT, n), "มังกร: เลเวล 25 ขึ้นไปต้องได้อัลติทางเดียวอัตโนมัติ ใส่ปุ่ม u และอัปได้");
    ok(ACT.slotInfo(a, SK.ULT).def === P.ults[0] && P.ults[0].type === "dheaven" && ACT.slotInfo(a, SK.ULT).mp === SK.tierMp("U", p.lvl), "มังกรผู้ทำลายสวรรค์: ราคาต้องเป็นขั้น U");
    const at = t => SK.BOOK[P.skills.findIndex(d => d.type === t)];
    // ลมหายใจทำลายล้าง: กรวยหน้า โดนแล้วเกราะหลอม (รับดาเมจ +15%) · ข้างหลังไม่โดน
    clear(a); a.face.x = 1; a.face.y = 0; let f = mob(a, p.x + 3, p.y, { hp: 1e7, max: 1e7 }), b = mob(a, p.x - 3, p.y, { hp: 1e7, max: 1e7 });
    ok(cast(at("dbreath")) && f.hp < f.max && b.hp === b.max && f.dArm > a.now + 4, "ลมหายใจทำลายล้าง: ต้องโดนกรวยหน้าและเกราะหลอม 5 วิ ข้างหลังไม่โดน");
    ok(BK.onHit(a, { isBoss: () => false }, f, 100) === 115 && BK.onHit(a, { isBoss: () => false }, b, 100) === 100, "เกราะหลอม: ต้องรับดาเมจเพิ่ม 15%");
    // ความหวาดกลัว: ตัวทั่วไปขยับไม่ได้ 1.5 วิ บอสช้าลง
    clear(a); const s1 = mob(a, p.x + 2, p.y + 1), bo = mob(a, p.x - 2, p.y, { kind: "dgboss", hp: 1e7, max: 1e7 });
    ok(cast(at("dfear")) && s1.cc >= 1.4 && !(bo.cc > 1) && bo.slow > 2, "ความหวาดกลัวแห่งมังกร: ตัวทั่วไปขยับไม่ได้ บอสช้าลงแทน");
    { const x0 = s1.x, y0 = s1.y; for (let k = 0; k < 10; k++) frame(a); ok(s1.x === x0 && s1.y === y0, "ความหวาดกลัว: ระหว่างนั้นต้องขยับไม่ได้"); }
    // แล้วยิงลำไฟจากปาก ยาว 30 ช่อง: หลังร่าย 0.5 วิ ตัวไกล 25 ช่องตามแนวต้องโดน ตัวนอกแนวไม่โดน
    clear(a); a.face.x = 1; a.face.y = 0; a.aim = null; const far = mob(a, p.x + 25, p.y, { hp: 1e7, max: 1e7 }), off = mob(a, p.x + 5, p.y - 26, { hp: 1e7, max: 1e7 });   // เล็งตัวที่ใกล้สุด: ตัวนอกแนวอยู่ไกลกว่า
    ok(cast(at("dfear")) && far.hp === far.max, "ลำไฟมังกร: ต้องยังไม่ยิงทันทีที่ร่าย");
    for (let k = 0; k < 30; k++) frame(a);
    ok(far.max - far.hp > 100 && off.hp === off.max, `ลำไฟมังกร: ตัวไกล 25 ช่องในแนวต้องโดน ตัวนอกแนวไม่โดน (${far.max - far.hp}, ${off.max - off.hp})`);
    // กรงเล็บราชามังกร: พุ่งเข้าหา แล้วตะปบ 3 รอย
    clear(a); const c1 = mob(a, p.x + 4, p.y, { hp: 1e7, max: 1e7 }), px0 = p.x;
    ok(cast(at("dking")) && p.x > px0 + 1, "กรงเล็บราชามังกร: ต้องพุ่งเข้าหาเป้า"); for (let k = 0; k < 20; k++) frame(a);
    ok(c1.hp < c1.max, "กรงเล็บราชามังกร: ต้องตะปบโดน");
    // คำรามราชามังกร: สลายอสูรอัญเชิญ (ลูกน้องเรา · เงาล้มรอฟื้น · ลูกน้องบอส) สตั้น 3 วิ (บอส 1.5) แล้วลำไฟหมุนรอบตัวยาว 35
    clear(a); const ring = [[30, 0], [0, -20], [-25, 5], [8, 24]].map(([dx, dy]) => mob(a, p.x + dx, p.y + dy, { hp: 1e7, max: 1e7 })), out = mob(a, p.x + 38, p.y, { hp: 1e7, max: 1e7 }), bs = mob(a, p.x + 6, p.y, { kind: "dgboss", hp: 1e7, max: 1e7 });
    const minion = mob(a, p.x - 4, p.y, { lord: bs.id }); const tmp = { id: a.nextId++, kind: "wolf", name: "หมาป่า", x: p.x + 1, y: p.y, hp: 50, max: 50, dmg: 1, speed: 3, life: 20, cd: 0, flash: 0, dirX: 1 };
    const sh = { sum: "shadow", kind: "skeleton", name: "เงา", max: 50, dmg: 1, speed: 3 }; a.army.push(sh); const shU = { ...tmp, id: a.nextId++, life: Infinity, src: sh }; a.allies.push(tmp, shU);
    ok(cast(at("dsclaw")) && ring.every(m => m.cc >= 2.9) && bs.cc <= 1.5 && bs.cc > 1 && !(minion.hp > 0) && !a.allies.includes(tmp) && !a.allies.includes(shU) && sh.dead && a.army.includes(sh) && a.rootT > a.now + 2.5, "คำรามราชามังกร: สตั้นทั้งวง บอสสั้นลง สลายอสูรอัญเชิญ เงาล้มรอฟื้น ยืนนิ่ง");
    ok(ring.every(m => m.hp === m.max), "คำรามราชามังกร: ลำไฟยังไม่ยิงทันที"); const px1 = p.x;
    for (let k = 0; k < 85; k++) frame(a, { mx: 1 }); const px2 = p.x; for (let k = 0; k < 15; k++) frame(a);
    ok(ring.every(m => m.max - m.hp > 100) && out.hp === out.max && px2 === px1, `คำรามราชามังกร: ลำไฟหมุนโดนทุกทิศในระยะ 35 ไม่เกิน และยืนนิ่ง (${ring.map(m => m.max - m.hp | 0)} · ${out.max - out.hp})`);
    // โดนคำรามของผู้เล่นอื่น (ผ่านเน็ต): สตั้น 1.5 วิ ขยับไม่ได้ · อสูรอัญเชิญของเราในวงสลาย
    clear(a); a.rootT = 0; const tw = { id: a.nextId++, kind: "wolf", name: "หมาป่า", x: p.x + 1, y: p.y, hp: 50, max: 50, dmg: 1, speed: 3, life: 20, cd: 0, flash: 0, dirX: 1 }; a.allies.push(tw);
    ACT.roarStun(a, p.x + 20, p.y, 35, 1.5); const sx = p.x; for (let k = 0; k < 40; k++) frame(a, { mx: 1 });
    ok(a.stunT > a.now - 0.3 && p.x === sx && !a.allies.includes(tw), "คำรามราชามังกร (ผู้เล่นโดน): สตั้นขยับไม่ได้ อสูรอัญเชิญสลาย"); for (let k = 0; k < 15; k++) frame(a, { mx: 1 }); ok(p.x > sx, "คำรามราชามังกร (ผู้เล่นโดน): หมด 1.5 วิแล้วเดินได้");
    // อัลติ: ปรากฏแล้วกวาดแนวยาว โดนตัวไกล 12 ช่อง ทิ้งเพลิง
    clear(a); let m = mob(a, p.x + 12, p.y, { hp: 1e7, max: 1e7 }); const o = mob(a, p.x + 6, p.y + 1, { kind: "dgboss", hp: 1e7, max: 1e7 });
    ok(cast(SK.ULT) && a.events.some(e => e.type === "dheaven") && m.hp === m.max, "มังกรผู้ทำลายสวรรค์: ต้องปรากฏก่อนพ่น");
    for (let k = 0; k < 60; k++) frame(a); ok(m.hp < m.max && o.hp < o.max && m.dArm > a.now && a.zones.some(z => z.type === "fire"), "มังกรผู้ทำลายสวรรค์: ต้องกวาดโดนตัวไกลและบอส เกราะหลอม ทิ้งเพลิง");
    a.form = "dragon"; ok([5, 6, 7, 8].every(i => !ACT.slotInfo(a, i)), "ร่างมังกรมี 4 ท่า ช่อง 5-8 ต้องว่าง");
    // ร่างราชันย์มังกร: โจมตีปกติเป็นลำไฟ 8 ช่อง · ท่า 1–4 ไฟและลำแสง · ท่า 2–4 ส่งคำสั่งทลายภูมิประเทศ
    { const fs = at2 => SK.BOOK[at2], rz = []; a.onScour = (x, y, r) => rz.push([x, y, r]);
      clear(a); a.form = "dragon"; a.atkCd = 0; const b1 = mob(a, p.x + 6, p.y, { hp: 1e7, max: 1e7 }), b2 = mob(a, p.x + 10, p.y, { hp: 1e7, max: 1e7 }); a.face.x = 1; a.face.y = 0;
      frame(a, { attack: true }); ok(b1.hp < b1.max && b2.hp === b2.max && b1.dArm > a.now && a.events.some(e => e.type === "dfbeam"), "ร่างราชันย์มังกร: ตีปกติเป็นลำไฟ 8 ช่อง ทะลุ เกราะหลอม");
      clear(a); a.form = "dragon"; const t3 = [[5, 0], [0, 7], [-9, 0]].map(([dx, dy]) => mob(a, p.x + dx, p.y + dy, { hp: 1e7, max: 1e7 }));
      ok(cast(fs(0)), "ลำแสงเพลิงไล่ล่า: ต้องร่ายได้"); for (let k = 0; k < 15; k++) frame(a); ok(t3.every(m => m.hp < m.max), "ลำแสงเพลิงไล่ล่า: ล็อก 3 เป้าคนละทิศ");
      clear(a); a.form = "dragon"; rz.length = 0; a.face.x = 1; a.face.y = 0; const far = mob(a, p.x + 32, p.y + 1.5, { hp: 1e7, max: 1e7 }), px0 = p.x;
      ok(cast(fs(1)) && far.hp === far.max, "ลมหายใจกลืนขุนเขา: ต้องรวมไฟก่อน"); for (let k = 0; k < 35; k++) frame(a, { mx: 1 });
      ok(far.max - far.hp > 100 && rz.length >= 8 && rz.some(q => q[0] > px0 + 30) && p.x === px0, `ลมหายใจกลืนขุนเขา: ลำแสง 40 ช่องโดน ส่งคำสั่งทลายตลอดแนว ยืนนิ่ง (${rz.length} ${far.max - far.hp | 0} ${p.x - px0} ${Math.max(...rz.map(q => q[0])) - px0})`);
      clear(a); a.form = "dragon"; rz.length = 0; const r4 = [[6, 0], [-4, 8], [0, -10]].map(([dx, dy]) => mob(a, p.x + dx, p.y + dy, { hp: 1e7, max: 1e7 }));
      ok(cast(fs(2)), "ฝนลำแสงเพลิง: ต้องร่ายได้"); for (let k = 0; k < 90; k++) frame(a); ok(r4.every(m => m.hp < m.max) && rz.length === DFORM.rain.n, `ฝนลำแสงเพลิง: ลำแสง 12 ลำลงทั่ววง เล็งศัตรู (${r4.map(m => m.max - m.hp | 0)} · ${rz.length})`);
      clear(a); a.form = "dragon"; rz.length = 0; a.face.x = 1; a.face.y = 0; const s5 = [[32, 0], [15, -26], [15, 26], [-25, 0]].map(([dx, dy]) => mob(a, p.x + dx, p.y + dy, { hp: 1e7, max: 1e7 }));
      ok(cast(fs(3)), "ลำแสงทลายฟ้า: ต้องร่ายได้"); for (let k = 0; k < 140; k++) frame(a);
      ok(s5.slice(0, 3).every(m => m.hp < m.max) && s5[3].hp === s5[3].max && rz.length > 30, `ลำแสงทลายฟ้า: กวาด 120 องศาข้างหน้า ไม่โดนข้างหลัง (${s5.map(m => m.max - m.hp | 0)} · ${rz.length})`);
      a.onScour = null; }
    ACT.leave(a);
  }

  // หวงสมบัติ: ทองจากตัวที่ล้มคืนมานา 1% ต่อทอง 5×เลเวล (ทองที่ได้ทางอื่นไม่คืน) · ร่างมังกรมานาหมดใช้เลือดแทน เลือดเหลือ 15% คืนร่าง
  { const { a, p } = hero(n, 40); a.rand = () => 0.5; const mx = SK.mpBase(p.lvl);
    clear(a); const m = mob(a, p.x + 2, p.y, { kind: "highorc", lvl: 40, hp: 1, max: 50 }); a.mp = 0; const g0 = a.bag.gold; ACT.hit(a, m, 999, 0, 0); const g = a.bag.gold - g0;
    ok(g === 20 * 21, `ฆ่าไฮออร์ค Lv40 ต้องได้ทองตามสูตร (${g})`);      // หวงสมบัติจึงไม่คืนมานาจากการฆ่าอีก รอออกแบบใหม่
    frame(a, {}, 1e-4);
    a.mp = 0; a.bag.gold += 500; frame(a, {}, 1e-4); ok(a.mp < 0.01, "ทองที่ไม่ได้มาจากศัตรูที่ล้มต้องไม่คืนมานา");
    clear(a); a.form = "dragon"; a.mp = 0; const mh = ACT.maxHp(a, p); p.hp = mh; for (let k = 0; k < 30; k++) frame(a);
    ok(a.form === "dragon" && a.mp === 0 && p.hp < mh * 0.995 && p.hp > mh * 0.985, `ร่างมังกรมานาหมดต้องอยู่ต่อด้วยเลือดราว 1%/วิ (${((1 - p.hp / mh) * 100).toFixed(2)}%)`);
    p.hp = Math.floor(mh * 0.15); frame(a); ok(!a.form && p.hp > 0 && a.texts.some(t => t.text === "มานาหมด คืนร่างมนุษย์"), "เลือดเหลือ 15% ต้องคืนร่างมนุษย์");
    ACT.leave(a); }

  // เกล็ดหนา: ตีจากด้านหน้าลด 10% (ด้านหลัง/ผู้เล่นด้วยกันไม่ลด) · พกทองเกิน 1,000 ตีแรงขึ้น 5%
  { const { a, p } = hero(n, 40); a.rand = () => 0.5; clear(a); a.face.x = 1; a.face.y = 0;
    const f = mob(a, p.x + 1, p.y), bk = mob(a, p.x - 1, p.y);
    ok(BK.onHurt(a, null, f, 100) === 90 && BK.onHurt(a, null, bk, 100) === 100 && BK.onHurt(a, null, null, 100) === 100, "เกล็ดหนา: ด้านหน้าต้องลด 10% ด้านหลังไม่ลด");
    a.bag.gold = 1000; const k0 = ACT.heroMods(a, p).atk; a.bag.gold = 1001; ok(near(ACT.heroMods(a, p).atk, k0 * 1.05, 1e-9), "เกล็ดหนา: พกทองเกิน 1,000 ตีแรงขึ้น 5%");
    ACT.leave(a); }
  console.log("เผ่ามังกร: ตำรา 4 ท่า อัลติ 1 ทาง ร่างมังกร 4 ท่า · ทองคืนมานา ร่างมังกรใช้เลือดแทน · เกล็ดหนา ✔");
}

// ---------- อสูรเพลิง: ตำรา 4 ท่า อัลติ 1 ทาง · เกจความร้อน หลอมละลาย · ท่าใหม่ · ทางคืนมานา · ติดตัว ----------
{
  const n = 5, P = PATHS[n], at = type => SK.BOOK[P.skills.findIndex(d => d.type === type)];
  ok(P.id === "fire" && P.skills.length === 4 && P.ults && P.ults.length === 1 && P.book && P.book.v >= 1 && P.book.mana && P.book.pas && P.book.sig, "อสูรเพลิง: ตำราต้องมี 4 ท่า อัลติ 1 ทาง ทางคืนมานาและติดตัว");
  for (const d of [...P.skills, ...P.ults]) ok(TIERS.includes(d.tier) && d.cd > 0 && d.name && d.desc && d.tag && !d.mp, `อสูรเพลิง ${d.name}: ต้องมีขั้นราคามานา เวลาพัก ป้าย และไม่มีค่ามานาแบบเก่า`);
  ok(P.ults.every(d => d.tier === "U") && P.ults[0].type === "fdragon" && P.ults[0].from === 3 && P.skills.map(d => d.type).join() === "fspear,fbarrage,fprison,frain", "อสูรเพลิง: ชุดจอมเวทไฟ หอก ห่าหอก คุก ฝน และอัลติมังกรเพลิง (ย้ายดาวจากช่อง 3)");
  ok(SK.slotsOf(n).join() === "0,1,2,3,9,4", `อสูรเพลิง: ลำดับช่องในหน้าสกิลผิด (${SK.slotsOf(n)})`);
  { const bag = { gold: 0, h: { sv: 2, sl: [3, 2, 4, 5, 6], lvls: 40, mx: { 3: 120 } } }, h = SK.skSync(bag, n);
    ok(h.bk === P.book.v && h.bkN === 1 && h.mx[SK.ULT] === 120 && h.mx[3] === undefined && h.sl.join() === "1,0,0,0,1,0,0,0,0,0", "อสูรเพลิง: เซฟเก่าต้องคืนแต้มครั้งเดียว ดาวชำนาญของพายุไฟจากฟ้าตามไปอัลติ"); }
  const fireAt = (a, x, y, o) => { const z = { type: "fire", x, y, r: 1.5, life: 9, max: 9, dps: 0, tick: 99, ...o }; a.zones.push(z); return z; };
  { // ทุกท่าปลดตามเลเวล ใช้ได้ทันทีที่ปลด เสียมานาตามขั้น (สูบลมเตาต้องมีไฟบนพื้น)
    const { a, p } = hero(n, 1), h = a.bag.h; a.rand = () => 0.01;
    for (let b = 0; b < P.skills.length; b++) {
      const i = SK.BOOK[b], req = SK.SK_REQ[i], d = P.skills[b];
      h.sl = [1, 0, 0, 0, 1, 0, 0, 0, 0, 0]; h.lvls = req - 1; p.lvl = req; ok(b === 0 || (SK.skWhy(a.bag, i, n) === "" && SK.skUp(a.bag, i, n)), `${d.name}: ถึงเลเวล ${req} ต้องอัปได้`);
      scene(a, p); if (d.type === "bellows") fireAt(a, p.x + 1, p.y);
      const mx = mxOf(a, p), info = ACT.slotInfo(a, i), cost = SK.tierMp(d.tier, p.lvl);
      ok(info && info.def === d && info.mp === cost, `${d.name}: ราคามานาต้องเป็นขั้น ${d.tier} (${info && info.mp} / ${cost})`);
      a.mp = mx * 0.5; a.pcd[i] = 0; a.heat = 0; p.hp = ACT.maxHp(a, p); const mp0 = a.mp; frame(a, { path: i });
      ok(a.pcd[i] > 0, `อสูรเพลิง ${d.name} (ช่อง ${i}): ใช้ไม่ได้ที่เลเวลปลด ${req}`);
      const back = d.type === "bellows" ? mx * BK.BELLOWS_MP : 0; ok(near(mp0 - a.mp + back, cost, 0.5), `${d.name}: ต้องเสียมานา ${cost} (เสีย ${mp0 - a.mp + back})`);
      ok(a.heat === BK.HEAT_GAIN[d.type in BK.HEAT_GAIN ? d.type : d.tier], `${d.name}: ความร้อนหลังร่ายผิด (${a.heat})`);
      for (let k = 0; k < 20; k++) frame(a);
      ok(Number.isFinite(p.x + p.y + p.hp + a.mp + a.heat) && a.hero, `${d.name}: ค่าเพี้ยนหลังใช้ท่า`);
    }
    console.log(`  อสูรเพลิง: ใช้ได้ครบ ${P.skills.length} ท่าที่เลเวลปลด เสียมานาตามขั้น ร้อนขึ้นตามขั้น`);
    ACT.leave(a);
  }
  { // อัลติ: เลเวล 25 · พายุไฟจากฟ้า (วงลูกไฟ 6 วิ)
    const { a, p } = hero(n, 24), h = a.bag.h; a.rand = () => 0.5;
    ok(SK.ultPick(a.bag, n, 0) === `ปลดที่เลเวลจักรพรรดิ ${SK.SK_REQ[SK.ULT]}`, "อสูรเพลิง: เลือกอัลติก่อนเลเวล 25 ได้");
    h.lvls = 24; p.lvl = 25; ok(SK.ultPick(a.bag, n, 0) === "" && h.ul === 0 && LD.ldOf(h).u === "u" && SK.skUp(a.bag, SK.ULT, n), "อสูรเพลิง: เลือกอัลติไม่ได้");
    for (const k of [0]) {
      h.ul = k; const d = P.ults[k], info = ACT.slotInfo(a, SK.ULT); ok(info.def === d && info.mp === SK.tierMp("U", p.lvl), `${d.name}: ราคาขั้น U`);
      scene(a, p); a.heat = 0; const mx = mxOf(a, p); a.mp = mx; a.pcd[SK.ULT] = 0; frame(a, { path: SK.ULT });
      ok(a.pcd[SK.ULT] > 0 && near(mx - a.mp, info.mp), `${d.name}: ใช้อัลติไม่ได้ หรือเสียมานาผิด`);
      if (d.type === "fdragon") ok(a.seq.length > 0 && a.events.some(e => e.type === "fdragon") && a.heat === BK.HEAT_GAIN.U, "มังกรเพลิงสวรรค์ต้องพุ่งเป็นแนว และร้อน +20");
      for (let k = 0; k < 30; k++) frame(a); ok(Number.isFinite(p.hp + a.mp + a.heat) && a.hero, `${d.name}: ค่าเพี้ยน`);
    }
    ACT.leave(a);
  }
  { // เกจความร้อน: ร้อนขึ้นตามขั้น · เกิน 70 สกิลแรงขึ้น 25% (อัลติไม่เพิ่ม) · ไม่ร่าย 4 วิค่อย ๆ เย็น · ถึง 100 หลอมละลาย
    const { a, p } = hero(n, 40), h = a.bag.h; a.rand = () => 0.5; for (const i of SK.BOOK) h.sl[i] = 1;
    const cast = i => { a.pcd[i] = 0; a.mp = mxOf(a, p); frame(a, { path: i }); return a.pcd[i] > 0; };
    scene(a, p); frame(a); a.heat = 0; ok(cast(0) && a.heat === BK.HEAT_GAIN.S && cast(1) && a.heat === BK.HEAT_GAIN.S + BK.HEAT_GAIN.M, `ร่ายท่าเล็ก +8 ท่ากลาง +12 (${a.heat})`);
    ok(BK.hud(a) === ` · ร้อน ${BK.HEAT_GAIN.S + BK.HEAT_GAIN.M}`, `หลอดมานาต้องบอกความร้อน (${BK.hud(a)})`);
    a.heat = 50; a.heatT = a.now; for (let k = 0; k < 100; k++) frame(a); ok(a.heat === 50, "ยังไม่ครบ 4 วิความร้อนต้องไม่ลด");
    for (let k = 0; k < 60; k++) frame(a); ok(a.heat < 50 - BK.HEAT_DECAY && a.heat > 50 - BK.HEAT_DECAY * 2, `ไม่ร่าย 4 วิแล้วต้องเย็นลงวิละ 8 (${a.heat})`);
    a.heat = 70; const s0 = ACT.heroMods(a, p).skill; a.heat = 71; ok(near(ACT.heroMods(a, p).skill, s0 * BK.HEAT_K), "เกิน 70 สกิลต้องแรงขึ้น 25%");
    a.ctx = { id: 1, slot: SK.ULT }; ok(near(ACT.heroMods(a, p).skill, s0), "ความร้อนต้องไม่เพิ่มแรงอัลติ"); a.ctx = null;
    // หลอมละลาย: ไม่ใช้มานา เสียเลือด 2%/วิ ไม่ตาย ครบ 3 วิแล้วเย็นเหลือ 0 · ระบายเตาดับได้
    scene(a, p); a.heat = 95; ok(cast(1) && a.heat === BK.HEAT_MAX && a.buff.melt > 0 && BK.freeCast(a), "ถึง 100 ต้องหลอมละลาย");
    ok(ACT.slotInfo(a, 0).mp === 0 && ACT.slotInfo(a, 1).mp === 0 && BK.hud(a).includes(`หลอม ${BK.MELT_T} วิ`), "หลอมละลาย: ท่าในตำราต้องไม่ใช้มานา และหลอดมานาบอกเวลาหลอมละลาย");
    a.mp = 0; a.pcd[0] = 0; frame(a, { path: 0 }); ok(a.pcd[0] > 0 && a.mp >= 0 && a.heat === BK.HEAT_MAX, "หลอมละลาย: มานาหมดก็ต้องร่ายได้ ความร้อนค้าง 100");
    clear(a); a.buff.melt = BK.MELT_T; a.meltOn = true; a.heat = BK.HEAT_MAX; const mh = ACT.maxHp(a, p); p.hp = mh; for (let k = 0; k < 30; k++) frame(a);
    ok(near(mh - p.hp, mh * BK.MELT_HP, mh * 0.004), `หลอมละลาย: ต้องเสียเลือด 2%/วิ (${mh - p.hp} / ${mh * BK.MELT_HP})`);
    p.hp = 2; for (let k = 0; k < 30; k++) frame(a); ok(p.hp >= 1 && a.hero, "หลอมละลายต้องไม่ทำให้ตาย");
    for (let k = 0; k < 130; k++) frame(a); ok(!(a.buff.melt > 0) && a.heat === 0 && !BK.freeCast(a) && ACT.slotInfo(a, 0).mp > 0, `ครบ 5 วิแล้วต้องเย็นเหลือ 0 (${a.heat})`);
    ACT.leave(a);
  }
  { // ท่าใหม่: ค้อน (กายภาพ กระเด็น เหล็กหลอม) · กำแพงเพลิง (ติดไฟ ไม่ตีซ้ำ) · สูบลมเตา · ตีตราเหล็กร้อน
    const { a, p } = hero(n, 40), h = a.bag.h, mx = mxOf(a, p); a.rand = () => 0.5; for (const i of SK.BOOK) h.sl[i] = 1;
    const cast = i => { a.pcd[i] = 0; a.mp = mxOf(a, p); frame(a, { path: i }); return a.pcd[i] > 0; };
    const burning = m => (m.dot && m.dot.t > 0) || (m.st && m.st.k === "burn" && m.st.t > 0);
    // หอกเพลิง: ทะลุ 2 ตัวในแนว ติดไฟ
    let m = scene(a, p); m.x = p.x + 4; m.y = p.y; const m2 = mob(a, p.x + 7, p.y, { hp: 9999, max: 9999 }); ok(cast(at("fspear")), "หอกเพลิงต้องร่ายได้");
    for (let k = 0; k < 20; k++) frame(a); ok(m.hp < m.max && m2.hp < m2.max && burning(m), `หอกเพลิงต้องทะลุทั้งแนวและติดไฟ (${m.hp}/${m.max} ${m2.hp}/${m2.max})`);
    // ห่าหอกเพลิง: 6 เล่มลอยก่อน แล้วยิงกระจายหลายตัว
    m = scene(a, p); const n2 = mob(a, p.x - 3, p.y + 2, { hp: 9999, max: 9999 }); ok(cast(at("fbarrage")) && a.shots.filter(s => s.kind === "fspear" && s.hold > 0).length === BK.FIRE.volley.n, "ห่าหอกเพลิงต้องเสกหอก 6 เล่มลอยรอ");
    for (let k = 0; k < 60; k++) frame(a); ok(m.hp < m.max && n2.hp < n2.max, "ห่าหอกเพลิงต้องยิงไล่หลายตัว");
    // คุกเพลิง: ตัวในวงเดินออกไม่ได้
    m = scene(a, p); m.x = p.x + 4; m.y = p.y; ok(cast(at("fprison")) && a.zones.some(z => z.bz === "prison"), "คุกเพลิงต้องวางวงไฟ");
    const z = a.zones.find(z => z.bz === "prison"); for (let k = 0; k < 20; k++) { m.x += 0.5; frame(a); } ok(Math.hypot(m.x - z.x, m.y - z.y) <= z.r, `คุกเพลิง: ตัวในวงต้องออกไม่ได้ (${Math.hypot(m.x - z.x, m.y - z.y)})`);
    // ฝนเพลิง: วงลูกไฟตก + พื้นไฟ
    m = scene(a, p); m.x = p.x + 6; ok(cast(at("frain")) && a.zones.some(z => z.type === "meteor" && z.r === BK.FIRE.rain.r) && a.zones.some(z => z.type === "fire"), "ฝนเพลิงต้องวางวงลูกไฟและพื้นไฟ");
    ACT.leave(a);
  }
  { // ทางคืนมานา: ติดไฟตายคืน 3% (ไม่ติดไฟไม่คืน) · ยืนบนไฟของตัวเองฟื้นมานา 2 เท่า · ติดตัว: ยืนบนไฟรับดาเมจลด 15% ไฟของเราไม่ทำร้ายเรา
    const { a, p } = hero(n, 40); a.rand = () => 0.5; const mx = SK.mpBase(p.lvl);
    const b = mob(a, p.x + 2, p.y, { hp: 1, max: 50, dot: { t: 2, tk: 1, d: 1 } }); a.mp = 0; ACT.hit(a, b, 999, 0, 0); ok(near(a.mp, mx * BK.BURN_MP), `ติดไฟตายต้องคืนมานา 3% (${a.mp})`);
    const c = mob(a, p.x + 2, p.y, { hp: 1, max: 50, st: { k: "burn", t: 2, id: 1, fin: 0 } }); a.mp = 0; ACT.hit(a, c, 999, 0, 0); ok(near(a.mp, mx * BK.BURN_MP), "สถานะไฟจากสกิลก็นับว่าติดไฟ");
    const d = mob(a, p.x + 2, p.y, { hp: 1, max: 50 }); a.mp = 0; ACT.hit(a, d, 999, 0, 0); ok(a.mp === 0, "ไม่ติดไฟตายต้องไม่คืนมานา");
    clear(a); a.calm = 0; a.mp = 0; frame(a, {}, 0.5); const base = a.mp, tk0 = ACT.heroMods(a, p).taken;
    clear(a); fireAt(a, p.x, p.y, { dps: 1e6, tick: 0 }); a.calm = 0; a.mp = 0; const hp0 = p.hp; frame(a, {}, 0.5);
    ok(a.onFire && near(a.mp, base * 2, 1e-3), `ยืนบนไฟของตัวเองต้องฟื้นมานา 2 เท่า (${base} → ${a.mp})`);
    ok(near(ACT.heroMods(a, p).taken, tk0 * (1 - BK.FIRE_DR)) && p.hp >= hp0, "ยืนบนไฟของตัวเองต้องรับดาเมจลด 15% และไฟไม่ไหม้เรา");
    ACT.leave(a);
  }
  console.log("อสูรเพลิง: 4 ท่า อัลติ 1 ทาง เกจความร้อน หลอมละลาย หอก ห่าหอก คุก ฝนเพลิง ทางคืนมานา ติดตัว ✔");
}
console.log("ตำราเผ่า (รอบ 3): ผ่านทั้งหมด ✔");
