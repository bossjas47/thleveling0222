// ความเหนื่อยและร่างกาย
import * as ACT from "../src/action.js";
import * as BD from "../src/body.js";
BD.FAT.on = true;      // เกมจริงปิดระบบความเหนื่อยแล้ว ชุดนี้ยังตรวจสูตรเดิมไว้เผื่อเปิดกลับ
import { createSim } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const s = createSim(generateWorld()), inp = (o = {}) => ({ mx: 0, my: 0, attack: false, skill: false, potion: false, path: -1, ...o });
const mk = (fat = true) => { const a = ACT.createAction(s); const p = s.people.find(q => q.alive && q.nation === 5); p.cls = "sword"; p.lvl = 30; p.xp = 0; a.onSlay = () => {}; ACT.enter(a, p); { const n = s.world.n, T = s.world.tile, open = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 24; dx++) { const t = T[(y + dy) * n + x + dx]; if (!(t >= 2 && t <= 8)) return false; } return true; };   // ยืนบนพื้นโล่ง (เดินขวาได้ 24 ช่อง) ไม่ขึ้นกับแผนที่
    for (let r = 0, done = false; r < 200 && !done; r += 3) for (let k = 0; k < 24 && !done; k++) { const x = Math.round(p.x + Math.cos(k * 0.2618) * r), y = Math.round(p.y + Math.sin(k * 0.2618) * r); if (open(x, y)) { p.x = x + 0.5; p.y = y + 0.5; done = true; } } }
  a.fat = fat; a.monsters.length = 0; return a; };
// ค่าใช้และพละกำลัง
{ const bag = { h: { st: { str: 0 } } }; ok(BD.fatCost(bag, "atk") === 4 / 3 && BD.fatCost(bag, "dash") === 3, "ค่าใช้พื้นฐาน"); bag.h.st.str = 100; ok(Math.abs(BD.fatCost(bag, "dash") - 2.4) < 1e-9, "พละกำลัง 100 ลด 20%"); bag.h.st.str = 999; ok(BD.fatCost(bag, "dash") === 1.5, "ลดสูงสุด 50%"); }
// ตีแล้วหลอดลด · หมดแล้วตีช้าลงครึ่ง · ยืนนิ่ง 1 วิแล้วฟื้น 25/วิ
{ const a = mk(), p = a.hero; let n = 0, t = 0; a.st = 100; while (t < 60 && a.st >= 4) { const c0 = a.atkCd; p.hp = 1e9; ACT.update(a, 0.02, inp({ attack: true })); if (a.atkCd > c0 + 0.05) n++; t += 0.02; }
  ok(n >= 60 && n <= 90, `ตีได้ ${n} ครั้งก่อนหมดแรง (หลอด 100 ครั้งละ 4)`);
  let cdFull = 0, cdTired = 0; { const b = mk(); b.st = 100; for (let i = 0; i < 5 && !cdFull; i++) { const c0 = b.atkCd; ACT.update(b, 0.02, inp({ attack: true })); if (b.atkCd > c0) cdFull = b.atkCd; } }
  a.st = 0; a.atkCd = 0; for (let i = 0; i < 5 && !cdTired; i++) { const c0 = a.atkCd; ACT.update(a, 0.02, inp({ attack: true })); if (a.atkCd > c0) cdTired = a.atkCd; }
  ok(cdTired > cdFull * 1.8, `หมดแรงตีช้าลง (${cdFull.toFixed(2)} → ${cdTired.toFixed(2)} วิ)`);
  a.st = 0; a.swing = 0; for (let i = 0; i < 15; i++) ACT.update(a, 0.02, inp()); ok(a.st < 1, "ยืนนิ่งยังไม่ถึง 0.4 วิ ยังไม่ฟื้น"); for (let i = 0; i < 100; i++) ACT.update(a, 0.02, inp()); ok(a.st > 65 && a.st < 85, `ยืนนิ่งต่ออีก 2 วิ ฟื้น ${a.st.toFixed(0)}`);
  a.st = 50; for (let i = 0; i < 100; i++) ACT.update(a, 0.02, inp({ mx: 1 })); ok(a.st > 60 && a.st < 80, `เดินอยู่ฟื้นช้ากว่ายืนนิ่ง (${a.st.toFixed(0)})`);
  a.st = 2; const x0 = p.x; ACT.update(a, 0.02, inp({ dash: true, mx: 1 })); ok(!(a.dashT > 0) && a.st >= 1.9, "แรงไม่พอ แดชไม่ได้"); a.st = 100; a.dashCd = 0; a.mp = 1e6; ACT.update(a, 0.02, inp({ dash: true, mx: 1 })); ok(a.st <= 97.01, `แดชใช้แรง 3 (เหลือ ${a.st})`); }
// ชุดทดสอบเก่า (ไม่เปิดระบบ): ไม่เสียแรง
{ const a = mk(false); a.st = 100; for (let i = 0; i < 200; i++) ACT.update(a, 0.02, inp({ attack: true })); ok(a.st === 100, "ไม่เปิดระบบ = ไม่เสียแรง"); }
// ร่างกาย
{ const bag = {}, seq = v => () => v; ok(BD.bodyHit(bag, 0.2, seq(0)) === null, "โดนเบา ไม่หัก"); const r = BD.bodyHit(bag, 0.55, seq(0)); ok(r && r.part === "ra" && r.lv === 1 && !BD.armOK(bag) && BD.anyArm(bag), "โดน 55%: แขนขวาหัก ถืออาวุธไม่ได้");
  ok(BD.bodyHit(bag, 0.55, seq(0)) === null, "ส่วนที่หักโดน 55% ซ้ำ ยังไม่ขาด"); BD.swapHand(bag); ok(BD.armOK(bag), "สลับมือแล้วตีได้"); const c = BD.bodyHit(bag, 0.8, seq(0)); ok(c && c.lv === 2, "ส่วนที่หักโดน 80%: ขาด");
  BD.bodyHit(bag, 0.55, seq(0.6)); ok(!BD.canDash(bag) && BD.canWalk(bag), "ขาหัก: แดชไม่ได้ ยังเดินได้"); BD.bodyHit(bag, 0.9, seq(0.6)); ok(!BD.canWalk(bag), "ขาขาด: เดินไม่ได้");
  ok(BD.splint(bag) === 0 && BD.regrow(bag) === false, "เฝือกไม่ต่อส่วนที่ขาด ไม่มียาก็ต่อไม่ได้"); bag.rg = 2; ok(BD.regrow(bag) && BD.regrow(bag) && bag.rg === 0 && BD.canWalk(bag) && BD.hurtParts(bag).length === 0, "ยาคืนร่างต่อได้ทีละส่วน");
  BD.bodyHit(bag, 0.55, seq(0.3)); ok(BD.splint(bag) === 1 && BD.hurtParts(bag).length === 0, "เฝือกรักษาส่วนที่หัก"); BD.bodyHit(bag, 0.55, seq(0)); BD.bodyReset(bag); ok(BD.hurtParts(bag).length === 0, "ตายแล้วร่างกายครบ"); }
// ในเกมจริง: แขนที่ถือเสียตีไม่ได้ · ขาขาดเดินไม่ได้
{ const a = mk(), p = a.hero, b = BD.bodyOf(a.bag); a.st = 100; b.ra = 1; let hit = 0; for (let i = 0; i < 50; i++) { ACT.update(a, 0.02, inp({ attack: true })); if (a.swing > 0.15) hit++; } ok(hit === 0, "แขนขวาหัก ตีไม่ได้"); BD.swapHand(a.bag); a.atkCd = 0; for (let i = 0; i < 50; i++) { ACT.update(a, 0.02, inp({ attack: true })); if (a.swing > 0.15) hit++; } ok(hit > 0, "สลับมือแล้วตีได้");
  const x0 = p.x; b.rl = 2; for (let i = 0; i < 50; i++) ACT.update(a, 0.02, inp({ mx: 1 })); ok(Math.abs(p.x - x0) < 0.01, "ขาขาด เดินไม่ได้"); b.rl = 0; for (let i = 0; i < 50; i++) ACT.update(a, 0.02, inp({ mx: 1 })); ok(p.x > x0 + 0.5, "ขาครบ เดินได้"); BD.bodyReset(a.bag); }
console.log(fails ? `ร่างกายรอบ 1: ไม่ผ่าน ${fails} ข้อ` : "ร่างกายรอบ 1: ผ่านทั้งหมด"); process.exit(fails ? 1 : 0);
