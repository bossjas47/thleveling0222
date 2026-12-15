// ความสำคัญของกลุ่มงาน และสูตรความสุขแบบแยกองค์ประกอบ
import { createSim, step, command, prioOf, PRIO_STOP } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG } from "../src/config.js";
import { MOOD_BASE } from "../src/society.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const run = (s, n) => { for (let i = 0; i < n; i++) step(s); };
const W = generateWorld(), orig = Uint8Array.from(W.tile), fresh = () => { W.tile.set(orig); const s = createSim(W); run(s, 2 * CFG.DAY); return s; };      // โลกใหม่ทุกครั้ง (ไม่ให้ป่าที่ถูกตัดในรอบก่อนค้าง)
const nid = 2;
// 1) คำสั่ง
{ const s = fresh();
  ok(!command(s, { type: "policy", nation: nid, pk: "magic", pv: 2 }).ok, "กลุ่มงานที่ไม่มีจริงตั้งไม่ได้");
  ok(!command(s, { type: "policy", nation: nid, pk: "wood", pv: 3 }).ok, "ระดับต้องเป็น -1 0 1 2");
  ok(command(s, { type: "policy", nation: nid, pk: "wood", pv: 2 }).ok && prioOf(s.nations[nid], "wood") === 2, "ตั้งไม้สำคัญสูง");
  ok(command(s, { type: "policy", nation: nid, pk: "wood", pv: 1 }).ok && !("wood" in s.nations[nid].prio), "กลับเป็นปกติแล้วลบค่าออก");
  ok(command(s, { type: "policy", nation: nid, pk: "post", pv: PRIO_STOP }).ok && prioOf(s.nations[nid], "post") === -1, "ตั้งหยุด (-1) ได้");
  ok(!command(s, { type: "policy", nation: nid, pk: "post", pv: -2 }).ok, "ระดับ -2 ไม่ได้"); }
// 1b) ประจำอาคาร "หยุด": ไม่มีใครไปประจำอาคาร
{ const s = fresh(), nat = s.nations[nid]; command(s, { type: "join", nation: nid, online: true }); command(s, { type: "policy", nation: nid, ai: 0, pk: "post", pv: PRIO_STOP });
  for (let i = 0; i < 240; i++) step(s);
  let k = 0; for (let i = 0; i < CFG.DAY; i++) { step(s); k += s.people.filter(p => p.alive && p.nation === nid && p.job === "post").length; }
  ok(k === 0, "ประจำอาคารหยุด: ไม่มีคนประจำอาคาร " + k); }
// 2) ไม้สูง vs ต่ำ: โลกเดียวกัน ต่างแค่ความสำคัญ
const woodAfter = v => { const s = fresh(); command(s, { type: "join", nation: nid, online: true }); command(s, { type: "policy", nation: nid, ai: 0 }); command(s, { type: "policy", nation: nid, pk: "wood", pv: v });
  let cut = 0; for (let i = 0; i < 2 * CFG.DAY; i++) { step(s); cut += s.nations[nid].jc.wood; } return cut / (2 * CFG.DAY); };
{ const lo = woodAfter(0), hi = woodAfter(2); ok(hi > lo * 1.3, `ไม้สำคัญสูง คนตัดไม้มากกว่า (ต่ำ ${lo.toFixed(1)} สูง ${hi.toFixed(1)} คนโดยเฉลี่ย)`); }
// 3) ก่อสร้างสูง: ไซต์ละได้ถึง 4 คน
{ const s = fresh(), nat = s.nations[nid], n = s.world.n; command(s, { type: "join", nation: nid, online: true }); command(s, { type: "policy", nation: nid, ai: 0, pk: "build", pv: 2 });
  Object.assign(nat, { wood: 900, stone: 900, gold: 900, food: 2000 });
  let placed = false; for (let r = 6; r < 25 && !placed; r++) for (let a = 0; a < 24 && !placed; a++) placed = command(s, { type: "build", nation: nid, kind: "temple", x: Math.round(nat.cx + Math.cos(a / 3.8) * r), y: Math.round(nat.cy + Math.sin(a / 3.8) * r) }).ok;
  let top = 0; for (let i = 0; i < 180; i++) { step(s); top = Math.max(top, nat.jc.build); }
  ok(placed && top >= 3, `ก่อสร้างสูง มีคนช่วยสร้างพร้อมกัน ${top} คน`); }
// 4) สูตรความสุข: ฐาน + องค์ประกอบ = เป้าหมาย · วิหารอยู่ในสูตร (+3 ต่อขั้น)
{ const s = fresh(), nat = s.nations[nid];
  ok(typeof nat.moodGoal === "number" && nat.moodGoal >= 0 && nat.moodGoal <= 100, "มีค่าเป้าหมายความสุข " + nat.moodGoal);
  const b = s.buildings.find(q => q.nation === nid && q.type === "house"); b.type = "temple"; b.kind = "temple"; b.lv = 2;
  run(s, CFG.DAY);
  const t = nat.mood.find(m => m[1] === "วิหาร"); ok(t && t[0] === 6, "วิหารขั้น 2 อยู่ในสูตร +6 " + JSON.stringify(t));
  const nation = nat.mood.filter(m => !/ \d+ คน$/.test(m[1])).reduce((a, m) => a + m[0], 0);   // องค์ประกอบระดับเมือง (ไม่รวมเรื่องรายคนที่แสดงแบบเฉลี่ย)
  const glad = nat.mood.filter(m => / \d+ คน$/.test(m[1]) && m[0] > 0).reduce((a, m) => a + m[0], 0);   // เรื่องรายคนด้านบวก (ทำตามคำขอ) ก็ดันเป้าหมายขึ้นได้ ปัดเศษรวมกันคลาดได้ 1
  ok(MOOD_BASE + nation + glad >= nat.moodGoal - 2 || nat.mood.some(m => / \d+ คน$/.test(m[1]) && m[0] < 0), `เป้าหมาย ${nat.moodGoal} สอดคล้องกับฐาน ${MOOD_BASE} + ${nation}`);
  // สองโลกเหมือนกัน ต่างแค่มีวิหาร: ความสุขสูงกว่า
  const s2 = fresh(); for (const x of [s, s2]) x.nations[nid].feastAt = x.t + 9 * CFG.DAY;   // ปิดงานฉลองทั้งสองโลก ไม่ให้ +15 มากลบผลของวิหาร
  run(s2, CFG.DAY); run(s, 3 * CFG.DAY); run(s2, 3 * CFG.DAY);
  ok(s.nations[nid].happy + s.nations[nid].moodGoal > s2.nations[nid].happy + s2.nations[nid].moodGoal, `มีวิหารมีความสุขกว่า (${s.nations[nid].happy}/${s.nations[nid].moodGoal} > ${s2.nations[nid].happy}/${s2.nations[nid].moodGoal})`); }
console.log(fails ? `prio1: ${fails} FAIL` : "prio1: ความสำคัญกลุ่มงานและสูตรความสุข ✔");
process.exit(fails ? 1 : 0);
