// อาณาจักร: ฤดูกาลและเงื่อนไขชนะ ระดับเมืองกับยศผู้ปกครอง วิทยาการ การอัปเกรดสิ่งก่อสร้าง ขุนนาง การล้อมเมืองและเมืองขึ้น บอสโลก
// ไม่แตะหน้าจอ เป็นส่วนหนึ่งของตัวจำลอง (ให้ผลซ้ำเดิมได้)
import { dsin, dcos, dpow } from "./dmath.js";
import { steward } from "./brain.js";
import { dungeonCleared, hasSiege } from "./frontier.js";
import { stepGate } from "./saga.js";
import { CFG, WEAPONS, PATHS, BUILD, RULER, TECH, OFFICES, VASSALS_TO_WIN, MONSTERS, counter, PATH_MAX, PATH_UP, PATH_TIERS } from "./config.js";
import { relate, allied, relOf, unitBonus, vetBonus, moodAll } from "./society.js";
import { passable } from "./world.js";
import { grandBoss } from "./grand.js";
import { armCommand, gearIt } from "./war.js";
import { payBlock, buyShort, aiCanBuy } from "./treasury.js";
import { dailyLoyalty, loyCommand, stayLoyal, tribRate } from "./loyalty.js";
import { dailyDiplo, diploCommand } from "./diplo.js";

const DAY = CFG.DAY, YEAR = DAY * CFG.DAYS_PER_SEASON * 4;
const hyp = (x, y) => Math.sqrt(x * x + y * y);

/* ---------- ตัวช่วยที่ระบบอื่นเรียกใช้ ---------- */
export const lv = b => b.lv || 1;
export const lvMul = b => 1 + 0.5 * (lv(b) - 1);                         // อาคารผลิต: ระดับละ +50%
export const houseCap = b => CFG.HOUSE_CAP + (PATHS[b.nation].hive || 0) + 2 * (lv(b) - 1);
export function recountCap(s, nat) { let c = CFG.CAPITAL_CAP; for (const b of s.buildings) if (b.nation === nat.id && b.type === "house" && !b.broken) c += houseCap(b); nat.popCap = c; }
export const knows = (nat, t) => !!(nat.tech && nat.tech[t]);
export const rulerRank = nat => Math.min(RULER.length - 1, clv(nat) - 1);      // ยศผู้ปกครองตามระดับเมือง (หมู่บ้าน = ผู้ใหญ่บ้าน ... มหานคร = จักรพรรดิ)
export const office = (nat, post) => (nat.ob && nat.ob[post]) || 1;
export const plv = nat => nat.plv || 0;
export const pathCost = L => Math.round(10 + 3 * L + 0.05 * L * L);          // ทองที่ใช้ขึ้นเป็นขั้น L
export const pathBonus = (nat, k) => 1 + plv(nat) * (PATH_UP[nat.id][k] || 0) / 100;
// สายสกิล 100 ขั้น (ใช้ขั้นสายเดียวกัน): ทุกขั้นสกิลแรงขึ้น 1% · ขั้นลงท้าย 5 ลดเวลาพักสกิล 1.5% · ทุก 10 ขั้นเป็นขั้นใหญ่
// ขั้นใหญ่: 10/40/70 สกิลสาย 1/2/3 แรงขึ้น 25% · 20/50/80 สกิลสาย 1/2/3 พักสั้นลง 20% · 30 ฟื้นพลังนอกการต่อสู้เร็วสองเท่า
// 60 ยาฟื้นพลังได้ 75% · 90 พลังชีวิตร่างที่สิง +15% · 100 ทุกสกิลแรงขึ้นอีก 30% และพักสั้นลงอีก 10%  (i = 0..2 สกิลสาย, 3 = สกิลอาชีพ)
export const perk = (nat, L) => plv(nat) >= L;
export function skillPower(nat, i) { const L = plv(nat); return (1 + L * 0.004) * (i < 3 && L >= 10 + 30 * i ? 1.1 : 1) * (L >= 100 ? 1.1 : 1); }
export function skillCd(nat, i) { const L = plv(nat); return (1 - Math.floor((L + 5) / 10) * 0.015) * (i < 3 && L >= 20 + 30 * i ? 0.8 : 1) * (L >= 100 ? 0.9 : 1); }
export const heroMul = nat => 1 + plv(nat) * 0.003;                          // ร่างที่สิงแรงและอึดขึ้นตามขั้นสาย
export const taxMul = nat => (knows(nat, "coinage") ? 1.15 : 1) * office(nat, "treasurer") * pathBonus(nat, "tax");
export const warMul = nat => (knows(nat, "tactics") ? 1.15 : 1) * office(nat, "general") * pathBonus(nat, "war");
export const CAMP_MAX = 4, HIRE_K = 30;              // ค่ายประจำสายที่ใช้งานได้ต่อเมือง (หลังที่เกินไม่ผลิตและไม่นับเพดาน) · ค่าจ้างต่อหน่วย = 30 × พลัง (เดิม 10)
export function campsOn(s, id) { return s.buildings.filter(b => b.nation === id && b.type === "camp").sort((x, y) => lv(y) - lv(x) || x.id - y.id).slice(0, CAMP_MAX); }   // เลือกหลังที่ขั้นสูงสุดก่อน
export function troopCap(s, nat) { const u = PATHS[nat.id].unit; let c = 0; for (const b of campsOn(s, nat.id)) c += u.cap + lv(b) - 1; return c ? c + Math.floor(plv(nat) / 10) : 0; }
export const wellCap = (nat, b) => 20 + 10 * (lv(b) - 1) + (knows(nat, "irrigation") ? 10 : 0);
export const farmMul = (nat, b) => (1 + 0.25 * (lv(b) - 1)) * (knows(nat, "farming") ? 1.2 : 1) * pathBonus(nat, "farm");
export const lordOf = (s, id) => s.realm.lord[id];
export const vassalsOf = (s, id) => s.realm.lord.reduce((k, l) => k + (l === id), 0);
export const bound = (s, a, b) => s.realm.lord[a] === b || s.realm.lord[b] === a;      // เจ้ากับเมืองขึ้น ตีกันไม่ได้
export const seasonYear = s => Math.floor((s.t - s.realm.t0) / YEAR) + 1;
export const maxHp = (nat, b) => (b.kind === "wall" || b.kind === "palisade" ? 300 : b.kind === "gate" ? 200 : 100) * lv(b) * (knows(nat, "masonry") ? 1.5 : 1);
// ราคาอัปเกรดจากระดับปัจจุบันไประดับถัดไป
export function upCost(b) { const d = BUILD[b.kind], k = lv(b); return { wood: Math.max(10, d.wood) * k, stone: Math.max(10, d.stone || 0) * k, gold: (20 + (d.gold || 0)) * k * k }; }      // 6B: ทองขึ้นเป็นทวีคูณตามขั้น (ขั้น 1→2 ×1 · 2→3 ×4)
// เมืองรอบ 4: อาคารทุกชนิดอัปได้ 3 ขั้น (ยกเว้นกำแพงช่อง ประตู เสาชำระ เมืองรอง มหาวิหาร ซึ่งมีระบบของตัวเอง)
export const UPGRADABLE = { house: 1, farm: 1, store: 1, camp: 1, quarry: 1, mine: 1, smith: 1, healer: 1, well: 1, wall: 1, bakery: 1, academy: 1,
  market: 1, tower: 1, siege: 1, temple: 1, port: 1, tavern: 1, sawmill: 1, dojo: 1, monument: 1, ranch: 1, stable: 1, workshop: 1 };
// รวม lvMul ของอาคารชนิดหนึ่งของประเทศ (อาคารที่พังไม่นับ)
export const lvSum = (s, nat, type, f = lvMul) => { let k = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === type && !b.broken) k += f(b); return k; };
export const lvTop = (s, nat, type) => { let k = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === type && !b.broken && lv(b) > k) k = lv(b); return k; };
export const UPTEXT = { house: "อยู่ได้เพิ่ม 2 คน", farm: "ผลผลิต +25%", store: "เก็บของเพิ่มชนิดละ 100", camp: "เก็บหน่วยพิเศษได้เพิ่ม 1 · เกณฑ์ทหารได้เพิ่ม 4 คน · ค่ายโตเป็นป้อมหินที่ขั้น 3", quarry: "ผลิต +50%", mine: "ผลิต +50%", smith: "ผลิต +50%", healer: "ผลิต +50%", well: "รองรับเพิ่ม 10 คน", wall: "ทนขึ้นและกันการล้อมได้มากขึ้น", bakery: "ผลิต +50%", academy: "แต้มวิจัย +50%",
  market: "เปิดเส้นทางการค้าได้เพิ่ม 1 เส้น · ขั้น 3 ได้ดอกเบี้ยทองในคลัง", tower: "ยิงแรงขึ้น 30 และทนขึ้น", siege: "เครื่องยิงหินทนและแรงขึ้น 50%", temple: "ความสุขเพิ่มอีก 3", port: "ประมงได้เพิ่ม 50%", tavern: "ความสุขเพิ่มอีก 3", sawmill: "ไม้เพิ่ม 50%", dojo: "นักสู้โจมตีแรงขึ้น 15% และฝึกได้เพิ่มวันละ 1 คน", monument: "ความสุขเพิ่มอีก 3", ranch: "เลี้ยงสัตว์ได้เพิ่ม 6 ตัว", stable: "มีม้าได้เพิ่ม 3 ตัว", workshop: "ผลิตเพิ่ม 50%" };

/* ---------- ระดับเมือง 5 ขั้น (แทนยศบารมีกับภารกิจอัตโนมัติ 22 ข้อเดิม) ----------
   nat.clv = 1..5 · ทำเป้าหมายของขั้นปัจจุบันครบแล้วผู้เล่นกดเลื่อนขั้น (คำสั่ง cityUp) ประเทศที่ไม่มีผู้เล่นเลื่อนเอง
   ยศผู้ปกครอง (RULER) = ระดับเมือง − 1 ทุกด่านที่เคยดูยศ (อัปเกรด สิ่งก่อสร้าง เมืองรอง คราฟ) จึงตามระดับเมืองแทน
   goal.test คืน [ตอนนี้, เป้า] · eat: true = เฉพาะเผ่าที่กินอาหาร (ต้องการน้ำและไร่) · eat: false = เป้าแทนของเผ่าที่ไม่กิน */
export const CITY = [
  { name: "หมู่บ้าน", goals: [
    { desc: "ประชากร 15 คน", hint: "มีบ้านว่าง อาหารและน้ำพอ คนจะมีลูกและย้ายเข้ามาเอง", go: "city:new", test: (s, n) => [n.pop, 15] },
    { desc: "บ่อน้ำ 1 บ่อ", hint: "สร้างบ่อน้ำใกล้บ้าน", go: "city:new", eat: true, test: (s, n, c) => [c.well, 1] },
    { desc: "ไร่ 4 แปลง", hint: "สร้างไร่ หรือเปิด \"สร้างบ้านและไร่เอง\"", go: "city:new", eat: true, test: (s, n, c) => [c.farm, 4] },
    { desc: "เหมืองหิน 1 แห่ง", hint: "สร้างเหมืองหินบนพื้นที่มีหิน", go: "city:new", eat: false, test: (s, n, c) => [c.quarry, 1] },
    { desc: "ค่ายประจำสาย 1 แห่ง", hint: "สร้างค่ายประจำสาย", go: "city:new", eat: false, test: (s, n, c) => [c.camp, 1] },
    { desc: "บ้าน 4 หลัง", hint: "สร้างบ้าน", go: "city:new", test: (s, n, c) => [c.house, 4] },
  ] },
  { name: "ตำบล", renown: 30, gift: { wood: 60, stone: 40, gold: 80 }, goals: [
    { desc: "ประชากร 30 คน", hint: "สร้างบ้านเพิ่ม ให้อาหารพอ และอย่าให้ใครป่วยหรืออดตาย", go: "city:new", test: (s, n) => [n.pop, 30] },
    { desc: "ความสุขเฉลี่ย 60", hint: "จัดงานฉลอง สร้างวิหารหรือโรงเตี๊ยม ให้อาหารพอ และทำคำขอชาวเมือง", go: "policy:rule", test: (s, n) => [n.happy, 60] },
    { desc: "มีตลาด", hint: "สร้างตลาด", go: "city:new", test: (s, n, c) => [c.market, 1] },
    { desc: "ทำคำขอชาวเมืองสำเร็จ 3 ข้อ", hint: "ดูคำขอที่แท็บชาวเมือง ทุกเช้ามีคำขอใหม่", go: "people:all", test: (s, n) => [n.reqDone || 0, 3] },
  ] },
  { name: "เมือง", renown: 50, gift: { gold: 150, stone: 60, iron: 20 }, goals: [
    { desc: "ประชากร 50 คน", hint: "สร้างบ้านเพิ่ม ให้อาหารพอ และดูแลคนป่วย", go: "city:new", test: (s, n) => [n.pop, 50] },
    { desc: "ทำคำขอชาวเมืองสำเร็จ 10 ข้อ", hint: "ดูคำขอที่แท็บชาวเมือง ทุกเช้ามีคำขอใหม่", go: "people:all", test: (s, n) => [n.reqDone || 0, 10] },
    { desc: "ค้นคว้าวิทยาการ 3 อย่าง", hint: "สร้างสำนักปราชญ์ แล้วเลือกวิทยาการที่หน้าวิจัย", go: "policy:tech", test: (s, n, c) => [c.techs, 3] },
    { desc: "จัดงานฉลอง 1 ครั้ง", hint: "กดจัดงานฉลองที่หน้าบริหาร (ใช้ทอง)", go: "policy:rule", test: (s, n) => [n.feasts || 0, 1] },
  ] },
  { name: "นคร", renown: 80, gift: { gold: 250, stone: 100, tools: 10 }, goals: [
    { desc: "ประชากร 80 คน", hint: "สร้างบ้านเพิ่ม อัปเกรดบ้านให้จุคนมากขึ้น", go: "city:new", test: (s, n) => [n.pop, 80] },
    { desc: "ความสุขเฉลี่ย 70", hint: "ตั้งกฎหมาย แจกของฟุ่มเฟือย จัดงานฉลอง และสร้างอนุสาวรีย์", go: "policy:civic", test: (s, n) => [n.happy, 70] },
    { desc: "อาคารขั้น 3 จำนวน 4 หลัง", hint: "อัปเกรดอาคาร (ขั้น 3 ต้องค้นคว้าสถาปัตยกรรมก่อน) อาคารที่พังไม่นับ", go: "city:up", test: (s, n, c) => [c.lv3, 4] },
    { desc: "เส้นทางการค้า 2 เส้น", hint: "เปิดเส้นทางการค้ากับประเทศอื่นที่แท็บคลัง", go: "trade", test: (s, n, c) => [c.routes, 2] },
  ] },
  { name: "มหานคร", renown: 120, gift: { gold: 400, med: 10, arms: 5 }, goals: [] },
];
export const clv = nat => Math.max(1, Math.min(CITY.length, nat.clv || 1));
import { terr, terrOf } from "./terr.js";
export { TERR_STEP, terrOf, terr } from "./terr.js";
export const cityName = nat => CITY[clv(nat) - 1].name;
// ข้อความเมื่อติดด่านระดับเมือง (r = ยศที่ต้องมี = ระดับเมือง − 1)
export const rankNeed = r => `ต้องเป็น${CITY[r] ? CITY[r].name : "เมืองขั้นสูงกว่านี้"}ก่อน (ยศ${RULER[r] ? RULER[r].name : ""}) ทำเป้าหมายระดับเมืองให้ครบแล้วเลื่อนขั้น`;
const GIFT_NAME = { wood: "ไม้", stone: "หิน", gold: "ทอง", iron: "เหล็ก", arms: "อาวุธ", med: "ยา", tools: "เครื่องมือ" };
export const giftText = g => Object.entries(g || {}).map(([k, v]) => `${GIFT_NAME[k] || k} ${v}`).join(" ");

function contexts(s) {
  const c = s.nations.map(() => ({ house: 0, well: 0, farm: 0, market: 0, quarry: 0, camp: 0, academy: 0, bakery: 0, maxLv: 1, lv3: 0, vassals: 0, techs: 0, routes: 0, lab: 0, lvSum: 0 }));
  for (const b of s.buildings) {
    if (b.type === "gone" || b.type === "site" || b.type === "capital") continue;
    const x = c[b.nation]; if (x[b.type] !== undefined) x[b.type]++;
    if (lv(b) > x.maxLv) x.maxLv = lv(b);
    if (lv(b) >= 3 && !b.broken) x.lv3++;
    x.lvSum += lv(b) - 1;
    if (b.type === "academy" && b.on > s.t - 60) x.lab += lvMul(b);
  }
  s.realm.lord.forEach(l => { if (l >= 0) c[l].vassals++; });
  for (const r of (s.realm.civic && s.realm.civic.routes) || []) { if (c[r.a]) c[r.a].routes++; if (c[r.b]) c[r.b].routes++; }   // เส้นทางการค้าที่ประเทศนี้อยู่ปลายใดปลายหนึ่ง
  s.nations.forEach((n, i) => { c[i].techs = Object.keys(n.tech).length; });
  return c;
}
// เป้าหมายของขั้นปัจจุบัน [{ desc, cur, goal, done }] (ขั้นสูงสุดคืนรายการว่าง)
export function cityGoals(s, nat, c = contexts(s)[nat.id]) {
  const T = CITY[clv(nat) - 1], eats = PATHS[nat.id].eat > 0;
  return T.goals.filter(g => g.eat === undefined || g.eat === eats).map(g => { const [cur, goal] = g.test(s, nat, c); return { desc: g.desc, hint: g.hint || "", go: g.go || "", cur: Math.max(0, Math.min(Math.floor(cur), goal)), goal, done: cur >= goal }; });
}
export const cityReady = (s, nat, c) => clv(nat) < CITY.length && cityGoals(s, nat, c).every(g => g.done);
function cityUp(s, api, nat) {
  nat.clv = clv(nat) + 1; const T = CITY[nat.clv - 1];
  nat.renown = (nat.renown || 0) + T.renown;
  for (const k in T.gift) nat[k] = (nat[k] || 0) + T.gift[k];
  s.events.push({ type: "built", x: nat.cx, y: nat.cy });
  if (nat.player) api.news(s, nat, "quest", `บ้านเมืองเติบโตเป็น${T.name} ผู้ปกครองได้ยศ "${RULER[nat.clv - 1].name}" ได้บารมี ${T.renown} และ${giftText(T.gift)}`, nat.cx, nat.cy, `เลื่อนระดับเมืองเป็น${T.name}`, "good");
  else api.logEvent(s, nat.id, `บ้านเมืองเติบโตเป็น${T.name}`);
}
export function glory(s, nat, c) {
  return Math.round(nat.pop + (nat.renown || 0) * 2 + nat.troops * 3 + c.vassals * 60 + c.techs * 10 + c.lvSum * 4 + Math.min(40, nat.gold / 100) + plv(nat) * 2 + (nat.pts || 0) * 15 + (nat.dgClears || 0) * 3 + (nat.cataPts || 0) + (nat.gen || 1) * 2);
}

/* ---------- เริ่มต้นและรับโลกที่บันทึกไว้ก่อนมีระบบนี้ ---------- */
const OLD_RANK_AT = [0, 30, 80, 160, 300];          // เกณฑ์บารมีของยศแบบเก่า ใช้ครั้งเดียวตอนแปลงเซฟเก่า
export function initRealm(s) { s.realm = null; migrateRealm(s); }
export function migrateRealm(s) {
  if (!s.realm) s.realm = { season: 1, t0: s.t, winner: null, hall: [], lord: [-1, -1, -1, -1, -1, -1, -1], lordUntil: [0, 0, 0, 0, 0, 0, 0], bossAt: s.t + 3 * DAY };
  if (s.realm.winner) s.realm.winner = null;        // เซฟเก่าที่มีผู้ชนะค้างอยู่: ยกเลิก ไม่เริ่มโลกใหม่
  for (const nat of s.nations) {
    const d = { renown: 0, done: {}, tech: {}, rp: 0, study: null, office: {}, ob: {}, hold: 100, bread: 0, bake: 0, wins: 0, bossKills: 0, glory: 0, wk: 1, siegeAt: 0, cold: false, plv: 0, ess: 0, pts: 0, dgClears: 0, reqs: [], reqDone: 0, reqN: 0, feasts: nat.feastAt ? 1 : 0 };
    for (const k in d) if (nat[k] === undefined) nat[k] = d[k];
    // เซฟก่อนมีระดับเมือง: ระดับเมือง = ยศเดิมที่คิดจากบารมี + 1 ไม่มีใครตกขั้น (ธงภารกิจเก่าใน nat.done ทิ้งไว้เฉย ๆ ไม่มีผล)
    if (nat.clv === undefined) { let r = 0; for (let i = 0; i < OLD_RANK_AT.length; i++) if ((nat.renown || 0) >= OLD_RANK_AT[i]) r = i; nat.clv = r + 1; }
    recountCap(s, nat);
  }
}

/* ---------- ทุกชั่วโมงในเกม ---------- */
export function stepRealm(s, api) {
  const R = s.realm, ctx = contexts(s);
  if (R.winner) R.winner = null;                      // ฤดูกาลโลกไม่จบแล้ว: ผู้ชนะที่ค้างจากเซฟเก่าไม่ทำให้โลกรีเซ็ต
  for (const nat of s.nations) {
    const c = ctx[nat.id];
    // ระดับเมือง: ประเทศที่ไม่มีผู้เล่นเลื่อนขั้นเองเมื่อทำเป้าหมายครบ · ผู้เล่นได้ข่าวครั้งเดียวว่ากดเลื่อนขั้นได้แล้ว
    if (!nat.dormant && cityReady(s, nat, c)) {
      if (!nat.player) cityUp(s, api, nat);
      else if (nat.cityNote !== clv(nat)) { nat.cityNote = clv(nat); api.news(s, nat, "quest", `ทำเป้าหมายของ${cityName(nat)}ครบแล้ว กดเลื่อนเป็น${CITY[clv(nat)].name}ได้ที่แท็บปกครอง หน้าระดับเมือง`, nat.cx, nat.cy, "พร้อมเลื่อนระดับเมือง", "good"); }
    }
    // วิจัย: สำนักปราชญ์ที่มีคนประจำให้แต้ม ไม่ได้เลือกเรื่องไว้ก็ค้นเรื่องที่ถูกที่สุดเอง
    if (!nat.study || nat.tech[nat.study]) { nat.study = null; let best = 1e9; for (const t in TECH) if (!nat.tech[t] && TECH[t].cost < best) { best = TECH[t].cost; nat.study = t; } }
    if (nat.study && c.lab > 0) {
      nat.rp += 2 * c.lab;
      if (nat.rp >= TECH[nat.study].cost) {
        nat.rp -= TECH[nat.study].cost; nat.tech[nat.study] = 1;
        if (nat.player) api.news(s, nat, "quest", `${TECH[nat.study].name}: ${TECH[nat.study].desc}`, nat.cx, nat.cy, "ค้นคว้าวิทยาการสำเร็จ", "good");
        nat.study = null;
      }
    }
    // ขุนนาง: ผลตามเลเวลของคนในตำแหน่ง
    const ob = {};
    for (const post in OFFICES) {
      const p = nat.office[post] ? s.people.find(q => q.id === nat.office[post] && q.alive && q.nation === nat.id) : null;
      if (nat.office[post] && !p) { delete nat.office[post]; api.news(s, nat, "nobles", `ตำแหน่ง${OFFICES[post].name}ว่างลง แต่งตั้งคนใหม่ได้ที่แท็บ "ปกครอง"`, nat.cx, nat.cy, "ขุนนางสิ้นชีพ", "bad"); }
      if (p) ob[post] = 1.08 + 0.01 * Math.min(20, p.lvl || 1);
    }
    nat.ob = ob;
    // ตัวคูณงานรวมของประเทศ: วิทยาการ เสนาบดี สมบัติมังกร ไฟมอด
    nat.wk = pathBonus(nat, "work") * (knows(nat, "craft") ? 1.08 : 1) * office(nat, "steward") * (PATHS[nat.id].hoard ? 1 + Math.min(0.3, Math.floor(nat.gold / 100) * 0.02) : 1) * (nat.cold ? 0.85 : 1);
    if (steward(nat) && s.t % 240 === 0) aiRealm(s, api, nat);
  }
  // บอสโลก
  if (!s.beasts.some(b => b.world && b.dg === undefined)) { if (s.t >= R.bossAt - 360) warnWorldBoss(s, api); if (s.t >= R.bossAt) spawnWorldBoss(s, api); }
  // ชนะด้วยการครองเมืองขึ้น
  for (const nat of s.nations) if (ctx[nat.id].vassals >= VASSALS_TO_WIN) return win(s, api, nat, `ครองเมืองขึ้น ${VASSALS_TO_WIN} ประเทศ`);
}
function aiRealm(s, api, nat) {
  // แต่งตั้งขุนนางจากคนเก่งสุด และอัปเกรดบ้านเมื่อมีของเหลือ
  const year = YEAR, used = new Set(Object.values(nat.office));
  for (const post in OFFICES) if (!nat.office[post]) {
    let best = null; for (const p of s.people) if (p.alive && p.nation === nat.id && p.cls && !p.undead && !used.has(p.id) && (s.t - p.born) / year >= 16 && (!best || (p.lvl || 1) > (best.lvl || 1))) best = p;
    if (best) { nat.office[post] = best.id; used.add(best.id); }
  }
  if (s.t % DAY === 0 && plv(nat) < PATH_MAX && nat.gold >= pathCost(plv(nat) + 1) + 400) { nat.gold -= pathCost(plv(nat) + 1); nat.plv = plv(nat) + 1; }
  if (s.t % DAY === 0 && nat.gold > 150) {
    const b = s.buildings.find(q => q.nation === nat.id && UPGRADABLE[q.type] && q.type !== "wall" && lv(q) < (knows(nat, "architecture") ? 3 : 2) && rulerRank(nat) >= lv(q));
    if (b) { const c = upCost(b); if (nat.wood >= c.wood + 40 && nat.stone >= c.stone && nat.gold >= c.gold + 100) upgrade(s, nat, b, c); else if ((nat.wood < c.wood || nat.stone < c.stone) && aiCanBuy(nat, c)) { buyShort(nat, c); upgrade(s, nat, b, c); } }      // ไม้/หินขาดแต่ทองเหลือเฟือ: ซื้อส่วนที่ขาด
  }
  if (s.t % DAY === 720 && nat.gold > 400) aiArm(s, nat);
}
// 6B/6A-5: AI ใช้ทองตีของให้นักสู้ วันละ 1 ชิ้น (เก็บทองสำรอง 300) · ชิ้นแรงค์สูงสุดที่ยศถึงและคลังพอจ่าย
function aiArm(s, nat) {
  if (!s.buildings.some(b => b.nation === nat.id && b.type === "smith" && !b.broken)) return;
  const rr = rulerRank(nat), fs = s.people.filter(p => p.alive && p.nation === nat.id && p.cls && !p.undead && !p.controlled).sort((a, b) => (b.lvl || 1) - (a.lvl || 1) || a.id - b.id).slice(0, 12);
  for (const p of fs) for (const slot of ["weapon", "armor", "charm"]) {
    const cur = gearIt((p.gear || {})[slot]), cq = cur ? cur.q : -1;
    let best = null; for (const w of WEAPONS) if (w.item.slot === slot && w.rank <= rr && w.item.q > cq && Object.keys(w.cost).every(k => (nat[k] || 0) >= w.cost[k] + (k === "gold" ? 300 : 0)) && (!best || w.item.q > best.item.q || (w.item.q === best.item.q && (w.cost.gold || 0) < (best.cost.gold || 0)))) best = w;
    if (best && armCommand(s, nat, { type: "arm", person: p.id, item: best.id }).ok) return;
  }
}
function upgrade(s, nat, b, c) {
  nat.wood -= c.wood; nat.stone -= c.stone; nat.gold -= c.gold; b.lv = lv(b) + 1; b.hp = maxHp(nat, b);
  if (b.type === "house") recountCap(s, nat);
  s.events.push({ type: "built", x: b.x, y: b.y });
}

/* ---------- ทุกวันในเกม ---------- */
export function dailyRealm(s, api) {
  const R = s.realm; if (R.winner) return;
  const ctx = contexts(s);
  for (const nat of s.nations) {
    const P = PATHS[nat.id];
    // เมืองหลวงและอาคารซ่อมตัวเองเมื่อไม่ถูกล้อม
    if (s.t - nat.siegeAt > DAY / 2) nat.hold = Math.min(100, nat.hold + 15);
    for (const b of s.buildings) if (b.nation === nat.id && b.hp !== undefined && b.type !== "gone") { if (b.broken) { if (!nat.player) mendB(s, nat, b); continue; } b.hp += 20; if (b.hp >= maxHp(nat, b)) delete b.hp; }   // ที่พังรอเจ้าของซ่อม (ประเทศ AI ซ่อมเอง)
    // เมืองขึ้นส่งส่วยหนึ่งในสี่ของภาษี ครบกำหนดแล้วเป็นอิสระ
    const lord = R.lord[nat.id];
    if (lord >= 0) {
      if (s.t >= R.lordUntil[nat.id] && !stayLoyal(s, api, nat)) { R.lord[nat.id] = -1; api.news(s, nat, "war", `ครบกำหนดแล้ว ประเทศเราเป็นอิสระจาก${s.nations[lord].name}`, nat.cx, nat.cy, "ได้เอกราชคืน", "good"); api.news(s, s.nations[lord], "war", `${nat.name}พ้นจากการเป็นเมืองขึ้นแล้ว`, nat.cx, nat.cy, "เมืองขึ้นเป็นอิสระ", "bad"); }
      else { const g = Math.min(nat.gold, Math.round((nat.ledger.tax || 0) * tribRate(s, nat.id))); nat.gold -= g; s.nations[lord].gold += g; nat.ledger.upkeep -= g; s.nations[lord].ledger.tax += g; }
    }
    // ขุนนาง: เงินเดือน 3 ทองต่อคน ความสุขต่ำอาจทรยศ
    for (const post in nat.office) {
      const p = s.people.find(q => q.id === nat.office[post] && q.alive);
      if (!p) continue;
      if (nat.gold >= 3) { nat.gold -= 3; p.mood = Math.min(100, p.mood + 8); } else p.mood = Math.max(0, p.mood - 10);
      if (p.mood < 30 && api.rand(s) < 0.3) {
        delete nat.office[post];
        if (post === "treasurer") { const g = Math.floor(nat.gold * 0.15); nat.gold -= g; api.news(s, nat, "nobles", `ขุนคลัง ${p.name} ยักยอกทอง ${g} แล้วหนีออกนอกประเทศ`, nat.cx, nat.cy, "ขุนนางทรยศ", "bad"); api.kill(s, p, "หนีออกนอกประเทศ"); }
        else if (post === "general") { if (nat.troops > 0) nat.troops--; api.news(s, nat, "nobles", `แม่ทัพ ${p.name} ไม่พอใจ ลาออกและพาหน่วยพิเศษไป 1 หน่วย`, nat.cx, nat.cy, "ขุนนางทรยศ", "bad"); }
        else api.news(s, nat, "nobles", `เสนาบดี ${p.name} ไม่พอใจ ลาออกจากตำแหน่ง`, nat.cx, nat.cy, "ขุนนางลาออก", "bad");
      }
    }
    // กติกาเฉพาะสาย
    if (P.id === "fire") { const need = Math.ceil(nat.pop / 10); nat.cold = nat.wood < need; if (!nat.cold) nat.wood -= need; }
    if (P.id === "beast" && nat.troops > 0) {
      const need = nat.troops * 3;
      if (nat.food >= need) nat.food -= need;
      else { nat.troops--; api.news(s, nat, "deserter", "อาหารไม่พอเลี้ยงอสูรศึก 1 ตนหนีกลับนรก", nat.cx, nat.cy, "อสูรศึกหนีกลับนรก", "bad"); }
    }
    nat.glory = glory(s, nat, ctx[nat.id]);
    // ประเทศที่ไม่มีผู้เล่น: แก้แค้นประเทศที่เป็นศัตรู (เคยยกทัพมาตี) เมื่อมีกำลังพอ
    if (!nat.player && nat.troops >= 3 && !s.beasts.some(b => b.from === nat.id)) {
      const foe = s.nations.find(o => o.id !== nat.id && relOf(s, nat.id, o.id) <= -50 && !allied(s, nat.id, o.id) && !bound(s, nat.id, o.id) && (!o.player || o.online));
      if (foe) api.attack(s, nat.id, foe.id);
    }
  }
  dailyLoyalty(s, api); dailyDiplo(s, api);         // ความภักดีเมืองขึ้น/เมืองรอง และการทูตเชิงลึก (loyalty.js diplo.js)
}
// ฤดูกาลโลกไม่จบและไม่รีเซ็ตโลกอีกแล้ว (ผู้เล่นไม่ต้องการให้ทุกเมืองเริ่มใหม่): ผลงานใหญ่ถูกจารึกลงทำเนียบครั้งเดียว แล้วเล่นต่อ
export function win(s, api, nat, how) {
  const R = s.realm, key = `${nat.id}:${how}`; if (!R.honor) R.honor = [];
  if (R.honor.includes(key)) return; R.honor.push(key);
  R.hall.push({ season: R.season, nation: nat.id, how, glory: nat.glory }); if (R.hall.length > 20) R.hall.shift();
  for (const o of s.nations) if (o.player || o.id === nat.id) api.news(s, o, "quest", `${nat.name}${how} · จารึกชื่อลงทำเนียบผู้ยิ่งใหญ่ (โลกไม่รีเซ็ต เล่นต่อได้เลย)`, nat.cx, nat.cy, o.id === nat.id ? "จารึกชื่อในทำเนียบ" : "ผลงานยิ่งใหญ่", "good");
}

/* ---------- ล้อมเมือง: กองทัพที่ถึงเมืองหลวงทุบอาคารและบั่นความมั่นคงของเมืองหลวง หมดเมื่อไรตกเป็นเมืองขึ้น ---------- */
const wallOf = (s, nat) => s.buildings.find(b => b.nation === nat.id && b.type === "wall");
export function siegeHit(s, api, nat, from, b) {
  const wall = wallOf(s, nat);
  let dmg = 2 * PATHS[from.id].unit.power * unitBonus(b.vx || 0) * counter(from.id, nat.id) * warMul(from) * (s.beasts.some(q => q.cat && q.from === from.id && !q.gone && q.hp > 0) ? 1.6 : 1);
  if (wall) dmg *= [0.5, 0.4, 0.3][lv(wall) - 1];
  if (knows(nat, "masonry")) dmg *= 0.7;
  nat.hold = Math.max(0, nat.hold - dmg); nat.siegeAt = s.t;
  if (api.rand(s) < 0.35) {                           // ทุบอาคาร: กำแพงรับแทนก่อน
    let t = wall;
    if (!t) { const c = s.buildings.filter(q => q.nation === nat.id && q.type !== "gone" && q.type !== "capital" && q.type !== "site" && !q.broken && hyp(q.x - nat.cx, q.y - nat.cy) < terr(nat)); t = c.length ? c[Math.floor(api.rand(s) * c.length)] : null; }
    if (t) {
      t.hp = (t.hp === undefined ? maxHp(nat, t) : t.hp) - 34 * (PATHS[from.id].id === "fire" ? 2 : 1);
      s.events.push({ type: "siege", x: t.x, y: t.y });
      if (t.hp <= 0) { const name = BUILD[t.kind].name; wreck(s, api, nat, t); api.news(s, nat, "war", `${name}ถูกกองทัพของ${from.name}ตีพัง (ซ่อมฟรีได้)`, t.x, t.y, "อาคารพัง", "bad"); }
    }
  }
  if (nat.hold <= 0) conquer(s, api, from, nat);
}
// อาคารถูกตีจนพัง: ไม่หายไปจากแผนที่ แค่หยุดทำงาน (บ้านไม่นับที่อยู่ คนงานออก) จนกว่าเจ้าของจะกดซ่อม (ฟรี)
export function wreck(s, api, nat, b) {
  for (const p of s.people) if (p.bld === b.id) { api.release(s, p); p.state = "idle"; }
  b.broken = 1; b.hp = 0; b.worker = 0;
  recountCap(s, nat); nat.troops = Math.min(nat.troops, troopCap(s, nat));
  s.events.push({ type: "fire", x: b.x, y: b.y });
}
export function mendB(s, nat, b) {              // ซ่อมเต็มหลอดทันที: ฟรี ยกเว้นซากจากลำแสงมังกร (ไม้ 50)
  if (!b || b.nation !== nat.id || b.type === "gone" || (!b.broken && b.hp === undefined)) return false;
  if (b.ruin === "dragon") { if ((nat.wood || 0) < 50) return false; nat.wood -= 50; }   // ซากจากลำแสงมังกร: ซ่อมใช้ไม้ 50
  delete b.broken; delete b.hp; delete b.ruin; delete b.fire; recountCap(s, nat); s.events.push({ type: "build", x: b.x, y: b.y }); return true;
}
export function raze(s, api, nat, b) {
  for (const p of s.people) if (p.bld === b.id) { api.release(s, p); p.state = "idle"; }
  b.type = "gone"; b.gone = true; delete b.hp; s.bgrid[b.y * s.world.n + b.x] = -1;
  recountCap(s, nat); nat.troops = Math.min(nat.troops, troopCap(s, nat));
  s.events.push({ type: "fire", x: b.x, y: b.y });
}
function conquer(s, api, from, nat) {
  const R = s.realm;
  R.lord[nat.id] = from.id; R.lordUntil[nat.id] = s.t + 8 * DAY; nat.hold = 60; nat.siegeAt = s.t;
  R.lord.forEach((l, i) => { if (l === nat.id) R.lord[i] = -1; });              // เมืองขึ้นของผู้แพ้หลุดเป็นอิสระ
  if (R.lord[from.id] === nat.id) R.lord[from.id] = -1;
  const g = Math.floor(nat.gold * 0.25); nat.gold -= g; from.gold += g;
  for (const b of s.beasts) if (b.from === from.id && b.target === nat.id) b.leave = s.t;
  relate(s, from.id, nat.id, -20, "ยึดเมืองหลวง"); moodAll(s, nat, -10);
  api.news(s, nat, "war", `เมืองหลวงแตก ประเทศเราตกเป็นเมืองขึ้นของ${from.name} 8 วัน เสียทอง ${g} และต้องส่งส่วยหนึ่งในสี่ของภาษี กู้เอกราชได้ที่แท็บ "การทูต"`, nat.cx, nat.cy, "เมืองหลวงแตก", "bad");
  api.news(s, from, "war", `ยึดเมืองหลวงของ${nat.name}ได้ ได้ทอง ${g} และ${nat.name}เป็นเมืองขึ้นของเรา 8 วัน (ครบ ${VASSALS_TO_WIN} ประเทศพร้อมกันได้จารึกชื่อในทำเนียบ)`, nat.cx, nat.cy, "ยึดเมืองหลวงสำเร็จ", "good");
  for (const o of s.nations) if (o.player && o.id !== nat.id && o.id !== from.id) api.news(s, o, "war", `${from.name}ยึดเมืองหลวงของ${nat.name}ได้`, nat.cx, nat.cy, "ข่าวสงคราม", "bad");
}

/* ---------- บอสโลก: โผล่กลางแผนที่ทุก 3 วัน หลายประเทศช่วยกันปราบ แบ่งรางวัลตามความเสียหายที่ทำ ---------- */
// เรดบอสโลก: ประกาศจุดเกิดล่วงหน้า 6 ชั่วโมงให้ทุกคนนัดกันมา พลังชีวิตเพิ่มตามจำนวนผู้เล่น รางวัลตามอันดับความเสียหาย
function bossSpot(s, api) {
  const n = s.world.n;
  for (let k = 0; k < 60; k++) {
    const x = 40 + Math.floor(api.rand(s) * (n - 80)), y = 40 + Math.floor(api.rand(s) * (n - 80));
    if (passable(s.world.tile[y * n + x]) && !s.nations.some(q => !q.dormant && hyp(q.cx - x, q.cy - y) < terr(q) + 14)) return { x, y };
  }
  return null;
}
// พลังบอสโลกตามเลเวลเฉลี่ยของผู้กล้าผู้เล่น: [เลเวล, เลือดเมื่อมีผู้เล่น 1 คน, ตีปกติ] · ทุบพื้น = ตีปกติ x 2.33
const WBOSS = [[10, 118000, 500], [22, 340000, 1050], [39, 864000, 2050], [64, 2200000, 4800], [94, 5040000, 8600], [130, 11800000, 14800]];      // [เลเวล, เลือด, ดาเมจ] · คนเดียวตีราว 5–6 นาที · ยืนนิ่งเสียเลือดราว 15%/วิ
export function wbossAt(lvl, k) {
  const T = WBOSS; if (lvl <= T[0][0]) return T[0][k] * Math.max(0.5, lvl / T[0][0]);
  for (let i = 1; i < T.length; i++) if (lvl <= T[i][0]) return T[i - 1][k] + (T[i][k] - T[i - 1][k]) * (lvl - T[i - 1][0]) / (T[i][0] - T[i - 1][0]);
  const L = T[T.length - 1]; return L[k] * dpow(lvl / L[0], k === 1 ? 1.8 : 2);      // เลยเลเวล 130: ดาเมจผู้กล้าโตเร็วกว่าเส้นตรง บอสจึงโตตาม
}
export function wbossLvl(s) {
  const top = {}; let sum = 0, n = 0;
  for (const q of s.people) if (q.alive && q.lvl > (top[q.nation] || 0)) top[q.nation] = q.lvl;
  for (const o of s.nations) if (o.player && !o.dormant) { sum += top[o.id] || 1; n++; }
  return Math.max(5, Math.min(300, Math.round(n ? sum / n : 5)));
}
function warnWorldBoss(s, api) {
  const R = s.realm; if (R.bossWarn || (R.saga && R.saga.cata && !R.saga.cata.done)) return;
  const p = bossSpot(s, api); if (!p) return;
  R.bossWarn = p;
  for (const o of s.nations) if (o.player) api.news(s, o, "boss", `${MONSTERS.wboss.name}จะปรากฏตรงจุดนี้ในอีกราว ${Math.max(1, Math.ceil((R.bossAt - s.t) / 60))} ชั่วโมง นัดเพื่อนเข้าร่างผู้กล้ามารอได้เลย อันดับ 1 ถึง 3 ได้อัญมณีและบารมี`, p.x, p.y, "เรดบอสโลกใกล้มาถึง", "");
}
function spawnWorldBoss(s, api) {
  if (s.realm.saga && s.realm.saga.cata && !s.realm.saga.cata.done) { s.realm.bossAt = s.t + DAY; return; }      // ช่วงภัยพิบัติ ประตูอสูรคือบอสของโลก
  const R = s.realm, def = MONSTERS.wboss, lvl = wbossLvl(s), p = R.bossWarn || bossSpot(s, api), players = s.nations.filter(q => q.player && !q.dormant).length;
  R.bossWarn = null;
  if (!p) { R.bossAt = s.t + 60; return; }
  const hp = Math.round(wbossAt(lvl, 1) * (1 + 0.75 * Math.max(0, players - 1)));
  s.beasts.push({ id: s.nextId++, kind: "wboss", lvl, x: p.x + 0.5, y: p.y + 0.5, hp, max: hp, dmg: wbossAt(lvl, 2), target: -1, world: true, hold: 0, gone: false, until: s.t + 2 * DAY, hit: {}, aid: {} });
  for (const o of s.nations) if (o.player) api.news(s, o, "boss", `${def.name} เลเวล ${lvl} ปรากฏตัวแล้ว อยู่ 2 วัน เข้าร่างผู้กล้าไปสู้หรือส่งหน่วยพิเศษไปช่วยได้ที่แท็บ "กองทัพ" รางวัลแบ่งตามความเสียหาย อันดับ 1 ถึง 3 ได้อัญมณีเพิ่ม`, p.x, p.y, "บอสโลกปรากฏตัว", "bad");
  R.bossAt = s.t + 5 * DAY;
}
// กลไกเรด: เลือดถึง 70% และ 40% บอสกางเกราะ (รับความเสียหาย 10%) และตั้งเสาพลัง 3 ต้นรอบตัว
// ทำลายเสาครบใน 90 นาทีเกม = เกราะแตก บอสมึน 30 นาที รับความเสียหาย 1.5 เท่า · ไม่ทัน = บอสฟื้นเลือด 8%
export const RAID_AT = [0.7, 0.4], RAID_TIME = 90, RAID_BREAK = 30, PYLON_EL = ["fire", "frost", "shock", "venom", "dark"];
function raidPhase(s, api, b) {
  if (b.kind !== "wboss" || b.gate) return;
  if (b.sh) {
    if (s.t >= b.sh.until) { b.sh = null; b.hp = Math.min(b.max, b.hp + Math.round(b.max * 0.08)); b.fail = s.t; for (const k in b.hit) api.news(s, s.nations[k], "boss", "ทำลายเสาพลังไม่ทัน อสูรบรรพกาลดูดพลังฟื้นเลือด 8%", b.x, b.y, "เกราะบอสยังอยู่", "bad"); }
    return;
  }
  const ph = b.ph || 0;
  if (ph >= RAID_AT.length || b.hp > b.max * RAID_AT[ph] || !(Object.keys(b.hit || {}).length)) return;
  b.ph = ph + 1; const w = s.world, hp = Math.max(60, Math.round(b.max * 0.025)), py = [];
  for (let k = 0; k < 3; k++) {
    let x = b.x, y = b.y;
    for (let r = 6; r >= 2; r--) { const X = b.x + dcos(k * 2.094 + ph * 1.05 + b.id) * r, Y = b.y + dsin(k * 2.094 + ph * 1.05 + b.id) * r; if (X > 1 && Y > 1 && X < w.n - 1 && Y < w.n - 1 && passable(w.tile[(Y | 0) * w.n + (X | 0)])) { x = X; y = Y; break; } }
    py.push({ x, y, hp, max: hp, el: PYLON_EL[(b.id + k + ph * 2) % 5] });
  }
  b.sh = { until: s.t + RAID_TIME, py };
  for (const k in b.hit) api.news(s, s.nations[k], "boss", "อสูรบรรพกาลกางเกราะ! แยกกันไปทำลายเสาพลัง 3 ต้นรอบตัวมันให้ทันเวลา ใช้ธาตุที่ต่างจากสีเสาจะแรง 2 เท่า", b.x, b.y, "บอสกางเกราะ", "bad");
}
// ผู้กล้ารายงานความเสียหายต่อเสาพลัง
export function raidPylon(s, nat, b, k, d) {
  const py = b.sh && b.sh.py[k]; if (!py || py.hp <= 0 || !(d > 0)) return false;
  d = Math.min(py.hp, d); py.hp -= d; b.hit[nat.id] = (b.hit[nat.id] || 0) + d; b.hold = s.t + 3;
  if (b.sh.py.every(q => q.hp <= 0)) { b.sh = null; b.brk = s.t + RAID_BREAK; }
  return true;
}
// อันดับความเสียหายของเรด เรียงจากมากไปน้อย
export const raidRank = b => Object.keys(b.hit || {}).map(k => [Number(k), b.hit[k]]).filter(e => e[1] > 0).sort((a, c) => c[1] - a[1] || a[0] - c[0]);
// ปาร์ตี้เรดบอสโลก: ผู้เล่นจับกลุ่มกันได้กลุ่มละ WB_PTY คน · b.pty = [[หัวหน้า, สมาชิก...], ...] · อันดับและรางวัลนับดาเมจรวมทั้งปาร์ตี้
export const WB_PTY = 4;
export const ptyOf = (b, n) => (b && b.pty || []).find(g => g.includes(n)) || null;
export function raidUnits(b) {                        // หน่วยจัดอันดับ: ปาร์ตี้ (ดาเมจรวม) หรือประเทศเดี่ยว · [{ lead, ms, d }] เรียงมากไปน้อย
  const hit = b.hit || {}, seen = new Set(), U = [];
  for (const g of b.pty || []) { const d = g.reduce((t, n) => t + (hit[n] || 0), 0); g.forEach(n => seen.add(n)); if (d > 0) U.push({ lead: g[0], ms: g.slice(), d }); }
  for (const k in hit) { const n = Number(k); if (!seen.has(n) && hit[k] > 0) U.push({ lead: n, ms: [n], d: hit[k] }); }
  return U.sort((a, c) => c.d - a.d || a.lead - c.lead);
}
// เรียกจาก stepBeasts ทุกนาทีเกม แทนการเดินเข้าเมือง
export function stepWorldBoss(s, api, b, i) {
  if (b.gate) return stepGate(s, api, b, i);
  if (b.dg !== undefined) { if (b.gone || b.hp <= 0) { s.beasts.splice(i, 1); dungeonCleared(s, api, b); } return; }   // ผู้เฝ้าดันเจี้ยน: สู้ด้วยร่างที่สิงเท่านั้น
  const R = s.realm, def = MONSTERS.wboss;
  if (b.gone || b.hp <= 0) {
    s.beasts.splice(i, 1); R.bossAt = s.t + 3 * DAY;
    let total = 0; for (const k in b.hit) total += b.hit[k];
    const units = raidUnits(b);                        // ปาร์ตี้นับเป็นหน่วยเดียว: สมาชิกทุกคนได้อันดับและส่วนแบ่งของปาร์ตี้
    for (const [pos, u] of units.entries()) {
      const share = u.d / Math.max(1, total); if (share < 0.05) continue;
      const gems = [3, 2, 1][pos] || 0, ren = [3, 2, 1][pos] || 0, top = u.ms.reduce((a, n) => ((b.hit[n] || 0) > (b.hit[a] || 0) ? n : a), u.ms[0]);
      for (const k of u.ms) {
      const nat = s.nations[k]; if (!nat || !((b.hit[k] || 0) >= total * 0.01)) continue;      // ต้องลงมือเองอย่างน้อย 1% ของดาเมจทั้งหมด (กันเกาะปาร์ตี้)
      if (pos === 0 && k === top) grandBoss(s, api, nat);
      const g = 500 + Math.round(100 * b.lvl * (b.hit[k] || 0) / Math.max(1, total)); nat.gold += g; nat["s" + nat.id] += 3; nat.bossKills = (nat.bossKills || 0) + 1; nat.gems = (nat.gems || 0) + gems; nat.renown = (nat.renown || 0) + ren;
      api.news(s, nat, "boss", `${def.name}ถูกปราบแล้ว ${u.ms.length > 1 ? "ปาร์ตี้ของเรา" : "เรา"}ได้อันดับ ${pos + 1} จาก ${units.length} ทำความเสียหาย ${Math.round(share * 100)}% ได้ทอง ${g} ของประจำสาย 3${gems ? ` อัญมณี ${gems} เม็ด และบารมี ${ren}` : ""}`, b.x, b.y, "ปราบบอสโลกสำเร็จ", "good");
      }
    }
    for (const o of s.nations) if (o.player && !(b.hit[o.id] > 0)) api.news(s, o, "boss", `${def.name}ถูกประเทศอื่นปราบไปแล้ว`, b.x, b.y, "บอสโลกถูกปราบ", "good");
    return;
  }
  raidPhase(s, api, b);
  if (s.t > b.until && s.t >= b.hold) { s.beasts.splice(i, 1); R.bossAt = s.t + 3 * DAY; for (const o of s.nations) if (o.player) api.news(s, o, "boss", `${def.name}จากไปแล้วโดยไม่มีใครปราบได้`, b.x, b.y, "บอสโลกจากไป", "bad"); return; }
  if ((s.t + b.id * 7) % 60 !== 0) return;
  // ประเทศที่ไม่มีผู้เล่นเข้าช่วยเมื่อมีผู้เล่นเปิดศึกแล้ว
  if (Object.keys(b.hit).length) for (const o of s.nations) if (!o.player && o.troops >= 2 && !b.aid[o.id]) b.aid[o.id] = 1;
  for (const k in b.aid) {
    const nat = s.nations[k]; if (nat.troops < 1) continue;
    const d = Math.min(b.hp, nat.troops * 7 * PATHS[nat.id].unit.power * vetBonus(nat) * warMul(nat));
    b.hp -= d; b.hit[k] = (b.hit[k] || 0) + d;
    if (api.rand(s) < 0.04) { nat.troops--; api.news(s, nat, "boss", `${PATHS[nat.id].unit.name} 1 หน่วยล้มในการสู้กับ${def.name}`, b.x, b.y, "เสียหน่วยพิเศษ", "bad"); }
    if (b.hp <= 0) { b.hp = 0; b.gone = true; break; }
  }
}

/* ---------- คำสั่งของผู้เล่น ---------- */
export function realmCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error }), R = s.realm;
  switch (cmd.type) {
    case "upgrade": {
      const b = s.buildings[cmd.building];
      if (!b || b.nation !== nat.id || !UPGRADABLE[b.type]) return fail("อัปเกรดสิ่งก่อสร้างนี้ไม่ได้");
      const k = lv(b); if (k >= 3) return fail("ระดับสูงสุดแล้ว");
      if (k === 2 && !knows(nat, "architecture")) return fail(`ระดับ 3 ต้องค้นคว้า "${TECH.architecture.name}" ก่อน`);
      const c = upCost(b);
      { const e = payBlock(nat, c, cmd.buy); if (e) return fail(e); }      // cmd.buy: ซื้อไม้/หินที่ขาดด้วยทอง (treasury.js)
      if (cmd.buy) buyShort(nat, c);
      upgrade(s, nat, b, c);
      return { ok: true, lv: b.lv };
    }
    case "cityUp": {                                  // เลื่อนระดับเมือง: เป้าหมายของขั้นปัจจุบันต้องครบทุกข้อ
      if (clv(nat) >= CITY.length) return fail(`เป็น${cityName(nat)}แล้ว ถึงขั้นสูงสุด`);
      const left = cityGoals(s, nat).filter(g => !g.done);
      if (left.length) return fail(`ยังขาด: ${left.map(g => `${g.desc} (${g.cur}/${g.goal})`).join(" · ")}`);
      cityUp(s, api, nat);
      return { ok: true, clv: nat.clv, name: cityName(nat) };
    }
    case "study": if (!TECH[cmd.tech] || nat.tech[cmd.tech]) return fail("เลือกวิทยาการไม่ถูกต้อง"); nat.study = cmd.tech; return { ok: true };
    case "appoint": {
      if (!OFFICES[cmd.post]) return fail("ไม่มีตำแหน่งนี้");
      if (!cmd.person) { delete nat.office[cmd.post]; return { ok: true }; }
      const p = s.people.find(q => q.id === cmd.person);
      if (!p || !p.alive || p.nation !== nat.id || p.undead) return fail("ไม่ใช่ประชากรของคุณ");
      if ((s.t - p.born) / YEAR < 16) return fail("ยังเด็กเกินไป");
      for (const k in nat.office) if (nat.office[k] === p.id) delete nat.office[k];
      nat.office[cmd.post] = p.id; p.mood = Math.min(100, p.mood + 15);
      return { ok: true };
    }
    case "pathUp": {                                  // อัปเกรดขั้นสาย ทีละขั้นหรือหลายขั้นเท่าที่ทองพอ
      if (plv(nat) >= PATH_MAX) return fail("ขั้นสายเต็ม 100 แล้ว");
      let n = Math.max(1, Math.min(10, Math.floor(Number(cmd.n) || 1))), did = 0;
      while (n-- > 0 && plv(nat) < PATH_MAX && nat.gold >= pathCost(plv(nat) + 1)) { nat.gold -= pathCost(plv(nat) + 1); nat.plv = plv(nat) + 1; did++; }
      if (!did) return fail(`ทองไม่พอ ต้องใช้ ${pathCost(plv(nat) + 1)} ทอง`);
      if (nat.player && Math.floor(nat.plv / 10) > Math.floor((nat.plv - did) / 10)) api.news(s, nat, "quest", `สายของเราถึงขั้น ${nat.plv} ได้ฉายา "${PATH_TIERS[Math.floor(nat.plv / 10)]}" ค่ายเก็บหน่วยพิเศษได้เพิ่ม 1`, nat.cx, nat.cy, "ขั้นสายสูงขึ้น", "good");
      return { ok: true, lv: nat.plv, n: did };
    }
    case "rebel": {                                   // เมืองขึ้นกู้เอกราช
      const lord = R.lord[nat.id]; if (lord < 0) return fail("ไม่ได้เป็นเมืองขึ้นของใคร");
      if (nat.troops < 3 || nat.gold < 100) return fail("ต้องมีหน่วยพิเศษ 3 หน่วยและทอง 100");
      nat.troops -= 2; nat.gold -= 100; R.lord[nat.id] = -1; relate(s, nat.id, lord, -20, "กู้เอกราช"); moodAll(s, nat, 10);
      api.news(s, s.nations[lord], "war", `${nat.name}ลุกขึ้นกู้เอกราชสำเร็จ ไม่เป็นเมืองขึ้นของเราแล้ว`, nat.cx, nat.cy, "เมืองขึ้นแข็งเมือง", "bad");
      return { ok: true };
    }
    case "wbParty": {                                 // ปาร์ตี้เรดบอสโลก: make = ตั้งปาร์ตี้ · join = เข้าปาร์ตี้ของ cmd.lead · leave = ออก · kick = หัวหน้าเชิญออก (cmd.who)
      const b = s.beasts.find(q => q.world && q.dg === undefined && !q.gone && !q.gate); if (!b) return fail("ตอนนี้ไม่มีบอสโลก");
      if (!nat.player) return fail("เฉพาะผู้เล่น");
      const P = b.pty || (b.pty = []), mine = ptyOf(b, nat.id), tell = (g, text) => { for (const n of g) if (n !== nat.id && s.nations[n]) api.news(s, s.nations[n], "boss", text, b.x, b.y, "ปาร์ตี้เรด", "good"); };
      if (cmd.op === "make") { if (mine) return fail("อยู่ในปาร์ตี้แล้ว"); P.push([nat.id]); return { ok: true }; }
      if (cmd.op === "join") {
        const g = P.find(q => q[0] === (cmd.lead | 0)); if (!g) return fail("ไม่พบปาร์ตี้นี้"); if (mine === g) return fail("อยู่ในปาร์ตี้นี้แล้ว");
        if (g.length >= WB_PTY) return fail(`ปาร์ตี้เต็มแล้ว (${WB_PTY} คน)`);
        if (mine) { mine.splice(mine.indexOf(nat.id), 1); if (!mine.length) P.splice(P.indexOf(mine), 1); }
        g.push(nat.id); tell(g, `${nat.name}เข้าร่วมปาร์ตี้เรดบอสโลก (${g.length}/${WB_PTY})`); return { ok: true };
      }
      if (cmd.op === "leave") { if (!mine) return fail("ยังไม่ได้อยู่ในปาร์ตี้"); mine.splice(mine.indexOf(nat.id), 1); if (!mine.length) P.splice(P.indexOf(mine), 1); else tell(mine, `${nat.name}ออกจากปาร์ตี้เรด`); return { ok: true }; }
      if (cmd.op === "kick") {
        const who = cmd.who | 0; if (!mine || mine[0] !== nat.id) return fail("เฉพาะหัวหน้าปาร์ตี้"); if (who === nat.id || !mine.includes(who)) return fail("ไม่ได้อยู่ในปาร์ตี้");
        mine.splice(mine.indexOf(who), 1); if (s.nations[who]) api.news(s, s.nations[who], "boss", `ถูกเชิญออกจากปาร์ตี้เรดของ${nat.name}`, b.x, b.y, "ปาร์ตี้เรด", "bad"); return { ok: true };
      }
      return fail("คำสั่งไม่ถูกต้อง");
    }
    case "bossAid": {
      const b = s.beasts.find(q => q.world && q.dg === undefined && !q.gone); if (!b) return fail("ตอนนี้ไม่มีบอสโลก");
      if (nat.troops < 1) return fail("ยังไม่มีหน่วยพิเศษ");
      if (b.aid[nat.id]) { delete b.aid[nat.id]; return { ok: true, on: false }; }
      b.aid[nat.id] = 1; return { ok: true, on: true };
    }
  }
  return loyCommand(s, nat, cmd, api) || diploCommand(s, nat, cmd, api);
}
