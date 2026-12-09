// มหากาพย์: แม่ทัพ · ศรัทธาและปาฏิหาริย์ · ท่าเรือและกองเรือ · ภัยพิบัติปลายฤดูกาล · ราชวงศ์และมรดก
// ไม่แตะหน้าจอ ผลซ้ำได้เสมอ เรียกจาก sim.js ผ่าน api
import { CFG, MONSTERS } from "./config.js";
import { passable } from "./world.js";
import { allied, relate, relOf, moodAll } from "./society.js";
import { bound, rulerRank, seasonYear } from "./realm.js";
import { raidLvl } from "./frontier.js";
import { spawnBeasts } from "./events.js";

const DAY = CFG.DAY, YEAR = DAY * CFG.DAYS_PER_SEASON * 4, hyp = (x, y) => Math.sqrt(x * x + y * y);
const adult = (s, p) => (s.t - p.born) / YEAR >= CFG.ADULT_AGE;
export const CATA_YEAR = 40, CHAMP_COST = 150, FAITH_MAX = 300, SHIP_COST = { wood: 80, gold: 40 };
export const MIRACLES = {
  manna: { name: "ฝนอาหาร", cost: 60, desc: "อาหารตกจากฟ้า ได้อาหาร 40 + ประชากร × 6" },
  bless: { name: "พรแห่งความสุข", cost: 80, desc: "ทั้งเมืองเฉลิมฉลอง 1 วัน ความสุข +12 เด็กเกิดง่ายขึ้น" },
  aegis: { name: "เกราะคุ้มเมือง", cost: 100, desc: "2 วัน: ความเสียหายจากการล้อมเมืองเหลือ 30% และผู้บุกรุกฆ่าชาวบ้านไม่ได้" },
  smite: { name: "อัสนีบาต", cost: 120, desc: "ฟ้าผ่าผู้บุกรุกและกองทัพศัตรูทุกตัวที่กำลังตีเมืองเรา เสียพลังชีวิต 40% + 100" },
  preach: { name: "เผยแผ่ศรัทธา", cost: 150, desc: "นักบวชไปเปลี่ยนใจชาวเมืองอื่น ผู้ใหญ่ที่ไม่มีความสุขที่สุด 2 คนย้ายมาอยู่กับเรา", target: true },
};

export function saga(s) {
  const R = s.realm;
  if (!R.saga) R.saga = { cata: null, fleets: [], wed: [], nextFleet: 1 };
  for (const nat of s.nations) if (nat.faith === undefined) Object.assign(nat, { faith: 0, ships: 0, cataPts: 0, gen: nat.gen || 1, legacy: nat.legacy || 0, crownAt: s.t, reign: 10 + (nat.id * 3) % 5, aegis: 0 });
  return R.saga;
}
export const wed = (s, a, b) => !!(s.realm.saga && s.realm.saga.wed.some(w => (w[0] === a && w[1] === b) || (w[0] === b && w[1] === a)));
export const spouseOf = (s, a) => { const w = s.realm.saga && s.realm.saga.wed.find(w => w[0] === a || w[1] === a); return w ? (w[0] === a ? w[1] : w[0]) : -1; };
const count = (s, nat, type) => { let k = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === type) k++; return k; };
export const portOf = (s, nat) => s.buildings.find(b => b.nation === nat.id && b.type === "port");
export const champsOf = (s, id) => s.people.filter(p => p.alive && p.nation === id && p.champ);
export const champLimit = nat => 1 + rulerRank(nat);
// แม่ทัพสั่งการ: นักสู้ใกล้ตัวไม่เกิน 6 คนรับคำสั่งเดียวกัน (fn ตั้งคำสั่งให้แต่ละคน)
export function band(s, p, fn) {
  if (!p.champ) return;
  let k = 0;
  for (const q of s.people) { if (k >= 6) break; if (q !== p && q.alive && q.nation === p.nation && q.cls && !q.champ && !q.controlled && adult(s, q) && hyp(q.x - p.x, q.y - p.y) <= 8) { fn(q); k++; } }
}

/* ---------- ทุกชั่วโมง: กองเรือแล่น · ภัยพิบัติปลายฤดูกาล ---------- */
export function stepSaga(s, api) {
  const S = saga(s);
  for (let i = S.fleets.length - 1; i >= 0; i--) {
    const f = S.fleets[i], dx = f.tx - f.x, dy = f.ty - f.y, d = hyp(dx, dy), from = s.nations[f.from];
    if (d > 12) { f.x += dx / d * 12; f.y += dy / d * 12; continue; }
    f.x = f.tx; f.y = f.ty;
    if (f.back) {                                    // กลับถึงท่า
      from.ships += f.n; for (const g in f.cargo) from[g] = (from[g] || 0) + f.cargo[g];
      S.fleets.splice(i, 1);
      api.news(s, from, "trade", f.n ? `กองเรือ ${f.n} ลำกลับถึงท่า${f.note ? " " + f.note : ""}` : "กองเรือไม่ได้กลับมาเลยสักลำ", from.cx, from.cy, "กองเรือกลับมา", f.n ? "good" : "bad");
      continue;
    }
    if (f.kind === "raid") {
      const to = s.nations[f.to], def = to.ships || 0, lostA = Math.min(f.n, Math.floor(def / 2)), lostD = Math.min(def, Math.ceil(f.n / 2));
      f.n -= lostA; to.ships = def - lostD;
      if (f.n > 0) {
        for (const [g, per] of [["food", 15], ["wood", 10], ["gold", 8]]) { const take = Math.floor(Math.min(to[g] * 0.15, per * f.n)); to[g] -= take; f.cargo[g] = take; }
        f.note = `ปล้นอาหาร ${f.cargo.food} ไม้ ${f.cargo.wood} ทอง ${f.cargo.gold} จาก${to.name}`;
        api.news(s, to, "war", `กองเรือของ${from.name} ${f.n} ลำขึ้นฝั่งปล้นคลัง เสียอาหาร ${f.cargo.food} ไม้ ${f.cargo.wood} ทอง ${f.cargo.gold}${lostD ? ` เรือเราจม ${lostD} ลำ` : ""} · กำแพงกันทางทะเลไม่ได้ ต้องมีเรือรบไว้ป้องกัน`, to.cx, to.cy, "ถูกปล้นทางทะเล", "bad");
      } else api.news(s, to, "war", `เรือรบของเราจมกองเรือของ${from.name}ที่มาปล้นได้ทั้งหมด`, to.cx, to.cy, "ป้องกันชายฝั่งสำเร็จ", "good");
      relate(s, from.id, to.id, -25);
    } else {                                         // ล่าสมบัติกลางทะเล
      const r = api.rand(s);
      if (r < 0.6) { const g = 60 + Math.floor(api.rand(s) * 50 * f.n); f.cargo.gold = g; f.note = `พบเกาะสมบัติ ได้ทอง ${g}`; if (api.rand(s) < 0.25) { f.cargo.ess = 1; f.note += " และแก่นดันเจี้ยน 1"; } }
      else if (r < 0.85) { if (f.n >= 3) { f.cargo.gold = 80; f.note = "ปราบโจรสลัดได้ ได้ค่าหัว 80 ทอง"; } else { f.n--; f.note = "ถูกโจรสลัดโจมตี เสียเรือ 1 ลำ"; } }
      else f.note = "เจอพายุ กลับมามือเปล่า";
    }
    const port = portOf(s, from) || { x: from.cx, y: from.cy };
    f.back = true; f.tx = port.x + 0.5; f.ty = port.y + 0.5;
  }
  // ภัยพิบัติปลายฤดูกาล: ประตูอสูรเปิดกลางแผนที่ ส่งฝูงอสูรตีทุกประเทศเป็นระลอกจนกว่าจะถูกทำลาย
  const R = s.realm;
  if (!S.cata && !R.winner && seasonYear(s) >= CATA_YEAR) {
    const n = s.world.n, players = s.nations.filter(o => o.player).length; let gx = n >> 1, gy = n >> 1;
    for (let r = 0; r < 60; r++) { let ok = false; for (let a = 0; a < 16 && !ok; a++) { const x = Math.round(n / 2 + Math.cos(a * 0.39) * r * 2), y = Math.round(n / 2 + Math.sin(a * 0.39) * r * 2); if (passable(s.world.tile[y * n + x]) && !s.nations.some(q => hyp(q.cx - x, q.cy - y) < CFG.TERRITORY + 10)) { gx = x; gy = y; ok = true; } } if (ok) break; }
    const hp = Math.round(MONSTERS.gate.hp * (1 + 0.5 * Math.max(0, players - 1)));
    s.beasts.push({ id: s.nextId++, kind: "gate", lvl: raidLvl(s), x: gx + 0.5, y: gy + 0.5, hp, max: hp, dmg: MONSTERS.gate.dmg, target: -1, world: true, gate: true, hold: 0, gone: false, until: 1e12, hit: {}, aid: {} });
    S.cata = { wave: 0, nextAt: s.t + DAY, done: false, x: gx, y: gy };
    for (const o of s.nations) if (o.player) api.news(s, o, "boss", `ประตูอสูรเปิดขึ้นกลางแผนที่ ฝูงอสูรจะบุกทุกประเทศทุก 2 วันและแรงขึ้นทุกระลอก จนกว่าจะมีคนทำลายประตู (เข้าร่างไปตี สั่งทหารไปตี หรือส่งหน่วยพิเศษไปช่วยที่แท็บกองทัพ) รางวัลแบ่งตามความเสียหาย`, gx, gy, "ภัยพิบัติปลายฤดูกาล", "bad");
  }
  const C = S.cata;
  if (C && !C.done && s.t >= C.nextAt && s.beasts.some(b => b.gate && !b.gone)) {
    C.wave++; C.nextAt = s.t + 2 * DAY;
    for (const nat of s.nations) {
      if (nat.pop < 6 || (nat.player && !nat.online) || s.beasts.filter(b => b.target === nat.id).length > 14) continue;
      const cnt = Math.min(12, 3 + C.wave), at = spawnBeasts(s, api, nat, "demon", cnt, raidLvl(s) + C.wave);
      if (at) api.news(s, nat, "raid", `ฝูงอสูรระลอกที่ ${C.wave} จำนวน ${cnt} ตัวกำลังเข้าเมือง ปราบได้ตัวละ 2 แต้มเกียรติยศ`, at[0], at[1], `ภัยพิบัติ ระลอก ${C.wave}`, "bad");
    }
  }
}
// ประตูอสูร (เรียกจาก stepWorldBoss ทุกนาทีเกม)
export function stepGate(s, api, b, i) {
  const C = saga(s).cata;
  if (b.gone || b.hp <= 0) {
    s.beasts.splice(i, 1); if (C) C.done = true;
    let total = 0; for (const k in b.hit) total += b.hit[k];
    for (const k in b.hit) {
      const nat = s.nations[k], share = b.hit[k] / Math.max(1, total); if (share < 0.03) continue;
      const g = 200 + Math.round(1500 * share), e = Math.max(1, Math.round(10 * share)), pts = Math.round(150 * share);
      nat.gold += g; nat.ess = (nat.ess || 0) + e; nat.cataPts = (nat.cataPts || 0) + pts;
      api.news(s, nat, "boss", `ประตูอสูรถูกทำลายแล้ว เราทำความเสียหาย ${Math.round(share * 100)}% ได้ทอง ${g} แก่นดันเจี้ยน ${e} และเกียรติยศ ${pts}`, b.x, b.y, "ปิดประตูอสูรสำเร็จ", "good");
    }
    for (const o of s.nations) if (o.player && !(b.hit[o.id] > 0)) api.news(s, o, "boss", "ประตูอสูรถูกประเทศอื่นทำลายแล้ว ฝูงอสูรหยุดบุก", b.x, b.y, "ภัยพิบัติสงบ", "good");
    for (const q of s.beasts) if (q.kind === "demon") q.until = Math.min(q.until || 1e12, s.t + 120);
    return;
  }
  if ((s.t + b.id * 7) % 60 !== 0) return;
  if (Object.keys(b.hit).length) for (const o of s.nations) if (!o.player && o.troops >= 2 && !b.aid[o.id]) b.aid[o.id] = 1;
  for (const k in b.aid) {
    const nat = s.nations[k]; if (nat.troops < 1) continue;
    const d = Math.min(b.hp, nat.troops * 5); b.hp -= d; b.hit[k] = (b.hit[k] || 0) + d;
    if (b.hp <= 0) { b.hp = 0; b.gone = true; break; }
  }
}

/* ---------- ทุกวัน: ศรัทธา · ท่าเรือ · ราชวงศ์ ---------- */
export function dailySaga(s, api) {
  const S = saga(s), ports = s.nations.map(nat => count(s, nat, "port"));
  for (const nat of s.nations) {
    const temples = s.buildings.reduce((a, b) => a + (b.nation === nat.id && b.type === "temple" ? (b.lv || 1) : 0), 0);
    if (temples) nat.faith = Math.min(FAITH_MAX, nat.faith + temples * 6 + Math.floor(nat.pop / 10));
    if (!nat.player && nat.faith >= 60 && nat.foodDays < 3) miracle(s, api, nat, "manna");
    const np = ports[nat.id];
    if (np) {                                        // ประมงและการค้าทางทะเล
      const partners = s.nations.filter(o => o.id !== nat.id && ports[o.id] && relOf(s, nat.id, o.id) > -30).length, g = 8 * partners * np;
      nat.food += 30 * np; nat.gold += g; if (nat.today) nat.today.tax += g;
      if (api.rand(s) < 0.04) {                      // โจรสลัด
        if (nat.ships >= 2) { nat.gold += 40; api.news(s, nat, "trade", "เรือรบของเราไล่โจรสลัดที่มาป้วนเปี้ยนหน้าท่า ได้ของกลาง 40 ทอง", nat.cx, nat.cy, "ปราบโจรสลัด", "good"); }
        else { const g2 = Math.min(150, Math.floor(nat.gold * 0.15)); nat.gold -= g2; api.news(s, nat, "trade", `โจรสลัดปล้นท่าเรือ เสียทอง ${g2} · มีเรือรบ 2 ลำขึ้นไปจะป้องกันได้`, nat.cx, nat.cy, "โจรสลัดปล้นท่าเรือ", "bad"); }
      }
    }
    nat.ships = Math.min(nat.ships, np * 3);
    // ราชวงศ์: ครบรัชกาลแล้วผลัดแผ่นดิน
    if ((s.t - nat.crownAt) / YEAR >= nat.reign) {
      nat.gen++; nat.legacy++; nat.crownAt = s.t; nat.reign = 9 + Math.floor(api.rand(s) * 6);
      if (nat.happy < 40) {
        const g = Math.floor(nat.gold * 0.2), t = Math.floor(nat.troops / 3); nat.gold -= g; nat.troops -= t; if (nat.units) nat.units.length = Math.min(nat.units.length, nat.troops);
        for (const p of s.people) if (p.nation === nat.id && !p.controlled) p.wait = Math.max(p.wait, 480);
        api.news(s, nat, "revolt", `ผู้ปกครององค์ก่อนสิ้นแล้ว ราษฎรไม่พอใจจึงเกิดศึกชิงบัลลังก์ เสียทอง ${g}${t ? ` หน่วยพิเศษ ${t} หน่วย` : ""} ทั้งเมืองหยุดงาน 8 ชั่วโมง · องค์ที่ ${nat.gen} ขึ้นครองแล้ว`, nat.cx, nat.cy, "ศึกชิงบัลลังก์", "bad");
      } else { nat.renown = (nat.renown || 0) + 5; moodAll(s, nat, 5); api.news(s, nat, "jubilee", `ทายาทขึ้นครองราชย์เป็นองค์ที่ ${nat.gen} อย่างราบรื่น บารมี +5 มรดกราชวงศ์สะสม ${nat.legacy} (ฤดูกาลหน้าเริ่มด้วยทองและบารมีเพิ่ม)`, nat.cx, nat.cy, "ผลัดแผ่นดิน", "good"); }
      const sp = spouseOf(s, nat.id); if (sp >= 0) relate(s, nat.id, sp, 10);
    }
  }
  for (const w of S.wed) for (const id of w) { const nat = s.nations[id]; nat.gold += 10; if (nat.today) nat.today.tax += 10; }     // สินสมรส
  // ประเทศที่ระบบคุมยกย่องนักสู้เก่งสุดเป็นแม่ทัพ
  for (const nat of s.nations) if (!nat.player && nat.gold >= CHAMP_COST + 300 && champsOf(s, nat.id).length < 1) { const c = s.people.filter(p => p.alive && p.nation === nat.id && p.cls && !p.undead && adult(s, p)).sort((a, b) => (b.lvl || 1) - (a.lvl || 1))[0]; if (c) { c.champ = true; nat.gold -= CHAMP_COST; } }
}
function miracle(s, api, nat, kind, tgt) {
  const M = MIRACLES[kind]; nat.faith -= M.cost;
  if (kind === "manna") { const a = 40 + nat.pop * 6; nat.food += a; return `อาหารตกจากฟ้า ${a}`; }
  if (kind === "bless") { nat.festival = s.t + DAY; moodAll(s, nat, 12); return "ทั้งเมืองเฉลิมฉลอง"; }
  if (kind === "aegis") { nat.aegis = s.t + 2 * DAY; return "เกราะคุ้มเมือง 2 วัน"; }
  if (kind === "smite") { let k = 0; for (const b of s.beasts) if (b.target === nat.id && !b.world && !b.gone && b.hp > 0) { b.hp -= b.max * 0.4 + 100; if (b.hp <= 0) { b.hp = 0; b.gone = true; } s.events.push({ type: "siege", x: Math.floor(b.x), y: Math.floor(b.y) }); k++; } return `ฟ้าผ่าผู้บุกรุก ${k} ตัว`; }
  const c = s.people.filter(p => p.alive && p.nation === tgt.id && !p.cls && !p.undead && !p.controlled && !p.champ && adult(s, p)).sort((a, b) => a.mood - b.mood || a.id - b.id).slice(0, 2);
  for (const p of c) { api.release(s, p); if (p.carry) p.carry = null; p.nation = nat.id; p.home = -1; p.spouse = 0; p.x = nat.cx + 0.5; p.y = nat.cy + 1.5; p.state = "idle"; p.path = null; p.mood = 70; p.atk = null; }
  relate(s, nat.id, tgt.id, -15);
  api.news(s, tgt, "strike", `นักบวชของ${nat.name}เปลี่ยนใจชาวเมืองเรา ${c.length} คนให้ย้ายไปอยู่กับเขา`, tgt.cx, tgt.cy, "ชาวเมืองเปลี่ยนศรัทธา", "bad");
  return `ชาวเมือง${tgt.name} ${c.length} คนย้ายมาอยู่กับเรา`;
}
// เริ่มฤดูกาลใหม่: มรดกราชวงศ์จากฤดูกาลก่อนให้ทองและบารมีตั้งต้น
export function sagaSeason(s, keep) {
  saga(s);
  s.nations.forEach((nat, i) => { nat.gen = keep[i][0]; nat.legacy = keep[i][1]; nat.gold += Math.min(500, 50 * nat.legacy); nat.renown = (nat.renown || 0) + Math.min(100, 10 * nat.legacy); });
}

export function sagaCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error }), S = saga(s);
  switch (cmd.type) {
    case "champion": {
      const p = s.people.find(q => q.id === cmd.person);
      if (!p || !p.alive || p.nation !== nat.id || p.undead || !adult(s, p)) return fail("ไม่ใช่ประชากรของคุณ");
      if (!p.cls) return fail("ต้องเป็นนักสู้ที่มีอาชีพแล้ว");
      if (p.champ) return fail("เป็นแม่ทัพอยู่แล้ว");
      if (champsOf(s, nat.id).length >= champLimit(nat)) return fail(`ยศตอนนี้มีแม่ทัพได้ ${champLimit(nat)} คน เลื่อนยศเพื่อเพิ่ม`);
      if (nat.gold < CHAMP_COST) return fail(`ทองไม่พอ ต้องใช้ ${CHAMP_COST}`);
      nat.gold -= CHAMP_COST; p.champ = true; p.lvl = Math.min(99, (p.lvl || 1) + 2); p.life = undefined;
      api.news(s, nat, "hero", `${p.name} ได้รับแต่งตั้งเป็นแม่ทัพ พลังชีวิต 2.5 เท่า โจมตี 2 เท่า นักสู้รอบตัวตีแรงขึ้น 25% และสั่งแม่ทัพทีเดียวนักสู้ใกล้ตัว 6 คนตามไปด้วย`, p.x, p.y, "แต่งตั้งแม่ทัพ", "good");
      return { ok: true };
    }
    case "miracle": {
      const M = MIRACLES[cmd.kind]; if (!M) return fail("ไม่รู้จักปาฏิหาริย์นี้");
      if (!count(s, nat, "temple")) return fail("ต้องมีวิหารก่อน");
      if (nat.faith < M.cost) return fail(`ศรัทธาไม่พอ ต้องใช้ ${M.cost}`);
      let tgt = null;
      if (M.target) {
        tgt = s.nations[cmd.target]; if (!tgt || tgt.id === nat.id) return fail("เลือกประเทศเป้าหมายไม่ถูกต้อง");
        if (tgt.pop < 12) return fail("ประเทศนั้นคนน้อยเกินไป");
        if (tgt.player && !tgt.online) return fail("เจ้าของประเทศไม่อยู่ เผยแผ่ไม่ได้");
        if (bound(s, nat.id, tgt.id) || wed(s, nat.id, tgt.id)) return fail("ประเทศที่ผูกพันกันอยู่เผยแผ่ใส่กันไม่ได้");
      }
      if (cmd.kind === "aegis" && nat.aegis > s.t) return fail("เกราะคุ้มเมืองยังทำงานอยู่");
      return { ok: true, text: miracle(s, api, nat, cmd.kind, tgt) };
    }
    case "ship": {
      const np = count(s, nat, "port"); if (!np) return fail("ต้องมีท่าเรือก่อน");
      const out = S.fleets.reduce((a, f) => a + (f.from === nat.id ? f.n : 0), 0);
      if (nat.ships + out >= np * 3) return fail(`ท่าเรือ ${np} แห่งมีเรือรบได้ ${np * 3} ลำ`);
      if (nat.wood < SHIP_COST.wood || nat.gold < SHIP_COST.gold) return fail(`ต้องใช้ไม้ ${SHIP_COST.wood} ทอง ${SHIP_COST.gold}`);
      nat.wood -= SHIP_COST.wood; nat.gold -= SHIP_COST.gold; nat.ships++;
      return { ok: true, ships: nat.ships };
    }
    case "sail": {
      const port = portOf(s, nat); if (!port) return fail("ต้องมีท่าเรือก่อน");
      if (nat.ships < 1) return fail("ยังไม่มีเรือรบ");
      if (S.fleets.some(f => f.from === nat.id)) return fail("กองเรือชุดก่อนยังไม่กลับมา");
      const n = s.world.n, f = { id: S.nextFleet++, from: nat.id, kind: cmd.kind === "raid" ? "raid" : "hunt", to: -1, n: nat.ships, x: port.x + 0.5, y: port.y + 0.5, tx: 0, ty: 0, back: false, cargo: {}, note: "" };
      if (f.kind === "raid") {
        const to = s.nations[cmd.target]; if (!to || to.id === nat.id) return fail("เลือกประเทศเป้าหมายไม่ถูกต้อง");
        if (allied(s, nat.id, to.id)) return fail("มีสนธิสัญญาไม่รุกรานกันอยู่ ต้องฉีกก่อน");
        if (bound(s, nat.id, to.id) || wed(s, nat.id, to.id)) return fail("ประเทศที่ผูกพันกันอยู่ปล้นกันไม่ได้");
        if (to.player && !to.online) return fail("เจ้าของประเทศไม่อยู่ ปล้นทางทะเลไม่ได้");
        const tp = portOf(s, to) || { x: to.cx, y: to.cy }; f.to = to.id; f.tx = tp.x + 0.5; f.ty = tp.y + 0.5;
      } else { const a = api.rand(s) * 6.283; f.tx = Math.max(8, Math.min(n - 8, port.x + Math.cos(a) * 70)); f.ty = Math.max(8, Math.min(n - 8, port.y + Math.sin(a) * 70)); }
      nat.ships = 0; S.fleets.push(f);
      return { ok: true, n: f.n };
    }
    case "marry": {
      const to = s.nations[cmd.target]; if (!to || to.id === nat.id) return fail("เลือกประเทศไม่ถูกต้อง");
      if (spouseOf(s, nat.id) >= 0) return fail("ราชวงศ์เราเกี่ยวดองกับประเทศอื่นอยู่แล้ว ต้องหย่าก่อน");
      if (spouseOf(s, to.id) >= 0) return fail("ราชวงศ์นั้นเกี่ยวดองกับประเทศอื่นอยู่แล้ว");
      if (bound(s, nat.id, to.id)) return fail("เจ้าประเทศราชกับเมืองขึ้นเกี่ยวดองกันไม่ได้");
      if (to.player ? !allied(s, nat.id, to.id) : relOf(s, nat.id, to.id) < 10) return fail(to.player ? "ต้องมีสนธิสัญญากับผู้เล่นคนนั้นก่อน จึงถือว่าเขายินยอม" : "ความสัมพันธ์ยังไม่ดีพอ (ต้อง +10 ขึ้นไป) ส่งของขวัญก่อน");
      if (nat.gold < 100) return fail("ต้องมีสินสอด 100 ทอง");
      nat.gold -= 100; to.gold += 100; S.wed.push([nat.id, to.id]); relate(s, nat.id, to.id, 30);
      api.news(s, to, "jubilee", `ราชวงศ์เราเกี่ยวดองกับ${nat.name}แล้ว ได้สินสอด 100 ทอง ทั้งสองประเทศได้ทองวันละ 10 และโจมตีกันไม่ได้จนกว่าจะหย่า`, to.cx, to.cy, "อภิเษกสมรส", "good");
      api.news(s, nat, "jubilee", `ราชวงศ์เราเกี่ยวดองกับ${to.name}แล้ว ทั้งสองประเทศได้ทองวันละ 10 และโจมตีกันไม่ได้จนกว่าจะหย่า`, nat.cx, nat.cy, "อภิเษกสมรส", "good");
      return { ok: true };
    }
    case "divorce": {
      const sp = spouseOf(s, nat.id); if (sp < 0) return fail("ไม่ได้เกี่ยวดองกับใคร");
      S.wed = S.wed.filter(w => w[0] !== nat.id && w[1] !== nat.id); relate(s, nat.id, sp, -40);
      api.news(s, s.nations[sp], "nobles", `${nat.name}ประกาศหย่าขาดจากราชวงศ์เรา`, nat.cx, nat.cy, "ราชวงศ์แตกหัก", "bad");
      return { ok: true };
    }
  }
  return null;
}
