// ถนนอัตโนมัติ (airoads.js): ผู้เล่นเริ่มแบบปิด · AI เปิดเอง · วางถนนในเมือง · เคารพงบไม้หิน · ผลเหมือนกันทุกเครื่อง
import { createSim, step, command } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG } from "../src/config.js";
import { civic } from "../src/civic.js";
import { ROADS, roadOn, route, streetTargets } from "../src/airoads.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const W = generateWorld(), orig = Uint8Array.from(W.tile);
const fresh = () => { W.tile.set(orig); const s = createSim(W); for (let i = 0; i < 2 * CFG.DAY; i++) step(s); return s; };
const nid = 2;
const roadsOf = s => { let k = 0; const R = civic(s).roads; for (const i in R) if (R[i]) k++; return k; };
const days = (s, d, rich) => { for (let k = 0; k < d; k++) { if (rich) for (const nat of s.nations) Object.assign(nat, { stone: Math.max(nat.stone || 0, 400), wood: Math.max(nat.wood, 400), food: Math.max(nat.food, 900) }); for (let i = 0; i < CFG.DAY; i++) step(s); } };
// 1) ผู้เล่นปิดไว้ก่อน เปิดแล้ววาง
{ const s = fresh(), nat = s.nations[nid];
  command(s, { type: "join", nation: nid, online: true });
  ok(!roadOn(nat), "ประเทศผู้เล่นเริ่มแบบปิด");
  ok(roadOn(s.nations[nid === 0 ? 1 : 0]), "ประเทศ AI เปิดเอง");
  for (const o of s.nations) if (o.id !== nid) o.roadAuto = false;
  const r0 = roadsOf(s); days(s, 4, true); ok(nat.pop >= ROADS.minPop && roadsOf(s) === r0, "ปิดอยู่ไม่วางถนนเพิ่ม " + r0 + " → " + roadsOf(s));
  ok(command(s, { type: "policy", nation: nid, roadAuto: true }).ok && roadOn(nat), "เปิดถนนเองได้");
  days(s, 2, true);
  const r1 = roadsOf(s); ok(r1 > 0 && nat.roadP && nat.roadP.n >= 1, "วางถนนช่วงแรกแล้ว " + r1);
  days(s, 12, true);
  const r2 = roadsOf(s); ok(r2 > r1, "ถนนยาวขึ้นตามเวลา " + r1 + " → " + r2);
  ok(nat.roadP.n <= 1 + Math.ceil(14 / ROADS.every), "ไม่วางถี่เกินรอบ " + nat.roadP.n);
  const R = civic(s).roads, n = s.world.n; let onB = 0; for (const i in R) if (R[i] && s.bgrid[i] >= 0 && s.buildings[s.bgrid[i]].type !== "site") onB++;
  ok(streetTargets(s, nat).length >= 4, "มีเป้าถนนในเมือง");
  // ของไม่พอไม่วาง
  nat.roadP.at = 0; nat.wood = ROADS.keepWood; nat.stone = ROADS.keepStone; const w0 = nat.wood, k0 = nat.roadP.n;
  for (let i = 0; i < CFG.DAY; i++) { nat.wood = Math.min(nat.wood, w0); nat.stone = Math.min(nat.stone, ROADS.keepStone); step(s); }
  ok(nat.roadP.n === k0, "ของเหลือน้อยไม่วางถนน");
  ok(command(s, { type: "policy", nation: nid, roadAuto: false }).ok && !roadOn(nat), "ปิดได้");
  const p = route(s, nat, nat.cx, nat.cy + 1, nat.cx + 5, nat.cy + 6); ok(!p || p.length >= 6, "หาแนวได้");
}
// 2) AI วางเอง และผลเหมือนกันสองรอบ
{ const run = () => { const s = fresh(); days(s, 16, true); return s; };
  const a = run(), ra = JSON.stringify(Object.keys(civic(a).roads).filter(i => civic(a).roads[i]));
  ok(roadsOf(a) > 0, "AI วางถนนเอง " + roadsOf(a));
  ok(a.nations.filter(o => o.roadP && o.roadP.n > 0).length >= 3, "หลายประเทศมีถนน " + a.nations.map(o => o.roadP ? o.roadP.n : 0));
  const b = run(), rb = JSON.stringify(Object.keys(civic(b).roads).filter(i => civic(b).roads[i]));
  ok(ra === rb, "ผลเหมือนกันทุกเครื่อง");
}
console.log(fails ? `ถนนอัตโนมัติ: ${fails} FAIL` : "ถนนอัตโนมัติ ✔"); process.exit(fails ? 1 : 0);
