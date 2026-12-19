// กองเรือรบ (naval.js): ต่อเรือรบ · ยกพลขึ้นบก (ทหารถึงฝั่ง สู้และปล้นด้วยกติกากองทัพเดิม ของขึ้นเรือ ผู้รอดกลับบ้าน กติกาสนธิสัญญา)
// · ยิงถล่มชายฝั่ง · เรือรบยิงกันจนจม · เรือเฝ้าน่านน้ำสกัดและยึดเรือ · บันทึก/โหลด · สองรอบเท่ากัน · AI ต่อเรือรบและยกพลขึ้นบก
import { createSim, step, command, serializeSim, restoreSim, simHash } from "../src/sim.js";
import { generateWorld, T } from "../src/world.js";
import { CFG } from "../src/config.js";
import { NAVAL, navy, shipsOf, shipHp, shipMax, hostile, beachFor } from "../src/naval.js";
import { relate, relOf } from "../src/society.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const W = generateWorld(), orig = Uint8Array.from(W.tile), n = W.n, WS = NAVAL.kinds.warship, DAY = CFG.DAY;
const A = 2, B = 5;                                   // สองประเทศริมทะเลผืนเดียวกัน
const rich = nat => Object.assign(nat, { wood: Math.max(nat.wood, 600), stone: Math.max(nat.stone || 0, 300), gold: Math.max(nat.gold, 800), food: Math.max(nat.food, 400), iron: Math.max(nat.iron || 0, 60) });
const fresh = () => { W.tile.set(orig); const s = createSim(W); for (let i = 0; i < DAY / 2; i++) step(s); for (const nat of s.nations) nat.autoBuild = false; return s; };
const run = (s, t, fn) => { for (let i = 0; i < t; i++) { step(s); if (fn && fn()) return true; } return false; };
const nearWater = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (W.tile[(y + dy) * n + x + dx] <= T.WATER) return true; return false; };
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
function setup() { const s = fresh(), pa = place(s, A, "port"), ya = place(s, A, "shipyard"), pb = place(s, B, "port"), yb = place(s, B, "shipyard"); return { s, pa, ya, pb, yb }; }
// ต่อเรือให้เสร็จเร็ว (ช่างต่อเรือทดสอบในข้อ 1) แล้วรอจนจอดที่ท่าประจำ
function ship(s, id, kind, guard) {
  const nat = s.nations[id]; rich(nat);
  const r = command(s, { type: "shipBuild", nation: id, kind, auto: false }), sh = navy(s).ships.find(q => q.id === r.id);
  sh.prog = NAVAL.kinds[kind].work - 5;
  run(s, 2 * DAY, () => { rich(nat); return sh.st === "moor" && sh.i === sh.home; });
  if (kind === "warship") command(s, { type: "shipGuard", nation: id, ship: sh.id, on: !!guard });
  return sh;
}
const newsOf = (s, id, re) => s.news.some(q => q.nation === id && re.test(q.title + " " + q.text));
const tileOf = b => (b.y | 0) * n + (b.x | 0);

// 1) ต่อเรือรบ: ต้องใช้เหล็ก ช่างต่อเรือต่อให้ ลงน้ำแล้วเฝ้าน่านน้ำเอง
{ const { s, ya } = setup(), nat = s.nations[A]; rich(nat);
  nat.iron = 5; const r0 = command(s, { type: "shipBuild", nation: A, kind: "warship" });
  ok(!r0.ok && /เหล็ก/.test(r0.error), "เหล็กไม่พอ ต่อเรือรบไม่ได้: " + r0.error);
  rich(nat); const w0 = nat.wood, g0 = nat.gold, i0 = nat.iron, r = command(s, { type: "shipBuild", nation: A, kind: "warship" });
  ok(r.ok && nat.wood === w0 - WS.wood && nat.gold === g0 - WS.gold && nat.iron === i0 - WS.iron, "สั่งต่อเรือรบ จ่ายไม้ ทอง เหล็ก");
  const sh = navy(s).ships.find(q => q.id === r.id); ok(sh.kind === "warship" && sh.st === "build" && sh.yard === ya.id && sh.guard === 1, "เรือรบเริ่มต่อที่อู่ เปิดเฝ้าน่านน้ำไว้");
  ok(WS.work > NAVAL.kinds.merchant.work && WS.wood > NAVAL.kinds.merchant.wood && WS.troops >= 4 && WS.cannons >= 1, "เรือรบแพงกว่า ต่อนานกว่า บรรทุกทหารและมีปืนใหญ่");
  sh.prog = WS.work * 0.9; let wr = 0;
  run(s, 4 * DAY, () => { rich(nat); wr = Math.max(wr, nat.jc.ship || 0); return sh.st === "moor" && sh.i === sh.home; });
  ok(wr >= 1 && sh.st === "moor" && W.tile[sh.i] <= T.WATER, "ช่างต่อเรือต่อเรือรบเสร็จ จอดที่ท่า " + sh.st);
  ok(shipHp(sh) === WS.hp && sh.hp === undefined, "พลังชีวิตเต็ม ไม่เก็บช่อง hp จนกว่าจะโดนยิง");
  ok(!command(s, { type: "shipSend", nation: A, ship: sh.id, task: "trade" }).ok && !command(s, { type: "shipSend", nation: A, ship: sh.id, task: "fish" }).ok, "เรือรบไม่จับปลาไม่ค้าขาย");
  // ลาดตระเวนรอบท่าวันละรอบ แล้วกลับมาจอด
  let patrol = false, far = 0; const hx = sh.home % n, hy = (sh.home / n) | 0;
  run(s, 2 * DAY, () => { rich(nat); if (sh.st === "out" && sh.task && sh.task.k === "patrol") patrol = true; far = Math.max(far, Math.abs(sh.i % n - hx), Math.abs(((sh.i / n) | 0) - hy)); return patrol && sh.st === "moor"; });
  ok(patrol && sh.st === "moor" && far >= 3 && far <= NAVAL.war.patrol + 2 && s.people.every(p => !p.sea), `เฝ้าน่านน้ำ: ออกลาดตระเวนรอบท่าแล้วกลับ (ไกลสุด ${far} ช่อง)`);
  const r2 = command(s, { type: "shipBuild", nation: A, kind: "warship" }), i1 = nat.iron; command(s, { type: "shipRecall", nation: A, ship: r2.id });
  ok(nat.iron === i1 + WS.iron, "ยกเลิกเรือรบที่ยังไม่เริ่มต่อ คืนเหล็กด้วย"); }

// 2) ยกพลขึ้นบก: กติกาสนธิสัญญา → ทหารถึงฝั่ง → สู้/ปล้นด้วยกติกากองทัพเดิม → ของขึ้นเรือ → ผู้รอดกลับบ้าน
function landing(stopAt) {
  const { s } = setup(), a = s.nations[A], b = s.nations[B], sh = ship(s, A, "warship", false), out = { s, a, b, sh };
  a.troops = 6; a.units = [90, 40, 12, 0, 0, 0]; b.troops = 0; b.units = []; Object.assign(b, { food: 900, wood: 900, gold: 900 });
  s.pacts.push([A, B, 1]);
  const rp = command(s, { type: "shipLand", nation: A, ship: sh.id, target: B, count: 4 }), ra = command(s, { type: "attack", nation: A, target: B });
  out.pact = !rp.ok && /สนธิสัญญา/.test(rp.error) && rp.error === ra.error; s.pacts.length = 0;
  out.over = command(s, { type: "shipLand", nation: A, ship: sh.id, target: B, count: 7 }); a.troops = 12;
  out.cap = command(s, { type: "shipLand", nation: A, ship: sh.id, target: B, count: WS.troops + 1 }); a.troops = 6; a.units.length = 6;
  out.self = command(s, { type: "shipLand", nation: A, ship: sh.id, target: A, count: 2 });
  out.rel0 = relOf(s, A, B); rich(a);
  out.r = command(s, { type: "shipLand", nation: A, ship: sh.id, target: B, count: 4 });
  out.troopsAfter = a.troops; out.army = (sh.army || []).slice(); out.rel1 = relOf(s, A, B);
  out.again = command(s, { type: "shipLand", nation: A, ship: sh.id, target: B, count: 1 });
  out.news0 = newsOf(s, A, /ยกพลขึ้นบก/) && newsOf(s, B, /ยกทัพเรือมา/);
  out.landed = run(s, 3 * DAY, () => sh.st === "land"); out.task = { ...sh.task };
  if (stopAt === "land") return out;
  out.beasts = s.beasts.filter(q => q.ship === sh.id).map(q => ({ ...q }));
  out.b0 = { food: b.food, wood: b.wood, gold: b.gold }; out.a0 = { food: a.food, gold: a.gold, wood: a.wood }; out.t0 = s.t;
  let hold = 0, ashore = 0, minD = 1e9;
  out.home = run(s, 5 * DAY, () => { const c = sh.cargo || {}; hold = Math.max(hold, (c.food || 0) + (c.wood || 0) + (c.gold || 0)); const L = s.beasts.filter(q => q.ship === sh.id); ashore = Math.max(ashore, L.length);
    for (const q of L) minD = Math.min(minD, Math.sqrt((q.x - b.cx) * (q.x - b.cx) + (q.y - b.cy) * (q.y - b.cy)));
    if (sh.st === "back" && out.emb === undefined) { out.emb = sh.army.length; out.cargoBack = { ...sh.cargo }; out.aBack = { food: a.food, gold: a.gold }; }
    return sh.st === "moor"; });
  out.hold = hold; out.minD = minD;
  return out;
}
{ const o = landing(), { s, a, b, sh } = o;
  ok(o.pact, "มีสนธิสัญญา: ยกพลขึ้นบกไม่ได้ ข้อความเดียวกับคำสั่งยกทัพ");
  ok(!o.over.ok && !o.cap.ok && /บรรทุก/.test(o.cap.error) && !o.self.ok, "หน่วยไม่พอ/เกินความจุเรือ/ตีตัวเอง ไม่ได้");
  ok(o.r.ok && o.troopsAfter === 2 && o.army.length === 4 && o.army[0] === 90, "ขนหน่วยพิเศษ 4 หน่วย (หน่วยเก่งสุดไปก่อน) ขึ้นเรือ " + JSON.stringify(o.r));
  ok(o.rel1 === o.rel0 + NAVAL.war.landing.rel && NAVAL.war.landing.rel === -40, `ความสัมพันธ์ลดเท่าคำสั่งยกทัพ (${o.rel0} → ${o.rel1})`);
  ok(!o.again.ok, "ทัพชุดก่อนยังไม่กลับ สั่งซ้ำไม่ได้");
  ok(o.news0, "ประกาศข่าวทั้งสองฝ่ายตอนออกเรือ");
  ok(o.landed && o.beasts.length === 4 && o.beasts.every(q => q.from === A && q.target === B && q.kind === "troop" + A), "ถึงฝั่งแล้วหน่วยทั้ง 4 ขึ้นบกเป็นกองทัพ (ชนิดเดียวกับการยกทัพ)");
  ok(o.beasts.every(q => W.tile[tileOf(q)] >= T.BEACH && Math.abs(q.x - o.task.land % n) < 2), "ขึ้นบกที่ชายหาด ไม่ใช่ในน้ำ");
  const dB = Math.sqrt((o.task.land % n - b.cx) ** 2 + (((o.task.land / n) | 0) - b.cy) ** 2);
  ok(dB <= NAVAL.war.landing.reach && W.tile[o.task.at] <= T.WATER, `เรือทอดสมอที่ช่องน้ำติดชายหาด ห่างเมืองหลวง ${dB.toFixed(1)} ช่อง`);
  ok(o.beasts[0].max > o.beasts[3].max, "ยศของหน่วยมีผลเหมือนกองทัพปกติ");
  ok(newsOf(s, B, /ยกพลขึ้นบก/) && newsOf(s, A, /ยกพลขึ้นบกสำเร็จ/), "ประกาศข่าวทั้งสองฝ่ายตอนขึ้นบก");
  ok(o.minD <= 4.5, "กองทัพเดินจากชายหาดเข้าถึงเมืองหลวง " + o.minD.toFixed(1));
  ok(b.siegeAt > o.t0 && b.gold < o.b0.gold && b.food < o.b0.food, "สู้และปล้นด้วยกติกากองทัพเดิม (siegeHit และเพดานปล้นต่อวัน)" + [b.siegeAt, o.t0, JSON.stringify(b.lost)]);
  ok(o.hold > 0 && o.aBack && o.cargoBack.gold > 0, `ของที่ปล้นได้อยู่บนเรือก่อน ยังไม่เข้าคลัง (บนเรือ ${Math.floor(o.hold)})` + JSON.stringify([o.aBack, o.a0, o.cargoBack]));
  ok(o.hold <= WS.hold + 20, "ปล้นไม่เกินความจุเรือ");
  ok(o.home && sh.st === "moor" && s.beasts.every(q => q.ship !== sh.id), "ทหารกลับขึ้นเรือ เรือกลับถึงท่า");
  ok(o.emb >= 1 && a.troops === 2 + o.emb && a.units.length === a.troops, `ผู้รอด ${o.emb} หน่วยกลับเข้าประจำการ (รวม ${a.troops})`);
  ok(a.gold >= o.aBack.gold + o.cargoBack.gold - 30 && sh.looted > 0 && Object.keys(sh.cargo).length === 0, "ถึงท่าแล้วของที่ปล้นได้เข้าคลัง " + sh.looted);
  ok(s.people.every(p => !p.sea), "ลูกเรือขึ้นฝั่ง"); }

// 3) ยิงถล่มชายฝั่ง: อาคารริมน้ำของศัตรูเสียหาย/พัง ด้วยพลังชีวิตอาคารเดิม
{ const { s, pb } = setup(), a = s.nations[A], b = s.nations[B], sh = ship(s, A, "warship", false);
  s.pacts.push([A, B, 1]); ok(!command(s, { type: "shipBombard", nation: A, ship: sh.id, target: B }).ok, "มีสนธิสัญญา: ยิงถล่มไม่ได้"); s.pacts.length = 0;
  const r0 = relOf(s, A, B), r = command(s, { type: "shipBombard", nation: A, ship: sh.id, target: B });
  ok(r.ok && sh.st === "out" && sh.task.k === "bomb" && relOf(s, A, B) === r0 + NAVAL.war.bombard.rel, "สั่งยิงถล่ม เรือออกจากท่า ความสัมพันธ์ลด");
  ok(hostile(s, A, B) && hostile(s, B, A), "เปิดฉากทางเรือแล้วสองฝ่ายเป็นศัตรูกันทางเรือ");
  ok(run(s, 3 * DAY, () => { rich(a); return sh.st === "bomb"; }), "ถึงจุดยิง");
  const dx = sh.i % n - pb.x, dy = ((sh.i / n) | 0) - pb.y; ok(dx * dx + dy * dy <= NAVAL.war.bombard.range ** 2, "จอดในระยะปืนใหญ่จากท่าเรือเป้าหมาย");
  let hit = null, shots = 0; s.events.length = 0;
  run(s, 100, () => { shots += s.events.filter(e => e.type === "cannon").length; s.events.length = 0; hit = s.buildings.find(q => q.nation === B && q.hp !== undefined && q.hp < 100); return !!hit; });
  ok(hit && shots >= 1, "อาคารของศัตรูในระยะเสียหาย " + (hit && hit.kind + " " + hit.hp));
  const done = run(s, NAVAL.war.bombard.time + 50, () => sh.st === "back");
  const broken = s.buildings.filter(q => q.nation === B && q.broken);
  ok(broken.length >= 1 && broken.every(q => q.type !== "gone"), `ยิงจนอาคารพัง ${broken.length} หลัง (ซ่อมได้)`);
  ok(done && sh.task.hits <= NAVAL.war.bombard.time / NAVAL.war.every + 1, "ยิงครบเวลาแล้วแล่นกลับเอง " + sh.task.hits + " ชุด");
  ok(newsOf(s, B, /ถูกยิงถล่มจากทะเล/) && newsOf(s, B, /ยิงพัง/) && newsOf(s, A, /ยิงถล่มเสร็จ/), "ข่าวยิงถล่มครบ");
  ok(run(s, 3 * DAY, () => sh.st === "moor") && s.people.every(p => !p.sea), "กลับถึงท่า"); }

// 4) เรือเฝ้าน่านน้ำสกัดเรือรบที่บรรทุกทหารมา ยิงกันจนจม: ลูกเรือและทหารบนเรือสูญ
{ const { s } = setup(), a = s.nations[A], b = s.nations[B], sa = ship(s, A, "warship", false), sb = ship(s, B, "warship", true);
  ok(sb.guard === 1 && !hostile(s, A, B), "เรือรบของ B เฝ้าน่านน้ำอยู่ ยังไม่เป็นศัตรูกัน");
  a.troops = 4; a.units = [0, 0, 0, 0]; rich(a);
  ok(command(s, { type: "shipLand", nation: A, ship: sa.id, target: B, count: 3 }).ok, "A ส่งเรือรบไปยกพลขึ้นบก");
  sa.hp = 10; const alive0 = s.people.filter(p => p.alive && p.nation === A).length, crew = s.people.filter(p => p.sea === sa.id).length;
  let hunt = false, shots = 0, back = 0, sink = false; s.events.length = 0;
  const gone = run(s, 3 * DAY, () => { rich(a); rich(b); if (sb.st === "hunt") hunt = true; for (const e of s.events) { if (e.type === "cannon") { shots++; if (e.ship === sa.id) back++; } if (e.type === "sink") sink = true; } s.events.length = 0; return !navy(s).ships.includes(sa); });
  ok(hunt, "เรือเฝ้าน่านน้ำออกสกัดเมื่อเรือศัตรูเข้ามาในระยะ");
  ok(gone && sink && shots >= 2 && back >= 1, `ยิงกันด้วยปืนใหญ่ (${shots} ชุด ฝ่ายถูกสกัดยิงตอบ ${back}) เรือที่พลังชีวิตหมดจมและถูกลบ`);
  ok(sb.hp < WS.hp && sb.hp > 0 && sb.sunk === 1, "เรือที่ชนะก็เสียหาย " + sb.hp);
  ok(crew === WS.crew && s.people.filter(p => p.alive && p.nation === A).length <= alive0 - crew && s.people.every(p => p.sea !== sa.id), "ลูกเรือสูญไปกับเรือ");
  ok(a.troops === 1 && !s.beasts.some(q => q.from === A), "ทหารบนเรือที่จมสูญ ไม่ได้ขึ้นบก" + a.troops + " " + s.beasts.filter(q => q.from === A).length);
  ok(newsOf(s, A, /เรือจม/) && newsOf(s, B, /จมเรือศัตรู/), "ข่าวเรือจมทั้งสองฝ่าย");
  ok(run(s, DAY, () => sb.st === "moor"), "เรือเฝ้าน่านน้ำกลับเข้าท่า");
  const h0 = sb.hp; run(s, 2 * DAY, () => { rich(b); return false; }); ok(shipHp(sb) > h0, `จอดท่าแล้วซ่อมเอง ${h0} → ${shipHp(sb)}`); }

// 5) เรือเฝ้าน่านน้ำยึดเรือสินค้าของประเทศศัตรู · ไม่ยิงเรือของประเทศที่ไม่ใช่ศัตรู/คู่สนธิสัญญา
{ const { s } = setup(), a = s.nations[A], b = s.nations[B], g = ship(s, A, "warship", true), m = ship(s, B, "merchant");
  Object.assign(b, { wood: 900, stone: 500 }); Object.assign(a, { wood: 0, stone: 0, gold: 2000 });
  const sent = command(s, { type: "shipSend", nation: B, ship: m.id, task: "trade", target: A }); ok(sent.ok && sent.sailed, "เรือสินค้าของ B ออกมาค้าขายที่ A");
  const hp0 = shipHp(m); let quay = run(s, 4 * DAY, () => { a.food = Math.max(a.food, 300); return m.st === "quay"; });
  ok(quay && shipHp(m) === hp0 && shipHp(g) === WS.hp && m.nat === B, "ไม่เป็นศัตรูกัน: เรือสินค้าเข้าเทียบท่าได้ ไม่ถูกยิง");
  run(s, 4 * DAY, () => m.st === "moor");
  // กลายเป็นศัตรู (ความสัมพันธ์ ≤ −40) ระหว่างเที่ยวถัดไป
  Object.assign(b, { wood: 900, stone: 500 }); Object.assign(a, { wood: 0, stone: 0, gold: 2000 }); m.rest = 0;
  ok(command(s, { type: "shipSend", nation: B, ship: m.id, task: "trade", target: A }).sailed, "ออกเที่ยวที่สอง");
  const cargo = { ...m.cargo }, load = Object.values(cargo).reduce((x, y) => x + y, 0), bPeople = s.people.filter(p => p.alive && p.nation === B).length;
  relate(s, A, B, -60 - relOf(s, A, B)); ok(hostile(s, A, B), "ความสัมพันธ์ −60: เป็นศัตรูกัน");
  s.pacts.push([A, B, 1]); ok(!hostile(s, A, B), "มีสนธิสัญญา: ไม่เป็นศัตรูกันแม้ความสัมพันธ์แย่"); s.pacts.length = 0;
  let hunt = false; const w0 = a.wood + a.stone;
  const taken = run(s, 4 * DAY, () => { a.food = Math.max(a.food, 300); if (g.st === "hunt") hunt = true; return m.nat === A; });
  ok(hunt && taken, "เรือเฝ้าน่านน้ำออกสกัดและยึดเรือสินค้าของศัตรู");
  ok(navy(s).ships.includes(m) && m.hp === Math.floor(NAVAL.kinds.merchant.hp * NAVAL.war.prize) && m.crew.length === 0, "เรือที่ถูกยึดเปลี่ยนเจ้าของ เหลือพลังชีวิต 30%");
  ok(s.people.filter(p => p.alive && p.nation === B).length === bPeople && s.people.every(p => p.sea !== m.id), "ลูกเรือถูกปล่อยกลับบ้าน ไม่ตาย");
  ok(newsOf(s, B, /เรือถูกยึด/) && newsOf(s, A, /ยึดเรือศัตรูได้/), "ข่าวยึดเรือทั้งสองฝ่าย");
  ok(run(s, 2 * DAY, () => m.st === "moor" && g.st === "moor") && m.i === m.home && shipsOf(s, A).includes(m), "เรือที่ยึดได้แล่นมาจอดท่าของผู้ยึด");
  ok(load > 0 && a.wood + a.stone >= w0 + load - 1, `ของบนเรือที่ยึดได้เข้าคลังผู้ยึด (${load})`); }

// 6) บันทึก/โหลดกลางการยกพลขึ้นบก · เซฟเก่า (เรือไม่มีช่อง hp/guard/army) เดินต่อได้
{ const o = landing("land"), { s, sh } = o; run(s, 200);
  const d = JSON.parse(JSON.stringify(serializeSim(s, orig))), s2 = restoreSim({ ...W, tile: Uint8Array.from(W.tile) }, d);
  ok(JSON.stringify(navy(s2)) === JSON.stringify(navy(s)) && s2.beasts.filter(q => q.ship === sh.id).length === s.beasts.filter(q => q.ship === sh.id).length, "เรือรบ ทหารที่ขึ้นบก และสถานะสงครามทางเรือ บันทึกและโหลดครบ");
  for (let i = 0; i < 2 * DAY; i++) { step(s); step(s2); }
  ok(simHash(s) === simHash(s2) && JSON.stringify(navy(s)) === JSON.stringify(navy(s2)), "โหลดแล้วเดินต่อได้ผลเท่าเดิม (ทหารกลับขึ้นเรือ เรือกลับบ้าน)");
  ok(navy(s2).ships.find(q => q.id === sh.id).st !== "land", "หลังโหลด ทหารกลับขึ้นเรือและเรือถอนสมอได้ตามปกติ");
  const old = JSON.parse(JSON.stringify(serializeSim(s, orig))); delete old.realm.navy.war;
  for (const q of old.realm.navy.ships) { delete q.hp; delete q.guard; delete q.army; delete q.pday; delete q.prey; delete q.looted; }
  const s3 = restoreSim({ ...W, tile: Uint8Array.from(W.tile) }, old), q3 = navy(s3).ships.find(q => q.id === sh.id);
  for (let i = 0; i < 2 * DAY; i++) step(s3);
  ok(shipHp(q3) === shipMax(q3) && !q3.guard, "เซฟเก่า: เรือพลังชีวิตเต็ม ไม่เฝ้าน่านน้ำ เดินต่อได้ไม่พัง");
  s3.nations[A].troops = 3; rich(s3.nations[A]); run(s3, 3 * DAY, () => q3.st === "moor");
  ok(command(s3, { type: "shipGuard", nation: A, ship: q3.id, on: true }).on === true, "เซฟเก่า: สั่งเฝ้าน่านน้ำได้"); }

// 7) สองรอบได้ผลเท่ากัน
{ const go = () => { const o = landing(); return { h: simHash(o.s), j: JSON.stringify(navy(o.s)), t: o.a.troops }; }, x = go(), y = go();
  ok(x.h === y.h && x.j === y.j && x.t === y.t, "ยกพลขึ้นบกสองรอบได้ผลเท่ากันทุกบิต"); }

// 8) AI: มีอู่และของพอ ต่อเรือรบ 1 ลำ เฝ้าน่านน้ำ · แก้แค้นเมืองที่มีรั้วด้วยการยกพลขึ้นบก
{ const { s } = setup(), a = s.nations[A], b = s.nations[B]; a.autoBuild = true; for (const o of s.nations) o.roadAuto = false;      // ถนนอัตโนมัติ (airoads.js) ไม่เกี่ยวกับเทสนี้ ปิดไว้ให้ลำดับเหตุการณ์คงที่
 
  const YEAR = DAY * CFG.DAYS_PER_SEASON * 4;      // เมืองใหญ่พอมีลูกเรือ (AI ต่อเรือรบเมื่อมีผู้ใหญ่ 14 คนขึ้นไป): ให้เด็กโตเป็นผู้ใหญ่
  const feedAI = () => { rich(a); a.troops = Math.max(a.troops, 4); let ad = s.people.filter(p => p.alive && p.nation === A && (s.t - p.born) / YEAR >= CFG.ADULT_AGE).length; for (const p of s.people) if (ad < 18 && p.alive && p.nation === A && (s.t - p.born) / YEAR < CFG.ADULT_AGE) { p.born = s.t - 22 * YEAR; ad++; } for (const q of shipsOf(s, A)) if (q.st === "build" && q.prog < NAVAL.kinds[q.kind].work - 5) q.prog = NAVAL.kinds[q.kind].work - 5; };
  let ws = null; run(s, 14 * DAY, () => { feedAI(); ws = shipsOf(s, A).find(q => q.kind === "warship" && q.st !== "build"); return !!ws; });
  ok(ws && ws.guard === 1 && shipsOf(s, A).filter(q => q.kind === "warship").length === 1, "AI ต่อเรือรบ 1 ลำ และให้เฝ้าน่านน้ำ " + shipsOf(s, A).map(q => q.kind).join(","));
  run(s, 5 * DAY, () => { feedAI(); return shipsOf(s, A).filter(q => q.kind === "warship").length > 1; });
  ok(shipsOf(s, A).filter(q => q.kind === "warship").length === 1, "AI ไม่ต่อเรือรบเกิน 1 ลำ");
  // B ล้อมรั้ว แล้ว A แค้น B
  const bx = b.cx + 3, by = b.cy + 3; let fence = null;
  for (let r = 3; r < 14 && !fence; r++) for (let d = -r; d <= r && !fence; d++) for (const [fx, fy] of [[d, r], [d, -r], [r, d], [-r, d]]) { if (fence) break; rich(b); if (command(s, { type: "build", nation: B, kind: "palisade", x: b.cx + fx, y: b.cy + fy }).ok) { fence = s.buildings[s.buildings.length - 1]; fence.type = "palisade"; fence.progress = 0; } }
  ok(fence, "B มีรั้ว");
  relate(s, A, B, -70 - relOf(s, A, B)); let sea = false, landArmy = false;
  run(s, 14 * DAY, () => { feedAI(); b.online = true; if (relOf(s, A, B) > -60) relate(s, A, B, -70 - relOf(s, A, B)); if (ws.task && ws.task.k === "land") sea = true; if (s.beasts.some(q => q.from === A && q.ship === undefined && !q.cat)) landArmy = true; return sea && ws.st === "land"; });
  ok(sea, "AI ใช้เรือรบยกพลขึ้นบกแทนการเดินทัพเมื่อเมืองเป้าหมายมีรั้ว (เดินทัพทางบกด้วย: " + landArmy + ")"); }

console.log(fails ? `naval2: ${fails} ข้อไม่ผ่าน` : "กองเรือรบ: ต่อเรือรบ ยกพลขึ้นบก ยิงถล่ม รบทางเรือ เฝ้าน่านน้ำ บันทึก/โหลด AI ✔");
if (fails) process.exit(1);
