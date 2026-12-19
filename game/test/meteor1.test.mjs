// ดาวตก: มีผู้เล่นแล้วดาวตกตามรอบ · เตือนก่อนตก · ไกลจากเมือง · เก็บได้ครั้งเดียวหลังตก · ทอง+ของเข้าคลัง · หายเองใน 1 วัน · สองรอบผลเท่ากัน
import { createSim, step, command, simHash, serializeSim, restoreSim } from "../src/sim.js";
import { generateWorld, passable } from "../src/world.js";
import { CFG } from "../src/config.js";
import { meteors, MET } from "../src/meteor.js";
import { terr } from "../src/terr.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const W = generateWorld(), orig = Uint8Array.from(W.tile), nid = 3;
const fresh = () => { W.tile.set(orig); const s = createSim(W); command(s, { type: "join", nation: nid }); return s; };
const until = (s, fn, max) => { for (let i = 0; i < max; i++) { if (fn()) return true; step(s); } return fn(); };
{ const s = fresh(), M = meteors(s), nat = s.nations[nid];
  ok(until(s, () => M.list.length > 0, 3 * CFG.DAY), "ดาวตกเกิดภายใน 3 วัน");
  const m = M.list[0];
  ok(m && m.land > s.t, "เตือนก่อนตก");
  ok(m && passable(W.tile[m.y * W.n + m.x]), "ตกบนพื้นเดินได้");
  ok(m && s.nations.filter(o => !o.dormant).every(o => Math.hypot(o.cx - m.x, o.cy - m.y) >= terr(o) + 20), "ไกลจากเขตเมือง");
  const hero = s.people.find(p => p.alive && p.nation === nid && !p.undead);
  ok(command(s, { type: "possess", nation: nid, person: hero.id, cls: "sword" }).ok, "สิงร่าง");
  ok(!command(s, { type: "metClaim", nation: nid, id: m.id }).ok, "ยังไม่ตก เก็บไม่ได้");
  until(s, () => s.t >= m.land, CFG.DAY);
  const g0 = nat.gold, inb = (nat.inbox || []).length, r = command(s, { type: "metClaim", nation: nid, id: m.id });
  ok(r.ok && nat.gold > g0 && (nat.inbox || []).length === inb + 1, "เก็บได้ ทองและของเข้าคลัง " + JSON.stringify(r));
  ok(!command(s, { type: "metClaim", nation: nid, id: m.id }).ok, "เก็บซ้ำไม่ได้");
  ok(!command(s, { type: "metClaim", nation: 1, id: m.id }).ok, "ประเทศอื่นเก็บต่อไม่ได้");
  for (let i = 0; i < 61; i++) step(s); ok(!M.list.some(q => q.id === m.id), "เก็บแล้วหายจากแผนที่");
  // บันทึก/โหลด
  const d = JSON.parse(JSON.stringify(serializeSim(s, orig))); W.tile.set(orig); const s2 = restoreSim(W, d); ok(meteors(s2).nextId === M.nextId, "บันทึก/โหลดสถานะดาวตก"); }
// ไม่มีใครเก็บ: หายเองหลังตก 1 วัน
{ const s = fresh(), M = meteors(s); until(s, () => M.list.length > 0, 3 * CFG.DAY); const m = M.list[0];
  until(s, () => s.t > m.land + MET.stay + 60, 2 * CFG.DAY); ok(!M.list.some(q => q.id === m.id), "ไม่มีคนเก็บ หายเองใน 1 วัน"); }
// ไม่มีผู้เล่น: ไม่มีดาวตก · สองรอบผลเท่ากัน
{ W.tile.set(orig); const s = createSim(W); for (let i = 0; i < 3 * CFG.DAY; i++) step(s); ok(!meteors(s).list.length && meteors(s).nextId === 1, "ไม่มีผู้เล่นไม่มีดาวตก"); }
{ const run = () => { const s = fresh(); for (let i = 0; i < 3 * CFG.DAY; i++) step(s); return simHash(s) + JSON.stringify(meteors(s)); }; ok(run() === run(), "สองรอบผลเท่ากัน"); }
console.log(fails ? `meteor1: ${fails} FAIL` : "meteor1: ดาวตก ✔"); if (fails) process.exit(1);
