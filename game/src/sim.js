// ระบบจำลองโลก: ประชากร อาหาร ไม้ บ้าน ไร่ การเกิดและตาย
// ไม่แตะ DOM และสุ่มจากรหัสโลกเท่านั้น เพื่อย้ายไปรันบนเซิร์ฟเวอร์ได้ภายหลัง
import { terr } from "./terr.js";
import { runeCommand } from "./bossrune.js";
import { hunterCommand, stepHunters, inheritRank, hRank } from "./hunters.js";
import { frontier, stepFrontier, dailyFrontier, townLimit, TOWN_RADIUS } from "./frontier.js";
export const RAZE = { reach: 64, r: 9.5, back: 0.5, days: 15, maxBack: 20000, wood: 50 };   // ลำแสงเพลิงร่างราชันย์มังกร: ระยะจากตัว · รัศมีต่อจุด · ภูเขางอกคืน 50% ใน 15–30 วัน · ซ่อมซากใช้ไม้ 50
import { CFG, NATIONS, SEASONS, TRAITS, BUILD, POLICIES, JOBS, CLASSES, PATHS, CURSE_COOLDOWN, TECH, counter } from "./config.js";
import { T, passable, buildable } from "./world.js";
import { steward, nextBuild, dailyBrain } from "./brain.js";
import { dailyClimate, skyWalk } from "./climate.js";
import { tread, dailyPaths } from "./paths.js";
import { stepFires, stepFirefighter, dailyFire, hourlyFire, startFire, isFlammable, fireName } from "./fire.js";
import { goAway, comeBack, awayCount } from "./away.js";
import { dailyForest, plantSpot, plant, FOREST } from "./forest.js";
import { dailyWall } from "./wall.js";
import { stepParty, partyCommand, antStart } from "./party.js";
import { fenceAt, batter } from "./fence.js";
import { dailyRegion, regionCommand } from "./region.js";
import { grand, stepGrand, dailyGrand, grandCommand } from "./grand.js";
import { peril, stepPeril, dailyPeril, perilCommand, emOpen } from "./peril.js";
import { stepMeteor, meteorCommand } from "./meteor.js";
import { dailySiege, siegeCommand } from "./siege.js";
import { stepCivic, dailyCivic, civicCommand, civicWalk } from "./civic.js";
import { wound as woundP } from "./war.js";
import { stepCorps, dailyCorps, corpsCommand } from "./corps.js";
import { stepAssault, mend, warCommand, dailyTowns, ambush, dailyWorks, armCommand, gearFix } from "./war.js";
import { stepSaga, dailySaga, sagaCommand, band, unfaith } from "./saga.js";
import { retire } from "./retire.js";
import { mergeBuildings } from "./merge.js";
import { hasZone, zoneSpot, spaced, paintZone } from "./zone.js";
import { stepPlague, PLAGUE } from "./plague.js";
import { reserve, unreserve, taken } from "./reserve.js";
import { traitWork, prefJob, brave } from "./traits.js";
import { rollEvents, stepBeasts, castCurse, sendTroops, landTroops, news, spawnBeasts } from "./events.js";
import { maxHp as bldMax, raidPylon } from "./realm.js";
import { initSociety, dailySociety, stepSociety, socCommand, personWork, happyBirth, allied, takeUnits, relate, assignHomes } from "./society.js";
import { weekStart, weekCommand, wkFarm } from "./weekly.js";
import { seasonStart, seasonCommand } from "./season.js";
import { marketCommand } from "./market.js";
import { cwarCommand, stepCwar, cwOpen } from "./cwar.js";
import { initRealm, migrateRealm, stepRealm, dailyRealm, realmCommand, recountCap, troopCap, campsOn, HIRE_K, farmMul, knows, rulerRank, rankNeed, bound, win, mendB, wreck } from "./realm.js";
import { stepRequests, dailyRequests, requestCommand } from "./requests.js";
import { initEconomy, stepEconomy, dailyEconomy, econCommand, econWork, econBirth, placeRule, hasMarket } from "./economy.js";
import { payBlock, buyShort, aiCanBuy, refundOf, blockSite, siteBlocked, clearBlocks, BLOCK_DAYS } from "./treasury.js";
import { NAVAL, stepNavy, dailyNavy, navalCommand, shipJob, shipWork, hasPort, seaAttack } from "./naval.js";
import { dailyRoads } from "./airoads.js";
import { stepArmy, dailyArmy, soldierJob, armyCommand } from "./army.js";
import { FAUNA, stepFauna, dailyFauna, wantHerd, wantHunt, herdJob, huntJob, faunaDone, penArrive, leadStep } from "./fauna.js";

const DAY = CFG.DAY;
const NAME_A = ["กา", "ธี", "มา", "ศิ", "อร", "นา", "วี", "ภู", "ชา", "ริน", "เท", "สุ", "พิ", "ลา", "เม", "ไอ", "โซ", "เค"];
const NAME_B = ["รัน", "ดา", "วิน", "ริส", "นา", "โร", "ธร", "ยา", "เลน", "มิน", "ทัส", "เรีย", "ดอน", "ลิน", "ฟา", "ซัน"];

export function clock(t) {
  const day = Math.floor(t / DAY), perYear = CFG.DAYS_PER_SEASON * 4;
  const m = t % DAY;
  return {
    day, year: Math.floor(day / perYear) + 1,
    season: Math.floor((day % perYear) / CFG.DAYS_PER_SEASON),
    dayOfYear: (day % perYear) + 1,
    hour: Math.floor(m / 60), minute: m % 60,
  };
}
export const ageYears = (s, p) => (s.t - p.born) / (DAY * CFG.DAYS_PER_SEASON * 4);
export const isNight = hour => hour >= 21 || hour < 5;

function rand(s) {
  let a = (s.rng = (s.rng + 0x6d2b79f5) | 0);
  a = Math.imul(a ^ (a >>> 15), a | 1);
  a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
}
const pick = (s, arr) => arr[Math.floor(rand(s) * arr.length)];

const hyp = (x, y) => Math.sqrt(x * x + y * y);   // ไม่ใช้ Math.hypot เพราะแต่ละเบราว์เซอร์ปัดเศษไม่เท่ากัน โลกของผู้เล่นจะคลาดกัน
export function createSim(world, opt = {}) {
  const n = world.n;
  if (!world.base) world.base = world.tile.slice();     // ชนิดพื้นตอนสร้างโลก ใช้ตอนเริ่มฤดูกาลใหม่
  if (!world.land) {                                   // สรุปค่าพื้นที่ระบบเมืองใช้เป็นไบต์เดียว (bit1 = ตั้งเมืองได้ · bit2 = ชื้นปลูกป่าได้ · bit4 = ชื้นมาก) เซิร์ฟเวอร์จะได้ทิ้งตาราง elev/temp/moist ไปประหยัดหน่วยความจำ
    const L = world.land = new Uint8Array(n * n), E = world.elev, H = world.temp, M = world.moist;
    for (let i = 0; i < n * n; i++) L[i] = (E[i] > CFG.SEA + 0.02 && E[i] < 0.62 && H[i] > 0.24 ? 1 : 0) | (M[i] > 0.3 ? 2 : 0) | (M[i] > 0.5 ? 4 : 0);
  }
  const s = {
    world, t: opt.t || 6 * 60, rng: opt.rng || world.seed ^ 0x51f15e, nextId: opt.nextId || 1,
    people: [], buildings: [], nations: [], log: [], dirty: [], events: [], news: [], beasts: [],
    bgrid: new Int32Array(n * n).fill(-1),
    forestHp: new Uint8Array(n * n).fill(CFG.FOREST_HP),
    // พื้นที่ทำงานของ A*
    _g: new Float32Array(n * n), _from: new Int32Array(n * n), _stamp: new Uint32Array(n * n), _gen: 0,
  };
  const yearMin = DAY * CFG.DAYS_PER_SEASON * 4;
  NATIONS.forEach((def, id) => {
    const [cx, cy] = world.caps[id];
    const nat = {
      id, name: def.name, color: def.color, cx, cy,
      food: CFG.START_FOOD, wood: CFG.START_WOOD, popCap: CFG.CAPITAL_CAP,
      jc: { farm: 0, forage: 0, wood: 0, build: 0, post: 0, plant: 0 }, pop: 0, adults: 0, foodDays: 9,
      births: 0, deaths: 0, capital: null, policy: "balanced", autoBuild: true,
      plague: 0, drought: 0, festival: 0, frost: 0, fear: 0, curseAt: 0, troops: 0, player: false, online: false,
    };
    s.nations.push(nat);
    nat.capital = addBuilding(s, "capital", id, cx, cy);
    if (opt.fresh) { nat.dormant = true; nat.food = 0; nat.wood = 0; }       // โลกใหม่: สายที่ยังไม่มีใครเลือกยังไม่เกิด
    for (let i = 0; i < (opt.fresh ? 0 : CFG.START_POP); i++) {
      const age = 16 + rand(s) * 14;
      addPerson(s, id, cx + 0.5, cy + 0.5, i % 2 ? "M" : "F", s.t - age * yearMin, 0, 0);
    }
    refreshStats(s, nat);
  });
  initEconomy(s); initSociety(s); initRealm(s); assignHomes(s);
  if (opt.fresh) s.realm.fresh = 1;
  peril(s); frontier(s); grand(s);                                       // สร้างจุดยุทธศาสตร์และดันเจี้ยนตั้งแต่เกิดโลก (เดิมสร้างตอนถูกเรียกครั้งแรก ทำให้เครื่องผู้เล่นกับเซิร์ฟเวอร์ได้ไม่ตรงกัน)
  return s;
}
// ปลุกประเทศที่เพิ่งมีผู้เล่นเลือก: สุ่มจุดเกิดบนแผ่นดินที่อยู่ได้ ห่างจากประเทศอื่น เริ่มจากศูนย์ มีผู้บุกเบิกไม่กี่คน
export function awaken(s, nat) {
  const w = s.world, n = w.n, SEA = CFG.SEA, awake = s.nations.filter(o => !o.dormant && o.id !== nat.id), F = s.realm && s.realm.fr, marks = F ? [...(F.dungeons || []), ...(F.points || [])] : [];
  const ok = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const i = (y + dy) * n + x + dx; if (!passable(w.tile[i]) || (s.bgrid[i] >= 0 && s.buildings[s.bgrid[i]].nation !== nat.id)) return false; } return buildable(w.tile[y * n + x]); };
  let cand = [];
  const woods = (cx, cy) => { let c = 0; for (let y = cy - 15; y <= cy + 15; y += 3) for (let x = cx - 15; x <= cx + 15; x += 3) if (w.tile[y * n + x] === T.FOREST) c++; return c; };
  for (const gap of [330, 280, 230, 180, 130, 90, 60, 0]) {          // เมืองผู้เล่นเกิดห่างกันให้มากที่สุดเท่าที่แผ่นดินเอื้อ และต้องมีป่าใกล้พอให้ตัดไม้
    for (let y = 40; y < n - 40; y += 5) for (let x = 40; x < n - 40; x += 5) {
      const i = y * n + x; if (!(w.land[i] & 1) || !ok(x, y) || (gap > 0 && woods(x, y) < 8)) continue;
      if (awake.some(o => hyp(o.cx - x, o.cy - y) < gap) || marks.some(m => hyp(m.x - x, m.y - y) < 14)) continue;
      cand.push(i);
    }
    if (cand.length) break;
  }
  const b = nat.capital, i = cand.length ? cand[Math.floor(rand(s) * cand.length)] : b.y * n + b.x, x = i % n, y = (i / n) | 0;
  s.bgrid[b.y * n + b.x] = -1; b.x = x; b.y = y; s.bgrid[i] = b.id; nat.cx = x; nat.cy = y;
  nat.dormant = false; nat.food = 80; nat.wood = 60; nat.stone = Math.max(nat.stone || 0, 40); nat.bornAt = s.t;
  const k = PATHS[nat.id].noBirth ? 4 : 3, year = DAY * CFG.DAYS_PER_SEASON * 4;
  for (let j = 0; j < k; j++) addPerson(s, nat.id, x + 0.5, y + 1.5, j % 2 ? "M" : "F", s.t - (18 + rand(s) * 8) * year, 0, 0);
  refreshStats(s, nat); assignHomes(s);
  for (const o of s.nations) if (o.player && o.id !== nat.id && !o.dormant) news(s, o, "quest", `${nat.name}ถือกำเนิดขึ้นบนแผ่นดินนี้แล้ว`, x, y, "ประเทศใหม่", "");
}
// ผู้อพยพ: โลกใหม่ ประชากรเดินทางมาสมทบเองเรื่อย ๆ ตราบที่มีบ้านและอาหาร (สายเงาไม่มี ต้องสกัดเงาเอง)
function migrants(s) {
  const hour = Math.floor(s.t / 60), year = DAY * CFG.DAYS_PER_SEASON * 4;
  for (const nat of s.nations) {
    if (nat.dormant || PATHS[nat.id].noBirth || nat.pop >= nat.popCap || nat.food < 10) continue;
    const every = nat.pop < 12 ? 4 : nat.pop < 30 ? 10 : 24; if ((hour + nat.id) % every) continue;
    const p = addPerson(s, nat.id, nat.cx + 0.5, nat.cy + 1.5, rand(s) < 0.5 ? "M" : "F", s.t - (16 + rand(s) * 14) * year, 0, 0);
    nat.pop++; logEvent(s, nat.id, `${p.name} อพยพมาอยู่ด้วย`);
  }
}

function addBuilding(s, type, nation, x, y) {
  const b = { id: s.buildings.length, type, kind: type, nation, x, y, progress: 0, growth: 0, worker: 0, gone: false };
  s.buildings.push(b);
  s.bgrid[y * s.world.n + x] = b.id;
  return b;
}

function addPerson(s, nation, x, y, sex, born, mother, father) {
  const p = {
    id: s.nextId++, nation, name: pick(s, NAME_A) + pick(s, NAME_B), sex, born, x, y,
    state: "idle", job: null, path: null, pi: 0, target: -1, bld: -1, workLeft: 0, wait: 0,
    carry: null, rate: 1, fixed: null, order: -1, hunger: 0, home: -1, mood: 60, trait: Math.floor(rand(s) * TRAITS.length),
    mother, father, spouse: 0, pregnantUntil: 0, alive: true, cause: "",
    // ช่องเสริมประกาศไว้ครบทุกคนตามลำดับเดียวกัน: ทุกคนมีรูปแบบข้อมูลเดียวกัน ตัวจำลองจึงอ่านค่าได้เร็ว (undefined ไม่ถูกบันทึกลงเซฟ)
    thirst: undefined, hr: undefined, rsv: undefined, wl: undefined, acc: undefined, glad: undefined, eve: undefined, plaza: undefined, fireB: undefined, sick: undefined, inc: undefined, plg: undefined, imm: undefined, sea: undefined, ani: undefined, sol: undefined, solP: undefined,
  };
  s.people.push(p);
  return p;
}

function logEvent(s, nation, text) {
  s.log.push({ t: s.t, nation, text });
  if (s.log.length > 200) s.log.shift();
}

function setJob(s, p, job) {
  const jc = s.nations[p.nation].jc;
  if (p.rsv >= 0) unreserve(s, p);               // เปลี่ยนหรือเลิกงาน: คืนช่องที่จองไว้ (reserve.js)
  if (p.job) jc[p.job] = (jc[p.job] || 0) - 1;
  p.job = job;
  if (job) jc[job] = (jc[job] || 0) + 1;      // เซฟเก่าไม่มีช่องงานใหม่ (เช่น plant) ก็นับต่อได้
}
function releaseWork(s, p) {
  if (p.bld >= 0) { const b = s.buildings[p.bld]; if (b.worker === p.id) b.worker = 0; p.bld = -1; }
  setJob(s, p, null);
  p.path = null;
}

function refreshStats(s, nat) {
  let pop = 0, adults = 0;
  for (const p of s.people) if (p.alive && p.nation === nat.id && !p.undead) { pop++; if (ageYears(s, p) >= CFG.ADULT_AGE) adults++; }
  nat.pop = pop; nat.adults = adults; nat.foodDays = PATHS[nat.id].eat > 0 ? (nat.food + (nat.bread || 0) * 2) / (Math.max(1, pop) * 3 * PATHS[nat.id].eat) : 99;
}

/* ---------- ค้นหาช่องและเส้นทาง ---------- */
// ไล่วงแหวนสี่เหลี่ยมออกจากจุดศูนย์กลาง คืนช่องสุ่มหนึ่งช่องจากวงแรกที่มีช่องผ่านเงื่อนไข
function ringSearch(s, cx, cy, minR, maxR, pred) {
  const n = s.world.n, found = [];
  for (let r = minR; r <= maxR; r++) {
    for (let d = -r; d <= r; d++) {
      const pts = r === 0 ? [[cx, cy]] : [[cx + d, cy - r], [cx + d, cy + r], [cx - r, cy + d], [cx + r, cy + d]];
      for (const [x, y] of pts) {
        if (x < 0 || y < 0 || x >= n || y >= n) continue;
        const i = y * n + x;
        if (pred(i, x, y)) found.push(i);
      }
      if (r === 0) break;
    }
    if (found.length) return pick(s, found);
  }
  return -1;
}

function astar(s, sx, sy, tx, ty, cap = 6000) {
  const n = s.world.n, tile = s.world.tile, start = sy * n + sx, goal = ty * n + tx;
  if (start === goal) return [];
  if (!passable(tile[goal])) return null;
  const g = s._g, from = s._from, stamp = s._stamp, gen = ++s._gen;
  const heap = [], hf = [];
  const push = (i, f) => {
    let k = heap.length; heap.push(i); hf.push(f);
    while (k > 0) { const pa = (k - 1) >> 1; if (hf[pa] <= f) break; heap[k] = heap[pa]; hf[k] = hf[pa]; k = pa; }
    heap[k] = i; hf[k] = f;
  };
  const pop = () => {
    const top = heap[0], li = heap.pop(), lf = hf.pop(), len = heap.length;
    if (len) {
      let k = 0;
      for (;;) {
        let c = 2 * k + 1; if (c >= len) break;
        if (c + 1 < len && hf[c + 1] < hf[c]) c++;
        if (hf[c] >= lf) break;
        heap[k] = heap[c]; hf[k] = hf[c]; k = c;
      }
      heap[k] = li; hf[k] = lf;
    }
    return top;
  };
  const h = i => { const dx = Math.abs(i % n - tx), dy = Math.abs(((i / n) | 0) - ty); return Math.max(dx, dy) + 0.41 * Math.min(dx, dy); };
  g[start] = 0; stamp[start] = gen; from[start] = -1; push(start, h(start));
  let seen = 0;
  while (heap.length && seen++ < cap) {
    const cur = pop();
    if (cur === goal) {
      const path = [];
      for (let i = goal; i !== start; i = from[i]) path.push(i);
      return path.reverse();
    }
    const cx = cur % n, cy = (cur / n) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x >= n || y >= n) continue;
      const ni = y * n + x;
      if (!passable(tile[ni])) continue;
      const ng = g[cur] + (dx && dy ? 1.41 : 1);
      if (stamp[ni] === gen && ng >= g[ni]) continue;
      g[ni] = ng; stamp[ni] = gen; from[ni] = cur; push(ni, ng + h(ni));
    }
  }
  return null;
}

function goTo(s, p, ti, state, cap) {
  const n = s.world.n;
  const path = astar(s, Math.floor(p.x), Math.floor(p.y), ti % n, (ti / n) | 0, cap);
  if (!path) return false;
  p.path = path; p.pi = 0; p.target = ti; p.state = state;
  return true;
}
function follow(s, p, mul = 1) {
  if (!p.path) return true;
  const n = s.world.n;
  let sp = CFG.WALK * PATHS[p.nation].walk * mul * (p.mount ? 1.5 : 1) * civicWalk(s, p) * skyWalk(s, p.nation);
  while (sp > 0 && p.pi < p.path.length) {
    const i = p.path[p.pi], tx = i % n + 0.5, ty = ((i / n) | 0) + 0.5;
    if (s.bgrid[i] >= 0) { const f = fenceAt(s, i, p.nation); if (f) { if (s.t % 10 === 0) batter(s, f, p.cls ? 14 : 2); return false; } }
    const dx = tx - p.x, dy = ty - p.y, d = hyp(dx, dy);
    if (d <= sp) { p.x = tx; p.y = ty; sp -= d; p.pi++; tread(s, p, i); }
    else { p.x += dx / d * sp; p.y += dy / d * sp; sp = 0; }
  }
  return p.pi >= p.path.length;
}

/* ---------- การเลือกงาน ---------- */
// ไซต์ก่อสร้างที่ยังทำต่อได้ · ไซต์ใหม่เกิดจาก addBuilding เท่านั้นและไม่มีการลบอาคารออกจากรายการ
// จึงจำรายการ "เคยเป็นไซต์" ไว้ตามความยาวของรายการอาคาร แล้วกรองสถานะจริงทุกครั้ง (ลำดับเหมือนเดิม ผลเหมือนเดิม แต่ไม่ต้องไล่อาคารทั้งเมือง)
const SITES = new WeakMap();
function liveSites(s, nat) {
  let c = SITES.get(s.buildings);
  if (!c || c.n !== s.buildings.length) { const from = c ? c.n : 0, list = c ? c.list.filter(b => b.type === "site") : []; for (let i = from; i < s.buildings.length; i++) if (s.buildings[i].type === "site") list.push(s.buildings[i]); c = { n: s.buildings.length, list }; SITES.set(s.buildings, c); }
  return c.list.filter(b => b.nation === nat.id && b.type === "site" && !b.broken);
}

// จุดส่งของที่ใกล้ที่สุด: เมืองหลวงหรือโกดัง
function dropTile(s, p) {
  const nat = s.nations[p.nation], n = s.world.n;
  let bx = nat.cx, by = nat.cy, bd = hyp(p.x - nat.cx, p.y - nat.cy);
  for (const b of s.buildings) {
    if (b.nation !== nat.id || b.type !== "store") continue;
    const d = hyp(p.x - b.x, p.y - b.y);
    if (d < bd) { bd = d; bx = b.x; by = b.y; }
  }
  return by * n + bx;
}
export function inTerritory(s, nat, x, y) {
  if (hyp(x - nat.cx, y - nat.cy) <= terr(nat)) return true;
  return s.buildings.some(b => b.nation === nat.id && b.type === "store" && hyp(x - b.x, y - b.y) <= (b.town ? TOWN_RADIUS : CFG.STORE_RADIUS));
}

// ช่องบ้านของคนนี้ (ไม่มีบ้านก็อาศัยเมืองหลวง)
export function homeTile(s, p) {
  const nat = s.nations[p.nation], b = s.buildings[p.home], n = s.world.n;
  return b && b.type === "house" && b.nation === p.nation ? b.y * n + b.x : nat.cy * n + nat.cx;
}
const SOCIAL = { market: 1, well: 1, healer: 1, smith: 1, store: 1 };
// เดินเล่น: ไปตลาด บ่อน้ำ ลานหน้าเมือง กลับบ้าน หรือเดินแถวนั้น แล้วยืนคุยพักหนึ่ง
function stroll(s, p, nat, far) {
  const n = s.world.n, r = rand(s);
  let x = Math.floor(p.x), y = Math.floor(p.y), rad = far ? 6 : 3;
  if (r < 0.45) {
    const spots = s.buildings.filter(b => b.nation === nat.id && SOCIAL[b.type]);
    const b = spots.length && rand(s) < 0.8 ? pick(s, spots) : null;
    if (b) { x = b.x; y = b.y + 1; } else { x = nat.cx; y = nat.cy + 3; }
    rad = 2;
  } else if (r < 0.65) { const h = homeTile(s, p); x = h % n; y = ((h / n) | 0) + 1; rad = 2; }
  const i = ringSearch(s, x, y, 0, rad, (i, tx, ty) => passable(s.world.tile[i]) && s.bgrid[i] < 0 && (rand(s) < 0.4 || tx === x && ty === y));
  if (i < 0 || !goTo(s, p, i, "stroll", 900)) { p.wait = 20; return; }
}
// ช่วงเย็น (17:00–20:00): ผู้ใหญ่ที่ว่างงานบางคนไปเที่ยวลานหน้าเมืองหลวง หรือโรงเตี๊ยมถ้ามี แล้วกลับบ้านนอนตามปกติ
// คนละไม่เกินหนึ่งรอบต่อเย็น (p.eve = วันที่ไปแล้ว) เลือกจากเลขประจำตัวกับวันที่ ปกติราว 1 ใน 3 วันฉลองราว 2 ใน 3
// แทนการเดินเล่นที่จะเกิดอยู่แล้ว จึงไม่เพิ่มการหาเส้นทาง คืน true เมื่อออกเดินไปแล้ว
function evening(s, p, nat) {
  const day = Math.floor(s.t / DAY); if (p.eve === day) return false;
  const roll = (Math.imul(p.id, 2654435761) + Math.imul(day + 1, 40503)) >>> 0, fest = (nat.festival || 0) > s.t;
  if (roll % 3 !== 0 && !(fest && roll % 3 === 1)) return false;
  p.eve = day;
  const taverns = s.buildings.filter(b => b.nation === nat.id && b.type === "tavern" && !b.broken), b = taverns.length ? taverns[roll % taverns.length] : null;
  const x = b ? b.x : nat.cx, y = b ? b.y + 1 : nat.cy + 3;
  const i = ringSearch(s, x, y, 0, 3, (i, tx, ty) => passable(s.world.tile[i]) && s.bgrid[i] < 0 && (rand(s) < 0.35 || (tx === x && ty === y)));
  if (i < 0 || !goTo(s, p, i, "stroll", 900)) return false;
  p.plaza = 1;
  return true;
}
// อาคารเศรษฐกิจที่ยังไม่มีคนประจำ
const POSTS = { quarry: 1, mine: 1, smith: 1, healer: 1, market: 1, bakery: 1, academy: 1 };
function postJob(s, p, nat) {
  if (nat.jc.post >= Math.max(1, nat.adults * 0.35)) return false;
  const n = s.world.n, b = s.buildings.find(q => q.nation === nat.id && POSTS[q.type] && !q.worker && !q.broken);
  if (!b || !goTo(s, p, b.y * n + b.x, "go")) return false;
  setJob(s, p, "post"); p.bld = b.id; b.worker = p.id;
  return true;
}
// ผู้บุกรุกเข้ามาใกล้: ชาวบ้านที่มีอาชีพสายต่อสู้ออกไปตั้งรับ
function flee(s, p, nat) {
  for (const b of s.beasts) {
    if (b.gone || b.hp <= 0 || b.from === p.nation || b.world || b.dg !== undefined || Math.abs(b.x - p.x) > 5 || Math.abs(b.y - p.y) > 5) continue;
    if (hyp(p.x - nat.cx - 0.5, p.y - nat.cy - 0.5) < 3) return false;      // ถึงเมืองแล้ว ไม่มีที่ให้หนีต่อ
    releaseWork(s, p); p.carry = null;
    return goTo(s, p, nat.cy * s.world.n + nat.cx, "flee", 2500);
  }
  return false;
}
function defendJob(s, p, nat) {
  if (!p.cls || p.cls === "healer" || s.beasts.length === 0) return false;
  const b = s.beasts.find(q => q.target === nat.id && !q.gone && q.hp > 0 && hyp(q.x - nat.cx, q.y - nat.cy) < 14);
  if (!b) return false;
  const i = ringSearch(s, Math.floor(b.x), Math.floor(b.y), 1, 3, i => passable(s.world.tile[i]));
  if (i < 0 || !goTo(s, p, i, "defend", 1500)) return false;
  return true;
}

// ความสำคัญของกลุ่มงาน (แนวคิดจาก gonna5 GOVERN): ผู้เล่นตั้งแต่ละกลุ่มเป็น ต่ำ/ปกติ/สูง · คูณสัดส่วนคนและเกณฑ์ของที่อยากมี
export const PRIO_GROUPS = { food: "อาหาร", wood: "ไม้", build: "ก่อสร้าง", post: "ประจำอาคาร" };
export const PRIO_NAMES = ["ต่ำ", "ปกติ", "สูง"];
export const PRIO_STOP = -1, PRIO_STOP_NAME = "หยุด";      // หยุด: ไม่มีใครถูกส่งไปทำกลุ่มนี้ (ยกเว้นอาหารตอนอดอยาก เหลือไม่ถึง 2 วัน) · คนที่ผู้เล่นกำหนดงานรายคนยังทำต่อ
const PRIO_MUL = [0.5, 1, 2];
export const prioOf = (nat, k) => (nat.prio && nat.prio[k] !== undefined ? nat.prio[k] : 1);
const pm = (nat, k) => (prioOf(nat, k) < 0 ? 0 : PRIO_MUL[prioOf(nat, k)]);
function chooseJob(s, p, season) {
  const nat = s.nations[p.nation];
  if (p.carry) { if (!goTo(s, p, dropTile(s, p), "return")) p.wait = 30; return; }

  if (p.sick > s.t) { if (hyp(p.x - (homeTile(s, p) % s.world.n) - 0.5, p.y - ((homeTile(s, p) / s.world.n) | 0) - 0.5) > 2 && goTo(s, p, homeTile(s, p), "stroll", 1500)) return; p.wait = 120; return; }      // ป่วย พักอยู่บ้าน
  if (p.sol) { soldierJob(s, API, p, nat); return; }      // ทหารเกณฑ์ไม่ทำงานของชาวบ้าน (army.js)
  // ผู้บุกรุกค้างอยู่ใกล้เมือง: คนที่ผู้เล่นกำหนดงานไว้ทำงานต่อ ที่เหลือผลัดกันออกไปรับมือทีละหนึ่งในสาม (พลังป้องกันเมืองนับทุกคนอยู่แล้ว ไม่ขึ้นกับการเดินไปยืน)
  // เดิมทุกคนที่มีอาชีพวนไปหาผู้บุกรุกไม่หยุดจนกว่ามันจะตายหรือครบ 2 วัน เลยไม่มีใครตัดไม้ ทำไร่ หรือก่อสร้าง
  if (!p.fixed && (brave(p) || (p.id + Math.floor(s.t / 240)) % 3 === 0) && defendJob(s, p, nat)) return;      // นิสัยกล้าหาญ: ออกรับมือทุกรอบ
  if (p.fixed) {                                  // งานที่ผู้เล่นกำหนดให้รายคน
    if (p.fixed === "farm") { if (!farmJob(s, p, nat, season)) forageJob(s, p); }
    else if (p.fixed === "forage") forageJob(s, p);
    else if (p.fixed === "wood") woodJob(s, p);
    else if (p.fixed === "plant") { if (!plantJob(s, p, nat)) p.wait = 60; }
    else if (p.fixed === "post") { if (!postJob(s, p, nat)) stroll(s, p, nat); }
    else if (!buildJob(s, p, nat, true)) p.wait = 30;
    return;
  }
  { const pj = prefJob(s, p, nat, PATHS[nat.id].eat > 0);      // งานที่ชอบตามนิสัย (traits.js) ไม่ได้ก็ไปสูตรปกติ
    if (pj && (pj === "wood" ? woodJob(s, p) : pj === "food" ? foodJob(s, p, nat, season) : pj === "build" ? buildJob(s, p, nat, false) : postJob(s, p, nat))) return; }

  if (PATHS[nat.id].eat === 0) {                  // เผ่าที่ไม่กินอาหาร ไม่ต้องทำไร่หรือหาอาหาร
    if (prioOf(nat, "post") === 2 && postJob(s, p, nat)) return;
    if (shipJob(s, p, nat, API)) return;            // ช่างต่อเรือที่อู่ (naval.js)
    if (buildJob(s, p, nat, false)) return;
    if (wantHerd(s, nat) && herdJob(s, API, p, nat)) return;      // ต้อนสัตว์ป่าเข้าคอก (fauna.js)
    if (prioOf(nat, "post") === 1 && postJob(s, p, nat)) return;
    if (wantPlant(nat, Math.max(1, nat.adults)) && plantJob(s, p, nat)) return;
    if (nat.policy === "food" && pm(nat, "food")) return forageJob(s, p);      // สั่งหาอาหารได้ แม้ไม่ต้องกินเอง (เก็บไว้ขาย)
    if (nat.wood < Math.max(220, (60 + nat.pop * 4) * (nat.policy === "wood" ? 4 : 1)) * pm(nat, "wood")) return woodJob(s, p);
    if (prioOf(nat, "post") === 0 && postJob(s, p, nat)) return;
    if (nat.food < 200 && pm(nat, "food")) return forageJob(s, p);            // ว่างแล้วเก็บของป่าไว้ขายหรือเลี้ยงเมืองขึ้น
    if (nat.wood < 500 && pm(nat, "wood")) return woodJob(s, p);
    if (wantRock(nat) && rockJob(s, p)) return;
    return stroll(s, p, nat, true);
  }
  const adults = Math.max(1, nat.adults);
  let want = nat.foodDays < 2 ? 0.8 : nat.foodDays < 5 ? 0.55 : nat.foodDays < 10 ? 0.35 : 0.2;
  if (nat.policy === "food") want += 0.35;
  const autumn = season === 2 && nat.foodDays < 20;           // ใบไม้ร่วง: เร่งตุนเสบียงก่อนไร่หยุดหน้าหนาว
  if (autumn) want = Math.max(want, 0.6);
  const fp = pm(nat, "food"), wp = pm(nat, "wood"), post = prioOf(nat, "post");
  if (nat.foodDays >= 2) want = Math.min(0.85, want * fp);     // หยุด (fp = 0): ไม่มีใครหาอาหาร จนกว่าจะเหลือไม่ถึง 2 วัน     // อดอยากจริง (เหลือไม่ถึง 2 วัน) ไม่ลดคนหาอาหารแม้ตั้งต่ำ
  if (prioOf(nat, "build") === 2 && nat.foodDays >= 3 && buildJob(s, p, nat, false)) return;      // ก่อสร้างสำคัญสูง: สร้างก่อนหาอาหาร (ถ้าอาหารยังพอ)
  if (fp > 0 && wantHunt(s, nat) && huntJob(s, API, p, nat)) return;      // นายพรานล่าสัตว์ป่าเอาเนื้อ (fauna.js)
  if ((nat.jc.farm + nat.jc.forage) / adults < want) return foodJob(s, p, nat, season);
  if (post === 2 && postJob(s, p, nat)) return;
  if (shipJob(s, p, nat, API)) return;              // ช่างต่อเรือที่อู่ (naval.js)
  if (buildJob(s, p, nat, false)) return;
  if (fp > 0 && wantHerd(s, nat) && herdJob(s, API, p, nat)) return;      // ต้อนสัตว์ป่าเข้าคอก (fauna.js)
  if (post === 1 && postJob(s, p, nat)) return;
  if (wantPlant(nat, adults) && nat.foodDays >= 3 && plantJob(s, p, nat)) return;     // ป่ารอบเมืองเหลือน้อย: ส่งคนไปปลูกต้นกล้า
  if (nat.wood < (30 + nat.pop * 2) * (nat.policy === "wood" ? 4 : 1) * wp) return woodJob(s, p);
  if (nat.policy !== "food" && nat.foodDays >= 4 && nat.wood < 400 * wp && nat.jc.wood / adults < Math.min(0.6, 0.3 * wp)) return woodJob(s, p);
  if (post === 0 && postJob(s, p, nat)) return;   // อาหารพอประทังแล้ว ต้องมีคนตัดไม้ประจำราว 3 ใน 10 ไม่อย่างนั้นไม้ค้างอยู่ที่ขั้นต่ำตลอด
  if (nat.foodDays < (nat.policy === "food" || autumn ? 25 : 12) * fp) return foodJob(s, p, nat, season);
  if (nat.wood < 400 * wp) return woodJob(s, p);      // ของจำเป็นพอแล้วก็ยังสะสมไม้ต่อ ไม่ยืนว่าง
  if (wantRock(nat) && rockJob(s, p)) return;      // ยามว่าง: เก็บหินตามทุ่งถ้าหินยังน้อย
  stroll(s, p, nat, true);                       // ของเหลือเฟือแล้ว เดินเล่นพักผ่อน
}

// ธงของผู้เล่นต่อชนิดอาคาร (แนวคิดจาก gonna5 wish/skip): 1 = สั่งสร้าง 1 หลังก่อนอย่างอื่น · -1 = ห้ามระบบสร้างเอง
export const bflag = (nat, k) => (nat.bflag && nat.bflag[k]) || 0;
export const wishable = k => !!BUILD[k] && !BUILD[k].fence && k !== "farm" && k !== "town" && k !== "wonder";
const lacks = (nat, d) => nat.wood < d.wood || nat.stone < (d.stone || 0) || nat.gold < (d.gold || 0);
const pay = (nat, d) => { nat.wood -= d.wood; nat.stone -= d.stone || 0; nat.gold -= d.gold || 0; };
// หาที่วางไซต์ให้ระบบสร้างเอง: ในเขตที่ทาไว้ก่อน ไม่มีเขตหรือเขตเต็มค่อยวางรอบเมือง · -1 = ไม่มีที่
function autoSpot(s, nat, want) {
  const terrain = want === "mine" || want === "port" || want === "shipyard", zone = want === "well" || want === "house" ? 1 : 3;      // เหมืองกับท่าเรือต้องตามภูมิประเทศ วางนอกเขตได้
  const i = hasZone(nat, zone) && !terrain ? zoneSpot(s, nat, zone, (i, x, y) => spaced(s, x, y) && !siteBlocked(s, nat, i) && !placeRule(s, want, x, y) && inTerritory(s, nat, x, y)) : -1;
  if (i >= 0) return i;
  return ringSearch(s, nat.cx, nat.cy, want === "house" ? 4 : 5, terrain ? 26 : 16, (i, x, y) => x % 3 === 0 && y % 3 === 0 && s.bgrid[i] < 0 && buildable(s.world.tile[i]) && !siteBlocked(s, nat, i) && !placeRule(s, want, x, y) && inTerritory(s, nat, x, y));
}
function buildJob(s, p, nat, forced) {
  const n = s.world.n;
  if (!forced && prioOf(nat, "build") < 0) return false;          // ก่อสร้าง: หยุด (คนที่สั่งงานก่อสร้างรายคนยังทำต่อ)
  let sites = liveSites(s, nat), wishWait = !!nat.broke;          // คลังถังแตก: ระบบไม่วางไซต์ใหม่เอง ยกเว้นบ้านกับบ่อน้ำ (treasury.js)
  // ผู้เล่นสั่งสร้าง: ทำก่อนทุกอย่าง (แม้ผู้เล่นออนไลน์อยู่ ขอแค่เปิดสร้างเอง) · ของยังไม่พอ = เก็บของไว้ให้ ไม่ใช้สร้างของไม่จำเป็นก่อน
  if (!sites.length && !wishWait && nat.autoBuild && nat.bflag && !(nat.wishNo > s.t)) for (const k in nat.bflag) {
    const d = BUILD[k]; if (nat.bflag[k] !== 1 || !wishable(k) || (k === "shipyard" && !hasPort(s, nat))) continue;
    if ((d.rank && rulerRank(nat) < d.rank) || (d.tech && !knows(nat, d.tech))) continue;
    if (lacks(nat, d)) { wishWait = true; break; }
    const i = autoSpot(s, nat, k);
    if (i < 0) { nat.wishNo = s.t + 20; if (k === "port") { delete nat.bflag[k]; news(s, nat, "quest", "ไม่มีชายฝั่งในเขตแดน สร้างท่าเรือไม่ได้", nat.cx, nat.cy, "สั่งสร้างไม่สำเร็จ", "bad"); } continue; }
    pay(nat, d); delete nat.bflag[k]; sites = [startSite(s, nat, k, i % n, (i / n) | 0)];
    break;
  }
  if (!sites.length && nat.autoBuild && bflag(nat, "house") >= 0 && !(nat.hsNo > s.t) && nat.pop >= nat.popCap - (PATHS[nat.id].noBirth ? 6 : 2) && nat.wood >= BUILD.house.wood && nat.gold >= BUILD.house.gold) {      // เงาต้องมีบ้านว่างไว้รับเงาที่สกัดมา
    const i = hasZone(nat, 1) ? zoneSpot(s, nat, 1, (i, x, y) => spaced(s, x, y) && !siteBlocked(s, nat, i) && inTerritory(s, nat, x, y))      // มีเขตบ้าน: สร้างในเขตเท่านั้น
      : ringSearch(s, nat.cx, nat.cy, 4, 16, (i, x, y) => x % 3 === 0 && y % 3 === 0 && s.bgrid[i] < 0 && buildable(s.world.tile[i]) && !siteBlocked(s, nat, i));
    if (i >= 0) { nat.wood -= BUILD.house.wood; nat.gold -= BUILD.house.gold; sites = [startSite(s, nat, "house", i % n, (i / n) | 0)]; }
    else { nat.hsNo = s.t + 20; if (hasZone(nat, 1)) nat.zoneFull = s.t; }        // เขตบ้านเต็ม: บอกผู้เล่นในหน้าเมือง · หาที่ไม่เจอ พัก 20 นาทีเกมก่อนหาใหม่ (เดิมทุกคนที่ว่างไล่หาซ้ำทุกนาที)
  }
  // ขาดน้ำและมีเขตบ้าน: ช่างขุดบ่อน้ำในเขตบ้านเอง (ระบบดูแลเมืองก็สร้างตาม nextBuild อยู่แล้ว)
  if (!sites.length && nat.autoBuild && bflag(nat, "well") >= 0 && hasZone(nat, 1) && PATHS[nat.id].eat > 0 && nat.thirsty && nat.wood >= BUILD.well.wood && nat.stone >= BUILD.well.stone && nat.gold >= BUILD.well.gold
    && s.buildings.filter(b => b.nation === nat.id && b.kind === "well" && !b.gone && b.type !== "gone").length < Math.ceil(nat.pop / 20)) {
    const i = zoneSpot(s, nat, 1, (i, x, y) => spaced(s, x, y) && !siteBlocked(s, nat, i) && inTerritory(s, nat, x, y));
    if (i >= 0) { nat.wood -= BUILD.well.wood; nat.stone -= BUILD.well.stone; nat.gold -= BUILD.well.gold; sites = [startSite(s, nat, "well", i % n, (i / n) | 0)]; }
  }
  // ประเทศที่ไม่มีผู้เล่นคุม สร้างค่ายประจำสายเองเมื่อพร้อม
  if (!sites.length && !wishWait && nat.autoBuild && bflag(nat, "camp") >= 0 && steward(nat) && nat.pop >= 10 && nat.wood >= BUILD.camp.wood + 20 && nat.gold >= BUILD.camp.gold && !s.buildings.some(b => b.nation === nat.id && (b.type === "camp" || b.kind === "camp") && !b.gone)) {
    const i = ringSearch(s, nat.cx, nat.cy, 5, 16, (i, x, y) => x % 3 === 0 && y % 3 === 0 && s.bgrid[i] < 0 && buildable(s.world.tile[i]) && !siteBlocked(s, nat, i));
    if (i >= 0) { nat.wood -= BUILD.camp.wood; nat.gold -= BUILD.camp.gold; sites = [startSite(s, nat, "camp", i % n, (i / n) | 0)]; }
  }
  if (!sites.length && !wishWait && nat.autoBuild && !(nat.bjNo > s.t) && steward(nat) && nat.pop >= 9) {            // AI ดูแลเมือง: สร้างสิ่งที่จำเป็นถัดไปเอง (ข้ามชนิดที่ผู้เล่นห้าม)
    const want = nextBuild(s, nat, k => bflag(nat, k) < 0 || (nat.noSpot && nat.noSpot[k] > s.t)), def = want && BUILD[want], keep = nat.player ? 30 : 20;
    if (def && ((nat.wood >= def.wood + keep && nat.stone >= (def.stone || 0) && nat.gold >= (def.gold || 0) + (nat.player && def.gold ? 40 : 0)) || aiCanBuy(nat, def))) {     // ไม้/หินไม่พอแต่ทองเหลือเฟือ: ซื้อส่วนที่ขาด
      const i = autoSpot(s, nat, want);
      if (i >= 0) { if (lacks(nat, def)) buyShort(nat, def); pay(nat, def); sites = [startSite(s, nat, want, i % n, (i / n) | 0)]; }
      else if (want === "port") nat.noPort = true;   // ไม่มีชายฝั่งในเขตแดน เลิกหา
      else if (want === "shipyard") nat.noYard = true;
      else { nat.bjNo = s.t + 20; (nat.noSpot = nat.noSpot || {})[want] = s.t + 2 * CFG.DAY; }   // หาที่วางไม่เจอ: ข้ามชนิดนี้ 2 วัน ไม่ให้ขวางชนิดถัดไป: พัก 20 นาทีเกมก่อนหาใหม่
    }
  }
  if (!sites.length || (!forced && nat.jc.build >= sites.length * [1, 2, 4][prioOf(nat, "build")])) return false;      // คนต่อไซต์ตามความสำคัญงานก่อสร้าง
  const site = sites[nat.jc.build % sites.length];
  if (!goTo(s, p, site.y * n + site.x, "go", site.kind === "town" ? 60000 : undefined)) return false;
  setJob(s, p, "build"); p.bld = site.id;
  return true;
}
function startSite(s, nat, kind, x, y) {
  const b = addBuilding(s, "site", nat.id, x, y);
  b.kind = kind; b.pAt = s.t;
  return b;
}
// ไซต์ก่อสร้างที่ไม่คืบเลย STALL_DAYS วัน (เดินไปไม่ถึง ติดน้ำ ติดภูเขา): ยกเลิกแล้วคืนของครึ่งหนึ่ง และห้ามวางช่องนั้นซ้ำ BLOCK_DAYS วัน (แนวคิดจาก gonna5 · treasury.js)
export const STALL_DAYS = 3;
function dailySites(s) {
  const n = s.world.n;
  for (const nat of s.nations) clearBlocks(s, nat);
  for (const b of s.buildings) {
    if (b.type !== "site" || b.kind === "town" || b.kind === "wonder") continue;
    if (b.pAt === undefined) { b.pAt = s.t; continue; }          // เซฟเก่า: เริ่มนับจากวันนี้
    if (s.t - b.pAt < STALL_DAYS * CFG.DAY) continue;
    const nat = s.nations[b.nation], d = BUILD[b.kind]; if (!nat || !d) continue;
    const r = refundOf(d); nat.wood += r.wood; nat.stone = (nat.stone || 0) + r.stone; nat.gold += r.gold;
    b.type = "gone"; b.gone = true; s.bgrid[b.y * n + b.x] = -1; blockSite(s, nat, b.y * n + b.x);
    if (nat.player) news(s, nat, "quest", `ไซต์${d.name}ไม่มีใครสร้างได้ ${STALL_DAYS} วัน (อาจเดินไปไม่ถึง) ยกเลิกแล้วคืนของครึ่งหนึ่ง: ไม้ ${r.wood}${r.stone ? ` หิน ${r.stone}` : ""}${r.gold ? ` ทอง ${r.gold}` : ""} · ห้ามวางช่องนี้ซ้ำ ${BLOCK_DAYS} วัน`, b.x, b.y, "ยกเลิกไซต์ค้าง", "bad");
  }
}

function farmJob(s, p, nat, season) {
  const n = s.world.n;
  if (SEASONS[season].farm <= 0) return false;
  let farm = s.buildings.find(b => b.nation === nat.id && b.type === "farm" && !b.worker && !b.broken);
  if (!farm && nat.autoBuild && bflag(nat, "farm") >= 0 && nat.wood >= BUILD.farm.wood && nat.gold >= BUILD.farm.gold) {
    const free = (i, x, y) => x % 3 !== 0 && y % 3 !== 0 && s.bgrid[i] < 0 && buildable(s.world.tile[i]);
    const nextTo = i => { for (const d of [1, -1, n, -n, 2, -2, 2 * n, -2 * n]) { const q = s.bgrid[i + d]; if (q >= 0 && s.buildings[q].type === "farm" && s.buildings[q].nation === nat.id) return true; } return false; };
    let i = hasZone(nat, 2) ? zoneSpot(s, nat, 2, (i, x, y) => inTerritory(s, nat, x, y)) : -1;                // มีเขตไร่: ปลูกในเขตเท่านั้น
    if (!hasZone(nat, 2)) {                          // ไม่มีเขตไร่: ต่อแปลงเดิมให้เป็นแถว (ข้ามถนนได้ 1 ช่อง) ไม่มีแปลงติดกันค่อยเปิดแปลงใหม่ใกล้เมือง
      i = ringSearch(s, nat.cx, nat.cy, 5, 18, (i, x, y) => free(i, x, y) && nextTo(i));
      if (i < 0) i = ringSearch(s, nat.cx, nat.cy, 5, 18, free);
    }
    if (i >= 0) { nat.wood -= BUILD.farm.wood; nat.gold -= BUILD.farm.gold; farm = addBuilding(s, "farm", nat.id, i % n, (i / n) | 0); }
    else if (hasZone(nat, 2)) nat.farmFull = s.t;                                  // เขตไร่เต็ม: บอกผู้เล่นในหน้าเมือง
  }
  if (!farm || !goTo(s, p, farm.y * n + farm.x, "go")) return false;
  setJob(s, p, "farm"); p.bld = farm.id; farm.worker = p.id;
  return true;
}
function foodJob(s, p, nat, season) { return farmJob(s, p, nat, season) || forageJob(s, p); }

function forageJob(s, p) {
  // เก็บของป่า ถ้าไม่มีป่าให้จับปลาริมหาด ถ้าไม่มีอีกให้หาของกินตามทุ่ง
  if (gather(s, p, "forage", 40, T.FOREST, 1) || gather(s, p, "forage", 40, T.BEACH, 0.8)
    || gather(s, p, "forage", 8, T.GRASS, 0.4)) return true;
  p.wait = 60; return false;
}

// ป่าเหลือน้อย: ให้คนปลูกป่าได้ถึง plantShare ของผู้ใหญ่ (อย่างน้อย 1 คน)
const wantPlant = (nat, adults) => nat.woodsLow && (nat.jc.plant || 0) < Math.max(1, Math.floor(adults * FOREST.plantShare));
// คนปลูกป่า: ไปปลูกต้นกล้าแถวนอกเขตแดน (forest.js) · หาที่ไม่เจอพัก 2 ชั่วโมงเกม
function plantJob(s, p, nat) {
  if (nat.plantNo > s.t) return false;
  const i = plantSpot(s, nat, (s, x, y, a, b, f) => ringSearch(s, x, y, a, b, (i, tx, ty) => f(i, tx, ty) && !taken(s, i, p)));      // ข้ามช่องที่คนอื่นจองปลูกแล้ว
  if (i < 0) { nat.plantNo = s.t + 120; return false; }
  if (!goTo(s, p, i, "go")) return false;
  setJob(s, p, "plant"); p.target = i; reserve(s, p, i);
  return true;
}
// เก็บหินตามทุ่ง: งานยามว่างเมื่ออาหารกับไม้พอแล้วแต่หินยังน้อย (เดิมทุกคนเดินเล่น ทั้งที่เมืองขาดหินสร้างอาคาร)
// ได้น้อยกว่าเหมืองหินมาก (2 ก้อนต่อรอบ 2 ชั่วโมง) ทำได้ไม่เกิน 1 ใน 4 ของผู้ใหญ่ และหยุดเมื่อหินถึงเป้า
export const ROCK = { work: 120, amt: 2, share: 0.25, base: 80, perPop: 2, max: 400 };
const wantRock = nat => (nat.stone || 0) < Math.min(ROCK.max, ROCK.base + nat.pop * ROCK.perPop) && (nat.jc.rock || 0) < Math.max(1, Math.floor(Math.max(1, nat.adults) * ROCK.share)) && prioOf(nat, "build") > PRIO_STOP;
function rockJob(s, p) {
  return gather(s, p, "rock", 14, T.GRASS, 1, 4) || gather(s, p, "rock", 14, T.DESERT, 1, 4) || gather(s, p, "rock", 14, T.TUNDRA, 1, 4) || gather(s, p, "rock", 14, T.BEACH, 1, 4);
}
function woodJob(s, p) {
  // ตัดไม้ในป่า ถ้าไม่มีป่าให้เก็บกิ่งไม้และไม้พุ่มตามทุ่งหรือทะเลทราย ได้น้อยกว่า
  if (gather(s, p, "wood", 40, T.FOREST, 1) || gather(s, p, "wood", 90, T.FOREST, 1, 40, 30000) || gather(s, p, "wood", 8, T.GRASS, 0.4)
    || gather(s, p, "wood", 8, T.DESERT, 0.4)) return true;
  p.wait = 60; return false;
}

function gather(s, p, job, radius, kind, rate, minR = 1, cap) {
  const i = ringSearch(s, Math.floor(p.x), Math.floor(p.y), minR, radius, i => s.world.tile[i] === kind && s.bgrid[i] < 0 && !taken(s, i, p));      // ข้ามช่องที่คนอื่นจองแล้ว (reserve.js)
  if (i < 0 || !goTo(s, p, i, "go", cap)) return false;
  setJob(s, p, job); p.rate = rate; reserve(s, p, i);
  return true;
}

/* ---------- ทำงานเสร็จหนึ่งรอบ ---------- */
// สายน้ำแข็งปลูกพืชหน้าหนาวได้ครึ่งหนึ่ง
const farmFactor = (nat, season) => (nat.id === 4 ? Math.max(0.5, SEASONS[season].farm) : SEASONS[season].farm);
function finishWork(s, p, season) {
  if ((p.job === "herd" || p.job === "hunt") && faunaDone(s, API, p)) return;      // คล้องสัตว์ได้แล้ว กำลังจูงกลับคอก (ยังนับเป็นคนต้อน)
  if (p.job === "farm") {
    const b = s.buildings[p.bld];
    const nat = s.nations[p.nation], ice = nat.id === 4;
    b.growth += 25 * farmFactor(nat, season) * wkFarm(s) * (nat.frost > s.t ? 0 : nat.drought > s.t && !ice && !knows(nat, "irrigation") ? 0.5 : 1);
    if (b.growth >= 100) {
      b.growth = 0; p.carry = { kind: "food", amt: Math.round(CFG.FARM_YIELD * farmMul(nat, b)) };
      b.worker = 0; p.bld = -1;
    } else if (farmFactor(nat, season) > 0) { p.workLeft = CFG.FARM_SESSION; return; }
    else { b.worker = 0; p.bld = -1; }
  } else if (p.job === "forage") {
    const sf = s.world.tile[p.target] === T.BEACH || PATHS[p.nation].anyFood ? 1 : SEASONS[season].forage;   // ปลาจับได้ทุกฤดู
    p.carry = { kind: "food", amt: Math.max(1, Math.round(CFG.FORAGE_YIELD * p.rate * sf * PATHS[p.nation].forage)) };
  } else if (p.job === "post") {
    const b = s.buildings[p.bld]; if (b && b.worker === p.id) b.worker = 0; p.bld = -1;
  } else if (p.job === "plant") {
    plant(s, p.target);
  } else if (p.job === "rock") {
    p.carry = { kind: "stone", amt: ROCK.amt };
  } else if (p.job === "wood") {
    const i = p.target, n = s.world.n, dt = dropTile(s, p), far = hyp(p.x - dt % n - 0.5, p.y - ((dt / n) | 0) - 0.5);
    const total = (p.acc | 0) + Math.max(1, Math.round(CFG.WOOD_YIELD * p.rate));
    if (s.world.tile[i] === T.FOREST && --s.forestHp[i] === 0) { s.world.tile[i] = T.GRASS; s.dirty.push(i); }
    // ป่าอยู่ไกลจากคลัง: ตัดต่ออีกหลายต้นแล้วค่อยแบกกลับทีเดียว (ทุก 10 ช่อง +1 รอบ สูงสุด +4) · เดิมตัด 1 รอบแล้วเดินกลับ จึงเห็นแต่เดินไปมา
    if (p.rate >= 1 && (p.wl | 0) < Math.min(4, Math.floor(far / 10))) { p.wl = (p.wl | 0) + 1; p.acc = total; setJob(s, p, null); if (gather(s, p, "wood", 6, T.FOREST, 1)) return; }
    p.carry = { kind: "wood", amt: total }; p.wl = 0; p.acc = 0;
  }
  setJob(s, p, null);
  if (p.carry) { if (!goTo(s, p, dropTile(s, p), "return")) { p.state = "idle"; p.wait = 30; } }
  else p.state = "idle";
}

// ตายจากการต่อสู้ (เรียกจากชั้นแอ็กชัน)
export function slay(s, id, cause) { const p = s.people.find(q => q.id === id); if (p) kill(s, p, cause); }
function kill(s, p, cause) {
  if (!p.alive) return;
  releaseWork(s, p);
  p.alive = false; p.cause = cause; if (!p.undead) awayCount(s.nations[p.nation], "died");
  const nat = s.nations[p.nation];
  if (p.spouse) { const sp = s.people.find(q => q.id === p.spouse); if (sp) sp.spouse = 0; }
  if (p.undead) return;
  if (p.champ) news(s, nat, "war", `แม่ทัพ ${p.name} เลเวล ${p.lvl || 1} เสียชีวิต (${cause})`, p.x, p.y, "สิ้นแม่ทัพ", "bad");
  nat.deaths++;
  logEvent(s, p.nation, `${p.name} เสียชีวิต (${cause}) อายุ ${Math.floor(ageYears(s, p))} ปี`);
  if (p.nation === 0 && ageYears(s, p) >= CFG.ADULT_AGE && true) {      // เนโครแมนเซอร์: ลุกเป็นโครงกระดูกแรงงาน
    const u = addPerson(s, 0, p.x, p.y, p.sex, s.t - 20 * DAY * CFG.DAYS_PER_SEASON * 4, 0, 0);
    u.name = "โครงกระดูกของ" + p.name; u.undead = true; u.expire = s.t + DAY * CFG.DAYS_PER_SEASON * 4;
    logEvent(s, 0, `${p.name} ลุกขึ้นเป็นโครงกระดูกแรงงาน`);
  }
}

/* ---------- หนึ่งนาทีในเกมของหนึ่งคน ---------- */
// ความเร็วทำงานตามสาย: โครงกระดูก 60%, ไฟแรงหน้าร้อนช้าหน้าหนาว, มังกรเก่งกว่าปกติ
function workRate(s, p, season) {
  return (p.undead ? 0.6 : econWork(s.nations[p.nation]) * personWork(p)) * (s.nations[p.nation].wk || 1) * PATHS[p.nation].work * (p.nation === 5 ? (season === 1 ? 1.3 : season === 3 ? 0.85 : 1) : 1);
}
function stepPerson(s, p, c, night) {
  const nat = s.nations[p.nation], n = s.world.n;
  if (p.sea) return;                               // ลูกเรือกลางทะเล: กินเสบียงบนเรือ ไม่ทำงานบนบก (naval.js)
  const years = ageYears(s, p), child = years < CFG.ADULT_AGE;

  if (p.undead) { if (p.expire <= s.t) return kill(s, p, "สลายเป็นฝุ่น"); }
  else if (PATHS[p.nation].eat > 0 && (s.t + p.id * 37) % CFG.MEAL_EVERY === 0) {
    const need = (child ? 0.5 : 1) * TRAITS[p.trait].eat * PATHS[p.nation].eat;
    if (nat.bread >= need / 2) { nat.bread -= need / 2; p.hunger = Math.max(0, p.hunger - 30); }      // ขนมปัง 1 ก้อนอิ่มเท่าอาหาร 2
    else if (nat.food >= need) { nat.food -= need; p.hunger = Math.max(0, p.hunger - 30); }
    else { p.hunger += 12; if (p.hunger >= 100) return kill(s, p, "อดอาหาร"); }
  }

  if (p.controlled) return;                        // ผู้เล่นสิงร่างอยู่ ไม่ต้องคิดเอง
  if (p.life !== undefined) mend(s, p);
  if (p.atk && p.order < 0) { if (stepAssault(s, p, API)) return; if (!p.alive) return; }      // คำสั่งโจมตีมาก่อนกิจวัตร
  else if (p.state === "assault") p.state = "idle";
  if (p.order >= 0) {                              // คำสั่งเดินจากผู้เล่น
    releaseWork(s, p); p.wait = 0; p.atk = null;
    if (!goTo(s, p, p.order, "ordered", 60000)) p.state = "idle";
    p.order = -1;
  }
  if (p.post >= 0 && !p.atk && p.state !== "ordered") {      // ยืนเฝ้าประจำจุด: ไม่กลับบ้าน ไม่ไปทำงาน ออกไปสู้แล้วเดินกลับมาที่เดิม
    if (hyp(p.post % n + 0.5 - p.x, Math.floor(p.post / n) + 0.5 - p.y) <= 3) { p.state = "idle"; return; }
    releaseWork(s, p); if (!goTo(s, p, p.post, "ordered", 60000)) { p.post = -1; p.state = "idle"; }
  }
  if (p.state === "ordered") { if (follow(s, p, 1.8)) { p.state = "idle"; p.wait = 180; } return; }      // รีบเดินตามคำสั่ง ถึงแล้วยืนเฝ้า 3 ชั่วโมง
  if (p.state === "fire") return stepFirefighter(s, API, p);      // ช่วยดับไฟ (fire.js) มาก่อนหนีและเข้านอน
  if (p.state === "flee") { if (follow(s, p, 1.5)) { p.state = "idle"; p.wait = 40; } return; }
  if (!p.cls && !p.undead && !brave(p) && s.beasts.length && (s.t + p.id) % 6 === 0 && p.state !== "sleep" && flee(s, p, nat)) return;      // ชาวบ้านธรรมดาเจอสัตว์ประหลาดเข้าใกล้ วิ่งกลับเข้าเมือง
  const routine = !p.undead && !PATHS[p.nation].sleepless, hr = c.hour;
  if (p.state === "sleep") { if (!night && (hr > 5 || c.minute >= (p.id % 4) * 15)) p.state = "idle"; return; }   // ตื่นไม่พร้อมกัน
  if (night && p.state !== "gohome" && routine) {
    releaseWork(s, p); if (p.plaza) p.plaza = 0;
    if (!goTo(s, p, homeTile(s, p), "gohome")) p.state = "sleep";
    return;
  }
  if (p.wait > 0) { p.wait--; return; }
  if (p.state === "eat") { if (hr !== 12) p.state = "idle"; return; }
  const crisis = PATHS[p.nation].eat > 0 && nat.foodDays < 3;
  if (routine && !child) {
    // เที่ยง: กลับบ้านกินข้าว · เย็น: เลิกงาน (ยกเว้นตอนอาหารขาด)
    if (hr === 12 && !crisis && p.state !== "tolunch" && p.state !== "return" && p.state !== "defend") {
      releaseWork(s, p);
      if (!goTo(s, p, homeTile(s, p), "tolunch", 2500)) { p.state = "idle"; p.wait = 30; }
      return;
    }
    if (hr >= 18 && !crisis && (p.state === "work" || p.state === "go")) { releaseWork(s, p); p.state = "idle"; }
  }

  switch (p.state) {
    case "idle":
      if (child) {                                  // เด็กวิ่งเล่นแถวบ้านและลานหน้าเมือง
        const h = rand(s) < 0.6 ? homeTile(s, p) : nat.cy * n + nat.cx;
        const i = ringSearch(s, h % n, (h / n) | 0, 1, 5, i => passable(s.world.tile[i]) && s.bgrid[i] < 0 && rand(s) < 0.3);
        if (i < 0 || !goTo(s, p, i, "play", 900)) p.wait = 20;
      } else if (routine && hr >= 17 && hr < 20 && !crisis && !p.carry && evening(s, p, nat)) break;
      else if (routine && hr >= 18 && !crisis && !p.carry) stroll(s, p, nat, false);
      else chooseJob(s, p, c.season);
      break;
    case "play":
      if (follow(s, p)) { p.state = "idle"; p.wait = 5 + Math.floor(rand(s) * 25); }
      break;
    case "stroll":
      if (follow(s, p)) { p.state = "idle"; p.wait = (p.plaza ? 45 : 15) + Math.floor(rand(s) * 45); if (p.plaza) p.plaza = 0; }      // ถึงลานเมืองหรือโรงเตี๊ยมแล้วอยู่นานกว่าเดินเล่นทั่วไป
      break;
    case "defend":
      if (follow(s, p)) { p.state = "idle"; p.wait = 20; }
      break;
    case "tolunch":
      if (follow(s, p)) p.state = hr === 12 ? "eat" : "idle";
      break;
    case "gohome":
      if (follow(s, p)) p.state = "sleep";
      break;
    case "go":
      if (follow(s, p)) { p.state = "work"; p.workLeft = workTime(p.job); }
      break;
    case "work":
      if (p.job === "build") {
        const b = s.buildings[p.bld];
        if (!b || b.type !== "site") { releaseWork(s, p); p.state = "idle"; break; }
        b.progress += traitWork(p, "build") * workRate(s, p, c.season) * (PATHS[p.nation].build || 1); b.pAt = s.t;
        if (b.progress >= BUILD[b.kind].work) {
          b.type = b.kind; b.progress = 0; awayCount(nat, "built");
          if (b.kind === "town") { b.type = "store"; b.town = true; }      // เมืองรองทำหน้าที่โกดังด้วย และขยายเขตแดนกว้างกว่า
          if (b.kind === "house") recountCap(s, nat);
          if (b.kind === "wonder") win(s, API, nat, "สร้างมหาวิหารสำเร็จ");
          logEvent(s, nat.id, `สร้าง${BUILD[b.kind].name}เสร็จ`);
          s.events.push({ type: "built", x: b.x, y: b.y });
          releaseWork(s, p); p.state = "idle";
        }
      } else {
        if (p.job === "ship") { if (!shipWork(s, p, traitWork(p, "build") * workRate(s, p, c.season), API)) { releaseWork(s, p); p.state = "idle"; } break; }
        if (p.job === "post") { const b = s.buildings[p.bld]; if (!b || !POSTS[b.type] || b.worker !== p.id || b.broken) { releaseWork(s, p); p.state = "idle"; break; } b.on = s.t; }
        p.workLeft -= traitWork(p, p.job) * workRate(s, p, c.season);
        if (p.workLeft <= 0) finishWork(s, p, c.season);
      }
      break;
    case "return":
      if (p.ani) leadStep(s, p);
      if (follow(s, p)) {
        if (p.ani) { penArrive(s, API, p); setJob(s, p, null); }
        if (p.carry) { nat[p.carry.kind] += p.carry.amt; p.carry = null; }
        p.state = "idle";
      }
      break;
  }
}
function workTime(job) {
  return job === "farm" ? CFG.FARM_SESSION : job === "forage" ? CFG.FORAGE_WORK : job === "wood" ? CFG.WOOD_WORK : job === "post" ? 240 : job === "plant" ? FOREST.plantWork : job === "rock" ? ROCK.work : job === "herd" ? FAUNA.catchWork : job === "hunt" ? FAUNA.huntWork : 0;
}

/* ---------- งานรายวัน ---------- */
function daily(s) {
  const n = s.world.n, tile = s.world.tile;
  for (const p of s.people) {
    if (!p.alive) continue;
    const y = ageYears(s, p);
    const old = CFG.OLD_AGE + (PATHS[p.nation].old || 0);
    if (!p.undead && y > old && rand(s) < (y - old) * 0.002) kill(s, p, "ชราภาพ");
  }
  for (const nat of s.nations) {
    refreshStats(s, nat);
    const mine = s.people.filter(p => p.alive && p.nation === nat.id && !p.undead);
    const adult = p => ageYears(s, p) >= CFG.MARRY_AGE;
    const singlesM = mine.filter(p => p.sex === "M" && !p.spouse && adult(p));
    let pop = nat.pop;
    for (const w of mine) {
      if (w.sex !== "F" || !adult(w)) continue;
      if (w.pregnantUntil && w.pregnantUntil <= s.t) {
        w.pregnantUntil = 0;
        const baby = addPerson(s, nat.id, w.x, w.y, rand(s) < 0.5 ? "M" : "F", s.t, w.id, w.spouse); awayCount(nat, "born");
        { const fa = w.spouse ? s.people.find(q => q.id === w.spouse) : null; baby.hr = inheritRank(baby.id, hRank(w), fa ? hRank(fa) : undefined, rand(s)); }      // สืบทอดแรงค์ฮันเตอร์จากพ่อแม่
        nat.births++; pop++;
        logEvent(s, nat.id, `${w.name} ให้กำเนิด ${baby.name}`);
        continue;
      }
      if (!w.spouse) {
        const k = singlesM.findIndex(m => m.id !== w.father && m.father !== w.father || !w.father);
        if (k >= 0) { const m = singlesM.splice(k, 1)[0]; w.spouse = m.id; m.spouse = w.id; }
      }
      if (w.spouse && !w.pregnantUntil && ageYears(s, w) < 40 && pop < nat.popCap && nat.foodDays > 1 && !(nat.plague > s.t) && !(nat.fear > s.t) && rand(s) < (nat.festival > s.t - DAY ? CFG.BIRTH_FEST : CFG.BIRTH_P) * PATHS[nat.id].birth * econBirth(nat) * happyBirth(nat)) {
        w.pregnantUntil = s.t + CFG.PREGNANCY_DAYS * DAY; pop++;
      }
    }
  }
  dailySites(s); dailyWall(s, API, startSite, mendB); dailyFauna(s, API); dailyArmy(s, API); dailyEconomy(s, API); dailyClimate(s, API); dailyPaths(s); dailyForest(s, API); dailyFire(s, API); dailySociety(s, API); dailyRealm(s, API); dailyFrontier(s, API); dailyTowns(s); dailyWorks(s, API); dailyCorps(s, API); dailyRegion(s, API); dailyPeril(s, API); dailyGrand(s, API); dailySiege(s, API); dailyCivic(s, API); dailySaga(s, API); dailyBrain(s, API); dailyRoads(s, API); dailyNavy(s); assignHomes(s);
  dailyRequests(s, API);                         // คำขอชาวเมือง: ต้องหลังจัดบ้าน คนที่เพิ่งได้บ้านจึงไม่ถูกนับว่าไม่มีบ้าน
  rollEvents(s, API, clock(s.t).year);
  s.people = s.people.filter(p => p.alive);
  // ภูเขาที่ถูกลำแสงมังกรทลาย: ครึ่งหนึ่งงอกคืนเมื่อถึงเวลา (ถ้าไม่มีอาคารทับ)
  if (s.realm && s.realm.mtBack && s.realm.mtBack.length) s.realm.mtBack = s.realm.mtBack.filter(([i, t0, due]) => { if (due > s.t) return true; if (s.bgrid[i] < 0 && (tile[i] === T.GRASS || tile[i] === T.FOREST)) { tile[i] = t0; s.dirty.push(i); } return false; });
  // ป่างอกคืนช้า ๆ ข้างป่าเดิม
  for (let k = 0, K = Math.round(300 * n * n / (1176 * 1176)); k < K; k++) {      // สุ่มตามพื้นที่แผนที่ (เดิม 300 ที่ 1176) ป่าโตเท่าเดิมต่อพื้นที่
    const x = 1 + Math.floor(rand(s) * (n - 2)), y = 1 + Math.floor(rand(s) * (n - 2)), i = y * n + x;
    if (tile[i] !== T.GRASS || s.bgrid[i] >= 0 || !(s.world.land[i] & 4)) continue;
    if (tile[i - 1] === T.FOREST || tile[i + 1] === T.FOREST || tile[i - n] === T.FOREST || tile[i + n] === T.FOREST) {
      tile[i] = T.FOREST; s.forestHp[i] = CFG.FOREST_HP; s.dirty.push(i);
    }
  }
}

// เดินโลกไปหนึ่งนาทีในเกม
// ค่ายประจำสายผลิตหน่วยพิเศษตามเวลา
function stepCamps(s) {
  const on = {};
  for (const b of s.buildings) {
    if (b.type !== "camp") continue;
    const nat = s.nations[b.nation], u = PATHS[nat.id].unit;
    if (!(on[nat.id] ||= campsOn(s, nat.id)).includes(b)) { b.progress = 0; continue; }   // ค่ายที่เกิน 4 หลังไม่ผลิต
    if (nat.troops >= troopCap(s, nat)) { b.progress = 0; continue; }
    b.progress += 60;
    const hire = Math.round(HIRE_K * u.power);           // ค่าจ้างต่อหน่วย จ่ายจากคลัง ไม่มีทองก็รอ
    if (b.progress >= u.every && nat.gold < hire) { b.progress = u.every; continue; }
    if (b.progress >= u.every) { b.progress = 0; nat.troops++; nat.gold -= hire; logEvent(s, nat.id, `${u.building}ผลิต${u.name}เพิ่ม 1 (รวม ${nat.troops})`); }
  }
}
const API = { command: (s, cmd) => command(s, cmd), setJob, inTerritory, wound: woundP, spawnBeasts, maxHp: bldMax, news, addPerson, rand, kill, logEvent, ageYears, ringSearch, goTo, follow, release: releaseWork, reset: resetSeason, wreck: (s, nat, b) => wreck(s, API, nat, b), landTroops, attack: (s, a, b) => seaAttack(s, a, b, API) || command(s, { type: "attack", nation: a, target: b }) };
// เริ่มฤดูกาลใหม่: ทุกประเทศกลับไปเริ่มต้นพร้อมกัน เวลาเดินต่อ ผู้เล่นยังครองประเทศเดิม ทำเนียบผู้ชนะยังอยู่
function resetSeason(s) {
  const w = s.world, R0 = s.realm, flags = s.nations.map(q => [q.player, q.online, q.plv || 0]), gens = s.nations.map(q => q.gen), dirty = s.dirty, events = s.events;
  for (let i = 0; i < w.base.length; i++) if (w.tile[i] !== w.base[i]) { w.tile[i] = w.base[i]; dirty.push(i); }
  const fresh = !!(R0 && R0.fresh), woke = s.nations.map(q => !q.dormant);
  const f = createSim(w, { fresh, t: s.t, rng: (w.seed ^ Math.imul(R0.season + 1, 0x9e3779b1)) | 0 || 1, nextId: s.nextId });
  Object.assign(s, f); s.dirty = dirty; s.events = events;
  s.realm.season = R0.season + 1; s.realm.hall = R0.hall; s.realm.wk = R0.wk; s.realm.wkPrev = R0.wkPrev;   // กิจกรรมรายสัปดาห์ข้ามฤดูกาลได้
  s.nations.forEach((q, i) => { q.player = flags[i][0]; q.online = flags[i][1]; q.plv = flags[i][2]; });
  if (fresh) s.nations.forEach((q, i) => { if (woke[i]) awaken(s, q); });
  s.nations.forEach((q, i) => { if (gens[i] > 1) q.gen = gens[i]; });      // รุ่นราชวงศ์เดิม (ตัดระบบราชวงศ์แล้ว) คงค่าไว้เพราะนับในเกียรติยศ
  s.events.push({ type: "season" });
  for (const q of s.nations) if (q.player) news(s, q, "quest", `ฤดูกาลที่ ${s.realm.season} เริ่มแล้ว ทุกประเทศเริ่มต้นใหม่พร้อมกัน`, q.cx, q.cy, "โลกใหม่", "good");
}
export function step(s) {
  s.t++;
  const c = clock(s.t), night = isNight(c.hour);
  const people = s.people;
  for (let i = 0; i < people.length; i++) if (people[i].alive) stepPerson(s, people[i], c, night);
  if (s.t % 30 === 0) for (const nat of s.nations) refreshStats(s, nat);
  if (s.beasts.length) stepBeasts(s, API);
  stepCwar(s, API);
  stepFires(s, API); if (s.t % 60 === 30) hourlyFire(s, API);
  if (s.t % PLAGUE.every === 15) stepPlague(s, API);
  if (s.t % NAVAL.every === 0) stepNavy(s, API);     // เรือ (naval.js)      // โรคระบาดรายคน (plague.js)
  if (s.t % 20 === 0) stepFauna(s);
  if (s.t % 30 === 0) stepArmy(s);
  if (s.t % 60 === 0) { stepCamps(s); stepEconomy(s, API); stepSociety(s, API); stepRealm(s, API); stepFrontier(s, API); ambush(s, API); stepSaga(s, API); stepCorps(s, API); stepPeril(s, API); stepMeteor(s, API); stepHunters(s, API); stepGrand(s, API); stepCivic(s, API); stepParty(s); stepRequests(s, API); if (s.realm.fresh) migrants(s); }
  if (s.t % DAY === 0) daily(s);
}

/* ---------- คำสั่งจากผู้เล่น ----------
   ทุกคำสั่งระบุประเทศของผู้สั่งและถูกตรวจสิทธิ์ที่นี่ เพื่อให้เซิร์ฟเวอร์ใช้ฟังก์ชันเดียวกันได้ภายหลัง */
export function command(s, cmd) {
  if (cmd.type === "wkStart") return weekStart(s, cmd.n, news);
  if (cmd.type === "emGate") return emOpen(s, Math.floor(Number(cmd.k) || 0), API);   // เกตฉุกเฉิน: เซิร์ฟเวอร์สั่งเท่านั้น
  if (cmd.type === "antStart") return antStart(s, news);                  // เปิดเกตจักรพรรดิมด: เซิร์ฟเวอร์สั่งเท่านั้น (worker ทิ้งคำสั่งนี้ถ้ามาจากผู้เล่น)
  if (cmd.type === "ssStart") return seasonStart(s, cmd.n, news);         // เริ่มฤดูกาลใหม่: เซิร์ฟเวอร์สั่งเท่านั้น           // เริ่มกิจกรรมโลกสัปดาห์ใหม่: เซิร์ฟเวอร์สั่งเท่านั้น
  const nat = s.nations[cmd.nation], n = s.world.n;
  if (!nat) return fail("ไม่พบประเทศ");
  if (nat.dormant && cmd.type !== "join") return fail("ประเทศนี้ยังไม่เกิด");
  if (Number.isInteger(cmd.target) && s.nations[cmd.target] && s.nations[cmd.target].dormant) return fail("ประเทศนั้นยังไม่เกิด ยังไม่มีใครเลือกสายนี้");
  switch (cmd.type) {
    case "build": {
      const def = BUILD[cmd.kind], { x, y } = cmd;
      if (!def) return fail("ไม่รู้จักสิ่งก่อสร้างนี้");
      if (!(x >= 0 && y >= 0 && x < n && y < n)) return fail("อยู่นอกแผนที่");
      const i = y * n + x;
      if (!buildable(s.world.tile[i])) return fail("พื้นตรงนี้สร้างไม่ได้");
      if (s.bgrid[i] >= 0) return fail("มีสิ่งก่อสร้างอยู่แล้ว");
      if (cmd.kind === "town") {                     // เมืองรอง: ตั้งนอกเขตแดนได้ แต่ต้องไม่ไกลเกินและไม่รุกเขตใคร
        const d = hyp(x - nat.cx, y - nat.cy), have = s.buildings.filter(b => b.nation === nat.id && b.kind === "town" && b.type !== "gone").length;
        if (have >= townLimit(rulerRank(nat))) return fail(have ? "ระดับเมืองตอนนี้มีเมืองรองได้เท่านี้ เลื่อนระดับเมืองเพื่อเพิ่ม" : rankNeed(2));
        if (d < 30 || d > 90) return fail("เมืองรองต้องห่างเมืองหลวง 30 ถึง 90 ช่อง");
        if (s.nations.some(o => o.id !== nat.id && inTerritory(s, o, x, y))) return fail("อยู่ในเขตแดนของประเทศอื่น");
      } else if (!inTerritory(s, nat, x, y)) return fail("อยู่นอกเขตแดน");
      { const e = payBlock(nat, def, cmd.buy); if (e) return fail(e); }      // cmd.buy: ยอมจ่ายทองซื้อไม้/หินที่ขาด (treasury.js)
      if (siteBlocked(s, nat, i)) return fail(`ช่องนี้เพิ่งยกเลิกไซต์ค้าง (ช่างเดินไปไม่ถึง) วางซ้ำได้อีกใน ${Math.ceil((nat.siteBlock[i] - s.t) / DAY)} วัน`);
      if (def.rank && rulerRank(nat) < def.rank) return fail(rankNeed(def.rank));
      if (def.tech && !knows(nat, def.tech)) return fail(`ต้องค้นคว้า "${TECH[def.tech].name}" ก่อน`);
      if (cmd.kind !== "farm" && !def.fence) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {      // อาคารใหญ่ต้องเว้นระยะ ไม่อย่างนั้นภาพซ้อนกัน
        const q = s.bgrid[(y + dy) * n + x + dx]; if (q >= 0 && s.buildings[q].type !== "farm" && !(BUILD[s.buildings[q].kind] || {}).fence) return fail("ชิดสิ่งก่อสร้างอื่นเกินไป เว้นอย่างน้อย 1 ช่อง");
      }
      if (cmd.kind === "shipyard" && !hasPort(s, nat)) return fail("ต้องมีท่าเรือที่สร้างเสร็จแล้วก่อน");
      if ((cmd.kind === "market" || cmd.kind === "wall" || cmd.kind === "wonder") && s.buildings.some(b => b.nation === nat.id && b.kind === cmd.kind && b.type !== "gone")) return fail(`มี${def.name}อยู่แล้ว`);
      const rule = placeRule(s, cmd.kind, x, y); if (rule) return fail(rule);
      if (cmd.buy) buyShort(nat, def);
      nat.wood -= def.wood; nat.stone -= def.stone || 0; nat.gold -= def.gold || 0;
      startSite(s, nat, cmd.kind, x, y);
      return { ok: true };
    }
    case "repair": {                                 // ซ่อมอาคารของตัวเองที่พังหรือร้าว: ฟรี (ส่ง building = -1 ซ่อมทุกหลัง)
      let k = 0;
      if (cmd.building === -1) { for (const b of s.buildings) if (b.nation === nat.id && mendB(s, nat, b)) k++; }
      else if (mendB(s, nat, s.buildings[cmd.building | 0])) k = 1;
      return k ? { ok: true, n: k } : fail("ไม่มีอาคารที่ต้องซ่อม");
    }
    case "zone": return paintZone(s, nat, cmd, inTerritory);    // ผังเขต (zone.js)
    case "demolish": {
      const b = s.buildings[cmd.building];
      if (!b || b.nation !== nat.id || b.type === "gone") return fail("ไม่พบสิ่งก่อสร้าง");
      if (b.type === "capital") return fail("รื้อเมืองหลวงไม่ได้");
      for (const p of s.people) if (p.bld === b.id) { releaseWork(s, p); p.state = "idle"; }
      nat.wood += Math.floor(BUILD[b.kind].wood / 2); nat.stone += Math.floor((BUILD[b.kind].stone || 0) / 2); nat.gold += Math.floor((BUILD[b.kind].gold || 0) / 2);
      b.type = "gone"; b.gone = true; s.bgrid[b.y * n + b.x] = -1;
      recountCap(s, nat); nat.troops = Math.min(nat.troops, troopCap(s, nat));
      return { ok: true };
    }
    case "policy":
      if (cmd.policy !== undefined) { if (!POLICIES[cmd.policy]) return fail("ไม่รู้จักนโยบายนี้"); nat.policy = cmd.policy; }
      if (cmd.autoBuild !== undefined) nat.autoBuild = !!cmd.autoBuild;
      if (cmd.wallAuto !== undefined) nat.wallAuto = !!cmd.wallAuto;       // กำแพงเมืองอัตโนมัติ (wall.js)
      if (cmd.roadAuto !== undefined) nat.roadAuto = !!cmd.roadAuto;       // ถนนอัตโนมัติ (airoads.js)
      if (cmd.pk !== undefined) {                      // ความสำคัญกลุ่มงาน
        const v = Number(cmd.pv); if (!Object.hasOwn(PRIO_GROUPS, cmd.pk) || ![PRIO_STOP, 0, 1, 2].includes(v)) return fail("เลือกกลุ่มงานหรือระดับไม่ถูกต้อง");
        nat.prio ||= {}; if (v === 1) delete nat.prio[cmd.pk]; else nat.prio[cmd.pk] = v;
      }
      if (cmd.bkind !== undefined) {                   // ธงสั่งสร้าง/ห้ามสร้างต่อชนิดอาคาร
        const f = Number(cmd.bflag); if (!BUILD[cmd.bkind] || ![-1, 0, 1].includes(f)) return fail("เลือกอาคารหรือธงไม่ถูกต้อง");
        if (f === 1 && !wishable(cmd.bkind)) return fail("อาคารนี้สั่งให้ระบบสร้างเองไม่ได้ ต้องวางเอง");
        nat.bflag ||= {}; if (f) nat.bflag[cmd.bkind] = f; else delete nat.bflag[cmd.bkind];
      }
      if (cmd.ai !== undefined) nat.ai = Math.max(0, Math.min(2, Math.floor(Number(cmd.ai) || 0)));
      return { ok: true };
    case "job": {
      const p = s.people.find(q => q.id === cmd.person);
      if (!p || p.nation !== nat.id) return fail("ไม่ใช่ประชากรของคุณ");
      if (ageYears(s, p) < CFG.ADULT_AGE) return fail("เด็กยังทำงานไม่ได้");
      if (cmd.job !== null && !JOBS[cmd.job]) return fail("ไม่รู้จักงานนี้");
      p.fixed = cmd.job;
      if (p.state !== "sleep" && p.state !== "gohome" && !p.carry) { releaseWork(s, p); p.state = "idle"; p.wait = 0; }
      return { ok: true };
    }
    case "move": {
      const p = s.people.find(q => q.id === cmd.person), { x, y } = cmd;
      if (!p || p.nation !== nat.id) return fail("ไม่ใช่ประชากรของคุณ");
      if (!(x >= 0 && y >= 0 && x < n && y < n) || !passable(s.world.tile[y * n + x])) return fail("เดินไปตรงนั้นไม่ได้");
      p.order = y * n + x;
      if (p.state === "sleep") p.state = "idle";
      band(s, p, q => { q.order = p.order; if (q.state === "sleep") q.state = "idle"; });
      return { ok: true };
    }
    case "join":                                     // ผู้เล่นเข้าปกครองประเทศ / ออนไลน์-ออฟไลน์
      nat.player = true; nat.online = cmd.online !== false;
      if (nat.online) comeBack(s, nat); else goAway(s, nat);      // รายงานตอนกลับมา (away.js)
      if (nat.dormant) awaken(s, nat);
      return { ok: true };
    case "leave":                                    // ผู้เล่นสละประเทศ (ไปเลือกสายอื่น): ประเทศกลับไปปกครองตัวเอง
      nat.player = false; nat.online = false; delete nat.away; delete nat.awayRep;
      for (const q of s.people) if (q.nation === nat.id && q.controlled) q.controlled = false;
      return { ok: true };
    case "comeback": {                               // ของชดเชยผู้เล่นเก่าหลังโลกถูกรีเซ็ต: หน่วยพิเศษ 3 และเสบียงตั้งตัว
      if (nat.dormant) return fail("ยังไม่ได้ตั้งประเทศ");
      nat.troops += 3; if (nat.units) nat.units.push(0, 0, 0); nat.gold += 300; nat.food += 150; nat.wood += 150;
      logEvent(s, nat.id, `ผู้ปกครองเก่ากลับมา ได้${PATHS[nat.id].unit.name} 3 หน่วยและเสบียงตั้งตัว`);
      return { ok: true };
    }
    case "attack": {                                 // ยกทัพหน่วยพิเศษไปตีประเทศอื่น
      const tgt = s.nations[cmd.target], count = Math.floor(cmd.count || nat.troops);
      if (!tgt || tgt.id === nat.id) return fail("เลือกประเทศเป้าหมายไม่ถูกต้อง");
      if (!(count >= 1) || count > nat.troops) return fail("ไม่มีหน่วยพิเศษพอ");
      if (allied(s, nat.id, tgt.id)) return fail("มีสนธิสัญญาไม่รุกรานกันอยู่ ต้องฉีกก่อน");
      if (bound(s, nat.id, tgt.id)) return fail("เจ้าประเทศราชกับเมืองขึ้นยกทัพใส่กันไม่ได้");
      if (s.beasts.some(b => b.from === nat.id)) return fail("กองทัพชุดก่อนยังไม่กลับมา");
      const xs = takeUnits(nat, count), r = sendTroops(s, API, nat, tgt, count, xs);
      if (r !== true) { nat.units.push(...xs); nat.units.sort((a, b) => b - a); return fail(r); }
      nat.troops -= count; relate(s, nat.id, tgt.id, -40, "ยกทัพมาตี");
      return { ok: true };
    }
    case "curse": {                                  // ก่อเหตุประจำสายใส่ประเทศอื่น
      const tgt = s.nations[cmd.target];
      if (!tgt || tgt.id === nat.id) return fail("เลือกประเทศเป้าหมายไม่ถูกต้อง");
      if (allied(s, nat.id, tgt.id)) return fail("มีสนธิสัญญาไม่รุกรานกันอยู่ ต้องฉีกก่อน");
      if (bound(s, nat.id, tgt.id)) return fail("เจ้าประเทศราชกับเมืองขึ้นก่อเหตุใส่กันไม่ได้");
      if (nat.curseAt > s.t) return fail(`ยังก่อเหตุไม่ได้ ต้องรออีก ${Math.ceil((nat.curseAt - s.t) / 60)} ชั่วโมงในเกม`);
      const r = castCurse(s, API, nat, tgt);
      if (r !== true) return fail(r);
      nat.curseAt = s.t + CURSE_COOLDOWN; relate(s, nat.id, tgt.id, -25, "ก่อเหตุร้ายใส่");
      return { ok: true };
    }
    case "newHero": {                               // ไม่เหลือผู้ใหญ่ให้เข้าร่าง (ร่างตายหมด): ผู้กล้าคนใหม่เดินทางมาถึงเมือง
      if (nat.dormant) return fail("ยังไม่ได้ตั้งประเทศ");
      if (s.people.some(q => q.alive && q.nation === nat.id && !q.undead && ageYears(s, q) >= CFG.ADULT_AGE)) return fail("ยังมีผู้ใหญ่ให้เข้าร่างอยู่");
      const p = addPerson(s, nat.id, nat.cx + 0.5, nat.cy + 1.5, rand(s) < 0.5 ? "M" : "F", s.t - (18 + rand(s) * 8) * DAY * CFG.DAYS_PER_SEASON * 4, 0, 0);
      refreshStats(s, nat); assignHomes(s); logEvent(s, nat.id, `${p.name} ผู้กล้าคนใหม่เดินทางมาถึงเมือง`);
      return { ok: true, person: p.id };
    }
    case "possess": {
      const p = s.people.find(q => q.id === cmd.person);
      if (!p || !p.alive || p.nation !== nat.id) return fail("ไม่ใช่ประชากรของคุณ");
      if (p.undead) return fail("สิงร่างโครงกระดูกไม่ได้");
      if (p.sea) return fail("คนนี้เป็นลูกเรืออยู่กลางทะเล");
      if (ageYears(s, p) < CFG.ADULT_AGE) return fail("เด็กยังสิงร่างไม่ได้");
      if (!p.cls) { if (!Object.hasOwn(CLASSES, cmd.cls)) return fail("ต้องเลือกอาชีพก่อน"); p.cls = cmd.cls; p.lvl = 1; p.xp = 0; p.hp = -1; }
      else if (p.recls && typeof cmd.cls === "string" && Object.hasOwn(CLASSES, cmd.cls)) { p.cls = cmd.cls; delete p.recls; }   // อดีตดาบคู่: เลือกสายใหม่ฟรี เลเวลคงเดิม
      if (p.shade) delete p.shade;                   // เงาสัตว์ประหลาดที่ถูกสิง คืนรูปเป็นคน
      for (const q of s.people) if (q.nation === nat.id && q.controlled) q.controlled = false;
      releaseWork(s, p);
      if (p.carry) { nat[p.carry.kind] += p.carry.amt; p.carry = null; }
      p.controlled = true; p.state = "idle"; p.path = null; p.order = -1; p.wait = 0;
      return { ok: true };
    }
    case "release": {                                // h = สถานะสุดท้ายของร่าง (ตำแหน่ง เลเวล) ที่เครื่องผู้เล่นรายงานมา
      for (const q of s.people) if (q.nation === nat.id && q.controlled) { q.controlled = false; q.state = "idle"; q.path = null; if (cmd.h) applyHero(s, q, cmd.h); }
      return { ok: true };
    }
    case "slay": {                                   // ร่างที่สิงอยู่ตายในการต่อสู้
      const p = s.people.find(q => q.id === cmd.person);
      if (!p || p.nation !== nat.id || !p.controlled) return fail("ไม่ใช่ร่างที่สิงอยู่");
      kill(s, p, String(cmd.cause || "ตายในการต่อสู้").slice(0, 60));
      return { ok: true };
    }
    case "guardSlay": {                              // ผู้กล้าที่บุกเขตแดนล้มทหารเงาในเมืองศัตรู
      const p = s.people.find(q => q.id === cmd.id), h = s.people.find(q => q.nation === nat.id && q.controlled && q.alive);
      if (!h) return fail("ต้องอยู่ในร่าง");
      const cw = cwOpen(s, nat.id), warDef = !!(p && cw && cw.state === "on" && cw.a === nat.id && p.nation === cw.d && p.cls);   // สงครามเมือง: ล้มทหารฝ่ายรับได้
      if (!p || !p.alive || !(p.shade || warDef) || p.controlled || p.nation === nat.id || allied(s, nat.id, p.nation)) return fail("ไม่พบเป้าหมาย");
      if (hyp(p.x - h.x, p.y - h.y) > 40) return fail("อยู่ไกลเกินไป");
      kill(s, p, "ถูกผู้บุกรุกสังหาร");
      return { ok: true };
    }
    case "raze": {                                   // ร่างราชันย์มังกร: ลำแสงเพลิงทำลายล้าง · ป่าไหม้ ภูเขาหาย (ครึ่งหนึ่งงอกคืนช้า ๆ) · อาคารประเทศอื่นพังเป็นซากทันที (ซ่อมเสียไม้ RAZE.wood)
      const h = s.people.find(q => q.nation === nat.id && q.controlled && q.alive);
      if (!h) return fail("ต้องอยู่ในร่างจักรพรรดิ");
      if (PATHS[nat.id].id !== "dragon") return fail("เฉพาะเผ่ามังกร");
      const n = s.world.n, tile = s.world.tile, R = s.realm || (s.realm = {}), back = R.mtBack || (R.mtBack = []);
      const pts = (Array.isArray(cmd.pts) ? cmd.pts.slice(0, 12) : []).filter(q => Array.isArray(q) && num(q[0]) && num(q[1]) && hyp(q[0] - h.x, q[1] - h.y) <= RAZE.reach);
      if (!pts.length) return fail("อยู่ไกลเกินไป");
      let k = 0, ru = 0;
      for (const [cx, cy, cr] of pts) {
        const r = Math.max(0.5, Math.min(RAZE.r, num(cr) ? cr : 0));
        for (let y = Math.max(1, Math.floor(cy - r)); y <= Math.min(n - 2, Math.ceil(cy + r)); y++) for (let x = Math.max(1, Math.floor(cx - r)); x <= Math.min(n - 2, Math.ceil(cx + r)); x++) {
          const i = y * n + x; if (hyp(x + 0.5 - cx, y + 0.5 - cy) > r || s.bgrid[i] >= 0) continue;
          const t0 = tile[i]; if (t0 !== T.FOREST && t0 < T.MOUNT) continue;
          if (t0 >= T.MOUNT && rand(s) < RAZE.back && back.length < RAZE.maxBack) back.push([i, t0, s.t + Math.floor(CFG.DAY * (RAZE.days + rand(s) * RAZE.days))]);   // ภูเขาครึ่งหนึ่งงอกคืน
          tile[i] = T.GRASS; s.forestHp[i] = CFG.FOREST_HP; s.dirty.push(i); k++;
          if (k % 3 === 1) s.events.push({ type: t0 === T.FOREST ? "fire" : "crush", x, y });
        }
        for (const b of s.buildings) {
          if (b.nation === nat.id || b.broken || b.gone || b.type === "gone" || b.type === "capital" || hyp(b.x + 0.5 - cx, b.y + 0.5 - cy) >= r + 0.6) continue;
          const o = s.nations[b.nation]; if (!o) continue;
          if (b.fire) { const F = s.realm.fires; if (Array.isArray(F)) { const j = F.indexOf(b.id); if (j >= 0) F.splice(j, 1); } delete b.fire; }
          wreck(s, API, o, b); b.ruin = "dragon"; ru++;
          news(s, o, "fire", `${fireName(b)}ถูกลำแสงเพลิงของจักรพรรดิ${nat.name}ทลายเป็นซาก! (ซ่อมใช้ไม้ ${RAZE.wood})`, b.x, b.y, "ถูกทลาย", "bad");
        }
      }
      return { ok: true, n: k, ruin: ru };
    }
    case "burn":                                     // สกิลที่มีไฟเผาป่า (ป่าไหม้เป็นทุ่งโล่ง งอกคืนเองช้า ๆ) · บ้านไม้ของประเทศอื่นในวงติดไฟ (ไม่ต้องสั่งบุก) (fire.js ลาม ดับ ไหม้วอด) · มังกรถล่มภูเขาเป็นที่ราบ
    case "crush": {
      const h = s.people.find(q => q.nation === nat.id && q.controlled && q.alive);
      if (!h) return fail("ต้องอยู่ในร่างจักรพรรดิ");
      const burn = cmd.type === "burn", n = s.world.n, tile = s.world.tile;
      const pts = (burn && Array.isArray(cmd.pts) ? cmd.pts.slice(0, 12) : [[cmd.x, cmd.y, cmd.r]]).filter(q => Array.isArray(q) && num(q[0]) && num(q[1]) && hyp(q[0] - h.x, q[1] - h.y) <= 16);
      if (!pts.length) return fail("อยู่ไกลเกินไป");
      let k = 0, lit = 0;
      for (const [cx, cy, cr] of pts) {
        const r = Math.max(0.5, Math.min(burn ? 7 : 9.5, num(cr) ? cr : 0));
        for (let y = Math.max(1, Math.floor(cy - r)); y <= Math.min(n - 2, Math.ceil(cy + r)); y++) for (let x = Math.max(1, Math.floor(cx - r)); x <= Math.min(n - 2, Math.ceil(cx + r)); x++) {
          const i = y * n + x; if (hyp(x + 0.5 - cx, y + 0.5 - cy) > r || s.bgrid[i] >= 0) continue;
          if (burn ? tile[i] !== T.FOREST : tile[i] < T.MOUNT) continue;
          tile[i] = T.GRASS; s.forestHp[i] = CFG.FOREST_HP; s.dirty.push(i); k++;
          if (!burn ? k % 5 === 1 : k % 2 === 1) s.events.push({ type: burn ? "fire" : "crush", x, y });
        }
        if (burn) for (const b of s.buildings) if (b.nation !== nat.id && isFlammable(b) && !b.fire && hyp(b.x + 0.5 - cx, b.y + 0.5 - cy) < r + 0.6 && startFire(s, b)) {
          lit++; const o = s.nations[b.nation]; if (o) news(s, o, "fire", `${fireName(b)}ถูกเผาโดยจักรพรรดิ${nat.name}!`, b.x, b.y, "ถูกเผา", "bad");
        }
      }
      return { ok: true, n: k, lit };
    }
    case "heroRally": {                              // รวมพล: ทหารประจำสายออกไปสู้ข้างจักรพรรดิ (จำนวนไม่เกินที่มีในค่าย)
      if (!s.people.some(q => q.nation === nat.id && q.controlled && q.alive)) return fail("ต้องอยู่ในร่างจักรพรรดิ");
      const n = Math.min(Math.max(0, Math.min(40, Math.floor(Number(cmd.n) || 0))), nat.troops || 0);
      if (n < 1) return fail(`ไม่มี${PATHS[nat.id].unit.name}ในค่าย สร้าง${PATHS[nat.id].unit.building}ก่อน`);
      nat.rallied = n; return { ok: true, n };
    }
    case "heroLoss": {                               // ทหารที่รวมพลไปล้มในการรบ: ประเทศเสียกำลังพลจริง
      const k = Math.max(0, Math.min(nat.troops || 0, 5, Math.floor(Number(cmd.n) || 0)));
      nat.troops -= k; if (nat.units) nat.units.splice(0, k); nat.rallied = Math.max(0, (nat.rallied || 0) - k);
      return { ok: true, left: nat.troops };
    }
    case "pylon": {                                  // ตีเสาพลังของบอสโลก
      const b = s.beasts.find(q => q.id === cmd.id);
      if (!b || !b.world || !num(cmd.dmg) || !Number.isInteger(cmd.k)) return fail("ไม่พบเป้าหมาย");
      return raidPylon(s, nat, b, cmd.k, Math.max(0, cmd.dmg)) ? { ok: true } : fail("เสาพลังพังไปแล้ว");
    }
    case "beast": {                                  // ผู้เล่นที่กำลังสู้กับผู้บุกรุกรายงานผล
      const b = s.beasts.find(q => q.id === cmd.id);
      if (!b) return fail("ไม่พบเป้าหมาย");
      if (b.world) {                                 // บอสโลก: หลายคนตีพร้อมกัน จึงรายงานเป็นความเสียหายที่เพิ่ม
        let d = num(cmd.dmg) ? Math.max(0, cmd.dmg) : 0;
        if (BEAST_EL[cmd.el]) {                        // ธาตุจากต่างอาณาจักรมาเจอกันบนบอสโลก: ปฏิกิริยาร่วม แรง 1.5 เท่า
          if (b.el && b.el !== cmd.el && b.elBy !== nat.id && s.t - b.elT <= 8) { d = Math.round(d * 1.5); b.el = null; b.rx = s.t; }
          else { b.el = cmd.el; b.elBy = nat.id; b.elT = s.t; }
        }
        d = Math.min(b.hp, d);
        b.hp -= d; b.hit[nat.id] = (b.hit[nat.id] || 0) + d; b.hold = s.t + 3;
        if (b.hp <= 0) { b.hp = 0; b.gone = true; }
        return { ok: true };
      }
      if (cmd.gone) { b.hp = 0; b.gone = true; return { ok: true }; }
      if (num(cmd.x) && num(cmd.y)) { b.x = Math.max(1, Math.min(n - 2, cmd.x)); b.y = Math.max(1, Math.min(n - 2, cmd.y)); }
      if (num(cmd.hp)) b.hp = Math.max(1, Math.min(b.hp, cmd.hp));
      b.hold = s.t + 3;
      return { ok: true };
    }
  }
  return armyCommand(s, nat, cmd, API) || meteorCommand(s, nat, cmd, API) || navalCommand(s, nat, cmd, API) || hunterCommand(s, nat, cmd, API) || runeCommand(s, nat, cmd) || seasonCommand(s, nat, cmd) || marketCommand(s, nat, cmd) || cwarCommand(s, nat, cmd, API) || grandCommand(s, nat, cmd, API) || siegeCommand(s, nat, cmd, API) || civicCommand(s, nat, cmd, API) || econCommand(s, nat, cmd, API) || socCommand(s, nat, cmd, API) || realmCommand(s, nat, cmd, API) || warCommand(s, nat, cmd, API) || armCommand(s, nat, cmd) || corpsCommand(s, nat, cmd, API) || regionCommand(s, nat, cmd) || perilCommand(s, nat, cmd, API) || weekCommand(s, nat, cmd, API) || partyCommand(s, nat, cmd, API) || sagaCommand(s, nat, cmd, API) || requestCommand(s, nat, cmd, API) || fail("ไม่รู้จักคำสั่ง");
}
const fail = error => ({ ok: false, error });
const BEAST_EL = { fire: 1, frost: 1, venom: 1, shock: 1, dark: 1 };

const num = v => typeof v === "number" && Number.isFinite(v);
// สถานะร่างที่ผู้เล่นสิงอยู่ (ไม่กระทบการจำลอง เพราะร่างที่ถูกสิงไม่ถูกตัวจำลองขยับ)
export function applyHero(s, p, h) {
  const n = s.world.n;
  if (num(h.x) && num(h.y)) { p.x = Math.max(1, Math.min(n - 2, h.x)); p.y = Math.max(1, Math.min(n - 2, h.y)); }
  if (num(h.hp)) p.hp = h.hp;
  if (num(h.lvl)) p.lvl = Math.max(1, Math.min(300, Math.floor(h.lvl)));   // เพดานเลเวลร่าง = LV_CAP ใน hunter.js
  if (num(h.xp)) p.xp = Math.max(0, h.xp);
}
// ลายนิ้วมือของสถานะ ใช้ตรวจว่าโลกบนเครื่องผู้เล่นยังตรงกับเซิร์ฟเวอร์
export function simHash(s) {
  let h = (s.t ^ s.rng ^ (s.people.length * 7919) ^ (s.buildings.length * 104729) ^ (s.beasts.length * 31)) | 0;
  for (const nat of s.nations) h = (Math.imul(h, 31) + nat.pop * 13 + Math.round(nat.food * 10) + Math.round(nat.wood * 10) * 7 + nat.troops * 101) | 0;
  return h;
}
/* ---------- บันทึกและโหลดสถานะ (ใช้บนเซิร์ฟเวอร์) ---------- */
// orig = ชนิดพื้นตอนสร้างโลก ใช้หาว่าช่องไหนเปลี่ยนไปแล้ว
export function serializeSim(s, orig) {
  const tiles = [], tile = s.world.tile, fh = s.forestHp;
  for (let i = 0; i < tile.length; i++) if (tile[i] !== orig[i] || fh[i] !== CFG.FOREST_HP) tiles.push(i, tile[i], fh[i]);
  return {
    n: s.world.n, t: s.t, rng: s.rng, nextId: s.nextId, people: s.people, buildings: s.buildings,
    nations: s.nations.map(n => ({ ...n, capital: n.capital.id })), log: s.log.slice(-60), news: s.news,
    beasts: s.beasts.map(b => ({ ...b, wrapped: false })), tiles,
    market: s.market, offers: s.offers, caravans: s.caravans, nextDeal: s.nextDeal, pacts: s.pacts, proposals: s.proposals, envoys: s.envoys, rel: s.rel, realm: s.realm,
  };
}
export function restoreSim(world, d) { return restoreInto(createSim(world), d, null); }
// โหลดทับตัวจำลองเดิม (เครื่องผู้เล่นใช้ตอนซิงก์ใหม่) base = ชนิดพื้นตอนสร้างโลก ถ้าพื้นเคยถูกแก้มาก่อน
export function restoreInto(s, d, base) {
  const world = s.world, n = world.n;
  if (base) { for (let i = 0; i < base.length; i++) if (world.tile[i] !== base[i]) { world.tile[i] = base[i]; s.dirty.push(i); } s.forestHp.fill(CFG.FOREST_HP); }
  for (let k = 0; k < d.tiles.length; k += 3) if (world.tile[d.tiles[k]] !== d.tiles[k + 1]) s.dirty.push(d.tiles[k]);
  for (let k = 0; k < d.tiles.length; k += 3) { world.tile[d.tiles[k]] = d.tiles[k + 1]; s.forestHp[d.tiles[k]] = d.tiles[k + 2]; }
  s.t = d.t; s.rng = d.rng; s.nextId = d.nextId; s.people = d.people; s.buildings = d.buildings; s.log = d.log; s.news = d.news; s.beasts = d.beasts;
  // (ย้ายบรรทัดลงไปหลังสร้าง nations: โลกที่บันทึกก่อนมีระบบเศรษฐกิจต้องเติมค่าเริ่มต้น)
  s.bgrid.fill(-1);
  for (const b of s.buildings) if (!b.gone && b.type !== "gone") s.bgrid[b.y * n + b.x] = b.id;
  s.nations = d.nations.map((x, i) => ({ ...x, name: NATIONS[i] ? NATIONS[i].name : x.name, capital: s.buildings[x.capital] }));   // ชื่อประเทศตามเกมเวอร์ชันปัจจุบัน (เช่น สัตว์ป่า → ปีศาจ)
  if (d.market) { s.market = d.market; s.offers = d.offers; s.caravans = d.caravans; s.nextDeal = d.nextDeal; }
  else initEconomy(s);
  if (d.pacts) { s.pacts = d.pacts; s.proposals = d.proposals; } else initSociety(s);
  s.envoys = d.envoys || []; s.rel = d.rel || new Array(49).fill(0);
  // โลกที่บันทึกก่อนมีระบบบ้าน ความสุขรายคน และยศรายหน่วย
  let old = false;
  for (const p of s.people) { if (p.home === undefined) { p.home = -1; old = true; } if (p.mood === undefined) p.mood = 60; }
  for (const nat of s.nations) { if (nat.jc.post === undefined) nat.jc.post = 0; if (!nat.units) nat.units = new Array(Math.max(0, nat.troops)).fill(Math.round((nat.vet || 0) / 3)); }
  s.realm = d.realm || null; migrateRealm(s);
  undual(s);
  unfaith(s);                                       // ตัดระบบขอพรแล้ว: ศรัทธาที่ค้างในเซฟเก่าแปลงเป็นทองครั้งเดียว
  retire(s);
  mergeBuildings(s, releaseWork);                   // เมืองรอบ 4: รวมอาคารเดิม (ยุ้งฉาง ธนาคาร เหมืองลึก ...) เข้าชนิดใหม่ คงตำแหน่งและขั้น
  // ตัดสายลับ ชนชั้น ราชวงศ์ เวทเมือง กองเรือแล้ว: มานาเป็นทอง เวทเป็นวิทยาการ เรือคืนเป็นทองและไม้ ครั้งเดียว
  for (const nat of s.nations) if (nat.bread === undefined) nat.bread = 0;
  if (old) assignHomes(s);
  s.events.length = 0; if (!base) s.dirty.length = 0;
  return s;
}

// รอบ 6A-1: ยุบอาชีพดาบคู่เป็นท่าถือสองมือ · ร่างที่เป็นดาบคู่ใช้กระบี่ชั่วคราว และเลือกสายใหม่ฟรี 1 ครั้งตอนสิงร่างครั้งต่อไป (ธง recls)
export function undual(s) {
  for (const p of s.people) if (p.cls === "dual") { p.cls = "saber"; p.recls = 1; }
  const W = s.realm && s.realm.war2; if (W && Array.isArray(W.prisoners)) for (const q of W.prisoners) { if (q.cls === "dual") q.cls = "saber"; gearFix(q); }
  for (const p of s.people) gearFix(p);              // 6A-5: ของนักสู้จากรหัสคราฟเป็นชิ้นจริง
}

export function hashTiles(a) { let h = 2166136261; for (let i = 0; i < a.length; i++) h = Math.imul(h ^ a[i], 16777619); return h | 0; }
