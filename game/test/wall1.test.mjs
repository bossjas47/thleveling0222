// กำแพงเมืองอัตโนมัติ: เปิด/ปิด · วางเป็นแนวรอบเมือง · ประตูกลางด้าน · ซ่อมเอง · เมืองโตแล้วขยายแนว · AI ระดับ 3 เปิดเอง
import { createSim, step, command, inTerritory } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { peril } from "../src/peril.js";
import { CFG } from "../src/config.js";
import { WALL, wallOn, wallState, wallWant, ring, wallMax } from "../src/wall.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const W = generateWorld(), orig = Uint8Array.from(W.tile);
const fresh = () => { W.tile.set(orig); const s = createSim(W); peril(s).nextGate = 1e15; for (let i = 0; i < 2 * CFG.DAY; i++) step(s); return s; };      // ปิดเกต: เกตแตกฆ่าช่างสร้างกำแพงจนเทสวัดอะไรไม่ได้
const nid = 2;
const fences = (s, auto) => s.buildings.filter(b => b.nation === nid && !b.gone && (b.kind === "palisade" || b.kind === "gate") && (!auto || b.auto));
// คนทั้งเมืองช่วยสร้าง: เร่งให้ไซต์รั้วเสร็จ
const days = (s, d, rich) => { const nat = s.nations[nid]; for (let k = 0; k < d; k++) { if (rich) Object.assign(nat, { stone: Math.max(nat.stone || 0, 400), wood: Math.max(nat.wood, 300), food: Math.max(nat.food, 900) });
  for (let i = 0; i < CFG.DAY; i++) { step(s); if (rich && i % 30 === 0) for (const b of s.buildings) if (b.auto && b.nation === nid && b.type === "site") b.progress = (b.progress || 0) + 20; } } };
// 1) ผู้เล่นปิดไว้ก่อน · เปิดแล้ววาง
{ const s = fresh(), nat = s.nations[nid];
  command(s, { type: "join", nation: nid, online: true });
  ok(!wallOn(nat), "ประเทศผู้เล่นเริ่มแบบปิด");
  days(s, 2, true); ok(fences(s, true).length === 0, "ปิดอยู่ไม่วางรั้ว");
  ok(command(s, { type: "policy", nation: nid, wallAuto: true }).ok && wallOn(nat), "เปิดกำแพงเมืองเองได้");
  days(s, 3, true);
  const f = fences(s, true), r = nat.wallP.r;
  ok(f.length >= 6, "วางรั้วแล้ว " + f.length);
  ok(r >= WALL.min && r <= wallMax(nat), "รัศมีแนวอยู่ในช่วง " + r);
  ok(f.every(b => Math.max(Math.abs(b.x - nat.cx), Math.abs(b.y - nat.cy)) === r), "รั้วทุกช่องอยู่บนแนวเดียวกัน");
  ok(f.every(b => inTerritory(s, nat, b.x, b.y)), "รั้วอยู่ในเขตแดน");
  ok(f.filter(b => b.kind === "gate").every(b => b.x === nat.cx || b.y === nat.cy || ring(s, nat, r).find(c => c.x === b.x && c.y === b.y).gate), "ประตูอยู่กลางด้านหรือบนทางเดิน");
  // 2) สร้างจนครบ
  days(s, 40, true);      // เมืองเล็ก (คนงานน้อย) บนแผนที่ใหญ่: ให้เวลาสร้างพอ
  const st = wallState(s, nat, inTerritory);
  ok(st && st.miss === 0 && st.have > 30, "ล้อมครบแล้ว " + JSON.stringify(st));
  ok(fences(s, true).some(b => b.kind === "gate" && b.type === "gate"), "มีประตูเมือง");
  ok(nat.wallP.done === 1, "บันทึกว่ากำแพงเสร็จแล้ว (แจ้งข่าวครั้งเดียว)");
  // 3) รั้วพัง: ซ่อมเอง
  const b = fences(s, true).find(q => q.type === "palisade"); b.broken = 1; b.hp = 0;
  days(s, 1, true); ok(!b.broken, "รั้วที่ระบบวางพังแล้วซ่อมเอง");
  // 4) ปิดแล้วหยุด รั้วเดิมยังอยู่
  const had = fences(s).length; command(s, { type: "policy", nation: nid, wallAuto: false });
  ok(!wallOn(nat), "ปิดได้"); days(s, 1, true); ok(fences(s).length === had, "ปิดแล้วรั้วเดิมยังอยู่");
  // 5) เมืองโตเลยแนว: แนวใหม่กว้างขึ้น พอครบแล้วรื้อแนวเก่า
  command(s, { type: "policy", nation: nid, wallAuto: true });
  const r0 = nat.wallP.r; nat.clv = 5;
  let placed = false;
  for (let d = r0 + 4; d < wallMax(nat) - 1 && !placed; d++) for (let k = -6; k <= 6 && !placed; k++) placed = command(s, { type: "build", nation: nid, kind: "well", x: nat.cx + k, y: nat.cy + d }).ok;
  ok(placed, "วางอาคารนอกแนวเดิมได้");
  ok(wallWant(s, nat) >= r0 + WALL.grow, "ต้องการแนวกว้างขึ้น " + wallWant(s, nat));
  days(s, 40, true);
  ok(nat.wallP.r > r0, `ขยายแนวเป็น ${nat.wallP.r} (เดิม ${r0})`);
  const inner = fences(s, true).filter(q => Math.max(Math.abs(q.x - nat.cx), Math.abs(q.y - nat.cy)) === r0);
  ok(!nat.wallP.old ? inner.length === 0 : true, "แนวใหม่ครบแล้วรื้อแนวเก่า เหลือ " + inner.length); }
// 6) ประเทศ AI ระดับเมือง 3 เปิดเอง ระดับ 1 ไม่เปิด
{ const s = fresh(), a = s.nations.find(q => !q.player && !q.dormant && q.id !== nid);
  a.clv = 1; ok(!wallOn(a), "AI ระดับ 1 ยังไม่สร้างกำแพง");
  a.clv = WALL.aiLevel; ok(wallOn(a), "AI ระดับ 3 สร้างกำแพงเอง");
  a.wallAuto = false; ok(!wallOn(a), "ตั้งปิดไว้แล้วไม่สร้าง"); }
console.log(fails ? `wall1: ${fails} FAIL` : "wall1: กำแพงเมืองอัตโนมัติ ✔");
process.exit(fails ? 1 : 0);
