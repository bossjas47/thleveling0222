// ศิลาเดินทาง: ตำแหน่งคงที่ทุกเครื่อง · อยู่บนพื้นเดินได้ · กติกาวาร์ป (ต้องยืนที่ศิลา ไม่มีศัตรูใกล้ ไม่อยู่ในถ้ำ พัก 30 วิ) · พวกพ้องตามไป
import { generateWorld, passable } from "../src/world.js";
import { createSim } from "../src/sim.js";
import { waystones, wsNear, wsWarp, WS_CD } from "../src/waystone.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const W = generateWorld(), s = createSim(W), L = waystones(W), n = W.n;
ok(L.length >= 20, "มีศิลาพอ " + L.length);
ok(JSON.stringify(waystones(generateWorld())) === JSON.stringify(L), "สร้างโลกใหม่ได้ศิลาที่เดิม");
ok(L.every(q => passable(W.tile[q.y * n + q.x]) && passable(W.tile[(q.y + 1) * n + q.x])), "ศิลาอยู่บนพื้นเดินได้");
ok(new Set(L.map(q => q.name)).size === L.length, "ชื่อไม่ซ้ำ");
// ขุดภูเขา/เปลี่ยนพื้นภายหลังไม่ทำให้ตำแหน่งเปลี่ยน (คิดจากพื้นตอนสร้างโลก)
{ const W2 = generateWorld(); createSim(W2); for (let i = 0; i < W2.tile.length; i += 7) W2.tile[i] = 0; ok(JSON.stringify(waystones(W2)) === JSON.stringify(L), "ตำแหน่งไม่ขึ้นกับพื้นปัจจุบัน"); }
const A = L[0], B = L[1];
const mk = () => ({ hero: { x: A.x + 0.5, y: A.y + 1.5, hp: 100 }, allies: [{ x: 0, y: 0 }, { x: 0, y: 0 }], monsters: [], events: [], cave: null, rand: Math.random, now: 100 });
{ const a = mk(); ok(wsNear(W, a.hero.x, a.hero.y, 3) === A, "ยืนที่ศิลา A");
  ok(wsWarp(a, W, { id: B.id }, a.now) === true, "วาร์ปไป B ได้");
  ok(Math.hypot(a.hero.x - B.x, a.hero.y - B.y) < 3, "ร่างไปถึง B");
  ok(a.allies.every(u => Math.hypot(u.x - a.hero.x, u.y - a.hero.y) < 3), "พวกพ้องตามไป");
  ok(a.wp && a.wp.id === B.id, "จดปลายทางไว้ส่งให้เซิร์ฟเวอร์");
  ok(typeof wsWarp(a, W, { id: A.id }, a.now + 5) === "string", "ยังพักอยู่ วาร์ปซ้ำไม่ได้");
  ok(wsWarp(a, W, { id: A.id }, a.now + WS_CD + 1) === true, "พักครบแล้ววาร์ปกลับได้"); }
{ const a = mk(); a.monsters.push({ x: a.hero.x + 4, y: a.hero.y, hp: 10 }); ok(/ศัตรู/.test(wsWarp(a, W, { id: B.id }, 100)), "มีศัตรูใกล้ วาร์ปไม่ได้");
  a.monsters[0].pvp = 7; ok(/ผู้เล่นศัตรู/.test(wsWarp(a, W, { id: B.id }, 100)), "ผู้เล่นศัตรูอยู่ใกล้ วาร์ปไม่ได้");
  a.monsters[0].x += 20; ok(wsWarp(a, W, { id: B.id }, 100) === true, "ผู้เล่นศัตรูอยู่ไกล วาร์ปได้"); }
{ const a = mk(); a.cave = {}; ok(typeof wsWarp(a, W, { id: B.id }, 100) === "string", "ในถ้ำวาร์ปไม่ได้"); }
{ const a = mk(); a.hero.x += 20; ok(/ต้องยืน/.test(wsWarp(a, W, { id: B.id }, 100)), "ไม่ได้ยืนที่ศิลา วาร์ปไม่ได้"); }
{ const a = mk(), N = s.nations[0]; ok(wsWarp(a, W, { id: 0, x: N.cx, y: N.cy + 2 }, 100) === true && Math.hypot(a.hero.x - N.cx, a.hero.y - N.cy - 2.5) < 1, "กลับเมืองหลวงได้"); }
console.log(fails ? `ways1: ${fails} FAIL` : "ways1: ศิลาเดินทาง ✔"); if (fails) process.exit(1);
