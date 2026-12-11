// ฮันเตอร์รอบ 3: ลูกสืบทอดแรงค์ และการมีลูกเร็วขึ้น
import * as HU from "../src/hunters.js";
import { CFG } from "../src/config.js";
import { createSim, step } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
ok(CFG.ADULT_AGE === 4 && CFG.PREGNANCY_DAYS === 1 && CFG.BIRTH_P === 0.5, "ตัวเลขการมีลูก");
const dist = (mr, fr) => { const c = [0, 0, 0, 0, 0, 0], N = 40000; for (let i = 0; i < N; i++) c[HU.inheritRank(1000 + i, mr, fr, (i * 0.61803398875) % 1)]++; return c.map(n => n / N); };
{ const d = dist(4, 2); console.log("พ่อ A แม่ C:", d.map((v, r) => `${HU.H_RANKS[r]} ${(v * 100).toFixed(1)}%`).join(" · "));
  ok(d[0] === 0 && d[1] === 0 && Math.abs(d[3] - 0.55) < 0.03 && Math.abs(d[2] - 0.22) < 0.04 && Math.abs(d[4] - 0.18) < 0.03 && Math.abs(d[5] - 0.035) < 0.012, "พ่อ A แม่ C: ฐาน B ตามสัดส่วน"); }
{ const d = dist(0, 0); console.log("พ่อ E แม่ E:", d.map((v, r) => `${HU.H_RANKS[r]} ${(v * 100).toFixed(1)}%`).join(" · ")); ok(d[0] < 0.45 && d[1] > 0.28, "พ่อแม่ E: ลูกไม่แย่กว่าคนทั่วไป และดีขึ้นเล็กน้อย"); }
{ const d = dist(5, 5); console.log("พ่อ S แม่ S:", d.map((v, r) => `${HU.H_RANKS[r]} ${(v * 100).toFixed(1)}%`).join(" · ")); ok(d[5] > 0.7 && d[4] > 0.2 && d[3] < 0.01, "พ่อแม่ S: ลูกได้ S หรือ A"); }
ok(HU.inheritRank(5, 3, undefined, 0.1) === 3, "ไม่มีพ่อ ใช้แรงค์แม่");
// โลกจริง: เด็กที่เกิดใหม่มีแรงค์ติดตัว และเกิดเร็วขึ้น
{ const s = createSim(generateWorld()), n0 = s.people.length, id0 = Math.max(...s.people.map(p => p.id)); for (const nat of s.nations) { nat.food = 99999; nat.popCap = 999; }
  for (let i = 0; i < CFG.DAY * 12; i++) { step(s, 1); if (i % CFG.DAY === 0) for (const nat of s.nations) { nat.food = 99999; nat.foodDays = 99; } }
  const kids = s.people.filter(p => p.id > id0 && p.mother); console.log(`12 วันในเกม: เด็กเกิด ${kids.length} คน จากประชากรเริ่มต้น ${n0}`);
  ok(kids.length >= 5, "มีเด็กเกิดใน 12 วัน"); ok(kids.every(p => p.hr >= 0 && p.hr <= 5), "เด็กทุกคนมีแรงค์สืบทอดติดตัว"); ok(kids.every(p => !HU.isHunter(s, p)), "เด็กยังไม่เป็นฮันเตอร์จนกว่าจะโต"); }
console.log(fails ? `ฮันเตอร์รอบ 3: ไม่ผ่าน ${fails} ข้อ` : "ฮันเตอร์รอบ 3: ผ่านทั้งหมด"); process.exit(fails ? 1 : 0);
