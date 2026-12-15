// แนวหน้า: จุดยุทธศาสตร์กลางแผนที่ ดันเจี้ยนหลายชั้น หอคอยป้องกัน และเมืองรอง (ไม่แตะหน้าจอ ผลซ้ำได้เสมอ)
import { terr } from "./terr.js";
import { CFG, MONSTERS, PATHS } from "./config.js";
import { passable } from "./world.js";
import { wound } from "./war.js";
import { townPays } from "./loyalty.js";

const DAY = CFG.DAY, YEAR = DAY * CFG.DAYS_PER_SEASON * 4, hyp = (x, y) => Math.sqrt(x * x + y * y);
// จุดยุทธศาสตร์: ตำแหน่งเป็นสัดส่วนของแผนที่ ชนิดของที่ให้ต่อวัน
export const POINT_KINDS = { gold: { name: "เหมืองทอง", amt: 40 }, iron: { name: "สายแร่เหล็ก", amt: 12 }, stone: { name: "เหมืองหินใหญ่", amt: 20 }, food: { name: "ทุ่งอุดม", amt: 80 }, wood: { name: "ป่าโบราณ", amt: 50 } };
const POINTS = [[0.5, 0.5, "gold"], [0.32, 0.5, "iron"], [0.68, 0.5, "stone"], [0.5, 0.32, "food"], [0.5, 0.68, "wood"], [0.36, 0.36, "iron"], [0.64, 0.64, "gold"]];
const DUNGEONS = [[0.24, 0.3, "ถ้ำเขี้ยวหิน"], [0.76, 0.3, "อุโมงค์ลืมแสง"], [0.5, 0.84, "สุสานใต้พิภพ"]];
export const DUNGEON_FLOORS = 10, TOWN_RADIUS = 18, TOWER_RANGE = 7;
// ระดับภัย: เพิ่มปีละ 1 ตลอดฤดูกาล สัตว์ประหลาดทั้งโลกแกร่งขึ้นตาม (ฝูงบุกเมือง จอมอสูร บอสโลก ผู้เฝ้าดันเจี้ยน และสัตว์ป่านอกเมือง)
export const threat = s => Math.max(1, Math.floor((s.t - s.realm.t0) / YEAR) + 1);
export const raidLvl = s => Math.min(24, 1 + Math.floor(threat(s) / 2));
export const townLimit = () => 3;                                        // เมืองรองสร้างได้ 3 เมืองตั้งแต่ต้น ไม่ล็อกตามระดับเมือง
export const hasSiege = (s, nat) => s.buildings.some(b => b.nation === nat.id && b.type === "siege");

// หาช่องเดินได้ที่ใกล้จุดที่ต้องการที่สุด และไม่อยู่ในเขตแดนของประเทศใด (วนออกเป็นวง ไม่ใช้เลขสุ่ม)
function spot(s, fx, fy) {
  const n = s.world.n, cx = Math.floor(fx * n), cy = Math.floor(fy * n);
  for (let r = 0; r < 60; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const x = cx + dx, y = cy + dy; if (x < 4 || y < 4 || x >= n - 4 || y >= n - 4) continue;
    if (passable(s.world.tile[y * n + x]) && s.bgrid[y * n + x] < 0 && !s.nations.some(q => hyp(q.cx - x, q.cy - y) < terr(q) + 8)) return [x, y];
  }
  return [cx, cy];
}
export function frontier(s) {
  const R = s.realm;
  if (!R.fr) R.fr = {
    points: POINTS.map(([fx, fy, kind]) => { const [x, y] = spot(s, fx, fy); return { x, y, kind, owner: -1, by: -1, v: 0 }; }),
    dungeons: DUNGEONS.map(([fx, fy, name]) => { const [x, y] = spot(s, fx, fy); return { x, y, name, floor: 1, readyAt: s.t + 60 }; }),
  };
  return R.fr;
}
const guardianHp = (s, floor) => Math.round(MONSTERS.dgboss.hp * (1 + 0.6 * (floor - 1)) * (1 + 0.04 * (threat(s) - 1)));

// ทุกชั่วโมง: ยึดจุดยุทธศาสตร์ตามกำลังคนที่ยืนอยู่ · ผู้เฝ้าดันเจี้ยนเกิดใหม่ · หอคอยยิงผู้บุกรุก
export function stepFrontier(s, api) {
  const F = frontier(s);
  for (const pt of F.points) {
    const w = [0, 0, 0, 0, 0, 0, 0];
    for (const p of s.people) if (p.alive && !p.child && hyp(p.x - pt.x, p.y - pt.y) <= 5) w[p.nation] += p.cls ? 2 : 1;
    for (const b of s.beasts) if (b.from !== undefined && !b.gone && hyp(b.x - pt.x, b.y - pt.y) <= 6) w[b.from] += 4;
    let lead = -1, top = 0, second = 0;
    for (let i = 0; i < 7; i++) if (w[i] > top) { second = top; top = w[i]; lead = i; } else if (w[i] > second) second = w[i];
    if (lead < 0 || top === second || lead === pt.owner) { if (pt.v > 0 && (lead < 0 || lead === pt.owner)) pt.v = Math.max(0, pt.v - 5); continue; }
    if (pt.by !== lead) { pt.by = lead; pt.v = 0; }
    pt.v += Math.min(6, top - second) * 8;
    if (pt.v >= 100) {
      const old = pt.owner, nat = s.nations[lead]; pt.owner = lead; pt.v = 0; pt.by = -1;
      api.news(s, nat, "war", `ยึด${POINT_KINDS[pt.kind].name}สำเร็จ ได้ของทุกวันตราบที่ยังถือไว้`, pt.x, pt.y, "ยึดจุดยุทธศาสตร์", "good");
      if (old >= 0) api.news(s, s.nations[old], "war", `${nat.name}ยึด${POINT_KINDS[pt.kind].name}ไปจากเรา`, pt.x, pt.y, "เสียจุดยุทธศาสตร์", "bad");
    }
  }
  F.dungeons.forEach((d, idx) => {
    if (s.t < d.readyAt || s.beasts.some(b => b.dg === idx)) return;
    const hp = guardianHp(s, d.floor), def = MONSTERS.dgboss;
    s.beasts.push({ id: s.nextId++, kind: "dgboss", lvl: d.floor + 1, x: d.x + 0.5, y: d.y + 0.5, hp, max: hp, dmg: def.dmg * (1 + 0.3 * (d.floor - 1)) * (1 + 0.02 * (threat(s) - 1)), target: -1, world: true, dg: idx, hold: 0, gone: false, until: 1e12, hit: {}, aid: {} });
  });
  for (const b of s.buildings) {                    // หอคอย: ยิงผู้บุกรุกหรือกองทัพศัตรูที่เข้ามาในระยะ ชั่วโมงละครั้ง
    if (b.type !== "tower") continue;
    const t = s.beasts.find(q => !q.world && !q.gone && q.hp > 0 && q.target === b.nation && hyp(q.x - b.x, q.y - b.y) <= TOWER_RANGE);
    if (t) { t.hp -= 30 * (b.lv || 1); s.events.push({ type: "siege", x: Math.floor(t.x), y: Math.floor(t.y) }); continue; }
    const foe = s.people.find(q => q.alive && q.atk && q.atk.n === b.nation && !q.controlled && hyp(q.x - b.x, q.y - b.y) <= TOWER_RANGE);      // ทหารศัตรูที่บุกเข้ามาตี
    if (foe) wound(s, api, foe, 30 * (b.lv || 1), `ถูกหอคอยของ${s.nations[b.nation].name}ยิง`);
  }
}
// ทุกวัน: จุดที่ถือไว้ให้ของ · เมืองรองเก็บภาษีเพิ่ม · ประเทศที่ระบบคุมออกไปยึดจุดว่างใกล้ตัว
export function dailyFrontier(s, api) {
  const F = frontier(s), T = threat(s);
  if (T > 1 && T % 5 === 0 && F.said !== T) { F.said = T; for (const o of s.nations) if (o.player) api.news(s, o, "raid", `เวลาผ่านไป สัตว์ประหลาดทั่วโลกแกร่งขึ้น ระดับภัยตอนนี้ ${T} ของที่ตกและประสบการณ์ก็มากขึ้นตาม`, o.cx, o.cy, `ระดับภัย ${T}`, "bad"); }
  for (const nat of s.nations) nat.pts = 0;
  for (const pt of F.points) if (pt.owner >= 0) { const nat = s.nations[pt.owner], K = POINT_KINDS[pt.kind]; nat[pt.kind] += K.amt; nat.pts++; if (pt.kind === "gold" && nat.today) nat.today.loot += K.amt; }
  for (const b of s.buildings) if (b.town && townPays(b)) { const nat = s.nations[b.nation]; nat.gold += 15; if (nat.today) nat.today.tax += 15; }
  for (const nat of s.nations) {
    if (nat.player || nat.troops < 3 || api.rand(s) > 0.2) continue;
    let best = null, bd = 1e9; for (const pt of F.points) { if (pt.owner === nat.id) continue; const d = hyp(pt.x - nat.cx, pt.y - nat.cy); if (d < bd) { bd = d; best = pt; } }
    if (!best || bd > 170) continue;
    if (best.owner >= 0 && (s.nations[best.owner].player || s.nations[best.owner].troops >= nat.troops)) continue;   // ไม่แย่งจากผู้เล่นแบบมองไม่เห็นตัว
    if (s.people.some(p => p.alive && p.nation !== nat.id && hyp(p.x - best.x, p.y - best.y) <= 5)) continue;
    best.owner = nat.id; best.v = 0; best.by = -1;
  }
}
// ผู้เฝ้าดันเจี้ยนล้ม: แบ่งทองและแก่นดันเจี้ยนตามความเสียหาย แล้วชั้นถัดไปเปิดในอีก 12 ชั่วโมง
export function dungeonCleared(s, api, b) {
  const d = frontier(s).dungeons[b.dg]; if (!d) return;
  let total = 0; for (const k in b.hit) total += b.hit[k];
  for (const k in b.hit) {
    const nat = s.nations[k], share = b.hit[k] / Math.max(1, total); if (share < 0.05) continue;
    const g = 30 + Math.round(60 * d.floor * share), e = Math.max(1, Math.round(d.floor * share * 2.5));
    nat.gold += g; nat.ess = (nat.ess || 0) + e; nat.dgClears = (nat.dgClears || 0) + 1;
    api.news(s, nat, "boss", `ผ่าน${d.name}ชั้น ${d.floor} เราทำความเสียหาย ${Math.round(share * 100)}% ได้ทอง ${g} และแก่นดันเจี้ยน ${e}`, d.x, d.y, "ผ่านชั้นดันเจี้ยน", "good");
  }
  d.floor = Math.min(DUNGEON_FLOORS, d.floor + 1); d.readyAt = s.t + 12 * 60;
}
