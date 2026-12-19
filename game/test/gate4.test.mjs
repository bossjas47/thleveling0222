// เกตรอบ 4: เกตแดงแฝง · วัดแรงค์พลาด · ดันเจี้ยนซ้อน · เกตเกินมาตรวัด S+ · เลือดมอนหลังเลเวล 130
import { GATE_T, GATE_SP, DBL, gateT, gateShow, gateName, gateTrue, gateLabel, gateLvl, gateMobs, gateNeed, gateGold, gateRep, gateStones } from "../src/peril.js";
import { statFx, stEff } from "../src/hunter.js";
import * as ACT from "../src/action.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
// เกตแดงแฝง: ข้างนอกดูธรรมดา ชื่อไม่บอกว่าแดง · ประสาทสัมผัสจับได้จึงเห็นสีแดง
{ const g = { id: 3, rank: 2, red: 1, lv: 40 }, v = gateShow(g, false), w = gateShow(g, true);
  ok(!v.red && !gateName(g).includes("แดง"), "เกตแดงแฝงดูเป็นเกตธรรมดา"); ok(w.red && w.odd && w.color === "#ff2a2a", "สัมผัสได้เห็นเป็นเกตแดง");
  ok(gateTrue(g).includes("แดง"), "ชื่อจริงหลังเข้าไปบอกว่าแดง"); ok(v.mobs < gateMobs(g), "จำนวนมอนที่เห็นไม่รวมตัวคูณเกตแดง"); }
// วัดแรงค์พลาด: ดูต่ำกว่าจริง 1 แรงค์ · รางวัล ×1.5
{ const g = { id: 9, rank: 3, mis: 1, lv: 70 }, v = gateShow(g, false), w = gateShow(g, true), n = { id: 9, rank: 3, lv: 70 };
  ok(v.rank === 2 && v.label === "C" && v.need === GATE_T[2].need, "แสดงแรงค์ต่ำกว่าจริง 1 ขั้น"); ok(v.lvl <= GATE_T[2].lv[1] && v.lvl < gateLvl(g), "เลเวลที่เห็นต่ำกว่าจริง");
  ok(w.rank === 3 && w.odd, "สัมผัสได้เห็นแรงค์จริง"); ok(gateName(g).endsWith("C") && gateTrue(g).endsWith("B"), "ชื่อแสดงกับชื่อจริงต่างกัน");
  ok(gateGold(g) === Math.round(gateGold(n) * 1.5 / 10) * 10 && gateRep(g) === Math.round(gateRep(n) * 1.5), "รางวัล ×1.5"); }
// S+: เลเวล 151–300 · ต้องเลเวล 150 · รางวัล ×2
{ const g = { id: 4, rank: 5, sp: 1, lv: 220 }, s = { id: 4, rank: 5, lv: 130 };
  ok(gateLabel(g) === "S+" && gateName(g).endsWith("S+"), "ชื่อ S+"); ok(gateT(g).lv[0] === GATE_SP.lv[0] && gateT(g).lv[1] === 300 && gateNeed(g) === 150, "ตาราง S+");
  ok(gateLvl({ id: 4, rank: 5, sp: 1 }) >= 151, "เลเวลมอน S+ อย่างน้อย 151"); ok(gateMobs(g) > gateMobs(s) && gateStones(g) > gateStones(s), "มอนและหินมากกว่า S");
  ok(gateGold(g) >= gateGold(s) * 2 - 10, "ทอง ×2"); ok(gateShow(g, false).color === "#ffffff", "สีขาว"); }
// ดันเจี้ยนซ้อน: ตั้งค่าคงที่ใช้ได้
ok(DBL.mobs > 0 && DBL.mobs < 1 && DBL.boss > 1 && DBL.gold > 1, "ค่าดันเจี้ยนซ้อน");
// ประสาทสัมผัส: เพิ่มตามค่า per ไม่เกินเพดาน
{ const a = statFx(stEff({ lvls: 0, st: { per: 0 } })).sense, b = statFx(stEff({ lvls: 100, st: { per: 200 } })).sense, c = statFx(stEff({ lvls: 300, st: { per: 5000 } })).sense;
  ok(a > 0 && a < 0.05 && b > a && b < 0.4 && c < 0.6, `sense ${a.toFixed(3)} ${b.toFixed(3)} ${c.toFixed(3)}`); }
// เลือดมอน: ยังโตต่อเนื่องหลัง 130 แต่ช้าลง
{ let prev = 0, mono = true; for (let L = 1; L <= 300; L++) { const h = ACT.lvHp(L) * (1 + 0.35 * (L - 1)); if (h < prev) mono = false; prev = h; }
  ok(mono, "เลือดมอนรวมไม่ลดเมื่อเลเวลขึ้น"); ok(ACT.lvHp(130) === 1 + 0.06 * 120 + 0.0016 * 120 * 120, "ก่อน 130 ไม่เปลี่ยน"); ok(ACT.lvHp(300) < 0.6 * (1 + 0.06 * 290 + 0.0016 * 290 * 290), "300 ลดลงราวครึ่ง"); }
console.log(fails ? `เกตรอบ 4: พัง ${fails}` : "เกตรอบ 4: ผ่านทั้งหมด"); if (fails) process.exit(1);
