// จองช่องงาน (reserve.js) และนิสัยชาวบ้าน (traits.js)
import { createSim, step, serializeSim, restoreSim, slay } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG, TRAITS } from "../src/config.js";
import { RSV_JOBS, holder, taken } from "../src/reserve.js";
import { traitWork, traitMood, brave, prefJob } from "../src/traits.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const run = (s, n) => { for (let i = 0; i < n; i++) step(s); };
const W = generateWorld(), orig = Uint8Array.from(W.tile), fresh = () => { W.tile.set(orig); const s = createSim(W); run(s, 2 * CFG.DAY); return s; };
const nid = 2;
const holders = s => s.people.filter(p => p.alive && RSV_JOBS[p.job] && p.rsv >= 0);
// 1) ไม่มีสองคนจองช่องเดียวกัน · คนที่ไปทำงานเก็บของจองช่องเป้าหมายของตัวเอง · เลิกงานแล้วคืนช่อง
{ const s = fresh(); let dup = 0, miss = 0, leak = 0, seen = 0, maxH = 0;
  for (let k = 0; k < CFG.DAY; k++) {
    step(s); const H = holders(s), at = new Set(); maxH = Math.max(maxH, H.length);
    for (const p of H) { if (at.has(p.rsv)) dup++; at.add(p.rsv); if (holder(s, p.rsv) !== p) miss++; }
    for (const p of s.people) {
      if (!p.alive) continue;
      if (RSV_JOBS[p.job] && (p.state === "go" || p.state === "work")) { seen++; if (p.rsv !== p.target) miss++; }
      if (!RSV_JOBS[p.job] && p.rsv >= 0) leak++;
    }
  }
  ok(seen > 100 && maxH > 5, `มีคนเก็บของจองช่องจริง (สูงสุด ${maxH} คนพร้อมกัน)`);
  ok(dup === 0, "ไม่มีสองคนอยู่ช่องจองเดียวกัน " + dup);
  ok(miss === 0, "คนทำงานเก็บของจองช่องเป้าหมายตัวเอง " + miss);
  ok(leak === 0, "เลิกงานแล้วคืนช่องเสมอ " + leak);
  // คนอื่นข้ามช่องที่จองแล้ว
  const p = holders(s)[0], q = s.people.find(x => x.alive && x !== p);
  ok(p && taken(s, p.rsv, q) && !taken(s, p.rsv, p), "ช่องที่จองแล้วคนอื่นใช้ไม่ได้ เจ้าของใช้ได้");
  // ตาย = คืนช่อง
  const i = p.rsv; slay(s, p.id, "ทดสอบ"); ok(holder(s, i) === null && !taken(s, i, q), "ตายแล้วคืนช่อง");
  // 2) บันทึก/โหลด: ตารางจองสร้างใหม่จากตัวคนได้ตรงกัน
  const H = holders(s).map(x => [x.id, x.rsv]);
  const s2 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(serializeSim(s, orig))));
  ok(H.length > 0 && H.every(([id, i]) => { const h = holder(s2, i); return h && h.id === id; }), "โหลดเซฟแล้วยังจองช่องเดิม " + H.length);
  // ทั้งสองโลกเดินต่อเหมือนกัน
  run(s, 300); run(s2, 300);
  ok(JSON.stringify(s.people.map(x => [x.id, x.rsv, x.job, Math.round(x.x * 100)])) === JSON.stringify(s2.people.map(x => [x.id, x.rsv, x.job, Math.round(x.x * 100)])), "โหลดแล้วเดินต่อตรงกับโลกเดิม"); }
// 3) นิสัย: เซฟเก่า (เลข 0-4) ยังใช้ได้ · ค่าแต่ละนิสัย
{ ok(TRAITS.length >= 12 && ["ขยัน", "ขี้เกียจ", "ตะกละ", "กินน้อย", "ธรรมดา"].every((n, i) => TRAITS[i].name === n), "ลำดับนิสัยเดิมไม่เปลี่ยน");
  ok(TRAITS.every(t => t.desc && t.work > 0 && t.eat > 0), "ทุกนิสัยมีคำอธิบายและค่าพื้นฐาน");
  const P = tr => ({ id: 7, trait: tr });
  ok(traitWork(P(0), "wood") === 1.25 && traitWork(P(4), "farm") === 1, "ขยันเร็วทุกงาน ธรรมดาเท่าเดิม");
  ok(traitWork(P(5), "wood") > 1.3 && traitWork(P(5), "farm") === 1, "แข็งแรงตัดไม้เร็ว");
  ok(traitWork(P(6), "farm") >= 1.4 && traitWork(P(6), "plant") >= 1.5, "มือเย็นทำไร่ ปลูกป่าเร็ว");
  ok(traitWork(P(10), "build") < 0.7 && traitWork(P(11), "build") >= 1.4, "ซุ่มซ่ามสร้างช้า ช่างฝีมือสร้างเร็ว");
  ok(brave(P(7)) && !brave(P(4)), "กล้าหาญ");
  ok(traitMood({ tax: "high" }, P(9)) < 0 && traitMood({ tax: "low" }, P(9)) > 0 && traitMood({ tax: "high" }, P(4)) === 0, "คนโลภรู้สึกเรื่องภาษี");
  ok(traitWork({ id: 1, trait: 99 }, "wood") === 1, "เลขนิสัยแปลก ๆ ถือเป็นธรรมดา");
  const nat = { wood: 100, foodDays: 10, prio: {} }; let hit = 0;
  for (let t = 0; t < 100; t++) if (prefJob({ t: t * 60 }, P(5), nat, true) === "wood") hit++;
  ok(hit > 40 && hit < 80, "แข็งแรงเลือกตัดไม้ราว 3 ใน 5 ครั้ง " + hit);
  ok(prefJob({ t: 0 }, P(5), { ...nat, prio: { wood: 0 } }, true) === null && prefJob({ t: 0 }, P(5), { ...nat, foodDays: 1 }, true) === null, "ไม่เลือกตามใจเมื่อผู้เล่นตั้งต่ำหรืออาหารขาด"); }
// 4) งานที่ชอบเปลี่ยนการเลือกงานจริง: ทุกคนแข็งแรง vs ทุกคนธรรมดา
const woodShare = tr => { const s = fresh(), nat = s.nations[nid]; for (const p of s.people) if (p.nation === nid) p.trait = tr;
  let cut = 0; for (let k = 0; k < CFG.DAY; k++) { if (k % 60 === 0) Object.assign(nat, { wood: 200, food: 3000 }); step(s); cut += nat.jc.wood; } return cut / CFG.DAY; };
{ const a = woodShare(5), b = woodShare(4); ok(a > b * 1.2, `แข็งแรงชอบตัดไม้ คนตัดไม้มากกว่า (${a.toFixed(1)} vs ${b.toFixed(1)})`); }
// 5) ชอบสังสรรค์สุขกว่า
const happy = tr => { const s = fresh(), n = s.nations[nid]; n.feastAt = s.t + 9 * CFG.DAY; for (const p of s.people) if (p.nation === nid) p.trait = tr; run(s, 4 * CFG.DAY); return n.happy + n.moodGoal; };   // ปิดงานฉลอง ไม่ให้ +15 กลบผลของนิสัย
{ const a = happy(8), b = happy(4); ok(a > b, `ชอบสังสรรค์สุขกว่า (${a} > ${b})`); }
console.log(fails ? `work2: ${fails} FAIL` : "work2: จองช่องงานและนิสัยชาวบ้าน ✔");
process.exit(fails ? 1 : 0);
