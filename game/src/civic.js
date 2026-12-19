// บ้านเมืองขั้นสูง: ถนน สะพาน เส้นทางการค้า (ทางบกและทางเรือ) · ห่วงโซ่การผลิตและของฟุ่มเฟือย · กฎหมาย · ซากโบราณและของวิเศษ
import { terr } from "./terr.js";
import { hyp } from "./dmath.js";
import { CFG, MAKES } from "./config.js";
import { T, hash, passable } from "./world.js";
import { relOf, relate } from "./society.js";
import { regionAt } from "./region.js";
import { onPath, PATHS_CFG } from "./paths.js";
import { hasMerchant } from "./naval.js";

const DAY = CFG.DAY;
export function civic(s) {
  const R = s.realm;
  if (!R.civic) {
    const n = s.world.n, ruins = [];
    for (let i = 0; i < 6; i++) { let x = 0, y = 0; for (let k = 0; k < 80; k++) { x = 20 + Math.floor(hash(i, k, s.world.seed + 311) * (n - 40)); y = 20 + Math.floor(hash(k, i, s.world.seed + 312) * (n - 40)); if (passable(s.world.tile[y * n + x]) && !ruins.some(r => hyp(r.x - x, r.y - y) < 60)) break; } ruins.push({ x, y, name: RUIN_NAMES[i], ready: 0 }); }
    R.civic = { roads: {}, bridges: [], routes: [], ruins, trips: [], taken: [] };
  }
  return R.civic;
}
const RUIN_NAMES = ["วิหารจมทราย", "ป้อมกษัตริย์องค์แรก", "หอดูดาวร้าง", "สุสานมังกรเฒ่า", "นครใต้เถาวัลย์", "แท่นบูชาไร้นาม"];
const count = (s, nat, type) => s.buildings.reduce((a, b) => a + (b.nation === nat.id && b.type === type), 0);
// โรงช่างที่ผลิตของชนิดนี้ (ยังไม่เลือก = ผ้า)
const makers = (s, nat, make) => s.buildings.filter(b => b.nation === nat.id && b.type === "workshop" && !b.broken && (b.make || "cloth") === make).map(b => 1 + 0.5 * ((b.lv || 1) - 1));
const awake = s => s.nations.filter(q => !q.dormant && q.pop > 0);

/* ---------- ถนนและสะพาน ---------- */
export const ROAD_MAX = 40, BRIDGE_SPAN = 8;
export const onRoad = (s, i) => !!(s.realm.civic && s.realm.civic.roads[i]);
function line(x0, y0, x1, y1) { const out = []; let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx - dy; for (;;) { out.push([x0, y0]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } else if (e2 < dx) { e += dx; y0 += sy; } } return out; }
export function roadPlan(s, x0, y0, x1, y1) {
  const n = s.world.n, C = civic(s), pts = line(x0, y0, x1, y1); let land = 0, water = 0, run = 0, err = "";
  if (pts.length > ROAD_MAX) err = `ถนนช่วงหนึ่งยาวได้ ${ROAD_MAX} ช่อง`;
  for (const [x, y] of pts) {
    if (!(x > 0 && y > 0 && x < n - 1 && y < n - 1)) { err = "อยู่นอกแผนที่"; break; }
    const i = y * n + x, t = s.world.tile[i]; if (C.roads[i]) { run = 0; continue; }
    if (s.bgrid[i] >= 0) { err = "ถนนตัดผ่านสิ่งก่อสร้างไม่ได้ เลือกแนวอื่น"; break; }
    if (t <= T.WATER) { water++; if (++run > BRIDGE_SPAN) err = `สะพานข้ามน้ำได้ช่วงละ ${BRIDGE_SPAN} ช่อง`; } else if (!passable(t)) { err = "ถนนผ่านภูเขาสูงไม่ได้"; break; } else { land++; run = 0; }
  }
  return { pts, land, water, wood: Math.ceil(land / 2) + water * 4, stone: Math.ceil(land / 2) + water * 2, err };
}
/* ---------- ของฟุ่มเฟือย กฎหมาย ของวิเศษ ---------- */
export const LUX = { cloth: { name: "ผ้าทอ", price: 12 }, wine: { name: "ไวน์", price: 15 }, jewel: { name: "เครื่องประดับ", price: 80 } };
// ตัดชนชั้น 3 ชั้นแล้ว: ผลต่อชนชั้นของกฎหมายเหลือเป็นความสุขของเมือง · กฎเคอร์ฟิว (กันสายลับ) และเสรีภาพทางศาสนา (มีผลแค่ชนชั้น) ถูกตัด
export const LAWS = {
  serfdom:    { name: "ผูกชาวนากับที่ดิน", desc: "อาหารเพิ่มวันละ 1 ต่อ 4 คน · ความสุข −5", joy: -5 },
  guilds:     { name: "สิทธิสมาคมช่าง", desc: "โรงช่างผลิตผ้า ไวน์ เครื่องประดับเพิ่ม 50%" },
  conscript:  { name: "เกณฑ์ทหาร", desc: "ทหารตีแรง +10% · ความสุข −3", joy: -3 },
  privilege:  { name: "อภิสิทธิ์ขุนนาง", desc: "บารมี +1 ทุก 3 วัน ขวัญทหาร +1 ต่อวัน · ภาษีหาย 10%" },
  granary:    { name: "ยุ้งฉางหลวง", desc: "อาหารเพิ่มวันละ 8 และความสุข +3 · เสียทองวันละ 6", joy: 3 },
};
export const LAW_MAX = 3, LAW_WAIT = 2 * DAY;
export const law = (nat, k) => !!(nat.laws && nat.laws[k]);
export const RELICS = {
  crown:   { name: "มงกุฎราชันย์โบราณ", desc: "ทองวันละ 12" },
  tome:    { name: "คัมภีร์ผู้สร้าง", desc: "ไม้และหินวันละ 8" },
  blade:   { name: "ดาบผู้พิชิต", desc: "ทหารตีแรง +10%" },
  chalice: { name: "จอกอมฤต", desc: "ความสุข +2 ต่อวัน" },
  sigil:   { name: "ตราเวทบรรพกาล", desc: "แต้มวิจัยวันละ 8" },
  aegis:   { name: "โล่ปฐมกษัตริย์", desc: "อาคารรับความเสียหายน้อยลง 20%" },
  compass: { name: "เข็มทิศดารา", desc: "รายได้เส้นทางการค้า +50%" },
  heart:   { name: "หัวใจพงไพร", desc: "อาหารวันละ 12" },
};
export const hasRelic = (nat, k) => !!(nat.relics && nat.relics.includes(k));
const tech = (nat, k) => !!(nat.tech && nat.tech[k]);           // วิทยาการ (เวทเมืองเดิมย้ายมาเป็นวิทยาการแล้ว)
export const civicDmg = nat => (law(nat, "conscript") ? 1.1 : 1) * (hasRelic(nat, "blade") ? 1.1 : 1);
export const civicGuard = (s, nat) => (tech(nat, "warding") ? 0.8 : 1) * (hasRelic(nat, "aegis") ? 0.8 : 1);
export const civicWalk = (s, p) => { const i = Math.floor(p.y) * s.world.n + Math.floor(p.x); return (onRoad(s, i) ? 1.5 : onPath(s, i) ? PATHS_CFG.speed : 1) * (tech(s.nations[p.nation], "swift") ? 1.1 : 1); };
// เส้นทางการค้า: ตลาดเปิดได้ 1–3 เส้น ท่าเรือเพิ่มอีก 1 เส้น · สองเมืองที่มีท่าเรือค้าทางเรือได้ ไม่ต้องมีตลาดหรือถนน และได้รายได้เต็มเหมือนมีถนนเชื่อม
// ตลาดขั้นละ 1 เส้น (มีได้แห่งเดียว รวมได้ไม่เกิน 3) · ท่าเรือ +1
export const routeMax = (s, nat) => 1 + Math.min(3, s.buildings.reduce((a, b) => a + (b.nation === nat.id && b.type === "market" ? b.lv || 1 : 0), 0)) + (count(s, nat, "port") ? 1 : 0);
export const seaRoute = (s, a, b) => count(s, a, "port") > 0 && count(s, b, "port") > 0;
const roadShare = (s, a, b) => { const C = civic(s), n = s.world.n; let k = 0; for (let i = 1; i < 16; i++) { const x = Math.round(a.cx + (b.cx - a.cx) * i / 16), y = Math.round(a.cy + (b.cy - a.cy) * i / 16); let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (C.roads[(y + dy) * n + x + dx]) { near = true; break; } if (near) k++; } return k / 15; };
// ทางเรือ: ได้เต็ม (2 เท่า) เมื่อมีเรือสินค้าวิ่งจริงอย่างน้อย 1 ลำ ไม่มีเรือได้ 1.5 เท่า (naval.js)
export const SEA_NOSHIP = 0.5;
export const routeIncome = (s, a, b) => Math.round((8 + hyp(a.cx - b.cx, a.cy - b.cy) * 38.4 / s.world.n) * (1 + (seaRoute(s, a, b) ? (hasMerchant(s, a.id) ? 1 : SEA_NOSHIP) : roadShare(s, a, b))) * (hasRelic(a, "compass") ? 1.5 : 1));
function giveRelic(s, api, nat, why) {
  const C = civic(s), left = Object.keys(RELICS).filter(k => !C.taken.includes(k)); if (!left.length) return null;
  const k = left[Math.floor(api.rand(s) * left.length)]; C.taken.push(k); (nat.relics || (nat.relics = [])).push(k);
  for (const o of s.nations) if (o.player) api.news(s, o, "boss", `${nat.name}ได้ของวิเศษ "${RELICS[k].name}" ${why} (${RELICS[k].desc})`, nat.cx, nat.cy, "พบของวิเศษโบราณ", o === nat ? "good" : "");
  return k;
}
function loot(s, api, nat, ruin, power) {                 // ผลการสำรวจซาก: ของวิเศษ ตำราโบราณ (แต้มวิจัย) หรือทรัพย์สิน
  ruin.ready = s.t + 6 * DAY; const r = api.rand(s);
  if (r < power * 0.5) { const k = giveRelic(s, api, nat, `จาก${ruin.name}`); if (k) return { relic: k, text: `พบของวิเศษ "${RELICS[k].name}"` }; }
  if (r < power * 0.8) { nat.rp = (nat.rp || 0) + RUIN_RP; return { rp: RUIN_RP, text: `พบตำราโบราณ ได้แต้มวิจัย ${RUIN_RP}` }; }
  const g = 60 + Math.round(api.rand(s) * 80); nat.gold += g; nat.ess = (nat.ess || 0) + 1; return { gold: g, text: `พบทอง ${g} และแก่นดันเจี้ยน 1` };
}

const RUIN_RP = 40;
/* ---------- ทุกชั่วโมง: สะพานคงอยู่ · คณะสำรวจกลับมา ---------- */
export function stepCivic(s, api) {
  const C = civic(s);
  for (const i of C.bridges) if (s.world.tile[i] <= T.WATER) { s.world.tile[i] = T.BEACH; s.dirty.push(i); }
  for (let i = C.trips.length - 1; i >= 0; i--) {
    const t = C.trips[i]; if (s.t < t.back) continue; C.trips.splice(i, 1);
    const nat = s.nations[t.nation], ruin = C.ruins[t.ruin], win = api.rand(s) < t.power;
    if (win) { const L = loot(s, api, nat, ruin, t.power); api.news(s, nat, "boss", `คณะสำรวจกลับจาก${ruin.name}: ${L.text}`, ruin.x, ruin.y, "คณะสำรวจกลับมา", "good"); }
    else { const f = s.people.find(p => p.alive && p.nation === nat.id && p.cls && !p.controlled && !p.champ); if (f) api.kill(s, f, `หายสาบสูญใน${ruin.name}`); nat.gold += 20; api.news(s, nat, "boss", `คณะสำรวจแตกพ่ายที่${ruin.name}${f ? ` เสีย ${f.name}` : ""} ได้ทองติดมือมา 20`, ruin.x, ruin.y, "คณะสำรวจล้มเหลว", "bad"); }
  }
}
/* ---------- ทุกวัน: การผลิตของฟุ่มเฟือย · การบริโภค · กฎหมาย · วิหาร · สมุนไพรหลวง · เส้นทางการค้า · ของวิเศษ ---------- */
export function dailyCivic(s, api) {
  const C = civic(s);
  for (const nat of awake(s)) {
    const g = law(nat, "guilds") ? 1.5 : 1, R = regionAt(s.world, nat.cx, nat.cy), S = R && R.surface;
    for (const k in LUX) if (nat[k] === undefined) nat[k] = 0;
    // ห่วงโซ่การผลิต: คอกสัตว์ → โรงทอ → ผ้า · อาหาร → โรงบ่ม → ไวน์ · อัญมณี + ทอง → ร้านเพชรพลอย → เครื่องประดับ
    // โรงช่าง (รวมโรงทอ โรงบ่ม ร้านเพชรพลอยเดิม) ผลิตตามที่เลือกไว้ใน b.make
    // ผ้า: คอกสัตว์ 1 แห่งเลี้ยงโรงช่างได้ 2 โรง · ขั้นละ +50%
    const wv = makers(s, nat, "cloth").slice(0, count(s, nat, "ranch") * 2).reduce((a, m) => a + m, 0); nat.cloth += Math.round(wv * 2 * g * (S === "game" || S === "horses" ? 1.5 : 1));
    for (const m of makers(s, nat, "wine")) if (nat.food >= 6 + nat.pop * 2) { nat.food -= 6; nat.wine += Math.round(2 * m * g * (S === "fertile" ? 2 : 1)); }
    makers(s, nat, "jewel").forEach((m, i) => { if ((nat.gems || 0) >= 1 && nat.gold >= 10) { nat.gems--; nat.gold -= 10; nat.jewel += Math.round((g > 1 && i % 2 ? 2 : 1) * m); } });
    // การบริโภค: ของแต่ละชนิดที่พอใช้ = ราษฎรพอใจ
    const need = Math.max(1, Math.ceil(nat.pop / 20)); let lux = 0;
    for (const k of ["cloth", "wine"]) if (nat[k] >= need) { nat[k] -= need; lux++; }
    if (nat.jewel >= 1 && nat.pop >= 20 && Math.floor(s.t / DAY) % 3 === 0) nat.jewel--; if (nat.jewel >= 1) lux++;
    nat.lux = lux;
    // กฎหมาย (ตัดชนชั้น 3 ชั้นแล้ว ผลต่อชนชั้นเดิมเหลือเป็นความสุขของเมือง)
    const L = k => law(nat, k);
    let joy = 0; for (const k in LAWS) if (L(k) && LAWS[k].joy) joy += LAWS[k].joy;
    nat.happy = Math.max(0, Math.min(100, nat.happy + lux + joy + (hasRelic(nat, "chalice") ? 2 : 0)));
    if (L("serfdom")) nat.food += Math.round(nat.pop / 4);
    if (L("privilege")) { if (nat.ledger) nat.gold = Math.max(0, nat.gold - Math.round((nat.ledger.tax || 0) * 0.1)); if (Math.floor(s.t / DAY) % 3 === 0) nat.renown = (nat.renown || 0) + 1; nat.morale = Math.min(100, (nat.morale === undefined ? 60 : nat.morale) + 1); }
    if (L("granary")) { if (nat.gold >= 6) { nat.gold -= 6; nat.food += 8; } else delete nat.laws.granary; }
    // วิหาร: ราษฎรมีความสุขขึ้น (เดิมให้มานาเมือง)
    // (ความสุขจากวิหารคิดในสูตรความสุขที่ society.js แล้ว)      // วิหาร: ขั้นละ +1 (นับแห่งที่ขั้นสูงสุด)
    // สมุนไพรหลวง (เดิมคือเวทเยียวยามหาชน): คนป่วยหายเร็ว โรคระบาดสั้นลง
    if (tech(nat, "herbal")) {
      if (nat.plague > s.t) nat.plague = Math.max(s.t, nat.plague - DAY / 2);
      for (const p of s.people) if (p.alive && p.nation === nat.id && p.sick > s.t + DAY) p.sick = s.t + DAY;
    }
    // ของวิเศษ
    if (hasRelic(nat, "crown")) nat.gold += 12; if (hasRelic(nat, "tome")) { nat.wood += 8; nat.stone += 8; } if (hasRelic(nat, "heart")) nat.food += 12; if (hasRelic(nat, "sigil")) nat.rp = (nat.rp || 0) + 8;
  }
  // เส้นทางการค้า: ทั้งสองฝ่ายได้ทอง ขายของฟุ่มเฟือยส่วนเกินได้วันละ 3 ชิ้นต่อเส้น · ขาดเมื่อเป็นศัตรู
  for (let i = C.routes.length - 1; i >= 0; i--) {
    const r = C.routes[i], a = s.nations[r.a], b = s.nations[r.b];
    if (a.dormant || b.dormant || relOf(s, a.id, b.id) < -20) { C.routes.splice(i, 1); api.news(s, a, "merchant", `เส้นทางการค้ากับ${b.name}ถูกตัดขาด`, a.cx, a.cy, "เส้นทางการค้าปิด", "bad"); continue; }
    const g = routeIncome(s, a, b); a.gold += g; b.gold += Math.round(g / 2); if (a.today) a.today.tax += g; if (b.today) b.today.tax += Math.round(g / 2);
    let sold = 0; for (const k of ["jewel", "wine", "cloth"]) while (sold < 3 && a[k] > Math.max(1, Math.ceil(a.pop / 20)) * 2) { a[k]--; a.gold += Math.round(LUX[k].price * 1.5); sold++; }
    r.last = g; relate(s, a.id, b.id, 0.5, "การค้าทางเรือ");
  }
}

export function civicCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error }), C = civic(s), n = s.world.n;
  switch (cmd.type) {
    case "make": {                                   // โรงช่าง: เลือกของที่ผลิต
      const b = s.buildings[cmd.building | 0];
      if (!b || b.nation !== nat.id || b.type !== "workshop") return fail("ไม่ใช่โรงช่างของคุณ");
      if (typeof cmd.make !== "string" || !Object.hasOwn(MAKES, cmd.make)) return fail("ไม่รู้จักของชนิดนี้");
      b.make = cmd.make; return { ok: true, make: cmd.make, name: MAKES[cmd.make] };
    }
    case "road": {
      const v = [cmd.x, cmd.y, cmd.x2, cmd.y2]; if (!v.every(Number.isInteger)) return fail("เลือกจุดเริ่มและจุดปลาย");
      const P = roadPlan(s, ...v); if (P.err) return fail(P.err); if (!P.land && !P.water) return fail("ตรงนั้นมีถนนอยู่แล้ว");
      if (!P.pts.some(([x, y]) => hyp(x - nat.cx, y - nat.cy) <= terr(nat) + 60 || C.roads[y * n + x])) return fail("ถนนต้องเริ่มใกล้เมืองของเราหรือต่อจากถนนเดิม");
      if (nat.wood < P.wood || nat.stone < P.stone) return fail(`ต้องใช้ไม้ ${P.wood} หิน ${P.stone}`);
      nat.wood -= P.wood; nat.stone -= P.stone;
      for (const [x, y] of P.pts) { const i = y * n + x; C.roads[i] = 1; if (s.world.tile[i] <= T.WATER) { C.bridges.push(i); s.world.tile[i] = T.BEACH; } s.dirty.push(i); }
      return { ok: true, land: P.land, water: P.water };
    }
    case "route": {
      const tgt = s.nations[cmd.target]; if (!tgt || tgt === nat || tgt.dormant) return fail("เลือกประเทศปลายทาง");
      if (!count(s, nat, "market") && !seaRoute(s, nat, tgt)) return fail(count(s, nat, "port") ? "ไม่มีตลาด เปิดได้เฉพาะทางเรือ: ปลายทางต้องมีท่าเรือด้วย" : "ต้องมีตลาด หรือท่าเรือ (ค้าทางเรือ) ก่อน"); if (C.routes.some(r => r.a === nat.id && r.b === tgt.id)) return fail("มีเส้นทางนี้อยู่แล้ว");
      if (C.routes.filter(r => r.a === nat.id).length >= routeMax(s, nat)) return fail(`เปิดได้ ${routeMax(s, nat)} เส้นทาง (เพิ่มตามจำนวนตลาด และท่าเรือเพิ่ม 1)`);
      if (relOf(s, nat.id, tgt.id) < -20) return fail("ความสัมพันธ์แย่เกินกว่าจะค้าขาย");
      if (nat.gold < 40) return fail("ต้องใช้ทอง 40"); nat.gold -= 40; C.routes.push({ a: nat.id, b: tgt.id, last: 0 }); relate(s, nat.id, tgt.id, 5, "เปิดเส้นทางค้า");
      return { ok: true, income: routeIncome(s, nat, tgt), sea: seaRoute(s, nat, tgt) };
    }
    case "routeEnd": { const i = C.routes.findIndex(r => r.a === nat.id && r.b === cmd.target); if (i < 0) return fail("ไม่มีเส้นทางนี้"); C.routes.splice(i, 1); return { ok: true }; }
    case "sellLux": { const X = LUX[cmd.good]; if (!X) return fail("ไม่รู้จักสินค้านี้"); const k = Math.min(Math.floor(nat[cmd.good] || 0), Math.max(1, Math.floor(cmd.n || 1))); if (k < 1) return fail("ไม่มีของ"); nat[cmd.good] -= k; nat.gold += k * X.price; return { ok: true, n: k, gold: k * X.price }; }
    case "law": {
      if (!LAWS[cmd.law]) return fail("ไม่รู้จักกฎหมายนี้"); if ((nat.lawAt || 0) > s.t) return fail(`เพิ่งเปลี่ยนกฎหมาย รออีก ${Math.ceil((nat.lawAt - s.t) / 60)} ชั่วโมง`);
      const L = nat.laws || (nat.laws = {});
      if (L[cmd.law]) delete L[cmd.law]; else { if (Object.keys(L).length >= LAW_MAX) return fail(`ใช้ได้พร้อมกัน ${LAW_MAX} ฉบับ`); L[cmd.law] = 1; }
      nat.lawAt = s.t + LAW_WAIT; return { ok: true, on: !!L[cmd.law] };
    }
    case "expedition": {
      const ruin = C.ruins[cmd.ruin]; if (!ruin) return fail("ไม่พบซากโบราณนี้"); if (ruin.ready > s.t) return fail(`ซากนี้เพิ่งถูกสำรวจ รออีก ${Math.ceil((ruin.ready - s.t) / DAY)} วัน`);
      if (C.trips.some(t => t.nation === nat.id)) return fail("คณะสำรวจชุดก่อนยังไม่กลับ");
      const f = s.people.filter(p => p.alive && p.nation === nat.id && p.cls && !p.controlled && !p.atk).sort((a, b) => (b.lvl || 1) - (a.lvl || 1)).slice(0, 3); if (f.length < 3) return fail("ต้องมีนักสู้ว่าง 3 คน");
      if (nat.gold < 40 || nat.food < 20) return fail("ต้องใช้ทอง 40 และอาหาร 20"); nat.gold -= 40; nat.food -= 20;
      const d = hyp(ruin.x - nat.cx, ruin.y - nat.cy), hours = Math.max(6, Math.round(d / 12) * 2), power = Math.min(0.9, 0.45 + f.reduce((a, p) => a + (p.lvl || 1), 0) / 3 * 0.03);
      C.trips.push({ nation: nat.id, ruin: cmd.ruin, back: s.t + hours * 60, power }); return { ok: true, hours, chance: Math.round(power * 100), names: f.map(p => p.name) };
    }
    case "ruinLoot": {                               // ผู้กล้าบุกซากด้วยตัวเองและล้มผู้เฝ้าแล้ว
      const ruin = C.ruins[cmd.ruin]; if (!ruin) return fail("ไม่พบซากโบราณนี้"); if (ruin.ready > s.t) return fail("ซากนี้ถูกเก็บกวาดไปแล้ว");
      return { ok: true, ...loot(s, api, nat, ruin, 1.2) };
    }
  }
  return null;
}
