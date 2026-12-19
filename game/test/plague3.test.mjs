// ชาวแมลง รอบ 2 "ราชินีแห่งฝูง": เข็มพิษไคติน ฝูงกัดกิน เชื้อวิวัฒน์ (3 ขั้น) รังไคตินฟื้นคืน · อัลติร่างราชินีวิญญาณ · ติดตัวราชินีแห่งรัง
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
const dt = 1 / 30, PL = PATHS.findIndex(n => n.id === "plague"), S = createSim(generateWorld()), P = BK.PLG;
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

ok(PATHS[PL].skills.map(d => d.type).join() === "pspike,pswarm,pevolve,pcocoon" && PATHS[PL].ults[0].type === "pqueen" && PATHS[PL].book.v === 2, "ชุดท่าใหม่ต้องครบ (ไม่มีแมลงสาบ)");
{ // เข็มพิษไคติน
  const { a, p } = arena(), m = mob(a, p.x + 3, p.y), far = mob(a, p.x + 12, p.y);
  ok(cast(a, at("pspike")) && dmg(m) > 0 && m.inf > a.now && m.infS === 1 && m.vn >= 1 && dmg(far) === 0, "เข็มต้องโดนตัวใกล้ ติดเชื้อขั้น 1 พิษสะสม ไม่ถึงตัวไกล");
  const h0 = m.hp; run(a, 1.1); ok(m.hp < h0, "ขั้น 1 ต้องเสียเลือดต่อเนื่อง");
  pass("เข็มพิษไคติน");
}
{ // ฝูงกัดกิน: กระโดดหาตัวติดเชื้อ
  const { a, p } = arena(), m = mob(a, p.x + 3, p.y), o = mob(a, p.x + 5, p.y + 1), clean = mob(a, p.x + 4, p.y - 3);
  o.inf = a.now + 30; o.infS = 1; ok(cast(a, at("pswarm"), {}) && a.swm && a.swm.m === m, "ฝูงต้องไปที่เป้าแรก");
  run(a, 1.6); ok(dmg(m) > 0 && m.vn >= 2 && a.swm && a.swm.m === o, "กัดครบแล้วต้องกระโดดไปตัวที่ติดเชื้อ");
  run(a, 1.7); ok(dmg(o) > 0 && dmg(clean) === 0 && !a.swm, "ไม่มีตัวติดเชื้อเหลือต้องกลับ ไม่กัดตัวที่ไม่ติดเชื้อ");
  pass("ฝูงกัดกิน");
}
{ // เชื้อวิวัฒน์: 3 ขั้น
  const { a, p } = arena(), m = mob(a, p.x + 2, p.y), n = mob(a, p.x + 3, p.y + 1.5), clean = mob(a, p.x + 2, p.y - 2);
  const far = mob(a, p.x + 20, p.y); ok(cast(a, at("pevolve")) && m.infS === 1 && n.infS === 1 && clean.infS === 1 && !far.inf, "ยังไม่มีใครติดเชื้อ: ต้องปล่อยเชื้อขั้น 1 ทั้งวง");
  clean.inf = 0; clean.infS = 0; clean.x = p.x + 12; run(a, 0.1);
  ok(cast(a, at("pevolve")), "ใช้ได้"); run(a, 0.3); ok(m.infS === 2 && n.infS === 2 && !clean.infS, "ตัวติดเชื้อต้องขึ้นขั้น 2"); clean.x = p.x + 2; clean.y = p.y + 2.5;
  const h0 = m.hp, c0 = clean.hp; ACT.hit(a, m, 1000, 0, 0); ACT.hit(a, clean, 1000, 0, 0); ok(near((h0 - m.hp) / (c0 - clean.hp), 1.25), `ขั้น 2 ต้องรับ +25% (${(h0 - m.hp) / (c0 - clean.hp)})`);
  const b0 = a.allies.length; ok(cast(a, at("pevolve")), "ใช้ซ้ำได้"); run(a, 0.3);
  ok(m.infS === 1 && a.allies.length > b0 && clean.inf > a.now, "ขั้น 3 ต้องแตก ฟักแมลง แพร่เชื้อตัวข้าง ๆ แล้วกลับเป็นขั้น 1");
  pass("เชื้อวิวัฒน์ 3 ขั้น");
}

{ // รังไคติน
  const { a, p } = arena(), m = mob(a, p.x + 1.5, p.y); const mx = ACT.maxHp(a, p); p.hp = mx * 0.5; const t0 = ACT.heroMods(a, p).taken;
  ok(cast(a, at("pcocoon")) && near(ACT.heroMods(a, p).taken, t0 * 0.6), "ลดดาเมจ 40%");
  ACT.hurt ? 0 : 0; run(a, 5.2); ok(p.hp > mx * 0.6 && dmg(m) > 0 && m.inf > a.now && !a.pcocOn, "ฟื้นเลือด และเปลือกแตกสาดกรดใส่ตัวรอบ ๆ");
  pass("รังไคตินฟื้นคืน");
}
{ // ร่างราชินีวิญญาณ
  const { a, p } = arena(), big = mob(a, p.x + 4, p.y), sm = mob(a, p.x + 8, p.y + 2, { hp: 5e7 }), far = mob(a, p.x + 20, p.y);
  ok(cast(a, SK.ULT), "อัลติต้องใช้ได้"); ok(big.infS === 2 && sm.infS === 2 && big.fearT > a.now && !far.inf, "ทุกตัวในวงติดเชื้อขั้น 2 และตื่นกลัว");
  run(a, 3); ok(dmg(big) > 0 && sm.slow > 0, "โปรยฝูงต้องกัดและทำให้ช้า"); const h0 = big.hp; run(a, 3.2);
  ok(!a.pq && big.hp < h0 && big.infS >= 1, "จบด้วยเหล็กไนและเชื้อวิวัฒน์");
  pass("ร่างราชินีวิญญาณ");
}
{ // ติดตัว: แมลงเพิ่มพลัง · ติดเชื้อตีเบาลง
  const { a, p } = arena(); const m0 = ACT.heroMods(a, p).atk; for (let k = 0; k < 15; k++) a.allies.push({ id: a.nextId++, kind: "slime", name: "แมลง", x: p.x, y: p.y + 2, hp: 100, max: 100, dmg: 5, speed: 3, life: 30, tint: BK.BUG_TINT, cd: 9, flash: 0, dirX: 1 }); frame(a);
  ok(near(ACT.heroMods(a, p).atk, m0 * 1.2), `แมลง 10+ ตัวต้องเพิ่มพลัง 20% (${ACT.heroMods(a, p).atk / m0})`);
  pass("ราชินีแห่งรัง");
}
console.log("ชาวแมลง รอบ 2 ราชินีแห่งฝูง: ผ่านทั้งหมด ✔");
