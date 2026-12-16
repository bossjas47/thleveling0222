// ร่างราชันย์มังกร: คำสั่ง raze · ภูเขา ป่า หายในวง (ครึ่งหนึ่งของภูเขางอกคืนตามเวลา) · อาคารประเทศอื่นพังเป็นซากทันที ซ่อมใช้ไม้ 50 · เผ่าอื่นใช้ไม่ได้
import { generateWorld } from "../src/world.js";
import { createSim, step, command, RAZE } from "../src/sim.js";
import { T } from "../src/world.js";
import { PATHS } from "../src/config.js";
const ok = (c, m) => { if (!c) throw new Error(m); };
const s = createSim(generateWorld());
for (let i = 0; i < 600; i++) step(s);
const D = PATHS.findIndex(q => q.id === "dragon");
const p = s.people.find(q => q.nation === D && q.alive && (s.t - q.born) / 1440 / 8 >= 14) || s.people.find(q => q.nation === D && q.alive);
ok(command(s, { type: "possess", nation: D, person: p.id, cls: "sword" }).ok, "สิงร่างไม่ได้");
const n = s.world.n, tile = s.world.tile, at = (x, y) => (y | 0) * n + (x | 0);
const foe = s.buildings.find(b => b.nation !== D && b.type !== "capital" && !b.broken && b.type !== "gone"), mine = s.buildings.find(b => b.nation === D && b.type !== "capital");
ok(foe && mine, "ต้องมีอาคารของประเทศอื่นและของเรา");
// ภูเขาเทียม 7×7 ข้างอาคารศัตรู
p.x = foe.x + 0.5; p.y = foe.y + 10.5; const cx = foe.x + 0.5, cy = foe.y + 20.5, mts = [];
for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 3; x <= cx + 3; x++) { const i = at(x, y); if (s.bgrid[i] >= 0) continue; tile[i] = T.MOUNT; mts.push(i); }
ok(!command(s, { type: "raze", nation: D, pts: [[p.x + RAZE.reach + 2, p.y, 3]] }).ok, "จุดที่ไกลเกินระยะต้องไม่ได้");
const other = PATHS.findIndex(q => q.id !== "dragon"), q2 = s.people.find(q => q.nation === other && q.alive && q.id !== p.id);
let r = command(s, { type: "raze", nation: D, pts: [[cx, cy, 4.5], [foe.x + 0.5, foe.y + 0.5, 1.5]] });
ok(r.ok && mts.every(i => tile[i] === T.GRASS), "ภูเขาในวงต้องหายเป็นทุ่ง");
ok(foe.broken && foe.ruin === "dragon" && r.ruin >= 1, "อาคารประเทศอื่นในวงต้องพังเป็นซากทันที");
const back = s.realm.mtBack.filter(([i]) => mts.includes(i)).length; ok(back > mts.length * 0.25 && back < mts.length * 0.75, `ภูเขาที่หายราวครึ่งหนึ่งต้องรองอกคืน (${back}/${mts.length})`);
// ซ่อมซาก: ไม้ไม่พอซ่อมไม่ได้ · มีไม้ 50 ซ่อมได้และไม้ลด
const on = s.nations[foe.nation]; on.wood = 10; ok(!command(s, { type: "repair", nation: foe.nation, building: foe.id }).ok && foe.broken, "ไม้ไม่ถึง 50 ต้องซ่อมซากไม่ได้");
on.wood = 120; ok(command(s, { type: "repair", nation: foe.nation, building: foe.id }).ok && !foe.broken && on.wood === 70, "ซ่อมซากต้องใช้ไม้ 50");
// อาคารของเราไม่พัง
p.x = mine.x + 0.5; p.y = mine.y + 1.5; command(s, { type: "raze", nation: D, pts: [[mine.x + 0.5, mine.y + 0.5, 1.5]] }); ok(!mine.broken, "อาคารของเราเองต้องไม่พัง");
// เผ่าอื่นใช้ไม่ได้
if (q2 && command(s, { type: "possess", nation: other, person: q2.id, cls: "sword" }).ok) ok(!command(s, { type: "raze", nation: other, pts: [[q2.x, q2.y, 2]] }).ok, "เผ่าอื่นต้องใช้คำสั่ง raze ไม่ได้");
// ภูเขางอกคืนเมื่อถึงเวลา
const due = Math.max(...s.realm.mtBack.map(q => q[2])); for (let k = 0; k < 400 && s.t <= due + 1440; k++) for (let j = 0; j < 144; j++) step(s);
const grown = mts.filter(i => tile[i] >= T.MOUNT).length; ok(grown >= back - 2 && grown <= back && !s.realm.mtBack.some(([i]) => mts.includes(i)), `ภูเขาครึ่งหนึ่งต้องงอกคืนเมื่อถึงเวลา (ช่องที่มีอาคารทับไม่งอก) (${grown}/${back})`);
console.log("ลำแสงร่างราชันย์มังกร (raze: ภูเขาหาย ครึ่งหนึ่งงอกคืน · อาคารศัตรูพังเป็นซาก ซ่อมไม้ 50 · ของเราไม่พัง): ผ่าน");
