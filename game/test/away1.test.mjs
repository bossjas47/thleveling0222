// รายงานตอนกลับมาจากออฟไลน์ (away.js)
import { createSim, step, command } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG } from "../src/config.js";
import { awayLen, goAway, awayNews } from "../src/away.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const run = (s, n) => { for (let i = 0; i < n; i++) step(s); };
const s = createSim(generateWorld()), nid = 2, nat = s.nations[nid];
command(s, { type: "join", nation: nid, online: true }); run(s, CFG.DAY);
ok(!nat.away && !nat.awayRep, "ออนไลน์อยู่ ไม่มีรายงาน");
// หลุดแป๊บเดียว: ไม่รายงาน
command(s, { type: "join", nation: nid, online: false }); run(s, 10);
command(s, { type: "join", nation: nid, online: true });
ok(!nat.away && !nat.awayRep, "หลุดไม่ถึงครึ่งชั่วโมงไม่ต้องรายงาน");
// ออฟไลน์ 4 วัน
command(s, { type: "join", nation: nid, online: false });
ok(nat.away && nat.away.before.pop === nat.pop, "จดภาพรวมตอนออก");
const pop0 = nat.pop; run(s, 4 * CFG.DAY);
const A = nat.away;
ok(A.born + A.died + A.built > 0, `นับเหตุการณ์ระหว่างไม่อยู่ born=${A.born} died=${A.died} built=${A.built}`);
ok(A.log.length <= 12, "ข่าวไม่เกิน 12");
command(s, { type: "join", nation: nid, online: true });
const R = nat.awayRep;
ok(R && !nat.away, "กลับมาแล้วมีรายงาน");
ok(R.to - R.from === 4 * CFG.DAY && awayLen(R) === "4 วัน 0 ชั่วโมงในเกม", "ระยะเวลา " + (R && awayLen(R)));
ok(R.before.pop === pop0 && R.now.pop === nat.pop, "ประชากรก่อน/หลัง");
ok(["food", "wood", "stone", "gold", "iron"].every(k => typeof R.now[k] === "number"), "ทรัพยากรครบ");
ok(JSON.parse(JSON.stringify(R)).now.bld === R.now.bld, "รายงานเก็บลงเซฟได้");
// ออกอีกรอบ: รายงานเก่าหาย · สละประเทศ: ล้างทั้งหมด
command(s, { type: "join", nation: nid, online: false }); ok(!nat.awayRep && nat.away, "ออกรอบใหม่ล้างรายงานเก่า");
command(s, { type: "leave", nation: nid }); ok(!nat.away && !nat.awayRep, "สละประเทศล้างรายงาน");
// กรองข่าว: เฉพาะเรื่องในเขตแดนตัวเอง ไม่เอาประกาศทั้งโลก
{ const s2 = createSim(generateWorld()), me = s2.nations[3], far = s2.nations.find(o => (o.cx - me.cx) ** 2 + (o.cy - me.cy) ** 2 > 60 * 60);
  goAway(s2, me); const it = (key, x, y) => ({ t: 1, key, title: key, text: "", tone: "bad", x, y });
  awayNews(me, it("raid", me.cx + 5, me.cy)); awayNews(me, it("war", far.cx, far.cy)); awayNews(me, it("boss", me.cx, me.cy)); awayNews(me, it("harvest", me.cx, me.cy));
  ok(me.away.log.length === 1 && me.away.log[0].key === undefined && me.away.log[0].title === "raid", "เก็บเฉพาะข่าวในเขตแดน ไม่เอาประกาศโลก/เก็บเกี่ยว " + me.away.log.map(x => x.title)); }
console.log(fails ? `away1: ${fails} FAIL` : "away1: รายงานตอนกลับมาจากออฟไลน์ ✔");
process.exit(fails ? 1 : 0);
