// บ้านเมืองขั้นสูง: ถนน สะพาน เส้นทางการค้า · ห่วงโซ่การผลิตและของฟุ่มเฟือย · ชนชั้นและกฎหมาย · มานาและเวทประจำชาติ · ซากโบราณและของวิเศษ
import { CFG, CLASSES } from "./config.js";
import { T, hash, passable } from "./world.js";
import { relOf, relate, allied } from "./society.js";
import { regionAt, deepMines } from "./region.js";

const DAY = CFG.DAY, hyp = Math.hypot;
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
/* ---------- ของฟุ่มเฟือย กฎหมาย เวท ของวิเศษ ---------- */
export const LUX = { cloth: { name: "ผ้าทอ", price: 12 }, wine: { name: "ไวน์", price: 15 }, jewel: { name: "เครื่องประดับ", price: 80 } };
export const LAWS = {
  serfdom:    { name: "ผูกชาวนากับที่ดิน", desc: "อาหารเพิ่มวันละ 1 ต่อ 4 คน · ชาวบ้าน −15" },
  guilds:     { name: "สิทธิสมาคมช่าง", desc: "โรงช่างผลิตเพิ่ม 50% · พ่อค้า +15 ขุนนาง −10" },
  conscript:  { name: "เกณฑ์ทหาร", desc: "ทหารตีแรง +10% · ชาวบ้าน −10" },
  privilege:  { name: "อภิสิทธิ์ขุนนาง", desc: "ขุนนาง +20 · ภาษีหาย 10%" },
  faith:      { name: "เสรีภาพทางศาสนา", desc: "ชาวบ้าน +5 ขุนนาง −5" },
  curfew:     { name: "เคอร์ฟิว", desc: "สายลับศัตรูสำเร็จยากขึ้น 15% · ชาวบ้าน −8 พ่อค้า −8" },
  granary:    { name: "ยุ้งฉางหลวง", desc: "อาหารเพิ่มวันละ 8 และชาวบ้าน +10 · เสียทองวันละ 6" },
};
export const LAW_MAX = 3, LAW_WAIT = 2 * DAY;
export const law = (nat, k) => !!(nat.laws && nat.laws[k]);
export const CLASSES3 = { peasant: "ชาวบ้าน", burgher: "พ่อค้าและช่าง", noble: "ขุนนาง" };
export const SPELLS = {
  rain:   { name: "ฝนทิพย์", mana: 30, desc: "ดับภัยแล้ง และได้อาหาร 2 ต่อประชากร" },
  heal:   { name: "เยียวยามหาชน", mana: 35, desc: "รักษาคนเจ็บและคนป่วยทั้งเมือง โรคระบาดสั้นลง 2 วัน" },
  ward:   { name: "เกราะเวทคุ้มเมือง", mana: 40, desc: "1 วัน: อาคารของเรารับความเสียหายครึ่งเดียว ความมั่นคงเมืองหลวง +25" },
  haste:  { name: "ลมส่งฝีเท้า", mana: 25, desc: "12 ชั่วโมง: คนของเราเดินเร็วขึ้น 30%" },
  scry:   { name: "ตาทิพย์", mana: 20, target: true, desc: "เห็นคลังและกำลังของประเทศเป้าหมายโดยไม่เสี่ยงถูกจับ" },
  meteor: { name: "อุกกาบาต", mana: 60, target: true, desc: "อาคาร 3 แห่งของเป้าหมายเสียหายหนัก ความสัมพันธ์ −20" },
  purge:  { name: "ชำระแผ่นดิน", mana: 80, desc: "แผ่นดินต้องสาปถอยกลับ 10 ช่อง" },
};
export const START_SPELLS = ["rain", "heal"], LEARN_ESS = 2;
export const manaCap = (s, nat) => 60 + 100 * Math.min(2, count(s, nat, "academy")) + (hasRelic(nat, "sigil") ? 40 : 0);
export const knowsSpell = (nat, k) => START_SPELLS.includes(k) || !!(nat.spells && nat.spells[k]);
export const RELICS = {
  crown:   { name: "มงกุฎราชันย์โบราณ", desc: "ทองวันละ 12" },
  tome:    { name: "คัมภีร์ผู้สร้าง", desc: "ไม้และหินวันละ 8" },
  blade:   { name: "ดาบผู้พิชิต", desc: "ทหารตีแรง +10%" },
  chalice: { name: "จอกอมฤต", desc: "ความสุข +2 ต่อวัน" },
  sigil:   { name: "ตราเวทบรรพกาล", desc: "มานา +8 ต่อวัน และเก็บได้เพิ่ม 40" },
  aegis:   { name: "โล่ปฐมกษัตริย์", desc: "อาคารรับความเสียหายน้อยลง 20%" },
  compass: { name: "เข็มทิศดารา", desc: "รายได้เส้นทางการค้า +50%" },
  heart:   { name: "หัวใจพงไพร", desc: "อาหารวันละ 12" },
};
export const hasRelic = (nat, k) => !!(nat.relics && nat.relics.includes(k));
export const civicDmg = nat => (law(nat, "conscript") ? 1.1 : 1) * (hasRelic(nat, "blade") ? 1.1 : 1);
export const civicGuard = (s, nat) => ((nat.ward || 0) > s.t ? 0.5 : 1) * (hasRelic(nat, "aegis") ? 0.8 : 1);
export const civicWalk = (s, p) => (onRoad(s, Math.floor(p.y) * s.world.n + Math.floor(p.x)) ? 1.5 : 1) * ((s.nations[p.nation].hasteT || 0) > s.t ? 1.3 : 1);
export const routeMax = (s, nat) => 1 + Math.min(3, count(s, nat, "market"));
const roadShare = (s, a, b) => { const C = civic(s), n = s.world.n; let k = 0; for (let i = 1; i < 16; i++) { const x = Math.round(a.cx + (b.cx - a.cx) * i / 16), y = Math.round(a.cy + (b.cy - a.cy) * i / 16); let near = false; for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (C.roads[(y + dy) * n + x + dx]) { near = true; break; } if (near) k++; } return k / 15; };
export const routeIncome = (s, a, b) => Math.round((8 + hyp(a.cx - b.cx, a.cy - b.cy) * 38.4 / s.world.n) * (1 + roadShare(s, a, b)) * (hasRelic(a, "compass") ? 1.5 : 1));
function giveRelic(s, api, nat, why) {
  const C = civic(s), left = Object.keys(RELICS).filter(k => !C.taken.includes(k)); if (!left.length) return null;
  const k = left[Math.floor(api.rand(s) * left.length)]; C.taken.push(k); (nat.relics || (nat.relics = [])).push(k);
  for (const o of s.nations) if (o.player) api.news(s, o, "boss", `${nat.name}ได้ของวิเศษ "${RELICS[k].name}" ${why} (${RELICS[k].desc})`, nat.cx, nat.cy, "พบของวิเศษโบราณ", o === nat ? "good" : "");
  return k;
}
function loot(s, api, nat, ruin, power) {                 // ผลการสำรวจซาก: ของวิเศษ ตำราเวท หรือทรัพย์สิน
  ruin.ready = s.t + 6 * DAY; const r = api.rand(s);
  if (r < power * 0.5) { const k = giveRelic(s, api, nat, `จาก${ruin.name}`); if (k) return { relic: k, text: `พบของวิเศษ "${RELICS[k].name}"` }; }
  const un = Object.keys(SPELLS).filter(k => !knowsSpell(nat, k));
  if (r < power * 0.8 && un.length) { const k = un[Math.floor(api.rand(s) * un.length)]; (nat.spells || (nat.spells = {}))[k] = 1; return { spell: k, text: `พบตำราเวท "${SPELLS[k].name}"` }; }
  const g = 60 + Math.round(api.rand(s) * 80); nat.gold += g; nat.ess = (nat.ess || 0) + 1; return { gold: g, text: `พบทอง ${g} และแก่นดันเจี้ยน 1` };
}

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
/* ---------- ทุกวัน: การผลิตของฟุ่มเฟือย · การบริโภค · ชนชั้น · กฎหมาย · มานา · เส้นทางการค้า · ของวิเศษ ---------- */
export function dailyCivic(s, api) {
  const C = civic(s);
  for (const nat of awake(s)) {
    const g = law(nat, "guilds") ? 1.5 : 1, R = regionAt(s.world, nat.cx, nat.cy), S = R && R.surface;
    for (const k in LUX) if (nat[k] === undefined) nat[k] = 0;
    // ห่วงโซ่การผลิตของโรงช่าง (เลือกทีละอย่าง ขั้นละ +50%): คอกสัตว์ → ผ้า · อาหาร → ไวน์ · อัญมณี + ทอง → เครื่องประดับ
    const ws = s.buildings.filter(b => b.nation === nat.id && b.type === "workshop" && !b.broken), wm = (k, f) => ws.reduce((a, b) => a + ((b.prod || "cloth") === k ? f(b) : 0), 0), day = Math.floor(s.t / DAY);
    const wv = Math.min(wm("cloth", b => 1 + 0.5 * ((b.lv || 1) - 1)), count(s, nat, "ranch") * 2); nat.cloth += Math.round(wv * 2 * g * (S === "game" || S === "horses" ? 1.5 : 1));
    for (const b of ws) if (b.prod === "wine") { const u = 1 + 0.5 * ((b.lv || 1) - 1); if (nat.food >= 6 * u + nat.pop * 2) { nat.food -= 6 * u; nat.wine += Math.round(2 * u * g * (S === "fertile" ? 2 : 1)); } }
    let ji = wm("jewel", b => Math.floor(1 + 0.5 * ((b.lv || 1) - 1) + (day + b.id) % 2 * 0.5));      // ขั้น 2 ทำ 1 หรือ 2 ชิ้นสลับวัน (เฉลี่ย 1.5)
    for (; ji > 0; ji--) if ((nat.gems || 0) >= 1 && nat.gold >= 10) { nat.gems--; nat.gold -= 10; nat.jewel += g > 1 && ji % 2 ? 2 : 1; }
    // การบริโภค: ของแต่ละชนิดที่พอใช้ = ราษฎรพอใจ
    const need = Math.max(1, Math.ceil(nat.pop / 20)); let lux = 0;
    for (const k of ["cloth", "wine"]) if (nat[k] >= need) { nat[k] -= need; lux++; }
    if (nat.jewel >= 1 && nat.pop >= 20 && Math.floor(s.t / DAY) % 3 === 0) nat.jewel--; if (nat.jewel >= 1) lux++;
    nat.lux = lux;
    // ชนชั้น: ความพอใจ 0–100 ของชาวบ้าน พ่อค้าและช่าง ขุนนาง
    const c = nat.cls3 || (nat.cls3 = { peasant: 50, burgher: 50, noble: 50 }), L = k => (law(nat, k) ? 1 : 0);
    const want = {
      peasant: 50 + (nat.happy - 50) * 0.5 - 15 * L("serfdom") - 10 * L("conscript") + 5 * L("faith") - 8 * L("curfew") + 10 * L("granary") + (nat.foodDays < 2 ? -15 : 0),
      burgher: 45 + 8 * lux + 15 * L("guilds") - 8 * L("curfew") + 4 * Math.min(3, C.routes.filter(r => r.a === nat.id || r.b === nat.id).length) + (count(s, nat, "market") ? 5 : -5),
      noble: 45 + 20 * L("privilege") - 10 * L("guilds") - 5 * L("faith") + (nat.jewel >= 1 ? 10 : 0) + (nat.wine >= need ? 5 : 0) + Math.min(10, (nat.glory || 0) / 20),
    };
    for (const k in c) { const w = Math.max(0, Math.min(100, want[k])); c[k] += Math.sign(w - c[k]) * Math.min(6, Math.abs(w - c[k])); }
    nat.happy = Math.max(0, Math.min(100, nat.happy + lux + (c.peasant >= 70 ? 1 : c.peasant < 30 ? -3 : 0) + (hasRelic(nat, "chalice") ? 2 : 0)));
    if (c.peasant >= 70) nat.food += Math.round(nat.pop * 0.3);
    if (c.burgher >= 70) { const x = Math.round(nat.pop * 0.3); nat.gold += x; if (nat.today) nat.today.tax += x; } else if (c.burgher < 30) nat.gold = Math.max(0, nat.gold - Math.round(nat.pop * 0.2));
    if (c.noble >= 70) { if (Math.floor(s.t / DAY) % 3 === 0) nat.renown = (nat.renown || 0) + 1; nat.morale = Math.min(100, (nat.morale === undefined ? 60 : nat.morale) + 1); }
    else if (c.noble < 30) { nat.hold = Math.max(0, (nat.hold === undefined ? 100 : nat.hold) - 3); if (Math.floor(s.t / DAY) % 4 === 0) api.news(s, nat, "nobles", "ขุนนางไม่พอใจอย่างหนัก ความมั่นคงของเมืองหลวงสั่นคลอน", nat.cx, nat.cy, "ขุนนางกระด้างกระเดื่อง", "bad"); }
    // กฎหมาย
    if (L("serfdom")) nat.food += Math.round(nat.pop / 4);
    if (L("privilege") && nat.ledger) nat.gold = Math.max(0, nat.gold - Math.round((nat.ledger.tax || 0) * 0.1));
    if (L("granary")) { if (nat.gold >= 6) { nat.gold -= 6; nat.food += 8; } else delete nat.laws.granary; }
    // มานา
    const shafts = deepMines(s, nat).reduce((k, b) => k + ((regionAt(s.world, b.x, b.y) || {}).under === "crystal" ? ((b.lv || 1) >= 3 ? 1 : 0.5) : 0), 0);      // เหมืองแร่ขุดผลึกเวท (ขั้น 1–2 ครึ่งเดียว)
    nat.mana = Math.min(manaCap(s, nat), (nat.mana || 0) + 5 + 10 * Math.min(2, count(s, nat, "academy")) + Math.round(2 * s.buildings.filter(b => b.nation === nat.id && b.type === "temple").map(b => 1 + 0.5 * ((b.lv || 1) - 1)).sort((a, b) => b - a).slice(0, 3).reduce((a, b) => a + b, 0)) + 4 * shafts + (hasRelic(nat, "sigil") ? 8 : 0));
    // ของวิเศษ
    if (hasRelic(nat, "crown")) nat.gold += 12; if (hasRelic(nat, "tome")) { nat.wood += 8; nat.stone += 8; } if (hasRelic(nat, "heart")) nat.food += 12;
  }
  // เส้นทางการค้า: ทั้งสองฝ่ายได้ทอง ขายของฟุ่มเฟือยส่วนเกินได้วันละ 3 ชิ้นต่อเส้น · ขาดเมื่อเป็นศัตรูหรือถูกคว่ำบาตร
  for (let i = C.routes.length - 1; i >= 0; i--) {
    const r = C.routes[i], a = s.nations[r.a], b = s.nations[r.b];
    if (a.dormant || b.dormant || relOf(s, a.id, b.id) < -20 || api.sanctioned(s, a.id) || api.sanctioned(s, b.id)) { C.routes.splice(i, 1); api.news(s, a, "merchant", `เส้นทางการค้ากับ${b.name}ถูกตัดขาด`, a.cx, a.cy, "เส้นทางการค้าปิด", "bad"); continue; }
    const g = routeIncome(s, a, b); a.gold += g; b.gold += Math.round(g / 2); if (a.today) a.today.tax += g; if (b.today) b.today.tax += Math.round(g / 2);
    let sold = 0; for (const k of ["jewel", "wine", "cloth"]) while (sold < 3 && a[k] > Math.max(1, Math.ceil(a.pop / 20)) * 2) { a[k]--; a.gold += Math.round(LUX[k].price * 1.5); sold++; }
    r.last = g; relate(s, a.id, b.id, 0.5);
  }
}

export function civicCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error }), C = civic(s), n = s.world.n;
  switch (cmd.type) {
    case "road": {
      const v = [cmd.x, cmd.y, cmd.x2, cmd.y2]; if (!v.every(Number.isInteger)) return fail("เลือกจุดเริ่มและจุดปลาย");
      const P = roadPlan(s, ...v); if (P.err) return fail(P.err); if (!P.land && !P.water) return fail("ตรงนั้นมีถนนอยู่แล้ว");
      if (!P.pts.some(([x, y]) => hyp(x - nat.cx, y - nat.cy) <= CFG.TERRITORY + 60 || C.roads[y * n + x])) return fail("ถนนต้องเริ่มใกล้เมืองของเราหรือต่อจากถนนเดิม");
      if (nat.wood < P.wood || nat.stone < P.stone) return fail(`ต้องใช้ไม้ ${P.wood} หิน ${P.stone}`);
      nat.wood -= P.wood; nat.stone -= P.stone;
      for (const [x, y] of P.pts) { const i = y * n + x; C.roads[i] = 1; if (s.world.tile[i] <= T.WATER) { C.bridges.push(i); s.world.tile[i] = T.BEACH; } s.dirty.push(i); }
      return { ok: true, land: P.land, water: P.water };
    }
    case "route": {
      const tgt = s.nations[cmd.target]; if (!tgt || tgt === nat || tgt.dormant) return fail("เลือกประเทศปลายทาง");
      if (!count(s, nat, "market")) return fail("ต้องมีตลาดก่อน"); if (C.routes.some(r => r.a === nat.id && r.b === tgt.id)) return fail("มีเส้นทางนี้อยู่แล้ว");
      if (C.routes.filter(r => r.a === nat.id).length >= routeMax(s, nat)) return fail(`เปิดได้ ${routeMax(s, nat)} เส้นทาง (เพิ่มตามจำนวนตลาด)`);
      if (relOf(s, nat.id, tgt.id) < -20) return fail("ความสัมพันธ์แย่เกินกว่าจะค้าขาย"); if (api.sanctioned(s, nat.id) || api.sanctioned(s, tgt.id)) return fail("ติดมาตรการคว่ำบาตร");
      if (nat.gold < 40) return fail("ต้องใช้ทอง 40"); nat.gold -= 40; C.routes.push({ a: nat.id, b: tgt.id, last: 0 }); relate(s, nat.id, tgt.id, 5);
      return { ok: true, income: routeIncome(s, nat, tgt) };
    }
    case "routeEnd": { const i = C.routes.findIndex(r => r.a === nat.id && r.b === cmd.target); if (i < 0) return fail("ไม่มีเส้นทางนี้"); C.routes.splice(i, 1); return { ok: true }; }
    case "sellLux": { const X = LUX[cmd.good]; if (!X) return fail("ไม่รู้จักสินค้านี้"); const k = Math.min(Math.floor(nat[cmd.good] || 0), Math.max(1, Math.floor(cmd.n || 1))); if (k < 1) return fail("ไม่มีของ"); nat[cmd.good] -= k; nat.gold += k * X.price; return { ok: true, n: k, gold: k * X.price }; }
    case "law": {
      if (!LAWS[cmd.law]) return fail("ไม่รู้จักกฎหมายนี้"); if ((nat.lawAt || 0) > s.t) return fail(`เพิ่งเปลี่ยนกฎหมาย รออีก ${Math.ceil((nat.lawAt - s.t) / 60)} ชั่วโมง`);
      const L = nat.laws || (nat.laws = {});
      if (L[cmd.law]) delete L[cmd.law]; else { if (Object.keys(L).length >= LAW_MAX) return fail(`ใช้ได้พร้อมกัน ${LAW_MAX} ฉบับ`); L[cmd.law] = 1; }
      nat.lawAt = s.t + LAW_WAIT; return { ok: true, on: !!L[cmd.law] };
    }
    case "learnSpell": { if (!SPELLS[cmd.spell] || knowsSpell(nat, cmd.spell)) return fail("เรียนไม่ได้"); if (!count(s, nat, "academy")) return fail("ต้องมีหอเวทก่อน"); if ((nat.ess || 0) < LEARN_ESS) return fail(`ต้องใช้แก่นดันเจี้ยน ${LEARN_ESS}`); nat.ess -= LEARN_ESS; (nat.spells || (nat.spells = {}))[cmd.spell] = 1; return { ok: true }; }
    case "cast": {
      const P = SPELLS[cmd.spell]; if (!P || !knowsSpell(nat, cmd.spell)) return fail("ยังไม่รู้เวทนี้"); if ((nat.mana || 0) < P.mana) return fail(`ต้องใช้มานา ${P.mana}`);
      const tgt = P.target ? s.nations[cmd.target] : null; if (P.target && (!tgt || tgt === nat || tgt.dormant)) return fail("เลือกประเทศเป้าหมาย");
      let text = "";
      if (cmd.spell === "meteor" && allied(s, nat.id, tgt.id)) return fail("มีสนธิสัญญากันอยู่");
      if (cmd.spell === "purge" && !(s.realm.peril && s.realm.peril.curse > 0)) return fail("ยังไม่มีแผ่นดินต้องสาป");
      nat.mana -= P.mana;
      if (cmd.spell === "rain") { nat.drought = 0; const f = nat.pop * 2; nat.food += f; text = `ฝนตกทั่วแคว้น ได้อาหาร ${f}`; }
      else if (cmd.spell === "heal") { let k = 0; for (const p of s.people) if (p.alive && p.nation === nat.id) { if (p.life !== undefined) { p.life = undefined; k++; } if (p.sick > s.t) { p.sick = 0; k++; } } if (nat.plague > s.t) nat.plague = Math.max(s.t, nat.plague - 2 * DAY); text = `รักษาได้ ${k} ราย`; }
      else if (cmd.spell === "ward") { nat.ward = s.t + DAY; nat.hold = Math.min(100, (nat.hold === undefined ? 100 : nat.hold) + 25); text = "เกราะเวทคุ้มเมือง 1 วัน"; }
      else if (cmd.spell === "haste") { nat.hasteT = s.t + 12 * 60; text = "คนของเราเดินเร็วขึ้น 12 ชั่วโมง"; }
      else if (cmd.spell === "scry") text = `${tgt.name}: ทอง ${Math.floor(tgt.gold)} อาหาร ${Math.round(tgt.food)} หน่วยพิเศษ ${tgt.troops} นักสู้ ${s.people.filter(p => p.alive && p.nation === tgt.id && p.cls).length} มานา ${Math.floor(tgt.mana || 0)} ของวิเศษ ${(tgt.relics || []).length}`;
      else if (cmd.spell === "meteor") { const mine = s.buildings.filter(b => b.nation === tgt.id && b.type !== "gone" && b.type !== "site" && b.type !== "capital"); let k = 0; const gd = civicGuard(s, tgt); for (let i = 0; i < 3 && mine.length; i++) { const b = mine.splice(Math.floor(api.rand(s) * mine.length), 1)[0], mx = api.maxHp(tgt, b); b.hp = Math.max(1, Math.round((b.hp === undefined ? mx : b.hp) - mx * 0.6 * gd)); s.events.push({ type: "fire", x: b.x, y: b.y }); k++; } relate(s, nat.id, tgt.id, -20); api.news(s, tgt, "fire", `อุกกาบาตเวทของ${nat.name}ถล่มอาคาร ${k} แห่ง`, tgt.cx, tgt.cy, "ถูกโจมตีด้วยเวท", "bad"); text = `อุกกาบาตถล่มอาคาร ${k} แห่งของ${tgt.name}`; }
      else { s.realm.peril.curse = Math.max(0, s.realm.peril.curse - 10); text = "แผ่นดินต้องสาปถอยกลับ 10 ช่อง"; for (const o of s.nations) if (o.player && o !== nat) api.news(s, o, "boss", `${nat.name}ร่ายเวทชำระแผ่นดิน คำสาปถอยกลับ 10 ช่อง`, nat.cx, nat.cy, "ชำระแผ่นดิน", "good"); }
      return { ok: true, text };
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
