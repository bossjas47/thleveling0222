// ชาวเงา รอบ 4 "ราชันแห่งเงา": ท่าตีเองแรงตามค่าพลัง (อำนาจผู้ปกครอง ก้าวเงาสังหาร พายุกริชเงา ปลดผนึกราชัน · อัลติประหารราตรี) · ขุนพล 5 ตน (มีผู้พิทักษ์) · ผูกเงาศพละ 3 ครั้ง
import { generateWorld, T } from "../src/world.js";
import { createSim } from "../src/sim.js";
import { PATHS } from "../src/config.js";
import * as ACT from "../src/action.js";
import * as SK from "../src/skills.js";
import { H } from "../src/hunter.js";

const ok = (c, m) => { if (!c) throw new Error(m); };
const pass = m => console.log(`${m} ✔`);
const HOOKS = ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop", "onGen"];
const dt = 1 / 30, SH = PATHS.findIndex(n => n.id === "shadow"), S = createSim(generateWorld());
const mob = (a, x, y, o) => { const m = { id: a.nextId++, kind: "orc", lvl: 40, x, y, hp: 1e8, max: 1e8, dmg: 50, cd: 9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, still: 1, ...o }; a.monsters.push(m); return m; };
const frame = (a, inp = {}) => ACT.update(a, dt, { mx: 0, my: 0, ...inp });
const at = type => SK.BOOK[PATHS[SH].skills.findIndex(d => d.type === type)];
function arena(gens = true) {
  const a = ACT.createAction(S); for (const k of HOOKS) a[k] = () => {};
  const p = S.people.find(q => q.alive && q.nation === SH && !q.child && !q.shade); p.cls = "sword"; p.lvl = 60; ACT.enter(a, p);
  ACT.enterCave(a, 951, 3, "หอ", { tag: "tower", floor: 3, lvl: 60, kinds: ["orc"], boss: { kind: "dgboss", name: "x", hp: 1e7, dmg: 1 } });
  a.cave.tile.fill(T.GRASS); a.monsters.length = 0; a.allies.length = 0; a.hazards.length = 0; a.spawnIn = 1e9; p.x = 40.5; p.y = 40.5; a.face = { x: 1, y: 0 }; a.rand = () => 0.01;
  const h = H(a.bag); h.sl = [5, 5, 5, 5, 5, 0, 0, 0, 0, 5]; h.ul = 0; h.lvls = 60; a.mp = 1e5;
  if (gens) { const G = ACT.gensOf(a.bag); G.length = 0; for (const [kind, role, name] of [["bloodknight", "knight", "ก"], ["archmage", "mage", "ข"], ["spiderq", "beast", "ค"], ["golem", "guard", "ง"], ["stormknight", "knight", "จ"]]) G.push({ kind, role, name }); a.genAt = 0; frame(a); frame(a); }
  return { a, p };
}
const cast = (a, i, inp) => { a.pcd[i] = 0; a.mp = 1e5; frame(a, { path: i, ...inp }); return a.pcd[i] > 0; };
const gens = a => a.allies.filter(u => u.gen !== undefined);
const sold = (a, x, y) => { const src = { sum: "shadow", kind: "orc", name: "เงา", max: 400, dmg: 3, speed: 3, tint: "shadow", lvl0: 1 }; a.army.push(src); const u = { id: a.nextId++, kind: "orc", name: "เงา", x, y, hp: 400, max: 400, dmg: 3, speed: 3, life: Infinity, tint: "shadow", cd: 9, flash: 0, dirX: 1, src }; a.allies.push(u); return u; };

ok(ACT.GEN_MAX === 5 && ACT.GEN_DOWN === 20 && ACT.genRole("golem") === "guard" && ACT.GEN_ROLE.guard, "ขุนพลสูงสุด 5 ตน ฟื้น 20 วิ มีบทบาทผู้พิทักษ์");
{ const { a, p } = arena(); ok(gens(a).length === 5, `ขุนพลต้องออกมาครบ 5 ตน (${gens(a).length})`);
  const at0 = ACT.heroMods(a, p).atk; a.allies.splice(a.allies.indexOf(gens(a)[0]), 1); frame(a); ok(Math.abs(at0 / ACT.heroMods(a, p).atk - 1.2 / 1.16) < 0.01, "ราชันแห่งเงา: ขุนพลตนละ +4% ค่าพลัง");
  ACT.leave(a); }
pass("ขุนพล 5 ตน · ผู้พิทักษ์ · ราชันแห่งเงา");
const dummy = (a, x, y, o) => mob(a, x, y, { dmg: 500, cd: 0, ...o });
{ // อำนาจผู้ปกครอง: ดึงมาตรึงหน้า ตีเราไม่ได้ รัวดาบ 8 ครั้ง
  const { a, p } = arena(false), ms = [dummy(a, p.x + 8, p.y), dummy(a, p.x + 6, p.y + 1), dummy(a, p.x + 9, p.y - 1)], far = dummy(a, p.x - 9, p.y);
  ok(cast(a, at("rauth")), "อำนาจผู้ปกครองต้องใช้ได้"); for (let k = 0; k < 9; k++) frame(a); ok(ms.every(m => Math.hypot(m.x - p.x, m.y - p.y) < 2.8 && m.cc > 1 && m.authT > a.now) && Math.max(...ms.map(m => m.y)) - Math.min(...ms.map(m => m.y)) > 2 && Math.hypot(far.x - p.x, far.y - p.y) > 5, "ดึงศัตรูหน้ามาตรึงตรงหน้า");
  const before = ms.map(m => m.hp); for (let k = 0; k < 45; k++) frame(a); far.x = 999;
  ok(ms.every((m, k) => before[k] - m.hp > 0), "รัวดาบโดนทุกตัว"); ACT.leave(a); }
pass("อำนาจผู้ปกครอง");
{ // ก้าวเงาสังหาร: โผล่หลัง คริ · ฆ่าได้พักเสร็จ
  const { a, p } = arena(false), m = mob(a, p.x + 6, p.y); ok(cast(a, at("sstab")) && p.x > m.x && m.hp < m.max, "โผล่หลังเป้าแล้วแทง");
  const w = mob(a, p.x + 3, p.y, { hp: 1, max: 100 }); a.monsters.splice(a.monsters.indexOf(m), 1); cast(a, at("sstab")); ok(!(w.hp > 0), "แทงตาย"); frame(a); frame(a); ok(!(a.pcd[at("sstab")] > 0), "ฆ่าได้ ท่าพักเสร็จทันที"); ACT.leave(a); }
pass("ก้าวเงาสังหาร");
{ // พายุกริชเงา: ไปกลับ 2 รอบ · ตราเงา +15%
  const { a, p } = arena(false), ms = [mob(a, p.x + 4, p.y), mob(a, p.x + 6, p.y + 2)]; ok(cast(a, at("sdagger")) && ms.every(m => m.sdT > a.now), "กริชโดนและติดตรา");
  const d1 = ms[0].max - ms[0].hp; for (let k = 0; k < 20; k++) frame(a); ok(ms[0].max - ms[0].hp > d1 * 1.6, "กริชกลับมาโดนอีกรอบ");
  const m = ms[0]; m.hp = m.max; a.ctx = null; ACT.hit(a, m, 1000, 0, 0); const a1 = m.max - m.hp; m.sdT = 0; m.hp = m.max; ACT.hit(a, m, 1000, 0, 0); ok(Math.abs(a1 / (m.max - m.hp) - 1.15) < 0.05, "ตราเงา: รับดาเมจ +15%"); ACT.leave(a); }
pass("พายุกริชเงา");
{ // ปลดผนึกราชัน
  const { a, p } = arena(false), at0 = ACT.heroMods(a, p).atk; ok(cast(a, at("sunseal")) && Math.abs(ACT.heroMods(a, p).atk / at0 - 1.2) < 0.01, "ค่าพลัง +20%");
  const m = mob(a, p.x + 1, p.y), far = mob(a, p.x + 5, p.y); let n = 0; for (let k = 0; k < 300 && far.hp === far.max; k++) { frame(a, { attack: true }); } ok(far.hp < far.max, "ตีปกติครบ 4 ครั้งปล่อยคลื่นดาบโดนตัวไกล"); ACT.leave(a); }
pass("ปลดผนึกราชัน");
{ // ประหารราตรี
  const { a, p } = arena(false), ox = p.x, oy = p.y, ms = [3, 6, 9, 12].map(d => dummy(a, ox + d, oy + (d % 2))); ok(cast(a, SK.ULT), "ประหารราตรีต้องใช้ได้");
  const h0 = p.hp; for (let k = 0; k < 40; k++) frame(a); ok(ms.every(m => m.hp < m.max), "ฟันครบทุกตัว"); ok(p.hp >= h0 && Math.hypot(p.x - ox, p.y - oy) < 0.01, "ไม่โดนดาเมจ แล้วกลับจุดเดิม"); ACT.leave(a); }
{ const { a, p } = arena(false); ok(!cast(a, SK.ULT), "ไม่มีศัตรู ใช้ไม่ได้"); ACT.leave(a); }
pass("ประหารราตรี");
{ // ท่าของเราฆ่าได้ ทหารเงาที่ล้มฟื้นทันที
  const { a, p } = arena(false), src = { sum: "shadow", kind: "orc", name: "เงา", max: 400, dmg: 3, speed: 3, tint: "shadow", lvl0: 1, dead: true, deadAt: a.now }; a.army.push(src);
  mob(a, p.x + 3, p.y, { hp: 1, max: 100, still: 0 }); cast(a, at("sstab")); frame(a); ok(!src.dead && a.allies.some(u => u.src === src), "ฆ่าด้วยท่า ทหารเงาที่ล้มฟื้น"); ACT.leave(a); }
pass("ราชันแห่งเงา: ฆ่าแล้วเงาฟื้น");
{ // ผูกเงาได้ศพละ 3 ครั้ง
  const { a, p } = arena(false); a.rand = () => 0.99; const c = { x: p.x + 1, y: p.y, kind: "orc", lvl: 200, max: 100, dmg: 3, t: 99 }; a.corpses.push(c);
  for (let k = 1; k <= 3; k++) { a.rzCd = 0; a.mp = 1e5; frame(a, { raise: true }); ok(c.tries === k && a.corpses.includes(c) === (k < 3), `ครั้งที่ ${k}: ศพ${k < 3 ? "ยังอยู่" : "สลาย"}`); }
  ok(!a.army.length, "ไม่ติดเลยต้องไม่ได้เงา"); a.rand = () => 0.01; const b = { x: p.x + 1, y: p.y, kind: "orc", lvl: 1, max: 100, dmg: 3, t: 99, tries: 2 }; a.corpses.push(b); a.rzCd = 0; frame(a, { raise: true });
  ok(a.army.length === 1 && !a.corpses.includes(b), "ครั้งสุดท้ายติดก็ได้เงา"); ACT.leave(a); }
pass("ผูกเงาศพละ 3 ครั้ง");
console.log("ชาวเงา รอบ 4 ราชันแห่งเงา: ผ่านทั้งหมด ✔");
