// เหตุการณ์สุ่ม: ภัยพิบัติ โรคระบาด สัตว์ประหลาดบุก การเมืองภายใน และเรื่องดี ความรุนแรงระดับกลาง
// ไม่แตะ DOM เรียกจาก sim.js ผ่าน api = { rand, kill, addPerson, logEvent, ageYears }
import { CFG, MONSTERS, CLASSES, PATHS } from "./config.js";
import { passable } from "./world.js";

const DAY = CFG.DAY;
// w = น้ำหนักการสุ่ม, big = เหตุการณ์ใหญ่ (ถ้าประเทศมีผู้เล่น จะเกิดเฉพาะตอนผู้เล่นออนไลน์)
export const EVENTS = {
  harvest:  { w: 3, tone: "good", title: "เก็บเกี่ยวอุดมสมบูรณ์" },
  merchant: { w: 3, tone: "good", title: "กองคาราวานพ่อค้า" },
  migrants: { w: 2, tone: "good", title: "ผู้อพยพมาขออยู่ด้วย" },
  festival: { w: 2, tone: "good", title: "เทศกาลเฉลิมฉลอง" },
  hero:     { w: 1, tone: "good", title: "ผู้มีพรสวรรค์ปรากฏตัว" },
  storm:    { w: 2, tone: "bad", title: "พายุใหญ่" },
  drought:  { w: 2, tone: "bad", title: "ภัยแล้ง" },
  thieves:  { w: 2, tone: "bad", title: "โจรปล้นคลัง" },
  strike:   { w: 2, tone: "bad", title: "ชาวบ้านประท้วงหยุดงาน" },
  fire:     { w: 2, tone: "bad", big: true, title: "ไฟไหม้" },
  plague:   { w: 1.5, tone: "bad", big: true, title: "โรคระบาด" },
  raid:     { w: 3, tone: "bad", big: true, title: "ฝูงสัตว์ประหลาดบุก" },
  boss:     { w: 0.7, tone: "bad", big: true, title: "จอมอสูรปรากฏตัว" },
};
const KEYS = Object.keys(EVENTS);

function news(s, nat, key, text, x = nat.cx, y = nat.cy, title = EVENTS[key].title, tone = EVENTS[key].tone) {
  const item = { t: s.t, nation: nat.id, key, title, text, tone, x, y };
  s.news.push(item); if (s.news.length > 80) s.news.shift();
  s.events.push({ type: "news", item });
}

function spawnBeasts(s, api, nat, kind, count, lvl) {
  const n = s.world.n;
  for (let tries = 0; tries < 40; tries++) {
    const ang = api.rand(s) * 6.283, d = CFG.TERRITORY + 8, x = nat.cx + Math.cos(ang) * d, y = nat.cy + Math.sin(ang) * d;
    if (!(x > 1 && y > 1 && x < n - 1 && y < n - 1) || !passable(s.world.tile[(y | 0) * n + (x | 0)])) continue;
    const def = MONSTERS[kind];
    for (let i = 0; i < count; i++) {
      const hp = Math.round(def.hp * (1 + 0.35 * (lvl - 1)));
      s.beasts.push({ id: s.nextId++, kind, lvl, x: x + (api.rand(s) - 0.5) * 3, y: y + (api.rand(s) - 0.5) * 3, hp, max: hp, dmg: def.dmg * (1 + 0.25 * (lvl - 1)), target: nat.id, hold: 0, gone: false });
    }
    return [x, y];
  }
  return null;
}

const HANDLERS = {
  harvest(s, api, nat) { const amt = 30 + nat.pop * 4; nat.food += amt; news(s, nat, "harvest", `ผลผลิตปีนี้งามเป็นพิเศษ ได้อาหารเพิ่ม ${amt}`); },
  merchant(s, api, nat) { const amt = 25 + nat.pop; nat.wood += amt; news(s, nat, "merchant", `พ่อค้าเร่แวะมาแลกของ ได้ไม้เพิ่ม ${amt}`); },
  migrants(s, api, nat) {
    const room = Math.min(3, nat.popCap - nat.pop); if (room < 1) return false;
    const yearMin = DAY * CFG.DAYS_PER_SEASON * 4;
    for (let i = 0; i < room; i++) api.addPerson(s, nat.id, nat.cx + 0.5, nat.cy + 0.5, api.rand(s) < 0.5 ? "M" : "F", s.t - (17 + api.rand(s) * 12) * yearMin, 0, 0);
    news(s, nat, "migrants", `คนเร่ร่อน ${room} คนขอเข้ามาอยู่ในประเทศ`);
  },
  festival(s, api, nat) { for (const p of s.people) if (p.nation === nat.id) p.hunger = 0; nat.festival = s.t + DAY; news(s, nat, "festival", "ผู้คนเฉลิมฉลองกันทั้งเมือง ทุกคนอิ่มหนำและมีกำลังใจ"); },
  hero(s, api, nat) {
    const c = s.people.filter(p => p.alive && p.nation === nat.id && !p.cls && api.ageYears(s, p) >= CFG.ADULT_AGE);
    if (!c.length) return false;
    const p = c[Math.floor(api.rand(s) * c.length)], ids = Object.keys(CLASSES);
    p.cls = ids[Math.floor(api.rand(s) * ids.length)]; p.lvl = 3; p.xp = 0; p.hp = -1;
    news(s, nat, "hero", `${p.name} ตื่นรู้พลังอาชีพ${CLASSES[p.cls].name} เริ่มที่เลเวล 3 สิงร่างได้เลย`, p.x, p.y);
  },
  storm(s, api, nat) {
    let k = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === "farm" && b.growth > 0) { b.growth = 0; k++; }
    if (!k) return false;
    news(s, nat, "storm", `พายุพัดพืชผลในไร่เสียหาย ${k} แปลง ต้องปลูกใหม่`);
  },
  drought(s, api, nat) { if (nat.id === 4) return false; nat.drought = s.t + 2 * DAY; news(s, nat, "drought", "ฝนทิ้งช่วง พืชในไร่โตช้าลงครึ่งหนึ่งเป็นเวลา 2 วัน"); },
  thieves(s, api, nat) {
    const f = Math.floor(nat.food * 0.2), w = Math.floor(nat.wood * 0.2); if (f + w < 10) return false;
    nat.food -= f; nat.wood -= w; news(s, nat, "thieves", `โจรลอบเข้าคลังกลางดึก เสียอาหาร ${f} และไม้ ${w}`);
  },
  strike(s, api, nat) {
    if (PATHS[nat.id].eat === 0 || nat.foodDays > 6 || nat.pop < 10) return false;      // ประท้วงเมื่ออาหารเริ่มขาดเท่านั้น
    for (const p of s.people) if (p.nation === nat.id && !p.controlled) p.wait = Math.max(p.wait, 300);
    news(s, nat, "strike", "ชาวบ้านไม่พอใจที่อาหารเหลือน้อย พากันหยุดงาน 5 ชั่วโมง");
  },
  fire(s, api, nat) {
    if (nat.id === 5) return false;                 // สายไฟ: สิ่งก่อสร้างไม่ไหม้
    const c = s.buildings.filter(b => b.nation === nat.id && (b.type === "house" || b.type === "farm" || b.type === "store"));
    if (c.length < 3) return false;
    const b = c[Math.floor(api.rand(s) * c.length)], name = { house: "บ้าน", farm: "ไร่", store: "โกดัง" }[b.type];
    for (const p of s.people) if (p.bld === b.id) { p.bld = -1; p.state = "idle"; p.path = null; if (p.job) { nat.jc[p.job]--; p.job = null; } }
    if (b.type === "house") nat.popCap -= CFG.HOUSE_CAP;
    b.type = "gone"; b.gone = true; s.bgrid[b.y * s.world.n + b.x] = -1;
    s.events.push({ type: "fire", x: b.x, y: b.y });
    news(s, nat, "fire", `${name}หลังหนึ่งถูกไฟไหม้วอดทั้งหลัง`, b.x, b.y);
  },
  plague(s, api, nat) { if (nat.id === 3 || nat.pop < 10 || nat.plague > s.t) return false; nat.plague = s.t + 3 * DAY; news(s, nat, "plague", "โรคร้ายแพร่ในเมือง 3 วัน ผู้คนล้มป่วยและอาจเสียชีวิต"); },
  raid(s, api, nat, year) {
    const kind = ["wolf", "goblin", "skeleton"][Math.floor(api.rand(s) * 3)], count = 3 + Math.min(5, Math.floor(nat.pop / 10)), lvl = Math.min(6, 1 + Math.floor(year / 2));
    const at = spawnBeasts(s, api, nat, kind, count, lvl); if (!at) return false;
    news(s, nat, "raid", `${MONSTERS[kind].name} ${count} ตัว (เลเวล ${lvl}) กำลังมุ่งหน้าเข้าเมือง สิงร่างออกไปสู้ หรือปล่อยให้ชาวบ้านรับมือเอง`, at[0], at[1]);
  },
  boss(s, api, nat, year) {
    if (year < 2) return false;
    const lvl = Math.min(6, Math.floor(year / 2)), at = spawnBeasts(s, api, nat, "boss", 1, lvl); if (!at) return false;
    news(s, nat, "boss", `${MONSTERS.boss.name} เลเวล ${lvl} กำลังเดินเข้าหาเมือง ถ้าปล่อยไว้จะเสียหายหนัก`, at[0], at[1]);
  },
};

// เรียกวันละครั้ง
export function rollEvents(s, api, year) {
  for (const nat of s.nations) {
    if (nat.plague > s.t) {                           // โรคระบาดกำลังเดิน
      for (const p of s.people) if (p.alive && p.nation === nat.id && !p.controlled && api.rand(s) < 0.045) api.kill(s, p, "โรคระบาด");
    } else if (nat.plague) { nat.plague = 0; news(s, nat, "plague", "โรคระบาดสงบลงแล้ว", nat.cx, nat.cy, "โรคระบาดสงบ", "good"); }
    if (nat.drought && nat.drought <= s.t) nat.drought = 0;
    if (nat.frost && nat.frost <= s.t) nat.frost = 0;
    if (nat.fear && nat.fear <= s.t) nat.fear = 0;
    if (s.t < 2 * DAY || nat.pop < 4 || api.rand(s) > 0.22) continue;
    let total = 0; for (const k of KEYS) total += EVENTS[k].w;
    let r = api.rand(s) * total, key = KEYS[0];
    for (const k of KEYS) { r -= EVENTS[k].w; if (r <= 0) { key = k; break; } }
    if (EVENTS[key].big && nat.player && !nat.online) continue;      // เหตุการณ์ใหญ่รอเจ้าของประเทศออนไลน์
    if (EVENTS[key].big && s.beasts.some(b => b.target === nat.id)) continue;
    HANDLERS[key](s, api, nat, year);
  }
}

// เรียกทุกนาทีเกม: ฝูงที่บุกเดินเข้าหาเมืองหลวง ถึงแล้วอาละวาดจนกว่าจะถูกปราบ
export function stepBeasts(s, api) {
  const n = s.world.n;
  for (let i = s.beasts.length - 1; i >= 0; i--) {
    const b = s.beasts[i], nat = s.nations[b.target], def = MONSTERS[b.kind];
    if (b.gone || b.hp <= 0) {
      s.beasts.splice(i, 1);
      if (!s.beasts.some(q => q.target === nat.id)) news(s, nat, "raid", "ผู้บุกรุกถูกปราบหมดแล้ว เมืองกลับมาสงบ", nat.cx, nat.cy, "ขับไล่ผู้บุกรุกสำเร็จ", "good");
      continue;
    }
    if (s.t < b.hold) continue;                       // ผู้เล่นกำลังสู้กับตัวนี้อยู่ ชั้นแอ็กชันเป็นคนขยับ
    const dx = nat.cx + 0.5 - b.x, dy = nat.cy + 0.5 - b.y, d = Math.hypot(dx, dy);
    if (d > 4) {
      const sp = 0.1, nx = b.x + dx / d * sp, ny = b.y + dy / d * sp;
      if (passable(s.world.tile[(b.y | 0) * n + (nx | 0)])) b.x = nx;
      if (passable(s.world.tile[(ny | 0) * n + (b.x | 0)])) b.y = ny;
    } else if ((s.t + b.id * 7) % 60 === 0) {
      const boss = b.kind === "boss";
      nat.food = Math.max(0, nat.food - (boss ? 8 : 2));
      b.hp -= (5 + nat.adults * 0.4) * (boss ? 2 : 1) * (PATHS[nat.id].defend || 1);  // ชาวบ้านช่วยกันสู้
      if (api.rand(s) < (boss ? 0.12 : 0.03)) {
        const near = s.people.filter(p => p.alive && p.nation === nat.id && !p.controlled && p.state !== "sleep" && Math.hypot(p.x - b.x, p.y - b.y) < 8);
        if (near.length) api.kill(s, near[Math.floor(api.rand(s) * near.length)], `ถูก${def.name}ฆ่า`);
      }
    }
  }
}

// ก่อเหตุประจำสายของ from ใส่ to คืน true หรือข้อความว่าทำไมไม่ได้
export function castCurse(s, api, from, to) {
  const c = PATHS[from.id].curse, title = `${from.name}ก่อเหตุ: ${c.name}`, year = Math.floor(s.t / (DAY * CFG.DAYS_PER_SEASON * 4)) + 1;
  const tell = (text, x = to.cx, y = to.cy) => { news(s, to, "curse", text, x, y, title, "bad"); news(s, from, "curse", `ก่อเหตุ "${c.name}" ใส่${to.name}สำเร็จ`, x, y, "ก่อเหตุสำเร็จ", "good"); return true; };
  const lvl = Math.min(6, 1 + Math.floor(year / 2));
  switch (PATHS[from.id].id) {
    case "necro": { const at = spawnBeasts(s, api, to, "skeleton", 5, lvl); return at ? tell("โครงกระดูก 5 ตนลุกจากดินนอกเมืองและกำลังเดินเข้ามา", at[0], at[1]) : "หาที่ปล่อยฝูงไม่ได้"; }
    case "shadow": { const f = Math.floor(to.food * 0.15), w = Math.floor(to.wood * 0.15); to.food -= f; to.wood -= w; from.food += f; from.wood += w; return tell(`เงาลอบเข้าคลัง อาหาร ${f} และไม้ ${w} หายไป`); }
    case "beast": {
      const at = spawnBeasts(s, api, to, "wolf", 5, lvl); if (!at) return "หาที่ปล่อยฝูงไม่ได้";
      for (const b of s.buildings) if (b.nation === to.id && b.type === "farm") b.growth = 0;
      return tell("ฝูงหมาป่า 5 ตัวบุกเข้ามาและเหยียบไร่เสียหายทั้งหมด", at[0], at[1]);
    }
    case "plague": if (to.id === 3) return "ชาวแมลงไม่ติดโรค"; if (to.plague > s.t) return "เมืองนั้นมีโรคระบาดอยู่แล้ว"; to.plague = s.t + 3 * DAY; return tell("โรคร้ายถูกปล่อยเข้าเมือง จะระบาด 3 วัน");
    case "ice": to.frost = s.t + 2 * DAY; return tell("อากาศหนาวจัดผิดฤดู ไร่หยุดโต 2 วัน");
    case "fire": {
      if (to.id === 5) return "สิ่งก่อสร้างของสายไฟไม่ไหม้";
      const c2 = s.buildings.filter(b => b.nation === to.id && (b.type === "house" || b.type === "farm" || b.type === "store")); if (!c2.length) return "ไม่มีอะไรให้เผา";
      let at = null;
      for (let k = 0; k < 2 && c2.length; k++) {
        const b = c2.splice(Math.floor(api.rand(s) * c2.length), 1)[0];
        for (const p of s.people) if (p.bld === b.id) { p.bld = -1; p.state = "idle"; p.path = null; if (p.job) { to.jc[p.job]--; p.job = null; } }
        if (b.type === "house") to.popCap -= CFG.HOUSE_CAP;
        b.type = "gone"; b.gone = true; s.bgrid[b.y * s.world.n + b.x] = -1; s.events.push({ type: "fire", x: b.x, y: b.y }); at = b;
      }
      return tell("ไฟลุกไหม้สิ่งก่อสร้างวอดไป 2 หลัง", at.x, at.y);
    }
    case "dragon": to.fear = s.t + 2 * DAY; for (const p of s.people) if (p.nation === to.id && !p.controlled) p.wait = Math.max(p.wait, 720); return tell("เงามังกรบินวนเหนือเมือง ผู้คนหวาดกลัว หยุดงานครึ่งวันและไม่มีเด็กเกิด 2 วัน");
  }
  return "สายนี้ยังก่อเหตุไม่ได้";
}
