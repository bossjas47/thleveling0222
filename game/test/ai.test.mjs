// เทส AI รอบ 4: ลูกน้องแบ่งเป้า ถอยตอนเลือดน้อย วงคำสั่ง 7 แบบ · มอนโลกกว้างเหมือนเดิม มอนเขตลึกใช้สมองฝูง · สีวงเตือน · ความเร็ว
import { generateWorld, passable, T } from "../src/world.js";
import { createSim } from "../src/sim.js";
import { CFG } from "../src/config.js";
import * as ACT from "../src/action.js";

const ok = (c, m) => { if (!c) throw new Error(m); };
const pass = m => console.log(`${m} ✔`);
const HOOKS = ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop"];
const dt = 1 / 30, IN = { mx: 0, my: 0 };
const mob = (id, kind, x, y, o) => ({ id, kind, lvl: 60, x, y, hp: 1e6, max: 1e6, dmg: 1, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, ...o });
const ally = (a, kind, x, y, o) => { const u = { id: a.nextId++, kind, name: "ลูกน้อง", x, y, hp: 400, max: 400, dmg: 30, speed: 3.2, life: Infinity, tint: "shadow", cd: 0, flash: 0, dirX: 1, ...o }; a.allies.push(u); return u; };
const run = (a, p, sec, f) => { for (let i = 0, n = Math.round(sec / dt); i < n; i++) { p.hp = 1e9; ACT.update(a, dt, IN); if (f) f(i); } };
const attackers = (a, m) => a.allies.filter(u => u.tm === m).length;

// ---------- 1) โลกกว้าง: มอนต้องเดินแบบเดิมทุกจุดทศนิยม (เส้นทางบันทึกจากโค้ดก่อนแก้รอบ 4) ----------
{
  const s = createSim(generateWorld()), w = s.world, n = w.n;
  const capD = (x, y) => Math.min(...s.nations.map(o => Math.hypot(o.cx + 0.5 - x, o.cy + 0.5 - y)));
  let spot = null;
  for (let y = 10; y < n - 10 && !spot; y++) for (let x = 10; x < n - 10 && !spot; x++) {
    if (capD(x, y) < CFG.TERRITORY + 25) continue; let good = true;
    for (let dy = -7; dy <= 7 && good; dy++) for (let dx = -7; dx <= 7 && good; dx++) if (!passable(w.tile[(y + dy) * n + x + dx]) || w.tile[(y + dy) * n + x + dx] <= 1) good = false;
    if (good) spot = { x: x + 0.5, y: y + 0.5 };
  }
  ok(spot, "หาที่โล่งในโลกกว้างไม่เจอ");
  const a = ACT.createAction(s); for (const k of HOOKS) a[k] = () => {};
  const p = s.people.find(q => q.alive && q.nation === 2 && !q.controlled && !q.child); p.cls = "mage"; p.lvl = 30; ACT.enter(a, p); a.spawnIn = 1e9; a.monsters.length = 0; p.x = spot.x; p.y = spot.y;
  for (let i = 0; i < 6; i++) a.monsters.push(mob(700 + i, "orc", p.x + 4 + (i % 2) * 0.7, p.y - 1.2 + i * 0.5, { lvl: 30 }));
  run(a, p, 3);
  const got = a.monsters.map(m => [+(m.x - p.x).toFixed(4), +(m.y - p.y).toFixed(4)]);
  const GOLD = [[0.9869, -0.1547], [0.8687, -0.5453], [0.9878, 0.2934], [1.0302, 0.033], [0.9905, -0.1125], [0.7631, 0.6363]];
  ok(JSON.stringify(got) === JSON.stringify(GOLD), `มอนโลกกว้างต้องเดินเหมือนเดิม (ได้ ${JSON.stringify(got)})`);
  ok(ACT.zoneDepth(a) === 0 && !a.smart && !a.monsters.some(m => m.fl || m.ev || m.gU), "โลกกว้างต้องไม่เปิดสมองฝูง/ความแค้น/หลบ");
  pass("โลกกว้าง: มอนเดินแบบเดิมทุกจุด ไม่ใช้สมองเขตลึก");
}

// ---------- สนามทดสอบในหอคอย: พื้นเรียบทั้งชั้น ไม่มีมอนเกิดเอง ----------
const S = createSim(generateWorld());
function arena(floor, nation = 2) {
  const a = ACT.createAction(S); for (const k of HOOKS) a[k] = () => {};
  const p = S.people.find(q => q.alive && q.nation === nation && !q.child); p.cls = "mage"; p.lvl = 60; ACT.enter(a, p);
  ACT.enterCave(a, 900 + floor, floor, "หอ", { tag: "tower", floor, lvl: 60, kinds: ["orc"], boss: { kind: "dgboss", name: "x", hp: 1e7, dmg: 1 } });
  a.cave.tile.fill(T.GRASS); a.monsters.length = 0; a.allies.length = 0; a.hazards.length = 0; a.spawnIn = 1e9; p.x = 40.5; p.y = 40.5; a.face = { x: 1, y: 0 };
  return { a, p };
}

// ---------- 2) ความลึกเขต: ค่าคงที่เดียว · ชั้นตื้นมอนเรียบง่าย ชั้นลึกล้อม/ขนาบข้าง ----------
{
  ok(ACT.SMART_DEPTH === 50, "เกณฑ์ความลึกต้องอยู่ในค่าคงที่เดียว SMART_DEPTH");
  const depth = inst => ACT.zoneDepth({ cave: { floor: 3, inst } });
  ok(ACT.zoneDepth({ cave: null }) === 0 && depth(null) === 15 && depth({ tag: "tower", floor: 49 }) === 49 && depth({ tag: "tower", floor: 50 }) === 50 && depth({ tag: "gate", rank: 4 }) === 60 && depth({ tag: "gate", rank: 2 }) === 30 && depth({ tag: "raid" }) >= 50, "แปลงความลึกเขตผิด");
  const sector = (a, p) => { const s = new Set(); for (const m of a.monsters) s.add(Math.floor((Math.atan2(m.y - p.y, m.x - p.x) + Math.PI) / (Math.PI / 4)) % 8); return s.size; };
  const behind = (a, p) => a.monsters.filter(m => m.x < p.x - 0.3).length;
  const pack = floor => { const { a, p } = arena(floor); for (let i = 0; i < 8; i++) a.monsters.push(mob(800 + i, "goblin", p.x + 7 + (i % 2) * 0.8, p.y - 1.5 + (i >> 1) * 0.9)); let ranks = 0; run(a, p, 4, () => { ranks = Math.max(ranks, a.pkH); }); return { sec: sector(a, p), back: behind(a, p), ranks, smart: a.smart }; };
  const lo = pack(10), hi = pack(120);
  ok(!lo.smart && lo.ranks === 0, "ชั้นตื้นต้องไม่ใช้สมองฝูง");
  ok(hi.smart && hi.ranks === 8, `ชั้นลึกต้องจัดลำดับฝูงครบ 8 ตัว (ได้ ${hi.ranks})`);
  ok(hi.sec >= 5 && hi.back >= 2 && hi.sec > lo.sec, `ชั้นลึกฝูงต้องล้อมรอบตัว (ลึก ${hi.sec} ทิศ อ้อมหลัง ${hi.back} · ตื้น ${lo.sec} ทิศ อ้อมหลัง ${lo.back})`);
  pass(`สมองฝูง: ชั้นลึกล้อม ${hi.sec}/8 ทิศ อ้อมหลัง ${hi.back} ตัว · ชั้นตื้น ${lo.sec}/8 ทิศ`);
}

// ---------- 3) ความแค้น (เขตลึก): จำตัวที่ทำร้ายมันมากสุด ไล่ตัวนั้นแม้ไม่ใช่ตัวใกล้สุด ----------
{
  const { a, p } = arena(120); const m = mob(810, "goblin", p.x + 6, p.y, { cc: 0 });
  a.monsters.push(m); const near = ally(a, "goblin", p.x + 4, p.y, { speed: 0 }), far = ally(a, "troop4", p.x - 3, p.y + 3, { speed: 0 });
  a.order = "hold"; a.ordAt = { x: p.x, y: p.y, fx: 1, fy: 0 };
  far.hp = far.max; m.gU = far; m.gV = 500; m.gH = 0;
  run(a, p, 0.2); ok(m.gU === far && m.gV > 0, "ต้องจำตัวที่ตีแรงสุดไว้");
  const d0 = Math.hypot(m.x - far.x, m.y - far.y); run(a, p, 1);
  ok(Math.hypot(m.x - far.x, m.y - far.y) < d0 - 1, "มอนเขตลึกต้องไล่ตัวที่มันแค้น ไม่ใช่ตัวใกล้สุด");
  pass("ความแค้น: มอนเขตลึกไล่ตัวที่ทำร้ายมันมากสุด");
  // หลบ: กระสุนช้าพุ่งใส่ มอนเขตลึกหลบพ้นบางตัว (ไม่ใช่ทุกตัว) · ชั้นตื้นไม่หลบเลย
  const volley = floor => { const { a, p } = arena(floor); p.x = 10; const M = [];
    for (let k = 0; k < 36; k++) { const x = k % 2 ? 50 : 30, m = mob(1100 + k, "goblin", x, 2.5 + (k >> 1) * 4, { wt: 99 }); M.push(m); a.monsters.push(m); a.shots.push({ x: x - 4, y: m.y - 0.4, vx: 10, vy: 0, life: 0.9, dmg: 5, splash: 0, kind: "bow" }); }
    run(a, p, 0.8); return M.filter(m => m.hp === m.max).length; };
  const dHi = volley(120), dLo = volley(10);
  ok(dLo === 0 && dHi >= 4 && dHi <= 28, `หลบกระสุน: เขตลึกต้องหลบพ้นบางตัว ไม่ใช่ทุกตัว (ลึก ${dHi}/36 ตื้น ${dLo}/36)`);
  pass(`หลบท่าที่เห็นชัด: เขตลึกหลบพ้น ${dHi}/36 ตัว (โอกาส ${ACT.DODGE_P * 100}%) · ชั้นตื้น ${dLo}/36`);
}

// ---------- 4) แบ่งเป้า: ลูกน้อง 9 ตนกับศัตรู 3 ตัวห่างกัน · ตัวที่ตีเราได้สิทธิ์ก่อน · ตัวเลือดน้อยไม่ถูกรุมเกินจำเป็น ----------
{
  const { a, p } = arena(10);
  const E = [mob(820, "orc", p.x + 4, p.y - 3, { cc: 1e9 }), mob(821, "orc", p.x + 4, p.y, { cc: 1e9 }), mob(822, "orc", p.x + 4, p.y + 3, { cc: 1e9 })]; a.monsters.push(...E);
  for (let i = 0; i < 9; i++) ally(a, "goblin", p.x - 1 + (i % 3) * 0.7, p.y - 1 + ((i / 3) | 0) * 0.7);
  run(a, p, 0.1);
  const c0 = E.map(m => attackers(a, m));
  ok(c0.every(c => c >= 1 && c <= ACT.SPLIT_MAX), `ลูกน้องต้องแยกกันไปทั้ง 3 เป้า ไม่เกินเป้าละ ${ACT.SPLIT_MAX} (ได้ ${c0})`);
  run(a, p, 0.6, () => { E[2].hitH = a.now; });
  const c1 = E.map(m => attackers(a, m));
  ok(c1[2] > c1[0] && c1[2] > ACT.SPLIT_MAX, `ศัตรูที่ตีจักรพรรดิต้องถูกรุมก่อน (ได้ ${c1})`);
  const { a: b, p: q } = arena(10);
  const weak = mob(830, "orc", q.x + 3, q.y, { cc: 1e9, hp: 40, max: 400 }), tough = [mob(831, "orc", q.x + 4.5, q.y - 3, { cc: 1e9 }), mob(832, "orc", q.x + 4.5, q.y + 3, { cc: 1e9 })];
  b.monsters.push(weak, ...tough); for (let i = 0; i < 6; i++) ally(b, "goblin", q.x - 0.5 + (i % 3) * 0.5, q.y - 0.6 + ((i / 3) | 0) * 1.2);
  run(b, q, 0.1);
  ok(attackers(b, weak) === 1 && tough.every(m => attackers(b, m) >= 1), `ศัตรูเลือดน้อยต้องมีคนตีแค่ตัวเดียว ที่เหลือแยกไปเป้าอื่น (ได้ ${attackers(b, weak)})`);
  pass(`แบ่งเป้า: 9 ตนแยก ${c0.join("/")} · ตัวที่ตีเรา ${c1[2]} ตน · ตัวเลือดน้อย 1 ตน`);
}

// ---------- 5) เลือดน้อยถอยไปหลังแนว ฟื้นแล้วกลับมา · คำสั่งบุกไม่ถอย ----------
{
  const { a, p } = arena(10); const E = mob(840, "orc", p.x + 3, p.y, { cc: 1e9 }); a.monsters.push(E);
  const u = ally(a, "goblin", p.x + 2.2, p.y, { hp: 80 });
  run(a, p, 0.05); ok(u.ret === 1 && !u.tm, "ลูกน้องเลือดต่ำกว่า 25% ต้องถอยและเลิกตี");
  const h0 = E.hp; run(a, p, 1.5);
  ok(u.x < p.x - 1.5 && E.hp === h0, `ลูกน้องที่ถอยต้องไปอยู่หลังแนว (x ห่าง ${(u.x - p.x).toFixed(1)})`);
  run(a, p, 6); ok(u.ret === 0 && u.hp >= u.max * ACT.RET_BACK, `ฟื้นแล้วต้องกลับมาสู้ (เลือด ${Math.round(u.hp)}/${u.max})`);
  run(a, p, 3); ok(E.hp < h0, "ฟื้นแล้วต้องกลับไปตีเป้าเดิม");
  const v = ally(a, "goblin", p.x + 2.2, p.y + 0.5, { hp: 60 }); ACT.setOrder(a, "attack"); run(a, p, 0.1);
  ok(!v.ret && v.tm === E, "คำสั่งบุกต้องไม่ถอยแม้เลือดน้อย");
  pass("เลือดน้อย: ถอยหลังแนว ฟื้นถึง 60% แล้วกลับมาตี · คำสั่งบุกไม่ถอย");
}

// ---------- 6) วงคำสั่ง 7 แบบ แต่ละแบบเปลี่ยนพฤติกรรมจริง ----------
{
  ok(ACT.ORDER_KEYS.length === 7 && ACT.ORDER_KEYS.every(k => ACT.ORDER_TH[k] && ACT.ORDER_DESC[k] && ACT.ORDERS[k]), "ต้องมีคำสั่ง 7 แบบพร้อมชื่อไทยและคำอธิบาย");
  ok(JSON.stringify(Object.values(ACT.ORDER_TH)) === JSON.stringify(["ตาม", "บุก", "ถอย", "เฝ้าจุด", "รุมเป้าที่ชี้", "กระจาย", "ล่าอิสระ"]), "ชื่อคำสั่งต้องตรงตามแผน");
  const squad = (a, p) => { const L = []; for (let i = 0; i < 4; i++) L.push(ally(a, "goblin", p.x + (i % 2) - 0.5, p.y + (i >> 1) - 0.5)); for (let i = 0; i < 2; i++) L.push(ally(a, "troop4", p.x - 0.5, p.y + i - 0.5)); L.push(ally(a, "iceelf", p.x, p.y + 0.8)); return L; };
  const mean = (L, f) => L.reduce((s, u) => s + f(u), 0) / L.length;
  // ตาม: แนวหน้ายืนหน้า ตีไกลยืนหลัง · เป้าไกลเกินระยะไม่ไล่
  { const { a, p } = arena(10); const L = squad(a, p), E = mob(850, "orc", p.x + 11, p.y, { cc: 1e9 }); a.monsters.push(E); ACT.setOrder(a, "follow"); run(a, p, 3);
    const fr = mean(L.slice(0, 4), u => u.x - p.x), bk = mean(L.slice(4, 6), u => u.x - p.x);
    ok(fr > 0.8 && bk < -1.2 && E.hp === E.max, `ตาม: แนวหน้าต้องอยู่หน้า ตีไกลอยู่หลัง และไม่ไล่ไกล (หน้า ${fr.toFixed(1)} หลัง ${bk.toFixed(1)})`);
    ACT.setOrder(a, "attack"); run(a, p, 4); ok(E.hp < E.max, "บุก: ต้องวิ่งไปตีเป้าที่ไกลกว่าระยะตาม");
    ACT.setOrder(a, "retreat"); run(a, p, 2.5); const h0 = E.hp; run(a, p, 1);
    ok(E.hp === h0 && L.every(u => Math.hypot(u.x - p.x, u.y - p.y) < 3), "ถอย: ทุกตนต้องเลิกตีแล้วกลับมาข้างตัว");
    pass(`ตาม/บุก/ถอย: แถวหน้า +${fr.toFixed(1)} แถวหลัง ${bk.toFixed(1)} · บุกถึงเป้าไกล · ถอยกลับข้างตัว`); }
  // เฝ้าจุด: เราเดินออกไป ลูกน้องยังยืนเฝ้าที่เดิม (ตาม = เดินตามเรา)
  { const res = {}; for (const k of ["hold", "follow"]) { const { a, p } = arena(10); const L = squad(a, p); run(a, p, 1); const ax = p.x, ay = p.y; ACT.setOrder(a, k); p.x -= 12; run(a, p, 6);
      res[k] = { toA: mean(L, u => Math.hypot(u.x - ax, u.y - ay)), toH: mean(L, u => Math.hypot(u.x - p.x, u.y - p.y)) }; }
    ok(res.hold.toA < 3.5 && res.hold.toH > 8 && res.follow.toH < 3.5, `เฝ้าจุด: ต้องยืนเฝ้าจุดเดิม (ห่างจุด ${res.hold.toA.toFixed(1)} ห่างเรา ${res.hold.toH.toFixed(1)} · ตาม ${res.follow.toH.toFixed(1)})`);
    pass(`เฝ้าจุด: ยืนห่างจุด ${res.hold.toA.toFixed(1)} ช่อง ขณะที่ "ตาม" อยู่ข้างเรา ${res.follow.toH.toFixed(1)} ช่อง`); }
  // รุมเป้าที่ชี้: ทุกตนไปเป้าข้างหน้าแม้อีกตัวอยู่ใกล้กว่า · เป้าล้มแล้วกลับเป็น "ตาม"
  { const { a, p } = arena(10); const L = squad(a, p), B = mob(860, "orc", p.x - 2.5, p.y, { cc: 1e9 }), Fm = mob(861, "orc", p.x + 6, p.y + 0.5, { cc: 1e9 }); a.monsters.push(B, Fm);
    run(a, p, 0.1); ok(L.some(u => u.tm === B), "ก่อนสั่ง ต้องมีลูกน้องตีตัวที่ใกล้กว่า");
    a.face = { x: 1, y: 0 }; ok(ACT.setOrder(a, "focus") && a.ordM === Fm, "รุมเป้าที่ชี้ต้องเลือกศัตรูข้างหน้า");
    run(a, p, 0.1); ok(L.every(u => u.tm === Fm), "รุมเป้าที่ชี้: ทุกตนต้องเปลี่ยนไปเป้าเดียวกัน");
    Fm.hp = 0; run(a, p, 0.1); ok(a.order === "follow" && !a.ordM, "เป้าล้มแล้วต้องกลับเป็นคำสั่งตาม");
    a.monsters.length = 0; ok(!ACT.setOrder(a, "focus") && a.order === "follow", "ไม่มีศัตรูข้างหน้า สั่งรุมไม่ได้");
    pass("รุมเป้าที่ชี้: ทั้ง 7 ตนเปลี่ยนเป้าพร้อมกัน เป้าล้มแล้วกลับมาตาม"); }
  // กระจาย: แถวห่างกันขึ้นกันท่าวงของบอส
  { const gap = {}; for (const k of ["follow", "spread"]) { const { a, p } = arena(10); const L = squad(a, p); ACT.setOrder(a, k); run(a, p, 3);
      gap[k] = mean(L, u => Math.min(...L.filter(o => o !== u).map(o => Math.hypot(o.x - u.x, o.y - u.y)))); }
    ok(gap.spread > gap.follow * 1.5, `กระจาย: ระยะห่างต้องมากขึ้นชัดเจน (${gap.follow.toFixed(2)} → ${gap.spread.toFixed(2)})`);
    pass(`กระจาย: ระยะห่างเฉลี่ย ${gap.follow.toFixed(2)} → ${gap.spread.toFixed(2)} ช่อง`); }
  // ล่าอิสระ: ไล่ไกลกว่าและแยกกันเป้าละไม่เกิน 2 ตน
  { const { a, p } = arena(10); for (let i = 0; i < 6; i++) ally(a, "goblin", p.x + (i % 3) * 0.6, p.y + (i >> 2) * 0.6);
    const E = [mob(870, "orc", p.x + 13, p.y - 5, { cc: 1e9 }), mob(871, "orc", p.x + 14, p.y, { cc: 1e9 }), mob(872, "orc", p.x + 13, p.y + 5, { cc: 1e9 })]; a.monsters.push(...E);
    run(a, p, 0.2); ok(E.every(m => attackers(a, m) === 0), "ตาม: เป้าไกล 13 ช่องต้องไม่ไล่");
    ACT.setOrder(a, "hunt"); run(a, p, 0.3); const c = E.map(m => attackers(a, m));
    ok(c.every(n => n >= 1 && n <= 2), `ล่าอิสระ: ต้องแยกกันไปทุกเป้า เป้าละไม่เกิน 2 (ได้ ${c})`);
    pass(`ล่าอิสระ: แยกไล่เป้าไกล ${c.join("/")}`); }
}

// ---------- 7) ขุนพลมีนิสัยตามร่างเดิม · วงเตือนทุกแบบใช้สีชุดเดียว ----------
{
  ok(Object.values(ACT.GEN_ROLE).every(r => typeof r.ai === "string" && r.ai.length > 8), "ขุนพลทุกแบบต้องมีคำอธิบายนิสัย");
  const C = new Set(Object.values(ACT.TELE));
  ok(ACT.teleCol({}) === ACT.TELE.dmg && ACT.teleCol({ chill: 2 }) === ACT.TELE.cc && ACT.teleCol({ pull: 1 }) === ACT.TELE.cc && ACT.teleCol({ cut: 1, chill: 1 }) === ACT.TELE.cut, "สีวงเตือนผิดชุด");
  const seen = new Set(), zs = new Set();
  for (const bk of ["orcmage", "iceemp", "spiderq", "nagaking", "magmatitan", "redwyrm", "bloodknight", "stormknight", "archmage", "dgboss"]) {
    const { a, p } = arena(150); a.monsters.push(mob(900, bk, p.x + 4, p.y, { inst: true, mech: 1, base: 1e6, elite: true, title: bk, dmg: 0.01 }), mob(901, "lancer", p.x - 3, p.y, { dmg: 0.01 }), mob(902, "spider", p.x, p.y + 4, { dmg: 0.01 }), mob(903, "naga", p.x, p.y - 2, { dmg: 0.01 }));
    run(a, p, 8, () => { for (const z of a.hazards) if (z.ext) { seen.add(z.col); zs.add(z); } });
  }
  ok(zs.size > 20 && [...seen].every(c => C.has(c)), `วงเตือนทุกวงต้องใช้สีชุดเดียว (${zs.size} วง เจอ ${[...seen].join(" | ")})`);
  pass(`วงเตือน: บอส 10 แบบ + มอนมีท่า ${zs.size} วง ใช้สีจากชุดเดียว ${seen.size} สี (แดง = เสียเลือด ม่วง = ควบคุม)`);
}

// ---------- 8) ความเร็ว: ลูกน้อง 200 + มอน 60 ในเขตลึก 10 วินาที ----------
{
  const { a, p } = arena(150), K = ["goblin", "goblin", "troop4", "iceelf", "wolf"];
  for (let i = 0; i < 200; i++) { const an = i * 2.4, r = 1.5 + (i % 20) * 0.3; ally(a, K[i % 5], p.x + Math.cos(an) * r, p.y + Math.sin(an) * r, { hp: 1e5, max: 1e5, dmg: 1 }); }
  for (let i = 0; i < 60; i++) { const an = i * 0.7, r = 8 + (i % 6); a.monsters.push(mob(1000 + i, i % 3 ? "orc" : "goblin", p.x + Math.cos(an) * r, p.y + Math.sin(an) * r)); }
  run(a, p, 1);
  const t0 = performance.now(); run(a, p, 10); const ms = (performance.now() - t0) / 300;
  ok(a.allies.length === 200 && a.monsters.length === 60 && a.monsters.every(m => m.hp < m.max) && a.allies.filter(u => u.tm).length > 100, "ระหว่างวัดความเร็วต้องสู้กันจริงและอยู่ครบทุกตัว");
  ok(ms < 6, `ลูกน้อง 200 + มอน 60 ต้องไม่หน่วง (${ms.toFixed(2)} ms/เฟรม เกณฑ์ 6)`);
  pass(`ความเร็ว: ลูกน้อง 200 + มอน 60 เขตลึก 10 วินาที เฉลี่ย ${ms.toFixed(2)} ms/เฟรม (เกณฑ์ < 6)`);
}
console.log("AI รอบ 4 ผ่านทั้งหมด ✔");
