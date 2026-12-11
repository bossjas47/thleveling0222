// เกตรอบ 1: ตารางแรงค์ เลเวลสุ่มต่อเกต จำนวนมอน โซน จำกัดมอนพร้อมกัน เกตแดง เลือดบอส
import { GATE_T, GATE_LIVE, GATE_ZONE_R, GATE_MOB_X, GATE_RED_X, GATE_BOSS_HP, GATE_BOSS_K, GATE_GROW, gateLvl, gateMobs, gateNeed, GATE_SETS } from "../src/peril.js";
import * as ACT from "../src/action.js";
import { MONSTERS } from "../src/config.js";
import { createSim } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const s = createSim(generateWorld());
const mk = () => { const a = ACT.createAction(s); const p = s.people.find(q => q.alive && q.nation === 5 && !q.child); p.cls = "sword"; p.lvl = 30; p.xp = 0; a.onSlay = () => {}; ACT.enter(a, p); return a; };
const inst = (g, extra) => ({ tag: "gate", id: g.id, rank: g.rank, red: g.red, lvl: gateLvl(g), mobs: gateMobs(g), zones: GATE_T[g.rank].zones, elite: GATE_T[g.rank].elite, live: GATE_LIVE, zoneR: GATE_ZONE_R, mobX: GATE_MOB_X, redX: GATE_RED_X, bossK: GATE_BOSS_HP, kinds: GATE_SETS[0], boss: { kind: "dgboss", name: "b", hp: MONSTERS.dgboss.hp, dmg: MONSTERS.dgboss.dmg }, ...extra });
const NEED = [1, 5, 20, 40, 70, 100], BASE = [50, 65, 85, 120, 145, 185];
for (let r = 0; r < 6; r++) {
  const [lo, hi] = GATE_T[r].lv;
  ok(gateNeed({ rank: r }) === NEED[r] && GATE_T[r].mobs === BASE[r], `แรงค์ ${r}: ล็อกเลเวลและจำนวนมอนตั้งต้น`);
  ok(gateMobs({ id: 1, rank: r, lv: lo }) === BASE[r] && gateMobs({ id: 1, rank: r, lv: hi }) === Math.round(BASE[r] * (1 + GATE_GROW)), `แรงค์ ${r}: จำนวนโตตามเลเวล`);
  ok(gateMobs({ id: 1, rank: r, lv: lo, red: 1 }) === BASE[r] * 2, `แรงค์ ${r}: เกตแดงมอน ×2`);
  for (let id = 1; id < 40; id++) { const L = gateLvl({ id, rank: r }); ok(L >= lo && L <= hi, `เกตเก่าไม่มี lv ต้องได้เลเวลในช่วง (${L})`); }
  for (const red of [0, 1]) {
    const g = { id: 3 + r, rank: r, lv: lo + Math.floor((hi - lo) / 2), red }, a = mk(), I = inst(g);
    ACT.enterCave(a, 100 + g.id, r + 1, "g", I);
    const G = a.cave.gate, bs = a.monsters.find(m => m.inst), all = G.zs.flatMap(z => z.q);
    ok(G && G.zs.length === GATE_T[r].zones, `แรงค์ ${r}: จำนวนโซน ${G && G.zs.length}`);
    ok(all.length === I.mobs && new Set(all.map(m => m.ck)).size === I.mobs && !all.some(m => m.ck === 399), `แรงค์ ${r}: มอนในคิวครบ ${all.length}/${I.mobs} เลขไม่ซ้ำ`);
    ok(all.every(m => m.lvl === I.lvl), "ทั้งเกตเลเวลเดียวกัน");
    const tot = all.reduce((x, m) => x + m.hp, 0);
    ok(bs && Math.abs(bs.max - tot / ACT.GATE_EZ_HP[r] * GATE_BOSS_HP * GATE_BOSS_K[r]) <= bs.max * 1e-4 + 1, `แรงค์ ${r}: เลือดบอส = 50% ของมอนรวมก่อนผ่อน (${bs && bs.max} / ${tot})`);
    ok(a.monsters.filter(m => m.gz).length === 0, "ยังไม่เดินถึงโซน มอนต้องยังไม่เกิด... (ก่อนอัปเดต)");
    // เดินไล่ทุกโซน ฆ่าทุกตัว: มอนพร้อมกันไม่เกินเพดาน และออกครบ
    let peak = 0, killed = 0, guard = 0; const p = a.hero; p.hp = 1e12; const inp = { mx: 0, my: 0, attack: false, skill: false, potion: false, path: -1 };
    for (const z of G.zs) { p.x = z.x; p.y = z.y;
      for (;;) { p.hp = 1e12; ACT.update(a, 0.05, inp); const lv = a.monsters.filter(m => m.gz && m.hp > 0); peak = Math.max(peak, lv.length); if (!lv.length && !z.q.length) break; for (const m of lv) { m.hp = 0; killed++; } a.monsters = a.monsters.filter(m => !m.gz || m.hp > 0); if (++guard > 5000) break; p.x = z.x; p.y = z.y; } }
    ok(peak <= GATE_LIVE && peak > 0, `แรงค์ ${r}: มอนพร้อมกันสูงสุด ${peak}`); ok(killed === I.mobs, `แรงค์ ${r}: ออกครบ ${killed}/${I.mobs}`);
    if (red) { const a2 = mk(), g0 = { ...g, red: 0 }; ACT.enterCave(a2, 100 + g.id, r + 1, "g", inst(g0)); const q0 = a2.cave.gate.zs[0].q[0], q1 = (() => { const a3 = mk(); ACT.enterCave(a3, 100 + g.id, r + 1, "g", I); return a3.cave.gate.zs[0].q[0]; })();
      ok(q0.kind === q1.kind && Math.abs(q1.hp / q0.hp - 2 * (q1.elite ? 1 : 1) * (q0.elite === q1.elite ? 1 : NaN)) < 0.02 || q0.elite !== q1.elite, `เกตแดงเลือดมอน ×2 (${q0.hp} → ${q1.hp})`);
      console.log(`  ${"EDCBAS"[r]} แดง Lv.${I.lvl}: มอน ${I.mobs} ตัว · เลือดตัวธรรมดา ~${all.find(m => !m.elite).hp} · ดาเมจ ~${Math.round(all.find(m => !m.elite).dmg)} · บอส ${bs.max}`); }
    else console.log(`${"EDCBAS"[r]} Lv.${I.lvl}: มอน ${I.mobs} ตัว ${G.zs.length} โซน · เลือดตัวธรรมดา ~${all.find(m => !m.elite).hp} · ดาเมจ ~${Math.round(all.find(m => !m.elite).dmg)} · หัวหน้า ${all.filter(m => m.elite).length} ตัว · บอส ${bs.max} · พร้อมกันสูงสุด ${peak}`);
  }
}
console.log(fails ? `ไม่ผ่าน ${fails} ข้อ` : "ผ่านทั้งหมด"); process.exit(fails ? 1 : 0);
