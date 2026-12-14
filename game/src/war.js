// สงครามตรง: สั่งคนของเราเข้าตีคน อาคาร หรือสัตว์ประหลาดของฝ่ายอื่น · พลังชีวิตของคนในตัวจำลอง · เมืองรองผลิตเฉพาะทางและส่งคาราวาน
// ไม่แตะหน้าจอ ผลซ้ำได้เสมอ เรียกจาก sim.js ผ่าน api
import { terr } from "./terr.js";
import { CFG, BUILD, WEAPONS } from "./config.js";
import { passable } from "./world.js";
import { armsBonus } from "./economy.js";
import { allied, relate } from "./society.js";
import { warMul, maxHp, bound, raze, wreck, lv, lvSum, lvTop, rulerRank, rankNeed } from "./realm.js";
import { moodAll } from "./society.js";
import { band } from "./saga.js";
import { useEng, moraleMul, addMorale, capture } from "./siege.js";
import { civicDmg, civicGuard } from "./civic.js";
import { cleanItem } from "./corps.js";

const hyp = (x, y) => Math.sqrt(x * x + y * y), YEAR = CFG.DAY * CFG.DAYS_PER_SEASON * 4;
const adult = (s, p) => (s.t - p.born) / YEAR >= CFG.ADULT_AGE;
// พลังชีวิตและพลังโจมตีของคนในตัวจำลอง (ไม่ใช่ร่างที่ผู้เล่นสิง): ชาวบ้านอ่อน นักสู้แกร่งตามเลเวล
// ของที่นักสู้สวม: p.gear = { weapon, helm, armor, gloves, boots, charm } เป็นชิ้นของระบบเดียวกับผู้เล่น (gear.js) · เซฟเก่าเป็นรหัสคราฟ
export const NPC_SLOTS = ["weapon", "helm", "armor", "gloves", "boots", "charm"];
export const gearIt = g => (typeof g === "number" ? (WEAPONS[g] ? WEAPONS[g].item : null) : g && typeof g === "object" ? g : null);
export function gearFix(p) { if (!p.gear) return; for (const k in p.gear) { const it = gearIt(p.gear[k]); if (it && NPC_SLOTS.includes(k)) p.gear[k] = typeof p.gear[k] === "number" ? JSON.parse(JSON.stringify(it)) : it; else delete p.gear[k]; } }
const gearSum = (p, k) => { let v = 0; if (p.gear) for (const slot in p.gear) { const it = gearIt(p.gear[slot]); if (it) v += Math.round((it[k] || 0) * (1 + 0.05 * (it.up || 0))); } return v; };
export const lifeMax = p => (30 + (p.cls ? 30 + (p.lvl || 1) * 8 : 0) + gearSum(p, "hp") + gearSum(p, "def") * 2) * (p.champ ? 2.5 : 1) * (p.elite ? 1.5 : 1);
export const lifeOf = p => (p.life === undefined ? lifeMax(p) : p.life);
// แม่ทัพตีแรง 2 เท่า และนักสู้ที่อยู่ใกล้แม่ทัพของตัวเอง (6 ช่อง) ตีแรงขึ้น 25%
const dmgOf = (s, p) => ((p.cls ? 6 + (p.lvl || 1) * 2 : 2) + gearSum(p, "atk") * 0.5) * (p.stance === 2 ? 1.2 : 1) * (p.mount ? 1.25 : 1) * (p.elite ? 1.5 : 1) * (1 + 0.15 * (s.nations[p.nation].armory || 0)) * moraleMul(s.nations[p.nation]) * civicDmg(s.nations[p.nation]) * armsBonus(s.nations[p.nation]) * warMul(s.nations[p.nation]) * (p.champ ? 2 * (p.champ === 2 && lifeOf(p) < lifeMax(p) / 2 ? 1.6 : 1) : aura(s, p));
function aura(s, p) { let k = 1; for (const q of s.people) if (q.champ && q.alive && q.nation === p.nation && hyp(q.x - p.x, q.y - p.y) <= 6) k = Math.max(k, q.champ === 3 ? 1.45 : 1.25); return k; }
const inLand = (s, nat, x, y) => hyp(x - nat.cx, y - nat.cy) <= terr(nat) || s.buildings.some(b => b.nation === nat.id && b.town && b.type !== "gone" && hyp(x - b.x, y - b.y) <= 18);

function targetOf(s, a) {
  if (a.k === "p") { const t = s.people.find(q => q.id === a.id); return t && t.alive && !t.controlled ? t : null; }
  if (a.k === "b") { const t = s.buildings[a.id]; return t && t.type !== "gone" && !t.broken && t.nation === a.n ? t : null; }
  const t = s.beasts.find(q => q.id === a.id); return t && !t.gone && t.hp > 0 ? t : null;
}
// คนถูกทำร้าย: หักพลังชีวิต ตายเมื่อหมด คืน true ถ้าตาย
export function wound(s, api, t, dmg, cause) {
  t.life = lifeOf(t) - dmg * (t.champ === 1 ? 0.6 : 1) * (t.stance === 1 ? 0.75 : t.stance === 2 ? 1.2 : 1); t.hurtAt = s.t;
  s.events.push({ type: "clash", x: t.x, y: t.y });
  if (t.life > 0) return false;
  api.kill(s, t, cause); return true;
}
// เรียกทุกนาทีเกมสำหรับคนที่มีคำสั่งโจมตี คืน true ถ้ายังติดพันอยู่ (ข้ามกิจวัตรปกติ)
export function stepAssault(s, p, api) {
  const a = p.atk, t = targetOf(s, a), nat = s.nations[p.nation], n = s.world.n;
  if (!t || (a.n >= 0 && (allied(s, p.nation, a.n) || bound(s, p.nation, a.n)))) { p.atk = null; p.path = null; p.state = "idle"; p.wait = 60; return false; }
  const tx = a.k === "b" ? t.x + 0.5 : t.x, ty = a.k === "b" ? t.y + 0.5 : t.y, d = hyp(tx - p.x, ty - p.y), reach = a.k === "b" ? 1.8 : 1.4;
  if (d > reach) {
    if (p.state !== "assault" || !p.path || p.pi >= p.path.length || (s.t + p.id) % 12 === 0) {
      api.release(s, p);
      let ti = Math.floor(ty) * n + Math.floor(tx);
      if (a.k === "b" || !passable(s.world.tile[ti])) ti = api.ringSearch(s, Math.floor(tx), Math.floor(ty), 1, 2, i => passable(s.world.tile[i]) && s.bgrid[i] < 0);
      if (ti < 0 || !api.goTo(s, p, ti, "assault", 60000)) { p.atk = null; p.state = "idle"; p.wait = 30; return false; }
    }
    api.follow(s, p, 1.8);
    return true;
  }
  p.path = null; p.state = "assault";
  if ((s.t + p.id) % 4 !== 0) return true;
  const dmg = dmgOf(s, p);
  if (a.k === "p") {
    const foe = s.nations[t.nation];
    if (t.cls && lifeOf(t) <= dmg && capture(s, api, nat, t)) { p.atk = null; return true; }       // จับเป็นเชลยแทนการสังหาร
    if (!t.atk) {                                    // ผู้ถูกตี: นักสู้สู้กลับ ชาวบ้านหนีเข้าเมือง
      if (t.cls) t.atk = { k: "p", id: p.id, n: p.nation };
      else if (t.state !== "ordered") { t.order = foe.cy * n + foe.cx; }
    }
    for (const q of s.people) if (q.alive && q.nation === t.nation && q.cls && !q.atk && !q.controlled && q.state !== "sleep" && adult(s, q) && hyp(q.x - t.x, q.y - t.y) < 10) { q.atk = { k: "p", id: p.id, n: p.nation }; break; }   // เพื่อนนักสู้ใกล้ ๆ มาช่วยทีละคน
    if (wound(s, api, t, dmg, `ถูกทหารของ${nat.name}สังหาร`)) {
      nat.kills = (nat.kills || 0) + 1; relate(s, nat.id, foe.id, -3); addMorale(nat, 1); addMorale(foe, -1);
      if (p.cls) { p.xp = (p.xp || 0) + 10; if (p.xp >= 30 * (p.lvl || 1) && (p.lvl || 1) < 99) { p.xp = 0; p.lvl = (p.lvl || 1) + 1; } }
      alarm(s, api, foe, nat, `${t.name}ถูกทหารของ${nat.name}สังหาร`, t.x, t.y);
    }
  } else if (a.k === "b") {
    const foe = s.nations[t.nation], wall = t.kind !== "wall" && s.buildings.some(b => b.nation === foe.id && b.type === "wall");
    const isWall = t.kind === "wall" || t.kind === "palisade" || t.kind === "gate";
    t.hp = (t.hp === undefined ? maxHp(foe, t) : t.hp) - dmg * civicGuard(s, foe) * (wall && !useEng(nat, "tower") ? 0.25 : 0.5) * (isWall && useEng(nat, "ram") ? 2.5 : 1);
    if ((isWall || wall) && useEng(foe, "oil")) { s.events.push({ type: "fire", x: Math.floor(p.x), y: Math.floor(p.y) }); if (wound(s, api, p, 25, `ถูกน้ำมันเดือดของ${foe.name}ราด`)) { addMorale(nat, -1); return true; } }
    s.events.push({ type: "siege", x: t.x, y: t.y });
    if (t.hp <= 0) {
      const name = t.town ? "เมืองรอง" : BUILD[t.kind].name; wreck(s, api, foe, t); relate(s, nat.id, foe.id, -6); nat.razed = (nat.razed || 0) + 1; addMorale(nat, 2); addMorale(foe, -2);
      api.news(s, foe, "war", `${name}ถูกทหารของ${nat.name}ตีพัง (ซ่อมฟรีได้)`, t.x, t.y, "อาคารพัง", "bad");
      api.news(s, nat, "war", `ทหารของเราตี${name}ของ${foe.name}พังสำเร็จ`, t.x, t.y, "ตีอาคารพังสำเร็จ", "good");
    } else alarm(s, api, foe, nat, `ทหารของ${nat.name}กำลังทุบ${t.town ? "เมืองรอง" : BUILD[t.kind].name}ของเรา`, t.x, t.y);
  } else {
    const d0 = Math.min(t.hp, dmg * (p.champ === 4 ? 2 : 1)); t.hp -= d0;
    if (t.world) t.hit[nat.id] = (t.hit[nat.id] || 0) + d0;
    s.events.push({ type: "clash", x: t.x, y: t.y });
    if (t.hp <= 0) { t.hp = 0; t.gone = true; if (p.cls) p.xp = (p.xp || 0) + 5; }
    else if ((s.t + p.id) % 8 === 0 && wound(s, api, p, t.dmg * 0.5, `ถูก${t.cat ? "เครื่องยิงหิน" : "สัตว์ประหลาด"}ฆ่าในการต่อสู้`)) return false;   // สัตว์ประหลาดสู้กลับ
  }
  return true;
}
// แจ้งเตือนประเทศที่ถูกรุกราน ไม่ถี่กว่า 3 ชั่วโมงครั้ง
function alarm(s, api, foe, nat, text, x, y) {
  if (s.t < (foe.alarmAt || 0)) return; foe.alarmAt = s.t + 180;
  api.news(s, foe, "war", text, x, y, `${nat.name}รุกราน`, "bad");
}
// ฟื้นพลังชีวิตเมื่อไม่ได้สู้ (เรียกทุกนาทีเกมกับคนที่บาดเจ็บ)
export function mend(s, p) { if (s.t % 15 === 0 && s.t - (p.hurtAt || 0) > 60) { p.life += 2; if (p.life >= lifeMax(p)) p.life = undefined; } }

const SPECS = { gold: { name: "การค้า", amt: 30, good: "gold" }, food: { name: "เกษตร", amt: 70, good: "food" }, wood: { name: "ป่าไม้", amt: 45, good: "wood" }, stone: { name: "เหมืองหิน", amt: 18, good: "stone" }, iron: { name: "เหมืองเหล็ก", amt: 9, good: "iron" } };
export const TOWN_SPECS = SPECS;
// ทุกวัน: เมืองรองที่เลือกการผลิตเฉพาะทางส่งคาราวานของกลับเมืองหลวง (ปล้นกลางทางได้)
export function dailyTowns(s) {
  for (const b of s.buildings) {
    if (!b.town || b.type === "gone" || !b.spec || !SPECS[b.spec]) continue;
    s.caravans.push({ id: s.nextDeal++, from: b.nation, to: b.nation, g: SPECS[b.spec].good, qty: SPECS[b.spec].amt * lv(b), x: b.x + 0.5, y: b.y + 1.5, raided: false, town: true });
  }
}
// ทุกชั่วโมง: นักสู้ของประเทศอื่นที่ดักอยู่ใกล้คาราวานปล้นของไปครึ่งหนึ่ง
export function ambush(s, api) {
  for (const c of s.caravans) {
    if (c.raided) continue;
    const p = s.people.find(q => q.alive && q.cls && q.nation !== c.from && q.nation !== c.to && !allied(s, q.nation, c.from) && !bound(s, q.nation, c.from) && adult(s, q) && hyp(q.x - c.x, q.y - c.y) <= 6 && !inLand(s, s.nations[c.from], q.x, q.y) );
    if (!p) continue;
    const take = Math.floor(c.qty / 2), rob = s.nations[p.nation]; if (take < 1) continue;
    c.qty -= take; c.raided = true; rob[c.g] += take; relate(s, rob.id, c.from, -8);
    api.news(s, rob, "trade", `คนของเราดักปล้นคาราวานของ${s.nations[c.from].name} ได้ของมา ${take}`, c.x, c.y, "ปล้นคาราวานสำเร็จ", "good");
    api.news(s, s.nations[c.from], "trade", `คาราวานของเราถูกคนของ${rob.name}ดักปล้นไปครึ่งหนึ่ง`, c.x, c.y, "คาราวานถูกปล้น", "bad");
  }
}

export function warCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error });
  if (cmd.type === "townSpec") {
    const b = s.buildings[cmd.building];
    if (!b || b.nation !== nat.id || !b.town || b.type === "gone") return fail("ไม่ใช่เมืองรองของคุณ");
    if (!SPECS[cmd.spec]) return fail("ไม่รู้จักการผลิตนี้");
    b.spec = cmd.spec; return { ok: true };
  }
  if (cmd.type === "heroRaze") {                      // ผู้กล้าฟันสิ่งก่อสร้างของประเทศอื่นด้วยมือ ไม่ต้องประกาศสงคราม (เว้นแต่มีสนธิสัญญา)
    const h = s.people.find(q => q.nation === nat.id && q.controlled && q.alive), t = s.buildings[cmd.id];
    if (!h) return fail("ต้องอยู่ในร่างผู้กล้า");
    if (!t || t.type === "gone" || t.nation === nat.id) return fail("เลือกเป้าหมายไม่ถูกต้อง");
    if (t.broken) return fail("อาคารนี้พังอยู่แล้ว รอเจ้าของซ่อม");
    if (hyp(t.x - h.x, t.y - h.y) > 12) return fail("อยู่ไกลเกินไป");
    const foe = s.nations[t.nation];
    if (t.type === "capital") return fail("ปราสาทเมืองหลวงต้องใช้กองทัพล้อม (ปุ่มยกทัพ)");
    if (allied(s, nat.id, foe.id)) return fail("มีสนธิสัญญาไม่รุกรานกันอยู่ ต้องฉีกก่อน");
    if (bound(s, nat.id, foe.id)) return fail("เจ้าประเทศราชกับเมืองขึ้นโจมตีกันไม่ได้");
    if (foe.player && !foe.online && inLand(s, foe, t.x, t.y)) return fail("เจ้าของประเทศไม่อยู่ โจมตีในเขตแดนเขาไม่ได้");
    if (s.t >= (nat.hostAt || 0)) { nat.hostAt = s.t + 60; relate(s, nat.id, foe.id, -10); }
    const dmg = Math.max(1, Math.min(3000, Math.round(Number(cmd.dmg) || 0))), wall = t.kind !== "wall" && s.buildings.some(b => b.nation === foe.id && b.type === "wall");
    t.hp = (t.hp === undefined ? maxHp(foe, t) : t.hp) - dmg * civicGuard(s, foe) * (wall ? 0.2 : 0.4);
    s.events.push({ type: "siege", x: t.x, y: t.y });
    if (t.hp <= 0) {
      const name = t.town ? "เมืองรอง" : BUILD[t.kind || t.type] ? BUILD[t.kind || t.type].name : "สิ่งก่อสร้าง"; wreck(s, api, foe, t); relate(s, nat.id, foe.id, -6); nat.razed = (nat.razed || 0) + 1; addMorale(nat, 2); addMorale(foe, -2);
      api.news(s, foe, "war", `${name}ถูกผู้กล้าของ${nat.name}ตีพัง (ซ่อมฟรีได้)`, t.x, t.y, "อาคารพัง", "bad");
      return { ok: true, razed: name };
    }
    alarm(s, api, foe, nat, `ผู้กล้าของ${nat.name}กำลังทุบ${t.town ? "เมืองรอง" : BUILD[t.kind || t.type] ? BUILD[t.kind || t.type].name : "สิ่งก่อสร้าง"}ของเรา`, t.x, t.y);
    t.hp = Math.round(t.hp); return { ok: true, hp: t.hp };
  }
  if (cmd.type !== "assault") return null;
  const p = s.people.find(q => q.id === cmd.person);
  if (!p || !p.alive || p.nation !== nat.id) return fail("ไม่ใช่ประชากรของคุณ");
  if (p.controlled || !adult(s, p)) return fail("คนนี้รับคำสั่งโจมตีไม่ได้");
  if (cmd.kind === "stop") { p.atk = null; p.state = "idle"; p.path = null; return { ok: true }; }
  let foe = -1, x, y;
  if (cmd.kind === "p") {
    const t = s.people.find(q => q.id === cmd.id);
    if (!t || !t.alive || t.nation === nat.id) return fail("เลือกเป้าหมายไม่ถูกต้อง");
    if (t.controlled) return fail("ร่างที่ผู้เล่นสิงอยู่ต้องสู้กันในโหมดผู้กล้า");
    if (!adult(s, t)) return fail("ไม่ทำร้ายเด็ก");
    foe = t.nation; x = t.x; y = t.y;
  } else if (cmd.kind === "b") {
    const t = s.buildings[cmd.id];
    if (!t || t.type === "gone" || t.nation === nat.id) return fail("เลือกเป้าหมายไม่ถูกต้อง");
    if (t.type === "capital") return fail("เมืองหลวงต้องใช้กองทัพล้อม (ปุ่มยกทัพ)");
    if (t.broken) return fail("อาคารนี้พังอยู่แล้ว");
    foe = t.nation; x = t.x; y = t.y;
  } else if (cmd.kind === "m") {
    const t = s.beasts.find(q => q.id === cmd.id);
    if (!t || t.gone || t.from === nat.id) return fail("เลือกเป้าหมายไม่ถูกต้อง");
    if (t.dg !== undefined) return fail("ผู้เฝ้าดันเจี้ยนอยู่ในถ้ำ ต้องเข้าร่างลงไปสู้เอง");
    if (t.from !== undefined) foe = t.from;
  } else return fail("เลือกเป้าหมายไม่ถูกต้อง");
  if (foe >= 0) {
    const o = s.nations[foe];
    if (allied(s, nat.id, foe)) return fail("มีสนธิสัญญาไม่รุกรานกันอยู่ ต้องฉีกก่อน");
    if (bound(s, nat.id, foe)) return fail("เจ้าประเทศราชกับเมืองขึ้นโจมตีกันไม่ได้");
    if (cmd.kind !== "m" && o.player && !o.online && inLand(s, o, x, y)) return fail("เจ้าของประเทศไม่อยู่ โจมตีในเขตแดนเขาไม่ได้ (นอกเขตแดนโจมตีได้)");
    if (cmd.kind !== "m" && s.t >= (nat.hostAt || 0)) { nat.hostAt = s.t + 60; relate(s, nat.id, foe, -10); }
  }
  api.release(s, p);
  p.atk = { k: cmd.kind, id: cmd.id, n: foe }; p.order = -1; p.wait = 0; p.path = null;
  if (p.state === "sleep") p.state = "idle";
  band(s, p, q => { if (!q.atk) { api.release(s, q); q.atk = { k: cmd.kind, id: cmd.id, n: foe }; q.order = -1; q.wait = 0; q.path = null; if (q.state === "sleep") q.state = "idle"; } });
  return { ok: true };
}

// สิ่งปลูกสร้างเสริม: ผลรายวัน
export function dailyWorks(s, api) {
  const day = Math.floor(s.t / CFG.DAY);
  for (const nat of s.nations) {
    const c = {}; for (const b of s.buildings) if (b.nation === nat.id) c[b.type] = (c[b.type] || 0) + 1;
    // ลานฝึกขั้น 2 ขึ้นไป (รวมคลังอาวุธเดิม): โจมตี +15% ต่อขั้นที่เกิน 1 รวมทุกลานไม่เกิน 30%
    let arm = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === "dojo") arm += (b.lv || 1) - 1;
    nat.armory = Math.min(2, arm);
    // โรงเตี๊ยม: นับ 2 โรงที่ขั้นสูงสุด ขั้น 1 ให้ความสุข 2 ต่อโรง ขั้นละ +1
    if (c.tavern) { const tv = s.buildings.filter(b => b.nation === nat.id && b.type === "tavern" && !b.broken).map(b => 1 + lv(b)).sort((a, b) => b - a); moodAll(s, nat, (tv[0] || 0) + (tv[1] || 0)); nat.gold = Math.max(0, nat.gold - 2 * c.tavern); }
    if (c.sawmill) nat.wood += Math.round(12 * lvSum(s, nat, "sawmill"));
    const bank = s.buildings.filter(b => b.nation === nat.id && b.type === "market" && (b.lv || 1) >= 3).length;      // ตลาดขั้น 3 (รวมธนาคารเดิม): ดอกเบี้ย
    if (bank) { const g = Math.min(40 * bank, Math.floor(nat.gold * 0.02)); nat.gold += g; if (nat.today) nat.today.tax += g; }
    if (c.monument) { moodAll(s, nat, lvTop(s, nat, "monument")); if (day % 3 === 0) nat.renown = (nat.renown || 0) + 1; }
    if (c.dojo) { const f = s.people.filter(p => p.alive && p.nation === nat.id && p.cls && !p.controlled && !p.undead && (p.lvl || 1) < 10 && adult(s, p)).sort((a, b) => (a.lvl || 1) - (b.lvl || 1) || a.id - b.id).slice(0, lvSum(s, nat, "dojo", b => 1 + lv(b))); for (const p of f) p.lvl = (p.lvl || 1) + 1; }
  }
}
// ตีอาวุธให้นักสู้สวม (จ่ายของจากคลัง) หรือมอบของคราฟจากกระเป๋าผู้ปกครอง (gift)
export function armCommand(s, nat, cmd) {
  if (cmd.type !== "arm") return null;
  const fail = error => ({ ok: false, error }), p = s.people.find(q => q.id === cmd.person);
  if (!p || !p.alive || p.nation !== nat.id) return fail("ไม่ใช่ประชากรของคุณ");
  if (!p.cls || p.undead) return fail("ต้องเป็นนักสู้ที่มีอาชีพแล้ว");
  if (cmd.it && typeof cmd.it === "object") {         // มอบชิ้นใดก็ได้จากกระเป๋าผู้ปกครอง (เซิร์ฟเวอร์ตรวจค่าใน vet ก่อนถึงนี่)
    const it = cleanItem(cmd.it); if (!it || !NPC_SLOTS.includes(it.slot)) return fail("ของชิ้นนี้สวมไม่ได้");
    if (!p.gear) p.gear = {}; p.gear[it.slot] = it; p.life = undefined;
    return { ok: true, name: it.name, who: p.name };
  }
  const w = WEAPONS[cmd.item | 0];
  if (!w || !Number.isInteger(cmd.item)) return fail("ไม่มีของชิ้นนี้");
  if (!s.buildings.some(b => b.nation === nat.id && b.type === "smith")) return fail("ต้องมีโรงตีเหล็กก่อน");
  if (rulerRank(nat) < w.rank) return fail(rankNeed(w.rank));
  if (!cmd.gift) { for (const k in w.cost) if ((nat[k] || 0) < w.cost[k]) return fail(`ของในคลังไม่พอสำหรับ${w.item.name}`); for (const k in w.cost) nat[k] -= w.cost[k]; }
  if (!p.gear) p.gear = {};
  p.gear[w.item.slot] = JSON.parse(JSON.stringify(w.item)); p.life = undefined;
  return { ok: true, name: w.item.name, who: p.name };
}
