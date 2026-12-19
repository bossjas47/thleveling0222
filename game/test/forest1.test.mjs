// ป่างอกใหม่: ต้นกล้าโตเป็นป่า · ป่าหว่านเมล็ด · คนปลูกป่าตอนป่าเหลือน้อย · บันทึก/โหลดไม่หาย
import { createSim, step, command, serializeSim, restoreSim } from "../src/sim.js";
import { generateWorld, T } from "../src/world.js";
import { CFG } from "../src/config.js";
import { FOREST, forest, plantable, plant } from "../src/forest.js";
import { terr } from "../src/terr.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const run = (s, n) => { for (let i = 0; i < n; i++) step(s); };
const W = generateWorld(), orig = Uint8Array.from(W.tile), fresh = () => { W.tile.set(orig); const s = createSim(W); run(s, 2 * CFG.DAY); return s; };
const nid = 2;
const spot = (s, nat, r0) => { const n = s.world.n; for (let r = r0; r < r0 + 30; r++) for (let dx = -r; dx <= r; dx++) { const i = (nat.cy + r) * n + nat.cx + dx; if (plantable(s, i)) return i; } return -1; };
// 1) ปลูกได้เฉพาะที่ควร · โตเป็นป่าใน grow วัน
{ const s = fresh(), nat = s.nations[nid], n = s.world.n;
  ok(!plantable(s, nat.cy * n + nat.cx), "กลางเมืองหลวงปลูกไม่ได้");
  ok(!plantable(s, (nat.cy + 3) * n + nat.cx + 3), "ลานเมืองปลูกไม่ได้");
  const b = s.buildings.find(q => q.nation === nid && q.type === "house"); ok(!plantable(s, b.y * n + b.x), "บนบ้านปลูกไม่ได้");
  const i = spot(s, nat, terr(nat) + 2); ok(i >= 0 && plant(s, i), "ปลูกต้นกล้านอกเขตแดนได้");
  ok(!plant(s, i), "ปลูกซ้ำช่องเดิมไม่ได้");
  run(s, (FOREST.grow - 1) * CFG.DAY); ok(s.world.tile[i] === T.GRASS && forest(s).sap[i] !== undefined, "ยังไม่ครบวันยังเป็นต้นกล้า");
  run(s, 2 * CFG.DAY); ok(s.world.tile[i] === T.FOREST && forest(s).sap[i] === undefined, "ครบวันโตเป็นป่า");
  ok(s.forestHp[i] === CFG.FOREST_HP, "ป่าใหม่ไม้เต็ม"); }
// 2) ป่าหว่านเมล็ดเอง: ต้นกล้าใหม่ติดป่าเสมอ
{ const s = fresh(), n = s.world.n, tile = s.world.tile; run(s, CFG.DAY);
  const sap = Object.keys(forest(s).sap).map(Number);
  ok(sap.length >= 6, "ป่าหว่านเมล็ดเกิดต้นกล้า " + sap.length);
  const near = i => [i - 1, i + 1, i - n, i + n].some(j => tile[j] === T.FOREST);
  ok(sap.filter(near).length >= sap.length * 0.5, `ต้นกล้าส่วนใหญ่อยู่ติดป่า (${sap.filter(near).length}/${sap.length})`); }      // ตอนงอกติดป่าเสมอ แต่ป่าข้าง ๆ อาจถูกตัดไปแล้วภายหลัง สัดส่วนจึงแกว่งตามคนตัดไม้ (เดิมราว 60%)
// 3) ป่ารอบเมืองหมด: ชาวบ้านไปปลูกป่า นอกเขตแดน
{ const s = fresh(), nat = s.nations[nid], n = s.world.n, tile = s.world.tile;
  command(s, { type: "join", nation: nid, online: true });
  const R = terr(nat) + FOREST.reach + 4;
  for (let y = nat.cy - R; y <= nat.cy + R; y++) for (let x = nat.cx - R; x <= nat.cx + R; x++) { const i = y * n + x; if (i >= 0 && tile[i] === T.FOREST) tile[i] = T.GRASS; }
  for (const k in forest(s).sap) delete forest(s).sap[k];
  run(s, CFG.DAY + 10); ok(nat.woodsLow, "ป่าหมดแล้วรู้ว่าป่าเหลือน้อย");
  let top = 0; for (let i = 0; i < 2 * CFG.DAY; i++) { step(s); top = Math.max(top, nat.jc.plant || 0); }
  ok(top >= 1, "มีคนไปปลูกป่า " + top);
  const mine = Object.keys(forest(s).sap).map(Number).filter(i => Math.abs(i % n - nat.cx) <= R && Math.abs(((i / n) | 0) - nat.cy) <= R);
  ok(mine.length >= 3, "มีต้นกล้ารอบเมือง " + mine.length);
  // 4) สั่งคนให้ปลูกป่าตลอด
  const adult = s.people.find(q => q.nation === nid && q.alive && command(s, { type: "job", nation: nid, person: q.id, job: "plant" }).ok);
  ok(!!adult, "สั่งงานปลูกป่ารายคนได้");
  let saw = false; for (let i = 0; i < CFG.DAY && !saw; i++) { step(s); saw = adult.alive && adult.job === "plant"; }
  ok(saw || !adult.alive, "คนที่ถูกสั่งไปปลูกป่าจริง");
  // 5) บันทึก/โหลด: ต้นกล้ายังอยู่
  const before = Object.keys(forest(s).sap).length, d = JSON.parse(JSON.stringify(serializeSim(s, orig)));
  W.tile.set(orig); const r = restoreSim(W, d);
  ok(Object.keys(r.realm.forest.sap).length === before && before > 0, `บันทึกแล้วต้นกล้าไม่หาย (${before})`); }
console.log(fails ? `forest1: ${fails} FAIL` : "forest1: ป่างอกใหม่ ✔");
process.exit(fails ? 1 : 0);
