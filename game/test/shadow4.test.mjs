// ชาวเงา รอบ 4 "ราชันขุนพลเงา": ขุนพล 5 ตน (มีผู้พิทักษ์) · คำสั่งราชัน สวมเงาขุนพล แปรขบวนเงา บูชาเงา · อัลติราตรีแห่งขุนพล · สายเลือดขุนพล
import { generateWorld, T } from "../src/world.js";
import { createSim } from "../src/sim.js";
import { PATHS } from "../src/config.js";
import * as ACT from "../src/action.js";
import * as SK from "../src/skills.js";
import { SHADOW } from "../src/book.js";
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
  frame(a); const sk0 = ACT.heroMods(a, p).skill; a.allies.splice(a.allies.indexOf(gens(a)[0]), 1); frame(a); ok(Math.abs(sk0 / ACT.heroMods(a, p).skill - 1.25 / 1.2) < 0.01, "สายเลือดขุนพล: ตนละ +5%");
  ACT.leave(a); }
pass("ขุนพล 5 ตน · ผู้พิทักษ์ · สายเลือดขุนพล");

{ // คำสั่งราชัน: ขุนพลวาร์ปไปหาเป้าและใช้ท่าทันที
  const { a, p } = arena(); const m = mob(a, p.x + 12, p.y); for (const u of gens(a)) u.mvT = 9;
  ok(cast(a, at("gcmd")), "คำสั่งราชันต้องใช้ได้"); ok(gens(a).every(u => Math.hypot(u.x - m.x, u.y - m.y) < 7 && u.mvT > 3), "ขุนพลทุกตนต้องไปหาเป้าและใช้ท่า");
  ok(m.hp < m.max && m.tnU && m.tnU.gen !== undefined, "เป้าโดนท่าขุนพล และโดนผู้พิทักษ์ยั่ว"); ACT.leave(a); }
{ const { a, p } = arena(false); const m = mob(a, p.x + 8, p.y), u = sold(a, p.x - 1, p.y); ok(cast(a, at("gcmd")) && u.tm === m && u.spB, "ไม่มีขุนพล: ทหารเงาบุกเป้า"); ACT.leave(a); }
pass("คำสั่งราชัน");

{ // สวมเงาขุนพล
  const { a, p } = arena(); const m = mob(a, p.x + 1.2, p.y), m2 = mob(a, p.x + 3, p.y);
  const g = gens(a).sort((x, y) => Math.hypot(x.x - p.x, x.y - p.y) - Math.hypot(y.x - p.x, y.y - p.y))[0], gi = g.gen, role = ACT.gensOf(a.bag)[gi].role;
  ok(cast(a, at("gwear")) && a.wear && a.wear.i === gi && !gens(a).some(u => u.gen === gi), "สวมเงา: ขุนพลหายจากสนาม");
  a.genAt = 0; frame(a); ok(!gens(a).some(u => u.gen === gi), "ระหว่างสวม ขุนพลไม่ออกมาเอง");
  a.wear.role = "knight"; const h0 = m2.hp; a.ctx = null; ACT.hit(a, m, 1000, 0, 0); ok(m2.hp < h0, "สวมอัศวิน: ฟันทะลุแนวโดนตัวหลัง");
  a.wear.role = "guard"; const t0 = ACT.heroMods(a, p).taken; a.wear.role = "beast"; const t1 = ACT.heroMods(a, p).taken; ok(Math.abs(t0 / t1 - 0.6) < 0.01, "สวมผู้พิทักษ์: รับดาเมจ −40%");
  a.wear.role = role; a.monsters.length = 0; a.now += SHADOW.wear.t + 0.1; frame(a); a.genAt = 0; frame(a);
  ok(!a.wear && gens(a).some(u => u.gen === gi), "หมดเวลา ขุนพลกลับออกมา"); ACT.leave(a); }
pass("สวมเงาขุนพล");

{ // แปรขบวนเงา
  const { a, p } = arena(); const m = mob(a, p.x + 10, p.y); ok(cast(a, at("gform")), "แปรขบวนต้องใช้ได้");
  const G = ACT.gensOf(a.bag), pos = r => gens(a).filter(u => G[u.gen].role === r);
  ok(gens(a).every(u => u.frmT > a.now && Math.hypot(u.x - m.x, u.y - m.y) < 6.5), "ขุนพลทุกตนจัดขบวนรอบเป้าและได้ลดดาเมจ");
  ok(pos("mage").every(u => u.x < pos("guard")[0].x) && pos("guard").every(u => u.x < m.x), "ผู้พิทักษ์ยืนหน้า จอมเวทยืนหลัง");
  ACT.leave(a); }
pass("แปรขบวนเงา");

{ // บูชาเงา
  const { a, p } = arena(); for (let k = 0; k < 4; k++) sold(a, p.x + (k % 2 ? 1 : -1), p.y + k * 0.5); for (const u of gens(a)) u.hp = 1;
  const sk0 = ACT.heroMods(a, p).skill; ok(cast(a, at("gsac")), "บูชาเงาต้องใช้ได้");
  ok(!a.allies.some(u => u.src && u.gen === undefined) && Math.abs(a.gsac.k - 0.4) < 1e-9 && gens(a).every(u => u.hp === u.max), "ทหาร 4 ตนสลาย ขุนพล +40% เลือดเต็ม");
  ok(Math.abs(ACT.heroMods(a, p).skill / sk0 - 1.12) < 0.01, "ราชัน +3% ต่อทหาร");
  const m = mob(a, p.x + 5, p.y), g = gens(a)[0]; a.byAlly = true; a.hitU = g; ACT.hit(a, m, 100, 0, 0); const d1 = m.max - m.hp; a.gsac.k = 0; m.hp = m.max; ACT.hit(a, m, 100, 0, 0); const d0 = m.max - m.hp; a.byAlly = false; a.hitU = null;
  ok(Math.abs(d1 / d0 - 1.4) < 0.05, `ขุนพลตีแรงขึ้นตามบูชา (${(d1 / d0).toFixed(2)})`);
  a.monsters.length = 0; a.now += 21; for (let k = 0; k < 20; k++) frame(a); ok(a.allies.filter(u => u.src && u.gen === undefined).length === 4, "ทหารที่สลายกลับมาเอง"); ACT.leave(a); }
pass("บูชาเงา");

{ // ราตรีแห่งขุนพล
  const { a, p } = arena(); const g0 = gens(a)[0], gi = g0.gen; g0.hp = 0; a.allies.splice(a.allies.indexOf(g0), 1); a.genAt = 0; frame(a); ok(!gens(a).some(u => u.gen === gi), "ขุนพลล้มยังไม่ฟื้น");
  ok(cast(a, SK.ULT), "ราตรีแห่งขุนพลต้องใช้ได้"); frame(a);
  ok(a.buff.gnight > 19 && gens(a).length === 5 && gens(a).every(u => u.sc > 1.5), "ขุนพลที่ล้มฟื้นทันที ตัวใหญ่ขึ้น");
  const m = mob(a, p.x + 3, p.y), g = gens(a)[0]; a.byAlly = true; a.hitU = g; ACT.hit(a, m, 100, 0, 0); const d1 = m.max - m.hp; a.buff.gnight = 0; m.hp = m.max; ACT.hit(a, m, 100, 0, 0); const d0 = m.max - m.hp; a.byAlly = false; a.hitU = null;
  ok(Math.abs(d1 / d0 - 2) < 0.05, "ราตรี: ขุนพลแรง 2 เท่า"); a.buff.gnight = 20;
  const kn = gens(a).find(u => ACT.gensOf(a.bag)[u.gen].role === "knight"); a.monsters.length = 0; const ms = [-2, 0, 2].map(dy => mob(a, kn.x + 3, kn.y + dy)); kn.mvT = 0; kn.tm = ms[1]; kn.rt = 2;
  for (let k = 0; k < 4; k++) frame(a); ok(ms.filter(m => m.hp < m.max).length >= 2, "ราตรี: อัศวินฟันหลายแนว");
  ACT.leave(a); }
{ const { a, p } = arena(false); ok(cast(a, SK.ULT) && a.allies.filter(u => u.tgen).length === 2, "ไม่มีขุนพล: เรียกขุนพลชั่วคราว 2 ตน");
  const m = mob(a, p.x + 3, p.y); for (const u of a.allies) u.mvT = 0; for (let k = 0; k < 30; k++) frame(a); ok(m.hp < m.max, "ขุนพลชั่วคราวใช้ท่าได้"); ACT.leave(a); }
pass("ราตรีแห่งขุนพล");
{ // ผูกเงาได้ศพละ 3 ครั้ง
  const { a, p } = arena(false); a.rand = () => 0.99; const c = { x: p.x + 1, y: p.y, kind: "orc", lvl: 200, max: 100, dmg: 3, t: 99 }; a.corpses.push(c);
  for (let k = 1; k <= 3; k++) { a.rzCd = 0; a.mp = 1e5; frame(a, { raise: true }); ok(c.tries === k && a.corpses.includes(c) === (k < 3), `ครั้งที่ ${k}: ศพ${k < 3 ? "ยังอยู่" : "สลาย"}`); }
  ok(!a.army.length, "ไม่ติดเลยต้องไม่ได้เงา"); a.rand = () => 0.01; const b = { x: p.x + 1, y: p.y, kind: "orc", lvl: 1, max: 100, dmg: 3, t: 99, tries: 2 }; a.corpses.push(b); a.rzCd = 0; frame(a, { raise: true });
  ok(a.army.length === 1 && !a.corpses.includes(b), "ครั้งสุดท้ายติดก็ได้เงา"); ACT.leave(a); }
pass("ผูกเงาศพละ 3 ครั้ง");
console.log("ชาวเงา รอบ 4 ราชันขุนพลเงา: ผ่านทั้งหมด ✔");
