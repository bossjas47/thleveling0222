// ไฟลามและซากอาคาร (fire.js)
import { FIRE, startFire, isFlammable } from "../src/fire.js";
import { createSim, step, command } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG } from "../src/config.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const fresh = () => { const s = createSim(generateWorld()); while (s.t < 3 * CFG.DAY + 8 * 60) step(s); return s; };   // 8 โมงเช้า วันที่ 4 (มีบ้านแล้ว)
const houses = (s, nid) => s.buildings.filter(b => b.nation === nid && b.type === "house" && isFlammable(b));
// 1) ไฟเล็ก: ชาวบ้านวิ่งมาดับได้ทัน
{ const s = fresh(), nid = 2, b = houses(s, nid)[0];
  ok(b && startFire(s, b), "จุดไฟได้"); ok(!startFire(s, b), "ไหม้อยู่แล้วจุดซ้ำไม่ได้");
  let crew = 0; for (let i = 0; i < FIRE.burn && b.fire; i++) { step(s); crew = Math.max(crew, s.people.filter(p => p.state === "fire" && p.fireB === b.id).length); }
  ok(crew >= 3, "ชาวบ้านมาช่วยดับ " + crew);
  ok(!b.fire && !b.broken, "ดับไฟได้ทัน อาคารไม่พัง");
  ok(!s.people.some(p => p.state === "fire"), "ดับแล้วทุกคนกลับไปทำอย่างอื่น");
  ok(s.news.some(n => n.title === "ดับไฟสำเร็จ"), "มีข่าวดับไฟสำเร็จ"); }
// 2) ไฟแรงไม่มีคนดับ: ลามไปอาคารไม้ใกล้ ๆ แล้วไหม้วอดเป็นซาก ซ่อมฟรีได้
{ const s = fresh(), nid = 2, n = s.world.n;
  for (const p of s.people) if (p.nation === nid) p.controlled = true;              // ไม่มีใครมาดับ
  const H = houses(s, nid); let b = null, near = null;
  for (const a of H) { const o = H.find(c => c !== a && Math.max(Math.abs(c.x - a.x), Math.abs(c.y - a.y)) <= FIRE.near - 1); if (o) { b = a; near = o; break; } }
  if (!b) { b = H[0]; const x = b.x + 2, y = b.y; s.bgrid[y * n + x] = s.buildings.length; s.buildings.push(near = { id: s.buildings.length, type: "house", nation: nid, x, y }); }
  startFire(s, b);
  for (let i = 0; i <= FIRE.burn; i++) step(s);
  ok(b.broken && b.ruin === "fire" && !b.fire, "ไหม้วอดเป็นซาก");
  ok(s.bgrid[b.y * n + b.x] === b.id, "ซากยังอยู่บนแผนที่");
  ok(near.fire || near.broken, "ไฟลามไปหลังข้าง ๆ");
  const r = command(s, { type: "repair", nation: nid, building: b.id }); ok(r.ok && !b.broken && !b.ruin, "ซ่อมซากฟรี"); }
// 3) สายไฟไม่ติดไฟ · อาคารหินไม่ติดไฟ
{ const s = fresh(); const f = s.buildings.find(b => b.nation === 5 && b.type === "house"); ok(!f || !startFire(s, f), "สายไฟไม่ไหม้");
  ok(!isFlammable({ type: "well" }) && !isFlammable({ type: "tower" }), "บ่อน้ำและหอคอยไม่ไหม้"); }
// 4) รันโลกจริง 16 วัน: ไม่พัง และไม่มีคนค้างสถานะดับไฟโดยไม่มีไฟ
{ const s = createSim(generateWorld()); while (s.t < 16 * CFG.DAY) step(s);
  const lost = s.people.filter(p => p.alive && p.state === "fire" && !(s.buildings[p.fireB] || {}).fire).length;
  ok(lost === 0, "ไม่มีคนค้างดับไฟ " + lost);
  ok((s.realm.fires || []).every(id => s.buildings[id].fire), "รายการไฟตรงกับอาคาร");
  console.log("16 วัน: ซากจากไฟ", s.buildings.filter(b => b.ruin === "fire").length, "หลัง · ข่าวไฟ", s.news.filter(n => n.key === "fire").length); }
console.log(fails ? `fire1: พัง ${fails}` : "fire1: ผ่าน ✔"); process.exit(fails ? 1 : 0);
