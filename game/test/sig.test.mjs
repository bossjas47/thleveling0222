// กลไกประจำเผ่า (รอบ 6): node test/sig.test.mjs
import { generateWorld } from "../src/world.js";
import { createSim } from "../src/sim.js";
import { PATHS } from "../src/config.js";
import * as SK from "../src/skills.js";
import * as BK from "../src/book.js";
import * as ACT from "../src/action.js";
const s = createSim(generateWorld()); let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log("FAIL " + t); } };
const idx = id => PATHS.findIndex(p => p.id === id);
function hero(id) {
  const n = idx(id), a = ACT.createAction(s); for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop", "onMastery", "onBody", "onHunter"]) a[k] = () => {};
  const p = s.people.find(q => q.alive && q.nation === n && !q.controlled); p.cls = "sword"; p.lvl = 30; a.bag.h = { sv: 2, lvls: 29 }; SK.skSync(a.bag, n);
  ACT.enter(a, p); a.spawnIn = 1e9; a.syncT = 1e9; a.monsters.length = 0; p.hp = ACT.maxHp(a, p); return { a, p };
}
const mob = (a, x, y, hp = 1e9) => { const m = { id: a.nextId++, kind: "orc", lvl: 30, x, y, hp, max: hp, dmg: 0, cd: 1e9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, speed: 0 }; a.monsters.push(m); return m; };
const hits = (a, m, n, d = 100) => { for (let i = 0; i < n; i++) { a.now += 0.2; ACT.hit(a, m, d, 1, 0); } };
{ const { a, p } = hero("ice"), m = mob(a, p.x + 1, p.y); hits(a, m, BK.CHILL_MAX - 1); ok(!(m.frozen > 0), "น้ำแข็ง: ยังไม่ครบไม่แข็ง"); hits(a, m, 1); ok(m.frozen > 0, "น้ำแข็ง: ครบ 5 ครั้งต้องแข็ง"); ACT.leave(a); }
{ const { a, p } = hero("plague"), m = mob(a, p.x + 1, p.y), o = mob(a, p.x + 2, p.y), far = mob(a, p.x + 9, p.y); hits(a, m, BK.TOX_MAX - 1); ok(o.hp === o.max, "แมลง: ยังไม่แตก"); hits(a, m, 1); ok(o.hp < o.max && far.hp === far.max && o.tox >= 1, "แมลง: พิษแตกลามตัวใกล้ ไม่โดนตัวไกล"); ACT.leave(a); }
{ const { a, p } = hero("beast"), m = mob(a, p.x + 1, p.y); hits(a, m, 20); ok(a.momo === BK.MOMO_MAX, "สัตว์: ไล่ล่าเต็ม 10"); ok(BK.hud(a).includes("ไล่ล่า"), "สัตว์: ขึ้นบนจอ"); a.now += BK.MOMO_IDLE + 1; ACT.update(a, 0.05, { mx: 0, my: 0 }); ok(!a.momo, "สัตว์: หยุดตีแล้วหาย"); ACT.leave(a); }
{ const { a, p } = hero("dragon"), m = mob(a, p.x + 1, p.y); hits(a, m, Math.ceil(100 / BK.WRATH_HIT) + 1); ok(a.wrathT > a.now, "มังกร: โทสะเต็มแล้วเข้าสู่โทสะมังกร"); ok(BK.hud(a).includes("โทสะมังกร"), "มังกร: ขึ้นบนจอ"); ACT.leave(a); }
{ const { a, p } = hero("shadow"), m = mob(a, p.x + 1, p.y); hits(a, m, 1); ok(a.markM === m && a.markT > a.now, "เงา: ตีแล้วติดตรา"); const h0 = m.hp; a.byAlly = true; ACT.hit(a, m, 1000, 1, 0); a.byAlly = false; const dAlly = h0 - m.hp; const o = mob(a, p.x + 2, p.y), h1 = o.hp; a.byAlly = true; ACT.hit(a, o, 1000, 1, 0); a.byAlly = false; ok(dAlly > (h1 - o.hp) * 1.05, `เงา: ลูกน้องตีตัวติดตราแรงกว่า (${dAlly} / ${h1 - o.hp})`); ACT.leave(a); }
{ const { a, p } = hero("necro"); for (let i = 0; i < BK.SOUL_MAX; i++) { const m = mob(a, p.x + 1, p.y, 50); a.now += 0.2; ACT.hit(a, m, 1e6, 1, 0); } ok(a.souls === BK.SOUL_MAX, `วิญญาณ: เก็บครบ 10 (${a.souls})`); ok(BK.hud(a).includes("วิญญาณ 10/10"), "วิญญาณ: ขึ้นบนจอ"); BK.onCast(a, { say() {} }, 1, {}); ok(a.soulT > a.now && !a.souls, "วิญญาณ: ร่ายแล้วเข้าพิธีเซ่น"); ACT.leave(a); }
console.log(bad ? `กลไกประจำเผ่า: ไม่ผ่าน ${bad} ข้อ` : "กลไกประจำเผ่า: ผ่านทั้งหมด"); process.exit(bad ? 1 : 0);
