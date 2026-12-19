import { fenceAt, batter } from "./fence.js";
// เหตุการณ์สุ่ม: ภัยพิบัติ โรคระบาด สัตว์ประหลาดบุก การเมืองภายใน และเรื่องดี ความรุนแรงระดับกลาง
// ไม่แตะ DOM เรียกจาก sim.js ผ่าน api = { rand, kill, addPerson, logEvent, ageYears }
import { terr } from "./terr.js";
import { weekAdd, counts } from "./weekly.js";
import { CFG, MONSTERS, CLASSES, NPC_CLASSES, PATHS, counter } from "./config.js";
import { loot, armsBonus } from "./economy.js";
import { vetBonus, gainVet, returnUnit, unitBonus, guardPower, guardXp, aidPower, moodAll, leagued } from "./society.js";
import { passable } from "./world.js";
import { threat, raidLvl, hasSiege } from "./frontier.js";
import { siegeHit, stepWorldBoss, recountCap, warMul, troopCap } from "./realm.js";
import { startFire, isFlammable } from "./fire.js";
import { awayNews } from "./away.js";
import { embark, shipHold } from "./naval.js";
import { feastWait, taxStep, FEAST_CD } from "./treasury.js";
import { seedPlague } from "./plague.js";

const hyp = (x, y) => Math.sqrt(x * x + y * y);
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
  revolt:   { w: 2, tone: "bad", big: true, title: "กบฏในเมือง" },
  nobles:   { w: 2, tone: "bad", title: "ขุนนางเรียกร้อง" },
  jubilee:  { w: 2, tone: "good", title: "ราษฎรถวายพระพร" },
  deserter: { w: 1, tone: "bad", title: "ทหารหนีทัพ" },
};
const KEYS = Object.keys(EVENTS);

export function news(s, nat, key, text, x = nat.cx, y = nat.cy, title = EVENTS[key].title, tone = EVENTS[key].tone) {
  const item = { t: s.t, nation: nat.id, key, title, text, tone, x, y };
  s.news.push(item); if (s.news.length > 80) s.news.shift(); awayNews(nat, item);
  s.events.push({ type: "news", item });
}

export function spawnBeasts(s, api, nat, kind, count, lvl) {
  const n = s.world.n;
  for (let tries = 0; tries < 120; tries++) {
    const ux = api.rand(s) * 2 - 1, uy = api.rand(s) * 2 - 1, ul = hyp(ux, uy) || 1, d = terr(nat) + 8 - (tries > 40 ? (tries - 40) * 0.25 : 0), x = nat.cx + ux / ul * d, y = nat.cy + uy / ul * d;
    if (!(x > 1 && y > 1 && x < n - 1 && y < n - 1) || !passable(s.world.tile[(y | 0) * n + (x | 0)])) continue;
    if (tries < 90) { let clear = true; for (let k = 1; k < 16 && clear; k++) { const lx = x + (nat.cx + 0.5 - x) * k / 16, ly = y + (nat.cy + 0.5 - y) * k / 16; clear = passable(s.world.tile[(ly | 0) * n + (lx | 0)]); } if (!clear) continue; }     // เลือกจุดที่เดินตรงเข้าเมืองได้ก่อน ฝูงจะได้ไม่ติดน้ำหรือภูเขา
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
  merchant(s, api, nat) { const g = ["wood", "stone", "iron", "tools"][Math.floor(api.rand(s) * 4)], amt = g === "tools" ? 3 : g === "iron" ? 8 : 20, gold = 10 + nat.pop; nat[g] += amt; nat.gold += gold; news(s, nat, "merchant", `พ่อค้าเร่แวะมาค้าขาย ได้${{ wood: "ไม้", stone: "หิน", iron: "เหล็ก", tools: "เครื่องมือ" }[g]} ${amt} และทอง ${gold}`); },
  migrants(s, api, nat) {
    const room = Math.min(3, nat.popCap - nat.pop); if (room < 1) return false;
    const yearMin = DAY * CFG.DAYS_PER_SEASON * 4;
    for (let i = 0; i < room; i++) api.addPerson(s, nat.id, nat.cx + 0.5, nat.cy + 0.5, api.rand(s) < 0.5 ? "M" : "F", s.t - (17 + api.rand(s) * 12) * yearMin, 0, 0);
    news(s, nat, "migrants", `คนเร่ร่อน ${room} คนขอเข้ามาอยู่ในประเทศ`);
  },
  festival(s, api, nat) { if (feastWait(s, nat) > 0 || nat.festival > s.t) return false; nat.feastAt = s.t + FEAST_CD * DAY;      // ติดคูลดาวน์งานฉลองเหมือนกัน
    for (const p of s.people) if (p.nation === nat.id) p.hunger = 0; nat.festival = s.t + DAY; news(s, nat, "festival", "ผู้คนเฉลิมฉลองกันทั้งเมือง ทุกคนอิ่มหนำและมีกำลังใจ"); },
  hero(s, api, nat) {
    const c = s.people.filter(p => p.alive && p.nation === nat.id && !p.cls && api.ageYears(s, p) >= CFG.ADULT_AGE);
    if (!c.length) return false;
    const p = c[Math.floor(api.rand(s) * c.length)], ids = NPC_CLASSES;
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
    const c = s.buildings.filter(b => b.nation === nat.id && isFlammable(b) && !b.fire && (b.type === "house" || b.type === "farm" || b.type === "store"));
    if (c.length < 3) return false;
    const b = c[Math.floor(api.rand(s) * c.length)], name = { house: "บ้าน", farm: "ไร่", store: "โกดัง" }[b.type];
    startFire(s, b);                                // ไฟลุก (fire.js): ชาวบ้านมาช่วยดับ ดับไม่ทันจะลามและไหม้วอดเป็นซาก
    news(s, nat, "fire", `ไฟลุกที่${name}หลังหนึ่ง! ชาวบ้านกำลังช่วยกันดับ ถ้าไม่ทันไฟจะลามไปหลังข้าง ๆ`, b.x, b.y);
  },
  plague(s, api, nat) { if (nat.id === 3 || nat.pop < 10 || nat.plague > s.t || !seedPlague(s, api, nat, 1)) return false; news(s, nat, "plague", "มีคนติดโรคระบาดในเมือง โรคจะลามไปคนใกล้ตัว (บ้าน ที่ทำงาน) คนป่วยพักอยู่บ้านและอาจเสียชีวิต กักโรค หมอ วิหาร และยาช่วยชะลอ"); },
  raid(s, api, nat, year) {
    const kind = ["wolf", "goblin", "skeleton"][Math.floor(api.rand(s) * 3)], count = 3 + Math.min(5, Math.floor(nat.pop / 10)) + Math.min(4, Math.floor(threat(s) / 10)), lvl = raidLvl(s);
    const at = spawnBeasts(s, api, nat, kind, count, lvl); if (!at) return false;
    news(s, nat, "raid", `${MONSTERS[kind].name} ${count} ตัว (เลเวล ${lvl}) กำลังมุ่งหน้าเข้าเมือง สิงร่างออกไปสู้ หรือปล่อยให้ชาวบ้านรับมือเอง`, at[0], at[1]);
  },
  // การเมืองภายใน: เกิดตามความสุขและภาษี
  revolt(s, api, nat) {
    if (nat.happy >= 30) return false;
    const g = Math.floor(nat.gold * 0.3), t = Math.min(nat.troops, 1 + Math.floor(nat.troops / 3)); nat.gold -= g; nat.troops -= t; moodAll(s, nat, 15);
    for (const p of s.people) if (p.nation === nat.id && !p.controlled) p.wait = Math.max(p.wait, 480);
    news(s, nat, "revolt", `ราษฎรทนไม่ไหวลุกฮือ คลังถูกปล้น ${g} ทอง ${t ? `หน่วยพิเศษ ${t} หน่วยเข้ากับกบฏ ` : ""}ทั้งเมืองหยุดงาน 8 ชั่วโมง แก้ที่ต้นเหตุในแท็บ "ปกครอง"`);
  },
  nobles(s, api, nat) {
    if (nat.tax !== "high" && nat.tax !== "harsh") return false;
    nat.tax = taxStep(nat, -1); moodAll(s, nat, -5);      // ขูดรีด → สูง · สูง → ปกติ
    news(s, nat, "nobles", `ขุนนางรวมตัวบีบให้ลดภาษีลงเป็นอัตรา${nat.tax === "high" ? "สูง" : "ปกติ"} จะขึ้นภาษีอีกก็ได้แต่ราษฎรจะไม่พอใจ`);
  },
  jubilee(s, api, nat) {
    if (nat.happy < 75) return false;
    const g = 20 + nat.pop * 2; nat.gold += g;
    news(s, nat, "jubilee", `ราษฎรอยู่ดีมีสุข รวมเงินถวายเข้าคลัง ${g} ทอง`);
  },
  deserter(s, api, nat) {
    if (nat.troops < 2 || nat.happy >= 45) return false;
    nat.troops--; news(s, nat, "deserter", `${PATHS[nat.id].unit.name} 1 หน่วยหนีทัพเพราะขวัญกำลังใจตกต่ำ`);
  },
  boss(s, api, nat, year) {
    if (threat(s) < 2) return false;
    const lvl = Math.min(24, Math.floor(threat(s) / 2)), at = spawnBeasts(s, api, nat, "boss", 1, lvl); if (!at) return false;
    news(s, nat, "boss", `${MONSTERS.boss.name} เลเวล ${lvl} กำลังเดินเข้าหาเมือง ถ้าปล่อยไว้จะเสียหายหนัก`, at[0], at[1]);
  },
};

// เรียกวันละครั้ง
export function rollEvents(s, api, year) {
  for (const nat of s.nations) {
    // โรคระบาด: ติดต่อรายคน คนป่วย ตาย หาย และประกาศสงบ อยู่ที่ plague.js
    if (nat.drought && nat.drought <= s.t) nat.drought = 0;
    if (nat.frost && nat.frost <= s.t) nat.frost = 0;
    if (nat.fear && nat.fear <= s.t) nat.fear = 0;
    if (s.t < 2 * DAY || nat.pop < 4 || (nat.bornAt !== undefined && (s.t - nat.bornAt < 6 * DAY || nat.pop < 8)) || api.rand(s) > 0.22) continue;
    let total = 0; for (const k of KEYS) total += EVENTS[k].w;
    let r = api.rand(s) * total, key = KEYS[0];
    for (const k of KEYS) { r -= EVENTS[k].w; if (r <= 0) { key = k; break; } }
    if (EVENTS[key].big && nat.player && !nat.online) continue;      // เหตุการณ์ใหญ่รอเจ้าของประเทศออนไลน์
    if (EVENTS[key].big && s.beasts.some(b => b.target === nat.id)) continue;
    if (key === "migrants" && PATHS[nat.id].noBirth) continue;      // เงาไม่มีผู้อพยพ ต้องปลุกเอง
    HANDLERS[key](s, api, nat, year);
  }
}

// เรียกทุกนาทีเกม: ฝูงที่บุกเดินเข้าหาเมืองหลวง ถึงแล้วอาละวาดจนกว่าจะถูกปราบ
export function stepBeasts(s, api) {
  const n = s.world.n;
  for (let i = s.beasts.length - 1; i >= 0; i--) {
    const b = s.beasts[i];
    if (b.world) { stepWorldBoss(s, api, b, i); continue; }
    const nat = s.nations[b.target], def = MONSTERS[b.kind];
    const from = b.from !== undefined ? s.nations[b.from] : null;
    if (from && s.t > b.leave && !b.gone && b.hp > 0) {       // ครบเวลาแล้วถอยทัพกลับบ้าน
      const emb = !b.cat && b.ship !== undefined && embark(s, b);      // ทัพที่ยกพลขึ้นบก: กลับขึ้นเรือ (naval.js) เรือพากลับเอง
      s.beasts.splice(i, 1); if (!b.cat && !emb) returnUnit(from, b.vx || 0);
      if (!s.beasts.some(q => q.from === from.id)) { if (!emb) news(s, from, "war", `กองทัพที่ไปตี${nat.name}กลับถึงบ้านแล้ว`, from.cx, from.cy, "กองทัพกลับบ้าน", "good"); news(s, nat, "war", `กองทัพของ${from.name}ถอยกลับไปแล้ว`, nat.cx, nat.cy, "ศัตรูถอยทัพ", "good"); }
      continue;
    }
    if (!from && b.until && s.t > b.until && s.t >= b.hold) {   // อาละวาดครบ 2 วันแล้วจากไปเอง เมืองเล็กจะได้ไม่ถูกล้างบาง
      s.beasts.splice(i, 1);
      if (!s.beasts.some(q => q.target === nat.id)) news(s, nat, "raid", "ผู้บุกรุกอาละวาดจนพอใจแล้วจากไป", nat.cx, nat.cy, "ผู้บุกรุกจากไป", "good");
      continue;
    }
    if (b.gone || b.hp <= 0) {
      s.beasts.splice(i, 1);
      for (const k of ["ice", "orc"]) if (counts(k, b.kind)) weekAdd(s, nat, k, 1, news);   // กิจกรรมโลก: ผู้บุกรุกที่ถูกปราบนับเป้าหมายร่วม
      nat.wins = (nat.wins || 0) + (s.beasts.some(q => q.target === nat.id) ? 0 : 1);
      if (b.kind === "demon" && !(b.until && s.t > b.until)) nat.cataPts = (nat.cataPts || 0) + 2;      // ปราบอสูรช่วงภัยพิบัติ
      if (nat.id === 0 && !from) {                    // เนโครแมนเซอร์: ผู้บุกรุกที่ถูกปราบลุกขึ้นเป็นโครงกระดูกแรงงาน
        const u = api.addPerson(s, 0, nat.cx + 0.5, nat.cy + 1.5, "M", s.t - 20 * DAY * CFG.DAYS_PER_SEASON * 4, 0, 0);
        u.name = "โครงกระดูก" + def.name; u.undead = true; u.expire = s.t + DAY * CFG.DAYS_PER_SEASON * 4;
      }
      gainVet(nat, from ? 3 : 1); guardXp(s, api, nat, Math.round((def.xp || 10) * b.lvl / 2));   // ป้องกันเมืองสำเร็จ หน่วยพิเศษและชาวบ้านได้ประสบการณ์
      if (from && nat.troops > 0 && api.rand(s) < 0.3) nat.troops--;        // หน่วยป้องกันล้มไปพร้อมกัน
      if (!s.beasts.some(q => q.target === nat.id)) news(s, nat, "raid", "ผู้บุกรุกถูกปราบหมดแล้ว เมืองกลับมาสงบ", nat.cx, nat.cy, "ขับไล่ผู้บุกรุกสำเร็จ", "good");
      continue;
    }
    if (s.t < b.hold) continue;                       // ผู้เล่นกำลังสู้กับตัวนี้อยู่ ชั้นแอ็กชันเป็นคนขยับ
    const dx = nat.cx + 0.5 - b.x, dy = nat.cy + 0.5 - b.y, d = hyp(dx, dy);
    if (d > 4) {
      const sp = 0.1, nx = b.x + dx / d * sp, ny = b.y + dy / d * sp;
      const fi = (ny | 0) * n + (nx | 0), fc = s.bgrid[fi] >= 0 ? fenceAt(s, fi, from ? from.id : -1) : null;
      if (fc) { if ((s.t + b.id) % 10 === 0) batter(s, fc, 4 + b.lvl * 2 + (b.cat ? 80 : 0)); continue; }       // ติดกำแพง ต้องพังก่อน
      if (passable(s.world.tile[(b.y | 0) * n + (nx | 0)])) b.x = nx;
      if (passable(s.world.tile[(ny | 0) * n + (b.x | 0)])) b.y = ny;
    } else if ((s.t + b.id * 7) % 60 === 0) {
      if (!b.until) b.until = s.t + 2 * DAY;
      const boss = b.kind === "boss";
      if (from) {                                    // กองทัพผู้เล่น: ปล้นอาหาร ไม้ ทอง ส่งกลับบ้าน (มีเพดานต่อวัน)
        const H = b.ship !== undefined ? shipHold(s, b.ship) : null, k = b.cat || (H && H.full) ? 0 : 1, f = loot(s, nat, "food", 8 * k), w = loot(s, nat, "wood", 5 * k), g = loot(s, nat, "gold", 4 * k);      // เครื่องยิงหินไม่ปล้น ทุบอย่างเดียว · ทัพเรือ: ของขึ้นเรือ (เต็มลำแล้วหยุดปล้น)
        const dst = H ? H.cargo : from; dst.food += f; dst.wood += w; dst.gold += g; from.today.loot += g; nat.today.loot -= g; b.vx = (b.vx || 0) + 0.5;     // ออกศึกได้ประสบการณ์
        siegeHit(s, api, nat, from, b);
      } else nat.food = Math.max(0, nat.food - (boss ? 8 : 2));
      const g = guardPower(s, nat);                 // ชาวบ้านสู้ตามอาชีพและเลเวล หน่วยพิเศษ และกำลังเสริมจากพันธมิตร
      const winter = nat.id === 4 && Math.floor(s.t / (DAY * CFG.DAYS_PER_SEASON)) % 4 === 3 ? 2 : 1;      // น้ำแข็ง: ฤดูหนาวป้องกันเมืองเก่งขึ้น 2 เท่า
      b.hp -= (g.power * (boss ? 2 : 1) * (PATHS[nat.id].defend || 1) + nat.troops * 7 * PATHS[nat.id].unit.power * armsBonus(nat) * vetBonus(nat) * warMul(nat) * (from ? counter(nat.id, from.id) : 1)) * winter + aidPower(s, nat);
      if (nat.pop > 6 && api.rand(s) < (boss ? 0.12 : 0.03) * g.safe) {
        const near = s.people.filter(p => p.alive && p.nation === nat.id && !p.controlled && p.state !== "sleep" && hyp(p.x - b.x, p.y - b.y) < 8);
        if (near.length) api.kill(s, near[Math.floor(api.rand(s) * near.length)], `ถูก${def.name}ฆ่า`);
      }
    }
  }
}

// ก่อเหตุประจำสายของ from ใส่ to คืน true หรือข้อความว่าทำไมไม่ได้
export function castCurse(s, api, from, to) {
  const k = counter(from.id, to.id), kt = k > 1 ? " (ได้เปรียบสาย ผลแรงขึ้น)" : k < 1 ? " (เสียเปรียบสาย ผลอ่อนลง)" : "";
  const c = PATHS[from.id].curse, title = `${from.name}ก่อเหตุ: ${c.name}`, year = Math.floor(s.t / (DAY * CFG.DAYS_PER_SEASON * 4)) + 1;
  const tell = (text, x = to.cx, y = to.cy) => { news(s, to, "curse", text, x, y, title, "bad"); news(s, from, "curse", `ก่อเหตุ "${c.name}" ใส่${to.name}สำเร็จ${kt}`, x, y, "ก่อเหตุสำเร็จ", "good"); return true; };
  const lvl = raidLvl(s);
  switch (PATHS[from.id].id) {
    case "necro": { const cnt = Math.round(5 * k), at = spawnBeasts(s, api, to, "skeleton", cnt, lvl); return at ? tell(`โครงกระดูก ${cnt} ตนลุกจากดินนอกเมืองและกำลังเดินเข้ามา`, at[0], at[1]) : "หาที่ปล่อยฝูงไม่ได้"; }
    case "shadow": { const f = Math.floor(to.food * 0.15 * k), w = Math.floor(to.wood * 0.15 * k), g = Math.floor(to.gold * 0.15 * k); to.food -= f; to.wood -= w; to.gold -= g; from.food += f; from.wood += w; from.gold += g; return tell(`เงาลอบเข้าคลัง อาหาร ${f} ไม้ ${w} และทอง ${g} หายไป`); }
    case "beast": {
      const cnt = Math.round(5 * k), at = spawnBeasts(s, api, to, "wolf", cnt, lvl); if (!at) return "หาที่ปล่อยฝูงไม่ได้";
      for (const b of s.buildings) if (b.nation === to.id && b.type === "farm") b.growth = 0;
      return tell(`ฝูงหมาป่า ${cnt} ตัวบุกเข้ามาและเหยียบไร่เสียหายทั้งหมด`, at[0], at[1]);
    }
    case "plague": if (to.id === 3) return "ชาวแมลงไม่ติดโรค"; if (to.plague > s.t) return "เมืองนั้นมีโรคระบาดอยู่แล้ว"; { const d = seedPlague(s, api, to, Math.max(1, Math.round(2 * k))); return d ? tell(`โรคร้ายถูกปล่อยเข้าเมือง มีผู้ติดเชื้อ ${d} คน และจะลามไปคนใกล้ตัว`) : "ไม่มีใครในเมืองนั้นติดโรคได้"; }
    case "ice": { const d = Math.max(1, Math.round(2 * k)); to.frost = s.t + d * DAY; return tell(`อากาศหนาวจัดผิดฤดู ไร่หยุดโต ${d} วัน`); }
    case "fire": {
      if (to.id === 5) return "สิ่งก่อสร้างของสายไฟไม่ไหม้";
      const c2 = s.buildings.filter(b => b.nation === to.id && isFlammable(b) && !b.fire && (b.type === "house" || b.type === "farm" || b.type === "store")); if (!c2.length) return "ไม่มีอะไรให้เผา";
      let at = null;
      const burn = Math.max(1, Math.round(2 * k)); let burned = 0;
      for (let q = 0; q < burn && c2.length; q++) {
        const b = c2.splice(Math.floor(api.rand(s) * c2.length), 1)[0];
        startFire(s, b); at = b; burned++;            // จุดไฟ (fire.js): ดับไม่ทันจะลามและไหม้วอดเป็นซาก
      }
      return tell(`ไฟลุกขึ้นพร้อมกัน ${burned} จุด ถ้าดับไม่ทันจะลามและไหม้วอดเป็นซาก`, at.x, at.y);
    }
    case "dragon": { const d = Math.max(1, Math.round(2 * k)); to.fear = s.t + d * DAY; for (const p of s.people) if (p.nation === to.id && !p.controlled) p.wait = Math.max(p.wait, Math.round(720 * k)); return tell(`เงามังกรบินวนเหนือเมือง ผู้คนหวาดกลัว หยุดงาน ${Math.round(12 * k)} ชั่วโมง และไม่มีเด็กเกิด ${d} วัน`); }
  }
  return "สายนี้ยังก่อเหตุไม่ได้";
}

// หน่วยพิเศษที่ออกศึก: เลือดและพลังโจมตีตามสาย ยศ และอาวุธ อยู่ได้ 1 วันแล้วถอยกลับ
function arm(s, b, from, def, k, xp) { b.from = from.id; b.leave = s.t + DAY; b.vx = xp; const q = k * unitBonus(xp); b.hp = b.max = Math.round(def.hp * q); b.dmg = def.dmg * q; }
/** ยกพลขึ้นบกจากเรือรบ ship ที่ช่องชายฝั่ง (x, y): หน่วยชุดเดียวกับ sendTroops ต่างกันแค่จุดเริ่ม จากนั้นเดินทัพ สู้ ปล้น ด้วยกติกาเดิมทุกอย่าง */
export function landTroops(s, api, from, to, xs, x, y, ship) {
  const k = counter(from.id, to.id) * armsBonus(from) * warMul(from), kind = "troop" + from.id, def = MONSTERS[kind];
  for (const xp of xs) { const b = { id: s.nextId++, kind, lvl: 1, x: x + 0.5 + (api.rand(s) - 0.5) * 0.8, y: y + 0.5 + (api.rand(s) - 0.5) * 0.8, hp: 1, max: 1, dmg: 1, target: to.id, hold: 0, gone: false, ship }; arm(s, b, from, def, k, xp); s.beasts.push(b); }
  for (const o of s.nations) if (o.id !== to.id && o.id !== from.id && o.troops > 0 && leagued(s, o.id, to.id)) news(s, o, "war", `พันธมิตร${to.name}ถูก${from.name}ยกพลขึ้นบก หน่วยพิเศษของเราครึ่งหนึ่งไปช่วยป้องกัน`, to.cx, to.cy, "ส่งกำลังช่วยพันธมิตร", "good");
  return def.name;
}
// ยกทัพหน่วยพิเศษของ from ไปตี to: ความแกร่งคูณด้วยวงจรแพ้ชนะของสาย ปล้นได้ส่งกลับบ้าน ครบ 1 วันถอยกลับ
export function sendTroops(s, api, from, to, count, xs = []) {
  const k = counter(from.id, to.id) * armsBonus(from) * warMul(from), kind = "troop" + from.id, def = MONSTERS[kind];
  const before = s.beasts.length, at = spawnBeasts(s, api, to, kind, count, 1);
  if (!at) return "หาทางเข้าเมืองเป้าหมายไม่ได้";
  for (let i = before; i < s.beasts.length; i++) arm(s, s.beasts[i], from, def, k, xs[i - before] || 0);
  if (hasSiege(s, from)) {                           // มีโรงเครื่องยิงหิน: เครื่องยิงหินหนึ่งคันเดินไปกับกองทัพ ยังอยู่ตราบใดกองทัพล้อมเมืองแรงขึ้น 60%
    const c = MONSTERS.catapult, l = s.beasts[before], m = s.buildings.reduce((a, b) => b.nation === from.id && b.type === "siege" ? Math.max(a, 1 + 0.5 * ((b.lv || 1) - 1)) : a, 1);      // โรงเครื่องยิงหินขั้นละ +50%
    s.beasts.push({ id: s.nextId++, kind: "catapult", lvl: 1, x: l.x - 1.5, y: l.y + 1, hp: Math.round(c.hp * m), max: Math.round(c.hp * m), dmg: c.dmg * m, target: to.id, hold: 0, gone: false, from: from.id, leave: s.t + DAY, vx: 0, cat: true });
  }
  for (const o of s.nations) if (o.id !== to.id && o.id !== from.id && o.troops > 0 && leagued(s, o.id, to.id)) news(s, o, "war", `พันธมิตร${to.name}ถูก${from.name}ยกทัพมาตี หน่วยพิเศษของเราครึ่งหนึ่งไปช่วยป้องกัน`, to.cx, to.cy, "ส่งกำลังช่วยพันธมิตร", "good");
  const kt = k > 1 ? " ได้เปรียบสาย แกร่งขึ้น 50%" : k < 1 ? " เสียเปรียบสาย อ่อนลงหนึ่งในสาม" : "";
  news(s, to, "war", `${def.name} ${count} หน่วยของ${from.name}กำลังเดินทัพเข้ามา สิงร่างออกไปสู้ หรือให้ชาวบ้านและหน่วยพิเศษรับมือ`, at[0], at[1], `${from.name}ยกทัพมาตี`, "bad");
  news(s, from, "war", `ส่ง${def.name} ${count} หน่วยไปตี${to.name}แล้ว${kt} ของที่ปล้นได้จะส่งกลับมา`, at[0], at[1], "ยกทัพออกศึก", "good");
  return true;
}
