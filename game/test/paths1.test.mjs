// ทางดินจากรอยเดิน (paths.js)
import { tread, dailyPaths, onPath, paths, PATHS_CFG } from "../src/paths.js";
import { civicWalk } from "../src/civic.js";
import { createSim, step } from "../src/sim.js";
import { generateWorld, T } from "../src/world.js";
import { CFG } from "../src/config.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const s = createSim(generateWorld()), n = s.world.n, nat = s.nations[0];
// หาช่องหญ้าว่างในเมือง
const SOIL = [T.GRASS, T.DESERT, T.BEACH, T.SWAMP, T.TUNDRA, T.SNOW];
let i = -1; for (let r = 3; r < 12 && i < 0; r++) for (let dx = -r; dx <= r && i < 0; dx++) { const k = (nat.cy + r) * n + nat.cx + dx; if (SOIL.includes(s.world.tile[k]) && s.bgrid[k] < 0 && s.bgrid[k + 1] < 0 && s.bgrid[k + 2] < 0) i = k; }
ok(i >= 0, "มีช่องหญ้า");
const p = s.people.find(q => q.alive && q.nation === 0);
p.x = (i % n) + 0.5; p.y = ((i / n) | 0) + 0.5;
const w0 = civicWalk(s, p);
for (let k = 0; k < PATHS_CFG.wear - 1; k++) tread(s, p, i);
ok(!onPath(s, i), "ยังไม่ครบก้าว ยังไม่เป็นทาง");
tread(s, p, i); ok(onPath(s, i), "ครบก้าว เป็นทางดิน");
ok(Math.abs(civicWalk(s, p) / w0 - PATHS_CFG.speed) < 1e-9, "บนทางเดินเร็วขึ้น");
// รอยเดินจางข้ามคืน
const j = i + 1; for (let k = 0; k < 10; k++) tread(s, p, j); dailyPaths(s); ok(paths(s).wear[j] === 6, "รอยเดินจาง 10 → 6");
dailyPaths(s); dailyPaths(s); dailyPaths(s); dailyPaths(s); ok(!paths(s).wear[j], "จางจนหาย");
// นอกเมืองและบนน้ำไม่เกิดทาง
let far = -1; for (let k = 0; k < n * n && far < 0; k++) if (s.world.tile[k] === T.GRASS && s.nations.every(q => Math.abs(k % n - q.cx) > 20 || Math.abs(((k / n) | 0) - q.cy) > 20)) far = k;
for (let k = 0; k < 40; k++) tread(s, p, far); ok(far < 0 || !onPath(s, far), "นอกเมืองไม่เกิดทาง");
// ผู้กล้าที่ผู้เล่นคุมไม่ทำให้เกิดทาง
const h = { ...p, controlled: true }; const z = i + 2; for (let k = 0; k < 40; k++) tread(s, h, z); ok(!onPath(s, z), "ร่างผู้เล่นไม่นับ");
// ไม่มีใครเดินนาน: หญ้าขึ้นกลบ
s.t += (PATHS_CFG.overgrow + 1) * CFG.DAY; dailyPaths(s); ok(!onPath(s, i), "ร้างนานหญ้าขึ้นกลบ");
// โลกจริง: ทางเกิดเองหลังผ่านไปหลายวัน ทุกทางอยู่ในเมือง ไม่ทับอาคาร
const w = createSim(generateWorld()); while (w.t < 8 * CFG.DAY) step(w);
const on = Object.keys(paths(w).on).map(Number);
ok(on.length > 30, "ทางดินเกิดเอง " + on.length);
ok(on.every(k => w.nations.some(q => Math.abs(k % n - q.cx) <= PATHS_CFG.radius && Math.abs(((k / n) | 0) - q.cy) <= PATHS_CFG.radius)), "ทางอยู่ในเขตเมือง");
console.log(fails ? `paths1: พัง ${fails}` : `paths1: ผ่าน ✔ (ทางดิน ${on.length} ช่องหลัง 8 วัน)`); process.exit(fails ? 1 : 0);
