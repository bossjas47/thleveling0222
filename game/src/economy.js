// ระบบเศรษฐกิจ: ของ 3 ชั้น คลังทอง ภาษี ค่าเลี้ยงดู ตลาดกลางที่ราคาขึ้นลง การค้าระหว่างประเทศด้วยคาราวาน
// ไม่แตะหน้าจอ และให้ผลซ้ำเดิมได้ (เป็นส่วนหนึ่งของตัวจำลอง)
import { steward } from "./brain.js";
import { CFG, PATHS, BUILD, WEAPONS } from "./config.js";
import { T } from "./world.js";
import { LOOT_IRON, LOOT_ESS, salvageAll } from "./blade.js";
import { relate } from "./society.js";
import { lvMul, lv, knows, taxMul, rulerRank, rankNeed } from "./realm.js";

const DAY = CFG.DAY;
export const SPEC = ["ผงกระดูก", "ผลึกเงา", "หนังสัตว์", "สมุนไพรพิษ", "ผลึกน้ำแข็ง", "ถ่านเพลิง", "เกล็ดมังกร"];
// ของทุกชนิด: ราคาฐาน (ทอง) และสต็อกเป้าหมายของตลาดกลาง
export const GOODS = {
  food:  { name: "อาหาร", base: 1, target: 600 },
  wood:  { name: "ไม้", base: 2, target: 400 },
  stone: { name: "หิน", base: 3, target: 300 },
  iron:  { name: "เหล็ก", base: 6, target: 150 },
  tools: { name: "เครื่องมือ", base: 20, target: 60 },
  med:   { name: "ยา", base: 15, target: 40 },
  arms:  { name: "อาวุธ", base: 30, target: 30 },
  bread: { name: "ขนมปัง", base: 3, target: 200 },
};
SPEC.forEach((name, i) => { GOODS["s" + i] = { name, base: 12, target: 20, spec: i }; });
export const GOOD_IDS = Object.keys(GOODS);
export const TAXES = { low: { name: "ต่ำ", rate: 0.5, birth: 1.2, work: 1 }, normal: { name: "ปกติ", rate: 1, birth: 1, work: 1 }, high: { name: "สูง", rate: 2, birth: 0.7, work: 0.85 } };
export const SMITH = { auto: "ตามความจำเป็น", tools: "เครื่องมือ", arms: "อาวุธ" };
export const SHOP = { potion: { name: "ยาฟื้นพลัง", gold: 15, use: "med", flat: 1 }, mana: { name: "ยารีมานา", gold: 18, use: "med", flat: 1 }, weapon: { name: "อาวุธ", gold: 40, use: "arms" }, armor: { name: "เกราะ", gold: 40, use: "arms" } };
const FEE = 0.1, MAX_TRADE = 0.2, LOOT_CAP = 0.15;

export const have = (nat, g) => nat[g] || 0;
const count = (s, nat, type) => { let k = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === type) k++; return k; };
export const hasMarket = (s, nat) => s.buildings.some(b => b.nation === nat.id && b.type === "market");
export const capacity = (s, nat) => { let c = 300 + (knows(nat, "logistics") ? 100 : 0); for (const b of s.buildings) if (b.nation === nat.id) { if (b.type === "store") c += 200 + 100 * (lv(b) - 1); } return c; };
const season = s => Math.floor(s.t / (DAY * CFG.DAYS_PER_SEASON)) % 4;

export function initEconomy(s) {
  s.market = {}; s.offers = []; s.caravans = []; s.nextDeal = 1;
  for (const g of GOOD_IDS) s.market[g] = GOODS[g].target;
  for (const nat of s.nations) {
    for (const g of GOOD_IDS) if (nat[g] === undefined) nat[g] = 0;
    Object.assign(nat, { gold: 150, tax: "normal", smith: "auto", auto: {}, ledger: { tax: 0, upkeep: 0, trade: 0, loot: 0 }, today: { tax: 0, upkeep: 0, trade: 0, loot: 0 }, lootBase: null, lost: {} });
  }
}

/* ---------- ตลาดกลาง ---------- */
const target = (s, g) => GOODS[g].target * (g === "food" ? [1, 1, 1.5, 0.5][season(s)] : 1);
export function price(s, g) {
  const k = Math.sqrt(target(s, g) / Math.max(1, s.market[g]));
  return GOODS[g].base * Math.max(0.4, Math.min(2.5, k));
}
const feeOf = nat => PATHS[nat.id].fee || FEE;
// ซื้อ (qty > 0) หรือขาย (qty < 0) กับตลาดกลาง คืนข้อความผิดพลาดหรือจำนวนทองที่เปลี่ยน
function trade(s, nat, g, qty) {
  if (!GOODS[g] || !Number.isFinite(qty) || qty === 0) return "คำสั่งซื้อขายไม่ถูกต้อง";
  qty = Math.trunc(qty);
  const lim = Math.max(1, Math.floor(s.market[g] * MAX_TRADE));
  // ราคาที่ได้จริง = ค่าเฉลี่ยของราคาก่อนและหลังรายการนี้ ซื้อมากยิ่งแพง ขายมากยิ่งถูก
  const avg = d => { const p0 = price(s, g); s.market[g] += d; const p1 = price(s, g); s.market[g] -= d; return (p0 + p1) / 2; };
  if (qty > 0) {
    const q = Math.min(qty, lim, Math.floor(s.market[g]) - 1), cost = q < 1 ? 0 : Math.ceil(q * avg(-q));
    if (q < 1) return "ตลาดไม่มีของชนิดนี้เหลือ";
    if (nat.gold < cost) return `ทองไม่พอ ต้องใช้ ${cost}`;
    nat.gold -= cost; nat[g] += q; s.market[g] -= q; nat.today.trade -= cost;
    return { qty: q, gold: -cost };
  }
  const q = Math.min(-qty, Math.floor(nat[g]), lim * 2);
  if (q < 1) return "ไม่มีของให้ขาย";
  const gain = Math.floor(q * avg(q) * (1 - feeOf(nat)));
  nat[g] -= q; nat.gold += gain; s.market[g] += q; nat.today.trade += gain;
  return { qty: q, gold: gain };
}

/* ---------- การปล้น: เสียได้ไม่เกิน 15% ต่อวันของแต่ละชนิด กำแพงลดอีกครึ่ง ---------- */
export function loot(s, nat, g, want) {
  if (!nat.lootBase) nat.lootBase = {};
  if (nat.lootBase[g] === undefined) nat.lootBase[g] = nat[g];
  const wall = count(s, nat, "wall") > 0 ? 0.5 : 1;
  const room = nat.lootBase[g] * LOOT_CAP * wall - (nat.lost[g] || 0);
  const amt = Math.max(0, Math.min(want * wall, room, nat[g]));
  nat[g] -= amt; nat.lost[g] = (nat.lost[g] || 0) + amt;
  return amt;
}

/* ---------- คาราวาน ---------- */
function caravan(s, from, to, g, qty) {
  s.caravans.push({ id: s.nextDeal++, from: from.id, to: to.id, g, qty, x: from.cx + 0.5, y: from.cy + 1.5, raided: false });
}
function stepCaravans(s, api) {
  for (let i = s.caravans.length - 1; i >= 0; i--) {
    const c = s.caravans[i], to = s.nations[c.to], dx = to.cx + 0.5 - c.x, dy = to.cy + 1.5 - c.y, d = Math.sqrt(dx * dx + dy * dy);
    if (d < 1.5) {
      to[c.g] += c.qty; s.caravans.splice(i, 1);
      api.news(s, to, "trade", `คาราวานจาก${c.town ? "เมืองรอง" : s.nations[c.from].name}มาถึง ได้${GOODS[c.g] ? GOODS[c.g].name : "ทอง"} ${Math.floor(c.qty)}`, to.cx, to.cy, "คาราวานมาถึง", "good");
      continue;
    }
    const sp = Math.min(d, knows(s.nations[c.from], "logistics") ? 13 : 9); c.x += dx / d * sp; c.y += dy / d * sp;     // เรียกชั่วโมงละครั้ง
    if (!c.raided) {                                                // กองทัพที่กำลังตีต้นทางหรือปลายทางยึดของไปครึ่งหนึ่ง
      const b = s.beasts.find(q => q.from !== undefined && q.from !== c.from && q.from !== c.to && (q.target === c.from || q.target === c.to) && !q.gone && q.hp > 0);
      if (b) {
        const take = Math.floor(c.qty / 2), rob = s.nations[b.from];
        if (take > 0) { c.qty -= take; c.raided = true; rob[c.g] += take;
          api.news(s, rob, "trade", `กองทัพของเรายึด${GOODS[c.g] ? GOODS[c.g].name : "ทอง"} ${take} จากคาราวานของ${s.nations[c.from].name}`, c.x, c.y, "ปล้นคาราวานสำเร็จ", "good");
          api.news(s, s.nations[c.from], "trade", `คาราวานที่ส่งไป${s.nations[c.to].name}ถูกกองทัพของ${rob.name}ปล้นไปครึ่งหนึ่ง`, c.x, c.y, "คาราวานถูกปล้น", "bad"); }
      }
    }
  }
}

/* ---------- ทุกชั่วโมงในเกม ---------- */
export function stepEconomy(s, api) {
  const sea = season(s);
  for (const g of GOOD_IDS) s.market[g] += (target(s, g) - s.market[g]) * 0.02;
  for (const nat of s.nations) {
    const P = PATHS[nat.id], cap = capacity(s, nat), staff = 2;      // อาคารผลิตเฉพาะชั่วโมงที่มีคนประจำ (ผลิตเร็วเป็นสองเท่าของแบบเดิมที่ผลิตทั้งวัน)
    const count = (s, nat, type) => { let k = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === type && b.on > s.t - 60) k += lvMul(b); return k; };   // ระดับสูงผลิตมากขึ้น
    const put = (g, n) => { nat[g] = Math.max(nat[g], Math.min(cap, nat[g] + n)); };
    put("stone", count(s, nat, "quarry") * staff * QUARRY_K);
    put("iron", count(s, nat, "mine") * 0.75 * staff);
    if (s.t % 360 === 0) put("s" + nat.id, s.buildings.reduce((k, b) => k + (b.nation === nat.id && b.type === "camp"), 0));
    // โรงตีเหล็ก: เครื่องมือ = เหล็ก 2 + ไม้ 1 · อาวุธ = เหล็ก 3 + ของประจำสายอื่น 1
    let work = count(s, nat, "smith") * 0.5 * staff * (P.smith || 1);
    nat.forge = (nat.forge || 0) + work;
    while (nat.forge >= 1) {
      const other = GOOD_IDS.find(g => GOODS[g].spec !== undefined && GOODS[g].spec !== nat.id && nat[g] >= 1);
      const need = Math.ceil(nat.adults / 3) + 4, wantArms = nat.smith === "arms" || (nat.smith === "auto" && nat.tools >= need);
      if (wantArms && other && nat.iron >= 3 && nat.arms < cap) { nat.iron -= 3; nat[other] -= 1; nat.arms += 1; nat.forge -= 2; }
      else if (nat.smith !== "arms" && (nat.smith === "tools" || nat.tools < need) && nat.iron >= 2 && nat.wood >= (P.fuel || 1) && nat.tools < cap) { nat.iron -= 2; nat.wood -= P.fuel || 1; nat.tools += 2; nat.forge -= 1; }
      else { nat.forge = Math.min(nat.forge, 1); break; }
    }
    // กระท่อมหมอ: ยา = อาหาร 3 + สมุนไพรพิษ 1
    nat.brew = (nat.brew || 0) + count(s, nat, "healer") * staff / 3;
    while (nat.brew >= 1) { if (nat.s3 >= 1 && nat.food >= 3 && nat.med < cap) { nat.s3 -= 1; nat.food -= 3; nat.med += 1; nat.brew -= 1; } else { nat.brew = Math.min(nat.brew, 1); break; } }
    // โรงอบ: ขนมปัง 2 = อาหาร 3 + ไม้ 1
    nat.bake = (nat.bake || 0) + count(s, nat, "bakery") * staff / 2;
    while (nat.bake >= 1) { if (nat.food >= 3 + nat.pop && nat.wood >= 1 && nat.bread < cap) { nat.food -= 3; nat.wood -= 1; nat.bread += 2; nat.bake -= 1; } else { nat.bake = Math.min(nat.bake, 1); break; } }
    if (nat.plague > s.t && nat.med >= 1 && s.t % 180 === 0) { nat.med -= 1; nat.plague -= 360; }      // ยาช่วยให้โรคระบาดจบเร็วขึ้น
    // คำสั่งค้างไว้: ขายส่วนที่เกิน หรือซื้อให้ถึงจำนวนที่ตั้ง
    if (hasMarket(s, nat)) for (const g in nat.auto) {
      const a = nat.auto[g];
      if (a.sell !== undefined && nat[g] > a.sell + 1) trade(s, nat, g, -(nat[g] - a.sell));
      else if (a.buy !== undefined && nat[g] < a.buy && price(s, g) <= GOODS[g].base * 1.5) trade(s, nat, g, Math.min(10, a.buy - nat[g]));
    }
    if (steward(nat)) aiEconomy(s, nat, cap, sea);
  }
  stepCaravans(s, api);
}
// ประเทศที่ไม่มีผู้เล่น: ขายของเหลือ ซื้อเครื่องมือเมื่อมีเงิน
function aiEconomy(s, nat, cap) {
  if (!hasMarket(s, nat) || s.t % 240 !== 0) return;           // ค้าขายวันละ 6 รอบ
  if (PATHS[nat.id].eat > 0 ? nat.foodDays > 12 && nat.food > 150 : nat.food > 20) trade(s, nat, "food", -Math.min(20, nat.food * 0.1));
  if (nat.wood > 160) trade(s, nat, "wood", -10);
  if (nat.stone > 80) trade(s, nat, "stone", -10);
  if (nat["s" + nat.id] > 3) trade(s, nat, "s" + nat.id, -1);
  if (nat.iron > 60) trade(s, nat, "iron", -10);
  if (nat.tools > nat.adults / 3 + 10) trade(s, nat, "tools", -2);
  if (nat.tools < 3 && nat.gold > 80) trade(s, nat, "tools", 1);
  if (nat.gold > 300 && nat.arms < nat.troops) trade(s, nat, "arms", 1);
  if (nat.gold > 600) trade(s, nat, nat.tools < nat.adults / 3 ? "tools" : PATHS[nat.id].eat > 0 && nat.foodDays < 20 ? "food" : nat.stone < 150 ? "stone" : "iron", 10);   // รวยแล้วซื้อของตุน
  if (nat.gold > 200 + feastCost(nat) && !(nat.festival > s.t)) feast(s, nat);
}

// งานฉลอง: จ่ายทองให้ทั้งเมืองฉลอง 1 วัน เด็กเกิดเร็วขึ้น (ทางใช้ทองของประเทศที่รวยแล้ว)
export const feastCost = nat => 40 + nat.pop * 3;
function feast(s, nat) { const c = feastCost(nat); if (nat.gold < c || s.t < (nat.feastAt || 0)) return false; nat.feastAt = s.t + 4 * DAY;   // ฉลองได้ทุก 4 วัน
  nat.gold -= c; nat.today.upkeep -= c; nat.festival = s.t + DAY; nat.feasts = (nat.feasts || 0) + 1; return true; }   // feasts = จำนวนครั้งที่ฉลอง (เป้าหมายระดับเมือง)
// ค่าบริหารเมือง: โตเร็วกว่าภาษีเมื่อเมืองใหญ่ขึ้น เมืองใหญ่จึงต้องค้าขายหรือขึ้นภาษี
export const adminCost = nat => nat.adults * nat.adults / 100;

/* ---------- ทุกวันในเกม ---------- */
export function dailyEconomy(s, api) {
  for (const nat of s.nations) {
    const P = PATHS[nat.id], T_ = nat.today;
    const mk = s.buildings.reduce((k, b) => k + (b.nation === nat.id && b.type === "market" && !b.broken ? lv(b) : 0), 0), tax = nat.adults * TAXES[nat.tax].rate * taxMul(nat) * (1 + 0.15 * rulerRank(nat) + 0.1 * mk);      // 6B: ภาษีต่อหัวขึ้นตามระดับเมืองและขั้นตลาด nat.gold += tax; T_.tax = tax;
    const up = adminCost(nat) + (P.id === "beast" ? 0 : nat.troops * 2 * P.unit.power) + 3 * (count(s, nat, "smith") + count(s, nat, "market") + count(s, nat, "camp"));
    T_.upkeep = -up;
    if (nat.gold >= up) nat.gold -= up;
    else {
      nat.gold = 0;
      if (nat.troops > 0) { nat.troops--; api.news(s, nat, "trade", `คลังไม่พอจ่ายค่าเลี้ยงดู ${P.unit.name} 1 หน่วยทิ้งกองทัพไป`, nat.cx, nat.cy, "ทองไม่พอเลี้ยงกองทัพ", "bad"); }
    }
    // คลังไม่รั่วแล้ว (เดิมรั่ววันละ 3% ของส่วนที่เกิน 2,000)      // คลังใหญ่เกินไปรั่วไหลวันละ 3% ของส่วนที่เกิน 2,000
    if (nat.tools > 0) nat.tools = Math.max(0, nat.tools - Math.ceil(nat.adults / 16));           // เครื่องมือสึกหรอ
    const cap = capacity(s, nat);
    if (!P.keep && nat.food > cap) nat.food -= (nat.food - cap) * 0.1;                              // อาหารเกินความจุเน่า
    nat.arms = Math.min(nat.arms, cap);
    nat.ledger = { ...T_ }; nat.today = { tax: 0, upkeep: 0, trade: 0, loot: 0 };
    nat.lootBase = null; nat.lost = {};
  }
  s.offers = s.offers.filter(o => { if (s.t - o.t < 3 * DAY) return true; s.nations[o.from][o.give.g] += o.give.qty; return false; });   // ข้อเสนอค้างเกิน 3 วัน คืนของ
}

// ตัวคูณจากเศรษฐกิจที่ตัวจำลองหลักเรียกใช้
export const econWork = nat => TAXES[nat.tax].work * (nat.tools > 0 ? 1.25 : 1);
export const econBirth = nat => TAXES[nat.tax].birth;
export const armsBonus = nat => 1 + 0.3 * Math.min(1, nat.arms / Math.max(1, nat.troops));

/* ---------- คำสั่งของผู้เล่น ---------- */
const okGood = (g, allowGold) => !!GOODS[g] || (allowGold && g === "gold");
export const QUARRY_K = 2.5;   // เหมืองหินได้หิน 5 ก้อนต่อชั่วโมงที่มีคนประจำ (เดิม 2)
export const BANK_K = 1;       // ทองกระเป๋าผู้กล้า 1 = ทองคลังเมือง 1 ทั้งฝากและถอน (เดิม 50:1)
const qtyOf = v => (Number.isFinite(v) ? Math.floor(v) : 0);
export function econCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error });
  switch (cmd.type) {
    case "tax": if (!TAXES[cmd.tax]) return fail("ไม่รู้จักอัตราภาษีนี้"); nat.tax = cmd.tax; return { ok: true };
    case "smith": if (!SMITH[cmd.mode]) return fail("ไม่รู้จักคำสั่งผลิตนี้"); nat.smith = cmd.mode; return { ok: true };
    case "trade": {
      if (!hasMarket(s, nat)) return fail("ต้องสร้างตลาดก่อน");
      const r = trade(s, nat, cmd.good, cmd.qty);
      return typeof r === "string" ? fail(r) : { ok: true, ...r };
    }
    case "auto": {                                    // คำสั่งค้างไว้: sell = ขายส่วนที่เกินจำนวนนี้, buy = ซื้อให้ถึงจำนวนนี้, ไม่ใส่ = ยกเลิก
      if (!GOODS[cmd.good]) return fail("ไม่รู้จักของชนิดนี้");
      if (cmd.sell === undefined && cmd.buy === undefined) delete nat.auto[cmd.good];
      else nat.auto[cmd.good] = cmd.sell !== undefined ? { sell: Math.max(0, qtyOf(cmd.sell)) } : { buy: Math.max(0, Math.min(500, qtyOf(cmd.buy))) };
      return { ok: true };
    }
    case "feast": if (s.t < (nat.feastAt || 0)) return fail(`ฉลองได้อีกครั้งใน ${Math.ceil((nat.feastAt - s.t) / 60)} ชั่วโมงในเกม`); return feast(s, nat) ? { ok: true } : fail(`ทองไม่พอ ต้องใช้ ${feastCost(nat)}`);
    case "withdraw": { const a = qtyOf(cmd.amt); if (a < 1) return fail("จำนวนทองไม่ถูกต้อง"); if (nat.gold < a) return fail("ทองในคลังไม่พอ"); nat.gold -= a; return { ok: true, amt: a }; }
    case "deposit": { const a = qtyOf(cmd.amt); if (a < 1 || a > 1e9) return fail("ฝากไม่ได้ จำนวนไม่ถูกต้อง"); nat.gold += a; return { ok: true, amt: a }; }
    case "loot": {                                    // วัตถุดิบที่ผู้กล้าเก็บจากมอน เข้าคลังประเทศ (เซิร์ฟเวอร์จำกัดต่อวัน)
      const i = Math.max(0, Math.min(LOOT_IRON, Math.floor(Number(cmd.iron) || 0))), e = Math.max(0, Math.min(LOOT_ESS, Math.floor(Number(cmd.ess) || 0)));
      if (i + e < 1) return fail("ไม่มีวัตถุดิบ"); nat.iron += i; nat.ess = (nat.ess || 0) + e; return { ok: true, iron: i, ess: e };
    }
    case "salvage": {                                 // ย่อยของในกระเป๋าเป็นเหล็กและแก่นดันเจี้ยน เข้าคลังประเทศ
      const L = (Array.isArray(cmd.items) ? cmd.items.slice(0, 40) : []).map(x => ({ q: x && x.q, up: x && x.up })); if (!L.length) return fail("ไม่มีของให้ย่อย");
      const o = salvageAll(L); if (cmd.cap) { o.iron = Math.max(0, Math.min(o.iron, cmd.cap.iron | 0)); o.ess = Math.max(0, Math.min(o.ess, cmd.cap.ess | 0)); }
      nat.iron += o.iron; nat.ess = (nat.ess || 0) + o.ess; return { ok: true, n: L.length, iron: o.iron, ess: o.ess };
    }
    case "craft": {                                   // ตีอาวุธ 1 ใน 50 ชิ้นที่โรงตีเหล็ก ของเข้ากระเป๋าผู้ปกครอง
      const w = WEAPONS[cmd.item | 0]; if (!w || !Number.isInteger(cmd.item)) return fail("ไม่มีอาวุธชิ้นนี้");
      if (!s.buildings.some(b => b.nation === nat.id && b.type === "smith")) return fail("ต้องมีโรงตีเหล็กก่อน");
      if (rulerRank(nat) < w.rank) return fail(rankNeed(w.rank));
      for (const k in w.cost) if (nat[k] < w.cost[k]) return fail(`${k === "ess" ? "แก่นดันเจี้ยน" : GOODS[k] ? GOODS[k].name : "ทอง"}ไม่พอ ต้องใช้ ${w.cost[k]}`);
      for (const k in w.cost) nat[k] -= w.cost[k];
      nat.today.upkeep -= w.cost.gold;
      return { ok: true, id: w.id };
    }
    case "shop": {                                    // ร้านผู้กล้า: จ่ายจากคลังประเทศ lvl = ระดับของที่มีอยู่ตอนนี้
      const it = SHOP[cmd.item]; if (!it) return fail("ไม่มีของชิ้นนี้ขาย");
      if (!hasMarket(s, nat)) return fail("ต้องสร้างตลาดก่อน");
      const lvl = Math.max(0, Math.min(20, qtyOf(cmd.lvl))), cost = it.flat ? it.gold : it.gold * (lvl + 1);
      if (nat[it.use] < 1) return fail(`ต้องมี${GOODS[it.use].name}ในคลังอย่างน้อย 1`);
      if (nat.gold < cost) return fail(`ทองในคลังไม่พอ ต้องใช้ ${cost}`);
      nat.gold -= cost; nat[it.use] -= 1;
      return { ok: true, item: cmd.item, cost };
    }
    case "offer": {                                   // เสนอแลกเปลี่ยน: ของที่ให้ถูกพักไว้ทันที
      const to = cmd.to === -1 ? null : s.nations[cmd.to], gq = qtyOf(cmd.giveQty), wq = qtyOf(cmd.wantQty);
      if (cmd.to !== -1 && (!to || to.id === nat.id)) return fail("เลือกประเทศไม่ถูกต้อง");
      if (!okGood(cmd.give, true) || !okGood(cmd.want, true) || cmd.give === cmd.want || gq < 1 || wq < 1) return fail("ข้อเสนอไม่ถูกต้อง");
      if (nat[cmd.give] < gq) return fail("ของที่จะให้มีไม่พอ");
      if (s.offers.filter(o => o.from === nat.id).length >= 5) return fail("ตั้งข้อเสนอได้พร้อมกันไม่เกิน 5 รายการ");
      nat[cmd.give] -= gq;
      const o = { id: s.nextDeal++, from: nat.id, to: cmd.to, give: { g: cmd.give, qty: gq }, want: { g: cmd.want, qty: wq }, t: s.t };
      s.offers.push(o);
      if (to) api.news(s, to, "trade", `${nat.name}เสนอ${nameOf(o.give)} แลกกับ${nameOf(o.want)} ดูได้ที่แท็บเมือง › คลัง`, nat.cx, nat.cy, "มีข้อเสนอแลกเปลี่ยน", "good");
      return { ok: true };
    }
    case "accept": {
      const k = s.offers.findIndex(o => o.id === cmd.id), o = s.offers[k];
      if (!o || o.from === nat.id || (o.to !== -1 && o.to !== nat.id)) return fail("ไม่พบข้อเสนอนี้");
      if (nat[o.want.g] < o.want.qty) return fail("ของที่ต้องจ่ายมีไม่พอ");
      nat[o.want.g] -= o.want.qty; s.offers.splice(k, 1); relate(s, nat.id, o.from, 3, "แลกเปลี่ยนสินค้า");
      const from = s.nations[o.from];
      caravan(s, from, nat, o.give.g, o.give.qty); caravan(s, nat, from, o.want.g, o.want.qty);
      api.news(s, from, "trade", `${nat.name}รับข้อเสนอแล้ว คาราวานกำลังเดินทาง`, nat.cx, nat.cy, "ตกลงแลกเปลี่ยน", "good");
      return { ok: true };
    }
    case "cancel": {
      const k = s.offers.findIndex(o => o.id === cmd.id && o.from === nat.id); if (k < 0) return fail("ไม่พบข้อเสนอนี้");
      const o = s.offers.splice(k, 1)[0]; nat[o.give.g] += o.give.qty; return { ok: true };
    }
    case "gift": {                                    // ส่งบรรณาการ
      const to = s.nations[cmd.target], q = qtyOf(cmd.qty);
      if (!to || to.id === nat.id || !okGood(cmd.good, true) || q < 1) return fail("คำสั่งส่งของไม่ถูกต้อง");
      if (nat[cmd.good] < q) return fail("ของมีไม่พอ");
      nat[cmd.good] -= q; caravan(s, nat, to, cmd.good, q); relate(s, nat.id, to.id, Math.min(30, q * (cmd.good === "gold" ? 1 : GOODS[cmd.good].base) / 8), "ส่งบรรณาการ");
      api.news(s, to, "trade", `${nat.name}ส่ง${nameOf({ g: cmd.good, qty: q })}มาให้ คาราวานกำลังเดินทาง`, nat.cx, nat.cy, "มีบรรณาการกำลังมา", "good");
      return { ok: true };
    }
  }
  return null;
}
export const nameOf = x => `${x.g === "gold" ? "ทอง" : GOODS[x.g].name} ${x.qty}`;

// เงื่อนไขการวางสิ่งก่อสร้างเศรษฐกิจ คืนข้อความถ้าวางไม่ได้
export function placeRule(s, kind, x, y) {
  if (kind === "port") { const n = s.world.n; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (s.world.tile[(y + dy) * n + x + dx] <= T.WATER) return null; return "ท่าเรือต้องอยู่ติดน้ำ ห่างไม่เกิน 2 ช่อง"; }
  if (kind !== "mine") return null;
  const n = s.world.n;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const t = s.world.tile[(y + dy) * n + x + dx]; if (t === T.MOUNT || t === T.PEAK) return null; }
  return "เหมืองเหล็กต้องอยู่ห่างภูเขาไม่เกิน 2 ช่อง";
}
