// คำสั่งทหารแบบง่าย: ไปเฝ้าประจำจุด บุก กลับเมือง
import assert from "node:assert";
import { generateWorld, passable } from "../src/world.js";
import { createSim, step, command, awaken } from "../src/sim.js";
const w = generateWorld(), n = w.n, s = createSim(w, { fresh: true });
command(s, { type: "join", nation: 2 }); const nat = s.nations[2];
for (let i = 0; i < 300; i++) step(s);
const ad = s.people.filter(p => p.nation === 2 && p.alive && !p.child).slice(0, 6); assert(ad.length >= 4, "ต้องมีผู้ใหญ่ " + ad.length);
ad.forEach(p => { p.cls = "sword"; p.lvl = 5; });
let tx = 0, ty = 0; for (let r = 30; r < 60 && !tx; r++) for (let a = 0; a < 6.28; a += 0.2) { const x = Math.floor(nat.cx + Math.cos(a) * r), y = Math.floor(nat.cy + Math.sin(a) * r); if (x > 3 && y > 3 && x < n - 3 && y < n - 3 && passable(w.tile[y * n + x])) { tx = x; ty = y; break; } }
assert(tx, "หาจุดเฝ้าไม่ได้");
let r = command(s, { type: "post", nation: 2, mode: 0, x: tx, y: ty, k: 3 }); assert(r.ok && r.n === 3 && r.ids.length === 3, JSON.stringify(r));
const g = s.people.filter(p => p.post >= 0); assert.equal(g.length, 3);
for (let i = 0; i < 1440 * 2; i++) step(s);                   // สองวัน: ผ่านกลางคืนและมื้อเที่ยง ต้องยังอยู่ที่จุดเฝ้า
const far = p => Math.hypot(p.x - tx, p.y - ty);
const alive = g.filter(p => p.alive); assert(alive.length >= 2, "ทหารเฝ้าตายเกือบหมด");
for (const p of alive) assert(far(p) < 8 || p.atk, `ทหารเฝ้าหลุดจุด ${far(p).toFixed(1)} state ${p.state}`);
console.log(`ไปเฝ้า: 3 คนถึงจุดและอยู่ครบสองวัน (ห่างจุด ${alive.map(p => far(p).toFixed(1)).join(", ")}) ✔`);
r = command(s, { type: "post", nation: 2, mode: 0, x: tx, y: ty, k: 0 }); assert(r.ok && r.n >= alive.length);
r = command(s, { type: "post", nation: 2, mode: 2, k: 0 }); assert(r.ok, JSON.stringify(r)); assert(!s.people.some(p => p.nation === 2 && p.post >= 0), "กลับเมืองต้องเลิกเฝ้า");
for (let i = 0; i < 1440; i++) step(s);
for (const p of alive) if (p.alive) assert(Math.hypot(p.x - nat.cx, p.y - nat.cy) < 30, "ต้องกลับถึงเมือง " + Math.hypot(p.x - nat.cx, p.y - nat.cy).toFixed(0));
console.log("กลับเมือง: เลิกเฝ้าและเดินกลับถึงเมือง ✔");
assert(!command(s, { type: "post", nation: 2, mode: 0, x: -5, y: 2, k: 0 }).ok); assert(!command(s, { type: "post", nation: 2, mode: 1, x: "a", y: 2 }).ok);
r = command(s, { type: "post", nation: 2, mode: 1, x: tx, y: ty, k: 2 }); assert(r.ok && r.n === 2 && s.people.filter(p => p.post >= 0).every(p => p.stance === 2));
console.log("บุก: 2 คน ท่าทีบุกตะลุย · พิกัดผิดถูกปฏิเสธ ✔");
