// เมืองรอบ 4: สิ่งก่อสร้างที่รวมแล้ว (หมวด ผลจริงแต่ละขั้น) · แปลงอาคารชนิดเดิมในเซฟเก่า · ผังเขตให้เมืองโตเอง · โรงช่างเลือกของที่ผลิต
// ส่วนที่ตัวจำลองเรียก (remodel zoneSpot wellSpot connectRoad cityCommand) ต้องให้ผลซ้ำเดิมได้: ไม่สุ่ม ไม่ใช้เวลาจริง
import { CFG, BUILD, PATHS, CRAFTS } from "./config.js";
import { buildable, passable } from "./world.js";
import { lv, houseCap, wellCap, farmMul, knows } from "./realm.js";
import { civic, roadPlan } from "./civic.js";
import { inTerritory } from "./sim.js";

/* ---------- หมวดสิ่งก่อสร้าง (หน้าเมือง › สร้าง) ---------- */
export const BCAT = [
  ["ที่อยู่", "home", ["house", "well"]],
  ["อาหาร", "food", ["farm", "ranch", "bakery", "port"]],
  ["วัตถุดิบ", "wood", ["sawmill", "quarry", "mine"]],
  ["คลังและเงิน", "gold", ["store", "market"]],
  ["งานช่าง", "smith", ["smith", "workshop"]],
  ["ชีวิตในเมือง", "happy", ["tavern", "temple", "plaza", "healer"]],
  ["ความรู้", "tech", ["academy"]],
  ["ทหาร", "army", ["camp", "dojo", "stable"]],
  ["ป้องกัน", "hold", ["wall", "palisade", "gate", "tower", "siege"]],
  ["พิเศษ", "crown", ["town", "wonder", "pillar"]],
];
// อาคารที่ต้องมีคนประจำจึงผลิต (ตรงกับ POSTS ในตัวจำลอง)
export const STAFFED = { quarry: 1, mine: 1, smith: 1, healer: 1, market: 1, bakery: 1, academy: 1 };
const WH = 10;                                         // ชั่วโมงที่มีคนประจำต่อวันโดยประมาณ (ใช้แปลงผลต่อชั่วโมงเป็นต่อวันบนการ์ด)
const mulOf = L => 1 + 0.5 * (L - 1);                  // ขั้นละ +50% (เท่ากับ lvMul)
const r = Math.round;
// ผลจริงของสิ่งก่อสร้างชนิด kind ที่ขั้น L เป็นข้อความสั้นมีตัวเลข · b = อาคารจริง (ถ้ามี ใช้ดูของที่โรงช่างผลิต)
export function effText(nat, kind, L, b) {
  const m = mulOf(L), P = PATHS[nat.id], B = { lv: L, nation: nat.id, kind };
  switch (kind) {
    case "house": return `อยู่ได้ ${houseCap(B)} คน`;
    case "well": return `น้ำพอ ${wellCap(nat, B)} คน`;
    case "farm": return `+${r(CFG.FARM_YIELD * farmMul(nat, B))} อาหาร/วัน`;
    case "ranch": return `+${r(18 * m)} อาหาร/วัน`;
    case "bakery": return `+${r(2 * WH * m)} ขนมปัง/วัน`;
    case "port": return `+${r(30 * m)} อาหาร/วัน จากประมง`;
    case "sawmill": return `+${r(12 * m)} ไม้/วัน`;
    case "quarry": return `+${r(2 * WH * m)} หิน/วัน`;
    case "mine": return `+${r(1.5 * WH * m)} เหล็ก/วัน · ${L >= 3 ? "ขุดแร่ใต้ดินเต็มทุกวัน" : "แร่ใต้ดินวันเว้นวัน (พื้นที่ที่สำรวจแล้ว)"}`;
    case "store": return `ความจุ +${200 + 100 * (L - 1)} ทุกชนิด`;
    case "market": return L >= 3 ? "ขายเสียค่าธรรมเนียมครึ่งเดียว · ดอกเบี้ย 2%/วัน (สูงสุด 40 ทอง)" : L === 2 ? "ขายเสียค่าธรรมเนียมครึ่งเดียว" : "เปิดซื้อขาย · ค่าดูแล 3 ทอง/วัน";
    case "smith": return `+${r(2 * WH * m * (P.smith || 1))} เครื่องมือ/วัน (ใช้เหล็ก)`;
    case "workshop": { const k = (b && b.prod) || null;
      return k === "wine" ? `+${r(2 * m)} ไวน์/วัน (ใช้อาหาร ${r(6 * m)})` : k === "jewel" ? `+${m} เครื่องประดับ/วัน` : k === "cloth" ? `+${r(2 * m)} ผ้า/วัน` : `ผ้า ${r(2 * m)} · ไวน์ ${r(2 * m)} · เครื่องประดับ ${m} ต่อวัน (เลือกทีละอย่าง)`; }
    case "tavern": return `ความสุข +${r(2 * m)}/วัน · ค่าดูแล 2 ทอง`;
    case "temple": return `ความสุข +${r(m)}/วัน · มานา +${r(2 * m)}/วัน`;
    case "plaza": return `ความสุข +${r(m)}/วัน · บารมี +1 ทุก 3 วัน`;
    case "healer": return `+${r(WH * m * 2 / 3)} ยา/วัน${L >= 2 ? ` · โรคระบาดตายน้อยลง ${L >= 3 ? 70 : 50}%` : ""}`;
    case "academy": return `+${r(2 * WH * m)} แต้มวิจัย/วัน`;
    case "camp": return `เก็บ${P.unit.name} ${P.unit.cap + L - 1} หน่วย`;
    case "dojo": return `ฝึกนักสู้ ${r(2 * m)} คน/วัน${L >= 2 ? ` · โจมตี +${15 * (L - 1)}%` : ""}`;
    case "stable": return `ขี่ม้าได้ ${Math.floor(6 * m)} คน`;
    case "wall": return `กันความเสียหายตอนถูกล้อม ${[50, 60, 70][L - 1]}%`;
    case "palisade": return `ทน ${300 * L}`;
    case "gate": return `ทน ${200 * L}`;
    case "tower": return `ยิงแรง ${30 * L} · เปิดหมอก ${24 + 4 * (L - 1)} ช่อง`;
    case "siege": return `เครื่องยิงหินทน ×${m}`;
    case "town": return `ภาษี +15/วัน · ส่งของกลับ ×${L}`;
    case "wonder": return L > 1 ? `เกียรติยศ +${L - 1}/วัน` : "จารึกชื่อในทำเนียบ";
    case "pillar": return `กันคำสาปรัศมี ${22 + 4 * (L - 1)} ช่อง`;
  }
  return BUILD[kind] ? BUILD[kind].desc : "";
}
// ข้อความผลของขั้นถัดไป (การ์ดอาคารและหน้าอัปเกรด)
export const upText = (nat, b) => `ขั้น ${lv(b) + 1}: ${effText(nat, b.kind === "town" ? "town" : b.kind, lv(b) + 1, b)}`;
// อาคารที่ต้องมีคนประจำแต่ไม่มีใครมาทำงานเลยราว 14 ชั่วโมง
export const unstaffed = (s, b) => !!STAFFED[b.type] && !b.broken && !b.worker && !(b.on > s.t - 840);

/* ---------- แปลงอาคารชนิดเดิมในเซฟเก่า (ครั้งเดียว: ชนิดเดิมหายไปจากโลกแล้วจึงไม่แปลงซ้ำ) ---------- */
// ชนิดเดิม → [ชนิดใหม่, ขั้นอย่างต่ำ, ของที่โรงช่างผลิต]
export const MERGED = {
  granary: ["store", 1], bank: ["market", 3], hospital: ["healer", 2], armory: ["dojo", 2], watch: ["tower", 1],
  weaver: ["workshop", 1, "cloth"], winery: ["workshop", 1, "wine"], jeweler: ["workshop", 1, "jewel"], monument: ["plaza", 1], shaft: ["mine", 3],
};
const OLD_NAME = { granary: "ยุ้งฉาง", bank: "ธนาคาร", hospital: "โรงพยาบาล", armory: "คลังอาวุธ", watch: "หอสังเกตการณ์", weaver: "โรงทอผ้า", winery: "โรงบ่มไวน์", jeweler: "ร้านเพชรพลอย", monument: "อนุสาวรีย์", shaft: "เหมืองลึก" };
// คงตำแหน่ง ขั้น ความเสียหาย/สภาพพัง และเจ้าของไว้ เปลี่ยนแค่ชนิด (ขั้นยกขึ้นให้ได้ผลเท่าเดิม) · ของ (ผ้า ไวน์ เครื่องประดับ อัญมณี) ยังมีโรงช่าง/เหมืองผลิตและมีระบบใช้อยู่ จึงไม่ต้องแปลงเป็นทอง
export function remodel(s, news) {
  const said = new Map();
  for (const b of s.buildings) {
    const m = MERGED[b.kind]; if (!m) continue;
    const [k, L, prod] = m, old = b.kind;
    if (b.type === old) b.type = k;
    b.kind = k; if (lv(b) < L) b.lv = L; if (prod) b.prod = prod;
    if (b.type !== "gone") { const a = said.get(b.nation) || []; a.push(`${OLD_NAME[old]} → ${BUILD[k].name}${L > 1 ? ` ขั้น ${L}` : ""}`); said.set(b.nation, a); }
  }
  if (news) for (const [id, a] of said) {
    const nat = s.nations[id]; if (!nat || !nat.player) continue;
    const c = {}; for (const t of a) c[t] = (c[t] || 0) + 1;
    news(s, nat, "quest", `รวมสิ่งก่อสร้างเหลือชนิดที่อัปได้ 3 ขั้นทุกชนิด อาคารเดิมเปลี่ยนชนิดที่เดิมโดยได้ผลอย่างน้อยเท่าเดิม: ${Object.entries(c).map(([t, k]) => k > 1 ? `${t} ×${k}` : t).join(" · ")}`, nat.cx, nat.cy, "ปรับปรุงสิ่งก่อสร้าง", "good");
  }
  return said.size;
}

/* ---------- ผังเขต: ทาสีช่องเป็นเขตบ้าน เขตไร่ เขตโรงงาน แล้วช่างก่อสร้างเติมให้เอง ---------- */
export const ZONES = { house: { name: "เขตบ้าน", col: "255,190,90", icon: "home" }, farm: { name: "เขตไร่", col: "120,214,90", icon: "farm" }, work: { name: "เขตโรงงาน", col: "110,170,255", icon: "smith" } };
export const ZONE_IDS = ["house", "farm", "work"];       // รหัสในเซฟ = ลำดับ + 1
export const ZONE_PER_ORDER = 400, ZONE_MAX = 2400;
const zcode = z => ZONE_IDS.indexOf(z) + 1;
export const zoned = (nat, i) => !!(nat.zone && nat.zone[i]);
export function zoneCounts(nat) { const c = { house: 0, farm: 0, work: 0 }; if (nat.zone) for (const k in nat.zone) c[ZONE_IDS[nat.zone[k] - 1]]++; return c; }
// ชนิดเขตที่สิ่งก่อสร้างนี้ควรอยู่
export const zoneKind = kind => (kind === "house" || kind === "well" ? "house" : kind === "farm" ? "farm" : "work");
// อาคารใหญ่ต้องเว้นช่องรอบตัว (กติกาเดียวกับคำสั่งสร้าง)
function crowded(s, x, y) {
  const n = s.world.n;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = s.bgrid[(y + dy) * n + x + dx]; if (q >= 0 && s.buildings[q].type !== "farm" && !(BUILD[s.buildings[q].kind] || {}).fence) return true; }
  return false;
}
// ช่องในผังเขต เรียงจากใกล้เมืองหลวง (แคชตามวัตถุผังเขต · เป็นฟังก์ชันล้วนของผังและตำแหน่งเมือง จึงไม่ทำให้เครื่องต่างกัน)
const sorted = new WeakMap();
function zoneList(s, nat, code) {
  let c = sorted.get(nat.zone);
  if (!c || c.cx !== nat.cx || c.cy !== nat.cy) { c = { cx: nat.cx, cy: nat.cy, l: {} }; sorted.set(nat.zone, c); }
  if (!c.l[code]) {
    const n = s.world.n, a = [];
    for (const k in nat.zone) if (nat.zone[k] === code) { const i = +k, x = i % n, y = (i / n) | 0; a.push([(x - nat.cx) ** 2 + (y - nat.cy) ** 2, i]); }
    a.sort((p, q) => p[0] - q[0] || p[1] - q[1]); c.l[code] = a;
  }
  return c.l[code];
}
// ผลการค้นภายในนาทีเกมเดียวกัน (ผูกกับวัตถุผังเขต ทาสีใหม่หรือโหลดโลกใหม่ก็เริ่มใหม่) · ทุกเครื่องเริ่มนาทีด้วยสถานะเดียวกันจึงได้ผลเหมือนกัน
const memo = new WeakMap();
// ช่องว่างในผังเขต z ที่สร้าง kind ได้ ใกล้จุด (cx, cy) ที่สุด (ไม่ใส่ = ใกล้เมืองหลวง) · null = ประเทศนี้ไม่มีผังเขตชนิดนี้ (ใช้กติกาเดิม) · −1 = มีผังแต่ไม่มีช่องเหมาะ
export function zoneSpot(s, nat, z, kind, pred, cx, cy) {
  if (!nat.zone) return null;
  const code = zcode(z), list = zoneList(s, nat, code); if (!list.length) return null;
  const n = s.world.n, tile = s.world.tile, roads = civic(s).roads, big = kind !== "farm", key = `${code}:${kind}:${cx},${cy}`;
  const free = (i, x, y) => s.bgrid[i] < 0 && buildable(tile[i]) && !roads[i] && !(big && crowded(s, x, y));
  let M = memo.get(nat.zone); if (!M || M.t !== s.t || M.B !== s.buildings) { M = { t: s.t, B: s.buildings, r: {} }; memo.set(nat.zone, M); }
  const hit = M.r[key]; if (hit !== undefined && (hit < 0 || free(hit, hit % n, (hit / n) | 0))) return hit;
  let best = -1, bd = 1e12;
  for (const [d0, i] of list) {
    const x = i % n, y = (i / n) | 0;
    if (x < 2 || y < 2 || x >= n - 2 || y >= n - 2 || d0 < (big ? 9 : 4) || !free(i, x, y) || (pred && !pred(i, x, y)) || !inTerritory(s, nat, x, y)) continue;
    if (cx === undefined) { best = i; break; }           // เรียงจากใกล้เมืองหลวงไว้แล้ว ช่องแรกที่ใช้ได้คือคำตอบ
    const d = (x - cx) ** 2 + (y - cy) ** 2; if (d < bd) { bd = d; best = i; }
  }
  M.r[key] = best;
  return best;
}
// บ่อน้ำใหม่ในเขตบ้าน: ใกล้บ้านที่อยู่ไกลแหล่งน้ำที่สุด และไม่ชิดบ่อเดิม
export function wellSpot(s, nat) {
  const src = [[nat.cx, nat.cy]], homes = [];
  for (const b of s.buildings) if (b.nation === nat.id && !b.broken) { if (b.type === "well") src.push([b.x, b.y]); else if (b.type === "house") homes.push(b); }
  let far = null, fd = -1;
  for (const h of homes) { let d = 1e9; for (const [x, y] of src) d = Math.min(d, (h.x - x) ** 2 + (h.y - y) ** 2); if (d > fd) { fd = d; far = h; } }
  const wells = src.slice(1);
  return zoneSpot(s, nat, "house", "well", (i, x, y) => !wells.some(([wx, wy]) => (wx - x) ** 2 + (wy - y) ** 2 < 36), far ? far.x : nat.cx, far ? far.y : nat.cy);
}
// ถนนเชื่อมอาคารใหม่กับถนนเดิมหรือหน้าปราสาท (เฉพาะทางบก ไม่เกิน 20 ช่อง จ่ายไม้และหินตามระบบถนน · ของไม่พอก็ข้าม)
export function connectRoad(s, nat, x, y) {
  const C = civic(s), n = s.world.n, tile = s.world.tile;
  let st = null;
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const i = (y + dy) * n + x + dx; if (C.roads[i]) return 0; if (!st && passable(tile[i]) && s.bgrid[i] < 0) st = [x + dx, y + dy]; }
  if (!st) return 0;
  const cand = [];
  for (const k in C.roads) { const i = +k, rx = i % n, ry = (i / n) | 0, d = (rx - st[0]) ** 2 + (ry - st[1]) ** 2; if (d <= 196) cand.push([d, i]); }
  cand.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const tg = cand.slice(0, 6).map(([, i]) => [i % n, (i / n) | 0]); tg.push([nat.cx, nat.cy + 1]);
  for (const [tx, ty] of tg) {
    const P = roadPlan(s, st[0], st[1], tx, ty);
    if (P.err || P.water || !P.land || P.pts.length > 20) continue;
    if (nat.wood < P.wood + 20 || nat.stone < P.stone) return 0;
    nat.wood -= P.wood; nat.stone -= P.stone;
    for (const [px, py] of P.pts) { const i = py * n + px; if (!C.roads[i]) { C.roads[i] = 1; s.dirty.push(i); } }
    return P.land;
  }
  return 0;
}

/* ---------- คำสั่ง: ทาสีผังเขต · โรงช่างเลือกของที่ผลิต ---------- */
export function cityCommand(s, nat, cmd) {
  const fail = error => ({ ok: false, error }), n = s.world.n;
  if (cmd.type === "zone") {                          // { tiles: [ช่อง...], zone: "house" | "farm" | "work" | null (ลบ) }
    const z = cmd.zone === null || cmd.zone === undefined ? 0 : zcode(cmd.zone);
    if (cmd.zone !== null && cmd.zone !== undefined && z < 1) return fail("ไม่รู้จักผังเขตนี้");
    if (!Array.isArray(cmd.tiles) || !cmd.tiles.length) return fail("ยังไม่ได้เลือกช่อง");
    if (cmd.tiles.length > ZONE_PER_ORDER) return fail(`ทาสีได้ครั้งละไม่เกิน ${ZONE_PER_ORDER} ช่อง`);
    const Z = nat.zone || {}; let have = Object.keys(Z).length, k = 0, full = false;
    for (const i of cmd.tiles) {
      if (!Number.isInteger(i) || i < 0 || i >= n * n) continue;
      if (!z) { if (Z[i]) { delete Z[i]; k++; } continue; }
      if (Z[i] === z || !passable(s.world.tile[i]) || !inTerritory(s, nat, i % n, (i / n) | 0)) continue;
      if (!Z[i]) { if (have >= ZONE_MAX) { full = true; break; } have++; }
      Z[i] = z; k++;
    }
    if (!k) return fail(!z ? "ไม่มีผังเขตตรงนั้นให้ลบ" : full ? `ผังเขตเต็มแล้ว (${ZONE_MAX} ช่อง) ลบเขตเก่าก่อน` : "ทาสีได้เฉพาะพื้นดินที่เดินได้ในเขตแดนของเรา");
    if (Object.keys(Z).length) nat.zone = { ...Z }; else delete nat.zone;      // วัตถุใหม่ทุกครั้ง แคชรายการช่องจะได้คำนวณใหม่
    return { ok: true, n: k, full };
  }
  if (cmd.type === "workshop") {                      // { building, prod: "cloth" | "wine" | "jewel" }
    const b = s.buildings[cmd.building];
    if (!b || b.nation !== nat.id || b.kind !== "workshop" || b.type === "gone") return fail("ไม่ใช่โรงช่างของคุณ");
    if (!CRAFTS[cmd.prod]) return fail("ไม่รู้จักของชนิดนี้");
    b.prod = cmd.prod; return { ok: true, prod: cmd.prod };
  }
  return null;
}
