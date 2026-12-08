// รันโลกแบบไม่มีหน้าจอ ตรวจว่าทุกประเทศอยู่รอดและตัวเลขไม่เพี้ยน
import assert from "node:assert";
import { generateWorld } from "../src/world.js";
import { createSim, step, clock } from "../src/sim.js";
import { CFG } from "../src/config.js";

const DAYS = Number(process.argv[2] || 48);
const sim = createSim(generateWorld());
const t0 = Date.now();
for (let d = 1; d <= DAYS; d++) {
  for (let m = 0; m < CFG.DAY; m++) step(sim);
  if (d % 8 === 0 || d === DAYS) {
    const c = clock(sim.t);
    console.log(`วัน ${d} (ปี ${c.year})`, sim.nations.map(n =>
      `${n.name}:${n.pop}คน/${Math.round(n.food)}อ/${Math.round(n.wood)}ม/cap${n.popCap}`).join("  "));
  }
}
console.log(`${DAYS} วัน ใช้ ${Date.now() - t0} ms, ประชากรรวม ${sim.people.length}`);
for (const n of sim.nations) {
  assert(Number.isFinite(n.food) && n.food >= 0, `${n.name}: อาหารเพี้ยน ${n.food}`);
  assert(Number.isFinite(n.wood) && n.wood >= 0, `${n.name}: ไม้เพี้ยน ${n.wood}`);
  assert(n.pop >= CFG.START_POP, `${n.name}: ประชากรลดเหลือ ${n.pop}`);
  const jobs = sim.people.filter(p => p.nation === n.id && p.job).length;
  assert.equal(n.jc.farm + n.jc.forage + n.jc.wood + n.jc.build, jobs, `${n.name}: นับงานไม่ตรง`);
}
for (const p of sim.people) assert(Number.isFinite(p.x) && Number.isFinite(p.y), "ตำแหน่งเพี้ยน");
console.log("ผ่าน");
