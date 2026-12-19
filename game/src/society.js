// สังคมและการทูต: บ้าน ความสุขและน้ำรายคน การป่วย อาชีพของชาวบ้าน ยศรายหน่วย สนธิสัญญา พันธมิตร ทูต และการปลุกเงาเป็นประชากร
// ไม่แตะหน้าจอ เป็นส่วนหนึ่งของตัวจำลอง
import { dpow } from "./dmath.js";
import { CFG, PATHS, CLASSES, NPC_CLASSES, MONSTERS, counter } from "./config.js";
import { houseCap, wellCap, knows } from "./realm.js";
import { REQ_GLAD } from "./requests.js";
import { skyMood } from "./climate.js";
import { taxOf, BROKE_MOOD } from "./treasury.js";
import { traitMood } from "./traits.js";
import { noteWhy, breakRep, repMod } from "./diplo.js";
// สายเงา: ปลุกเงาเป็นประชากรได้ไม่จำกัดต่อวัน (ยังต้องมีบ้านพอ) · raiseCap เก็บไว้ให้โค้ดเก่าเรียกได้
export const raiseCap = sk => 8 + 2 * Math.max(0, Math.min(10, Math.floor(Number(sk) || 0)));

const DAY = CFG.DAY;
export const MOOD_BASE = 60;           // ความสุขตั้งต้นก่อนบวกลบองค์ประกอบ
const hyp = (x, y) => Math.sqrt(x * x + y * y);
export const RANKS = ["พลทหาร", "ชำนาญศึก", "ยอดฝีมือ", "ตำนาน"];
const rankX = x => (x >= 80 ? 3 : x >= 30 ? 2 : x >= 10 ? 1 : 0);

/* ---------- ยศรายหน่วย: nat.units = ประสบการณ์ของหน่วยที่อยู่บ้าน เรียงมากไปน้อย ---------- */
export function units(nat) {
  const u = nat.units || (nat.units = []);
  while (u.length < nat.troops) u.push(0);
  if (u.length > nat.troops) u.length = Math.max(0, nat.troops);        // หน่วยที่เสียไปคือหน่วยประสบการณ์น้อยสุด
  return u;
}
export const takeUnits = (nat, k) => units(nat).splice(0, k);          // ออกศึก: หน่วยเก่งสุดไปก่อน
export function returnUnit(nat, xp) { const u = units(nat); u.push(xp); nat.troops++; u.sort((a, b) => b - a); }
export function gainVet(nat, x) { const u = units(nat); for (let i = 0; i < u.length; i++) u[i] += x; }
export const unitBonus = xp => 1 + 0.15 * rankX(xp);                    // ยศสูงขึ้น แรงขึ้นขั้นละ 15%
export function vetBonus(nat) { const u = units(nat); if (!u.length) return 1; let a = 0; for (const x of u) a += unitBonus(x); return a / u.length; }
export function rankCounts(nat) { const c = [0, 0, 0, 0]; for (const x of units(nat)) c[rankX(x)]++; return c; }
export const rankOf = nat => { const u = units(nat); return u.length ? rankX(u[0]) : 0; };

/* ---------- การทูต ---------- */
export const allied = (s, a, b) => s.pacts.some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
export const leagued = (s, a, b) => s.pacts.some(p => p[2] === 2 && ((p[0] === a && p[1] === b) || (p[0] === b && p[1] === a)));
export const relOf = (s, a, b) => s.rel[a * 7 + b] || 0;
export function relate(s, a, b, d, why) { const v = Math.max(-100, Math.min(100, relOf(s, a, b) + d)); s.rel[a * 7 + b] = s.rel[b * 7 + a] = v; if (why) noteWhy(s, a, b, d, why); }   // why = ที่มา (diplo.js เก็บให้หน้าจอแสดง)
export const relName = v => (v >= 50 ? "สนิทสนม" : v >= 20 ? "เป็นมิตร" : v > -20 ? "เฉย ๆ" : v > -50 ? "บาดหมาง" : "เป็นศัตรู");
// กำลังที่พันธมิตรส่งมาช่วยป้องกันเมือง (ครึ่งหนึ่งของหน่วยพิเศษที่อยู่บ้าน)
export function aidPower(s, nat) {
  let a = 0;
  for (const o of s.nations) if (o.id !== nat.id && o.troops > 0 && leagued(s, o.id, nat.id)) a += o.troops * 0.5 * 7 * PATHS[o.id].unit.power * vetBonus(o);
  return a;
}

export const personWork = p => (0.85 + 0.25 * (p.mood === undefined ? 60 : p.mood) / 100) * (p.sick ? 0.6 : 1);   // 0.85–1.10 · ป่วยทำงานได้ 60%
export const happyBirth = nat => 0.6 + 0.8 * nat.happy / 100;          // 0.6–1.4
export const wellsNeeded = nat => Math.max(0, Math.ceil((nat.pop - 15) / 20));
const count = (s, nat, type) => { let k = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === type) k++; return k; };
const GUARD = { sword: 0.6, saber: 0.55, great: 0.7, shield: 0.6, fighter: 0.6, bow: 0.55, mage: 0.6, healer: 0.2, assassin: 0.6 };

export function initSociety(s) {
  s.pacts = []; s.proposals = []; s.envoys = []; s.rel = new Array(49).fill(0);
  for (const nat of s.nations) Object.assign(nat, { happy: 60, mood: [], units: [], thirsty: false, sickCount: 0, raisedDay: 0, pactAt: 0 });
}

/* ---------- บ้าน: บ้านหลังละ 4 คน เมืองหลวง 10 คน คู่ครองและลูกอยู่บ้านเดียวกันถ้ามีที่ ---------- */
export function assignHomes(s) {
  const occ = new Map(), byId = new Map();
  const room = id => { const b = s.buildings[id]; return b && (b.type === "house" ? houseCap(b) : b.type === "capital" ? CFG.CAPITAL_CAP : 0) - (occ.get(id) || 0); };
  for (const p of s.people) {
    if (!p.alive) continue;
    byId.set(p.id, p);
    const b = s.buildings[p.home];
    if (b && b.nation === p.nation && room(p.home) > 0) occ.set(p.home, (occ.get(p.home) || 0) + 1); else p.home = -1;
  }
  const houses = s.nations.map(() => []);
  for (const b of s.buildings) if (b.type === "house") houses[b.nation].push(b.id);
  for (const p of s.people) {
    if (!p.alive || p.home >= 0) continue;
    const sp = byId.get(p.spouse), mo = byId.get(p.mother), cap = s.nations[p.nation].capital.id;
    let h = sp && sp.home >= 0 && room(sp.home) > 0 ? sp.home : mo && mo.home >= 0 && room(mo.home) > 0 ? mo.home : -1;
    if (h < 0) h = houses[p.nation].find(id => room(id) > 0);
    if (h === undefined || h < 0) h = room(cap) > 0 ? cap : -1;
    if (h >= 0) { p.home = h; occ.set(h, (occ.get(h) || 0) + 1); }
  }
}

// กำลังป้องกันจากชาวบ้าน: คนที่มีอาชีพสู้ตามอาชีพและเลเวล คนหลับไม่นับ
export function guardPower(s, nat) {
  const year = DAY * CFG.DAYS_PER_SEASON * 4;
  let g = 5, heal = 0;
  for (const p of s.people) {
    if (!p.alive || p.nation !== nat.id || p.undead || p.controlled || p.state === "sleep" || (s.t - p.born) / year < CFG.ADULT_AGE) continue;
    g += (p.cls ? GUARD[p.cls] * (1 + 0.12 * ((p.lvl || 1) - 1)) : 0.25) * (p.champ ? 3 : 1);
    if (p.cls === "healer") heal++;
  }
  return { power: g, safe: Math.max(0.3, 1 - 0.15 * heal) };
}
// ขับไล่ผู้บุกรุกสำเร็จ: ชาวบ้านที่ออกรบได้ประสบการณ์
export function guardXp(s, api, nat, xp) {
  const c = s.people.filter(p => p.alive && p.nation === nat.id && p.cls && !p.controlled && !p.undead);
  for (let k = 0; k < 3 && c.length; k++) {
    const p = c[Math.floor(api.rand(s) * c.length)];
    p.xp = (p.xp || 0) + xp;
    while ((p.lvl || 1) < 20 && p.xp >= Math.round(20 * dpow(p.lvl || 1, 1.5))) { p.xp -= Math.round(20 * dpow(p.lvl || 1, 1.5)); p.lvl = (p.lvl || 1) + 1; }
  }
}

export function dailySociety(s, api) {
  const year = DAY * CFG.DAYS_PER_SEASON * 4, n = s.world.n;
  for (const nat of s.nations) {
    const P = PATHS[nat.id], living = P.eat > 0;                       // เผ่าที่ไม่กินอาหาร (เงา) ไม่ต้องการน้ำและไม่ป่วย
    // แหล่งน้ำ: เมืองหลวงพอสำหรับ 15 คน บ่อน้ำบ่อละ 20 คน ต้องอยู่ห่างบ้านไม่เกิน 18 ช่อง
    const water = [{ x: nat.cx, y: nat.cy, left: 15 }];
    for (const b of s.buildings) if (b.nation === nat.id && b.type === "well") water.push({ x: b.x, y: b.y, left: wellCap(nat, b) });
    // เหตุระดับประเทศ
    const m = [];
    const add = (v, why) => { if (v) m.push([v, why]); };
    add(taxOf(nat).mood, `ภาษี${taxOf(nat).name}`);
    add(nat.broke ? -BROKE_MOOD : 0, "คลังถังแตก ค้างค่าบำรุง");
    add(living && nat.foodDays < 2 ? -20 : 0, "อาหารขาดแคลน");
    add(nat.plague > s.t ? -15 : 0, "โรคระบาด");
    add(s.beasts.some(b => b.target === nat.id) ? -15 : 0, "ถูกบุก");
    add(nat.festival > s.t - DAY ? 15 : 0, "เพิ่งฉลอง");
    add(count(s, nat, "market") ? 5 : 0, "มีตลาด");
    add(count(s, nat, "healer") ? 5 : 0, "มีหมอ");
    add(count(s, nat, "wall") ? 5 : 0, "มีกำแพง");
    add(nat.tools > 0 ? 5 : 0, "มีเครื่องมือ");
    add(nat.bread >= 1 ? 5 : 0, "มีขนมปังกิน");
    add(knows(nat, "philosophy") ? 5 : 0, "ปรัชญา");
    add(s.realm.lord[nat.id] >= 0 ? -10 : 0, "เป็นเมืองขึ้น");
    { const v = skyMood(s, nat); add(v, v < 0 ? "หนาว ฟืนไม่พอ" : "ฤดูใบไม้ผลิ"); }
    // อาคารให้ความสุข (เดิมบวกความสุขตรง ๆ ทุกวัน d แต้ม = เป้าหมายสูงขึ้นราว 3d เพราะความสุขขยับเข้าหาเป้าวันละหนึ่งในสาม จึงคิดเป็นองค์ประกอบ 3d ให้ผลเท่าเดิมแต่อธิบายได้)
    { let tl = 0; const tv = []; let ml = 0;
      for (const b of s.buildings) { if (b.nation !== nat.id || b.broken) continue; const L = b.lv || 1;
        if (b.type === "temple") tl = Math.max(tl, L); else if (b.type === "tavern") tv.push(1 + L); else if (b.type === "monument") ml = Math.max(ml, L); }
      tv.sort((a, b) => b - a);
      add(3 * tl, "วิหาร"); add(3 * ((tv[0] || 0) + (tv[1] || 0)), "โรงเตี๊ยม"); add(3 * ml, "อนุสาวรีย์"); }
    const base = MOOD_BASE + m.reduce((a, x) => a + x[0], 0);
    // รายคน: น้ำ บ้าน ความหิว การป่วย แล้วขยับความสุขเข้าหาค่าเป้าหมายวันละหนึ่งในสาม
    let sick = 0, sum = 0, cnt = 0, dry = 0, roof = 0, hungry = 0, glad = 0, goal = 0, tm = 0;
    const healer = count(s, nat, "healer") > 0;
    for (const p of s.people) {
      if (!p.alive || p.nation !== nat.id || p.undead) continue;
      let want = base;
      if (living) {
        const hb = s.buildings[p.home], hx = hb ? hb.x : nat.cx, hy = hb ? hb.y : nat.cy;
        let best = null, bd = 18;
        for (const w of water) { if (w.left < 1) continue; const d = hyp(w.x - hx, w.y - hy); if (d <= bd) { bd = d; best = w; } }
        if (best) { best.left--; p.thirst = false; } else { p.thirst = true; dry++; want -= 15; }
        if (p.hunger > 40) { hungry++; want -= 20; }
      }
      if (p.home < 0) { roof++; want -= 15; }
      if (p.glad > s.t) { want += REQ_GLAD; glad++; }                               // คำขอที่ได้รับการตอบสนอง: อารมณ์ดีไปอีกหลายวัน
      { const v = traitMood(nat, p); want += v; tm += v; }                          // นิสัย: ร่าเริง เครียดง่าย คนโลภกับภาษี (traits.js)
      if (living && !p.controlled) {
        if (p.plg) { if (p.sick > s.t) { sick++; want -= 10; } }     // โรคระบาด: ตาย หาย และยา คิดที่ plague.js
        else if (p.sick) {
          if (nat.med >= 1) { nat.med -= 1; p.sick = 0; }                // มียาก็หาย
          else if (p.sick <= s.t) p.sick = 0;                            // หายเอง
          else if (api.rand(s) < (healer ? 0.03 : 0.07)) { api.kill(s, p, "ป่วยตาย"); continue; }
          else { sick++; want -= 10; }
        } else if (api.rand(s) < 0.008 * (knows(nat, "medicine") ? 0.5 : 1) * (p.thirst ? 3 : 1) * (healer ? 0.5 : 1)) { p.sick = s.t + 3 * DAY; sick++; }
      }
      const tw = Math.max(0, Math.min(100, want)); goal += tw;
      p.mood = Math.round(p.mood + (tw - p.mood) / 3);
      sum += p.mood; cnt++;
    }
    if (cnt) { add(-Math.round(15 * dry / cnt), `ขาดน้ำ ${dry} คน`); add(-Math.round(15 * roof / cnt), `ไม่มีบ้าน ${roof} คน`); add(-Math.round(20 * hungry / cnt), `หิว ${hungry} คน`); add(-Math.round(10 * sick / cnt), `ป่วย ${sick} คน`); add(Math.round(REQ_GLAD * glad / cnt), `ทำตามคำขอ ${glad} คน`); add(Math.round(tm / cnt), "นิสัยชาวเมือง"); }
    nat.mood = m; nat.happy = cnt ? Math.round(sum / cnt) : 60; nat.moodGoal = cnt ? Math.round(goal / cnt) : 60;
    nat.thirsty = dry > 0; nat.dry = dry; nat.sickCount = sick; nat.raisedDay = 0;
    // สายที่ไม่มีลูก (เงา): ประเทศที่ไม่มีผู้เล่นคุมมีเงาเร่ร่อนมาเข้าร่วมเอง ไม่อย่างนั้นจะสูญพันธุ์
    if (P.noBirth && !nat.player && !nat.dormant && nat.pop < nat.popCap && api.rand(s) < 0.5) addShadow(s, api, nat);
    // เมืองที่เหลือคนน้อยกว่า 6: มีคนย้ายเข้ามาวันละ 2 คน (ชายหญิงอย่างละคน) ทุกเผ่ารวมเงา ไม่ดูอาหารหรือบ้าน ไม่งั้นเมืองที่เหลือคนเดียวจะไม่มีวันฟื้น
    if (!nat.dormant && nat.pop < 6) { const year = DAY * CFG.DAYS_PER_SEASON * 4; for (const sex of ["F", "M"]) { const q = api.addPerson(s, nat.id, nat.cx + 0.5, nat.cy + 1.5, sex, s.t - (16 + api.rand(s) * 6) * year, 0, 0); nat.pop++; if (api.logEvent) api.logEvent(s, nat.id, `${q.name} ย้ายเข้ามาอยู่ด้วย`); } }
  }
  // ความสัมพันธ์: คู่สัญญาสนิทขึ้นช้า ๆ ที่เหลือค่อย ๆ ลืมเรื่องเก่า
  for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) {
    const v = relOf(s, a, b);
    if (allied(s, a, b)) { if (v < 50) relate(s, a, b, 1); } else if (v !== 0) relate(s, a, b, v > 0 ? -1 : 1);
  }
  for (let i = s.proposals.length - 1; i >= 0; i--) if (s.t - s.proposals[i][2] > 3 * DAY) s.proposals.splice(i, 1);   // ข้อเสนอค้างเกิน 3 วันตกไป
}
function addShadow(s, api, nat) {
  const year = DAY * CFG.DAYS_PER_SEASON * 4;
  return api.addPerson(s, nat.id, nat.cx + 0.5, nat.cy + 1.5, api.rand(s) < 0.5 ? "M" : "F", s.t - (16 + api.rand(s) * 6) * year, 0, 0);
}

/* ---------- ทูต: ข้อเสนอเดินทางไปกับทูต ถึงเมืองปลายทางแล้วจึงมีผล ---------- */
const KIND = { 1: "สนธิสัญญาไม่รุกราน", 2: "พันธมิตรทางทหาร" };
function seal(s, a, b, level) {
  const k = s.pacts.findIndex(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a));
  if (k >= 0) s.pacts[k][2] = Math.max(s.pacts[k][2] || 1, level); else s.pacts.push([a, b, level]);
  relate(s, a, b, level === 2 ? 15 : 10, level === 2 ? "เป็นพันธมิตร" : "ทำสนธิสัญญา");
}
function deliver(s, api, e) {
  const A = s.nations[e.from], B = s.nations[e.to], lv = e.level;
  if (B.player) {
    s.proposals.push([A.id, B.id, s.t, lv]);
    return api.news(s, B, "pact", `ทูตจาก${A.name}มาถึง เสนอ${KIND[lv]} ตอบรับได้ที่การ์ดของประเทศนั้น`, A.cx, A.cy, "ทูตมาเยือน", "good");
  }
  // ประเทศที่ไม่มีผู้เล่น: ตัดสินจากความสัมพันธ์และวงจรแพ้ชนะของสาย
  const r = relOf(s, A.id, B.id) + repMod(s, A.id), ok = lv === 2 ? r >= 25 : r >= -10 && (counter(B.id, A.id) <= 1 || r >= 20) && api.rand(s) < 0.85;
  if (ok) { seal(s, A.id, B.id, lv); api.news(s, A, "pact", `${B.name}ตอบรับ${KIND[lv]}`, B.cx, B.cy, lv === 2 ? "เป็นพันธมิตรกันแล้ว" : "สนธิสัญญามีผล", "good"); }
  else api.news(s, A, "pact", `${B.name}ปฏิเสธ${KIND[lv]} ความสัมพันธ์ยังไม่ดีพอ ลองส่งบรรณาการก่อน`, B.cx, B.cy, "ถูกปฏิเสธ", "bad");
}
// เรียกทุกชั่วโมงในเกม
export function stepSociety(s, api) {
  for (let i = s.envoys.length - 1; i >= 0; i--) {
    const e = s.envoys[i], to = s.nations[e.to], dx = to.cx + 0.5 - e.x, dy = to.cy + 2.5 - e.y, d = hyp(dx, dy);
    if (d < 2) { s.envoys.splice(i, 1); deliver(s, api, e); continue; }
    const sp = Math.min(d, knows(s.nations[e.from], "logistics") ? 32 : 22); e.x += dx / d * sp; e.y += dy / d * sp;
  }
}

export function socCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error });
  switch (cmd.type) {
    case "raise": {                                  // สายเงา: ปลุกเงาของสัตว์ประหลาดที่ล่าได้ขึ้นมาเป็นประชากร
      if (!PATHS[nat.id].noBirth) return fail("สายนี้ปลุกเงาเป็นประชากรไม่ได้");
      if (!s.people.some(p => p.nation === nat.id && p.controlled && p.alive)) return fail("ต้องสิงร่างออกไปล่าเอง");
      if (nat.pop >= nat.popCap) return fail("บ้านไม่พอ สร้างบ้านเพิ่มก่อน");
      const p = addShadow(s, api, nat); if (typeof cmd.kind === "string" && MONSTERS[cmd.kind]) { p.shade = cmd.kind; p.cls = Object.keys(CLASSES)[0]; p.lvl = Math.max(1, Math.min(60, Math.floor(Number(cmd.lvl) || 1))); p.name = `เงา${MONSTERS[cmd.kind].name} ${p.name}`; } nat.raisedDay++; nat.pop++; nat.births++;
      api.logEvent(s, nat.id, `ปลุกเงาขึ้นเป็นประชากร: ${p.name}`);
      return { ok: true, name: p.name, id: p.id };
    }
    case "train": {                                  // เปลี่ยนอาชีพของประชากร
      const p = s.people.find(q => q.id === cmd.person);
      if (!p || !p.alive || p.nation !== nat.id || p.undead) return fail("ไม่ใช่ประชากรของคุณ");
      if (!CLASSES[cmd.cls] || p.cls === cmd.cls) return fail("เลือกอาชีพไม่ถูกต้อง");
      if (nat.gold < 20) return fail("ทองไม่พอ ต้องใช้ 20");
      nat.gold -= 20; p.cls = cmd.cls; p.lvl = 1; p.xp = 0; p.hp = -1;
      return { ok: true };
    }
    case "pact": case "ally": {                      // เสนอสนธิสัญญาไม่รุกราน หรือยกระดับเป็นพันธมิตรทางทหาร
      const to = s.nations[cmd.target], lv = cmd.type === "ally" ? 2 : 1;
      if (!to || to.id === nat.id) return fail("เลือกประเทศไม่ถูกต้อง");
      if (lv === 1 && allied(s, nat.id, to.id)) return fail("มีสนธิสัญญากันอยู่แล้ว");
      if (lv === 2 && !allied(s, nat.id, to.id)) return fail("ต้องมีสนธิสัญญาไม่รุกรานกันก่อน");
      if (lv === 2 && leagued(s, nat.id, to.id)) return fail("เป็นพันธมิตรกันอยู่แล้ว");
      if (s.t < nat.pactAt) return fail(`เพิ่งฉีกสนธิสัญญา รออีก ${Math.ceil((nat.pactAt - s.t) / 60)} ชั่วโมงในเกม`);
      const back = s.proposals.findIndex(p => p[0] === to.id && p[1] === nat.id && (p[3] || 1) === lv);
      if (back >= 0) {                               // อีกฝ่ายเสนอมาก่อนแล้ว = ตกลง
        s.proposals.splice(back, 1); seal(s, to.id, nat.id, lv);
        api.news(s, to, "pact", `${nat.name}ตอบรับ${KIND[lv]}`, nat.cx, nat.cy, lv === 2 ? "เป็นพันธมิตรกันแล้ว" : "สนธิสัญญามีผล", "good");
        return { ok: true, made: true };
      }
      if (s.proposals.some(p => p[0] === nat.id && p[1] === to.id) || s.envoys.some(e => e.from === nat.id && e.to === to.id)) return fail("ส่งทูตไปแล้ว รอคำตอบ");
      s.envoys.push({ id: s.nextDeal++, from: nat.id, to: to.id, level: lv, x: nat.cx + 0.5, y: nat.cy + 2.5 });
      return { ok: true };
    }
    case "pactBreak": {
      const k = s.pacts.findIndex(p => (p[0] === nat.id && p[1] === cmd.target) || (p[1] === nat.id && p[0] === cmd.target));
      if (k < 0) return fail("ไม่มีสนธิสัญญากับประเทศนี้");
      const plv = s.pacts[k][2] || 1; s.pacts.splice(k, 1); nat.pactAt = s.t + 2 * DAY; relate(s, nat.id, cmd.target, -30, "ฉีกสนธิสัญญา"); breakRep(s, api, nat, cmd.target, plv);
      for (const p of s.people) if (p.alive && p.nation === nat.id) p.mood = Math.max(0, p.mood - 15);
      nat.happy = Math.max(0, nat.happy - 15);
      for (const o of s.nations) if (o.id !== nat.id) api.news(s, o, "pact", `${nat.name}ฉีกสนธิสัญญากับ${s.nations[cmd.target].name}`, nat.cx, nat.cy, "สนธิสัญญาถูกฉีก", "bad");
      return { ok: true };
    }
  }
  return null;
}
// ขยับความสุขของทุกคนในประเทศพร้อมกัน (เหตุการณ์การเมือง)
export function moodAll(s, nat, d) {
  for (const p of s.people) if (p.alive && p.nation === nat.id) p.mood = Math.max(0, Math.min(100, (p.mood === undefined ? 60 : p.mood) + d));
  nat.happy = Math.max(0, Math.min(100, nat.happy + d));
}
