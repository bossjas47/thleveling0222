// ทหารมีตัวตน: ชื่อ นิสัย ขวัญ ตำแหน่ง อาวุธ ถอนเงา/อันเดด
import { generateWorld } from "../src/world.js";
import { createSim } from "../src/sim.js";
import * as SK from "../src/skills.js";
import * as ACT from "../src/action.js";
import * as SO from "../src/soldier.js";
import * as GR from "../src/gear.js";
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log("  ✗ " + t); } else console.log("  ✓ " + t); };
const s = createSim(generateWorld());
const I = (o = {}) => ({ mx: 0, my: 0, attack: false, skill: false, potion: false, awake: false, path: -1, alt: false, aim: null, wsk: 0, swap: false, trk: -1, rune: false, ...o });
function hero(n, lvl = 40) { const a = ACT.createAction(s); for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop", "onMastery", "onBody", "onHunter"]) a[k] = () => {};
  const p = s.people.find(q => q.alive && q.nation === n && !q.controlled); p.hp = 1e6; p.cls = "sword"; p.lvl = lvl; a.bag.h = { sv: 2, lvls: lvl - 1 }; a.bag.items = a.bag.items || []; SK.skSync(a.bag, n); ACT.enter(a, p); a.spawnIn = 1e9; a.syncT = 1e9; a.monsters.length = 0; return { a, p }; }
const mob = (a, x, y, o = {}) => { const m = { id: a.nextId++, kind: "orc", lvl: 1, x, y, hp: 1e9, max: 1e9, dmg: 0, cd: 1e9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, speed: 0, ...o }; a.monsters.push(m); return m; };

console.log("ตัวตน");
{ const bag = { items: [] }, names = new Set(), traits = new Set(); for (let i = 0; i < 200; i++) { const so = SO.newSoul(bag, 2); names.add(so.nm); traits.add(so.tr); }
  ok(names.size > 100 && traits.size === SO.TRAIT_IDS.length, `ชื่อหลากหลาย (${names.size}/200 ไม่ซ้ำ) นิสัยครบ ${traits.size} แบบ`);
  const r0 = SO.rosterAt(bag, 3, 2); ok(SO.rosterAt(bag, 3, 2) === r0 && r0.mo === SO.MO0 && r0.rk === "none", "ทหารค่ายลำดับเดิม = คนเดิมทุกครั้ง");
  const u = { sum: "shadow", kind: "orc", name: "ช่างตีเหล็กสมชาย", pid: 77 }; ok(SO.soulOf(bag, u, 1).nm === "ช่างตีเหล็กสมชาย" && SO.soulOf(bag, { pid: 77, name: "x" }, 1) === u.so, "เงาที่เป็นประชาชนใช้ชื่อจริง และจำตัวตนตามคนนั้น"); }

console.log("ตำแหน่ง");
{ const bag = { items: [] }, L = [0, 1, 2, 3, 4].map(i => SO.rosterAt(bag, i, 2));
  ok(SO.appoint(bag, [], L[0], "general") === "" && L[0].rk === "general" && L[0].mo === SO.MO0 + 15, "แต่งตั้งแม่ทัพ ขวัญขึ้น");
  ok(SO.appoint(bag, [], L[1], "general") !== "" && L[1].rk === "none", "แม่ทัพมีได้คนเดียว");
  ok(SO.appoint(bag, [], L[1], "guard") === "" && SO.appoint(bag, [], L[2], "guard") === "" && SO.appoint(bag, [], L[3], "guard") !== "", "องครักษ์มีได้ 2");
  ok(SO.hasGeneral(bag, []) && SO.mult(bag, L[4], true).dmg > SO.mult(bag, L[4], false).dmg, "มีแม่ทัพแล้วทหารทุกตัวตีแรงขึ้น");
  ok(SO.title(L[0]).startsWith("แม่ทัพ ") && SO.appoint(bag, [], L[0], "none") === "" && L[0].mo === SO.MO0 + 5, "ปลดแล้วขวัญตก"); }

console.log("อาวุธ");
{ const bag = { items: [GR.makeGear(GR.rng(5), 1, 0, 2, 30), GR.makeGear(GR.rng(6), 2, 0, 3, 40), GR.makeGear(GR.rng(7), 3, 5, 2, 30)] }, so = SO.rosterAt(bag, 0, 2), w0 = bag.items[0], w1 = bag.items[1], notW = bag.items.findIndex(it => it.slot !== "weapon");
  ok(notW < 0 || SO.arm(bag, so, notW) !== "", "ของที่ไม่ใช่อาวุธติดไม่ได้");
  ok(SO.arm(bag, so, 0) === "" && SO.wpnOf(bag, so) === w0 && !bag.items.includes(w0) && Math.abs(SO.mult(bag, so).add - w0.atk * SO.WPN_K) < 1e-9, `ติดอาวุธ: ออกจากกระเป๋า ทหารตี +${Math.round(w0.atk * SO.WPN_K)}`);
  ok(SO.arm(bag, so, bag.items.indexOf(w1)) === "" && SO.wpnOf(bag, so) === w1 && bag.items.includes(w0), "เปลี่ยนอาวุธ: ของเดิมกลับเข้ากระเป๋า");
  ok(SO.disarm(bag, so) === "" && !SO.wpnOf(bag, so) && bag.items.includes(w1) && SO.disarm(bag, so) !== "", "ถอดอาวุธคืนกระเป๋า"); }

console.log("ในสนาม");
{ const { a, p } = hero(2); const n = ACT.rally(a, 4), us = a.allies.filter(u => u.troop);
  ok(n === 4 && us.every(u => u.so && u.name === SO.title(u.so)) && new Set(us.map(u => u.so.id)).size === 4, `รวมพล 4 นาย ทุกคนมีชื่อ: ${us.map(u => u.name).join(", ")}`);
  const u0 = us[0], d0 = u0.dmg, h0 = u0.max; a.bag.items.push(GR.makeGear(GR.rng(9), 9, 0, 3, 40)); const it = a.bag.items[a.bag.items.length - 1];
  SO.appoint(a.bag, a.army, u0.so, "general"); SO.arm(a.bag, u0.so, a.bag.items.indexOf(it)); ACT.soRefresh(a);
  ok(u0.max > h0 * 1.3 && u0.dmg > d0 * 1.2 + it.atk * SO.WPN_K * 0.9 && u0.name.startsWith("แม่ทัพ"), `แม่ทัพถืออาวุธ: ชีวิต ${h0} → ${u0.max} ตี ${Math.round(d0)} → ${Math.round(u0.dmg)}`);
  const d1 = us[1].dmg; ok(d1 > 0 && us[1].b0 && d1 > us[1].b0.dmg * SO.TRAITS[us[1].so.tr].dmg * SO.moK(us[1].so) * 1.04, "ทหารคนอื่นได้ออร่าแม่ทัพ");
  const m = mob(a, us[1].x + 0.5, us[1].y, { hp: 1, max: 1 }); const k0 = us.reduce((x, u) => x + u.so.k, 0); for (let t = 0; t < 4 && m.hp > 0; t += 0.05) ACT.update(a, 0.05, I());
  ok(us.reduce((x, u) => x + u.so.k, 0) === k0 + 1, "ทหารฆ่าศัตรู: ยอดสังหารและขวัญขึ้น");
  a.monsters.length = 0; const mos = us.map(u => u.so.mo), ids = us.map(u => u.so.id); const kl = mob(a, us[3].x + 0.4, us[3].y, { dmg: 1e7, cd: 0, speed: 0 });
  for (let t = 0; t < 6 && us.every(u => a.allies.includes(u)); t += 0.05) ACT.update(a, 0.05, I()); a.monsters.length = 0;
  const dead = us.filter(u => !a.allies.includes(u)), live = us.filter(u => a.allies.includes(u));
  ok(dead.length >= 1 && live.length >= 1 && live.every(u => u.so.mo < mos[us.indexOf(u)] + 1) && live.some(u => u.so.mo < mos[us.indexOf(u)]) && dead.every(u => !SO.soBag(a.bag).tr.includes(u.so)), `ทหารล้ม ${dead.length} นาย: เพื่อนขวัญตก และออกจากทำเนียบ`);
  ACT.disband(a); ACT.rally(a, 4); const us2 = a.allies.filter(u => u.troop); ok(us2.length === 4 && live.every(u => us2.some(q => q.so === u.so)) && dead.every(u => us2.every(q => q.so.id !== u.so.id)), "รวมพลใหม่: คนเดิมกลับมา คนที่ตายมีทหารใหม่มาแทน");
  ACT.leave(a); p.controlled = false; }
{ const { a, p } = hero(0); a.army.push({ sum: "undead", kind: "skeleton", name: "ศพคืนชีพ", max: 500, dmg: 30, speed: 3, tint: "undead" }); ACT.leave(a); ACT.enter(a, p); a.monsters.length = 0;
  const al = a.allies.find(u => u.src); ok(al && al.so && al.src.so === al.so && al.name === al.so.nm, `อันเดดมีชื่อของตัวเอง: ${al && al.name}`); ACT.leave(a); p.controlled = false; }
console.log(bad ? `ไม่ผ่าน ${bad} ข้อ` : "ทหารมีตัวตน: ผ่านทั้งหมด"); process.exit(bad ? 1 : 0);
