// สัตว์กับคอก: ฝูงป่าเกิดรอบเมือง · ชาวเมืองต้อนเข้าคอกและล่า · คอกเลี้ยงชนิดเดียวไม่เกินความจุ · ผลผลิตมาจากสัตว์จริง · ออกลูก · เต็มแล้วเชือด · ผลเหมือนกันทุกรอบ
import { createSim, step } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG } from "../src/config.js";
import { fauna, penned, penCap, dailyFauna, faunaStats, horsesOf, SPECIES, SP_KEYS, FAUNA } from "../src/fauna.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const api = { logEvent() {} };
const run = () => { const s = createSim(generateWorld()); let herd = 0, hunt = 0; for (let i = 0; i < 40 * CFG.DAY; i++) { step(s); if (i % 30 === 0) for (const n of s.nations) { herd += n.jc.herd || 0; hunt += n.jc.hunt || 0; } } return { s, herd, hunt }; };
const A = run(), s = A.s, F = fauna(s);
ok(F.cap0 && SP_KEYS.every(k => F.cap0[k] > 0), "ฝูงป่าเกิดครบ 5 ชนิด " + JSON.stringify(F.cap0));
ok(A.herd > 0, "มีคนออกไปต้อนสัตว์ " + A.herd); ok(A.hunt > 0, "มีคนออกไปล่าสัตว์ " + A.hunt);
const pens = s.buildings.filter(b => b && b.type === "ranch" && !b.broken), full = pens.filter(b => penned(s, b).length);
ok(full.length > 0, "มีคอกที่มีสัตว์ " + full.length + "/" + pens.length);
for (const b of pens) { const In = penned(s, b); ok(In.length <= penCap(b), "ไม่เกินความจุ " + In.length); ok(In.every(a => a.sp === b.sp), "คอกหนึ่งชนิดเดียว"); }
for (const sp of SP_KEYS) { const w = F.list.filter(a => a.sp === sp && a.st !== "pen").length; ok(w <= Math.floor(F.cap0[sp] * FAUNA.wildCap) + 4, "สัตว์ป่าไม่ล้น " + sp + " " + w); }
ok(F.list.every(a => a.st !== "pen" || (s.buildings[a.pen] && s.buildings[a.pen].type === "ranch")), "สัตว์ในคอกชี้คอกจริง");
// ผลผลิต ออกลูก เชือด: จัดคอกเองแล้วเรียกรอบรายวัน
{ const b = full[0], nat = s.nations[b.nation], put = (sp, n, age) => { F.list = F.list.filter(a => a.pen !== b.id); b.sp = sp; for (let i = 0; i < n; i++) F.list.push({ id: F.next++, sp, x: b.x + 0.5, y: b.y + 0.5, age, st: "pen", hx: b.x, hy: b.y, by: 0, pen: b.id }); };
  const others = () => { let f = 0; for (const o of pens) if (o !== b && o.nation === nat.id) { const In = penned(s, o), S = SPECIES[o.sp]; if (In.length && S) f += (S.food || 0) * In.length + S.meat; } return f; };
  put("cow", 4, 10); let f0 = nat.food, ex = others(); dailyFauna(s, api); ok(nat.food - f0 >= 4 * SPECIES.cow.food && nat.food - f0 <= 4 * SPECIES.cow.food + ex, "วัว 4 ตัวให้อาหาร " + (nat.food - f0));
  put("cow", 4, 0); f0 = nat.food; ex = others(); dailyFauna(s, api); ok(nat.food - f0 <= ex, "ลูกสัตว์ยังไม่ให้ผลผลิต " + (nat.food - f0));
  put("pig", 6, 10); let born = 0; for (let d = 0; d < 12; d++) { dailyFauna(s, api); } born = penned(s, b).length; ok(born > 6, "หมูออกลูกในคอก " + born); ok(born <= penCap(b), "ออกลูกไม่เกินความจุ " + born);
  put("cow", penCap(b), 10); f0 = nat.food; dailyFauna(s, api); ok(nat.food - f0 >= penCap(b) * SPECIES.cow.food + SPECIES.cow.meat, "คอกเต็ม: เชือดตัวแก่ได้เนื้อ " + (nat.food - f0));
  // ม้า: คอกเต็มไม่เชือด · คนขี่มากกว่าม้าโตแล้วต้องลงเดิน
  const mine = s.people.filter(p => p.alive && p.nation === nat.id).slice(0, 3), others0 = F.list.filter(a => a.sp === "horse" && a.st === "pen" && a.pen !== b.id && s.buildings[a.pen].nation === nat.id); F.list = F.list.filter(a => !others0.includes(a));
  put("horse", penCap(b), 10); dailyFauna(s, api); ok(penned(s, b).length === penCap(b), "คอกม้าเต็มไม่เชือด " + penned(s, b).length); ok(horsesOf(s, nat) === penCap(b), "นับม้าโตแล้ว " + horsesOf(s, nat));
  put("horse", 2, 10); nat.horseLand = 0; for (const p of mine) p.mount = 1; dailyFauna(s, api); ok(mine.filter(p => p.mount).length === 2, "ม้า 2 ตัว ขี่ได้ 2 คน " + mine.filter(p => p.mount).length); for (const p of mine) p.mount = 0;
  F.list = F.list.filter(a => a.pen !== b.id); dailyFauna(s, api); ok(b.sp === undefined, "คอกว่างรับชนิดใหม่ได้"); ok(faunaStats(s, nat).pens.find(q => q.id === b.id).n === 0, "สรุปหน้าจอ: คอกว่าง"); }
const B = run(), sig = r => JSON.stringify(fauna(r.s).list) + r.s.nations.map(n => n.food + "," + n.pop).join("|");
const A2 = run(); ok(sig(B) === sig(A2), "ผลเหมือนกันทุกรอบ");
console.log(fails ? `fauna1: ${fails} FAIL` : "fauna1: สัตว์กับคอก ✔"); process.exit(fails ? 1 : 0);
