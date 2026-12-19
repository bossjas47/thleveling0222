// โค้ดจำลองโลก (ทุกไฟล์ที่ sim.js ดึงเข้ามา) ต้องไม่ใช้ฟังก์ชันคณิตที่แต่ละเบราว์เซอร์ปัดเศษไม่เท่ากัน ใช้ src/dmath.js แทน
// ยกเว้น world.js: แผนที่ตั้งต้นมีตัวตรวจ hashTiles อยู่แล้ว (เครื่องที่สร้างไม่ตรง เซิร์ฟเวอร์ส่งแผนที่จริงให้) และแก้แล้วแผนที่โลกเดิมจะเพี้ยน
import fs from "node:fs";
import { dsin, dcos, dpow, hyp } from "../src/dmath.js";
const dir = new URL("../src/", import.meta.url), seen = new Set(), todo = ["sim.js"], bad = [], SKIP = new Set(["world.js", "dmath.js"]);
while (todo.length) {
  const f = todo.pop(); if (seen.has(f)) continue; seen.add(f);
  const src = fs.readFileSync(new URL(f, dir), "utf8");
  for (const m of src.matchAll(/from\s+"\.\/([\w-]+\.js)"/g)) todo.push(m[1]);
  if (SKIP.has(f)) continue;
  src.split("\n").forEach((line, i) => {
    const code = line.replace(/\/\/.*$/, "");
    if (/Math\.(hypot|sin|cos|tan|atan2?|asin|acos|pow|exp|log\w*|cbrt|sinh|cosh|tanh|expm1)\b|\*\*/.test(code.replace(/\/\*\*.*?\*\//g, ""))) bad.push(`${f}:${i + 1}`);
  });
}
if (seen.size < 20) throw new Error("ไล่ไฟล์ที่ sim.js ใช้ได้น้อยผิดปกติ " + seen.size);
if (bad.length) throw new Error("ใช้คณิตที่ไม่ deterministic ในโค้ดจำลองโลก (ใช้ dmath.js แทน): " + bad.join(", "));
const close = (a, b) => Math.abs(a - b) < 1e-12;
if (!close(dsin(1), Math.sin(1)) || !close(dcos(-7.5), Math.cos(-7.5)) || !close(dpow(0.37, 1.05), 0.37 ** 1.05) || dpow(9, 1.5) !== 27 || hyp(3, 4) !== 5) throw new Error("dmath คลาด");
console.log(`คณิตในโค้ดจำลองโลก ${seen.size} ไฟล์ deterministic ✔`);
