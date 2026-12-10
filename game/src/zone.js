// เมืองรอบ 4: ผังเขต · ผู้เล่นทาสีเขตบ้าน เขตไร่ และเขตโรงงานไว้บนแผนที่ แล้วช่างก่อสร้างเติมบ้าน ไร่ บ่อน้ำเองในเขต
// เก็บใน nat.zone = { [ช่อง]: ชนิดเขต } (ช่อง = y * n + x) · ส่วนหนึ่งของตัวจำลอง ไม่ใช้ตัวสุ่ม ผลตรงกันทุกเครื่อง
// ประเทศที่ยังไม่มีเขตชนิดนั้นสร้างแบบเดิม (ตารางทุก 3 ช่องรอบเมืองหลวง) · มีเขตแล้วสร้างเฉพาะในเขต ไม่วางมั่ว
import { BUILD } from "./config.js";
import { buildable } from "./world.js";

export const ZONES = {
  1: { k: "house", name: "เขตบ้าน", color: "#f0a848", desc: "บ้านและบ่อน้ำ" },
  2: { k: "farm", name: "เขตไร่", color: "#8cc850", desc: "ไร่" },
  3: { k: "work", name: "เขตโรงงาน", color: "#68a8e8", desc: "อาคารที่ระบบดูแลเมืองสร้างให้ (ตลาด โรงตีเหล็ก ฯลฯ)" },
};
export const ZONE_MAX = 900;           // ช่องเขตรวมต่อประเทศ
export const ZONE_SIDE = 16;           // ทาได้ครั้งละไม่เกิน 16×16 ช่อง

export const zoneAt = (nat, i) => (nat.zone && nat.zone[i]) || 0;
export const zoneCount = (nat, z) => { let k = 0; for (const i in nat.zone || {}) if (!z || nat.zone[i] === z) k++; return k; };
export const hasZone = (nat, z) => { for (const i in nat.zone || {}) if (nat.zone[i] === z) return true; return false; };
// อาคารใหญ่ต้องเว้นระยะ 1 ช่อง (ไร่และกำแพงช่องไม่นับ) เหมือนตอนผู้เล่นวางเอง
export function spaced(s, x, y) {
  const n = s.world.n;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const q = s.bgrid[(y + dy) * n + x + dx]; if (q >= 0 && s.buildings[q].type !== "farm" && !(BUILD[s.buildings[q].kind] || {}).fence) return false;
  }
  return true;
}
// ช่องว่างในเขตชนิด z ที่ใกล้เมืองหลวงที่สุด (เสมอกันเอาเลขช่องน้อยกว่า) · -1 = ไม่มี
export function zoneSpot(s, nat, z, ok) {
  const n = s.world.n; let best = -1, bd = Infinity;
  for (const k in nat.zone || {}) {
    if (nat.zone[k] !== z) continue;
    const i = +k, x = i % n, y = (i / n) | 0;
    if (!buildable(s.world.tile[i]) || s.bgrid[i] >= 0 || !ok(i, x, y)) continue;
    const d = (x - nat.cx) * (x - nat.cx) + (y - nat.cy) * (y - nat.cy);
    if (d < bd || (d === bd && i < best)) { bd = d; best = i; }
  }
  return best;
}
// คำสั่ง zone: ทาสี (z = 1..3) หรือลบ (z = 0) สี่เหลี่ยมจาก (x, y) ถึง (x2, y2) · ทาได้เฉพาะพื้นที่สร้างได้ในเขตแดน
export function paintZone(s, nat, cmd, inTerritory) {
  const fail = error => ({ ok: false, error }), n = s.world.n, v = [cmd.x, cmd.y, cmd.x2, cmd.y2], z = cmd.z;
  if (!v.every(Number.isInteger) || !v.every(q => q >= 0 && q < n)) return fail("เลือกมุมทั้งสองของเขตบนแผนที่");
  if (!(z === 0 || (Number.isInteger(z) && Object.hasOwn(ZONES, z)))) return fail("ไม่รู้จักเขตชนิดนี้");
  const x0 = Math.min(cmd.x, cmd.x2), x1 = Math.max(cmd.x, cmd.x2), y0 = Math.min(cmd.y, cmd.y2), y1 = Math.max(cmd.y, cmd.y2);
  if (x1 - x0 >= ZONE_SIDE || y1 - y0 >= ZONE_SIDE) return fail(`ทาได้ครั้งละไม่เกิน ${ZONE_SIDE}×${ZONE_SIDE} ช่อง`);
  if (!nat.zone) nat.zone = {};
  let have = zoneCount(nat), k = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * n + x, cur = nat.zone[i] || 0;
    if (!z) { if (cur) { delete nat.zone[i]; k++; } continue; }
    if (cur === z || !buildable(s.world.tile[i]) || !inTerritory(s, nat, x, y)) continue;
    if (!cur) { if (have >= ZONE_MAX) return k ? { ok: true, n: k, full: true } : fail(`ทาเขตได้รวมไม่เกิน ${ZONE_MAX} ช่อง ลบเขตเก่าก่อน`); have++; }
    nat.zone[i] = z; k++;
  }
  if (!k) return fail(z ? "ไม่มีช่องที่ทาได้ (ต้องเป็นพื้นที่สร้างได้ในเขตแดน)" : "ตรงนั้นไม่มีเขต");
  return { ok: true, n: k };
}
