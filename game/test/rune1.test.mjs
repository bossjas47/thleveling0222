// หินรูนบอส: ดรอป อัประดับ ส่งให้เพื่อน และสกิลทั้ง 19 ก้อนใช้ได้จริง
import { generateWorld } from "../src/world.js";
import { createSim, command } from "../src/sim.js";
import * as SK from "../src/skills.js";
import * as ACT from "../src/action.js";
import * as BR from "../src/bossrune.js";
import * as LD from "../src/loadout.js";
import { MONSTERS } from "../src/config.js";
import * as HN from "../src/hunter.js";
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log("  ✗ " + t); } else console.log("  ✓ " + t); };
const s = createSim(generateWorld());
const I = (o = {}) => ({ mx: 0, my: 0, attack: false, skill: false, potion: false, awake: false, path: -1, alt: false, aim: null, wsk: 0, swap: false, trk: -1, rune: false, ...o });
let home = null;
function hero(lvl = 40) { const a = ACT.createAction(s); for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop", "onMastery", "onBody", "onHunter"]) a[k] = () => {};
  const p = s.people.find(q => q.alive && q.nation === 2 && !q.controlled); if (home) { p.x = home.x; p.y = home.y; } else home = { x: p.x, y: p.y }; p.hp = 1e6; p.cls = "sword"; p.lvl = lvl; a.bag.h = { sv: 2, lvls: lvl - 1 }; SK.skSync(a.bag, 2); ACT.enter(a, p); a.spawnIn = 1e9; a.syncT = 1e9; a.monsters.length = 0; return { a, p }; }
const mob = (a, x, y, o = {}) => { const m = { id: a.nextId++, kind: "orc", lvl: 1, x, y, hp: 1e9, max: 1e9, dmg: 0, cd: 1e9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, speed: 0, ...o }; a.monsters.push(m); return m; };

console.log("ข้อมูล");
ok(BR.BR_IDS.length === 21 && BR.BR_IDS.every(id => MONSTERS[id]), "มี 21 ก้อน (บอส 20 รวมจักรพรรดิมด + มอนล่องหน 1) ตรงกับมอนที่มีในเกมทุกตัว");
ok(new Set(BR.BR_IDS.map(id => BR.BRUNES[id].name)).size === BR.BR_IDS.length && new Set(BR.BR_IDS.map(id => BR.BRUNES[id].col)).size === BR.BR_IDS.length, "ชื่อและสีไม่ซ้ำกัน");
ok(LD.REFS.includes("r") && LD.refOf("r", SK.CLS).kind === "r", "วางปุ่มหินรูนในชุดปุ่มได้");

console.log("ดรอป อัประดับ ส่งต่อ");
{ const bag = {}; let r = 0.99; const rnd = () => r;
  ok(BR.brDrop(bag, "boss", rnd) === 1 && BR.brLv(bag, "boss") === 1 && BR.brOf(bag).eq === "boss", "ฆ่าครั้งแรกได้แน่นอน และใส่ให้เลย");
  ok(BR.brDrop(bag, "boss", rnd) === 0, "ครั้งต่อไปสุ่มไม่ติด = ไม่ได้");
  r = 0.05; ok(BR.brDrop(bag, "boss", rnd) === 2 && BR.brSpare(bag, "boss") === 1, "สุ่มติด 10% = ได้ก้อนซ้ำ");
  ok(BR.brDrop(bag, "orc", rnd) === 0, "มอนธรรมดาไม่ดรอป");
  ok(BR.brUp(bag, "boss") && BR.brLv(bag, "boss") === 2 && BR.brSpare(bag, "boss") === 0 && !BR.brUp(bag, "boss"), "ก้อนซ้ำ 1 ก้อน = +1 ระดับ ไม่มีก้อนซ้ำอัปไม่ได้");
  for (let i = 0; i < 9; i++) { BR.brDrop(bag, "boss", rnd); BR.brUp(bag, "boss"); } ok(BR.brLv(bag, "boss") === BR.BR_MAX, `ระดับสูงสุด ${BR.BR_MAX}`);
  const n0 = BR.brSpare(bag, "boss"); ok(n0 > 0 && BR.brGive(bag, "boss") && BR.brSpare(bag, "boss") === n0 - 1, "ส่งก้อนซ้ำออกได้");
  const b2 = {}; ok(BR.brRecv(b2, "boss") && BR.brLv(b2, "boss") === 1 && BR.brRecv(b2, "boss") && BR.brSpare(b2, "boss") === 1, "ผู้รับ: ยังไม่มี = ได้ก้อนหลัก มีแล้ว = ก้อนซ้ำ");
  const b3 = { br: { own: { lichking: { l: 1, n: 0 } }, eq: null } }; ok(!BR.brGive(b3, "lichking"), "ก้อนหลักส่งไม่ได้");
  const g = command(s, { type: "runeGift", nation: 0, target: 1, id: "hydra" }); ok(g.ok && s.nations[1].rmail.length === 1, "คำสั่งส่ง: หินไปรอในตู้ของชาติปลายทาง");
  ok(!command(s, { type: "runeGift", nation: 0, target: 0, id: "hydra" }).ok && !command(s, { type: "runeGift", nation: 0, target: 1, id: "nope" }).ok, "ส่งให้ตัวเองหรือหินที่ไม่มีจริงไม่ได้");
  const t = command(s, { type: "runeTake", nation: 1 }); ok(t.ok && t.ids[0] === "hydra" && !s.nations[1].rmail.length && !command(s, { type: "runeTake", nation: 1 }).ok, "คำสั่งรับ: ได้ครบและรับซ้ำไม่ได้"); }

console.log("ดรอปจากบอสจริงในสนาม");
{ const { a, p } = hero(); const m = mob(a, p.x + 1, p.y, { kind: "minotaur", hp: 1, max: 1 }); let got = null; a.onRuneDrop = (id, r) => { got = [id, r]; };
  for (let t = 0; t < 3 && m.hp > 0; t += 0.05) ACT.update(a, 0.05, I({ attack: true }));
  ok(got && got[0] === "minotaur" && got[1] === 1 && BR.brLv(a.bag, "minotaur") === 1, "ฆ่ามิโนทอร์ได้หินรูนขวิดเขาวงกต"); ACT.leave(a); p.controlled = false; }

console.log("สกิลหินรูนบอส 19 ก้อน");
const NO_DMG = { wboss: 1, bloodknight: 1, lichking: 1, rockbear: 0, demonemp: 1 };
for (const id of BR.BR_IDS.filter(q => !BR.BRUNES[q].need)) { const { a, p } = hero(); a.bag.br = { own: { [id]: { l: 1, n: 0 } }, eq: id }; const ms = [];
  for (let k = 0; k < 6; k++) ms.push(mob(a, p.x + 1.2 + (k % 3) * 0.9, p.y + (k < 3 ? -0.5 : 0.5)));
  const inf = ACT.brInfo(a), mp0 = a.mp, hp0 = ms.reduce((x, m) => x + m.hp, 0); let err = null;
  try { ACT.update(a, 0.05, I({ rune: true, aim: { x: 1, y: 0 } })); for (let t = 0; t < 9; t += 0.05) { p.hp = Math.max(p.hp, 1000); ACT.update(a, 0.05, I({ attack: id === "demonemp" || id === "bloodknight" })); } } catch (e) { err = e; }
  const dealt = hp0 - ms.reduce((x, m) => x + Math.max(0, m.hp), 0), spent = mp0 - a.mp > 0 || a.brCd > 0;
  ok(!err && inf && inf.id === id && a.brCd > 0 && a.brCd < inf.max && spent && (NO_DMG[id] || dealt > 0), `${BR.BRUNES[id].name} (${BR.BRUNES[id].from}): ใช้ได้ ติดพัก ${inf.max} วิ มานา ${inf.mp}${NO_DMG[id] ? "" : ` ดาเมจ ${Math.round(dealt)}`}${err ? " · ERROR " + err.message : ""}`);
  if (a.hero) ACT.leave(a); p.controlled = false; }

console.log("ผลเฉพาะตัว");
{ const { a, p } = hero(); a.bag.br = { own: { rockbear: { l: 1, n: 0 } }, eq: "rockbear" }; const m = mob(a, p.x + 1, p.y); ACT.update(a, 0.05, I({ rune: true }));
  ok(a.rbRed && a.rbRed.k === 0.5 && a.rbRed.t > a.now + 5, "ผิวหินผา: ลดดาเมจที่รับ 50% นาน 6 วิ"); for (let t = 0; t < 5; t += 0.05) ACT.update(a, 0.05, I()); const h5 = m.hp; for (let t = 0; t < 1.5; t += 0.05) ACT.update(a, 0.05, I());
  ok(m.hp < h5 && !(a.rbRed.t > a.now), `ผิวหินผา: ครบ 6 วิเกราะแตกระเบิด (${Math.round(h5 - m.hp)})`); ACT.leave(a); p.controlled = false; }
{ const { a, p } = hero(); a.bag.br = { own: { lichking: { l: 1, n: 0 } }, eq: "lichking" }; ACT.update(a, 0.05, I({ rune: true })); const n0 = a.allies.length; for (let k = 0; k < 3; k++) mob(a, p.x + 1, p.y + k * 0.3 - 0.3, { hp: 1, max: 500 });
  for (let t = 0; t < 3; t += 0.05) ACT.update(a, 0.05, I({ attack: true })); ok(a.allies.length >= n0 + 2, `โองการลิช: ศัตรูที่ตายลุกเป็นโครงกระดูก (${a.allies.length - n0} ตัว)`); ACT.leave(a); p.controlled = false; }
{ const { a, p } = hero(); a.bag.br = { own: { archmage: { l: 1, n: 0 } }, eq: "archmage" }; const x0 = p.x; ACT.update(a, 0.05, I({ rune: true, aim: { x: 1, y: 0 } })); const moved = Math.hypot(p.x - x0, 0);
  ACT.update(a, 0.05, I({ rune: true })); ok(a.brCd > 10, "กดซ้ำตอนติดพักไม่ทำงาน"); console.log(`    (ประตูมิติ: วาร์ป ${moved.toFixed(1)} ช่อง — ขึ้นกับภูมิประเทศ)`); ACT.leave(a); p.controlled = false; }
{ const { a, p } = hero(); a.bag.br = { own: {}, eq: null }; ok(ACT.brInfo(a) === null, "ไม่ได้ใส่หิน = ปุ่มว่าง"); a.mp = 0; a.bag.br = { own: { boss: { l: 5, n: 0 } }, eq: "boss" }; ACT.update(a, 0.05, I({ rune: true })); ok(!(a.brCd > 0), "มานาไม่พอใช้ไม่ได้");
  ok(Math.abs(BR.brK(5) - 1.6) < 1e-9 && BR.brCd("boss", 5) < BR.brCd("boss", 1), "ระดับ 5: แรง ×1.6 และพักสั้นลง"); ACT.leave(a); p.controlled = false; }
console.log("มอนล่องหนและหินรูนม่านพรางเงา");
{ const { a, p } = hero(); HN.H(a.bag).st.per = 0; const m = mob(a, p.x + 1, p.y, { kind: "stalker", hp: 5000, max: 5000 }); a.aim = null;      // ยังไม่ได้ลงแต้มประสาทสัมผัส
  ok(ACT.cloaked(a, m) && !ACT.senses(a), "นักล่าพรางเงาล่องหนอยู่ และเรายังสัมผัสไม่ถึง");
  for (let t = 0; t < 3; t += 0.05) ACT.update(a, 0.05, I({ attack: true, aim: { x: 1, y: 0 } })); ok(m.hp === 5000, "ประสาทสัมผัสไม่เกิน 20: ตียังไงก็ไม่โดน");
  HN.H(a.bag).st.per = 21; ok(ACT.senses(a) && ACT.cloaked(a, m), "ประสาทสัมผัส 21: สัมผัสได้ แต่ตายังไม่เห็น"); for (let t = 0; t < 3; t += 0.05) ACT.update(a, 0.05, I({ attack: true, aim: { x: 1, y: 0 } })); ok(m.hp < 5000, `ประสาทสัมผัสเกิน 20: ตีโดน (${5000 - m.hp})`);
  HN.H(a.bag).st.per = 0; m.x = p.x + 1; m.y = p.y; m.kx = m.ky = 0; a.zones.push({ type: "frost", x: m.x, y: m.y, r: 3, life: 1, max: 1, dps: 0, tick: 9 }); ACT.update(a, 0.05, I()); ok(!ACT.cloaked(a, m), "อยู่ในวงพลัง: เผยตัว มองเห็นได้");
  const h0 = m.hp; for (let t = 0; t < 1.5; t += 0.05) { m.x = p.x + 1; m.y = p.y; ACT.update(a, 0.05, I({ attack: true, aim: { x: 1, y: 0 } })); } ok(m.hp < h0, "เผยตัวแล้วตีโดนแม้ประสาทสัมผัส 0");
  for (let t = 0; t < 8; t += 0.05) { m.hp = 5000; ACT.update(a, 0.05, I()); } ok(ACT.cloaked(a, m), "พ้นเวลาเผยตัวแล้วกลับไปล่องหน");
  a.bag.br = { own: { wboss: { l: 1, n: 0 } }, eq: "wboss" }; ACT.update(a, 0.05, I({ rune: true })); ok(!ACT.cloaked(a, m), "คำรามบรรพกาลเผยตัวมอนล่องหน"); ACT.leave(a); p.controlled = false; }
{ const bag = {}; let r = 0; for (let i = 0; i < 39; i++) r += BR.brDrop(bag, "stalker", () => 0); ok(r === 0 && BR.brKills(bag, "stalker") === 39 && !BR.brLv(bag, "stalker"), "ฆ่า 39 ตัวยังไม่ได้หิน");
  ok(BR.brDrop(bag, "stalker", () => 0.99) === 1 && BR.brLv(bag, "stalker") === 1, "ครบ 40 ตัวได้หินรูนม่านพรางเงา"); for (let i = 0; i < 39; i++) BR.brDrop(bag, "stalker", () => 0); ok(BR.brDrop(bag, "stalker", () => 0.99) === 2 && BR.brSpare(bag, "stalker") === 1, "ครบอีก 40 ตัวได้ก้อนซ้ำ"); }
{ const { a, p } = hero(); a.bag.br = { own: { stalker: { l: 1, n: 0 } }, eq: "stalker" }; a.mp = 100; const inf = ACT.brInfo(a); ok(inf.max === 10 && inf.mp === 20, "คูลดาวน์ 10 วิ กินมานา 20 ต่อวินาที");
  ACT.update(a, 0.05, I({ rune: true })); ok(a.rbCloak && a.buff.vanish > 0 && !(a.brCd > 0), "กดแล้วล่องหน ยังไม่ติดคูลดาวน์"); const m0 = a.mp; for (let t = 0; t < 2; t += 0.05) ACT.update(a, 0.05, I());
  const used = m0 - a.mp; ok(a.rbCloak && a.buff.vanish > 0 && used > 30 && used < 42, `ผ่านไป 2 วิยังล่องหนอยู่ มานาลด ${used.toFixed(1)} (รวมฟื้นตามปกติ)`);
  for (let t = 0; t < 12 && a.rbCloak; t += 0.05) ACT.update(a, 0.05, I()); ok(!a.rbCloak && !(a.buff.vanish > 0) && a.brCd > 9, `มานาหมดแล้วม่านคลาย ติดคูลดาวน์ ${a.brCd.toFixed(1)} วิ`);
  a.mp = 200; ACT.update(a, 0.05, I({ rune: true })); ok(!a.rbCloak, "ระหว่างคูลดาวน์กดไม่ได้"); a.brCd = 0; ACT.update(a, 0.05, I({ rune: true })); ok(a.rbCloak, "พ้นคูลดาวน์กดได้"); ACT.update(a, 0.05, I({ rune: true })); ACT.update(a, 0.05, I()); ok(!a.rbCloak && a.brCd > 9, "กดซ้ำเพื่อคลายม่านเอง");
  ACT.leave(a); p.controlled = false; }
console.log(bad ? `ไม่ผ่าน ${bad} ข้อ` : "หินรูนบอส: ผ่านทั้งหมด"); process.exit(bad ? 1 : 0);
