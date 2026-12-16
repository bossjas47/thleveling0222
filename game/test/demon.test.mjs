// เผ่าปีศาจ "จักรพรรดิปีศาจสายฟ้าขาว" · ติดตัวราชินีแห่งรัง
import { generateWorld, T } from "../src/world.js";
import { createSim } from "../src/sim.js";
import { PATHS } from "../src/config.js";
import * as ACT from "../src/action.js";
import * as SK from "../src/skills.js";
import * as BK from "../src/book.js";
import { H } from "../src/hunter.js";

const ok = (c, m) => { if (!c) throw new Error(m); };
const pass = m => console.log(`${m} ✔`);
const HOOKS = ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop", "onGen"];
const dt = 1 / 30, PL = PATHS.findIndex(n => n.id === "beast"), S = createSim(generateWorld()), P = BK.DMN;
const mob = (a, x, y, o) => { const m = { id: a.nextId++, kind: "orc", lvl: 40, x, y, hp: 1e8, max: 1e8, dmg: 50, cd: 9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, still: 1, ...o }; a.monsters.push(m); return m; };
const frame = (a, inp = {}) => ACT.update(a, dt, { mx: 0, my: 0, ...inp });
const run = (a, s) => { for (let k = 0; k < Math.round(s / dt); k++) frame(a); };
const at = type => SK.BOOK[PATHS[PL].skills.findIndex(d => d.type === type)];
function arena() {
  const a = ACT.createAction(S); for (const k of HOOKS) a[k] = () => {};
  const p = S.people.find(q => q.alive && q.nation === PL && !q.child); p.cls = "sword"; p.lvl = 60; ACT.enter(a, p);
  ACT.enterCave(a, 952, 3, "หอ", { tag: "tower", floor: 3, lvl: 60, kinds: ["orc"], boss: { kind: "dgboss", name: "x", hp: 1e7, dmg: 1 } });
  a.cave.tile.fill(T.GRASS); a.monsters.length = 0; a.allies.length = 0; a.hazards.length = 0; a.spawnIn = 1e9; p.x = 40.5; p.y = 40.5; a.face = { x: 1, y: 0 }; a.rand = () => 0.99;
  const h = H(a.bag); h.sl = [5, 5, 5, 5, 5, 0, 0, 0, 0, 5]; h.ul = 0; h.lvls = 60; a.mp = 1e5; frame(a);
  return { a, p };
}
const cast = (a, i, inp) => { a.pcd[i] = 0; a.mp = 1e5; frame(a, { path: i, ...inp }); return a.pcd[i] > 0; };
const dmg = m => m.max - m.hp;
function near(x, y) { return Math.abs(x - y) <= Math.max(0.01, y * 0.02); }


ok(PATHS[PL].race === "เผ่าปีศาจ" && PATHS[PL].skills.map(d => d.type).join() === "dmlance,dmbreath,dmgate,dmblood" && PATHS[PL].ults[0].type === "dmemp" && PATHS[PL].book.v === 2 && PATHS[PL].form.name === "ร่างปีศาจ", "ชุดท่าเผ่าปีศาจต้องครบ");
{ // อสนีพุ่งทะลวง: ทะลุทุกตัวบนแนว ติดไฟขาว ทิ้งทางไฟ
  const { a, p } = arena(), x0 = p.x, m = mob(a, p.x + 2, p.y), n = mob(a, p.x + 5, p.y + 0.4), side = mob(a, p.x + 3, p.y + 4), far = mob(a, p.x + 12, p.y);
  ok(cast(a, at("dmlance"), {}) && p.x > x0 + 6, `ต้องพุ่งไปข้างหน้า (${p.x - x0})`);
  ok(dmg(m) > 0 && dmg(n) > 0 && m.wfT > a.now && dmg(far) === 0, "ต้องทะลุทุกตัวบนแนวและติดไฟขาว");
  const h0 = m.hp; run(a, 1); ok(m.hp < h0 && a.dTr, "ทางไฟขาวและไฟขาวต้องเผาต่อ"); run(a, 1.2); ok(!a.dTr, "ทางไฟหาย 2 วิ");
  pass("อสนีพุ่งทะลวง");
}
{ // ลมหายใจอสนี: กรวย + กระโดดต่อ 3
  const { a, p } = arena(), m = mob(a, p.x + 3, p.y), j1 = mob(a, p.x + 3, p.y + 3.5), j2 = mob(a, p.x + 3, p.y + 7), back = mob(a, p.x - 4.5, p.y);
  const cc = cast(a, at("dmbreath"), {}); ok(cc && dmg(m) > 0 && m.wfT > a.now && dmg(back) === 0, "กรวยต้องโดนข้างหน้าไม่โดนข้างหลัง");
  run(a, 0.4); ok(dmg(j1) > 0 && dmg(j2) > 0 && j2.wfT > a.now, "สายฟ้าต้องกระโดดต่อ");
  pass("ลมหายใจอสนี");
}
{ // ประตูนรก + ผลึกโลหิต + สายเลือดปีศาจ
  const { a, p } = arena(), m = mob(a, p.x + 3, p.y); const m0 = ACT.heroMods(a, p).atk;
  ok(cast(a, at("dmgate"), {}) && dmg(m) > 0, "ประตูต้องกระแทก"); run(a, 0.35); ok(a.allies.filter(u => u.dmn).length === 3, "ประตูต้องกระแทกและเรียกทหารปีศาจ 3 ตน");
  run(a, 0.1); a.momo = 0; ok(near(ACT.heroMods(a, p).atk, m0 * 1.09), `ทหาร 3 ตนต้อง +9% (${ACT.heroMods(a, p).atk / m0})`);
  a.corpses.push({ x: p.x + 2, y: p.y, kind: "orc", t: 30 }, { x: p.x + 30, y: p.y, kind: "orc", t: 30 }); const mx = ACT.maxHp(a, p); p.hp = mx * 0.3;
  ok(cast(a, at("dmblood"), {}) && a.dbN === 4 && !a.allies.some(u => u.dmn) && a.corpses.length === 1, `ต้องดูดทหาร 3 + ศพ 1 (${a.dbN})`);
  run(a, 0.1); a.momo = 0; ok(near(ACT.heroMods(a, p).atk, m0 * (1 + 0.1 + 0.06 * 4)) && p.hp > mx * 0.5, `ผลึกโลหิต +34% (${ACT.heroMods(a, p).atk / m0}) และฟื้นเลือด`);
  run(a, 8.2); a.momo = 0; ok(near(ACT.heroMods(a, p).atk, m0), "หมดเวลาต้องกลับปกติ");
  pass("ประตูนรก · ผลึกโลหิต · สายเลือดปีศาจ");
}
{ // ร่างจักรพรรดิอสนี
  const { a, p } = arena(), big = mob(a, p.x + 4, p.y), sm = mob(a, p.x + 8, p.y + 2, { hp: 5e7 }), far = mob(a, p.x + 20, p.y);
  ok(cast(a, SK.ULT) && a.demp, "อัลติต้องใช้ได้"); run(a, 2.5); ok(dmg(big) > 0 && dmg(sm) > 0 && big.wfT > a.now && dmg(far) === 0, "ฟ้าผ่าทุกตัวในวง");
  const h0 = big.hp; run(a, 2.8); ok(!a.demp && h0 - big.hp > 0, "จบด้วยทุบสายฟ้ายักษ์");
  pass("ร่างจักรพรรดิอสนี");
}
{ // เถ้าไฟขาว: ตายขณะติดไฟขาวคืนมานา
  const { a, p } = arena(), m = mob(a, p.x + 2, p.y, { hp: 1, max: 50, still: 0 }), o = mob(a, p.x + 2, p.y + 1, { hp: 1, max: 50, still: 0 }); m.wfT = a.now + 3;
  a.mp = 0; ACT.hit(a, o, 999, 0, 0); ok(a.mp === 0, "ไม่ติดไฟขาวต้องไม่คืนมานา"); ACT.hit(a, m, 999, 0, 0); ok(near(a.mp, SK.mpBase(p.lvl) * 0.02), `ติดไฟขาวตายคืน 2% (${a.mp})`);
  pass("เถ้าไฟขาว");
}
console.log("เผ่าปีศาจ จักรพรรดิปีศาจสายฟ้าขาว: ผ่านทั้งหมด ✔");
