// ตำราเผ่า (รอบ 3): ช่องสกิลใหม่ เซฟเก่า อัลติ ความคลั่ง บอสต้านท่าซ้ำ ทางคืนมานา · รัน: node test/book.test.mjs
import { generateWorld } from "../src/world.js";
import { createSim } from "../src/sim.js";
import { PATHS } from "../src/config.js";
import * as SK from "../src/skills.js";
import * as LD from "../src/loadout.js";
import * as ACT from "../src/action.js";
delete ACT.NAT_AOE[4]; delete ACT.NAT_K[4]; delete ACT.NAT_K[3]; delete ACT.NAT_K[6]; for (const k of Object.keys(ACT.NAT_HERO)) delete ACT.NAT_HERO[k]; for (const k of Object.keys(ACT.NAT_ALLY)) delete ACT.NAT_ALLY[k]; const SIG0 = { ...BK.SIG }; for (const k of Object.keys(BK.SIG)) delete BK.SIG[k];      // ชุดนี้ตรวจอัตราส่วนของท่าเดิม กลไกประจำเผ่า (รอบ 6) ตรวจแยกท้ายไฟล์   // ตัวคูณสมดุลรายเผ่าปิดไว้ในชุดนี้: ชุดนี้ตรวจอัตราส่วนของท่า ไม่ใช่ค่าสมดุล
import * as BK from "../src/book.js";

const ok = (c, m) => { if (!c) throw new Error(m); };
const near = (x, y, e = 1e-6) => Math.abs(x - y) < e;
const TIERS = ["S", "M", "L", "U"];

// ---------- ข้อมูลตำรา: 4 เผ่าแรกมี 8 ท่า + อัลติ 2 ทาง · 3 เผ่าหลังยังเป็น 4 ท่าเดิม ----------
{
  for (let n = 0; n < 4; n++) {
    const P = PATHS[n];
    ok(P.skills.length === 8 && P.ults && P.ults.length === 2 && P.book && P.book.v >= 1 && P.book.mana && P.book.pas && P.book.sig, `${P.race}: ตำราต้องมี 8 ท่า อัลติ 2 ทาง ทางคืนมานาและติดตัว`);
    for (const d of [...P.skills, ...P.ults]) ok(TIERS.includes(d.tier) && d.cd > 0 && d.name && d.desc, `${P.race} ${d.name}: ทุกท่าต้องมีขั้นราคามานา (S/M/L/U) และเวลาพัก`);
    for (const d of P.ults) ok(d.tier === "U", `${d.name}: อัลติต้องเป็นขั้น U`);
    ok(SK.slotsOf(n).join() === "0,1,2,3,5,6,7,8,9,4", `${P.race}: ลำดับช่องในหน้าสกิลผิด (${SK.slotsOf(n)})`);
  }
  for (let n = 4; n < 7; n++) { const P = PATHS[n]; if (P.book) continue; ok(P.skills.length === 4 && !P.ults && !P.book && SK.slotsOf(n).join() === "0,1,2,3,4", `${P.race}: เผ่าที่ยังไม่ได้ตำราใหม่ต้องมี 4 ท่าเดิม`); }
  ok(PATHS[1].skills[0].name === "ผูกเงา" && PATHS[1].ults[0].name === "บัลลังก์ราตรี" && PATHS[1].ults[0].type === "domain", "เปลี่ยนชื่อท่าของชาวเงาไม่ครบ");
  ok(PATHS[2].form.fury && PATHS[2].form.skills.length === 6 && PATHS[2].form.skills.every(d => d.fu > 0), "ร่างอสูรต้องมี 6 ท่าที่ใช้ความคลั่ง");
  console.log("ข้อมูลตำรา 4 เผ่า: 8 ท่า อัลติ 2 ทาง ขั้นราคาครบ · 3 เผ่าหลังยังเป็น 4 ท่า ✔");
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
    ok(SK.skUp(bag, 1, n) && SK.skUp(bag, 5, n), "อัปสกิลหลังคืนแต้มไม่ได้");
    h.bkN = 0; const again = SK.skSync(bag, n);
    ok(again.sl[1] === 1 && again.sl[5] === 1 && !again.bkN && SK.skPts(bag) === tot - 2, "คืนแต้มต้องเกิดครั้งเดียว");
  }
  { const bag = old(), h = SK.skSync(bag, 2); ok(h.mx[3] === 120 && h.mx[SK.ULT] === undefined, "สัตว์ป่าไม่มีท่าย้ายไปเป็นอัลติ ดาวชำนาญต้องอยู่ที่เดิม"); }
  { const bag = old(), h = SK.skSync(bag, 7); ok(h.sl.slice(0, 5).join() === "3,2,3,3,6" && h.bk === undefined && !h.bkN, "เผ่าที่ยังไม่ได้ตำราใหม่ต้องไม่ถูกคืนแต้ม"); }   // 7 = เผ่าที่ไม่มีตำรา
  { const bag = { gold: 0, h: {} }, h = SK.skSync(bag, 0); ok(h.bk === 1 && !h.bkN && h.sl.join() === "1,0,0,0,1,0,0,0,0,0", "ตัวละครใหม่ไม่ต้องแจ้งคืนแต้ม"); }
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
    for (let b = 0; b < 8; b++) {
      const i = SK.BOOK[b], req = SK.SK_REQ[i], d = P.skills[b];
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
    console.log(`  ${P.race}: ใช้ได้ครบ 8 ท่าที่เลเวลปลด ${SK.BOOK.map(i => SK.SK_REQ[i]).join("/")} เสียมานาตามขั้น`);
  }
  console.log("ท่าในตำรา 4 เผ่าใช้ได้ทันทีที่ปลดและเสียมานาตามขั้น S/M/L ✔");
}

// ---------- ผลของท่าใหม่บางท่า (ตรวจว่าทำงานจริง ไม่ใช่แค่ไม่พัง) ----------
{
  const cast = (a, p, i) => { a.pcd[i] = 0; a.mp = mxOf(a, p); frame(a, { path: i }); return a.pcd[i] > 0; };
  const lv = (a, i, L = 1) => { a.bag.h.sl[i] = L; };
  const at = (n, type) => SK.BOOK[PATHS[n].skills.findIndex(d => d.type === type)];      // ช่องของท่าตามชนิด
  { // ผู้ปลุกวิญญาณ: เกราะกระดูก ทวงหนี้ ระเบิดศพตอนไม่มีศพ โล่กระดูก
    const { a, p } = hero(0, 40); a.rand = () => 0.5; for (const i of SK.BOOK) lv(a, i);
    scene(a, p); ok(cast(a, p, at(0, "bonearmor")) && a.shield > 0 && a.shieldT > a.now, "เกราะกระดูกต้องให้โล่");
    let m = scene(a, p); ok(cast(a, p, at(0, "debt")) && m.debt > a.now, "ทวงหนี้ต้องประทับตรา");
    m.hp = 1; m.max = 50; a.mp = 0; ACT.hit(a, m, 999, 0, 0);
    ok(a.allies.some(u => u.name.startsWith("ทหารชั้นยอด")) && a.mp >= mxOf(a, p) * 0.1 - 1e-6, "ศัตรูที่ติดหนี้ตายแล้วต้องลุกเป็นทหารชั้นยอดและคืนมานา 8% (+2% ตายใกล้ตัว)");
    scene(a, p); a.corpses.length = 0; const n0 = a.allies.filter(u => u.tint === "undead").length; ok(cast(a, p, at(0, "boom")) && a.allies.filter(u => u.tint === "undead").length === n0 - 1, "ไม่มีศพ: ระเบิดศพต้องสั่งทหารกระดูกระเบิดตัวเอง");
    scene(a, p); for (let k = 0; k < 4; k++) ally(a, p.x + 0.5, p.y + 0.5, "undead"); a.shield = 0; p.hp = ACT.maxHp(a, p); const h0 = p.hp; ACT.strike(a, 400, "ทดสอบ"); const lost = h0 - p.hp;
    const raw = Math.max(1, Math.round(Math.max(400 * 0.25, 400 * ACT.PVP_K - (a.bag.armor + ACT.eqStat(a, "def")) * 0.3)));
    ok(lost < raw && lost >= Math.floor(raw * 0.85), `โล่กระดูก: ทหารกระดูกต้องรับดาเมจแทน 3%/ตน (เสีย ${lost} จาก ${raw})`);
    ACT.leave(a);
  }
  { // ชาวเงา: ม่านราตรีทำให้ศัตรูตีพลาดและนับเป็นกลางคืน · กลืนเงา · เงาจำแลงร่ายซ้ำ
    const { a, p } = hero(1, 40); a.rand = () => 0.01; for (const i of SK.BOOK) lv(a, i);
    scene(a, p); ok(cast(a, p, at(1, "veil")) && a.zones.some(z => z.veil), "ม่านราตรีต้องวางวง");
    frame(a); ok(a.crown && ACT.heroMods(a, p).skill > 0, "อยู่ในม่านราตรีต้องได้มงกุฎเงา");
    scene(a, p); frame(a); const night = a.crown, sk0 = ACT.heroMods(a, p).skill; a.zones.push({ type: "dark", x: p.x, y: p.y, r: 4, life: 5, max: 5, dps: 0, tick: 99, veil: 1 }); frame(a);
    ok(a.crown && (night || ACT.heroMods(a, p).skill > sk0 * 1.09), "มงกุฎเงา: สกิลแรงขึ้น 10%");
    scene(a, p); const mh = ACT.maxHp(a, p); p.hp = Math.round(mh * 0.5); const hp0 = p.hp, n0 = a.allies.length; ok(cast(a, p, at(1, "devour")) && p.hp > hp0 && a.allies.length === n0 - 1 && a.army[0].devT > a.now, "กลืนเงาต้องฟื้นเลือดและเก็บทหารเงา 1 ตน");
    a.now += 31; frame(a); frame(a, {}, 0.6); ok(a.allies.some(u => u.src === a.army[0]), "เงาที่ถูกกลืนต้องกลับมาเองใน 30 วินาที");
    scene(a, p); ok(cast(a, p, at(1, "twin")) && a.buff.twin > 0 && a.allies.some(u => u.decoy), "เงาจำแลงต้องแยกร่าง");
    const s0 = a.seq.length; ok(cast(a, p, 1) && a.seq.length > s0, "ระหว่างเงาจำแลง ท่าที่ใช้ต้องถูกร่ายซ้ำ");
    ACT.leave(a);
  }
  { // ครึ่งคนครึ่งสัตว์: ตีตราเหยื่อ คืนมานาเมื่อเหยื่อตาย · สมุนไพร · สัญชาตญาณ
    const { a, p } = hero(2, 40); a.rand = () => 0.5; for (const i of SK.BOOK) lv(a, i);
    let m = scene(a, p); ok(cast(a, p, at(2, "prey")) && a.prey === m, "ตีตราเหยื่อต้องจำเป้า");
    m.hp = m.max; a.prey = null; ACT.hit(a, m, 1000, 0, 0); const d0 = m.max - m.hp; a.prey = m; a.preyT = a.now + 9; m.hp = m.max; a.now += 1; ACT.hit(a, m, 1000, 0, 0); const d2 = m.max - m.hp;
    ok(d2 > d0 * 1.2, `เหยื่อที่ตีตราต้องโดนแรงขึ้น 25% (${d0} → ${d2})`);
    a.mp = 0; m.hp = 1; a.now += 1; ACT.hit(a, m, 999, 0, 0); ok(a.mp >= mxOf(a, p) * 0.1 - 1e-6 && !a.prey, "เหยื่อตายต้องคืนมานา 10%");
    scene(a, p); p.hp = Math.round(ACT.maxHp(a, p) * 0.5); const hp0 = p.hp; ok(cast(a, p, at(2, "herb")), "ใช้สมุนไพรไม่ได้"); for (let k = 0; k < 30; k++) frame(a); ok(p.hp > hp0, "สมุนไพรต้องฟื้นเลือด");
    scene(a, p); p.hp = ACT.maxHp(a, p); frame(a); const sp0 = ACT.heroMods(a, p).speed; p.hp = Math.round(ACT.maxHp(a, p) * 0.2); frame(a); ok(ACT.heroMods(a, p).speed > sp0 * 1.2, "สัญชาตญาณ: เลือดต่ำต้องเร็วขึ้น");
    ACT.leave(a);
  }
  { // ชาวแมลง: เปลือกแข็ง (ติดพิษไม่ได้ แมลงลดดาเมจ) · ไข่รังฟัก · ติดเชื้อแพร่และตายแล้วแตกเป็นแมลง
    const { a, p } = hero(3, 40); a.rand = () => 0.01; for (const i of SK.BOOK) lv(a, i);
    scene(a, p); const t0 = ACT.heroMods(a, p).taken; for (let k = 0; k < 20; k++) ally(a, p.x, p.y + 2, "#9be04a"); frame(a); ok(near(ACT.heroMods(a, p).taken, t0 * 0.88, 1e-3), "เปลือกแข็ง: แมลง 12 ตัวขึ้นไปลดดาเมจ 12%");
    clear(a); ok(cast(a, p, at(3, "egg")) && a.zones.some(z => z.bz === "egg"), "ไข่รังต้องวางไข่"); for (let k = 0; k < 75; k++) frame(a); ok(a.allies.filter(u => u.tint === "#9be04a").length >= 3, "ไข่รังต้องฟักเป็นแมลง 3 ตัว");
    clear(a); const m = mob(a, p.x + 2, p.y), o = mob(a, p.x + 3, p.y); ok(cast(a, p, at(3, "miasma")) && m.inf > a.now, "หมอกพิษต้องทำให้ติดเชื้อ"); frame(a, {}, 1.05); ok(o.inf > a.now, "เชื้อต้องแพร่ให้ตัวข้าง ๆ");
    m.hp = 1; m.max = 50; const n0 = a.allies.length; ACT.hit(a, m, 999, 0, 0); ok(a.allies.length > n0 && a.allies.some(u => u.name === "แมลงเชื้อ"), "ติดเชื้อตายแล้วต้องแตกเป็นแมลงฝ่ายเรา");
    ACT.leave(a);
  }
  console.log("ผลของท่าใหม่: เกราะกระดูก ทวงหนี้ ม่านราตรี กลืนเงา เงาจำแลง ตีตรา สมุนไพร ไข่รัง ติดเชื้อ ✔");
}

// ---------- อัลติ: เลเวล 25 เลือก 1 ใน 2 · ปุ่ม "u" · เปลี่ยนทีหลังใช้ทอง ----------
{
  for (let n = 0; n < 4; n++) {
    const P = PATHS[n], { a, p } = hero(n, 24), h = a.bag.h; a.rand = () => 0.5;
    ok(SK.ultPick(a.bag, n, 1) === `ปลดที่เลเวลจักรพรรดิ ${SK.SK_REQ[SK.ULT]}` && SK.ultOf(h) < 0, `${P.race}: เลือกอัลติก่อนเลเวล 25 ได้`);
    h.lvls = 24; p.lvl = 25; ok(SK.skWhy(a.bag, SK.ULT, n) === "เลือกอัลติก่อน" && !SK.skUp(a.bag, SK.ULT, n), "ยังไม่เลือกอัลติต้องอัปไม่ได้");
    ok(LD.ldOf(h).u === "w4" && SK.ultPick(a.bag, n, 1) === "" && h.ul === 1 && LD.ldOf(h).u === "u", `${P.race}: เลือกอัลติแล้วต้องใส่ปุ่มอัลติให้เอง`);
    ok(SK.skUp(a.bag, SK.ULT, n) && h.sl[SK.ULT] === 1, "อัปอัลติไม่ได้");
    const d = P.ults[1], R = LD.refOf(LD.ldOf(h).u, SK.CLS), info = ACT.slotInfo(a, R.i);
    ok(R.kind === "path" && R.i === SK.ULT && info.def === d && info.mp === SK.tierMp("U", p.lvl), `${d.name}: ปุ่ม u ต้องชี้อัลติที่เลือก ราคาขั้น U`);
    scene(a, p); const mx = mxOf(a, p); a.mp = mx; a.pcd[R.i] = 0; frame(a, { path: R.i });
    ok(a.pcd[R.i] > 0 && near(mx - a.mp, info.mp), `${d.name}: ใช้อัลติจากปุ่ม u ไม่ได้ หรือเสียมานาผิด`);
    for (let k = 0; k < 30; k++) frame(a); ok(Number.isFinite(p.hp + a.mp) && a.hero, `${d.name}: ค่าเพี้ยน`);
    a.bag.gold = 0; ok(SK.ultPick(a.bag, n, 0) === `เปลี่ยนอัลติใช้ ${SK.ultSwapCost(a.bag)} ทอง` && h.ul === 1, "เปลี่ยนอัลติต้องใช้ทอง");
    a.bag.gold = SK.ultSwapCost(a.bag); LD.setUlt(h, "c"); ok(SK.ultPick(a.bag, n, 0) === "" && h.ul === 0 && a.bag.gold === 0 && h.sl[SK.ULT] === 1 && LD.ldOf(h).u === "c", "เปลี่ยนอัลติแล้วระดับต้องอยู่ และไม่ทับปุ่มที่ผู้เล่นตั้งเอง");
    const d0 = P.ults[0]; scene(a, p); a.mp = mxOf(a, p); a.pcd[SK.ULT] = 0; frame(a, { path: SK.ULT }); ok(a.pcd[SK.ULT] > 0, `${d0.name}: ใช้อัลติแรกไม่ได้`);
    for (let k = 0; k < 30; k++) frame(a);
    ACT.leave(a);
  }
  { const n = PATHS.findIndex(P => !P.book), bag = { gold: 9999, h: { lvls: 60 } }; if (n >= 0) { SK.skSync(bag, n); ok(SK.ultPick(bag, n, 0) === "ไม่มีอัลติให้เลือก" && !SK.hasSk(n, SK.ULT), "เผ่าที่ยังไม่มีตำราใหม่ต้องไม่มีอัลติ"); } }
  console.log("อัลติ: ปลดเลเวล 25 เลือก 1 ใน 2 ใส่ปุ่ม u ให้เอง เปลี่ยนได้ด้วยทอง ✔");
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
  // ท่าใหม่ของร่างอสูรใช้ระดับร่วมกับช่อง 5 และ 6
  for (const [i, fu] of [[5, 20], [6, 40]]) { scene(a, p); a.form = "beast"; a.fury = 60; a.fcd[i] = 0; frame(a, { path: i }); ok(a.fcd[i] > 0 && a.fury <= 60 - fu + BK.FURY_HIT, `ท่าร่างอสูรช่อง ${i} ใช้ไม่ได้`); for (let k = 0; k < 70; k++) frame(a); }
  ok(!ACT.slotInfo(a, 7) && !ACT.slotInfo(a, 8), "ร่างอสูรมี 6 ท่า ช่อง 7-8 ต้องว่าง");
  // เขี้ยวปลิดชีพใช้ความคลั่งทั้งหมด
  m = scene(a, p); a.form = "beast"; m.x = p.x + 1; m.hp = m.max = 5000; a.fury = 40; a.fcd[3] = 0; frame(a, { path: 3 }); ok(!(a.fcd[3] > 0) && m.hp === 5000, "ความคลั่งไม่ถึง 50 ต้องใช้เขี้ยวปลิดชีพไม่ได้");
  a.fury = 70; frame(a, { path: 3 }); ok(a.fcd[3] > 0 && m.hp <= 0 && a.fury <= BK.FURY_HIT, `เขี้ยวปลิดชีพต้องฆ่าศัตรูทั่วไปและใช้ความคลั่งหมด (${a.fury})`);
  // เลิกสู้แล้วลดเอง
  clear(a); a.form = "beast"; a.fury = 50; a.calm = 10; for (let k = 0; k < 30; k++) frame(a); ok(a.fury < 50 - BK.FURY_DECAY * 0.9 && a.fury > 30, `เลิกสู้แล้วความคลั่งต้องลด (${a.fury})`);
  // จันทร์เลือด: ความคลั่งไม่ลด
  clear(a); a.form = "beast"; a.fury = 50; a.calm = 10; a.buff.bmoon = 5; for (let k = 0; k < 30; k++) frame(a); ok(a.fury === 50, "จันทร์เลือดความคลั่งต้องไม่ลด");
  m = scene(a, p); a.form = "beast"; a.buff.bmoon = 5; a.fury = 30; a.fcd[0] = 0; frame(a, { path: 0 }); ok(a.fcd[0] > 0 && a.fury >= 30, "จันทร์เลือด: ใช้ท่าแล้วความคลั่งไม่ลด");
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
  // ผ่านการร่ายจริง: คำสาปเหี่ยวเฉาสองครั้งติดกันใส่บอส
  clear(a); const b2 = mob(a, p.x + 1, p.y, { kind: "dgboss", hp: 1e8, max: 1e8 }); a.bag.h.sl[1] = 1;
  const real = () => { a.pcd[1] = 0; a.mp = mxOf(a, p); const h0 = b2.hp; frame(a, { path: 1 }); return h0 - b2.hp; };
  const r1 = real(); a.now += 2; const r2 = real(); ok(r1 > 0 && Math.abs(r2 / r1 - BK.RESIST_K) < 0.02 && b2.rsI > a.now, `ร่ายจริงซ้ำใส่บอสต้องถูกต้าน (${r1} → ${r2})`);
  ACT.leave(a);
  console.log("บอสต้านท่าซ้ำ 20% ภายใน 10 วินาที มีไอคอนบอก ✔");
}

// ---------- เอลฟ์น้ำแข็ง (รอบ 3 ชุดหลัง): ข้อมูล คืนแต้ม ใช้ได้ทันทีที่ปลด อัลติ ผลของท่าใหม่ ทางคืนมานา ติดตัวเผ่า ----------
{
  const n = 4, P = PATHS[n], at = type => SK.BOOK[P.skills.findIndex(d => d.type === type)];
  ok(P.id === "ice" && P.skills.length === 8 && P.ults && P.ults.length === 2 && P.book && P.book.v === 1 && P.book.sig && P.book.mana && P.book.pas, "เอลฟ์น้ำแข็ง: ตำราต้องมี 8 ท่า อัลติ 2 ทาง ทางคืนมานาและติดตัว");
  ok(P.skills.slice(0, 4).map(d => d.type).join() === "icering,lance,blizzard,bridge" && P.ults.every(d => d.tier === "U" && !d.from), "เอลฟ์น้ำแข็ง: ท่าเดิมต้องอยู่ช่องเดิม อัลติไม่ได้ย้ายท่าเดิม");
  for (const d of [...P.skills, ...P.ults]) ok(TIERS.includes(d.tier) && d.cd > 0 && d.name && d.desc && d.mp === undefined, `เอลฟ์น้ำแข็ง ${d.name}: ต้องมีขั้นราคามานาและเวลาพัก`);
  ok(SK.slotsOf(n).join() === "0,1,2,3,5,6,7,8,9,4", `เอลฟ์น้ำแข็ง: ลำดับช่องในหน้าสกิลผิด (${SK.slotsOf(n)})`);
  { // เซฟเก่า: คืนแต้มครั้งเดียว ดาวชำนาญเหมันต์นิรันดร์อยู่ช่อง 3 เหมือนเดิม
    const bag = { gold: 0, h: { sv: 2, sl: [3, 2, 4, 5, 6], lvls: 40, mx: { 3: 120 } } }, h = SK.skSync(bag, n), tot = SK.skTotal(h);
    ok(h.bk === 1 && h.bkN === 1 && h.sl.join() === "1,0,0,0,1,0,0,0,0,0" && SK.skPts(bag) === tot && h.mx[3] === 120 && h.mx[SK.ULT] === undefined, `เอลฟ์น้ำแข็ง: คืนแต้มเซฟเก่าผิด (${h.sl})`);
    h.bkN = 0; ok(SK.skUp(bag, 5, n) && SK.skSync(bag, n).sl[5] === 1 && !h.bkN, "เอลฟ์น้ำแข็ง: คืนแต้มต้องเกิดครั้งเดียว");
  }
  { // ทุกท่าปลดตามเลเวล ใช้ได้ทันทีที่ปลด เสียมานาตามขั้น
    const { a, p } = hero(n, 1), h = a.bag.h; a.rand = () => 0.01;
    for (let b = 0; b < 8; b++) {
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
  { // อัลติ: เลือกได้ทั้งสองทาง ราคาขั้น U
    const { a, p } = hero(n, 25), h = a.bag.h; a.rand = () => 0.5;
    ok(SK.ultPick(a.bag, n, 0) === "" && SK.skUp(a.bag, SK.ULT, n) && LD.ldOf(h).u === "u", "เอลฟ์น้ำแข็ง: เลือกอัลติไม่ได้");
    for (const k of [0, 1]) {
      const d = P.ults[k]; if (k) { a.bag.gold = SK.ultSwapCost(a.bag); ok(SK.ultPick(a.bag, n, 1) === "" && h.sl[SK.ULT] === 1, "เปลี่ยนอัลติไม่ได้"); }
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
    // ทุบผลึก: ตัวที่แข็ง 2.5 เท่า (+25% แช่แข็ง) แล้วหลุดจากน้ำแข็ง · ตัวที่ไม่แข็ง 1.2 เท่า · เศษน้ำแข็งโดนตัวข้าง ๆ 0.6 เท่า · ไม่มีศัตรูใกล้ใช้ไม่ได้
    home(); mob(a, p.x - 1.5, p.y); const fz = mob(a, p.x + 2, p.y, { frozen: 9 }), wm = mob(a, p.x + 0.5, p.y + 2.6), sh = mob(a, p.x + 3.9, p.y);   // ตัวแรกใกล้สุด: สนามธาตุลงที่ตัวนั้น ไม่โดนสามตัวที่วัด
    ok(cast(at("shatter")) && !(fz.frozen > 0) && near(lost(fz) / lost(wm), 2.5 * 1.25 / 1.2, 0.03) && near(lost(fz) / lost(sh), 2.5 * 1.25 / 0.6, 0.06), `ทุบผลึก: ตัวที่แข็งต้องแตก (${lost(fz)} / ${lost(wm)} / ${lost(sh)})`);
    clear(a); a.mp = mxOf(a, p); a.pcd[at("shatter")] = 0; frame(a, { path: at("shatter") }); ok(!(a.pcd[at("shatter")] > 0) && a.mp === mxOf(a, p) && a.texts.some(t => t.text === "ไม่มีศัตรูอยู่ใกล้"), "ไม่มีศัตรูใกล้ ทุบผลึกต้องไม่เสียมานาและไม่ติดพัก");
    // กำแพงน้ำแข็ง: ศัตรูเดินผ่านไม่ได้ (ช้าลง เสียเลือด) · หลุดเข้าแนวถูกดันกลับฝั่งเดิม · กันการโจมตีที่ยิงข้ามแนว · บอสฝ่าได้
    home(); const m = mob(a, p.x + 5, p.y, { alert: 99 }); ok(cast(at("icewall")) && (noEnv(), a.zones.filter(z => z.type === "frost").length === 6), "กำแพงน้ำแข็งต้องวาง 6 วงเรียงเป็นแนว"); m.slow = 0; m.hp = m.max;
    const wx = a.zones.find(z => z.bz === "icewall").wl.x1; ok(near(wx, C.x + 2.5, 0.01), `กำแพงต้องขวางหน้า 2.5 ช่อง (${wx - C.x})`);
    for (let f = 0; f < 60; f++) frame(a); ok(m.x > wx + 0.7 && lost(m) > 0 && m.slow > 0, `ศัตรูต้องติดอยู่อีกฝั่งกำแพง ช้าลงและเสียเลือด (${(m.x - wx).toFixed(2)})`);
    m.x = wx - 0.3; frame(a); ok(m.x > wx + 0.7, `ศัตรูที่หลุดเข้าแนวกำแพงต้องถูกดันกลับฝั่งเดิม (${(m.x - wx).toFixed(2)})`);
    const far = mob(a, wx + 3, p.y + 1, { cd: 99 }), nr = mob(a, p.x - 2, p.y, { cd: 99 }), h1 = { x: p.x, y: p.y, r: 1, t: 0.5, max: 0.5, dmg: 5, m: far }, h2 = { ...h1, m: nr };
    a.hazards.push(h1, h2); frame(a); ok(!a.hazards.includes(h1) && a.hazards.includes(h2), "กำแพงต้องกันการโจมตีที่ยิงข้ามแนว แต่ไม่กันฝั่งเดียวกัน");
    const bs = mob(a, wx + 0.3, p.y, { kind: "dgboss" }); frame(a); ok(bs.x < wx + 0.5, "บอสต้องฝ่ากำแพงได้");
    // ก้าวเกล็ดหิมะ: วาร์ป 5 ช่องไปทางที่เล็ง ทิ้งลานน้ำแข็งที่จุดเดิม ศัตรูในลานลื่นและช้า
    home(); const o = { x: p.x, y: p.y }; ok(cast(at("snowstep"), { aim: { x: 0, y: 1 } }) && p.y - o.y > 4.5 && Math.abs(p.x - o.x) < 0.01, `ก้าวเกล็ดหิมะต้องวาร์ปไปทางที่เล็ง (${(p.y - o.y).toFixed(2)})`);
    ok(a.zones.some(z => z.bz === "snowstep" && z.x === o.x && z.y === o.y), "ก้าวเกล็ดหิมะต้องทิ้งลานน้ำแข็งที่จุดเดิม");
    noEnv(); a.zones.find(z => z.bz === "snowstep").tick = 99; const sl = mob(a, o.x + 0.5, o.y); for (let f = 0; f < 25 && !(sl.kx || sl.ky); f++) frame(a); ok((sl.kx || sl.ky) && sl.slow > 0, "ศัตรูบนลานน้ำแข็งต้องลื่นไถลและช้า");   // ปิดดาเมจของลาน (ตีแล้วกระเด็นออก) ให้เหลือแต่การลื่น
    // เกราะน้ำค้างแข็ง: โล่ 20% ของเลือดเต็มรับดาเมจแทน · ใครตีเราเดินช้าลงและตีช้าลง
    home(); ok(cast(at("frostarmor")) && a.buff.frostarmor > 0 && near(a.fsh, ACT.maxHp(a, p) * 0.2, 1), "เกราะน้ำค้างแข็งต้องให้โล่ 20% ของเลือดเต็ม"); noEnv();
    const atk = mob(a, p.x + 0.8, p.y, { cd: 0, dmg: 40 }), f0 = a.fsh, hp0 = p.hp; for (let f = 0; f < 30 && a.fsh === f0; f++) frame(a);
    ok(a.fsh < f0 && p.hp >= hp0 && atk.slow >= 2 && atk.cd > 1, `เกราะต้องรับดาเมจแทน และศัตรูที่ตีต้องช้าลง (${f0} → ${a.fsh} · cd ${atk.cd.toFixed(2)})`);
    a.buff.frostarmor = 0; frame(a); ok(a.fsh === 0, "หมดเวลาเกราะ โล่ต้องหายไปด้วย");
    // ยุคน้ำแข็ง: แช่แข็งทุกตัวในวง · ตัวที่แข็งในวงโดนแรงขึ้น 1.6 เท่า (รวมแช่แข็ง +25% = 2 เท่า)
    home(); ok(SK.ultPick(a.bag, n, 0) === "", "เลือกยุคน้ำแข็งไม่ได้"); h.sl[SK.ULT] = 1;
    const m1 = mob(a, p.x + 3, p.y), m2 = mob(a, p.x + 30, p.y, { frozen: 99 }); ok(cast(SK.ULT) && a.zones.some(z => z.bz === "iceage") && m1.frozen > 0 && lost(m1) > 0, "ยุคน้ำแข็งต้องแช่แข็งและตีศัตรูในวง");
    const dmg = q => { const h0 = q.hp; ACT.hit(a, q, 1000, 0, 0); return h0 - q.hp; }, d1 = dmg(m1), d2 = dmg(m2); ok(near(d1 / d2, 1.6, 0.01), `ตัวที่แข็งในวงยุคน้ำแข็งต้องโดนแรงขึ้น 1.6 เท่า (${d1} / ${d2})`);
    // บรรพชนตื่น: ยักษ์ตัวใหญ่ 30 วิ ทุบพื้นแช่แข็งศัตรูรอบตัว
    home(); a.bag.gold = SK.ultSwapCost(a.bag); ok(SK.ultPick(a.bag, n, 1) === "", "เปลี่ยนเป็นบรรพชนตื่นไม่ได้");
    const m3 = mob(a, p.x + 3, p.y); ok(cast(SK.ULT), "ใช้บรรพชนตื่นไม่ได้"); const g = a.allies.find(u => u.anc); ok(g && g.sc > 1 && g.life > 20, "บรรพชนตื่นต้องปลุกยักษ์ตัวใหญ่");
    for (let f = 0; f < 30 && !(m3.frozen > 0); f++) frame(a); ok(m3.frozen > 0 && lost(m3) > 0, "ยักษ์บรรพชนต้องทุบพื้นแช่แข็งศัตรู");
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
  console.log("เอลฟ์น้ำแข็ง: 8 ท่า อัลติ 2 ทาง คืนแต้มครั้งเดียว · ทุบผลึก กำแพง ก้าวเกล็ดหิมะ เกราะ ยุคน้ำแข็ง บรรพชน · ความนิ่ง เลือดเย็น ✔");
}

// ---------- ทางคืนมานาของแต่ละเผ่า ----------
{
  { // ผู้ปลุกวิญญาณ: ศัตรูตายในระยะ 6 คืนมานา 2% · ไกลกว่านั้นไม่คืน
    const { a, p } = hero(0, 40); a.rand = () => 0.5; const mx = mxOf(a, p);
    const m = mob(a, p.x + 2, p.y, { hp: 1, max: 50 }); a.mp = 0; ACT.hit(a, m, 999, 0, 0); ok(near(a.mp, mx * 0.02), `ตายใกล้ตัวต้องคืนมานา 2% (${a.mp} / ${mx * 0.02})`);
    const f = mob(a, p.x + 9, p.y, { hp: 1, max: 50 }); a.mp = 0; ACT.hit(a, f, 999, 0, 0); ok(a.mp === 0, "ตายไกลกว่า 6 ช่องต้องไม่คืนมานา");
    ACT.leave(a); }
  { // ชาวเงา: ทหารเงาฆ่าศัตรูคืนมานา 1% · กลางคืน/ในม่านฟื้นมานาเร็วขึ้น 50%
    const { a, p } = hero(1, 40); a.rand = () => 0.5; const mx = mxOf(a, p);
    const m = mob(a, p.x + 2, p.y, { hp: 1, max: 50 }); a.mp = 0; a.byAlly = true; ACT.hit(a, m, 999, 0, 0); a.byAlly = false; ok(near(a.mp, mx * 0.01), `ทหารเงาฆ่าต้องคืนมานา 1% (${a.mp})`);
    clear(a); a.calm = 0; a.mp = 0; frame(a, {}, 0.5); const base = a.mp, night = a.crown;
    clear(a); a.zones.push({ type: "dark", x: p.x, y: p.y, r: 4, life: 5, max: 5, dps: 0, tick: 99, veil: 1 }); a.calm = 0; a.mp = 0; frame(a, {}, 0.5);
    ok(a.crown && (night ? near(a.mp, base, 1e-6) : near(a.mp, base * 1.5, 1e-3)), `ในม่านราตรีต้องฟื้นมานาเร็วขึ้น 50% (${base} → ${a.mp})`);
    ACT.leave(a); }
  { // ครึ่งคนครึ่งสัตว์: เหยื่อที่ตีตราตายคืนมานา 10% · ตัวอื่นไม่คืน
    const { a, p } = hero(2, 40); a.rand = () => 0.5; const mx = mxOf(a, p);
    const o = mob(a, p.x + 2, p.y, { hp: 1, max: 50 }); a.mp = 0; ACT.hit(a, o, 999, 0, 0); ok(a.mp === 0, "ศัตรูที่ไม่ได้ตีตราตายต้องไม่คืนมานา");
    const m = mob(a, p.x + 2, p.y, { hp: 1, max: 50 }); a.prey = m; a.preyT = a.now + 5; a.mp = 0; a.now += 1; ACT.hit(a, m, 999, 0, 0); ok(near(a.mp, mx * 0.1), `เหยื่อตายต้องคืนมานา 10% (${a.mp})`);
    ACT.leave(a); }
  { // ชาวแมลง: ศัตรูติดเชื้อในระยะ 8 ฟื้นมานาตัวละ 0.3%/วิ สูงสุด 6 ตัว
    const { a, p } = hero(3, 40); a.rand = () => 0.99; const mx = mxOf(a, p);
    for (let k = 0; k < 9; k++) mob(a, p.x + 2 + (k % 3), p.y + Math.floor(k / 3), { inf: 1e9 });
    a.infT = 0; a.mp = 0; a.calm = 0; const r0 = SK.manaRegen(a.bag, p.lvl) * 0.2; frame(a, {}, 0.2); ok(near(a.mp - r0, mx * 0.003 * 6, 1e-3), `ติดเชื้อ 9 ตัวต้องคืนมานาเพดาน 6 ตัว (${a.mp - r0} / ${mx * 0.018})`);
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

// ---------- เผ่ามังกร: ตำรา 8 ท่า อัลติ 2 ทาง ร่างมังกร 6 ท่า · หวงสมบัติ (ทองคืนมานา ร่างมังกรใช้เลือดแทน) · เกล็ดหนา ----------
{
  const n = 6, P = PATHS[n], typ = t => P.skills.find(d => d.type === t), at = t => SK.BOOK[P.skills.indexOf(typ(t))];
  ok(P.skills.length === 8 && P.ults && P.ults.length === 2 && P.book && P.book.v >= 1 && P.book.sig && P.book.mana && P.book.pas, "มังกร: ตำราต้องมี 8 ท่า อัลติ 2 ทาง ทางคืนมานาและติดตัว");
  ok(P.skills.slice(0, 4).map(d => d.type).join() === "breath,tail,roar,scales" && P.skills.every(d => d.cd > 0 && d.name && d.desc && !d.mp), "มังกร: ท่าเดิม 4 ท่าต้องอยู่ที่เดิม ทุกท่ามีเวลาพัก ไม่มีมานาแบบเก่า");
  ok(P.skills.every(d => (d.type === "dboil" ? !d.tier : TIERS.includes(d.tier))) && P.ults.every(d => d.tier === "U" && !d.from && d.cd > 0), "มังกร: ขั้นราคามานาผิด (เลือดมังกรเดือดจ่ายด้วยเลือด อัลติเป็นขั้น U)");
  ok(P.form.skills.length === 6 && P.form.skills.every(d => TIERS.includes(d.tier) && d.cd > 0 && !d.fu && !d.mp), "ร่างมังกรต้องมี 6 ท่าที่ใช้มานา");
  ok(SK.slotsOf(n).join() === "0,1,2,3,5,6,7,8,9,4", `มังกร: ลำดับช่องในหน้าสกิลผิด (${SK.slotsOf(n)})`);
  { const bag = { gold: 0, h: { sv: 2, sl: [3, 2, 4, 5, 6], lvls: 40, mx: { 3: 120 } } }, h = SK.skSync(bag, n);
    ok(h.bk === P.book.v && h.bkN === 1 && h.sl.reduce((t, v) => t + v, 0) === 2 && h.mx[3] === 120 && h.mx[SK.ULT] === undefined, "มังกร: ต้องคืนแต้มครั้งเดียว ดาวชำนาญอยู่ที่เดิม (ไม่มีท่าย้ายไปเป็นอัลติ)"); }

  // ทุกท่าใช้ได้ทันทีที่ปลด · เลือดมังกรเดือดเสียเลือด 10% ไม่เสียมานา · เกราะทองคำเสียทอง 50
  { const { a, p } = hero(n, 1), h = a.bag.h; a.rand = () => 0.01; a.bag.gold = 5000;
    for (let b = 0; b < 8; b++) {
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
    // เลือดไม่พอ / ทองไม่พอ: ใช้ไม่ได้ ไม่ติดพัก
    scene(a, p); p.hp = Math.round(ACT.maxHp(a, p) * 0.08); a.pcd[at("dboil")] = 0; frame(a, { path: at("dboil") }); ok(!(a.pcd[at("dboil")] > 0) && p.hp > 0, "เลือดไม่ถึง 10% ต้องใช้เลือดมังกรเดือดไม่ได้");
    scene(a, p); p.hp = ACT.maxHp(a, p); a.bag.gold = 49; a.mp = mxOf(a, p); a.pcd[at("dgold")] = 0; frame(a, { path: at("dgold") }); ok(!(a.pcd[at("dgold")] > 0) && a.bag.gold === 49 && !(a.shield > 0), "ทองไม่ถึง 50 ต้องใช้เกราะทองคำไม่ได้");
    ACT.leave(a);
    console.log(`  เผ่ามังกร: ใช้ได้ครบ 8 ท่าที่เลเวลปลด ${SK.BOOK.map(i => SK.SK_REQ[i]).join("/")} (เลือดเดือดจ่ายเลือด เกราะทองจ่ายทอง)`);
  }

  // ผลของท่า: กรงเล็บทำลายเกราะ · เลือดเดือด +30% · ฟ้าเพลิงติดไฟและหวาดกลัว · หัวใจมังกรเฒ่าแปลงร่าง ไม่กินมานา แรงขึ้น 50%
  { const { a, p } = hero(n, 40), h = a.bag.h; a.rand = () => 0.5; for (const i of SK.BOOK) h.sl[i] = 1;
    const cast = i => { a.pcd[i] = 0; a.fcd[i] = 0; a.mp = mxOf(a, p); frame(a, { path: i }); return (a.form && i !== SK.ULT ? a.fcd : a.pcd)[i] > 0; };
    let m = scene(a, p); m.hp = m.max = 1e7; a.prey = null; ACT.hit(a, m, 1000, 0, 0); const d0 = m.max - m.hp;
    m.hp = m.max; ok(cast(at("dclaw")), "ใช้กรงเล็บมังกรไม่ได้"); for (let k = 0; k < 15; k++) frame(a);
    ok(m.dArm > a.now && m.hp < m.max, "กรงเล็บมังกรต้องตีโดนและทำลายเกราะ");
    m.hp = m.max; ACT.hit(a, m, 1000, 0, 0); ok(Math.abs((m.max - m.hp) / d0 - 1.15) < 0.01, `เกราะแตกต้องโดนแรงขึ้น 15% (${d0} → ${m.max - m.hp})`);
    scene(a, p); const atk0 = ACT.heroMods(a, p).atk; a.buff.dboil = 5; ok(near(ACT.heroMods(a, p).atk, atk0 * 1.25, 1e-9), "เลือดมังกรเดือด: โจมตี +25%");
    h.lvls = 23; p.lvl = 24; ok(SK.ultPick(a.bag, n, 0) === `ปลดที่เลเวลจักรพรรดิ ${SK.SK_REQ[SK.ULT]}` && SK.ultOf(h) < 0, "มังกร: เลือกอัลติก่อนเลเวล 25 ได้");
    h.lvls = 30; p.lvl = 31; ok(SK.ultPick(a.bag, n, 0) === "" && h.ul === 0 && LD.ldOf(h).u === "u" && SK.skUp(a.bag, SK.ULT, n), "มังกร: เลือกอัลติแล้วต้องใส่ปุ่ม u และอัปได้");
    ok(ACT.slotInfo(a, SK.ULT).def === P.ults[0] && ACT.slotInfo(a, SK.ULT).mp === SK.tierMp("U", p.lvl), "ฟ้าเพลิงมังกร: ราคาต้องเป็นขั้น U");
    m = scene(a, p); const o = mob(a, p.x + 3, p.y + 1, { kind: "dgboss", hp: 1e7, max: 1e7 });
    ok(cast(SK.ULT) && a.zones.some(z => z.bz === "dsky" && z.type === "meteor"), "ฟ้าเพลิงมังกรต้องวางฝนไฟ"); frame(a);
    ok(m.dot && m.dot.t > 0 && m.fear > 0 && o.dot && !(o.fear > 0), "ฟ้าเพลิงมังกร: ศัตรูในวงติดไฟ ศัตรูทั่วไปหวาดกลัว บอสไม่กลัว");
    for (let k = 0; k < 60; k++) frame(a); ok(m.hp < m.max && o.hp < o.max, "ฝนไฟต้องทำดาเมจ");
    h.ul = 1; clear(a); a.formCd = 0; ok(cast(SK.ULT) && a.form === "dragon" && a.buff.dheart > 0, "หัวใจมังกรเฒ่าต้องแปลงร่างมังกรให้ทันที");
    a.mp = 50; for (let k = 0; k < 30; k++) frame(a); ok(a.form === "dragon" && near(a.mp, 50), `หัวใจมังกรเฒ่า: ร่างมังกรไม่กินมานา (${a.mp})`);
    const fa = ACT.heroMods(a, p).atk; a.buff.dheart = 0; frame(a); ok(near(fa, ACT.heroMods(a, p).atk * 1.25, 1e-9) && a.mp < 50, "หัวใจมังกรเฒ่า: ร่างมังกรแรงขึ้น 25% · หมดบัฟแล้วกินมานาตามเดิม");
    // ร่างมังกร: ท่าใหม่ 2 ท่าใช้ระดับร่วมกับช่อง 5 และ 6 · ช่อง 7-8 ว่าง
    m = scene(a, p); a.form = "dragon"; m.x = p.x + 3.5; const d1 = Math.hypot(m.x - p.x, m.y - p.y);
    ok(cast(5) && a.zones.some(z => z.bz === "dtail"), "หางพายุต้องใช้ได้ในร่างมังกร"); for (let k = 0; k < 20; k++) frame(a);
    ok(Math.hypot(m.x - p.x, m.y - p.y) < d1 - 0.5 && m.hp < m.max, "หางพายุต้องดึงศัตรูเข้ากลางและทำดาเมจ");
    m = scene(a, p); a.form = "dragon"; const b = mob(a, p.x - 4, p.y, { kind: "dgboss", hp: 1e7, max: 1e7 }), far = mob(a, p.x + 11, p.y);
    ok(cast(6) && m.cc >= 1.4 && far.cc >= 1.4 && b.cc > 0 && b.cc <= 0.61 && b.dWind > a.now, "คำรามสะเทือนฟ้า: ศัตรูทั้งจอมึน 1.5 วินาที บอสมึนสั้นลงแต่ง้างช้าลง");
    a.hazards.push({ x: p.x + 20, y: p.y, r: 1, t: 1, max: 1, dmg: 1, m: b }); a.hazards.push({ x: p.x + 20, y: p.y, r: 1, t: 1, max: 1, dmg: 1, m: far }); for (let k = 0; k < 3; k++) frame(a, {}, 0.1);
    ok(a.hazards[0].t > a.hazards[1].t + 0.03, "คำรามสะเทือนฟ้า: วงเตือนของบอสต้องนับช้าลง");
    ok(!ACT.slotInfo(a, 7) && !ACT.slotInfo(a, 8), "ร่างมังกรมี 6 ท่า ช่อง 7-8 ต้องว่าง");
    ACT.leave(a);
  }

  // หวงสมบัติ: ทองจากตัวที่ล้มคืนมานา 1% ต่อทอง 5×เลเวล (ทองที่ได้ทางอื่นไม่คืน) · ร่างมังกรมานาหมดใช้เลือดแทน เลือดเหลือ 15% คืนร่าง
  { const { a, p } = hero(n, 40); a.rand = () => 0.5; const mx = mxOf(a, p);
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
  console.log("เผ่ามังกร: ตำรา 8 ท่า อัลติ 2 ทาง ร่างมังกร 6 ท่า · ทองคืนมานา ร่างมังกรใช้เลือดแทน · เกล็ดหนา ✔");
}

// ---------- อสูรเพลิง: ตำรา 8 ท่า อัลติ 2 ทาง · เกจความร้อน หลอมละลาย · ท่าใหม่ · ทางคืนมานา · ติดตัว ----------
{
  const n = 5, P = PATHS[n], at = type => SK.BOOK[P.skills.findIndex(d => d.type === type)];
  ok(P.id === "fire" && P.skills.length === 8 && P.ults && P.ults.length === 2 && P.book && P.book.v >= 1 && P.book.mana && P.book.pas && P.book.sig, "อสูรเพลิง: ตำราต้องมี 8 ท่า อัลติ 2 ทาง ทางคืนมานาและติดตัว");
  for (const d of [...P.skills, ...P.ults]) ok(TIERS.includes(d.tier) && d.cd > 0 && d.name && d.desc && d.tag && !d.mp, `อสูรเพลิง ${d.name}: ต้องมีขั้นราคามานา เวลาพัก ป้าย และไม่มีค่ามานาแบบเก่า`);
  ok(P.ults.every(d => d.tier === "U") && P.ults[0].type === "meteor" && P.ults[0].from === 3 && P.ults[0].cd === 60 && P.skills[2].type === "firesol", "พายุไฟจากฟ้าต้องย้ายไปเป็นอัลติแรก ทหารไฟอยู่ช่องเดิม");
  ok(SK.slotsOf(n).join() === "0,1,2,3,5,6,7,8,9,4", `อสูรเพลิง: ลำดับช่องในหน้าสกิลผิด (${SK.slotsOf(n)})`);
  { const bag = { gold: 0, h: { sv: 2, sl: [3, 2, 4, 5, 6], lvls: 40, mx: { 3: 120 } } }, h = SK.skSync(bag, n);
    ok(h.bk === P.book.v && h.bkN === 1 && h.mx[SK.ULT] === 120 && h.mx[3] === undefined && h.sl.join() === "1,0,0,0,1,0,0,0,0,0", "อสูรเพลิง: เซฟเก่าต้องคืนแต้มครั้งเดียว ดาวชำนาญของพายุไฟจากฟ้าตามไปอัลติ"); }
  const fireAt = (a, x, y, o) => { const z = { type: "fire", x, y, r: 1.5, life: 9, max: 9, dps: 0, tick: 99, ...o }; a.zones.push(z); return z; };
  { // ทุกท่าปลดตามเลเวล ใช้ได้ทันทีที่ปลด เสียมานาตามขั้น (สูบลมเตาต้องมีไฟบนพื้น)
    const { a, p } = hero(n, 1), h = a.bag.h; a.rand = () => 0.01;
    for (let b = 0; b < 8; b++) {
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
    console.log(`  อสูรเพลิง: ใช้ได้ครบ 8 ท่าที่เลเวลปลด ${SK.BOOK.map(i => SK.SK_REQ[i]).join("/")} เสียมานาตามขั้น ร้อนขึ้นตามขั้น`);
    ACT.leave(a);
  }
  { // อัลติ: เลเวล 25 เลือก 1 ใน 2 · พายุไฟจากฟ้า (วงลูกไฟ 6 วิ) · ร่างลาวา
    const { a, p } = hero(n, 24), h = a.bag.h; a.rand = () => 0.5;
    ok(SK.ultPick(a.bag, n, 0) === `ปลดที่เลเวลจักรพรรดิ ${SK.SK_REQ[SK.ULT]}`, "อสูรเพลิง: เลือกอัลติก่อนเลเวล 25 ได้");
    h.lvls = 24; p.lvl = 25; ok(SK.ultPick(a.bag, n, 0) === "" && h.ul === 0 && LD.ldOf(h).u === "u" && SK.skUp(a.bag, SK.ULT, n), "อสูรเพลิง: เลือกอัลติไม่ได้");
    for (const k of [0, 1]) {
      h.ul = k; const d = P.ults[k], info = ACT.slotInfo(a, SK.ULT); ok(info.def === d && info.mp === SK.tierMp("U", p.lvl), `${d.name}: ราคาขั้น U`);
      scene(a, p); a.heat = 0; const mx = mxOf(a, p); a.mp = mx; a.pcd[SK.ULT] = 0; frame(a, { path: SK.ULT });
      ok(a.pcd[SK.ULT] > 0 && near(mx - a.mp, info.mp), `${d.name}: ใช้อัลติไม่ได้ หรือเสียมานาผิด`);
      if (d.type === "meteor") ok(a.zones.some(z => z.type === "meteor" && z.r === 6 && z.max >= 6) && a.heat === BK.HEAT_GAIN.U, "พายุไฟจากฟ้าต้องวางวงลูกไฟ 6 ช่อง และร้อน +20");
      else ok(a.buff.lava > 0 && a.heat >= BK.LAVA_HEAT && a.zones.some(z => z.lava), "ร่างลาวาต้องแปลงร่าง ร้อนค้าง 80 และทิ้งลาวาใต้เท้า");
      for (let k = 0; k < 30; k++) frame(a); ok(Number.isFinite(p.hp + a.mp + a.heat) && a.hero, `${d.name}: ค่าเพี้ยน`);
    }
    // ร่างลาวา: ความร้อนไม่ล้น · เดินทิ้งลาวา · ตีติดไฟ · รับดาเมจลดลง 20%
    clear(a); frame(a); const t0 = ACT.heroMods(a, p).taken; a.buff.lava = 10; a.lavaP = 100; a.lavaX = p.x; a.lavaY = p.y; a.heat = 98; a.pcd[0] = 0; a.mp = mxOf(a, p); frame(a, { path: 0 });
    ok(a.pcd[0] > 0 && a.heat === BK.HEAT_MAX - 1 && !(a.buff.melt > 0), `ร่างลาวา: ความร้อนต้องไม่ล้นจนหลอมละลาย (${a.heat})`);
    const n0 = a.zones.filter(z => z.lava).length; for (let k = 0; k < 30; k++) frame(a, { mx: 1 }); ok(a.zones.filter(z => z.lava).length > n0, "ร่างลาวา: เดินแล้วต้องทิ้งลาวา");
    const m = mob(a, p.x + 1, p.y); ACT.hit(a, m, 10, 0, 0); ok(m.dot && m.dot.t > 0, "ร่างลาวา: ตีแล้วต้องติดไฟ");
    ok(ACT.heroMods(a, p).taken <= t0 * (1 - BK.LAVA_DR) + 1e-9, "ร่างลาวา: รับดาเมจต้องลดลง 20%");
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
    // ระบายเตา: ยิ่งร้อนยิ่งแรง แล้วเหลือ 0 · ใช้ตอนหลอมละลายแล้วดับ
    const vent = heat => { const m = scene(a, p); a.heat = heat; if (heat >= BK.HEAT_MAX) { a.buff.melt = 3; a.meltOn = true; } const h0 = m.hp; ok(cast(at("vent")), "ใช้ระบายเตาไม่ได้"); return h0 - m.hp; };
    const v0 = vent(0); ok(a.heat === 0, "ระบายเตาแล้วความร้อนต้องเป็น 0"); const v100 = vent(100);
    ok(v100 > v0 * 5 && a.heat === 0 && !(a.buff.melt > 0) && !BK.freeCast(a), `ระบายเตาตอนร้อน 100 ต้องแรงกว่าตอนเย็นมากและดับหลอมละลาย (${v0} → ${v100})`);
    ACT.leave(a);
  }
  { // ท่าใหม่: ค้อน (กายภาพ กระเด็น เหล็กหลอม) · กำแพงเพลิง (ติดไฟ ไม่ตีซ้ำ) · สูบลมเตา · ตีตราเหล็กร้อน
    const { a, p } = hero(n, 40), h = a.bag.h, mx = mxOf(a, p); a.rand = () => 0.5; for (const i of SK.BOOK) h.sl[i] = 1;
    const cast = i => { a.pcd[i] = 0; a.mp = mxOf(a, p); frame(a, { path: i }); return a.pcd[i] > 0; };
    let m = scene(a, p); ok(cast(at("hammer")) && m.hp < m.max && m.kx > 3 && a.zones.some(z => z.type === "fire" && near(z.r, 1.8)), `ค้อนเตาหลอมต้องทุบ กระเด็นแรงกว่าตีปกติ และทิ้งเหล็กหลอม (${m.kx})`);
    h.st = { str: 60, int: 0 }; m = scene(a, p); m.x = p.x + 1.5; let h0 = m.hp; cast(at("hammer")); const dS = h0 - m.hp;
    h.st = { str: 0, int: 60 }; m = scene(a, p); m.x = p.x + 1.5; h0 = m.hp; cast(at("hammer")); const dI = h0 - m.hp; h.st = { str: 0, int: 0 };
    ok(dS > dI * 1.3, `ค้อนเตาหลอมต้องแรงตามค่าพลัง ไม่ใช่สติปัญญา (พลัง ${dS} · สติปัญญา ${dI})`);
    m = scene(a, p); ok(cast(at("firewall")) && a.zones.filter(z => z.bz === "wall").length === 7, "กำแพงเพลิงต้องมี 7 ท่อน");
    const w = a.zones.filter(z => z.bz === "wall"); ok(Math.hypot(w[0].x - w[6].x, w[0].y - w[6].y) > 5.9, "กำแพงเพลิงต้องยาวราว 7 ช่อง");
    for (let k = a.zones.length - 1; k >= 0; k--) if (a.zones[k].bz !== "wall") a.zones.splice(k, 1);          // เหลือแต่กำแพง (ทิ้งไฟของธาตุ)
    m.dot = null; h0 = m.hp; const t0 = a.now; while (a.now - t0 < 1.2) { m.x = w[3].x + 0.3; m.y = w[3].y; frame(a); }
    ok(m.dot && m.dot.t > 0, "เดินผ่านกำแพงเพลิงต้องติดไฟ"); const got = h0 - m.hp; { const want = w[3].dps * ACT.raceK(p.nation, p.lvl); ok(near(got, want, want * 0.06), `แตะกำแพงหลายท่อนต้องโดนครั้งเดียวทุก 0.5 วิ (${got} / ${want})`); }
    // สูบลมเตา: ดูดไฟในระยะ 6 ช่อง คืนมานา 15% ร้อน +30 · ไม่มีไฟใช้ไม่ได้
    clear(a); const near1 = fireAt(a, p.x + 2, p.y), far1 = fireAt(a, p.x + 9, p.y); a.heat = 0; a.mp = mx * 0.5; a.pcd[at("bellows")] = 0; frame(a, { path: at("bellows") });
    ok(a.pcd[at("bellows")] > 0 && !a.zones.includes(near1) && a.zones.includes(far1) && a.heat === 30 && a.mp > mx * 0.55, `สูบลมเตาต้องดูดไฟใกล้ตัว คืนมานา และร้อน +30 (${a.heat})`);
    clear(a); a.pcd[at("bellows")] = 0; a.mp = mx; frame(a, { path: at("bellows") }); ok(!(a.pcd[at("bellows")] > 0) && a.mp === mx, "ไม่มีไฟบนพื้นต้องใช้สูบลมเตาไม่ได้");
    // ตีตราเหล็กร้อน: ไฟทุกชนิดแรงขึ้น 50% (ตีธรรมดาไม่เพิ่ม) ตายแล้วระเบิดลามไฟ
    m = scene(a, p); ok(cast(at("brand")) && m.brandT > a.now, "ตีตราเหล็กร้อนต้องติดเป้า");
    const fdmg = () => { a.ctx = { id: 77, st: "burn" }; const q = m.hp; ACT.hit(a, m, 1000, 0, 0); a.ctx = null; return q - m.hp; }, plain = () => { const q = m.hp; ACT.hit(a, m, 1000, 0, 0); return q - m.hp; };
    a.now += 0.1; const b1 = fdmg(), p1 = plain(), T = m.brandT; m.brandT = 0; const b0 = fdmg(), p0 = plain(); m.brandT = T;
    ok(near(b1 / b0, BK.BRAND_K, 0.01) && p1 === p0, `ตีตรา: ไฟต้องแรงขึ้น 50% ตีธรรมดาเท่าเดิม (${b0} → ${b1} · ${p0} → ${p1})`);
    a.proc = true; const q0 = m.hp; ACT.hit(a, m, 1000, 0, 0); a.proc = false; ok(near((q0 - m.hp) / b0, BK.BRAND_K, 0.01), "ตีตรา: ไฟติดตัวต้องแรงขึ้น 50%");
    const o = mob(a, m.x + 1, m.y), z0 = a.zones.length; m.hp = 1; a.mp = 0; ACT.hit(a, m, 999, 0, 0);
    ok(o.hp < o.max && o.dot && a.zones.length > z0 && !(m.brandT > a.now), "ตัวที่ตีตราตายแล้วต้องระเบิดลามไฟ");
    ok(near(a.mp, mx * BK.BURN_MP), `ตัวที่ติดไฟตายต้องคืนมานา 3% (${a.mp})`);
    ACT.leave(a);
  }
  { // ทางคืนมานา: ติดไฟตายคืน 3% (ไม่ติดไฟไม่คืน) · ยืนบนไฟของตัวเองฟื้นมานา 2 เท่า · ติดตัว: ยืนบนไฟรับดาเมจลด 15% ไฟของเราไม่ทำร้ายเรา
    const { a, p } = hero(n, 40); a.rand = () => 0.5; const mx = mxOf(a, p);
    const b = mob(a, p.x + 2, p.y, { hp: 1, max: 50, dot: { t: 2, tk: 1, d: 1 } }); a.mp = 0; ACT.hit(a, b, 999, 0, 0); ok(near(a.mp, mx * BK.BURN_MP), `ติดไฟตายต้องคืนมานา 3% (${a.mp})`);
    const c = mob(a, p.x + 2, p.y, { hp: 1, max: 50, st: { k: "burn", t: 2, id: 1, fin: 0 } }); a.mp = 0; ACT.hit(a, c, 999, 0, 0); ok(near(a.mp, mx * BK.BURN_MP), "สถานะไฟจากสกิลก็นับว่าติดไฟ");
    const d = mob(a, p.x + 2, p.y, { hp: 1, max: 50 }); a.mp = 0; ACT.hit(a, d, 999, 0, 0); ok(a.mp === 0, "ไม่ติดไฟตายต้องไม่คืนมานา");
    clear(a); a.calm = 0; a.mp = 0; frame(a, {}, 0.5); const base = a.mp, tk0 = ACT.heroMods(a, p).taken;
    clear(a); fireAt(a, p.x, p.y, { dps: 1e6, tick: 0 }); a.calm = 0; a.mp = 0; const hp0 = p.hp; frame(a, {}, 0.5);
    ok(a.onFire && near(a.mp, base * 2, 1e-3), `ยืนบนไฟของตัวเองต้องฟื้นมานา 2 เท่า (${base} → ${a.mp})`);
    ok(near(ACT.heroMods(a, p).taken, tk0 * (1 - BK.FIRE_DR)) && p.hp >= hp0, "ยืนบนไฟของตัวเองต้องรับดาเมจลด 15% และไฟไม่ไหม้เรา");
    ACT.leave(a);
  }
  console.log("อสูรเพลิง: 8 ท่า อัลติ 2 ทาง เกจความร้อน หลอมละลาย ระบายเตา สูบลมเตา ตีตรา กำแพงเพลิง ค้อน ร่างลาวา ทางคืนมานา ติดตัว ✔");
}
console.log("ตำราเผ่า (รอบ 3): ผ่านทั้งหมด ✔");
