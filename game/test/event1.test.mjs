// อีเวนต์รอบ 1: เกตฉุกเฉิน (เปิด/แตก/รางวัล) · ตารางเวลา · พ่อค้าลึกลับ · คืนจันทร์เลือด
import { EM, emDue, emSlots, emNext, peril, gateGold } from "../src/peril.js";
import * as NE from "../src/nightev.js";
import { createSim, command, step } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const TH = 7 * 3600e3, at = (y, mo, d, h, mi) => Date.UTC(y, mo - 1, d, h, mi) - TH;   // เวลาไทย → ms
// ตารางเวลา
for (let d = 20000; d < 20200; d++) { const [a, b] = emSlots(d); ok(a >= 18 * 60 && b <= 23 * 60 - 30 && b - a >= 60, `ช่วงเวลา ${a} ${b}`); }
{ const d = Math.floor((at(2026, 12, 14, 12, 0) + TH) / 864e5), [a] = emSlots(d), t0 = d * 864e5 + a * 6e4 - TH;
  ok(emDue(t0) === d * 2 && emDue(t0 + 9 * 6e4) === d * 2 && emDue(t0 + 11 * 6e4) === -1 && emDue(t0 - 6e4) === -1, "emDue ตรงช่วง 10 นาที");
  ok(emNext(t0 - 1000) === t0, "emNext"); }
ok(NE.bmOn(at(2026, 12, 19, 21, 30)) && !NE.bmOn(at(2026, 12, 19, 22, 0)) && !NE.bmOn(at(2026, 12, 18, 21, 30)), "จันทร์เลือดเสาร์ 21–22");
ok(NE.mmOn(at(2026, 12, 18, 18, 0)) && !NE.mmOn(at(2026, 12, 18, 17, 59)) && NE.mmOn(at(2026, 12, 20, 23, 59)) && !NE.mmOn(at(2026, 12, 21, 0, 0)), "พ่อค้า ศุกร์ 18:00–อาทิตย์ 24:00");
{ const w = NE.mmWeek(at(2026, 12, 18, 19, 0)), S = NE.mmStock(w); ok(S.length === 4 && S.every(x => x.q >= 4), "ของพ่อค้า A–S 4 ชิ้น");
  const g1 = NE.mmGear(1, w, 2, 80), g2 = NE.mmGear(2, w, 2, 80); ok(g1.q === S[2].q && g1.name === g2.name && g1.atk === g2.atk && g1.lvl === 80, "ของที่ได้ = ตัวอย่าง");
  const h = {}; NE.mmMark(h, w, 1); ok(NE.mmBought(h, w) === 2 && NE.mmBought(h, w + 1) === 0, "ซื้อแล้วนับต่อสัปดาห์"); }
// เกตฉุกเฉินในโลก
const s = createSim(generateWorld()); for (const q of s.nations.slice(0, 3)) { q.player = true; q.dormant = false; }
for (let i = 0; i < 200; i++) step(s);
const P = peril(s), n0 = P.gates.length;
ok(!command(s, { type: "emGate", k: 4, nation: 0 }).ok && !P.gates.some(q => q.em), "ไม่มีผู้เล่นออนไลน์: ไม่เปิด (และไม่นับรอบ)");
for (const q of s.nations.slice(0, 3)) q.online = true;
let r = command(s, { type: "emGate", k: 5, nation: 0 }); ok(r.ok, "เปิดเกตฉุกเฉิน " + (r.error || ""));
ok(!command(s, { type: "emGate", k: 5, nation: 0 }).ok, "รอบเดิมเปิดซ้ำไม่ได้");
const g = P.gates.find(q => q.em); ok(g && g.rank >= 4 && g.until - s.t === EM.live, "เกตแรงค์ A–S อยู่ 30 นาที");
// เคลียร์คนเดียว: คลังได้ 2000 + อุปกรณ์ A
{ const nat = s.nations[1], g0 = nat.gold, ib = (nat.inbox || []).length; r = command(s, { type: "gateClear", nation: 1, id: g.id });
  ok(r.ok && nat.gold - g0 >= EM.gold[1] && (nat.inbox || []).length === ib + 1 && nat.inbox[nat.inbox.length - 1].q === 4, `รางวัลคนเดียว ${nat.gold - g0}`); }
// ปาร์ตี้: แบ่งตามดาเมจ
command(s, { type: "emGate", k: 6, nation: 0 }); const g2 = P.gates.find(q => q.em);
{ const a = s.nations[0], b = s.nations[2], ga = a.gold, gb = b.gold;
  const id = command(s, { type: "runOpen", nation: 0, tag: "gate", key: g2.id }).id; command(s, { type: "runJoin", nation: 2, id });
  command(s, { type: "runHit", nation: 0, id, dmg: 1000 }); command(s, { type: "runHit", nation: 2, id, dmg: 500 });
  ok(command(s, { type: "runClear", nation: 0, id }).ok, "ปาร์ตี้ปิดเกต");
  ok(!P.gates.some(q => q.id === g2.id), "เกตหายหลังปิด");
  const da = a.gold - ga - gateGold(g2) - 40, db = b.gold - gb - 40; ok(da === 2000 && db === 1400, `แบ่งทองตามดาเมจ ${da} ${db}`); }
// ปาร์ตี้เข้าไปแล้วเกตแตกก่อนปิด: ไม่มีรางวัล ทั้งคนแรกและคนที่กดตาม
command(s, { type: "emGate", k: 8, nation: 0 }); const g4 = P.gates.find(q => q.em);
{ const id = command(s, { type: "runOpen", nation: 0, tag: "gate", key: g4.id }).id; command(s, { type: "runJoin", nation: 2, id });
  P.gates.splice(P.gates.indexOf(g4), 1); const a = s.nations[0], g0 = a.gold;
  ok(!command(s, { type: "runClear", nation: 0, id }).ok && !command(s, { type: "runClear", nation: 2, id }).ok && a.gold === g0, "เกตหายแล้วปิดไม่ได้ ไม่ได้ทอง"); }
// แตก: มอน 20 ตัว
command(s, { type: "emGate", k: 9, nation: 0 }); const g3 = P.gates.find(q => q.em), b0 = s.beasts.length;
for (let i = 0; i < EM.live + 61; i++) step(s);
ok(!P.gates.some(q => q.id === g3.id), "เกตหมดเวลาแล้วหาย"); ok(s.beasts.length - b0 >= 15, `มอนบุก ${s.beasts.length - b0}`);
console.log(fails ? `${fails} FAIL` : "event1 ok"); process.exit(fails ? 1 : 0);
