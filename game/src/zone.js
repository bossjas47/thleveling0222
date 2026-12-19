// เมืองรอบ 4: ผังเขต · ผู้เล่นทาสีเขตบ้าน เขตไร่ และเขตโรงงานไว้บนแผนที่ แล้วช่างก่อสร้างเติมบ้าน ไร่ บ่อน้ำเองในเขต
// เก็บใน nat.zone = { [ช่อง]: ชนิดเขต } (ช่อง = y * n + x) · ส่วนหนึ่งของตัวจำลอง ไม่ใช้ตัวสุ่ม ผลตรงกันทุกเครื่อง
// ประเทศที่ยังไม่มีเขตชนิดนั้นสร้างแบบเดิม (ตารางทุก 3 ช่องรอบเมืองหลวง) · มีเขตแล้วสร้างเฉพาะในเขต ไม่วางมั่ว
import { terr } from "./terr.js";
import { BUILD, CFG, PATHS } from "./config.js";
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
// จำนวนช่องแต่ละชนิดเก็บแคชไว้ตามออบเจกต์ nat.zone (ช่างก่อสร้างถามบ่อยมาก) · paintZone เป็นที่เดียวที่แก้เขต จึงล้างแคชที่นั่น · ไม่อยู่ในเซฟ
const ZC = new WeakMap();
export const hasZone = (nat, z) => {
  const Z = nat.zone; if (!Z) return false;
  let c = ZC.get(Z);
  if (!c) { c = [0, 0, 0, 0]; for (const i in Z) c[Z[i]] = (c[Z[i]] || 0) + 1; ZC.set(Z, c); }
  return c[z] > 0;
};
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
  ZC.delete(nat.zone);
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

/* ---------- ประเทศที่ AI ดูแลผังเมือง: ทาเขตเองวันละครั้ง ----------
   ทาเขตบ้าน เขตไร่ (เฉพาะสายที่กินอาหาร) และเขตโรงงาน เป็นสี่เหลี่ยมใกล้เมืองหลวง ไม่ทับเขตเดิม ไม่ทับลานหน้าเมือง
   เลี่ยงช่องที่มีอาคารชนิดอื่นอยู่ · เขตชนิดไหนเหลือที่ว่างน้อย (หรือเขตบ้านเพิ่งเต็ม) ทาเพิ่มติดกับเขตเดิม
   ทาผ่านคำสั่ง zone เหมือนผู้เล่น จึงติดกติกาเขตแดนและเพดาน ZONE_MAX เหมือนกัน · ไม่ใช้ตัวสุ่ม เสมอกันเลือกตำแหน่งที่สแกนเจอก่อน */
const AI_ORDER = [2, 1, 3];                    // ไร่ก่อน: คนเดินไป-กลับไร่บ่อยที่สุด จึงได้ที่ใกล้เมืองหลวงที่สุด แล้วบ้าน แล้วโรงงาน
const AI_RECT = { 1: 10, 2: 6, 3: 8 };         // ด้านของสี่เหลี่ยมที่ทาแต่ละครั้ง (ไร่ก้อนเล็ก ไร่ใหม่จึงอยู่ใกล้)
const AI_FREE = { 1: 4, 2: 6, 3: 3 };          // ที่ว่างเหลือน้อยกว่านี้ ทาเพิ่ม
const PLAZA = 2;                               // เว้นลานรอบเมืองหลวง (ช่อง)
const zoneOfType = t => (t === "house" || t === "well" ? 1 : t === "farm" ? 2 : 3);
// ที่ว่างที่ยังสร้างได้ในเขต z: ไร่นับทุกช่อง อาคารอื่นนับแบบเว้นระยะ (ไม่นับช่องที่ชิดช่องที่นับไปแล้ว)
function zoneRoom(s, nat, z, inTerritory) {
  const n = s.world.n, took = new Set(); let k = 0;
  for (const key in nat.zone || {}) {
    if (nat.zone[key] !== z) continue;
    const i = +key, x = i % n, y = (i / n) | 0;
    if (!buildable(s.world.tile[i]) || s.bgrid[i] >= 0 || !inTerritory(s, nat, x, y)) continue;
    if (z !== 2) {
      if (!spaced(s, x, y)) continue;
      let near = false;
      for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (took.has(i + dy * n + dx)) { near = true; break; }
      if (near) continue;
      took.add(i);
    }
    k++;
  }
  return k;
}
// สี่เหลี่ยม side×side ที่ดีที่สุดสำหรับเขต z ในรัศมีเขตแดนรอบเมืองหลวง · null = ไม่มีที่เหมาะ
function bestRect(s, nat, z, side, inTerritory) {
  const n = s.world.n, R = terr(nat), W = 2 * R + 1, ox = nat.cx - R, oy = nat.cy - R;
  // ผังรอบเมืองหลวง: -2 ห้ามทับ (มีเขตแล้ว ลานหน้าเมือง) · -1 ทาไม่ได้ (ข้ามไป) · 0 ว่าง · 1 อาคารชนิดเดียวกัน · 2 อาคารชนิดอื่น
  const m = new Int8Array(W * W), other = s.nations.filter(o => o.id !== nat.id && o.zone);
  for (let gy = 0; gy < W; gy++) for (let gx = 0; gx < W; gx++) {
    const x = ox + gx, y = oy + gy, g = gy * W + gx;
    if (x < 1 || y < 1 || x >= n - 1 || y >= n - 1) { m[g] = -1; continue; }
    const i = y * n + x;
    if ((nat.zone && nat.zone[i]) || other.some(o => o.zone[i]) || (Math.abs(x - nat.cx) <= PLAZA && Math.abs(y - nat.cy) <= PLAZA)) { m[g] = -2; continue; }
    if (!buildable(s.world.tile[i]) || !inTerritory(s, nat, x, y)) { m[g] = -1; continue; }
    const q = s.bgrid[i], b = q >= 0 ? s.buildings[q] : null, t = b && (b.type === "site" ? b.kind : b.type);
    m[g] = !b || t === "gone" ? 0 : t === "capital" ? -2 : (BUILD[t] || {}).fence ? 2 : zoneOfType(t) === z ? 1 : 2;
  }
  const same = i => (nat.zone && nat.zone[i] === z ? 1 : 0);
  let best = null, bs = Infinity;
  for (const need of [0.6, 0.3]) {                // หาที่ว่างเกิน 60% ก่อน ไม่มีค่อยยอม 30%
    for (let gy = 0; gy + side <= W; gy++) for (let gx = 0; gx + side <= W; gx++) {
      let free = 0, bad = 0, use = 0, no = false;
      for (let y = 0; y < side && !no; y++) for (let x = 0; x < side; x++) {
        const v = m[(gy + y) * W + gx + x];
        if (v === -2) { no = true; break; }
        if (v === 0) free++; else if (v === 2) bad++;
        if (v >= 0) use++;
      }
      if (no || free < side * side * need) continue;
      const x0 = ox + gx, y0 = oy + gy; let adj = 0;      // ติดกับเขตชนิดเดียวกันที่มีอยู่ ให้เขตรวมเป็นก้อน
      for (let k = 0; k < side; k++) adj += same((y0 - 1) * n + x0 + k) + same((y0 + side) * n + x0 + k) + same((y0 + k) * n + x0 - 1) + same((y0 + k) * n + x0 + side);
      // ระยะจากกลางสี่เหลี่ยมถึงเมืองหลวง (หน่วยครึ่งช่อง) + โทษอาคารชนิดอื่น + โทษช่องที่ทาไม่ได้ − ติดเขตเดิม · เลขจำนวนเต็มล้วน
      const ddx = 2 * x0 + side - 1 - 2 * nat.cx, ddy = 2 * y0 + side - 1 - 2 * nat.cy;
      const score = Math.abs(ddx) + Math.abs(ddy) + bad * 8 + (side * side - use) - adj * 2;
      if (score < bs) { bs = score; best = { x: x0, y: y0, x2: x0 + side - 1, y2: y0 + side - 1 }; }
    }
    if (best) break;
  }
  return best;
}
// เรียกวันละครั้งต่อประเทศที่ AI ดูแลผังเมือง · paint(cmd) = ส่งคำสั่ง zone (ผ่าน paintZone) · ไม่ลบเขตเดิม ทาเพิ่มอย่างเดียว
export function aiZones(s, nat, paint, inTerritory) {
  for (const z of AI_ORDER) {
    if (z === 2 && !(PATHS[nat.id].eat > 0)) continue;     // สายที่ไม่กินอาหารไม่ต้องมีเขตไร่
    const full = z === 1 && (nat.zoneFull || -Infinity) > s.t - CFG.DAY;
    if (hasZone(nat, z) && !full && zoneRoom(s, nat, z, inTerritory) >= AI_FREE[z]) continue;
    const side = Math.min(AI_RECT[z], Math.floor(Math.sqrt(ZONE_MAX - zoneCount(nat))));
    if (side < 4) return;                        // ใกล้เพดานเขตรวมแล้ว
    const r = bestRect(s, nat, z, side, inTerritory);
    if (r) paint({ type: "zone", nation: nat.id, z, ...r });
  }
}
