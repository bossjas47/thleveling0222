// สกิลที่มีไฟเผาป่าและบ้าน: คำสั่ง burn รับหลายวง (pts) · ป่าในวงเป็นทุ่ง · สั่งบุก (raze) บ้านไม้ประเทศอื่นติดไฟ · บ้านเราไม่ไหม้ · ไกลเกิน 16 ช่องไม่ได้
import { generateWorld } from "../src/world.js";
import { createSim, step, command } from "../src/sim.js";
import { T } from "../src/world.js";
import { isFlammable } from "../src/fire.js";
const ok = (c, m) => { if (!c) throw new Error(m); };
const s = createSim(generateWorld());
for (let i = 0; i < 600; i++) step(s);
const p = s.people.find(q => q.nation === 2 && q.alive && (s.t - q.born) / 1440 / 8 >= 14) || s.people.find(q => q.nation === 2 && q.alive);
ok(command(s, { type: "possess", nation: 2, person: p.id, cls: "sword" }).ok, "สิงร่างไม่ได้");
const foe = s.buildings.find(b => b.nation !== 2 && b.nation !== 5 && isFlammable(b)), mine = s.buildings.find(b => b.nation === 2 && isFlammable(b));
ok(foe && mine, "ต้องมีบ้านไม้ของประเทศอื่นและของเรา");
const n = s.world.n, at = (x, y) => (y | 0) * n + (x | 0);
// ป่า: วางป่าใหม่ 1 ช่องข้างตัว แล้วเผา
p.x = foe.x + 3.5; p.y = foe.y + 0.5;
let fx = Math.floor(p.x) + 1, fy = Math.floor(p.y) + 2; for (let k = 0; k < 30 && s.bgrid[at(fx, fy)] >= 0; k++) fx++;
s.world.tile[at(fx, fy)] = T.FOREST;
ok(!command(s, { type: "burn", nation: 2, pts: [[p.x + 20, p.y, 2]] }).ok, "วงที่ไกลเกิน 16 ช่องต้องไม่ได้");
let r = command(s, { type: "burn", nation: 2, pts: [[foe.x + 0.5, foe.y + 0.5, 1.2], [fx + 0.5, fy + 0.5, 1]] });
ok(r.ok && s.world.tile[at(fx, fy)] === T.GRASS, "ป่าในวงไฟต้องไหม้เป็นทุ่ง");
ok(!foe.fire && r.lit === 0, "ไม่ได้สั่งบุก: บ้านประเทศอื่นต้องไม่ติดไฟ");
r = command(s, { type: "burn", nation: 2, pts: [[foe.x + 0.5, foe.y + 0.5, 1.2]], raze: 1 });
ok(r.ok && foe.fire && r.lit >= 1 && (s.realm.fires || []).includes(foe.id), "สั่งบุก: บ้านไม้ของประเทศอื่นในวงไฟต้องติดไฟ (fire.js)");
p.x = mine.x + 0.5; p.y = mine.y + 1.5;
r = command(s, { type: "burn", nation: 2, pts: [[mine.x + 0.5, mine.y + 0.5, 1.2]], raze: 1 });
ok(r.ok && !mine.fire, "บ้านของเราเองต้องไม่ไหม้");
ok(command(s, { type: "burn", nation: 2, x: p.x, y: p.y, r: 2 }).ok, "รูปแบบเดิม (x, y, r) ต้องยังใช้ได้");
console.log("สกิลไฟเผาป่าและบ้าน (คำสั่ง burn หลายวง · สั่งบุกบ้านประเทศอื่นติดไฟ · บ้านเราไม่ไหม้): ผ่าน");
