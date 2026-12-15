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
  if (key) { const it = key[0] === "v" || key[0] === "s" ? makeGear(Math.random, 77, key[0] === "s" ? 12 : 0, 2, 5, 4, +key[1]) : makeLegend(key, 77, 5)[0]; it.wl = 10; a.bag.eq.weapon = it; if (key === "L04") { const o = makeLegend(key, 78, 5)[1]; if (o) a.bag.eq.off = o; } }
  ACT.enter(a, p); a.mp = 9999; p.hp = ACT.maxHp(a, p); a.spawnIn = 1e9; return { a, p };
};
const mob = (a, p, dx, extra = {}) => { const m = { id: a.nextId++, kind: "golem", lvl: 1, x: p.x + dx, y: p.y, hp: 1e7, max: 1e7, dmg: 0, cd: 9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, ...extra }; a.monsters.push(m); return m; };
const run = (a, t, inp) => { for (let k = 0; k < t / 0.05; k++) { ACT.update(a, 0.05, k === 0 ? I(inp) : I()); if (!a.hero) break; } };
const prime = (a, key, m) => { const S = a.ss || (ACT.swGauge(a), a.ss); S.blood = 100; S.heat = 100; if (key === "s2") m.kn = 2; if (key === "s4") { m.bleed = 4; m.bl = 2; m.bleedD = 1; } if (key === "v0") S.chip = 5; if (key === "v3") { m.dp = 2; m.dpT = a.now + 20; } if (key === "L04") { m.vn = 6; m.vnT = a.now + 20; } };

// 1) ทุกชุด ทุกท่า: ใช้ได้ ไม่พัง ทำดาเมจ (หรือมีผลของท่า)
for (const key of SW.SET_IDS) {
  { const { a } = setup(key); ok(SW.ssKey(a) === key, `${key}: ถือแล้วต้องได้ชุดท่าของดาบ (ได้ ${SW.ssKey(a)})`); ACT.leave(a); }
  for (let j = 1; j <= 4; j++) {
    const { a, p } = setup(key), m = mob(a, p, 1.3), d = SW.SETS[key].sk[j - 1]; run(a, 0.05, {}); prime(a, key, m);
    const w = ACT.wslot(a, j); ok(w && w.def.name === d.name && w.open, `${key} ท่า ${j}: ปุ่มต้องเป็น ${d.name} และเปิดอยู่`);
    if (d.pas) { ok(!ACT.update(a, 0.05, I({ wsk: j })) && a.hero, `${key} ท่า ${j} ติดตัว`); ACT.leave(a); continue; }
    run(a, d.ch ? 2.6 : 0.4, { wsk: j }); if (d.x === "form" || d.x === "petal" || d.kind === "stealth") run(a, 0.6, { attack: true });
    run(a, 2.6, {});
    const dealt = 1e7 - m.hp, fx = d.x === "form" || d.x === "veil" || d.x === "guard" || d.x === "dark" || d.x === "statue" || d.x === "smoke" || d.kind === "stealth";
    ok(a.hero && Number.isFinite(p.x) && Number.isFinite(p.hp) && Number.isFinite(m.hp), `${key} ท่า ${j} ${d.name}: ค่าพัง`);
    ok(a.wcd[key][j - 1] > 0 || d.re || d.cd < 3, `${key} ท่า ${j} ${d.name}: ต้องติดคูลดาวน์ (${a.wcd[key][j - 1]})`);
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
{ const { a, p } = setup("v0"), m = mob(a, p, 1.2); run(a, 0.05, {}); a.ss || ACT.swGauge(a); run(a, 0.5, { wsk: 3 }); ok(a.ss.chip === 1 && m.shT > a.now, `ฟาดสันดาบได้รอยบิ่นและทำลายเกราะ (${a.ss.chip})`);
  run(a, 0.3, { wsk: 4 }); ok(a.ss.chip === 1 && !(a.ss.brkT > a.now), "รอยบิ่นไม่ครบ ใช้ท่าพิเศษไม่ได้"); a.ss.chip = 5; run(a, 0.6, { wsk: 4 }); ok(a.ss.chip === 0 && a.ss.brkT > a.now, "ท่าพิเศษ: ดาบหัก รอยบิ่นเป็น 0");
  run(a, 6.5, {}); ok(!a.ss.brkT, "ครบ 6 วินาทีดาบซ่อมกลับ"); ACT.leave(a); }
{ const { a, p } = setup("v0"), m = mob(a, p, 1.2); run(a, 0.5, { wsk: 1 }); ok(m.bleed > 0, "ฟันเฉียงติดเลือดไหล"); run(a, 0.05, { wsk: 2 }); const c0 = a.ss.chip, T = { say() {}, power: () => 10, hit: (a, x, d) => { x.hp -= d; } };
  ok(SW.ssHurt(a, m, 50, T) === 0 && a.ss.chip === c0 + 1 && m.hp < 1e7 - 9, `รับดาบสำเร็จ: ไม่เสียเลือด ได้รอยบิ่น และสวน (${c0}->${a.ss.chip})`); ok(SW.ssHurt(a, m, 50, T) === 50, "หมดช่วงรับดาบแล้วโดนตามปกติ"); ACT.leave(a); }
{ const { a, p } = setup("v1"), m = mob(a, p, 3); run(a, 0.05, {}); run(a, 0.3, { wsk: 3 }); ok(a.ss.pl && m.hp < 1e7, "ขว้างดาบ: โดนเป้าแล้วดาบปักพื้น");
  run(a, 0.05, { wsk: 1 }); ok(a.wcd.v1[0] <= 0, "ดาบไม่อยู่ในมือ ใช้ท่าอื่นไม่ได้"); const q = a.ss.pl; ok(q.x - p.x < 5, `ดาบปักที่ตัวที่โดน ไม่ใช่สุดระยะ (${(q.x - p.x).toFixed(1)})`); m.x = q.x + 1; m.y = q.y; const h0 = m.hp; p.x = q.x; p.y = q.y; run(a, 0.6, {}); ok(!a.ss.pl && m.hp < h0, "เดินถึงดาบแล้วถอน ฟันเสยรอบดาบ");
  run(a, 0.3, { wsk: 3 }); run(a, 6.5, {}); ok(!a.ss.pl, "ไม่ถอนภายใน 6 วินาที ดาบกลับมือเอง"); ACT.leave(a); }
{ const { a, p } = setup("v2"), m = mob(a, p, 1.2), o = mob(a, p, 2.5, { kind: "slime" }), o2 = mob(a, p, 1.2, { kind: "slime" }); o2.y += 2; run(a, 0.4, { wsk: 1 }); ok(a.ss.lc === 10 && o.hp < o.max, `ฟันสายฟ้าได้ประจุ 10 และสายฟ้ากระโดด (${a.ss.lc})`); a.ss.lc = 100; a.wcd = {}; a.mp = 999; m.x = p.x + 1.2; m.y = p.y; const h0 = m.hp; let said = 0; run(a, 0.4, { wsk: 1 }); ok(a.ss.lc < 50, `ประจุเต็มแล้วต้องปล่อยอัสนีเต็มพิกัด (${a.ss.lc})`); ACT.leave(a); }
{ const { a, p } = setup("v2"), ms = [3, 4, 5].map(d => mob(a, p, d, { kind: "slime" })); run(a, 0.6, { wsk: 3 }); ok(ms.every(m => m.hp < m.max), "เรียกอัสนีต้องผ่าครบ 3 ตัว"); a.wcd = {}; a.mp = 999; const far = mob(a, p, 4.5, { kind: "slime" }); far.y = p.y; const h = far.hp; run(a, 0.3, { wsk: 2 }); ok(far.hp < h, "แทงทะลวงฟ้าต้องโดนตัวที่อยู่ในแนว 4.5 ช่อง"); ACT.leave(a); }
{ const { a, p } = setup("v2"), m = mob(a, p, 3, { kind: "slime" }); prime(a, "v2", m); run(a, 0.3, { wsk: 4 }); const h = m.hp; run(a, 2, {}); ok(m.hp < h && SW.ssGauge(a).v === 100, "ราชาแห่งพายุต้องผ่าศัตรูรอบตัวและประจุเต็ม"); ACT.leave(a); }
{ const { a, p } = setup("v3"), m = mob(a, p, 1.2); run(a, 0.3, { wsk: 1 }); ok(a.ss.kw === 14, `เขี้ยวมังกรคู่ต้องได้โทสะ 14 (${a.ss.kw})`); a.wcd = {}; a.mp = 999; const far = mob(a, p, 3.5, { kind: "slime" }), side = mob(a, p, 0, { kind: "slime" }); side.y = p.y + 3.5; m.x = p.x + 30; run(a, 0.3, { wsk: 2 }); ok(far.hp < far.max && far.kbT > a.now && side.hp === side.max, "ลมหายใจมังกรต้องโดนตัวหน้าและไหม้ ไม่โดนตัวข้าง"); ACT.leave(a); }
{ const { a, p } = setup("v3"), m = mob(a, p, 3, { kind: "slime", dmg: 100 }); run(a, 0.3, { wsk: 3 }); ok(m.fearT > a.now && m.slow > 0 && a.ss.kw >= 20, "คำรามมังกรต้องทำให้กลัวและได้โทสะ"); const T = { say: () => {}, maxHp: () => 1e4, power: () => 10, hit: () => {} }; ok(SW.ssHurt(a, m, 100, T) === 75, "ศัตรูที่กลัวตีเบาลง 25%"); ACT.leave(a); }
{ const one = kw => { const { a, p } = setup("v3"), m = mob(a, p, 2); prime(a, "v3", m); a.ss.kw = kw; a.ss.kwT = 1e9; a.rand = () => 0.5; run(a, 0.8, { wsk: 4 }); const r = 1e7 - m.hp, left = a.ss.kw; ACT.leave(a); return [r, left]; }; const [d0] = one(0), [d1, l1] = one(100); ok(d1 > d0 * 1.6 && l1 < 30, `โทสะคามิช: โทสะเต็มต้องแรงเกือบ 2 เท่าและใช้โทสะหมด (${d0} → ${d1})`); }
{ const { a, p } = setup("v4"), m = mob(a, p, 1.2); run(a, 0.3, { wsk: 1 }); ok(m.am === 2 && m.amT > a.now && SW.ssGauge(a).v === 2, `เขี้ยวราชามังกรต้องประทับตรา 2 ชั้น (${m.am})`); a.wcd = {}; a.mp = 999; const far = mob(a, p, 5, { kind: "slime" }), side = mob(a, p, 0, { kind: "slime" }); side.y = p.y + 3; run(a, 0.3, { wsk: 2 }); ok(far.hp < far.max && far.abT > a.now && far.am === 1 && side.hp === side.max && m.am === 3, "เปลวไฟทำลายล้างต้องทะลุแนว ไหม้ และเพิ่มตรา ไม่โดนตัวข้าง");
  a.wcd = {}; a.mp = 999; run(a, 0.3, { wsk: 3 }); ok(m.am === 4 && side.hp < side.max && side.slow > 0, `ปีกราชามังกรต้องโดนรอบตัวและเพิ่มตรา (${m.am})`); a.wcd = {}; a.mp = 999; m.x = p.x + 1.2; m.y = p.y; run(a, 0.3, { wsk: 1 }); ok(m.am === 5 && m.abT > a.now, "ตราครบ 5 ชั้นต้องไหม้"); ACT.leave(a); }
{ const one = n => { const { a, p } = setup("v4"), m = mob(a, p, 2); a.ss = a.ss || (ACT.swGauge(a), a.ss); m.am = n; m.amT = 1e9; a.rand = () => 0.5; run(a, 0.8, { wsk: 4 }); const r = 1e7 - m.hp, left = m.am; ACT.leave(a); return [r, left]; }; const [d0] = one(0), [d1, l1] = one(5); ok(d1 > d0 * 3 && l1 === 0, `ราชาแห่งการทำลาย: ตรา 5 ชั้นต้องแรงกว่า 3 เท่าและตราหมด (${d0} → ${d1})`); }
{ const { a, p } = setup("L02"), m = mob(a, p, 1.2); p.hp = 5; run(a, 0.3, { wsk: 1 }); ok(p.hp >= 1 && a.hero, "ท่าจ่ายเลือดต้องไม่ฆ่าผู้กล้า"); ACT.leave(a); }
{ const { a, p } = setup("L04"), m = mob(a, p, 1.2); run(a, 1.5, { wsk: 1 }); ok(m.vn >= 4, `เขี้ยวรัวเพิ่มพิษ (${m.vn})`); ACT.leave(a); }
{ const { a, p } = setup("L05"), m = mob(a, p, 1.2); for (let i = 0; i < 8; i++) run(a, 0.5, { attack: true }); ok(m.frozen > 0 || m.cold > 0, "ฟันแล้วเป้าต้องเย็น/แข็ง"); ACT.leave(a); }
{ const { a, p } = setup("L06"); run(a, 2.5, {}); ok(a.ss.silent === true, "ไม่มีศัตรู 2 วินาทีต้องได้เงียบ"); ACT.leave(a); }
{ const { a, p } = setup("s0"), m = mob(a, p, 1.2); run(a, 0.05, {}); a.ss.vd = 1; run(a, 0.4, { wsk: 1 }); ok(a.ss.vd === 0 && m.pzT > a.now && m.bleed > 0, `เขี้ยวกัดใช้ 1 โด๊ส อัมพาตและเลือดไหล (${a.ss.vd})`);
  a.wcd.s0[0] = 0; m.pzT = 0; m.cc = 0; run(a, 0.4, { wsk: 1 }); ok(!(m.pzT > a.now), "โด๊สหมด ไม่อัมพาต"); run(a, 4.2, {}); ok(a.ss.vd === 1, "ต่อมพิษงอกคืนทุก 4 วินาที");
  m.pzT = 0; m.bleed = 3; run(a, 0.3, { wsk: 3 }); ok(m.pzT > a.now, "ไอพิษพ่น: ตัวที่เลือดไหลอัมพาต"); ACT.leave(a); }
{ const { a, p } = setup("s1"), m = mob(a, p, 1.2), o = mob(a, p, 1.2, { kind: "slime" }); o.y += 9; run(a, 0.6, { wsk: 1 }); ok(m.gp === 2 && !(m.gpT > a.now), `แทงร่องเกราะใส่โกเลมต้องได้ 2 ชั้น (${m.gp})`); a.wcd = {}; a.mp = 999; run(a, 0.6, { wsk: 1 }); ok(m.gpT > a.now && m.shK === 0.3 && m.gp === 0, "ครบ 3 ชั้นเกราะต้องแตก"); const g = SW.ssGauge(a); ok(g.v === 3, "เกจต้องเต็มตอนเกราะแตก"); ACT.leave(a); }
{ const { a, p } = setup("s1"), m = mob(a, p, 1.2, { kind: "slime" }); run(a, 0.6, { wsk: 1 }); ok(m.gp === 1, `แทงร่องเกราะใส่ตัวไม่มีเกราะได้ 1 ชั้น (${m.gp})`); a.wcd = {}; a.mp = 999; run(a, 0.6, { wsk: 3 }); ok(m.gp === 2 && m.slow > 0, `ตัดสายรัดต้องเจาะเพิ่ม 1 ชั้นและช้าลง (${m.gp})`); m.gpT = 0; m.gp = 0; m.gpE = 0; m.shT = 0; run(a, 1, { attack: true }); ok(!(m.gp > 0), "ฟันปกติไม่เจาะรอยแยก"); ACT.leave(a); }
{ const one = brk => { const { a, p } = setup("s1"), m = mob(a, p, 1.2, { kind: "slime" }); prime(a, "s1", m); if (brk) { m.gpT = 1e9; } a.rand = () => 0.5; run(a, 0.8, { wsk: 4 }); const r = 1e7 - m.hp; const b = m.gpT > a.now; ACT.leave(a); return [r, b]; }; const [d0, b0] = one(0), [d1] = one(1); ok(b0, "ปลิดอัศวินต้องทำให้เกราะแตกทันที"); ok(d1 > d0 * 1.5, `ปลิดอัศวินใส่เกราะแตกต้องแรงขึ้นมาก (${d0} → ${d1})`); }
{ const { a, p } = setup("s2"), m = mob(a, p, 1.2); run(a, 0.3, { wsk: 1 }); ok(a.ss.es === 2 && m.icT > a.now && m.slow > 0, `ฟันเกล็ดน้ำแข็งต้องได้ 2 ชั้นและหนาวสั่น (${a.ss.es})`); for (let k = 0; k < 8; k++) { m.x = p.x + 1.1; m.y = p.y; run(a, 0.3, { attack: true }); } ok(a.ss.es === 5 && SW.ssGauge(a).v === 5, `ตีต่อเนื่องต้องเต็ม 5 ชั้น (${a.ss.es})`); const M5 = { speed: 1, atkSpd: 1 }; SW.ssMods(a, M5); ok(M5.speed > 1.2 && M5.atkSpd > 1.2, "5 ชั้นต้องเร็วขึ้น"); m.x = p.x + 30; run(a, 3, {}); ok(a.ss.es === 0, "ไม่ตี 2.5 วินาทีชั้นต้องหาย"); ACT.leave(a); }
{ const { a, p } = setup("s2"), m = mob(a, p, 4, { kind: "slime" }); const x0 = p.x; a.ss = a.ss || (ACT.swGauge(a), a.ss); a.ss.es = 5; a.ss.esT = a.now + 9; a.rand = () => 0.99; run(a, 0.3, { wsk: 2 }); ok(p.x > m.x && p.x - x0 > 4, `ก้าวหิมะต้องโผล่หลังเป้า (${(p.x - x0).toFixed(1)})`); ACT.leave(a); }
{ const { a, p } = setup("s2"); prime(a, "s2", mob(a, p, 1.2)); run(a, 0.3, { wsk: 4 }); ok(a.buff.stealth > 0 && SW.ssGauge(a).v === 5, "ล่องหนของบารูกาต้องล่องหนและความเร็วเต็ม"); ACT.leave(a); }
{ const { a, p } = setup("s3"), m = mob(a, p, 1.2); run(a, 0.4, { wsk: 1 }); ok(a.ss.rs === 2, `ฟันคู่ไขว้ต้องได้แรงสอดประสาน 2 (${a.ss.rs})`); a.ss.rs = 6; a.ss.rsT = a.now + 3; a.wcd = {}; a.mp = 999; m.x = p.x + 1.2; m.y = p.y; const evs = []; for (let k = 0; k < 10; k++) { run(a, 0.05, k ? {} : { wsk: 1 }); evs.push(...a.events.map(e => e.type)); } ok(a.ss.rs < 6 && evs.includes("dxecho"), `ครบ 6 ต้องมีเงามีดฟันซ้ำแล้วเริ่มนับใหม่ (${a.ss.rs})`); m.x = p.x + 40; run(a, 4.5, {}); ok(SW.ssGauge(a).v === 0, "ไม่ตี 4 วินาทีต้องหาย"); ACT.leave(a); }
{ const { a, p } = setup("s3"), m = mob(a, p, 1.2); run(a, 0.4, { wsk: 3 }); ok(m.bleed > 0 && m.dbT > a.now, "วงเพลิงทมิฬต้องไหม้"); ACT.leave(a); }
{ const one = ult => { const { a, p } = setup("s3"), m = mob(a, p, 1.2); prime(a, "s3", m); a.rand = () => 0.5; if (ult) { run(a, 0.5, { wsk: 4 }); a.wcd = {}; a.mp = 999; } const h = m.hp; run(a, 0.6, { wsk: 1 }); const r = h - m.hp, g = SW.ssGauge(a).v; ACT.leave(a); return [r, g]; }; const [d0] = one(0), [d1, g1] = one(1); ok(g1 === 6 && d1 > d0 * 1.4, `สองเป็นหนึ่ง: เกจเต็มและทุกท่ามีเงามีด (${d0} → ${d1})`); }
{ const { a, p } = setup("s4"), m = mob(a, p, 1.2); run(a, 0.5, { wsk: 1 }); ok(m.bl === 2 && m.bleed > 0, `กรีดเปิดแผลซ้อนชั้น (${m.bl})`); run(a, 0.3, { wsk: 2 }); ok(!m.bl && a.ss.fz >= 15, `ฉีกแผลล้างชั้นและได้ความกระหาย (${a.ss.fz})`); ACT.leave(a); }
{ const { a, p } = setup("s4"), m = mob(a, p, 3, { hp: 5, max: 1000 }); run(a, 0.3, { wsk: 3 }); ok(!(a.wcd.s4[2] > 0), "กระโจนเหยื่อฆ่าได้ต้องไม่ติดพัก"); ACT.leave(a); }
{ const one = dual => { const { a, p } = setup("s0"), m = mob(a, p, 1.2); if (dual) { p.cls = "assassin"; a.bag.eq.off = makeGear(Math.random, 79, 12, 2, 5, 4, 0); } a.rand = () => 0.5; run(a, 1, { wsk: 1 }); const r = 1e7 - m.hp; ACT.leave(a); return r; }; const s1 = one(0), s2 = one(1); console.log("มือเดียว/สองมือ:", s1, s2); }
// 5) แรงรวม: หมุนท่า + ฟันปกติ เทียบกับฟันปกติอย่างเดียวของดาบเล่มเดียวกัน (ชุดเดิม WSK.sword ได้ราว 1.7 เท่า)
const dps = (key, skills) => { const { a, p } = setup(key), m = mob(a, p, 1.3, { kind: "orc" }); let sd = 7; a.rand = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let t = 0; t < 20 / 0.05; t++) { p.hp = ACT.maxHp(a, p); a.mp = 9999; if (Math.hypot(p.x - p._tx, p.y - p._ty) > 3) { p.x = p._tx; p.y = p._ty; } m.x = p.x + 1.3; m.y = p.y; let w = 0; if (skills) for (let j = 1; j <= 4; j++) { const q = ACT.wslot(a, j); if (q && q.open && q.cd <= 0 && !q.lack && !q.def.pas) { w = j; break; } } if (a.ss && a.ss.chg) w = 0; ACT.update(a, 0.05, I({ wsk: w, attack: true })); }
  ACT.leave(a); return Math.round((1e7 - m.hp) / 20); };
for (const key of [null, ...SW.SET_IDS]) { const b = dps(key, 0), d = dps(key, 1), r = d / b; console.log(`DPS ${key || "ชุดเดิม"} ${key ? SW.SETS[key].name : ""}: ฟันปกติ ${b} · หมุนท่า ${d} (${r.toFixed(2)}x)`); ok(r > 1.4 && r < 2.4, `${key}: หมุนท่าต้องได้ 1.4–2.4 เท่าของฟันปกติ (${r.toFixed(2)})`); }
console.log(fail ? `ล้มเหลว ${fail} ข้อ` : "sword7: ผ่านทั้งหมด"); process.exit(fail ? 1 : 0);
