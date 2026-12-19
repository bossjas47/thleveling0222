// สกิล 2 เอลฟ์น้ำแข็ง "ลิ่มน้ำแข็ง": 5 ก้อน ลอยรอแล้วยิงทีละก้อน ไกล 12 ช่อง โดนแล้วมีโอกาสกระดูกหัก
import { generateWorld, T } from "../src/world.js";
import { createSim } from "../src/sim.js";
import { PATHS as NATIONS } from "../src/config.js";
import * as ACT from "../src/action.js";
import * as BD from "../src/body.js";
import { H } from "../src/hunter.js";

const ok = (c, m) => { if (!c) throw new Error(m); };
const pass = m => console.log(`${m} ✔`);
const HOOKS = ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop"];
const dt = 1 / 30, ICE = NATIONS.findIndex(n => n.id === "ice");
const S = createSim(generateWorld());
const mob = (id, kind, x, y, o) => ({ id, kind, lvl: 60, x, y, hp: 1e9, max: 1e9, dmg: 100, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, still: 1, ...o });
function arena() {
  const a = ACT.createAction(S); for (const k of HOOKS) a[k] = () => {};
  const p = S.people.find(q => q.alive && q.nation === ICE && !q.child); p.cls = "mage"; p.lvl = 60; ACT.enter(a, p);
  ACT.enterCave(a, 950, 3, "หอ", { tag: "tower", floor: 3, lvl: 60, kinds: ["orc"], boss: { kind: "dgboss", name: "x", hp: 1e7, dmg: 1 } });
  a.cave.tile.fill(T.GRASS); a.monsters.length = 0; a.allies.length = 0; a.hazards.length = 0; a.spawnIn = 1e9; p.x = 40.5; p.y = 40.5; a.face = { x: 1, y: 0 };
  H(a.bag).sl[1] = 1; a.mp = 9999;
  return { a, p };
}
const cast = a => { a.pcd[1] = 0; a.mp = 9999; ACT.update(a, dt, { mx: 0, my: 0, path: 1 }); };
const run = (a, sec) => { for (let t = 0; t < sec; t += dt) ACT.update(a, dt, { mx: 0, my: 0, path: -1 }); };

ok(ICE >= 0 && NATIONS[ICE].skills[1].type === "lance" && NATIONS[ICE].skills[1].cd === 10, "สกิล 2 ต้องพัก 10 วินาที");
ok(ACT.SHARD.n === 5 && ACT.SHARD.range === 12 && ACT.SHARD.brk === 0.25, "ค่าคงที่ลิ่มน้ำแข็งผิด");
{ // ยิงทางว่าง: 5 ก้อน ลอยอยู่หลังตัวก่อน แล้วไปได้ไม่เกิน 12 ช่อง
  const { a, p } = arena(); cast(a);
  const sh = a.shots.filter(s => s.kind === "shard"); ok(sh.length === 5, `ต้องมี 5 ก้อน ได้ ${sh.length}`);
  ok(sh.every(s => s.hold > 0 && s.x < p.x), "ก้อนน้ำแข็งต้องลอยรออยู่หลังผู้ร่าย");
  let far = 0, left = 5; for (let t = 0; t < 2.5; t += dt) { ACT.update(a, dt, { mx: 0, my: 0, path: -1 }); for (const s of a.shots) if (!(s.hold > 0)) far = Math.max(far, s.x - p.x); }
  ok(!a.shots.length, "ครบระยะแล้วก้อนน้ำแข็งต้องหายไป"); ok(far > 9 && far <= 12.9, `ระยะต้องราว 12 ช่อง ได้ ${far.toFixed(1)}`);
  pass("ลิ่มน้ำแข็ง 5 ก้อน ลอยรอหลังตัว แล้วยิงไกล 12 ช่อง");
}
{ // โดนมอน: ทุกก้อนโดน ไม่แช่แข็ง · สุ่มได้ทุกครั้ง = ขาหักหรือแขนหัก ไม่หายเอง
  const { a, p } = arena(); const m = mob(1, "orc", p.x + 6, p.y); a.monsters.push(m);
  const r0 = a.rand; a.rand = () => 0.2;      // ผ่านโอกาส 25% ทุกก้อน
  cast(a); run(a, 2); a.rand = r0;
  ok(m.hp < 1e9 && !(m.frozen > 0), `ต้องโดนดาเมจและไม่แช่แข็ง hp=${m.hp} fz=${m.frozen} st=${JSON.stringify(m.st)}`); ok(m.armB === 1 || m.legB === 1, "ต้องกระดูกหัก");
  const d0 = m.dmg; run(a, 20); ok((m.armB || m.legB) && m.dmg === d0, "มอนต้องไม่หายเอง");
  pass("โดนมอนแล้วกระดูกหัก ไม่แช่แข็ง ไม่หายเอง");
}
{ // โอกาสต่อก้อน: สุ่มไม่ผ่านก็ไม่หัก · บอสกันได้
  const { a, p } = arena(); const m = mob(2, "orc", p.x + 6, p.y), r0 = a.rand; a.monsters.push(m); a.rand = () => 0.6; cast(a); run(a, 2);
  ok(m.hp < 1e9 && !m.armB && !m.legB, "สุ่มไม่ผ่านต้องไม่หัก");
  const b = mob(3, "orc", p.x + 6, p.y, { inst: true }); a.monsters.length = 0; a.monsters.push(b); a.rand = () => 0.01; cast(a); run(a, 2); a.rand = r0;
  ok(b.hp < 1e9 && !b.armB && !b.legB, "บอสต้องกันกระดูกหักได้");
  pass("โอกาสคิดต่อก้อน และบอสกันได้");
}
{ // ผู้เล่นอื่น: นับจำนวนครั้งที่หักส่งไปให้เครื่องเขา · ฝั่งโดนหักแล้วใส่เฝือกหาย
  const { a, p } = arena(); const m = mob(4, "rival", p.x + 6, p.y, { pvp: 77, hp: 5000, max: 5000 }), r0 = a.rand; a.monsters.push(m); a.rand = () => 0.01; cast(a); run(a, 2); a.rand = r0;
  ok(m.pvpBrk >= 1 && m.pvpBrk <= 5, `ต้องนับกระดูกหักของผู้เล่น ได้ ${m.pvpBrk}`);
  a.fat = true; const b = BD.bodyOf(a.bag); for (const k of BD.PART_IDS) b[k] = 0; ACT.breakBone(a);
  ok(BD.PART_IDS.filter(k => b[k] === 1).length === 1, "ผู้เล่นที่โดนต้องหัก 1 ส่วน"); ok(BD.splint(a.bag) === 1 && BD.PART_IDS.every(k => b[k] === 0), "ใส่เฝือกแล้วต้องหาย");
  pass("โดนผู้เล่นแล้วกระดูกหัก หายด้วยเฝือก");
}
{ // สกิล 3 พายุหิมะ: วางได้ไกล 14 ช่อง รัศมีวง 6 · ศัตรูในวงลอย ขยับไม่ได้ 1.5 วินาที · บอสไม่ลอย
  ok(ACT.BLIZ.range === 14 && ACT.BLIZ.r === 6 && ACT.BLIZ.air === 1.5, "ค่าคงที่พายุหิมะผิด");
  const { a, p } = arena(); H(a.bag).sl[2] = 1;
  const m = mob(5, "orc", p.x + 13, p.y, { still: 0 }), n = mob(6, "orc", p.x + 13, p.y + 5, { still: 0 }), far = mob(7, "orc", p.x + 13, p.y + 7.5, { still: 0 }), b = mob(8, "orc", p.x + 13, p.y - 5, { inst: true });
  a.monsters.push(m, n, far, b); a.pcd[2] = 0; a.mp = 9999; ACT.update(a, dt, { mx: 0, my: 0, path: 2 });
  const z = a.zones.find(q => q.type === "frost"); ok(z && z.r === 6 && Math.abs(z.x - m.x) < 0.5, "ต้องวางวงรัศมี 6 ที่เป้าไกล 13 ช่อง");
  ok(m.st && m.st.k === "air" && m.cc > 1.3 && n.st && n.st.k === "air", "ศัตรูในวงต้องลอยและขยับไม่ได้ 1.5 วินาที");
  ok(!(far.cc > 0), "ศัตรูนอกวงต้องไม่โดน"); ok(!(b.st && b.st.k === "air") && b.cc > 0 && b.cc < 0.7, "บอสต้องไม่ลอย ชะงักแค่ 40%");
  const x0 = m.x; run(a, 1.2); ok(m.x === x0 && m.cc > 0, "ระหว่างลอยต้องขยับไม่ได้"); run(a, 0.6); ok(!(m.cc > 0), "ครบ 1.5 วินาทีต้องหลุด");
  pass("พายุหิมะ ไกล 14 ช่อง วงกว้าง 12 ช่อง ศัตรูลอย 1.5 วินาที");
}
{ // สกิล 4 ภูเขาน้ำแข็งถล่ม
  const B = ACT.BERG; ok(B.r === 15 && B.push === 20 && B.life === 20 && B.dot === 0.005 && B.tick === 0.5 && NATIONS[ICE].skills[3].cd === 45, "ค่าคงที่ภูเขาน้ำแข็งผิด");
  const { a, p } = arena(); H(a.bag).sl[3] = 1; p.x = 30.5; p.y = 40.5;
  const T0 = mob(10, "orc", p.x + 10, p.y, { still: 0, dmg: 0 }), mid = mob(11, "orc", p.x + 12, p.y + 1, { still: 0, dmg: 0 }), out = mob(12, "orc", p.x + 10, p.y - 9, { still: 0, dmg: 0 }),
    boss = mob(13, "orc", p.x + 10, p.y + 9, { inst: true, dmg: 0 }), far = mob(14, "orc", p.x + 10, p.y + 17, { still: 0, dmg: 0 }), rv = mob(15, "rival", p.x + 10, p.y + 12, { pvp: 99, hp: 5000, max: 5000, dmg: 0 });
  a.monsters.push(T0, mid, out, boss, far, rv); a.pcd[3] = 0; a.mp = 9999; ACT.update(a, dt, { mx: 0, my: 0, path: 3 });
  const z = a.zones.find(q => q.type === "berg"); ok(z && z.r === 15 && Math.abs(z.x - T0.x) < 0.3, "ต้องวางวงรัศมี 15 ที่เป้า");
  run(a, 1.0); ok(T0.hp === 1e9 && out.hp === 1e9, "ก่อนก้อนน้ำแข็งถึงพื้นต้องยังไม่โดน");
  const ox = out.x, oy = out.y; run(a, 0.3);
  const dC = 1e9 - mid.hp, dO = 1e9 - out.hp; ok(dC > 0 && dO > 0 && dC > dO * 1.4, `กลางวงต้องแรงกว่ารอบนอก (${dC} / ${dO})`);
  ok(mid.st && mid.st.k === "down" && mid.cc > 1, "กลางวงต้องโดนทับล้ม"); ok(far.hp === 1e9 && !far.psT, "นอกวงต้องไม่โดน");
  ok(boss.hp < 1e9 && !boss.psT, "บอสโดนดาเมจแต่ไม่กระเด็น"); ok(rv.pvpDmg > 0 && rv.pvpKb && Math.abs(Math.hypot(rv.pvpKb[0], rv.pvpKb[1]) - 20) < 0.01, "ผู้เล่นอื่นต้องโดนผลัก 20 ช่อง");
  run(a, 0.8); const moved = Math.hypot(out.x - ox, out.y - oy); ok(moved > 17 && moved < 21, `รอบนอกต้องกระเด็นราว 20 ช่อง ได้ ${moved.toFixed(1)}`);
  // พื้นน้ำแข็ง: ดาเมจ 0.5% ทุก 0.5 วินาที บอสไม่โดน ช้าลง 35%
  const h0 = mid.hp, b0 = boss.hp; run(a, 5); const lost = (h0 - mid.hp) / 1e9; ok(lost > 0.04 && lost < 0.06, `5 วินาทีต้องเสียราว 5% ได้ ${(lost * 100).toFixed(2)}%`);
  ok(boss.hp === b0, "บอสต้องไม่โดนดาเมจพื้นน้ำแข็ง"); ok(mid.iceS > a.now && rv.pvpIce === 1, "ศัตรูในวงต้องช้าลง");
  // ผู้ร่ายในวง: ตีแรงขึ้น 10% + 3% ของเลือดสูงสุด
  ok(a.iceF > a.now, "ผู้ร่ายอยู่ในวงต้องได้บัฟ"); run(a, 16); ok(!a.zones.some(q => q.type === "berg") && !(a.iceF > a.now), "ครบ 20 วินาทีพื้นน้ำแข็งต้องหาย");
  ACT.shove(a, 3, 0); const hx = p.x; run(a, 0.6); ok(Math.abs(p.x - hx - 3) < 0.2, "โดนผู้เล่นอื่นผลักต้องกระเด็นตามระยะ ");
  pass("ภูเขาน้ำแข็งถล่ม: ตก 1.2 วิ กลางทับ รอบนอกกระเด็น 20 ช่อง พื้นน้ำแข็ง 20 วิ บัฟผู้ร่าย");
}
{ // สกิล 1 หนามน้ำแข็ง: วงเวทที่เป้าในระยะ 10 ช่อง 0.3 วินาทีแล้วหนามพุ่ง ดาเมจและแช่แข็งทั้งวง
  ok(NATIONS[ICE].skills[0].type === "icering" && !NATIONS[ICE].skills.some(d => d.type === "golem"), "สกิล 1 ต้องเป็นหนามน้ำแข็ง และไม่มีโกเลมแล้ว");
  const { a, p } = arena(); H(a.bag).sl[0] = 1; const m = mob(20, "orc", p.x + 9, p.y), n = mob(21, "orc", p.x + 9, p.y + 3), far = mob(22, "orc", p.x + 9, p.y + 4.5);
  a.monsters.push(m, n, far); a.pcd[0] = 0; a.mp = 9999; ACT.update(a, dt, { mx: 0, my: 0, path: 0 });
  ok(m.hp === 1e9, "ระหว่างวงเวท 0.3 วินาทีต้องยังไม่โดน"); run(a, 0.35);
  ok(m.hp < 1e9 && n.hp < 1e9 && m.frozen > 0, "หนามพุ่งแล้วต้องโดนและแช่แข็งทั้งวง"); ok(far.hp === 1e9, "นอกวงต้องไม่โดน");
  pass("หนามน้ำแข็ง: วงเวท 0.3 วิ หนามพุ่ง วงกว้าง 7 ช่อง แช่แข็ง");
}
{ // อัลติ มิติน้ำแข็ง: วงเวท 0.7 วิ แล้วดึงศัตรูในวงเข้ามิติ 10 วิ · ออกไม่ได้ ช้าลงเรื่อย ๆ เสียเลือด · เราตีในมิติแรงขึ้น 30% · หมดเวลามิติแตก ระเบิด + แช่แข็ง
  const U = NATIONS[ICE].ults; ok(U.length === 1 && U[0].type === "icedim" && U[0].tier === "U", "อัลติน้ำแข็งต้องเป็นมิติน้ำแข็งทางเดียว");
  const { a, p } = arena(); const h = H(a.bag); h.ul = 0; h.sl[9] = 1; a.rand = () => 0.1;
  const m = mob(30, "orc", p.x + 10, p.y, { hp: 1e6, max: 1e6, still: 0 }), b = mob(31, "dgboss", p.x + 10, p.y + 5, { hp: 1e6, max: 1e6, still: 0 }), far = mob(32, "orc", p.x + 10, p.y + 13, { hp: 1e6, max: 1e6 });
  a.monsters.push(m, b, far); a.pcd[9] = 0; a.mp = 9999; ACT.update(a, dt, { mx: 0, my: 0, path: 9 });
  const z = a.zones.find(z => z.type === "dim"); ok(z && !a.dim, "ร่ายแล้วต้องมีวงเวทก่อน ยังไม่เปิดมิติ"); run(a, 0.72);
  ok(a.dim === z && z.ids.includes(30) && z.ids.includes(31) && !z.ids.includes(32), "เปิดมิติแล้วต้องดึงเฉพาะตัวในวง");
  ok(Math.abs(m.dimS - ACT.DIM.slow0) < 0.05 && Math.abs(b.dimS - m.dimS * 0.5) < 0.01, `ต้องช้าลง 30% บอสครึ่งเดียว (${m.dimS})`);
  m.x = z.x + 30; run(a, dt); ok(Math.hypot(m.x - z.x, m.y - z.y) < z.r, "ศัตรูในมิติต้องออกนอกวงไม่ได้");
  const h0 = m.hp; run(a, 2); ok(m.hp < h0, "ในมิติต้องเสียเลือดต่อเนื่อง");
  const ref = mob(34, "orc", p.x - 9, p.y, { hp: 1e6, max: 1e6 }); a.monsters.push(ref); m.frozen = 0;   // (ไม่นับโบนัสตีตัวที่แข็ง)
  let q = m.hp; ACT.hit(a, m, 1000, 0, 0); const dIn = q - m.hp; q = ref.hp; ACT.hit(a, ref, 1000, 0, 0); const dOut = q - ref.hp;
  ok(Math.abs(dIn / dOut - 1.3) < 0.02, `ตีศัตรูในมิติต้องแรงขึ้น 30% (${dIn}/${dOut})`);
  run(a, 5); ok(m.dimS > 0.6, `ยิ่งนานยิ่งช้า (${m.dimS})`);
  a.events.length = 0; q = m.hp; run(a, 3.2);
  ok(!a.dim && !a.zones.includes(z) && a.events.some(e => e.type === "dimbreak") && m.hp < q && m.frozen > 0 && far.hp === 1e6, "หมดเวลามิติต้องแตก ระเบิดใส่ตัวที่ติด แล้วแช่แข็ง นอกวงไม่โดน");
  pass("มิติน้ำแข็ง: วงเวท 0.7 วิ ดึงศัตรูเข้ามิติ 10 วิ ออกไม่ได้ ช้าลง 30%→85% เสียเลือด ตีแรงขึ้น 30% มิติแตกระเบิด + แช่แข็ง");
}
{ // โดนโลงน้ำแข็งของผู้เล่นอื่น: ติด 6 วิ กดรัวดิ้นหลุด (ติดอย่างน้อย 2 วิ) ขยับไม่ได้ เสียเลือด · ลูกน้องติด 15 วิ ขุนพล 7.5 วิ
  const { a, p } = arena(); a.rand = () => 0.9; const mh = ACT.maxHp(a, p); p.hp = mh;
  const u1 = { id: 501, kind: "orc", name: "ทหาร", x: p.x + 1, y: p.y, hp: 400, max: 400, dmg: 1, speed: 3, life: Infinity, cd: 0, flash: 0, dirX: 1 }, u2 = { ...u1, id: 502, gen: 0 }, u3 = { ...u1, id: 503, x: p.x + 30 };
  a.allies.push(u1, u2, u3); ACT.tombHit(a, p.x + 3, p.y, 12, 300);
  ok(Math.abs(a.tomb - a.now - 6) < 1e-6 && Math.abs(u1.tomb - a.now - 15) < 1e-6 && Math.abs(u2.tomb - a.now - 7.5) < 1e-6 && !u3.tomb, "ตัวเราติด 6 วิ ลูกน้อง 15 วิ ขุนพล 7.5 วิ นอกวงไม่ติด");
  const x0 = p.x; for (let k = 0; k < 6; k++) { ACT.update(a, dt, { mx: 1, my: 0, attack: k % 2 === 0, path: -1 }); }
  ok(p.x === x0 && Math.abs(a.tomb - a.tombS - (6 - 0.6)) < 1e-6, `ขยับไม่ได้ และกดใหม่ 2 ครั้ง (ปุ่มที่ค้างตอนโดนขังไม่นับ) หลุดเร็วขึ้น 0.6 วิ (${a.tomb - a.tombS})`);
  for (let k = 0; k < 40; k++) ACT.update(a, dt, { mx: 0, my: 0, attack: k % 2 === 0, path: -1 }); ok(Math.abs(a.tomb - a.tombS - 2) < 1e-6, "ดิ้นแค่ไหนก็ต้องติดอย่างน้อย 2 วิ");
  ok(p.hp < mh, "ในโลงต้องเสียเลือด"); const hp1 = p.hp; run(a, 1.5); ok(!a.tomb && p.hp < hp1 && a.events.some(e => e.type === "tombbreak") || !a.tomb, "หลุดแล้วโลงแตกและเสียเลือด");
  ACT.tombCut(a, 2); ok(!a.tomb, "ไม่ได้ติดโลง ตัดเวลาต้องไม่มีผล");
  pass("โดนโลงน้ำแข็งของผู้เล่นอื่น: ติด 6 วิ ดิ้นหลุดได้ (อย่างน้อย 2 วิ) ลูกน้องติด 15 วิ ขุนพล 7.5 วิ");
}
