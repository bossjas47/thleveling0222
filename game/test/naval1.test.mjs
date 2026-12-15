// กองเรือ (naval.js): อู่ต่อเรือต้องติดน้ำและมีท่าเรือ · ช่างต่อเรือ · เรือประมงออกจับปลาแล้วกลับมาส่งอาหาร · ฝูงปลาลดแล้วฟื้น
// · เรือสินค้าขายของให้เมืองที่มีท่าเรือได้ทอง · บันทึก/โหลด · สองรอบได้ผลเท่ากัน
import { createSim, step, command, serializeSim, restoreSim, simHash } from "../src/sim.js";
import { generateWorld, T } from "../src/world.js";
import { CFG } from "../src/config.js";
import { NAVAL, navy, shipsOf, fishAt, fishMax, berth, seaPath, shipPrice, hasMerchant } from "../src/naval.js";
import { routeIncome, civic } from "../src/civic.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const W = generateWorld(), orig = Uint8Array.from(W.tile), n = W.n;
const A = 2, B = 5;                                   // สองประเทศริมทะเลผืนเดียวกัน (สัตว์ป่า ไฟ)
const rich = nat => Object.assign(nat, { wood: Math.max(nat.wood, 600), stone: Math.max(nat.stone || 0, 300), gold: Math.max(nat.gold, 800), food: Math.max(nat.food, 400) });
const fresh = () => { W.tile.set(orig); const s = createSim(W); for (let i = 0; i < CFG.DAY / 2; i++) step(s); for (const nat of s.nations) nat.autoBuild = false; return s; };
const run = (s, t, fn) => { for (let i = 0; i < t; i++) { step(s); if (fn && fn()) return true; } return false; };
const nearWater = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (W.tile[(y + dy) * n + x + dx] <= T.WATER) return true; return false; };
// วางอาคารริมน้ำใกล้เมืองหลวงแล้วให้สร้างเสร็จทันที
function place(s, id, kind) {
  const nat = s.nations[id];
  for (let r = 3; r < 26; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const x = nat.cx + dx, y = nat.cy + dy; if (!nearWater(x, y)) continue;
    rich(nat);
    if (command(s, { type: "build", nation: id, kind, x, y }).ok) { const b = s.buildings[s.buildings.length - 1]; b.type = kind; b.progress = 0; return b; }
  }
  return null;
}
// เตรียมเมือง A (ท่าเรือ อู่) และ B (ท่าเรือ)
function setup() {
  const s = fresh();
  const pa = place(s, A, "port"), ya = place(s, A, "shipyard"), pb = place(s, B, "port");
  return { s, pa, ya, pb };
}

// 1) ที่ตั้งอู่ต่อเรือ
{ const s = fresh(), nat = s.nations[A]; rich(nat);
  const clear = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (s.bgrid[(y + dy) * n + x + dx] >= 0) return false; return W.tile[y * n + x] === T.GRASS; };
  let far = null; for (let r = 4; r < 14 && !far; r++) for (let dy = -r; dy <= r && !far; dy++) for (let dx = -r; dx <= r && !far; dx++) { const x = nat.cx + dx, y = nat.cy + dy; if (!nearWater(x, y) && clear(x, y)) far = [x, y]; }
  let wet = null; for (let r = 3; r < 26 && !wet; r++) for (let dy = -r; dy <= r && !wet; dy++) for (let dx = -r; dx <= r && !wet; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && nearWater(nat.cx + dx, nat.cy + dy) && clear(nat.cx + dx, nat.cy + dy) && W.tile[(nat.cy + dy) * n + nat.cx + dx] !== T.WATER) wet = [nat.cx + dx, nat.cy + dy];
  const r0 = command(s, { type: "build", nation: A, kind: "shipyard", x: wet[0], y: wet[1] });
  ok(!r0.ok && /ท่าเรือ/.test(r0.error), "ยังไม่มีท่าเรือ สร้างอู่ไม่ได้: " + r0.error);
  const pa = place(s, A, "port"); ok(pa, "วางท่าเรือได้");
  const r1 = command(s, { type: "build", nation: A, kind: "shipyard", x: far[0], y: far[1] });
  ok(!r1.ok && /ติดน้ำ/.test(r1.error), "อู่ต้องอยู่ติดน้ำ: " + r1.error);
  const ya = place(s, A, "shipyard"); ok(ya && ya.type === "shipyard", "มีท่าเรือแล้ว วางอู่ริมน้ำได้");
  ok(berth(s, ya) >= 0 && W.tile[berth(s, ya)] <= T.WATER, "อู่มีช่องน้ำให้เรือจอด"); }

// 2) ต่อเรือประมงด้วยช่างต่อเรือ · 3) ออกจับปลา กลับมาส่งอาหาร · 4) ฝูงปลาลดแล้วฟื้น
{ const { s, ya } = setup(), nat = s.nations[A];
  ok(!command(s, { type: "shipBuild", nation: A, kind: "galleon" }).ok, "เรือแบบที่ไม่มี สั่งไม่ได้");
  nat.wood = 10; ok(!command(s, { type: "shipBuild", nation: A, kind: "fishing" }).ok, "ไม้ไม่พอ ต่อเรือไม่ได้"); rich(nat);
  const w0 = nat.wood, r = command(s, { type: "shipBuild", nation: A, kind: "fishing" });
  ok(r.ok && nat.wood === w0 - NAVAL.kinds.fishing.wood, "สั่งต่อเรือประมง จ่ายไม้");
  const sh = navy(s).ships.find(q => q.id === r.id); ok(sh && sh.st === "build" && sh.yard === ya.id, "เรือเริ่มต่อที่อู่");
  let wrights = 0;
  run(s, 4 * CFG.DAY, () => { rich(nat); wrights = Math.max(wrights, nat.jc.ship || 0); return sh.st !== "build"; });
  ok(wrights >= 1 && wrights <= NAVAL.wrights, "มีช่างต่อเรือทำงาน " + wrights);
  ok(sh.st !== "build" && sh.i >= 0 && W.tile[sh.i] <= T.WATER, "ต่อเรือเสร็จ ลอยอยู่บนน้ำ " + sh.st);
  ok(run(s, 300, () => s.people.every(p => p.job !== "ship")), "ต่อเสร็จแล้วช่างกลับไปทำงานอื่น");
  // ออกทะเล
  let crewMax = 0, sawFish = false, moves = new Set(), food0 = 0;
  const back = run(s, 3 * CFG.DAY, () => { rich(nat); moves.add(sh.i); if (sh.st === "fish") sawFish = true; crewMax = Math.max(crewMax, s.people.filter(p => p.alive && p.sea === sh.id).length);
    if (sh.st === "moor" && (sh.caught || 0) > 0) return true; });
  ok(sawFish, "เรือแล่นไปถึงจุดจับปลา");
  ok(moves.size > 3 && [...moves].every(i => W.tile[i] <= T.WATER), "เรือแล่นทีละช่องบนน้ำเท่านั้น " + moves.size);
  ok(crewMax === NAVAL.kinds.fishing.crew, "ลูกเรือ " + crewMax + " คน");
  ok(back && sh.caught > 0 && sh.i === sh.home, "กลับเข้าท่าพร้อมปลา " + sh.caught);
  ok(s.people.every(p => !p.sea), "ถึงท่าแล้วลูกเรือขึ้นฝั่ง");
  const dep = Object.keys(navy(s).fish); ok(dep.length > 0 && dep.every(k => navy(s).fish[k] < fishMax(s, +k)), "ฝูงปลาตรงที่จับลดลง " + dep.length);
  // อาหารเข้าคลัง: ดูจากรอบถัดไปโดยไม่เติมของ
  nat.food = 200; food0 = nat.food; const c0 = sh.caught;
  run(s, 2 * CFG.DAY, () => sh.caught > c0 && sh.st === "moor");
  ok(sh.caught > c0, "ออกจับปลาเองซ้ำทุกวัน (อัตโนมัติ)");
  // ปิดอัตโนมัติ: ปลาฟื้นคืน
  ok(command(s, { type: "shipAuto", nation: A, ship: sh.id, on: false }).ok, "ปิดอัตโนมัติได้");
  ok(!command(s, { type: "shipAuto", nation: B, ship: sh.id, on: true }).ok, "สั่งเรือของคนอื่นไม่ได้");
  const k = Object.keys(navy(s).fish)[0], f0 = navy(s).fish[k];
  run(s, 2 * CFG.DAY, () => { rich(nat); return false; });
  ok(fishAt(s, +k) > f0, `ฝูงปลาฟื้นเอง ${f0} → ${fishAt(s, +k)}`);
  run(s, 10 * CFG.DAY, () => { rich(nat); return false; });
  ok(Object.keys(navy(s).fish).length === 0, "ฟื้นเต็มแล้วลบออกจากรายการ (เก็บแบบประหยัด)");
  ok(sh.st === "moor", "ปิดอัตโนมัติแล้วจอดอยู่ที่ท่า");
  // สั่งออกเอง แล้วเรียกกลับ
  run(s, 3 * CFG.DAY, () => Math.floor((s.t % CFG.DAY) / 60) === 7);
  const sent = command(s, { type: "shipSend", nation: A, ship: sh.id, task: "fish" });
  ok(sent.ok && sent.sailed, "สั่งออกจับปลาเองได้ " + JSON.stringify(sent));
  run(s, 30); ok(command(s, { type: "shipRecall", nation: A, ship: sh.id }).ok && sh.st === "back", "เรียกเรือกลับได้");
  run(s, CFG.DAY / 2, () => sh.st === "moor"); ok(sh.st === "moor" && s.people.every(p => !p.sea), "กลับเข้าท่าตามคำสั่ง");
  ok(!command(s, { type: "shipSend", nation: A, ship: sh.id, task: "trade" }).ok, "เรือประมงไปค้าขายไม่ได้");
  // ยกเลิกเรือที่ยังไม่เริ่มต่อ ได้ของคืนเต็ม
  const w1 = nat.wood, r2 = command(s, { type: "shipBuild", nation: A, kind: "merchant" }), r3 = command(s, { type: "shipRecall", nation: A, ship: r2.id });
  ok(r3.ok && r3.cancelled && nat.wood === w1 && !navy(s).ships.some(q => q.id === r2.id), "ยกเลิกเรือที่ยังไม่เริ่มต่อ คืนของเต็ม"); }

// 5) เรือสินค้า: ขนของส่วนเกินไปขายเมืองที่มีท่าเรือ ได้ทอง
{ const { s, pa, pb } = setup(), a = s.nations[A], b = s.nations[B];
  ok(pa && pb, "สองเมืองมีท่าเรือ");
  const pathAB = seaPath(s, berth(s, pa), berth(s, pb), NAVAL.sea.cap); ok(pathAB && pathAB.length > 50, "มีเส้นทางเรือระหว่างสองท่า " + (pathAB && pathAB.length));
  command(s, { type: "route", nation: A, target: B }); const inc0 = routeIncome(s, a, b);
  const r = command(s, { type: "shipBuild", nation: A, kind: "merchant", auto: false }), sh = navy(s).ships.find(q => q.id === r.id);
  sh.prog = NAVAL.kinds.merchant.work - 5;                  // ข้ามเวลาต่อ (ทดสอบแล้วในข้อ 2)
  run(s, 2 * CFG.DAY, () => { rich(a); return sh.st === "moor" && sh.i === sh.home; });
  ok(sh.st === "moor", "เรือสินค้าต่อเสร็จ จอดที่ท่า");
  ok(hasMerchant(s, A) && routeIncome(s, a, b) > inc0, `มีเรือสินค้าแล้วเส้นทางทางเรือได้รายได้เต็ม ${inc0} → ${routeIncome(s, a, b)}`);
  ok(sh.st === "moor" && !sh.task, "ปิดอัตโนมัติไว้: ไม่ออกเอง");
  run(s, 200); ok(sh.st === "moor", "ยังจอดอยู่");
  Object.assign(a, { wood: 900, stone: 500 }); Object.assign(b, { wood: 0, stone: 0, gold: 2000 });
  const p0 = shipPrice(s, b, "wood", a); ok(p0 > 2 * 1.4, "ราคาไม้ที่เมืองที่ไม่มีไม้สูง " + p0.toFixed(2));
  const goldA = a.gold, goldB = b.gold, sent = command(s, { type: "shipSend", nation: A, ship: sh.id, task: "trade", target: B });
  ok(sent.ok && sent.sailed && sh.st === "out" && sh.to === B, "สั่งเรือสินค้าไปขายที่เมือง B " + JSON.stringify(sent));
  const load = Object.values(sh.cargo).reduce((x, y) => x + y, 0);
  ok(load > 0 && load <= NAVAL.kinds.merchant.hold && a.wood + a.stone === 1400 - load, `ขนของขึ้นเรือ ${JSON.stringify(sh.cargo)}`);
  ok(sh.sup > 0 && s.people.filter(p => p.sea === sh.id).length === NAVAL.kinds.merchant.crew, "มีลูกเรือและเสบียง " + sh.sup);
  let quay = false;
  run(s, 4 * CFG.DAY, () => { if (sh.st === "quay") quay = true; return quay && sh.st === "moor"; });
  ok(quay, "ไปถึงท่าของเมือง B");
  ok(sh.st === "moor" && sh.earned > 0, "ขายของได้ทองแล้วกลับเข้าท่า " + sh.earned);
  ok(a.gold > goldA + sh.earned * 0.6 && b.gold < goldB - sh.earned * 0.6, `ทองเข้าคลังเรา (${goldA} → ${a.gold}) เมือง B จ่าย (${goldB} → ${b.gold})`);
  ok((b.wood || 0) + (b.stone || 0) > 0, "เมือง B ได้ของ");
  ok(sh.last && sh.last.to === B && sh.last.gold === sh.earned, "จำผลการค้าล่าสุด " + JSON.stringify(sh.last));
  // อัตโนมัติ: เลือกคู่ค้าเอง
  command(s, { type: "shipAuto", nation: A, ship: sh.id, on: true }); Object.assign(b, { wood: 0, stone: 0, gold: 2000 }); a.wood = 900;
  const e0 = sh.earned; run(s, 5 * CFG.DAY, () => sh.earned > e0 && sh.st === "moor");
  ok(sh.earned > e0, "เปิดอัตโนมัติ: ออกไปค้าขายเอง " + (sh.earned - e0));
  // 6) บันทึกแล้วโหลด: เดินต่อพร้อมกันได้ผลเท่ากัน
  run(s, 300, () => sh.st === "out");
  const d = JSON.parse(JSON.stringify(serializeSim(s, orig))), W2 = { ...W, tile: Uint8Array.from(W.tile) };
  const s2 = restoreSim(W2, d);
  ok(JSON.stringify(navy(s2)) === JSON.stringify(navy(s)), "กองเรือบันทึกและโหลดครบ");
  ok(s2.people.filter(p => p.sea).length === s.people.filter(p => p.sea).length, "ลูกเรือกลางทะเลยังอยู่บนเรือหลังโหลด");
  for (let i = 0; i < CFG.DAY; i++) { step(s); step(s2); }
  ok(simHash(s) === simHash(s2) && JSON.stringify(navy(s)) === JSON.stringify(navy(s2)), "โหลดแล้วเดินต่อได้ผลเท่าเดิม"); }

// 7) เซฟเก่าที่ไม่มีกองเรือ: โหลดได้ ไม่มีเรือ
{ const s = fresh(), d = JSON.parse(JSON.stringify(serializeSim(s, orig))); delete d.realm.navy;
  const s2 = restoreSim({ ...W, tile: Uint8Array.from(orig) }, d); for (let i = 0; i < 100; i++) step(s2);
  ok(shipsOf(s2, A).length === 0 && !hasMerchant(s2, A), "เซฟเก่าไม่มีเรือ เดินต่อได้"); }

// 8) สองรอบเท่ากัน (ใช้ AI สร้างเองด้วย)
{ const go = () => { const { s } = setup(); for (const nat of s.nations) nat.autoBuild = true;
    command(s, { type: "shipBuild", nation: A, kind: "fishing" }); command(s, { type: "shipBuild", nation: A, kind: "merchant" });
    for (let i = 0; i < 6 * CFG.DAY; i++) { step(s); if (i % 720 === 0) rich(s.nations[A]); }
    return { h: simHash(s), j: JSON.stringify(navy(s)), n: navy(s).ships.length }; };
  const x = go(), y = go();
  ok(x.h === y.h && x.j === y.j, "สองรอบได้ผลเท่ากันทุกอย่าง");
  ok(x.n >= 2, "มีเรือ " + x.n); }

// 9) AI: มีท่าเรือและของพอ สร้างอู่แล้วต่อเรือเอง
{ const { s } = setup(), a = s.nations[A];
  for (const b of s.buildings) if (b.nation === A && b.type === "shipyard") { b.type = "gone"; b.gone = true; s.bgrid[b.y * n + b.x] = -1; }
  a.autoBuild = true; a.player = false;
  let yard = false; run(s, 12 * CFG.DAY, () => { rich(a); a.pop = Math.max(a.pop, 20); yard = s.buildings.some(b => b.nation === A && b.type === "shipyard"); return yard && shipsOf(s, A).some(q => q.st !== "build"); });
  ok(yard, "AI สร้างอู่ต่อเรือเอง");
  ok(shipsOf(s, A).some(q => q.kind === "fishing"), "AI ต่อเรือประมงเอง " + shipsOf(s, A).map(q => q.kind + ":" + q.st).join(",")); }

console.log(fails ? `naval1: ${fails} FAIL` : "naval1: อู่ต่อเรือ เรือประมง เรือสินค้า ✔");
process.exit(fails ? 1 : 0);
