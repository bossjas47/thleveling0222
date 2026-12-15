// โรคระบาดรายคน (plague.js): ติดจากคนใกล้ตัว · กักโรค/ยาชะลอ · หายแล้วมีภูมิ · โรคจบเอง · ชาวแมลงไม่ติด · ข้ามแดน · เซฟเก่า
import { PLAGUE, stepPlague, seedPlague, infected } from "../src/plague.js";
import { createSim, step, simHash } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG } from "../src/config.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const DAY = CFG.DAY;
function rand(s) { let a = (s.rng = (s.rng + 0x6d2b79f5) | 0); a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; }
const said = [];
const api = { rand, kill(s, p, why) { p.alive = false; p.cause = why; s.nations[p.nation].pop--; }, news(s, nat, k, text) { said.push([nat.id, text]); } };

// เมืองจำลอง: 40 คนของประเทศ 2 บ้านละ 4 คน ยืนนิ่งในพื้นที่ 12×12 ช่อง
function town(seed, opt = {}) {
  const s = { t: 0, rng: seed, people: [], buildings: [], world: { n: 64 }, nations: [] };
  for (let i = 0; i < 7; i++) s.nations.push({ id: i, name: "N" + i, pop: 0, cx: 20, cy: 20, med: 0, quar: 0, plague: 0, tech: {} });
  for (let i = 0; i < 40; i++) s.people.push({ id: i + 1, nation: 2, alive: true, x: 20 + (i % 10) * 0.8, y: 20 + Math.floor(i / 10) * 2, home: Math.floor(i / 4), born: 0, hunger: 0 });
  s.nations[2].pop = 40;
  Object.assign(s.nations[2], opt);
  return s;
}
const tick = s => { s.t += PLAGUE.every; stepPlague(s, api); };
const ever = s => s.people.filter(p => !p.alive || p.inc > 0 || p.plg || p.imm > 0).length;

// 1) ผู้ป่วยรายแรก → ลามไปคนในบ้านและคนข้าง ๆ
{ const s = town(11), z = s.people[5]; s.t = 1; ok(seedPlague(s, api, s.nations[2], 1) === 1, "ปล่อยเชื้อได้ 1 คน");
  const p0 = s.people.find(p => p.inc > 0); ok(p0 && s.nations[2].plague > s.t, "nat.plague ติดตามผู้ติดเชื้อ");
  for (let i = 0; i < 4 * 48; i++) tick(s);
  const mates = s.people.filter(p => p !== p0 && p.home === p0.home && (p.inc > 0 || p.plg || p.imm > 0 || !p.alive)).length;
  ok(ever(s) >= 6, `ลามจากผู้ป่วยรายแรก ${ever(s)} คนใน 4 วัน`); ok(mates >= 1, `คนในบ้านเดียวกันติด ${mates}`);
  const sick = s.people.filter(p => p.alive && p.sick > s.t).length; ok(s.nations[2].sickCount === sick, `sickCount สด ${s.nations[2].sickCount}/${sick}`);
  ok(s.nations[2].plgN === s.people.filter(p => infected(s, p)).length, "plgN = จำนวนผู้ติดเชื้อ");
  // 3) หายแล้วมีภูมิ และโรคจบเอง
  let end = -1; for (let i = 0; i < 40 * 48 && end < 0; i++) { tick(s); if (!(s.nations[2].plague > s.t)) end = s.t; }
  ok(end > 0 && s.nations[2].plague === 0 && s.nations[2].plgN === 0, "โรคระบาดจบเอง");
  const rec = s.people.filter(p => p.alive && p.imm > s.t);
  ok(rec.length >= 5 && rec.every(p => !p.plg && !(p.sick > s.t)), `ผู้หายป่วยมีภูมิ ${rec.length} คน`);
  ok(said.some(x => x[0] === 2 && /สงบ/.test(x[1])), "ประกาศโรคสงบ");
  const dead = s.people.filter(p => !p.alive).length; ok(dead < 20, `ตาย ${dead} คนไม่เกินครึ่งเมือง`);
  // มีภูมิแล้วไม่ติดซ้ำ
  const imm = rec[0]; s.nations[2].plague = s.t + DAY; tick(s); for (let i = 0; i < 48; i++) tick(s);
  ok(!(imm.inc > 0) && !imm.plg, "คนมีภูมิไม่ติดซ้ำ"); }

// 2) กักโรค หมอ ยา ชะลอการแพร่ (รวม 6 เมล็ดสุ่ม เทียบที่ 3 วัน)
{ const run = opt => { let n = 0; for (let k = 1; k <= 6; k++) { const s = town(k * 977, opt); s.t = 1; seedPlague(s, api, s.nations[2], 1); if (opt.healers) for (let j = 0; j < 2; j++) s.buildings.push({ nation: 2, type: "healer", lv: 2 }); for (let i = 0; i < 3 * 48; i++) tick(s); n += ever(s); } return n; };
  const base = run({}), quar = run({ quar: 1 }), med = run({ med: 99999 }), heal = run({ healers: 1 });
  console.log(`ติดเชื้อสะสม 3 วัน (6 เมือง): ปกติ ${base} · กักโรค ${quar} · ยา ${med} · หมอ 2 แห่ง ${heal}`);
  ok(quar < base * 0.75, `กักโรคชะลอ ${quar} < ${base}`); ok(med < base, `ยาชะลอ ${med} < ${base}`); ok(heal < base, `หมอชะลอ ${heal} < ${base}`); }

// 4) ชาวแมลงไม่ติด · ข้ามแดนติดได้บ้าง · กักโรคแล้วไม่ข้ามแดน
{ const cross = q => { const s = town(5, { quar: q }); s.t = 1;
    for (let i = 0; i < 40; i++) s.people.push({ id: 100 + i, nation: i % 2 ? 3 : 4, alive: true, x: 20 + (i % 10) * 0.8, y: 21 + Math.floor(i / 10) * 2, home: -1, born: 0, hunger: 0 });
    s.nations[3].pop = 20; s.nations[4].pop = 20;
    for (const p of s.people) if (p.nation === 2 && p.id % 3 === 0) { p.plg = 1; p.sick = s.t + 30 * DAY; }
    for (let i = 0; i < 2 * 48; i++) tick(s);
    return [s.people.filter(p => p.nation === 3 && (p.inc > 0 || p.plg)).length, s.people.filter(p => p.nation === 4 && (p.inc > 0 || p.plg || p.imm > 0)).length, s]; };
  const [ins, nb, s] = cross(0), [ins2, nbq] = cross(1);
  ok(ins === 0 && ins2 === 0 && !(s.nations[3].plague > s.t), "ชาวแมลงไม่ติดโรค");
  ok(seedPlague(s, api, s.nations[3], 3) === 0, "ปล่อยเชื้อใส่ชาวแมลงไม่ได้");
  ok(nb > 0 && s.nations[4].plague > s.t, `คนต่างเมืองที่อยู่ใกล้ติดข้ามแดน ${nb}`);
  ok(nbq === 0, "เมืองต้นทางกักโรค: ไม่ติดข้ามแดน"); }

// 5) เซฟเก่า/เหตุการณ์ที่ตั้งแค่ nat.plague: ได้ผู้ป่วยรายแรกในรอบถัดไป
{ const s = town(3); s.t = 10; s.nations[2].plague = s.t + 3 * DAY; tick(s);
  ok(s.people.filter(p => infected(s, p)).length === 1 && s.nations[2].plgN === 1, "nat.plague จากเซฟเก่ากลายเป็นผู้ป่วยรายแรก"); }

// 6) ในเกมจริง: ลาม คนป่วยพักบ้าน จบเอง และ deterministic
function real() {
  const s = createSim(generateWorld()); for (let i = 0; i < 3 * DAY; i++) step(s);
  const A = s.nations[2]; A.plague = s.t + 3 * DAY; s.nations[3].plague = s.t + 3 * DAY;
  let peak = 0, ins = 0, endAt = -1, home = 0, homeN = 0;
  for (let i = 0; i < 25 * DAY; i++) { step(s);
    if (i % 60 === 0) { peak = Math.max(peak, A.plgN || 0); ins += s.people.filter(p => p.nation === 3 && (p.inc > 0 || p.plg)).length;
      for (const p of s.people) if (p.alive && p.nation === 2 && p.plg && p.sick > s.t + 60) { homeN++; if (p.state !== "work") home++; } }
    if (endAt < 0 && i > DAY && !(A.plague > s.t)) endAt = i; }
  return { s, peak, ins, endAt, home, homeN, h: simHash(s) };
}
{ const a = real(), b = real();
  console.log(`เกมจริง: ติดเชื้อสูงสุด ${a.peak} คน จบวันที่ ${(a.endAt / DAY).toFixed(1)} (คนตายทุกสาเหตุ ${a.s.nations[2].deaths})`);
  ok(a.peak >= 3, `ในเกมจริงโรคลาม สูงสุด ${a.peak} คน`); ok(a.endAt > 0, "ในเกมจริงโรคจบ"); ok(a.ins === 0 && !(a.s.nations[3].plague > a.s.t), "ในเกมจริงชาวแมลงไม่ติด");
  ok(a.homeN > 0 && a.home / a.homeN > 0.8, `คนป่วยไม่ไปทำงาน ${a.home}/${a.homeN}`);
  ok(a.h === b.h, "deterministic"); }

console.log(fails ? `${fails} FAIL` : "plague2 ok"); process.exit(fails ? 1 : 0);
