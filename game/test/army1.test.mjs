// ทหารเกณฑ์: ต้องมีค่าย · ไม่เกินความจุค่ายและครึ่งของผู้ใหญ่ · ทหารไม่ทำงานชาวบ้านและออกลาดตระเวน · จ่ายค่าจ้างรายวัน · ไม่มีทองแล้วหนีทัพ · ปลดได้ · ระบบคุมเกณฑ์เอง
import { createSim, step, command } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG } from "../src/config.js";
import { ARMY, armyCap, soldiersOf, draftRoom } from "../src/army.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const s = createSim(generateWorld()), nid = 5, nat = s.nations[nid], days = d => { for (let i = 0; i < d * CFG.DAY; i++) step(s); };
days(3); command(s, { type: "join", nation: nid, online: true });
for (const b of s.buildings) if (b && b.nation === nid && b.type === "camp") b.type = "store";        // เริ่มจากไม่มีค่าย
ok(!command(s, { type: "draft", nation: nid, k: 1 }).ok, "ไม่มีค่าย เกณฑ์ไม่ได้");
const b = s.buildings.find(q => q && q.nation === nid && q.type === "store") || s.buildings.find(q => q && q.nation === nid && (q.type === "market" || q.type === "farm")); b.type = "camp"; b.lv = 1; b.broken = false;
ok(armyCap(s, nat) === ARMY.cap[1], "ค่ายขั้น 1 รับได้ " + armyCap(s, nat));
nat.gold = 5000; nat.food = 5000; nat.volunteer = false;
let r = command(s, { type: "draft", nation: nid, k: 30 }); const lim = Math.min(ARMY.cap[1], Math.floor(nat.adults * ARMY.maxShare));
ok(r.ok && r.n === lim && soldiersOf(s, nat).length === lim, "เกณฑ์ได้ไม่เกินความจุ " + JSON.stringify(r) + " lim " + lim);
ok(!command(s, { type: "draft", nation: nid, k: 1 }).ok && draftRoom(s, nat) === 0, "เต็มแล้วเกณฑ์เพิ่มไม่ได้");
b.lv = 3; ok(armyCap(s, nat) === ARMY.cap[3], "ค่ายขั้น 3 รับได้ " + armyCap(s, nat)); b.lv = 1;
const sol = soldiersOf(s, nat), pos = sol.map(p => [p.x, p.y]); let jobs = 0, pat = 0, moved = 0;
ok(sol.every(p => p.cls), "ทหารทุกคนมีอาชีพนักสู้");
const g0 = nat.gold; for (let i = 0; i < CFG.DAY; i++) { step(s); if (i % 60 === 0) for (const p of sol) { if (p.job) jobs++; if (p.patrol) pat++; } }
sol.forEach((p, i) => { if (Math.abs(p.x - pos[i][0]) + Math.abs(p.y - pos[i][1]) > 2) moved++; });
ok(jobs === 0, "ทหารไม่ทำงานชาวบ้าน " + jobs); ok(pat > 0, "ทหารออกลาดตระเวน " + pat); ok(moved > 0 || pat > 0, "ทหารเดิน " + moved);
ok(soldiersOf(s, nat).length === lim && nat.sol === lim, "ผ่านวันแล้วทหารยังอยู่ครบ " + soldiersOf(s, nat).length);
// หนีทัพ: คลังว่างตอนขึ้นวันใหม่
{ const fresh = sol.filter(p => p.sol === 2).length; while (s.t % CFG.DAY !== CFG.DAY - 1) { step(s); } nat.gold = ARMY.wage; step(s);
  ok(soldiersOf(s, nat).length === 1, "จ่ายได้คนเดียว ที่เหลือหนีทัพ " + soldiersOf(s, nat).length);
  ok(sol.filter(p => !p.sol).every(p => !p.patrol), "หนีทัพแล้วเลิกลาดตระเวน"); if (fresh) ok(sol.some(p => !p.sol && !p.cls) || sol.filter(p => p.sol === 2).length === fresh, "ทหารที่ได้อาชีพตอนเกณฑ์กลับเป็นชาวบ้าน"); }
nat.gold = 5000; r = command(s, { type: "draft", nation: nid, k: 2 }); ok(r.ok, "เกณฑ์ใหม่ได้ " + r.error);
r = command(s, { type: "discharge", nation: nid, person: soldiersOf(s, nat)[0].id }); ok(r.ok && r.n === 1, "ปลดรายคน");
r = command(s, { type: "discharge", nation: nid, k: 60 }); ok(r.ok && soldiersOf(s, nat).length === 0 && nat.sol === 0, "ปลดทั้งหมด");
ok(!command(s, { type: "discharge", nation: nid, k: 1 }).ok, "ไม่มีทหารแล้วปลดไม่ได้");
// อาสาสมัคร: เปิดรับ เมืองมีสุข คลังพอ → มีคนมาสมัครเองภายใน 2 วัน
r = command(s, { type: "volunteer", nation: nid, on: true }); ok(r.ok && r.on === true, "เปิดรับอาสาสมัคร");
{ let got = 0; for (let d = 0; d < 3 && !got; d++) { for (let i = 0; i < CFG.DAY; i++) { nat.happy = 90; nat.gold = 5000; nat.food = 5000; step(s); } got = soldiersOf(s, nat).length; } ok(got >= 1, "มีอาสาสมัคร " + got); }
// ประเทศที่ระบบคุม: เล่นไป 45 วันแล้วมีบางประเทศเกณฑ์ทหารเอง และไม่มีใครเกินความจุ
days(45); const ai = s.nations.filter(o => o.id !== nid);
ok(ai.some(o => soldiersOf(s, o).length > 0), "ระบบคุมเกณฑ์ทหารเอง " + ai.map(o => soldiersOf(s, o).length).join(","));
ok(s.nations.every(o => soldiersOf(s, o).length <= Math.max(armyCap(s, o), 0)), "ไม่มีประเทศไหนเกินความจุค่าย");
console.log(fails ? `army1: ${fails} FAIL` : "army1: ทหารเกณฑ์ ✔"); process.exit(fails ? 1 : 0);
