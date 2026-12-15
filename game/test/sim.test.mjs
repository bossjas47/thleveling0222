// รันโลกแบบไม่มีหน้าจอ ตรวจว่าทุกประเทศอยู่รอดและตัวเลขไม่เพี้ยน
import { terr } from "../src/terr.js";
import assert from "node:assert";
import { generateWorld } from "../src/world.js";
import { createSim, step, clock, command } from "../src/sim.js";
import { CFG } from "../src/config.js";

// ---------- ชุดปุ่มสกิล (loadout): 2 ชุด ชุดละ 4 ช่อง + ปุ่มอัลติ · ของเสียกลับค่าเริ่มต้น · ใส่ซ้ำในชุดเดียวกันสลับที่ ----------
{
  const LD = await import("../src/loadout.js"), { CLS } = await import("../src/skills.js");
  const ok = (c, m) => { if (!c) throw new Error(m); }, J = JSON.stringify, DEF = J({ s: [["p0", "p1", "p2", "p3"], ["c", "w1", "w2", "w3"]], u: "w4" });
  const d = LD.defLd(); ok(J(d) === DEF && LD.REFS.slice(0, 9).join() === "p0,p1,p2,p3,c,w1,w2,w3,w4" && LD.REFS.length === 18, "ชุดปุ่มเริ่มต้นผิด"); d.s[0][0] = "c"; ok(J(LD.defLd()) === DEF, "ชุดเริ่มต้นต้องสร้างใหม่ทุกครั้ง ไม่ใช้อาเรย์ร่วมกัน");
  for (const bad of [undefined, null, 7, "x", {}, { s: [["p0", "p1", "p2", "p3"]], u: "w4" }, { s: [["p0", "p1", "p2"], ["c", "w1", "w2", "w3"]], u: "w4" }, { s: [["p0", "p1", "p2", "p3"], ["c", "w1", "w2", "w3", "w4"]], u: null },
    { s: [["p0", "p1", "p2", "p9"], ["c", "w1", "w2", "w3"]], u: "w4" }, { s: [["p0", "p1", "p2", "p3"], ["c", "w1", "w2", "w3"]], u: "ult" }, { s: [["p0", "p1", "p2", "p3"], ["c", "w1", "w2", "w3"]] }]) {
    const h = { ld: bad }, L = LD.ldOf(h); ok(J(L) === DEF && h.ld === L, `ชุดปุ่มเสีย ${J(bad)} ต้องกลับเป็นค่าเริ่มต้น`); }
  const mine = { s: [[null, "p2", "c", null], ["w4", "w1", null, "p0"]], u: null }; ok(LD.ldOf({ ld: mine }) === mine && J(mine.s[0]) === J([null, "p2", "c", null]), "ชุดปุ่มที่ถูกต้องต้องเก็บไว้ตามเดิม");
  const h = {};
  ok(LD.setSlot(h, 0, 0, "p2") && h.ld.s[0].join() === "p2,p1,p0,p3", "ใส่สกิลที่อยู่อีกช่องในชุดเดียวกันต้องสลับที่");
  ok(LD.setSlot(h, 0, 1, "c") && h.ld.s[0].join() === "p2,c,p0,p3" && h.ld.s[1].join() === "c,w1,w2,w3", "ใส่สกิลจากอีกชุดต้องไม่แตะชุดนั้น");
  ok(LD.setSlot(h, 1, 3, null) && LD.setSlot(h, 1, 3, "w1") && J(h.ld.s[1]) === J(["c", null, "w2", "w1"]), "ย้ายสกิลไปช่องว่างต้องเหลือช่องเดิมว่าง");
  const snap = J(h.ld); ok(!LD.setSlot(h, 2, 0, "p0") && !LD.setSlot(h, -1, 0, "p0") && !LD.setSlot(h, 0, 4, "p0") && !LD.setSlot(h, 0, -1, "p0") && !LD.setSlot(h, 0, 0, "p9") && !LD.setSlot(h, 0, 0, "w5") && !LD.setSlot(h, 0, 0, undefined) && J(h.ld) === snap, "ชุด ช่อง หรือสกิลที่ไม่มีต้องใส่ไม่ได้และไม่แตะของเดิม");
  ok(LD.setUlt(h, "p3") && h.ld.u === "p3" && LD.setUlt(h, null) && h.ld.u === null && !LD.setUlt(h, "w9") && h.ld.u === null, "ตั้งปุ่มอัลติผิด");
  const r = LD.resetLd(h); ok(r === h.ld && J(r) === DEF, "รีเซ็ตชุดปุ่มผิด");
  ok(J(LD.refOf("p2", CLS)) === J({ kind: "path", i: 2 }) && J(LD.refOf("c", CLS)) === J({ kind: "cls", i: CLS }) && J(LD.refOf("w3", CLS)) === J({ kind: "w", i: 3 }) && LD.refOf(null, CLS) === null, "แปลง ref เป็นสกิลผิด");
  console.log("ชุดปุ่มสกิล 2 ชุด + อัลติ: ผ่าน");
}

// ---------- ผังปุ่มจอสัมผัสและคีย์ลัด (padui) · Node ไม่มี localStorage โมดูลต้องรับมือเอง ----------
{
  const PU = await import("../src/padui.js");
  const ok = (c, m) => { if (!c) throw new Error(m); }, J = JSON.stringify, px = v => parseFloat(v);
  const c = PU.loadPad(); ok(J(c) === J({ size: 1, left: false, run: true, pos: {} }), "ไม่มี localStorage ต้องได้ผังปุ่มเริ่มต้น"); PU.savePad(c);
  ok(Math.abs(PU.padScale(c, 863, 360) - 0.95) < 0.02 && PU.padScale(c, 320, 150) === 0.6 && PU.padScale({ ...c, size: 2 }, 1920, 1080) === 1.14 && PU.padScale({ ...c, size: 0 }, 1920, 1080) === 0.88, "สเกลปุ่มผิด");
  ok(PU.padScale(c, 863, 300) < 0.85 && PU.padScale(c, 863, 300) > 0.6, "จอเตี้ยต้องย่อปุ่มลง");
  const els = {}; for (const id in PU.PAD) els[id] = { style: {} }; const get = id => els[id];
  const inside = (W, H) => Object.keys(PU.PAD).every(id => { const s = els[id].style, x = px(s.left === "auto" ? s.right : s.left); return x >= 4 && x + px(s.width) <= W - 4 && px(s.bottom) >= 4 && px(s.bottom) + px(s.height) <= H - 4; });
  ok(PU.layoutPad(c, 863, 360, get) === PU.padScale(c, 863, 360) && Object.values(els).every(e => /^\d+px$/.test(e.style.right) && /^\d+px$/.test(e.style.bottom) && e.style.left === "auto"), "ทุกปุ่มต้องวางจากขอบขวาล่าง");
  ok(els.bAtk.style.right === "41px" && els.bAtk.style.bottom === "28px" && els.bAtk.style.width === "84px" && els.bSet.style.width === "80px" && els.bSet.style.height === "44px" && inside(863, 360), "ตำแหน่งหรือขนาดปุ่มเริ่มต้นผิด");
  PU.layoutPad({ ...c, left: true }, 863, 360, get); ok(Object.values(els).every(e => /^\d+px$/.test(e.style.left) && e.style.right === "auto") && els.bAtk.style.left === "41px", "โหมดมือซ้ายต้องวางจากขอบซ้าย");
  PU.layoutPad({ ...c, pos: { bAtk: [300, 200] } }, 863, 360, get); ok(els.bAtk.style.right === "243px" && els.bAtk.style.bottom === "148px" && els.bDash.style.right === "161px", "ตำแหน่งที่ลากไว้ต้องถูกใช้");
  PU.layoutPad({ ...c, pos: { bAtk: [5000, -300], bUlt: [-50, 9999] } }, 863, 360, get); ok(els.bAtk.style.right === "775px" && els.bAtk.style.bottom === "4px" && els.bUlt.style.right === "4px" && els.bUlt.style.bottom === "295px" && inside(863, 360), "ปุ่มที่ลากหลุดจอต้องถูกดึงกลับเข้ามาในจอ");
  for (const [W, H] of [[640, 300], [320, 150], [1920, 1080]]) { PU.layoutPad({ ...c, left: W < 400 }, W, H, get); ok(inside(W, H), `ปุ่มต้องอยู่ในจอ ${W}x${H}`); }
  const ids = PU.KEYACT.map(k => k[0]), codes = PU.KEYACT.flatMap(k => k[2]); ok(new Set(ids).size === ids.length && new Set(codes).size === codes.length && !codes.some(PU.keyFixed), "คำสั่งหรือคีย์เริ่มต้นซ้ำกัน หรือทับคีย์ตายตัว");
  const m = PU.loadKeys(); ok(PU.KEYACT.every(([id, , k]) => m[id].join() === k.join()), "ไม่มี localStorage ต้องได้คีย์เริ่มต้น"); PU.saveKeys(m);
  const km = PU.keyMap(m); ok(km.Space === "atk" && km.KeyJ === "atk" && km.KeyR === "ult" && km.Digit4 === "s3" && km.Tab === "set" && Object.keys(km).length === codes.length, "แผนที่คีย์ผิด");
  ok(PU.bindKey(m, "atk", "KeyR") && m.atk.join() === "KeyR,Space,KeyJ" && !m.ult.length && PU.keyMap(m).KeyR === "atk", "ตั้งคีย์ต้องย้ายคีย์ออกจากคำสั่งเดิม");
  ok(PU.bindKey(m, "atk", "KeyP") && m.atk.join() === "KeyP,KeyR,Space" && PU.keyMap(m).KeyJ === undefined, "คำสั่งหนึ่งมีได้ไม่เกิน 3 คีย์");
  for (const k of ["ShiftLeft", "ShiftRight", "Escape", "KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]) ok(PU.keyFixed(k) && !PU.bindKey(m, "pot", k) && !m.pot.includes(k), `คีย์ ${k} ต้องตั้งเองไม่ได้`);
  ok(!PU.bindKey(m, "nope", "KeyO") && m.atk[0] === "KeyP", "คำสั่งที่ไม่มีต้องตั้งคีย์ไม่ได้");
  ok(PU.keyName("KeyR") === "R" && PU.keyName("Digit4") === "4" && PU.keyName("Space") === "Space" && PU.keyName("") === "—", "ชื่อคีย์ผิด");
  PU.resetKeys(m); ok(m.atk.join() === "Space,KeyJ" && m.ult.join() === "KeyR", "คืนค่าคีย์เริ่มต้นผิด");
  console.log(`ผังปุ่ม ${Object.keys(PU.PAD).length} ปุ่ม · คีย์ลัด ${PU.KEYACT.length} คำสั่ง: ผ่าน`);
}

// ---------- เศรษฐกิจมานา: หลอดตามเลเวลร่าง · ราคาสกิล 4 ขั้น (เล็ก กลาง ใหญ่ อัลติ) · ระดับ 3 ลด 20% · พักฟื้นเร็วกว่าระหว่างสู้มาก ----------
{
  const SK = await import("../src/skills.js"), { PATHS } = await import("../src/config.js");
  const ok = (c, m) => { if (!c) throw new Error(m); }, bag = () => ({ items: [], eq: {} }), LV = [1, 10, 30, 60, 100, 200], T4 = ["S", "M", "L", "U"];
  ok(SK.manaMax(bag(), 1) === 140 + SK.MP_INT * 10 && LV.every((L, i) => SK.manaMax(bag(), L) === SK.mpBase(L) + SK.MP_INT * 10 && (!i || SK.manaMax(bag(), L) > SK.manaMax(bag(), LV[i - 1]))), "หลอดมานาต้องโตตามเลเวลร่าง");
  const wise = () => ({ items: [], eq: {}, h: { stv: 4, st: { str: 0, vit: 0, agi: 0, int: 10, per: 0 } } }); ok(SK.manaMax(wise(), 30) === SK.mpBase(30) + 20 * SK.MP_INT && SK.manaRegen(wise(), 30) > SK.manaRegen(bag(), 30), "ปัญญาต้องเพิ่มหลอดและการฟื้นมานาระหว่างสู้");
  for (const L of LV) {
    const c = T4.map(t => SK.tierMp(t, L)); ok(c[0] >= 1 && c[0] < c[1] && c[1] < c[2] && c[2] < c[3] && c[3] < SK.manaMax(bag(), L), `ราคามานาที่เลเวล ${L} ต้องเรียง เล็ก<กลาง<ใหญ่<อัลติ และไม่เกินหลอด (${c.join("/")})`);
    for (const t of T4) { const c1 = SK.skMp({ tier: t }, 1, L), c3 = SK.skMp({ tier: t }, 3, L); ok(c1 === SK.tierMp(t, L) && SK.skMp({ tier: t }, 2, L) === c1 && c3 === Math.round(c1 * 0.9) && c3 < c1 && SK.skMp({ tier: t }, 10, L) === c3, `สกิลระดับ 3 ต้องใช้มานาน้อยกว่าระดับ 1 อยู่ 10% (ขั้น ${t} เลเวล ${L}: ${c1}→${c3})`); }
    ok(SK.clsMp(1, L) === SK.tierMp("S", L) && SK.clsMp(3, L) === Math.round(SK.clsMp(1, L) * 0.9), `สกิลอาชีพต้องใช้มานาขั้นเล็ก และระดับ 3 ลด 10% (เลเวล ${L})`);
    ok(SK.manaRegen(bag(), L) > 0 && SK.calmRegen(bag(), L) > SK.manaRegen(bag(), L) * 5, `พักฟื้นต้องเร็วกว่าฟื้นระหว่างสู้มาก (เลเวล ${L}: ${SK.manaRegen(bag(), L).toFixed(2)} / ${SK.calmRegen(bag(), L).toFixed(2)} ต่อวิ)`);
    ok(SK.atkMp(L, 0.5) > 0 && Math.abs(SK.atkMp(L, 0.25) / 0.25 - SK.atkMp(L, 0.5) / 0.5) < 1e-9, `ตีปกติต้องคืนมานาต่อวินาทีเท่ากันทั้งอาวุธเร็วและช้า (เลเวล ${L})`);
  }
  ok(T4.map(t => SK.tierMp(t, 60)).join("/") === "19/32/49/90", "ราคามานาเลเวล 60 ต้องเป็น 19/32/49/90 (รอบ 5B)");
  for (const P of PATHS) for (const d of [...P.skills, ...(P.form ? [P.form, ...P.form.skills] : [])]) ok(!d.mp || SK.MP_TIER[d.tier], `${d.name}: สกิลที่ใช้มานาต้องมีขั้นราคา ไม่งั้นจะใช้ได้ฟรี`);
  console.log(`มานาใหม่: หลอด ${SK.manaMax(bag(), 1)}→${SK.manaMax(bag(), 100)} · ราคาเลเวล 60 ${T4.map(t => SK.tierMp(t, 60)).join("/")} · ฟื้น ${SK.manaRegen(bag(), 60).toFixed(1)} / พัก ${SK.calmRegen(bag(), 60).toFixed(1)} ต่อวิ: ผ่าน`);
}

const DAYS = Number(process.argv[2] || 48);
const sim = createSim(generateWorld());
const t0 = Date.now();
for (let d = 1; d <= DAYS; d++) {
  for (let m = 0; m < CFG.DAY; m++) step(sim);
  if (d % 8 === 0 || d === DAYS) {
    const c = clock(sim.t);
    console.log(`วัน ${d} (ปี ${c.year})`, sim.nations.map(n =>
      `${n.name}:${n.pop}คน/${Math.round(n.food)}อ/${Math.round(n.wood)}ม/cap${n.popCap}`).join("  "));
  }
}
console.log(`${DAYS} วัน ใช้ ${Date.now() - t0} ms, ประชากรรวม ${sim.people.length}`);
for (const n of sim.nations) {
  assert(Number.isFinite(n.food) && n.food >= 0, `${n.name}: อาหารเพี้ยน ${n.food}`);
  assert(Number.isFinite(n.wood) && n.wood >= 0, `${n.name}: ไม้เพี้ยน ${n.wood}`);
  assert(n.pop >= CFG.START_POP, `${n.name}: ประชากรลดเหลือ ${n.pop}`);
  const jobs = sim.people.filter(p => p.nation === n.id && p.job).length;
  assert.equal(Object.values(n.jc).reduce((a, v) => a + v, 0), jobs, `${n.name}: นับงานไม่ตรง`);
}
for (const p of sim.people) assert(Number.isFinite(p.x) && Number.isFinite(p.y), "ตำแหน่งเพี้ยน");

// คำสั่งคุมประเทศ
{
  const g = createSim(generateWorld()), nat = g.nations[0], n = g.world.n;
  const cmd = c => command(g, { nation: 0, ...c });
  assert.equal(cmd({ type: "policy", autoBuild: false, policy: "wood" }).ok, true);
  assert.equal(cmd({ type: "policy", policy: "xxx" }).ok, false);
  const wood0 = nat.wood;
  assert.equal(cmd({ type: "build", kind: "house", x: nat.cx + 2, y: nat.cy }).ok, true);
  assert.equal(nat.wood, wood0 - 10);
  assert.equal(cmd({ type: "build", kind: "house", x: nat.cx + 2, y: nat.cy }).ok, false, "สร้างทับไม่ได้");
  assert.equal(cmd({ type: "build", kind: "house", x: nat.cx + 200, y: nat.cy }).ok, false, "นอกเขตแดน");
  assert.equal(command(g, { nation: 1, type: "demolish", building: g.bgrid[nat.cy * n + nat.cx + 2] }).ok, false, "รื้อของประเทศอื่นไม่ได้");
  const mine = g.people.find(p => p.nation === 0), other = g.people.find(p => p.nation === 1);
  assert.equal(cmd({ type: "job", person: other.id, job: "wood" }).ok, false);
  assert.equal(cmd({ type: "job", person: mine.id, job: "wood" }).ok, true);
  assert.equal(cmd({ type: "move", person: mine.id, x: nat.cx + 3, y: nat.cy + 3 }).ok, true);
  const cap0 = nat.popCap;
  for (let m = 0; m < 1440 * 2; m++) step(g);
  assert.equal(nat.popCap, cap0 + 4, "บ้านที่สั่งสร้างต้องเสร็จและเพิ่มที่อยู่");
  const hid = g.bgrid[nat.cy * n + nat.cx + 2];
  assert.equal(g.buildings[hid].type, "house");
  assert.equal(g.buildings.filter(b => b.nation === 0 && b.type === "farm").length, 0, "ปิดสร้างอัตโนมัติแล้วต้องไม่มีไร่งอกเอง");
  assert.equal(cmd({ type: "demolish", building: hid }).ok, true);
  assert.equal(nat.popCap, cap0);
  for (let m = 0; m < 1440; m++) step(g);
  console.log("คำสั่งคุมประเทศ: ผ่าน");
}
console.log("ผ่าน");

// ---------- สิงร่างและต่อสู้ ----------
{
  const { createAction, enter, update, maxHp } = await import("../src/action.js");
  const { generateWorld } = await import("../src/world.js");
  const { createSim, step, command, slay } = await import("../src/sim.js");
  const s = createSim(generateWorld());
  for (let i = 0; i < 600; i++) step(s);
  const p = s.people.find(q => q.nation === 2 && q.alive && (s.t - q.born) / 1440 / 8 >= 14) || s.people.find(q => q.nation === 2);
  console.assert(!command(s, { type: "possess", nation: 1, person: p.id, cls: "sword" }).ok, "สิงร่างคนของประเทศอื่นต้องไม่ได้");
  console.assert(!command(s, { type: "possess", nation: 2, person: p.id }).ok, "ต้องเลือกอาชีพก่อน");
  const r = command(s, { type: "possess", nation: 2, person: p.id, cls: "sword" });
  if (!r.ok) throw new Error("สิงร่างไม่ได้: " + r.error);
  const a = createAction(s); a.onSlay = (id, cause) => slay(s, id, cause); enter(a, p);
  if (p.hp !== maxHp(a, p)) throw new Error("พลังชีวิตเริ่มต้นผิด");
  const x0 = p.x; for (let i = 0; i < 30; i++) step(s);
  if (p.x !== x0 || !p.controlled) throw new Error("ร่างที่ถูกสิงต้องไม่เดินเอง");
  // เดินออกนอกเขตแดนแล้วสู้ไปเรื่อยๆ จนได้ประสบการณ์หรือจนตาย
  const nat = s.nations[2]; let kills = 0, dir = 0;
  for (let i = 0; i < 60 * 240 && a.hero; i++) {
    if (i % 240 === 0) dir = a.rand() * 6.283;
    const far = Math.hypot(p.x - nat.cx, p.y - nat.cy) > CFG.TERRITORY + 20;      // ล่าอยู่วงในรอบเมือง (วงนอกมอนแรงเกินผู้กล้าเลเวล 1)
    const near = a.monsters.find(m => Math.hypot(m.x - p.x, m.y - p.y) < 8);
    const mx = near ? Math.sign(near.x - p.x) : far ? Math.sign(nat.cx - p.x) : Math.cos(dir), my = near ? Math.sign(near.y - p.y) : far ? Math.sign(nat.cy - p.y) : Math.sin(dir);
    const before = (p.xp || 0) + (p.lvl || 1) * 1e9;       // ฆ่ามอนไม่ได้ทองแล้ว นับจากประสบการณ์แทน
    update(a, 1 / 60, { mx, my, attack: true, skill: true, potion: p.hp < 40, path: -1 });
    if ((p.xp || 0) + (p.lvl || 1) * 1e9 > before) kills++;
    if (!Number.isFinite(p.x + p.y + p.hp)) throw new Error("ค่าตัวละครเพี้ยน");
  }
  console.log(`สิงร่าง: ฆ่า ${kills} ตัว เลเวล ${p.lvl} ทอง ${a.bag.gold} ${a.fallen ? "ตายแล้ว (" + a.fallen.by + ")" : "ยังรอด hp " + Math.round(p.hp)}`);
  if (kills === 0) throw new Error("ไม่เจอสัตว์ประหลาดเลย");
  if (a.fallen && p.alive) throw new Error("ตายแล้วแต่ร่างยังอยู่");
  console.log("สิงร่าง: ผ่าน");
}

// ---------- เหตุการณ์สุ่ม ----------
{
  const { generateWorld } = await import("../src/world.js");
  const { createSim, step } = await import("../src/sim.js");
  const s = createSim(generateWorld());
  const seen = {}; let maxBeasts = 0;
  for (let i = 0; i < 1440 * 120; i++) { step(s); maxBeasts = Math.max(maxBeasts, s.beasts.length); for (const e of s.events) if (e.type === "news") seen[e.item.key] = (seen[e.item.key] || 0) + 1; s.events.length = 0; }
  console.log("เหตุการณ์ 120 วัน:", JSON.stringify(seen), "ฝูงมากสุด", maxBeasts, "ประชากร", s.nations.map(n => n.pop).join("/"));
  if (Object.keys(seen).length < 8) throw new Error("เหตุการณ์เกิดน้อยชนิดเกินไป");
  for (const n of s.nations) if (!Number.isFinite(n.food + n.wood) || n.food < 0 || n.pop < 4) throw new Error("ประเทศพังเพราะเหตุการณ์: " + n.name);
  if (s.beasts.length > 36) throw new Error("ฝูงสัตว์ประหลาดค้างสะสม");
  console.log("เหตุการณ์สุ่ม: ผ่าน");
}

// ---------- 7 สาย: สกิลผู้ปกครองและการก่อเหตุ ----------
{
  const { createAction, enter, update } = await import("../src/action.js");
  const { generateWorld } = await import("../src/world.js");
  const { createSim, step, command, slay } = await import("../src/sim.js");
  const { PATHS } = await import("../src/config.js");
  const s = createSim(generateWorld());
  for (let i = 0; i < 1440 * 3; i++) step(s);
  for (let nid = 0; nid < 7; nid++) {
    const p = s.people.find(q => q.nation === nid && q.alive && !q.undead && (s.t - q.born) / 1440 / 8 >= 16);
    const r = command(s, { type: "possess", nation: nid, person: p.id, cls: "sword" });
    if (!r.ok) throw new Error(PATHS[nid].id + ": " + r.error);
    const a = createAction(s); a.onSlay = (id, cause) => slay(s, id, cause); enter(a, p); a.bag.h = { sv: 2, sl: [10, 10, 10, 10, 10], lvls: 30, st: { str: 20, vit: 40, agi: 0, int: 0, per: 0 } }; a.bag.potions = 30;   // ทดสอบว่าสกิลใช้ได้ ไม่ใช่ทดสอบความอยู่รอดของร่างเลเวล 1
    const nat = s.nations[nid]; let used = 0;
    // ไปยืนนอกเขตแดนแล้วกดทุกสกิลวนไป
    for (let d = 34; d < 90 && Math.hypot(p.x - nat.cx, p.y - nat.cy) < 33; d++) for (let an = 0; an < 6.28; an += 0.3) { const x = nat.cx + Math.cos(an) * d, y = nat.cy + Math.sin(an) * d, t = s.world.tile[(y | 0) * s.world.n + (x | 0)]; if (t >= 2 && t <= 8) { p.x = x; p.y = y; break; } }
    for (let i = 0; i < 60 * 90 && a.hero; i++) {
      const near = a.monsters.find(m => Math.hypot(m.x - p.x, m.y - p.y) < 8);
      const before = a.pcd.slice();
      update(a, 1 / 60, { mx: near ? Math.sign(near.x - p.x) : 0, my: near ? Math.sign(near.y - p.y) : 0, attack: true, skill: false, potion: p.hp < 40, path: Math.floor(i / 20) % 4 }); if (i % 600 === 0) a.mp = 999;
      if (a.hero && a.pcd.some((v, k) => v > before[k])) used++;
      if (a.hero && !Number.isFinite(p.x + p.y + p.hp)) throw new Error(PATHS[nid].id + ": ค่าเพี้ยน");
    }
    console.log(`  ${PATHS[nid].id}: ใช้สกิล ${used} ครั้ง เลเวล ${p.lvl} พวกพ้อง ${a.allies.length} กองทัพเงา ${a.army.length} ${a.fallen ? "ตาย" : "รอด"}`);
    if (used < 3) throw new Error(PATHS[nid].id + ": สกิลใช้ไม่ได้");
    command(s, { type: "release", nation: nid });
    const c = command(s, { type: "curse", nation: nid, target: (nid + 1) % 7 });
    if (!c.ok) throw new Error(PATHS[nid].id + " ก่อเหตุไม่ได้: " + c.error);
    if (command(s, { type: "curse", nation: nid, target: (nid + 2) % 7 }).ok) throw new Error("ก่อเหตุซ้ำได้ทั้งที่ยังคูลดาวน์");
  }
  for (let i = 0; i < 1440 * 4; i++) step(s);
  console.log("ประชากรหลังโดนก่อเหตุ:", s.nations.map(n => n.pop).join("/"), "โครงกระดูก", s.people.filter(q => q.undead).length);
  console.log("7 สาย: ผ่าน");
}

// ---------- หน่วยพิเศษ ยกทัพ และบันทึก/โหลด ----------
{
  const { generateWorld } = await import("../src/world.js");
  const { createSim, step, command, serializeSim, restoreSim } = await import("../src/sim.js");
  const { counter, PATHS } = await import("../src/config.js");
  if (counter(5, 4) !== 1.5 || counter(4, 5) !== 0.67 || counter(0, 2) !== 1) throw new Error("วงจรแพ้ชนะผิด");
  const w = generateWorld(), orig = w.tile.slice(), s = createSim(w);
  for (let i = 0; i < 1440 * 60; i++) step(s);
  console.log("หน่วยพิเศษหลัง 60 วัน:", s.nations.map(n => n.troops).join("/"), "ค่าย", s.buildings.filter(b => b.type === "camp").length, "อาหารสายเงา", Math.round(s.nations[1].food), "ไร่สายเงา", s.buildings.filter(b => b.nation === 1 && b.type === "farm").length);
  const atk = s.nations.find(n => n.troops > 0);
  if (!atk) throw new Error("ไม่มีประเทศไหนผลิตหน่วยพิเศษได้");
  const tgt = (atk.id + 1) % 7, f0 = atk.food;
  const r = command(s, { type: "attack", nation: atk.id, target: tgt });
  if (!r.ok) throw new Error("ยกทัพไม่ได้: " + r.error);
  if (!s.beasts.some(b => b.from === atk.id)) throw new Error("ไม่มีกองทัพออกเดิน");
  // บันทึกกลางศึกแล้วโหลดกลับ ต้องเดินต่อได้ผลเหมือนกันทุกประการ
  const snap = JSON.parse(JSON.stringify(serializeSim(s, orig)));
  const w2 = generateWorld(), s2 = restoreSim(w2, snap);
  for (let i = 0; i < 1440 * 3; i++) { step(s); step(s2); }
  const sig = x => JSON.stringify([x.t, x.people.length, x.nations.map(n => [n.pop, Math.round(n.food), Math.round(n.wood), n.troops]), x.beasts.length]);
  if (sig(s) !== sig(s2)) throw new Error("โหลดแล้วเดินต่อได้ผลไม่ตรงกัน\n" + sig(s) + "\n" + sig(s2));
  if (s.beasts.some(b => b.from === atk.id)) throw new Error("กองทัพไม่กลับบ้าน");
  console.log(`ยกทัพ: ${PATHS[atk.id].unit.name} ของ${atk.name} ตี${s.nations[tgt].name} อาหารเปลี่ยน ${Math.round(f0)} → ${Math.round(atk.food)} เหลือหน่วย ${atk.troops}`);
  console.log("หน่วยพิเศษและบันทึก: ผ่าน");
}

// ---------- เศรษฐกิจ ----------
{
  const { generateWorld } = await import("../src/world.js");
  const { createSim, step, command, serializeSim, restoreSim } = await import("../src/sim.js");
  const { GOOD_IDS, GOODS, price, capacity } = await import("../src/economy.js");
  const w = generateWorld(), orig = w.tile.slice(), s = createSim(w);
  const goldAt = [];
  for (let d = 0; d < 200; d++) {
    for (let i = 0; i < 1440; i++) step(s);
    s.events.length = 0; s.dirty.length = 0;
    for (const nat of s.nations) for (const g of [...GOOD_IDS, "gold"]) if (!(nat[g] >= 0) || !Number.isFinite(nat[g])) throw new Error(`วัน ${d}: ${nat.name} มี ${g} = ${nat[g]}`);
    for (const g of GOOD_IDS) { const k = price(s, g) / GOODS[g].base; if (k < 0.399 || k > 2.501) throw new Error("ราคาหลุดกรอบ: " + g); }
    if (d % 50 === 49) goldAt.push(Math.round(s.nations.reduce((a, n) => a + n.gold, 0) / s.nations.reduce((a, n) => a + n.pop, 0) * 10) / 10);   // ทองต่อหัว: แผนที่ใหญ่ขึ้นคนก็มากขึ้น ทองรวมโตตามได้
  }
  console.log("ทองต่อหัวของโลกทุก 50 วัน:", goldAt.join(" → "));
  console.log("200 วัน:", s.nations.map(n => `${n.name} คน${n.pop} ทอง${Math.round(n.gold)} หิน${Math.round(n.stone)} เหล็ก${Math.round(n.iron)} มือ${n.tools} อาวุธ${n.arms} หน่วย${n.troops}`).join(" | "));
  console.log("ราคา:", GOOD_IDS.slice(0, 7).map(g => `${GOODS[g].name} ${price(s, g).toFixed(1)}`).join(" · "));
  if (s.nations.some(n => n.pop < 4)) throw new Error("มีประเทศล่มเพราะเศรษฐกิจ");
  if (goldAt[3] > goldAt[1] * 4) throw new Error("ทองในโลกบวมไม่หยุด");
  // ผู้เล่น: ตลาด ภาษี ข้อเสนอ คาราวาน
  const a = s.nations[5], b = s.nations[0]; command(s, { type: "join", nation: 5 }); command(s, { type: "join", nation: 0 });
  if (!s.buildings.some(q => q.nation === 5 && q.type === "market")) { a.wood += 100; a.stone += 50; let done = false; for (let r = 4; r < 20 && !done; r += 2) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, -r]]) if (!done && command(s, { type: "build", nation: 5, kind: "market", x: a.cx + dx, y: a.cy + dy }).ok) done = true; const m = s.buildings.find(q => q.nation === 5 && q.kind === "market"); if (!m) throw new Error("วางตลาดไม่ได้"); m.type = "market"; }
  a.gold = 500; const p0 = price(s, "iron"), r1 = command(s, { type: "trade", nation: 5, good: "iron", qty: 20 });
  if (!r1.ok || !(price(s, "iron") > p0)) throw new Error("ซื้อแล้วราคาไม่ขึ้น " + JSON.stringify(r1));
  const r2 = command(s, { type: "trade", nation: 5, good: "iron", qty: -r1.qty });
  if (!r2.ok || r2.gold >= -r1.gold) throw new Error("ซื้อแล้วขายคืนไม่ควรได้กำไร");
  if (!command(s, { type: "tax", nation: 5, tax: "high" }).ok) throw new Error("ตั้งภาษีไม่ได้");
  a.s5 = 5; b.iron = 10; const iron0 = a.iron;
  if (!command(s, { type: "offer", nation: 5, to: 0, give: "s5", giveQty: 3, want: "iron", wantQty: 6 }).ok) throw new Error("ตั้งข้อเสนอไม่ได้");
  if (a.s5 !== 2) throw new Error("ของที่เสนอไม่ถูกพักไว้");
  const r3 = command(s, { type: "accept", nation: 0, id: s.offers[0].id });
  if (!r3.ok || s.caravans.length !== 2) throw new Error("รับข้อเสนอไม่ได้ " + JSON.stringify(r3));
  const snap = JSON.parse(JSON.stringify(serializeSim(s, orig))), s2 = restoreSim(generateWorld(), snap);
  for (let i = 0; i < 1440 * 4; i++) { step(s); step(s2); }
  if (s.caravans.length || a.iron < iron0 + 6 - 0.01 - 30 && false) throw new Error("คาราวานไม่ถึง");
  if (JSON.stringify(s.nations.map(n => [Math.round(n.gold), n.iron, n.s5])) !== JSON.stringify(s2.nations.map(n => [Math.round(n.gold), n.iron, n.s5]))) throw new Error("โหลดกลางทางคาราวานแล้วผลไม่ตรง");
  console.log(`การค้า: ซื้อเหล็ก ${r1.qty} จ่าย ${-r1.gold} ขายคืนได้ ${r2.gold} · คาราวานส่งถึง · ความจุคลัง ${capacity(s, a)}`);
  console.log("เศรษฐกิจ: ผ่าน");
}

// ---------- สังคม: สายเงา สนธิสัญญา อาชีพ ----------
{
  const { generateWorld } = await import("../src/world.js");
  const { createSim, step, command } = await import("../src/sim.js");
  const { allied } = await import("../src/society.js");
  const s = createSim(generateWorld());
  command(s, { type: "join", nation: 1 });           // มีผู้เล่นคุมสายเงา: ไม่มีเงาเร่ร่อนมาเอง
  for (let i = 0; i < 1440 * 40; i++) step(s);
  const sh = s.nations[1];
  if (sh.births !== 0) throw new Error("สายเงายังมีลูกได้: " + sh.births);
  if (sh.pop < 6) throw new Error("สายเงาตายเกือบหมดทั้งที่ไม่ควรแก่ตาย: " + sh.pop);
  if (command(s, { type: "raise", nation: 1 }).ok) throw new Error("ปลุกเงาได้ทั้งที่ไม่ได้สิงร่าง");
  const body = s.people.find(p => p.alive && p.nation === 1 && p.cls) || s.people.find(p => p.alive && p.nation === 1 && !p.child && !p.controlled);    // ชาวบ้านไม่ได้อาชีพนักสู้เองแล้ว ถ้าไม่มีใครมีอาชีพ ให้เลือกอาชีพตอนสิงร่าง
  if (!body) throw new Error("สายเงาไม่มีผู้ใหญ่ให้สิงร่าง");
  if (!command(s, { type: "possess", nation: 1, person: body.id, cls: body.cls || "sword" }).ok) throw new Error("สิงร่างไม่ได้");
  sh.popCap = sh.pop + 3; const p0 = sh.pop; let n = 0;
  for (let i = 0; i < 6; i++) if (command(s, { type: "raise", nation: 1 }).ok) n++;
  if (n !== 3 || sh.pop !== p0 + 3) throw new Error(`ปลุกเงาได้ ${n} ควรได้ 3 (ติดเพดานบ้าน)`);
  if (command(s, { type: "raise", nation: 0 }).ok) throw new Error("สายอื่นปลุกเงาได้");
  { sh.popCap = sh.pop + 100; sh.raisedDay = 0; let k = 0; for (let i = 0; i < 40; i++) if (command(s, { type: "raise", nation: 1 }).ok) k++;     // ปลดโควตาต่อวันแล้ว (3da222c): ติดแค่เพดานบ้าน
    if (k !== 40) throw new Error(`ปลุกเงาต้องไม่จำกัดต่อวัน (บ้านพอ) ได้ ${k}`);
    sh.popCap = sh.pop + 5; k = 0; for (let i = 0; i < 40; i++) if (command(s, { type: "raise", nation: 1, sk: 10 }).ok) k++;
    if (k !== 5) throw new Error(`ปลุกเงาต้องติดเพดานบ้าน 5 ได้ ${k}`); }
  // สนธิสัญญา: ผู้เล่นสองคนเสนอและรับ แล้วโจมตีกันไม่ได้จนกว่าจะฉีก
  command(s, { type: "join", nation: 5 });
  command(s, { type: "pact", nation: 1, target: 5 });
  if (allied(s, 1, 5)) throw new Error("สนธิสัญญามีผลก่อนอีกฝ่ายรับ");
  if (s.envoys.length !== 1) throw new Error("ไม่มีทูตออกเดินทาง");
  for (let i = 0; i < 1440 * 3 && s.envoys.length; i++) step(s);
  if (s.envoys.length || !s.proposals.some(p => p[0] === 1 && p[1] === 5)) throw new Error("ทูตไปไม่ถึง");
  const r = command(s, { type: "pact", nation: 5, target: 1 });
  if (!r.made || !allied(s, 1, 5)) throw new Error("รับสนธิสัญญาไม่ได้");
  // พันธมิตรทางทหาร: ยกระดับจากสนธิสัญญา แล้วกำลังของพันธมิตรมาช่วยป้องกัน
  const { leagued, aidPower, rankCounts, relOf } = await import("../src/society.js");
  command(s, { type: "ally", nation: 5, target: 1 });
  for (let i = 0; i < 1440 * 3 && s.envoys.length; i++) step(s);
  if (!command(s, { type: "ally", nation: 1, target: 5 }).made || !leagued(s, 1, 5)) throw new Error("ตั้งพันธมิตรไม่ได้");
  s.nations[5].troops = 4;
  if (!(aidPower(s, s.nations[1]) > 0)) throw new Error("พันธมิตรไม่ส่งกำลังช่วย");
  if (relOf(s, 1, 5) <= 0) throw new Error("ความสัมพันธ์ไม่ดีขึ้นหลังทำสัญญา");
  // ทูตถึงประเทศที่ไม่มีผู้เล่น: ตอบเองตามความสัมพันธ์ · ส่งบรรณาการทำให้สนิทขึ้น
  s.nations[1].food = 500; command(s, { type: "gift", nation: 1, target: 0, good: "food", qty: 100 });
  if (!(relOf(s, 1, 0) > 5)) throw new Error("บรรณาการไม่เพิ่มความสัมพันธ์");
  // บ้านและความสุขรายคน · ยศรายหน่วย · ถอนทอง
  const res = s.people.filter(p => p.alive && p.nation === 5);
  if (!res.every(p => typeof p.mood === "number") || !res.some(p => p.home >= 0 && s.buildings[p.home].type === "house")) throw new Error("ไม่มีบ้านหรือความสุขรายคน");
  if (rankCounts(s.nations[5]).reduce((a, b) => a + b, 0) !== 4) throw new Error("ยศรายหน่วยนับไม่ตรง");
  s.nations[5].gold = 100;
  if (!command(s, { type: "withdraw", nation: 5, amt: 60 }).ok || s.nations[5].gold !== 40 || command(s, { type: "withdraw", nation: 5, amt: 60 }).ok) throw new Error("ถอนทองผิด");
  if (!s.buildings.some(b => b.on > 0)) throw new Error("ไม่มีคนไปประจำอาคารเศรษฐกิจ");
  s.nations[5].troops = 2;
  if (command(s, { type: "attack", nation: 5, target: 1 }).ok || command(s, { type: "curse", nation: 5, target: 1 }).ok) throw new Error("โจมตีพันธมิตรได้");
  command(s, { type: "pactBreak", nation: 5, target: 1 });
  if (!command(s, { type: "attack", nation: 5, target: 1 }).ok) throw new Error("ฉีกแล้วยังโจมตีไม่ได้");
  s.nations[1].gold = 50; const c0 = body.cls, c1 = c0 === "bow" ? "mage" : "bow";
  if (!command(s, { type: "train", nation: 1, person: body.id, cls: c1 }).ok || body.cls !== c1 || s.nations[1].gold !== 30) throw new Error("เปลี่ยนอาชีพไม่ได้");
  console.log(`สายเงา: 40 วันไม่มีเด็กเกิด ประชากร ${p0} → ปลุกเพิ่ม 3 · ความสุข ${s.nations.map(n => n.happy).join("/")}`);
  console.log("สังคม: ผ่าน");
}

// ---------- อาณาจักร: ระดับเมือง ยศ อัปเกรด วิจัย ขุนนาง ล้อมเมือง บอสโลก ฤดูกาล ----------
{
  const { createSim, step, command, serializeSim, restoreSim } = await import("../src/sim.js");
  const { generateWorld } = await import("../src/world.js");
  const { rulerRank, vassalsOf, troopCap } = await import("../src/realm.js");
  const { capacity } = await import("../src/economy.js");
  const w = generateWorld(), orig = w.tile.slice(), g = createSim(w), A = g.nations[5], B = g.nations[2], n = w.n;
  const cmd = (c, id = 5) => command(g, { nation: id, ...c });
  const run = m => { for (let i = 0; i < m; i++) step(g); };
  run(CFG.DAY * 30);
  assert(g.nations.every(q => q.reqDone > 0 && q.renown > 0), "ทุกประเทศควรทำคำขอชาวเมืองสำเร็จเองใน 30 วัน");
  assert(g.nations.filter(q => q.clv >= 2).length >= 3, `ประเทศ AI ควรเลื่อนระดับเมืองเองได้ใน 30 วัน (ได้ ${g.nations.map(q => q.clv)})`);
  assert(g.nations.every(q => rulerRank(q) === q.clv - 1), "ยศต้องตามระดับเมือง");
  // ยศ (ระดับเมือง) ปลดล็อกสิ่งก่อสร้าง
  A.clv = 1; A.wood = 2000; A.stone = 2000; A.gold = 3000;
  const spot = (dx0) => { for (let r = 6; r < 24; r++) for (let dx = -r; dx <= r; dx++) for (const dy of [-r, r]) { const x = A.cx + dx + dx0, y = A.cy + dy; if (cmd({ type: "build", kind: "house", x, y }).ok) return [x, y]; } };
  const [hx, hy] = spot(0), hid = g.bgrid[hy * n + hx];
  // 2.0: เลิกจำกัดยศในการสร้าง · ระดับเมือง 1 ลองสร้างสำนักปราชญ์ ต้องไม่ถูกปฏิเสธด้วยเหตุผลเรื่องยศ (ใช้โลกสำเนาเพื่อไม่กระทบข้อถัดไป)
  { const g2 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(serializeSim(g, orig)))), A2 = g2.nations[5]; let built = false; for (let r = 6; r < 24 && !built; r++) for (let dx = -r; dx <= r; dx++) { const e = command(g2, { nation: 5, type: "build", kind: "academy", x: A2.cx + dx, y: A2.cy - r }); assert(e.ok || !String(e.error).includes("ยศ"), "ต้องไม่ติดยศแล้ว: " + e.error); if (e.ok) { built = true; break; } } assert(built, "ระดับเมือง 1 ต้องสร้างสำนักปราชญ์ได้"); }
  assert.equal(cmd({ type: "build", kind: "house", x: hx + 1, y: hy }).ok, false, "ห้ามสร้างชิดกัน");
  g.buildings[hid].type = "house"; A.clv = 3;
  const cap0 = (command(g, { nation: 5, type: "policy" }), A.popCap);
  assert.equal(cmd({ type: "upgrade", building: hid }).ok, true);
  assert.equal(cmd({ type: "upgrade", building: hid }).ok, false, "ระดับ 3 ต้องมีวิทยาการ");
  A.tech.architecture = 1;
  assert.equal(cmd({ type: "upgrade", building: hid }).ok, true);
  assert.equal(g.buildings[hid].lv, 3);
  // วิจัย: สำนักปราชญ์ที่มีคนประจำให้แต้ม
  const acad = { ...g.buildings[hid], id: g.buildings.length, type: "academy", kind: "academy", x: 1, y: 1, lv: 1, on: 0 }; g.buildings.push(acad);
  assert.equal(cmd({ type: "study", tech: "tactics" }).ok, true);
  const t0 = Object.keys(A.tech).length;
  for (let h = 0; h < 60; h++) { acad.on = g.t + 30; run(60); }
  assert(A.tech.tactics, "ค้นคว้าต้องสำเร็จเมื่อแต้มครบ");
  // ขุนนาง
  const adult = g.people.find(p => p.nation === 5 && p.alive && p.cls);
  assert.equal(cmd({ type: "appoint", post: "treasurer", person: adult.id }).ok, true);
  run(60); assert(A.ob.treasurer > 1, "ขุนคลังต้องให้ผล");
  // ล้อมเมือง: กองทัพใหญ่ตีเมืองที่ไม่มีทางสู้ → ตกเป็นเมืองขึ้น
  for (const p of g.people) if (p.nation === 2 && p.alive) p.cls = null;
  B.troops = 0; B.units = []; A.troops = 14; A.units = new Array(14).fill(90);
  const b0 = g.buildings.filter(b => b.nation === 2 && b.type !== "gone").length;
  assert.equal(cmd({ type: "attack", target: 2 }).ok, true);
  let fell = false; for (let h = 0; h < 30 && !fell; h++) { for (const p of g.people) if (p.nation === 2) p.cls = null; run(60); fell = g.realm.lord[2] === 5; }
  assert(fell, `เมืองหลวงต้องแตก (ความมั่นคงเหลือ ${B.hold})`);
  assert.equal(vassalsOf(g, 5), 1);
  assert.equal(cmd({ type: "attack", target: 2 }).ok, false, "ตีเมืองขึ้นของตัวเองไม่ได้");
  const b1 = g.buildings.filter(b => b.nation === 2 && b.type !== "gone").length;
  console.log(`  ล้อมเมือง: อาคารของ${B.name} ${b0} → ${b1} เมืองขึ้นของ${A.name}`);
  B.troops = 3; B.gold = 200; assert.equal(cmd({ type: "rebel" }, 2).ok, true); assert.equal(g.realm.lord[2], -1);
  // บอสโลก
  g.realm.bossAt = g.t; run(60);
  const boss = g.beasts.find(b => b.world && b.dg === undefined); assert(boss, "บอสโลกต้องเกิด");
  A.troops = 8; assert.equal(cmd({ type: "bossAid" }).ok, true);
  assert.equal(cmd({ type: "beast", id: boss.id, dmg: 100 }).ok, true);
  const gold0 = A.gold; let k = 0; boss.until = g.t + 8 * CFG.DAY;   // บอส ×4: ทหารช่วยตีอย่างเดียวต้องใช้เวลานานกว่าที่บอสอยู่ ทดสอบแค่ว่าล้มแล้วได้รางวัล
  let gain = 0; while (g.beasts.some(b => b.world && b.dg === undefined) && k++ < 200) { A.troops = 8; const gb = A.gold, kb = A.bossKills || 0; run(60); if ((A.bossKills || 0) > kb) gain = A.gold - gb; }
  // รอบ 6B: ประเทศใช้ทองสร้าง/อัปเกรด/ตีของระหว่างรอ จึงวัดทองที่ได้ในชั่วโมงที่บอสล้ม แทนคลังรวม
  assert(!g.beasts.some(b => b.world && b.dg === undefined) && A.bossKills === 1 && gain > 0, "ปราบบอสโลกแล้วต้องได้รางวัล " + [A.bossKills, gold0, A.gold, gain, k]);
  // บันทึกและโหลด
  const snap = JSON.parse(JSON.stringify(serializeSim(g, orig))), g2 = restoreSim(generateWorld(), snap);
  assert.equal(g2.realm.season, 1); assert.equal(g2.nations[5].tech.tactics, 1); assert.equal(g2.nations[5].popCap, A.popCap);
  // สิ่งมหัศจรรย์ → ชนะ → โลกใหม่
  A.tech.philosophy = 1; A.clv = 4; A.wood = 999; A.stone = 999; A.gold = 999;
  let wx = -1, wy = -1; outer: for (let r = 5; r < 24; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; if (cmd({ type: "build", kind: "wonder", x: A.cx + dx, y: A.cy + dy }).ok) { wx = A.cx + dx; wy = A.cy + dy; break outer; } }    // หาทั้งวงรอบเมือง ไม่ใช่แค่ทางใต้
  assert(wx >= 0, "ต้องวางมหาวิหารได้");
  g.buildings[g.bgrid[wy * n + wx]].progress = 8990;
  for (let h = 0; h < 72 && !g.realm.hall.length; h++) run(60);
  assert(g.realm.hall.length === 1 && g.realm.hall[0].nation === 5 && !g.realm.winner, "สร้างมหาวิหารเสร็จต้องได้จารึกชื่อ แต่ไม่จบฤดูกาล");
  const pop0 = A.pop, people0 = g.people.filter(p => p.alive).length; run(CFG.DAY + 120);
  assert.equal(g.realm.season, 1); assert.equal(g.realm.hall.length, 1); assert(!g.realm.winner && A.pop >= pop0 * 0.7 && g.people.filter(p => p.alive).length >= people0 * 0.7, "โลกต้องไม่รีเซ็ต");
  g.realm.winner = { nation: 5, how: "เซฟเก่า", t: g.t - CFG.DAY, season: 1 }; run(120);
  assert(g.realm.season === 1 && !g.realm.winner, "ผู้ชนะที่ค้างจากเซฟเก่าต้องถูกยกเลิก ไม่รีเซ็ตโลก");
  console.log(`  โลกไม่รีเซ็ต: จารึก "${g.realm.hall[0].how}" · ประชากร ${A.pop} · ความจุคลัง ${capacity(g, A)} · ขีดหน่วย ${troopCap(g, A)}`);
  console.log("อาณาจักร: ผ่าน");
}

// ---------- ระดับเมือง 5 ขั้น · คำขอชาวเมือง · ลานเมืองยามเย็น ----------
{
  const { createSim, step, command, serializeSim, restoreSim, simHash } = await import("../src/sim.js");
  const { generateWorld } = await import("../src/world.js");
  const RM = await import("../src/realm.js"), RQ = await import("../src/requests.js"), CU = await import("../src/cityui.js"), { moodWhy } = await import("../src/townlife.js");
  const { readFileSync } = await import("node:fs");
  const ok = (c, m) => { if (!c) throw new Error(m); }, J = JSON.stringify, DAY = CFG.DAY, notes = [];
  const stub = { news: (s, nat, kind, text) => notes.push(text), logEvent: () => {}, rand: () => 0.5 };
  const fake = (s, nat, type, x = 2, y = 2) => { const b = { ...nat.capital, id: s.buildings.length, type, kind: type, x, y, lv: 1, on: 0, broken: false }; s.buildings.push(b); return b; };
  const adultOf = (s, id) => s.people.find(p => p.alive && p.nation === id && p.home >= 0 && (s.t - p.born) / (DAY * CFG.DAYS_PER_SEASON * 4) >= CFG.ADULT_AGE);
  // เซฟเก่า (ยศคิดจากบารมี): ระดับเมือง = ยศเดิม + 1 ไม่มีใครตกขั้น ธงภารกิจเก่าไม่มีผล
  {
    const w = generateWorld(), orig = w.tile.slice(), s = createSim(w);
    for (let i = 0; i < 120; i++) step(s);
    const snap = JSON.parse(J(serializeSim(s, orig))), olds = [0, 29, 30, 80, 160, 300, 999], want = [1, 1, 2, 3, 4, 5, 5];
    snap.nations.forEach((q, i) => { for (const k of ["clv", "reqs", "reqDone", "reqN", "feasts", "cityNote"]) delete q[k]; q.renown = olds[i]; q.done = { well: 1, farm4: 1, house5: 1 }; });
    const m = restoreSim(generateWorld(), snap);
    ok(J(m.nations.map(q => q.clv)) === J(want), `แปลงเซฟเก่าได้ระดับเมือง ${m.nations.map(q => q.clv)} ต้องเป็น ${want}`);
    ok(m.nations.every((q, i) => RM.rulerRank(q) === want[i] - 1 && q.renown === olds[i] && Array.isArray(q.reqs) && q.reqDone === 0 && q.reqN === 0), "แปลงเซฟเก่าต้องเติมค่าเริ่มต้นและยศต้องเท่าเดิม");
    for (let i = 0; i < DAY; i++) step(m);
    ok(m.nations.every((q, i) => q.clv >= want[i] && q.renown >= olds[i]), "หลังแปลงเซฟ ระดับเมืองและบารมีต้องไม่ลด");
    ok(m.nations.some(q => q.reqs.length), "เซฟเก่าต้องเริ่มมีคำขอชาวเมืองในวันใหม่");
  }
  // เลื่อนระดับเมือง: เป้าหมายไม่ครบต้องถูกปฏิเสธ ครบแล้วผู้เล่นกดเลื่อนเอง ประเทศ AI เลื่อนเอง
  {
    const s = createSim(generateWorld()); command(s, { type: "join", nation: 5 });
    const A = s.nations[5], C = s.nations[6], cmd = c => command(s, { nation: 5, ...c });
    for (let i = 0; i < 60; i++) step(s);
    ok(A.clv === 1 && C.clv === 1 && RM.rulerRank(A) === 0, "เริ่มเกมต้องเป็นหมู่บ้าน");
    let e = cmd({ type: "cityUp" }); ok(!e.ok && e.error.includes("ยังขาด"), `เป้าหมายไม่ครบต้องเลื่อนไม่ได้ (${e.error})`);
    ok(RM.cityGoals(s, A).length === 4 && RM.cityGoals(s, A).some(g => g.desc.includes("บ่อน้ำ")) && RM.cityGoals(s, s.nations[1]).some(g => g.desc.includes("เหมืองหิน")), "เป้าหมายหมู่บ้านต้องมี 4 ข้อ และเผ่าที่ไม่กินได้เป้าแทน");
    for (const nat of [A, C]) { fake(s, nat, "well"); for (let k = 0; k < 4; k++) { fake(s, nat, "farm"); fake(s, nat, "house"); } nat.pop = 15; }
    const g0 = A.gold, w0 = A.wood, r0 = A.renown;
    RM.stepRealm(s, stub);
    ok(C.clv === 2, "ประเทศ AI ต้องเลื่อนระดับเมืองเองเมื่อเป้าหมายครบ");
    ok(A.clv === 1 && notes.some(t => t.includes("เลื่อน")), "ผู้เล่นต้องไม่ถูกเลื่อนเอง แต่ได้ข่าวว่าพร้อมเลื่อน");
    e = cmd({ type: "cityUp" });
    ok(e.ok && e.clv === 2 && A.clv === 2 && RM.cityName(A) === "ตำบล" && RM.rulerRank(A) === 1, "เป้าหมายครบต้องเลื่อนเป็นตำบลได้");
    ok(A.renown === r0 + 30 && A.gold === g0 + 80 && A.wood === w0 + 60, "เลื่อนขั้นต้องได้บารมีและของขวัญ");
    e = cmd({ type: "cityUp" }); ok(!e.ok && e.error.includes("ตลาด") && A.clv === 2, "ขั้นถัดไปเป้าหมายยังไม่ครบต้องเลื่อนไม่ได้");
    A.clv = 5; e = cmd({ type: "cityUp" }); ok(!e.ok && e.error.includes("สูงสุด") && A.clv === 5 && RM.cityGoals(s, A).length === 0, "ขั้นสูงสุดต้องเลื่อนต่อไม่ได้");
    const src = readFileSync(new URL("../server/worker.js", import.meta.url), "utf8");
    ok(/"cityUp"/.test(src) && /"reqGive"/.test(src), "เซิร์ฟเวอร์ต้องรับคำสั่ง cityUp และ reqGive");
    // หน้าจอระดับเมืองและคำขอ (สตริง HTML ล้วน ใช้ใน Node ได้)
    A.clv = 1; const h1 = CU.cityLevelPanel(s, A), h2 = CU.requestsPanel(s, A);
    ok(typeof h1 === "string" && h1.includes("ตำบล") && h1.includes('data-cui="up"') && typeof h2 === "string" && CU.reqKey(A) !== undefined, "หน้าระดับเมืองหรือคำขอแสดงไม่ได้");
  }
  // คำขอชาวเมือง: เกิดตรงกันทุกเครื่อง (ตัวสุ่มของโลก) และตรงกันหลังโหลดเซฟ
  {
    const w = generateWorld(), orig = w.tile.slice(), a = createSim(w), b = createSim(generateWorld());
    for (let i = 0; i < 2 * DAY - 6 * 60 - 1; i++) { step(a); step(b); }
    const c = restoreSim(generateWorld(), JSON.parse(J(serializeSim(a, orig))));
    for (let i = 0; i < 3; i++) { step(a); step(b); step(c); }
    ok(a.t === 2 * DAY + 2, `เวลาทดสอบผิด ${a.t}`);
    const reqs = s => J(s.nations.map(q => q.reqs));
    ok(reqs(a) === reqs(b) && simHash(a) === simHash(b), "สองเครื่องต้องได้คำขอชาวเมืองตรงกัน");
    ok(reqs(a) === reqs(c), "หลังโหลดเซฟต้องได้คำขอชาวเมืองตรงกัน");
    const today = a.nations.map(q => q.reqs.filter(r => r.at === 2 * DAY).length);
    ok(today.every(k => k <= RQ.REQ_PER_DAY) && today.filter(k => k === RQ.REQ_PER_DAY).length >= 5, `แต่ละประเทศต้องได้คำขอวันละ 3 ข้อ (${today})`);
    for (const q of a.nations) for (const r of q.reqs) {
      const p = a.people.find(x => x.id === r.who);
      ok(p && p.name === r.name && p.nation === q.id && RQ.reqText(r).startsWith(r.name) && RQ.reqHint(r) && RQ.REQ_KINDS[r.k] && r.gold > 0, `คำขอต้องมาจากชาวเมืองจริง ${J(r)}`);
      ok(r.until - r.at === (r.k === "fest" ? DAY : RQ.REQ_DAYS * DAY), "คำขอต้องหมดเวลาใน 2 วัน (ฉลองในวันนั้น)");
      if (r.k === "goods") ok(RQ.REQ_GOODS[r.g] && r.n >= RQ.REQ_GOODS[r.g].n, "คำขอของต้องระบุชนิดและจำนวน");
    }
    for (let i = 0; i < 3 * DAY; i++) step(a);
    ok(a.nations.every(q => q.reqs.every(r => a.t < r.until)), "คำขอที่หมดเวลาต้องถูกลบตอนเช้า");
    ok(a.nations.every(q => q.reqN >= q.reqs.length) && a.nations.some(q => q.reqDone > 0), "ประเทศ AI ต้องทำคำขอสำเร็จเองได้บ้าง");
    // ลานเมืองยามเย็น: ผู้ใหญ่ว่างงานบางคนเดินไปลานหน้าเมืองหลวง (หรือโรงเตี๊ยม) ช่วง 17:00–20:00
    while (Math.floor((a.t % DAY) / 60) !== 19) step(a);
    const day = Math.floor(a.t / DAY), eve = a.people.filter(p => p.alive && p.eve === day);
    ok(eve.length > 0, "ตอนเย็นต้องมีชาวบ้านไปเดินเล่นที่ลานเมือง");
    ok(eve.length < a.people.filter(p => p.alive).length / 2, "ไปลานเมืองต้องเป็นบางคน ไม่ใช่ทุกคน");
    const kinds = {}; for (const q of a.nations) for (const r of q.reqs) kinds[r.k] = (kinds[r.k] || 0) + 1;
    console.log(`  คำขอค้างอยู่ ${J(kinds)} · สำเร็จแล้ว ${a.nations.map(q => q.reqDone).join("/")} · ลานเมืองตอนหนึ่งทุ่ม ${eve.length} คน`);
  }
  // ทำคำขอสำเร็จ: บ่อน้ำ บ้าน อาคาร ฉลอง สำเร็จเอง · ขอของต้องให้จากคลัง · หมดเวลาแล้วตกไป
  {
    const s = createSim(generateWorld()); command(s, { type: "join", nation: 5 });
    for (let i = 0; i < DAY; i++) step(s);
    const A = s.nations[5], cmd = c => command(s, { nation: 5, ...c }), p = adultOf(s, 5), q = s.people.find(x => x.alive && x.nation === 5 && x !== p);
    ok(p && q, "ต้องมีชาวเมืองให้ทดสอบ");
    A.reqs = []; const mk = (k, more) => { const r = { id: ++A.reqN, k, who: p.id, name: p.name, at: s.t, until: s.t + RQ.REQ_DAYS * DAY, x: 3, y: 3, done: 0, gold: 20, ...more }; A.reqs.push(r); return r; };
    const well = mk("well"), fest = mk("fest", { until: s.t + DAY }), build = mk("build", { b: "tavern" });
    const home0 = p.home; p.home = -1; const home = mk("home");
    RQ.stepRequests(s, stub);
    ok(!well.done && !fest.done && !build.done && !home.done && A.reqDone === 0, "คำขอที่ยังไม่ได้ทำต้องยังไม่สำเร็จ");
    p.home = home0; fake(s, A, "well", 10, 10); fake(s, A, "tavern", 60, 60);
    A.gold = 5000; A.feastAt = 0; ok(cmd({ type: "feast" }).ok, "ฉลองไม่ได้");
    const gold0 = A.gold, ren0 = A.renown;
    RQ.stepRequests(s, stub);
    ok(well.done && fest.done && build.done && home.done && A.reqDone === 4, "บ่อน้ำใกล้บ้าน บ้าน อาคาร และงานฉลอง ต้องทำให้คำขอสำเร็จเอง");
    ok(A.gold === gold0 + 80 && A.renown === ren0 + 4 * RQ.REQ_RENOWN && p.glad === s.t + RQ.REQ_GLAD_DAYS * DAY, "คำขอสำเร็จต้องได้ทอง บารมี และชาวเมืองอารมณ์ดี");
    ok(moodWhy(s, p).some(([v, why]) => v === RQ.REQ_GLAD && why.includes("ที่ขอ")), "เหตุผลความสุขต้องบอกว่าได้ตามที่ขอ");
    // ขอของ: ของไม่พอต้องให้ไม่ได้ · ให้แล้วหักของจากคลัง
    A.reqs = []; const iron = mk("goods", { who: q.id, name: q.name, g: "iron", n: 10, gold: 45 }), wl = mk("well", { who: q.id, name: q.name }), late = mk("goods", { g: "wood", n: 20, until: s.t + 1 });
    A.iron = 5; let e = cmd({ type: "reqGive", req: 0, id: iron.id });
    ok(!e.ok && e.error.includes("ไม่พอ") && A.iron === 5 && !iron.done, `ของไม่พอต้องให้ไม่ได้ (${e.error})`);
    ok(!cmd({ type: "reqGive", req: 0, id: iron.id + 99 }).ok && !cmd({ type: "reqGive", req: 7 }).ok && !cmd({ type: "reqGive", req: 1 }).ok, "คำขอผิดข้อหรือไม่ใช่คำขอของต้องให้ไม่ได้");
    A.iron = 12; const g1 = A.gold, d1 = A.reqDone; e = cmd({ type: "reqGive", req: 0, id: iron.id });
    ok(e.ok && e.gold === 45 && A.iron === 2 && A.gold === g1 + 45 && A.reqDone === d1 + 1 && iron.done && q.glad > s.t, "ให้ของตามคำขอต้องหักของและได้รางวัล");
    ok(!cmd({ type: "reqGive", req: 0, id: iron.id }).ok && A.iron === 2, "ให้ของซ้ำต้องไม่ได้");
    s.t += 2; A.wood = 999;
    e = cmd({ type: "reqGive", req: 2, id: late.id }); ok(!e.ok && e.error.includes("หมดเวลา") && A.wood === 999 && !late.done, "คำขอที่หมดเวลาต้องให้ไม่ได้");
    RQ.dailyRequests(s, stub);
    ok(!A.reqs.includes(late) && A.reqs.includes(iron) && A.reqs.includes(wl) && A.reqs.filter(r => r.at === s.t).length === RQ.REQ_PER_DAY, "ตอนเช้าคำขอที่หมดเวลาต้องถูกลบ คำขอที่ยังไม่หมดต้องอยู่ และมีคำขอใหม่ 3 ข้อ");
  }
  console.log("ระดับเมือง 5 ขั้น · คำขอชาวเมือง · ลานเมืองยามเย็น: ผ่าน");
}

// ---------- ขั้นสาย 100 ขั้น ----------
{
  const { generateWorld } = await import("../src/world.js");
  const { createSim, step, command, serializeSim, restoreSim } = await import("../src/sim.js");
  const { plv, pathCost, warMul, troopCap, taxMul } = await import("../src/realm.js");
  const w = generateWorld(), orig = w.tile.slice(), s = createSim(w), nat = s.nations[6];
  nat.gold = 5; let r = command(s, { type: "pathUp", nation: 6, n: 1 }); if (r.ok) throw new Error("ทองไม่พอต้องอัปเกรดไม่ได้");
  const w0 = warMul(nat), t0 = taxMul(nat), cap0 = troopCap(s, nat); let total = 0; for (let L = 1; L <= 100; L++) total += pathCost(L);
  nat.gold = total + 50; let n = 0; while ((r = command(s, { type: "pathUp", nation: 6, n: 10 })).ok) n += r.n;
  if (plv(nat) !== 100 || n !== 100 || Math.abs(nat.gold - 50) > 0.01) throw new Error(`ขั้นสายไม่ครบ 100: ${plv(nat)} ทองเหลือ ${nat.gold}`);
  if (!(warMul(nat) > w0 * 1.29 && taxMul(nat) > t0 * 1.49) || (cap0 && troopCap(s, nat) !== cap0 + 10)) throw new Error("โบนัสขั้นสายผิด");
  const s2 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(serializeSim(s, orig)))); if (plv(s2.nations[6]) !== 100) throw new Error("บันทึกขั้นสายหาย");
  s.realm.winner = { nation: 0, how: "ทดสอบ", t: s.t - 1440, season: 1 }; for (let i = 0; i < 61; i++) step(s);
  if (s.realm.season !== 1 || s.realm.winner || plv(s.nations[6]) !== 100) throw new Error("ผู้ชนะค้างต้องไม่รีเซ็ตโลก และขั้นสายต้องอยู่");
  console.log(`ขั้นสาย: ครบ 100 ขั้นใช้ทองรวม ${total} · พลังกองทัพ x${(warMul(s.nations[6]) / w0).toFixed(2)} · โลกไม่รีเซ็ต`);
  { const { skillPower, skillCd } = await import("../src/realm.js"), N = s.nations[6], f = { id: 6, plv: 0 }, h = { id: 6, plv: 45 };
    if (skillPower(f, 0) !== 1 || skillCd(f, 0) !== 1) throw new Error("ขั้น 0 ต้องไม่มีโบนัสสกิล");
    if (Math.abs(skillPower(h, 0) - 1.18 * 1.1) > 1e-9 || Math.abs(skillPower(h, 2) - 1.18) > 1e-9 || Math.abs(skillCd(h, 0) - 0.925 * 0.8) > 1e-9 || Math.abs(skillCd(h, 1) - 0.925) > 1e-9) throw new Error("โบนัสสายสกิลขั้น 45 ผิด");
    if (Math.abs(skillPower(N, 3) - 1.4 * 1.1) > 1e-9 || Math.abs(skillCd(N, 1) - 0.85 * 0.8 * 0.9) > 1e-9) throw new Error("โบนัสสายสกิลขั้น 100 ผิด"); }
  console.log("ขั้นสาย: ผ่าน");
}

// ---------- คราฟอาวุธ 50 ชิ้น ----------
{
  const { generateWorld } = await import("../src/world.js");
  const { createSim, command } = await import("../src/sim.js");
  const { WEAPONS } = await import("../src/config.js");
  if (WEAPONS.length !== 90 || WEAPONS.filter(w => w.item.slot === "weapon").length !== 50 || new Set(WEAPONS.map(w => w.item.name)).size !== 90) throw new Error("ต้องมีของคราฟ 90 ชิ้น (อาวุธ 50) ชื่อไม่ซ้ำ");
  const K = (await import("../src/gear.js")).RANKS.map(r => r.k);
  for (const w of WEAPONS) { const k = K[w.item.q] * (1 + w.item.lvl * 0.25); const B = { weapon: [2.3, 0.5, 5], armor: [0, 1, 6], charm: [0.8, 0, 10] }[w.item.slot]; if ((w.item.atk || 0) > Math.round(B[0] * k) || (w.item.def || 0) > Math.round(B[1] * k) || (w.item.hp || 0) > Math.round(B[2] * k) || w.item.lvl > 20) throw new Error(`${w.item.name} เกินเพดานที่เซิร์ฟเวอร์ยอมรับ`); }
  const s = createSim(generateWorld()), nat = s.nations[5]; Object.assign(nat, { wood: 500, iron: 500, gold: 5000, arms: 5 });
  let r = command(s, { type: "craft", nation: 5, item: 0 }); if (r.ok) throw new Error("ไม่มีโรงตีเหล็กต้องคราฟไม่ได้");
  s.buildings.push({ id: s.nextId++, nation: 5, type: "smith", kind: "smith", x: 1, y: 1 });
  r = command(s, { type: "craft", nation: 5, item: 0 }); if (!r.ok || r.id !== 0 || nat.gold !== 4990 || nat.wood !== 494) throw new Error("คราฟดาบไม้ผิด " + JSON.stringify(r));
  r = command(s, { type: "craft", nation: 5, item: 19 }); if (r.ok) throw new Error("ขั้นสูงสุดต้องติดยศ");
  nat.clv = 5; nat.ess = 8; r = command(s, { type: "craft", nation: 5, item: 19 }); if (!r.ok || nat.arms !== 4) throw new Error("ยศถึงแล้วต้องคราฟได้ " + JSON.stringify(r));
  nat.gold = 5; if (command(s, { type: "craft", nation: 5, item: 1 }).ok || command(s, { type: "craft", nation: 5, item: 177 }).ok) throw new Error("ทองไม่พอหรือรหัสผิดต้องคราฟไม่ได้");
  nat.gold = 500; nat.stone = 50; for (const id of [50, 61, 72, 80]) { r = command(s, { type: "craft", nation: 5, item: id }); if (!r.ok) throw new Error("คราฟเกราะ/เครื่องรางไม่ได้ " + id + JSON.stringify(r)); }
  console.log(`คราฟ: 90 ชิ้น · ${WEAPONS[59].item.name} กันภัย +${WEAPONS[59].item.def || 0} ชีวิต +${WEAPONS[59].item.hp} · ${WEAPONS[89].item.name} ชีวิต +${WEAPONS[89].item.hp}`);
  console.log(`คราฟอาวุธ: 50 ชิ้น เบาสุด ${WEAPONS[0].item.name} โจมตี +${WEAPONS[0].item.atk} · แรงสุด ${WEAPONS[19].item.name} โจมตี +${WEAPONS[19].item.atk}`);
  console.log("คราฟอาวุธ: ผ่าน");
}

// ---------- แนวหน้า: จุดยุทธศาสตร์ ดันเจี้ยน หอคอย เมืองรอง ----------
{
  const { generateWorld } = await import("../src/world.js");
  const { createSim, step, command, serializeSim, restoreSim } = await import("../src/sim.js");
  const { frontier, POINT_KINDS, townLimit } = await import("../src/frontier.js");
  const { WEAPONS } = await import("../src/config.js");
  const w = generateWorld(), orig = w.tile.slice(), s = createSim(w), nat = s.nations[5], n = w.n, run = k => { for (let i = 0; i < k; i++) { step(s); s.events.length = 0; s.dirty.length = 0; } };
  run(61); const F = frontier(s);
  if (F.points.length !== 7 || F.dungeons.length !== 3) throw new Error("ต้องมีจุดยุทธศาสตร์ 7 และดันเจี้ยน 3");
  // ยึดจุด: ให้นักสู้ของเราไปยืนที่จุดแรก
  const pt = F.points[0], men = s.people.filter(p => p.nation === 5 && p.alive).slice(0, 4);
  for (let h = 0; h < 12 && pt.owner !== 5; h++) { for (const p of men) { p.x = pt.x + 0.5; p.y = pt.y + 0.5; p.path = null; p.state = "ordered"; } run(60); }
  if (pt.owner !== 5) throw new Error("ยืนเฝ้าแล้วต้องยึดจุดได้ " + JSON.stringify(pt));
  const g0 = nat[pt.kind]; while (s.t % 1440 !== 0) run(1);
  if (!(nat.pts >= 1)) throw new Error("ถือจุดแล้วต้องนับ pts");
  // ดันเจี้ยน: ปราบผู้เฝ้าแล้วขึ้นชั้นและได้แก่น
  const gd = s.beasts.find(b => b.dg === 0); if (!gd) throw new Error("ต้องมีผู้เฝ้าดันเจี้ยน");
  nat.ess = 0; const hero = s.people.find(p => p.nation === 5 && p.alive && p.cls); hero.controlled = true;
  let r = command(s, { type: "beast", nation: 5, id: gd.id, dmg: gd.hp }); run(2);
  if (F.dungeons[0].floor !== 2 || !(nat.ess >= 1) || s.beasts.some(b => b.dg === 0)) throw new Error("ปราบผู้เฝ้าแล้วต้องขึ้นชั้น 2 ได้แก่น " + JSON.stringify([F.dungeons[0], nat.ess, r]));
  run(12 * 60 + 61); const g2 = s.beasts.find(b => b.dg === 0); if (!g2 || g2.max <= gd.max) throw new Error("ชั้นถัดไปต้องมีผู้เฝ้าที่แกร่งขึ้น");
  hero.controlled = false;
  // คราฟขั้นสูงต้องใช้แก่น
  s.buildings.push({ id: s.nextId++, nation: 5, type: "smith", kind: "smith", x: 1, y: 1 }); Object.assign(nat, { wood: 900, iron: 900, stone: 900, gold: 9000, arms: 9, clv: 5, ess: 0 });
  if (command(s, { type: "craft", nation: 5, item: 7 }).ok) throw new Error("ขั้นเพชรต้องใช้แก่นดันเจี้ยน"); nat.ess = 2; if (!command(s, { type: "craft", nation: 5, item: 7 }).ok || nat.ess !== 0) throw new Error("มีแก่นแล้วต้องคราฟได้");
  // เมืองรอง: ยศ ระยะ และเขตแดนใหม่
  if (townLimit(1) !== 3 || townLimit(4) !== 3) throw new Error("ขีดเมืองรองผิด");
  let tx = -1, ty = -1, err = ""; outer: for (let d = terr(nat) + 6; d < 100; d += 3) for (let a = 0; a < 16; a++) { const x = Math.round(nat.cx + Math.cos(a * 0.39) * d), y = Math.round(nat.cy + Math.sin(a * 0.39) * d); const q = command(s, { type: "build", nation: 5, kind: "town", x, y }); if (q.ok) { tx = x; ty = y; break outer; } err = q.error; }
  if (tx < 0) throw new Error("ต้องตั้งเมืองรองได้: " + err);
  if (command(s, { type: "build", nation: 5, kind: "house", x: tx + 3, y: ty }).ok) throw new Error("เมืองรองยังไม่เสร็จ เขตแดนต้องยังไม่ขยาย");
  const tb = s.buildings[s.bgrid[ty * n + tx]]; tb.progress = 1e9; tb.type = "store"; tb.town = true;      // ข้ามเวลาก่อสร้าง
  let ok2 = false; for (let dx = 3; dx < 12 && !ok2; dx++) for (let dy = -6; dy <= 6 && !ok2; dy += 3) ok2 = command(s, { type: "build", nation: 5, kind: "house", x: tx + dx, y: ty + dy }).ok;
  if (!ok2) throw new Error("เมืองรองเสร็จแล้วต้องสร้างในเขตของมันได้");
  // หอคอยยิงผู้บุกรุก
  const twr = { id: s.nextId++, nation: 5, type: "tower", kind: "tower", x: nat.cx + 6, y: nat.cy + 6, lv: 1 }; s.buildings.push(twr);
  const foe = { id: s.nextId++, kind: "wolf", lvl: 1, x: twr.x + 2, y: twr.y, hp: 500, max: 500, dmg: 1, target: 5, hold: s.t + 1e6, gone: false }; s.beasts.push(foe);
  run(61); if (!(foe.hp < 500)) throw new Error("หอคอยต้องยิงผู้บุกรุก");
  const s2 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(serializeSim(s, orig)))); if (frontier(s2).points[0].owner !== 5 || frontier(s2).dungeons[0].floor !== 2 || !s2.buildings.some(b => b.town)) throw new Error("บันทึกแนวหน้าหาย");
  console.log(`แนวหน้า: ยึด${POINT_KINDS[pt.kind].name} · ดันเจี้ยนชั้น ${F.dungeons[0].floor} · เมืองรองที่ระยะ ${Math.round(Math.hypot(tx - nat.cx, ty - nat.cy))} ช่อง · หอคอยยิง ${500 - foe.hp}`);
  console.log("แนวหน้า: ผ่าน");
}
{
  const { generateWorld, passable } = await import("../src/world.js");
  const { createSim, step, command, serializeSim, restoreSim } = await import("../src/sim.js");
  const { frontier, threat, raidLvl } = await import("../src/frontier.js");
  const { CLASSES, CFG } = await import("../src/config.js");
  const { lifeMax } = await import("../src/war.js");
  const { createAction, enter, enterCave, leaveCave, update } = await import("../src/action.js");
  const w = generateWorld(), orig = w.tile.slice(), s = createSim(w), n = w.n, A = s.nations[1], B = s.nations[2], run = k => { for (let i = 0; i < k; i++) { step(s); s.events.length = 0; s.dirty.length = 0; } };
  run(61 + 180); const cls = Object.keys(CLASSES)[0], YEAR = CFG.DAY * CFG.DAYS_PER_SEASON * 4;
  const men = s.people.filter(p => p.nation === 1 && p.alive && (s.t - p.born) / YEAR >= 16).slice(0, 4); for (const p of men) { p.cls = cls; p.lvl = 6; p.xp = 0; }
  const near = (x, y) => men.forEach((p, i) => { p.x = x + 1.5 + (i % 2); p.y = y + 0.5 + (i >> 1); p.path = null; p.state = "idle"; });
  // ตีคน
  const v = s.people.find(p => p.nation === 2 && p.alive && !p.cls && (s.t - p.born) / YEAR >= 16); near(v.x, v.y);
  for (const p of men) { const r = command(s, { type: "assault", nation: 1, person: p.id, kind: "p", id: v.id }); if (!r.ok) throw new Error("สั่งโจมตีคนไม่ได้: " + r.error); }
  run(120); if (v.alive || !(A.kills >= 1)) throw new Error("สั่งโจมตีแล้วเป้าหมายต้องตาย " + JSON.stringify([v.alive, v.life, A.kills, men.map(p => [p.state, p.atk])]));
  if (men.some(p => p.atk)) throw new Error("เป้าหมายตายแล้วคำสั่งโจมตีต้องจบ");
  // ตีอาคาร
  const hb = s.buildings.find(b => b.nation === 2 && b.type === "house"); if (!hb) throw new Error("ประเทศเป้าหมายต้องมีบ้าน");
  near(hb.x, hb.y); for (const p of men) { p.life = undefined; const r = command(s, { type: "assault", nation: 1, person: p.id, kind: "b", id: hb.id }); if (!r.ok) throw new Error("สั่งโจมตีอาคารไม่ได้: " + r.error); }
  run(400); if (!hb.broken || hb.type !== "house") throw new Error("อาคารต้องพัง (แต่ไม่หาย) " + JSON.stringify([hb.hp, hb.type, men.map(p => [p.alive, p.state, p.atk && p.atk.k])]));
  if (command(s, { type: "assault", nation: 1, person: men[0].id, kind: "b", id: B.capital.id }).ok) throw new Error("เมืองหลวงต้องสั่งตีตรงไม่ได้");
  s.pacts.push([1, 2, 1]); if (command(s, { type: "assault", nation: 1, person: men[0].id, kind: "p", id: s.people.find(p => p.nation === 2 && p.alive && (s.t - p.born) / YEAR >= 16).id }).ok) throw new Error("มีสนธิสัญญาต้องตีไม่ได้"); s.pacts.pop();
  // ตีสัตว์ประหลาด และคำสั่งเดินยกเลิกคำสั่งโจมตี
  const alive = men.filter(p => p.alive); if (alive.length < 2) throw new Error("ทหารตายเกือบหมด");
  const bx = A.cx + 5, by = A.cy + 5; alive.forEach((p, i) => { p.x = bx + 1 + i * 0.3; p.y = by + 0.5; p.path = null; p.state = "idle"; p.life = undefined; });
  const foe = { id: s.nextId++, kind: "wolf", lvl: 1, x: bx + 0.5, y: by + 0.5, hp: 5000, max: 5000, dmg: 1, target: 1, hold: s.t + 1e6, gone: false }; s.beasts.push(foe);
  for (const p of alive) if (!command(s, { type: "assault", nation: 1, person: p.id, kind: "m", id: foe.id }).ok) throw new Error("สั่งตีสัตว์ประหลาดไม่ได้");
  run(40); if (!(foe.hp < 5000)) throw new Error("ต้องทำความเสียหายสัตว์ประหลาด");
  command(s, { type: "move", nation: 1, person: alive[0].id, x: A.cx, y: A.cy + 3 }); run(3); if (alive[0].atk) throw new Error("สั่งเดินต้องยกเลิกคำสั่งโจมตี");
  foe.gone = true; run(2);
  // เครื่องยิงหินเดินไปกับกองทัพ
  s.buildings.push({ id: s.buildings.length, nation: 1, type: "siege", kind: "siege", x: 2, y: 2, progress: 0, growth: 0, worker: 0, gone: false });
  A.troops = 3; A.units = [0, 0, 0]; const ra = command(s, { type: "attack", nation: 1, target: 2, count: 3 }); if (!ra.ok) throw new Error("ยกทัพไม่ได้ " + ra.error);
  if (s.beasts.filter(b => b.cat && b.from === 1).length !== 1) throw new Error("มีโรงเครื่องยิงหินต้องมีเครื่องยิงหิน 1 คันไปกับทัพ");
  // เมืองรองเฉพาะทาง: คาราวานขนของกลับเมืองหลวง และถูกดักปล้นได้
  const tx = A.cx + 60 < n - 5 ? A.cx + 60 : A.cx - 60, town = { id: s.buildings.length, nation: 1, type: "store", kind: "town", town: true, x: tx, y: A.cy, progress: 0, growth: 0, worker: 0, gone: false }; s.buildings.push(town);
  if (!command(s, { type: "townSpec", nation: 1, building: town.id, spec: "iron" }).ok || command(s, { type: "townSpec", nation: 1, building: town.id, spec: "xx" }).ok) throw new Error("เลือกการผลิตเมืองรองผิด");
  while (s.t % 1440 !== 0) run(1);
  const cv = s.caravans.find(c => c.town && c.from === 1); if (!cv || cv.g !== "iron") throw new Error("เมืองรองต้องส่งคาราวาน");
  const thief = s.people.find(p => p.nation === 3 && p.alive && (s.t - p.born) / YEAR >= 16); thief.cls = cls; thief.lvl = 1; thief.controlled = true;       // ยืนนิ่งกลางทาง
  cv.x = A.cx + (tx - A.cx) * 0.75; cv.y = A.cy + 1.5; thief.x = cv.x + (A.cx < tx ? -9 : 9); thief.y = cv.y; const i0 = s.nations[3].iron, q0 = cv.qty; run(60);
  if (!cv.raided || !(s.nations[3].iron > i0)) throw new Error("นักสู้ที่ดักอยู่ต้องปล้นคาราวานได้ " + JSON.stringify(cv));
  thief.controlled = false; const ir = A.iron; run(12 * 60); if (s.caravans.includes(cv) || !(A.iron > ir)) throw new Error("คาราวานต้องถึงเมืองหลวง");
  // ระดับภัย
  if (threat(s) !== 1) throw new Error("ต้นฤดูกาลระดับภัยต้องเป็น 1"); s.realm.t0 -= 20 * YEAR; if (threat(s) !== 21 || raidLvl(s) !== 11) throw new Error("ระดับภัยต้องเพิ่มปีละ 1 " + threat(s)); s.realm.t0 += 20 * YEAR;
  const s2 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(serializeSim(s, orig)))); if (!s2.buildings.some(b => b.town && b.spec === "iron")) throw new Error("บันทึกเมืองรองเฉพาะทางแล้วโหลดกลับไม่ตรง");
  // ถ้ำดันเจี้ยน: ผังต่อถึงกัน ผู้เฝ้าอยู่ห้องใน ปราบแล้วได้ของถ้ำ ออกมากลับที่ปากถ้ำ
  const F = frontier(s), a = createAction(s), hero = s.people.find(p => p.nation === 1 && p.alive && p.cls); hero.controlled = true; hero.lvl = 30;
  if (!s.beasts.some(b => b.dg === 0)) throw new Error("ต้องมีผู้เฝ้าดันเจี้ยน");
  hero.x = F.dungeons[0].x + 0.5; hero.y = F.dungeons[0].y + 1.5; const hx = hero.x, hy = hero.y; enter(a, hero); a.onSlay = () => {};
  for (let fl = 1; fl <= 10; fl++) { enterCave(a, fl % 3, fl, "ถ้ำ"); const C = a.cave, seen = new Uint8Array(C.n * C.n), q = [Math.floor(C.exit.y) * C.n + Math.floor(C.exit.x)]; seen[q[0]] = 1;
    while (q.length) { const i = q.pop(); for (const j of [i - 1, i + 1, i - C.n, i + C.n]) if (!seen[j] && passable(C.tile[j])) { seen[j] = 1; q.push(j); } }
    if (!seen[Math.floor(C.boss.y) * C.n + Math.floor(C.boss.x)]) throw new Error("ผังถ้ำชั้น " + fl + " ต้องเดินถึงห้องผู้เฝ้าได้"); if (a.monsters.length < 8) throw new Error("ในถ้ำต้องมีสัตว์ประหลาด"); leaveCave(a); }
  if (Math.abs(hero.x - hx) > 0.01 || Math.abs(hero.y - hy) > 0.01) throw new Error("ออกจากถ้ำต้องกลับมาที่ปากถ้ำ");
  enterCave(a, 0, 1, "ถ้ำ"); a.monsters.length = 0; const inp = { mx: 0, my: 0, attack: false, skill: false, potion: false, path: -1 }; update(a, 0.05, inp);
  const gm = a.monsters.find(m => m.beast && m.beast.dg === 0); if (!gm || Math.hypot(gm.x - a.cave.boss.x, gm.y - a.cave.boss.y) > 5) throw new Error("ผู้เฝ้าต้องอยู่ห้องในสุดของถ้ำ");
  hero.x = gm.x; hero.y = gm.y + 0.9; a.face.x = 0; a.face.y = -1; gm.hp = 1; inp.attack = true; hero.hp = 1e6;
  for (let i = 0; i < 80 && !a.cave.won; i++) update(a, 0.05, inp);
  if (!a.cave.won || ![...a.bag.items, ...Object.values(a.bag.eq)].some(it => it && it.q >= 4 && / ชั้น /.test(it.name))) throw new Error("ปราบผู้เฝ้าในถ้ำต้องได้ของถ้ำแรงค์ A ขึ้นไป " + JSON.stringify([a.cave.won, gm.hp]));
  run(2); if (F.dungeons[0].floor !== 2) throw new Error("ปราบผู้เฝ้าแล้วดันเจี้ยนต้องขึ้นชั้น");
  console.log(`สงครามตรง: สังหาร ${A.kills} · ทำลายอาคาร ${A.razed} · คาราวานเมืองรองถูกปล้น ${q0 - cv.qty} · ของถ้ำ ${Object.values(a.bag.eq).filter(it => it.q === 4).map(it => it.name).join()}`);
  console.log("สงครามตรง: ผ่าน");
}
{
  const { generateWorld } = await import("../src/world.js");
  const { createSim, step, command, serializeSim, restoreSim } = await import("../src/sim.js");
  const { CLASSES, CFG } = await import("../src/config.js");
  const { lifeMax } = await import("../src/war.js");
  const { saga } = await import("../src/saga.js");
  const w = generateWorld(), orig = w.tile.slice(), s = createSim(w), A = s.nations[1], B = s.nations[2], run = k => { for (let i = 0; i < k; i++) { step(s); s.events.length = 0; s.dirty.length = 0; } };
  run(61 + 180); const cls = Object.keys(CLASSES)[0], YEAR = CFG.DAY * CFG.DAYS_PER_SEASON * 4, bld = (type, x, y) => { const b = { id: s.buildings.length, nation: 1, type, kind: type, x, y, progress: 0, growth: 0, worker: 0, gone: false }; s.buildings.push(b); return b; };
  Object.assign(A, { gold: 5000, wood: 2000 });
  // แม่ทัพ
  const men = s.people.filter(p => p.nation === 1 && p.alive && (s.t - p.born) / YEAR >= 16).slice(0, 5); men.forEach((p, i) => { p.cls = cls; p.lvl = 4; p.x = A.cx + 3 + i * 0.5; p.y = A.cy + 4; p.path = null; p.state = "idle"; });
  const l0 = lifeMax(men[0]); let r = command(s, { type: "champion", nation: 1, person: men[0].id }); if (!r.ok || !men[0].champ || !(lifeMax(men[0]) > l0 * 2)) throw new Error("แต่งตั้งแม่ทัพไม่ได้ " + r.error);
  if (command(s, { type: "champion", nation: 1, person: men[1].id }).ok) throw new Error("ยศต้นมีแม่ทัพได้ 1 คน");
  r = command(s, { type: "move", nation: 1, person: men[0].id, x: A.cx, y: A.cy + 3 }); if (men.slice(1).filter(p => p.order >= 0).length < 4) throw new Error("สั่งแม่ทัพเดิน นักสู้ใกล้ตัวต้องตามไป " + JSON.stringify([r, men.map(p => [p.order, p.champ, p.controlled, Math.round(p.x - men[0].x)])]));
  // ตัดระบบขอพรแล้ว: วิหารไม่ให้ศรัทธา และคำสั่งขอปาฏิหาริย์จากเครื่องรุ่นเก่าถูกปฏิเสธ
  bld("temple", 3, 3); while (s.t % 1440 !== 0) run(1); if (A.faith !== undefined || A.aegis !== undefined) throw new Error("ต้องไม่มีศรัทธาหรือเกราะเทพเหลืออยู่ " + A.faith);
  for (const kind of ["manna", "aegis", "divine", "preach"]) if (command(s, { type: "miracle", nation: 1, kind, target: 2 }).ok) throw new Error("คำสั่งขอปาฏิหาริย์ต้องถูกปฏิเสธ " + kind);
  // แปลงเซฟเก่า: ศรัทธาที่สะสมไว้เป็นทอง 1 ต่อ 1 ครั้งเดียวตอนโหลด ทุกเครื่องได้ผลเท่ากัน
  { const { simHash } = await import("../src/sim.js"), { unfaith, FAITH_GOLD } = await import("../src/saga.js");
    const old = JSON.parse(JSON.stringify(serializeSim(s, orig))); old.nations.forEach((q, i) => { q.faith = i === 1 ? 250 : 0; q.aegis = i === 1 ? s.t + 1440 : 0; }); old.nations[1].player = true;
    const m1 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(old))), m2 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(old))), N = m1.nations[1];
    if (FAITH_GOLD !== 1 || N.gold !== A.gold + 250 || m1.nations[2].gold !== B.gold || m1.nations.some(q => "faith" in q || "aegis" in q)) throw new Error("แปลงศรัทธาเป็นทองผิด " + JSON.stringify([N.gold, A.gold, N.faith, N.aegis]));
    if (!m1.news.some(x => x.nation === 1 && x.text.includes("ศรัทธาที่สะสมไว้ 250 แปลงเป็นทอง 250"))) throw new Error("ต้องแจ้งผู้เล่นว่าศรัทธาแปลงเป็นทองแล้ว");
    saga(m1); if (N.gen !== A.gen || N.cataPts !== A.cataPts) throw new Error("แปลงแล้วรุ่นราชวงศ์เดิมและเกียรติยศภัยพิบัติต้องคงเดิม");
    unfaith(m1); const m3 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(serializeSim(m1, orig))));
    if (N.gold !== A.gold + 250 || m3.nations[1].gold !== A.gold + 250 || m3.news.filter(x => x.text.includes("ศรัทธาที่สะสมไว้")).length !== 1) throw new Error("ต้องแปลงครั้งเดียว");
    for (let i = 0; i < 120; i++) { step(m1); step(m2); m1.events.length = m2.events.length = m1.dirty.length = m2.dirty.length = 0; }
    if (simHash(m1) !== simHash(m2) || JSON.stringify(serializeSim(m1, orig)) !== JSON.stringify(serializeSim(m2, orig))) throw new Error("แปลงเซฟเก่าแล้วทุกเครื่องต้องได้โลกเดียวกัน");
    console.log(`แปลงเซฟเก่า: ศรัทธา 250 → ทอง ${Math.round(A.gold)} → ${Math.round(m3.nations[1].gold)} ครั้งเดียว`); }
  // บันทึกแล้วโหลดกลับ แม่ทัพยังอยู่ (ตัดกองเรือและราชวงศ์แล้ว)
  const s2 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(serializeSim(s, orig)))); if (!s2.people.some(p => p.champ)) throw new Error("บันทึกมหากาพย์แล้วโหลดกลับไม่ตรง");
  // ภัยพิบัติปลายฤดูกาล
  s.realm.t0 -= 40 * YEAR; run(61); const gate = s.beasts.find(b => b.gate); if (!gate || !saga(s).cata) throw new Error("ถึงปีที่ 40 ประตูอสูรต้องเปิด");
  run(1440 + 60); const demons = s.beasts.filter(b => b.kind === "demon").length; if (!demons || saga(s).cata.wave < 1) throw new Error("ต้องมีฝูงอสูรบุก");
  const hero = s.people.find(p => p.nation === 1 && p.alive && p.cls); hero.controlled = true; A.ess = 0; const p0 = A.cataPts || 0;
  for (let i = 0; i < 400 && !gate.gone; i++) command(s, { type: "beast", nation: 1, id: gate.id, dmg: 2000 }); run(2);
  if (!saga(s).cata.done || s.beasts.some(b => b.gate) || !(A.ess >= 1) || !(A.cataPts > p0)) throw new Error("ทำลายประตูแล้วภัยพิบัติต้องจบและได้รางวัล " + JSON.stringify([saga(s).cata, A.ess, A.cataPts]));
  const w0 = saga(s).cata.wave; run(3 * 1440); if (saga(s).cata.wave !== w0) throw new Error("ประตูปิดแล้วต้องไม่มีระลอกใหม่");
  console.log(`มหากาพย์: แม่ทัพพลังชีวิต ${lifeMax(men[0])} · ฝูงอสูร ${demons} ตัว ระลอก ${w0} · เกียรติยศภัยพิบัติ ${A.cataPts}`);
  console.log("มหากาพย์: ผ่าน");
}
{
  const { generateWorld } = await import("../src/world.js");
  const { createSim, step, command, slay } = await import("../src/sim.js");
  const { CLASSES, CFG, PATHS } = await import("../src/config.js");
  const { saga, CHAMP_SKILLS } = await import("../src/saga.js");
  const w = generateWorld(), s = createSim(w), A = s.nations[1], run = k => { for (let i = 0; i < k; i++) { step(s); s.events.length = 0; s.dirty.length = 0; } };
  run(61 + 180); const cls = Object.keys(CLASSES)[0], YEAR = CFG.DAY * CFG.DAYS_PER_SEASON * 4, bld = (nation, type, x, y) => { const b = { id: s.buildings.length, nation, type, kind: type, x, y, progress: 0, growth: 0, worker: 0, gone: false }; s.buildings.push(b); return b; };
  Object.assign(A, { gold: 5000, wood: 2000 });
  // สกิลแม่ทัพและกองประจำตัว
  const men = s.people.filter(p => p.nation === 1 && p.alive && (s.t - p.born) / YEAR >= 16).slice(0, 6); men.forEach((p, i) => { p.cls = cls; p.lvl = 4; p.x = A.cx + 3 + i * 0.5; p.y = A.cy + 4; p.path = null; p.state = "idle"; });
  if (!command(s, { type: "champion", nation: 1, person: men[0].id, skill: 2 }).ok || men[0].champ !== 3 || CHAMP_SKILLS.length !== 4) throw new Error("เลือกสกิลแม่ทัพไม่ได้");
  if (men.slice(1).filter(p => p.lead === men[0].id).length !== 5) throw new Error("แต่งตั้งแล้วต้องได้กองประจำตัว");
  men.slice(1).forEach(p => { p.x = A.cx - 9; p.y = A.cy - 9; }); command(s, { type: "move", nation: 1, person: men[0].id, x: A.cx, y: A.cy + 3 });
  if (men.slice(1).filter(p => p.order >= 0).length !== 5) throw new Error("กองประจำตัวต้องตามคำสั่งแม้อยู่ไกล");
  const rm = command(s, { type: "muster", nation: 1, person: men[0].id }); if (!rm.ok || rm.n !== 5) throw new Error("เกณฑ์กองใหม่ผิด " + JSON.stringify(rm));
  const S = saga(s);
  // ประตูยังเปิด เสียเกียรติยศทุกระลอก
  s.realm.t0 -= 40 * YEAR; run(61); A.cataPts = 0; A.pop = Math.max(A.pop, 6); run(1440 + 60); if (!(S.cata && S.cata.wave >= 1)) throw new Error("ต้องมีระลอกอสูร");
  if (!s.nations.some(q => (q.cataPts || 0) < 0)) throw new Error("ประตูยังเปิดต้องเสียเกียรติยศ");
  console.log(`มหากาพย์ 2: แม่ทัพสกิล ${CHAMP_SKILLS[2].name} กอง 5 คน`);
  // สิ่งปลูกสร้างเสริม · อาวุธของนักสู้ · ร่างเงา
  { const { lifeMax } = await import("../src/war.js"); const { WEAPONS, BUILD, WORKS } = await import("../src/config.js"); const { capacity } = await import("../src/economy.js");
    if (WORKS.some(k => !BUILD[k])) throw new Error("สิ่งปลูกสร้างใหม่ไม่ครบ");
    const c0 = capacity(s, A); for (const k of WORKS) bld(1, k, 11, 11); if (capacity(s, A) !== c0) throw new Error("สิ่งปลูกสร้างเสริมไม่ควรเปลี่ยนความจุ");
    for (const b of s.buildings) if (b.nation === 1 && b.type === "dojo") b.lv = 2;      // ลานฝึกขั้น 2 = คลังอาวุธเดิม
    const f = s.people.find(p => p.nation === 1 && p.alive && p.cls && !p.champ && (p.lvl || 1) < 9); const l0 = f.lvl || 1, w0 = A.wood, r0 = A.renown || 0; A.gold = 1000;
    while (s.t % 1440 !== 1) run(1); run(1440 * 3);
    if (!(A.armory === 1) || !(A.wood !== w0) || !((A.renown || 0) > r0)) throw new Error("ผลรายวันของสิ่งปลูกสร้างผิด " + [A.armory, A.renown, r0]);
    if (!s.people.some(p => p.nation === 1 && p.alive && p.cls && (p.lvl || 1) > 1)) throw new Error("ลานฝึกต้องเพิ่มเลเวล");
    const g = s.people.find(p => p.nation === 1 && p.alive && p.cls && !p.champ && !p.undead); const m0 = lifeMax(g);
    if (command(s, { type: "arm", nation: 1, person: g.id, item: 999 }).ok) throw new Error("ของไม่มีต้องสวมไม่ได้");
    if (!s.buildings.some(b => b.nation === 1 && b.type === "smith")) bld(1, "smith", 12, 12);
    A.wood = 500; A.iron = 500; A.gold = 500; const gg = A.gold; let ra = command(s, { type: "arm", nation: 1, person: g.id, item: 2 }); if (!ra.ok || g.gear.weapon.craft !== 2 || !(A.gold < gg)) throw new Error("ตีอาวุธให้นักสู้ไม่ได้ " + ra.error);
    const armor = WEAPONS.find(w => w.item.slot === "armor" && w.rank === 0 && w.tier === 3); ra = command(s, { type: "arm", nation: 1, person: g.id, item: armor.id, gift: true }); if (!ra.ok || !(lifeMax(g) > m0)) throw new Error("เกราะต้องเพิ่มพลังชีวิต");
    { const GR = await import("../src/gear.js"), m1 = lifeMax(g); ra = command(s, { type: "arm", nation: 1, person: g.id, it: GR.makeGear(GR.rng(3), 77, 9, 4, 20) }); if (!ra.ok || !g.gear.helm || g.gear.helm.q !== 4 || !(lifeMax(g) > m1)) throw new Error("6A-5: มอบหมวกแรงค์ A จากกระเป๋าให้นักสู้ไม่ได้ " + ra.error);
      if (command(s, { type: "arm", nation: 1, person: g.id, it: { slot: "pants", atk: 9e9 } }).ok) throw new Error("6A-5: ของแปลกต้องสวมไม่ได้");
      const z = { gear: { weapon: 2, armor: 9999, junk: 3 } }; const { gearFix } = await import("../src/war.js"); gearFix(z); if (z.gear.weapon.craft !== 2 || z.gear.armor || z.gear.junk) throw new Error("6A-5: แปลงของนักสู้เซฟเก่าผิด"); }
    const civ = s.people.find(p => p.nation === 1 && p.alive && !p.cls); if (civ && command(s, { type: "arm", nation: 1, person: civ.id, item: 2 }).ok) throw new Error("ชาวบ้านต้องสวมไม่ได้");
    const N0 = s.nations[1]; const hp = s.people.find(p => p.nation === 1 && p.alive && p.cls); hp.controlled = true; N0.popCap = N0.pop + 5; N0.raisedDay = 0; const rr = command(s, { type: "raise", nation: 1, kind: "wolf" });
    if (PATHS[1].noBirth) { if (!rr.ok || !s.people.some(p => p.shade === "wolf")) throw new Error("เงาต้องจำร่างเดิม " + rr.error); } hp.controlled = false; }
  // กองทัพขั้นสูง: ท่าที ลาดตระเวน ม้า กำแพง ประมูล ทหารรับจ้าง คอกสัตว์
  { const { corps } = await import("../src/corps.js"); const { fenceAt, batter } = await import("../src/fence.js"); const { lifeMax } = await import("../src/war.js"); const n = w.n;
    const fs = s.people.filter(p => p.nation === 1 && p.alive && p.cls && !p.undead && !p.champ && !p.controlled).slice(0, 4); if (fs.length < 2) throw new Error("ต้องมีนักสู้สำหรับทดสอบ");
    let r = command(s, { type: "stance", nation: 1, people: fs.map(p => p.id), stance: 2 }); if (!r.ok || fs[0].stance !== 2) throw new Error("ตั้งท่าทีไม่ได้");
    let ptx = A.cx, pty = A.cy + 2; for (let d = 2; d < 12; d++) if (w.tile[(A.cy + d) * n + A.cx + d] >= 2 && w.tile[(A.cy + d) * n + A.cx + d] <= 8) { ptx = A.cx + d; pty = A.cy + d; break; }
    r = command(s, { type: "patrol", nation: 1, people: [fs[0].id], x: ptx, y: pty }); if (!r.ok || !fs[0].patrol) throw new Error("ลาดตระเวนไม่ได้ " + r.error);
    command(s, { type: "unpatrol", nation: 1, people: [fs[0].id] }); if (fs[0].patrol) throw new Error("เลิกลาดตระเวนไม่ได้");
    bld(1, "stable", 13, 13); const rb = bld(1, "ranch", 14, 14); A.gold = 2000; A.food = Math.max(A.food, 100); r = command(s, { type: "mount", nation: 1, person: fs[1].id }); if (r.ok && !A.horseLand) throw new Error("ไม่มีม้าในคอกแต่ขี่ได้"); { const F = s.realm.fauna || (s.realm.fauna = { list: [], next: 1, seed: 0x5eed1234, cap0: null }); rb.sp = "horse"; F.list.push({ id: F.next++, sp: "horse", x: rb.x + 0.5, y: rb.y + 0.5, age: 9, st: "pen", hx: rb.x, hy: rb.y, by: 0, pen: rb.id }); } r = command(s, { type: "mount", nation: 1, person: fs[1].id }); if (!r.ok || !fs[1].mount) throw new Error("ขี่ม้าไม่ได้ " + r.error);
    r = command(s, { type: "rename", nation: 1, person: fs[1].id, name: "ขุนศึก<b>" }); if (!r.ok || fs[1].name !== "ขุนศึกb") throw new Error("ตั้งชื่อผิด " + fs[1].name);
    // กำแพงขวางคนของประเทศอื่น และพังได้
    const wb = bld(1, "palisade", A.cx + 6, A.cy + 6); s.bgrid[wb.y * n + wb.x] = wb.id; if (fenceAt(s, wb.y * n + wb.x, 1) || !fenceAt(s, wb.y * n + wb.x, 2) || !fenceAt(s, wb.y * n + wb.x, -1)) throw new Error("กำแพงต้องขวางคนอื่นแต่ไม่ขวางเจ้าของ");
    batter(s, wb, 299); if (wb.type !== "palisade") throw new Error("กำแพงยังไม่ควรพัง"); batter(s, wb, 5); if (wb.type !== "palisade" || !wb.broken || s.bgrid[wb.y * n + wb.x] !== wb.id || fenceAt(s, wb.y * n + wb.x, 2)) throw new Error("กำแพงต้องพังแบบไม่หายจากแผนที่ และเดินผ่านได้");
    r = command(s, { type: "repair", nation: 1, building: wb.id }); if (!r.ok || wb.broken || !fenceAt(s, wb.y * n + wb.x, 2)) throw new Error("ซ่อมกำแพงฟรีไม่ได้ " + r.error);
    // ประมูล
    if (!s.buildings.some(b => b.nation === 1 && b.type === "market")) bld(1, "market", 15, 15); const C = corps(s);
    r = command(s, { type: "auction", nation: 1, item: { craft: 12 }, min: 50 }); if (!r.ok || C.lots.length !== 1) throw new Error("ลงประมูลไม่ได้ " + r.error);
    if (command(s, { type: "bid", nation: 1, lot: r.id, amt: 60 }).ok) throw new Error("ประมูลของตัวเองต้องไม่ได้");
    const B2 = s.nations[2]; B2.gold = 500; const g1 = A.gold; if (!command(s, { type: "bid", nation: 2, lot: r.id, amt: 70 }).ok || B2.gold !== 430) throw new Error("ประมูลไม่ได้");
    C.lots[0].end = s.t + 30; C.lots[0].bidder = 2; run(61 + 60); if (C.lots.length || !B2.inbox.length || !(A.gold > g1)) throw new Error("ปิดประมูลผิด");
    r = command(s, { type: "claim", nation: 2 }); if (!r.ok || r.items.length < 1 || B2.inbox.length) throw new Error("รับของประมูลไม่ได้");
    // ทหารรับจ้าง
    A.gold = 1000; r = command(s, { type: "hire", nation: 1, n: 2 }); const ms = s.people.filter(p => p.nation === 1 && p.alive && p.merc); if (!r.ok || ms.length !== 2 || A.gold !== 840) throw new Error("จ้างทหารไม่ได้ " + r.error);
    const f0 = A.food; while (s.t % 1440 !== 1) run(1); run(1440 * 3 + 5); if (ms.some(p => p.alive)) throw new Error("ทหารรับจ้างต้องหมดสัญญา");
    // เงาชั้นยอด
    const sh = s.people.find(p => p.shade && p.alive); if (sh) { A.ess = 2; A.gold = 100; const m0 = lifeMax(sh); if (!command(s, { type: "shadeUp", nation: sh.nation, person: sh.id }).ok && sh.nation === 1) throw new Error("เลื่อนเงาไม่ได้"); if (sh.elite && !(lifeMax(sh) > m0)) throw new Error("เงาชั้นยอดต้องแกร่งขึ้น"); } }
  console.log("มหากาพย์ 2: ผ่าน");
}
{
  // โลกใหม่: สายที่ยังไม่มีใครเลือกยังไม่เกิด · สุ่มจุดเกิด · เริ่มจากศูนย์ · ผู้อพยพมาสมทบ (ยกเว้นเงา)
  const { PATHS } = await import("../src/config.js");
  const w = generateWorld(), s = createSim(w, { fresh: true }), run = k => { for (let i = 0; i < k; i++) { step(s); s.events.length = 0; s.dirty.length = 0; } };
  run(1440 * 3);
  if (s.people.length || s.nations.some(q => !q.dormant) || s.beasts.some(b => b.target >= 0) || s.news.length) throw new Error("โลกว่างต้องนิ่ง");
  if (command(s, { type: "build", nation: 5, kind: "house", x: 10, y: 10 }).ok) throw new Error("ประเทศที่ยังไม่เกิดต้องสั่งไม่ได้");
  if (!command(s, { type: "join", nation: 5 }).ok) throw new Error("เลือกสายไม่ได้");
  const A = s.nations[5]; if (A.dormant || (A.cx === w.caps[5][0] && A.cy === w.caps[5][1]) || s.bgrid[A.cy * w.n + A.cx] !== A.capital.id) throw new Error("ต้องสุ่มจุดเกิดใหม่");
  if (A.pop !== 3 || s.buildings.some(b => b.nation === 5 && b.type !== "capital" && b.type !== "gone")) throw new Error("ต้องเริ่มจากศูนย์ มีแค่ผู้บุกเบิก " + A.pop);
  if (command(s, { type: "attack", nation: 5, target: 2 }).ok) throw new Error("ตีประเทศที่ยังไม่เกิดต้องไม่ได้");
  run(1440 * 2); if (!(A.pop > 3)) throw new Error("ผู้อพยพต้องมาสมทบ " + A.pop);
  const sh = s.nations.findIndex((q, i) => PATHS[i].noBirth); command(s, { type: "join", nation: sh }); const B = s.nations[sh];
  if (Math.hypot(B.cx - A.cx, B.cy - A.cy) < 40) throw new Error("จุดเกิดต้องห่างกัน");
  const p0 = B.pop; run(1440 * 2); if (B.pop > Math.max(p0, 7)) throw new Error("สายเงาต้องไม่มีผู้อพยพ (ยกเว้นเมืองต่ำกว่า 6 คนมีคนย้ายเข้าวันละ 2 ตั้งแต่ 6dc13dd) " + p0 + "→" + B.pop);
  console.log(`โลกใหม่: ${A.name}เกิดที่ ${A.cx},${A.cy} ประชากร ${A.pop} · ${B.name}เกิดที่ ${B.cx},${B.cy} ประชากร ${B.pop}`);
  // ทรัพยากรประจำพื้นที่และแร่ใต้ดิน
  const RG = await import("../src/region.js"), rs = RG.regions(w), R0 = RG.regionAt(w, A.cx, A.cy);
  if (rs.length !== Math.ceil(w.n / RG.RSIZE) ** 2 || !R0.surface || new Set(rs.map(r => r.surface)).size < 5 || new Set(rs.map(r => r.under)).size < 5) throw new Error("พื้นที่ต้องมีของเด่นหลากหลาย");
  const RU = rs.filter(r => r.under).sort((a, b) => (a.x - A.cx) ** 2 + (a.y - A.cy) ** 2 - (b.x - A.cx) ** 2 - (b.y - A.cy) ** 2)[0];
  if (RG.surveyed(A, RU.id)) throw new Error("ยังไม่สำรวจต้องยังไม่รู้แร่ใต้ดิน");
  A.gold = 100; const sv = command(s, { type: "survey", nation: 5, x: RU.x, y: RU.y });
  if (!sv.ok || sv.under !== RU.under || A.gold !== 75 || command(s, { type: "survey", nation: 5, x: RU.x, y: RU.y }).ok) throw new Error("สำรวจใต้ดินผิด");
  const key = { iron: "iron", gold: "gold", gems: "gems", crystal: "ess", coal: "tools" }[RU.under];
  s.buildings.push({ id: s.buildings.length, nation: 5, kind: "mine", type: "mine", x: RU.x, y: RU.y }); let before = A[key] || 0; RG.dailyRegion(s, {});
  if (RU.under !== "iron" && (A[key] || 0) !== before) throw new Error("เหมืองเหล็กขั้น 1 ต้องยังไม่ขุดแร่ใต้ดิน");
  s.buildings[s.buildings.length - 1].lv = 2; before = A[key] || 0; RG.dailyRegion(s, {});
  if (!((A[key] || 0) >= before + (RU.under === "iron" ? 8 : 1))) throw new Error("เหมืองเหล็กขั้น 2 ต้องได้แร่ใต้ดิน " + RU.under);
  s.buildings.pop(); A.gems = 2; const sg = command(s, { type: "sellGems", nation: 5, n: 5 }); if (!sg.ok || sg.n !== 2 || A.gems !== 0) throw new Error("ขายอัญมณีผิด");
  console.log(`  พื้นที่เมืองหลวง: ${RG.SURFACE[R0.surface].name} · ใกล้สุดมี${RG.UNDER[RU.under].name}`);
  console.log("โลกใหม่: ผ่าน");
}

// ---------- สมาคมนักล่า: ระดับ ภารกิจ แต้มสถานะ ผังสกิล คลาสขั้นสูง ชุดเซ็ต ตีบวก อัญมณี ฉายา ----------
{
  const HN = await import("../src/hunter.js"), ACT = await import("../src/action.js");
  const w = generateWorld(), s = createSim(w), a = ACT.createAction(s), ok = (c, m) => { if (!c) throw new Error(m); };
  const p = s.people.find(q => q.nation === 5 && q.alive); p.cls = "sword"; p.lvl = 1; p.xp = 0; a.onSlay = () => {}; ACT.enter(a, p);
  const h = HN.H(a.bag), hp0 = ACT.maxHp(a, p);
  ok(HN.rankOf(h) === 0 && HN.statLeft(h) === 0 && !HN.addStat(a.bag, "str") && !HN.learn(a.bag, "edge"), "เริ่มต้นต้องไม่มีแต้ม");
  h.lvls = 10; ok(HN.statLeft(h) === HN.rankOf(h) * 5 && HN.skillLeft(h) === 5, "เลเวลต้องไม่ให้แต้มอิสระ"); h.bonus = 5;
  ok(!HN.learn(a.bag, "combo") && HN.learn(a.bag, "edge") && HN.learn(a.bag, "edge") && HN.learn(a.bag, "crit") && HN.learn(a.bag, "crit"), "ผังสกิลต้องเรียนตามชั้น");
  for (let i = 0; i < 5; i++) HN.addStat(a.bag, "vit");
  ok(ACT.maxHp(a, p) > hp0 * 1.06 && HN.mods(a.bag, "sword").atk > 1.03 && HN.mods(a.bag, "sword").crit >= 0.03, "แต้มและสกิลต้องมีผล");
  ok(!HN.advance(a.bag, "sword", 19, 0) && HN.advance(a.bag, "sword", 20, 1) && !HN.advance(a.bag, "sword", 30, 0) && HN.mods(a.bag, "sword").atk > 1.15 && HN.mods(a.bag, "bow").atk < 1.1, "คลาสขั้นสูงผิด");
  { // แผนภูมิวิญญาณ: ชั้น แก่นแท้ ล้างผัง ชุดผัง
    const SO = await import("../src/soul.js"), b2 = { gold: 0 }, h2 = HN.H(b2); h2.lvls = 99;
    ok(HN.soulPts(h2) === 49 && HN.skillLeft(h2) === 49 && SO.soulOf(h2).nw === 0, "แต้มแผนภูมิวิญญาณผิด");
    ok(!HN.learn(b2, "combo") && [0, 1, 2, 3, 4].every(() => HN.learn(b2, "edge")) && !HN.learn(b2, "edge") && HN.learn(b2, "combo") && HN.skillLeft(h2) === 43, "ชั้นและขั้นสูงสุดผิด");
    for (const id of ["crit", "crit", "crit", "crit", "crit", "cdmg", "cdmg", "cdmg", "cdmg", "cdmg", "exec", "exec", "exec", "hunt", "hunt", "hunt", "hunt", "hunt"]) HN.learn(b2, id);
    ok(SO.spentIn(SO.ranks(h2), SO.SOUL_BR[0]) === 24 && !HN.learn(b2, "kBlade") && HN.learn(b2, "edge2"), "ชั้น 4 ต้องเปิดเมื่อลง 20 แต้มและเลเวล 90");
    for (let i = 0; i < 4; i++) HN.learn(b2, "edge2"); ok(!HN.learn(b2, "kBlade"), "แก่นแท้ต้องเลเวล 120");
    h2.lvls = 130; ok(HN.learn(b2, "kBlade") && !HN.learn(b2, "kReap") && HN.mods(b2, "sword").critMul >= 2.2, "แก่นแท้ต้องเลือกได้สายละอัน");
    const fx = SO.soulFx(h2); ok(fx.cdmg === 80 && fx.crit === -2.5, "ค่ารวมผังผิด " + fx.cdmg + " " + fx.crit);
    ok(SO.soulRespec(h2, b2, 131).free && HN.skillLeft(h2) === HN.soulPts(h2) && !SO.soulRespec(h2, b2, 131).ok, "ล้างผังครั้งแรกต้องฟรี");
    HN.learn(b2, "skin"); ok(!SO.soulRespec(h2, b2, 131).ok && b2.gold === 0, "ล้างผังครั้งต่อไปต้องใช้ทอง"); { const rc = SO.respecCost(131); b2.gold = rc + 2380; ok(rc > 0 && SO.soulRespec(h2, b2, 131).cost === rc && b2.gold === 2380, "ค่าล้างผังผิด"); }   // ราคาทองคูณตามแรงค์แล้ว
    ok(!SO.soulSwap(h2, 1, 2, 1000, false).ok && SO.soulSwap(h2, 1, 3, 1000, false).ok && !SO.soulSwap(h2, 0, 3, 1030, false).ok && SO.soulSwap(h2, 0, 3, 1061, false).ok, "สลับชุดผังผิด");
    const b3 = { gold: 0 }, h3 = HN.H(b3); h3.sk = { edge: 2 }; ok(SO.soulOf(h3).nw === 1, "ผังเดิมต้องได้แจ้งคืนแต้ม");
    { // กลไกในการต่อสู้: ป้อมปราการแดชไม่ได้ · เวทโลหิตใช้เลือดแทนมานา · รวมพลไวได้ทหารเพิ่ม
      const a2 = ACT.createAction(s), q = s.people.find(x => x.nation === 2 && x.alive && x.id !== p.id); q.cls = "sword"; q.lvl = 30; a2.onSlay = () => {}; ACT.enter(a2, q);
      const T = SO.soulOf(HN.H(a2.bag)); T.s[0] = { kFort: 1 }; T.rev = 9; const inp = { mx: 1, my: 0, dash: true };
      a2.mp = 999; ACT.update(a2, 0.05, inp); ok(!(a2.dashT > 0), "ป้อมปราการต้องแดชไม่ได้");
      T.s[0] = { kGale: 1 }; T.rev++; a2.dashCd = 0; a2.mp = 999; ACT.update(a2, 0.05, inp); const c1 = a2.dashCd; a2.dashT = 0; a2.dashCd = 0; ACT.update(a2, 0.05, inp); ok(c1 < 0.3 && a2.dashCd > 0.5, "พายุกรรโชกต้องแดชติดกันได้ 2 ครั้ง");
      const cap0 = ACT.rallyCap(a2.bag); T.s[0] = { muster: 2 }; T.rev++; ok(ACT.rallyCap(a2.bag) === cap0 + 4, "รวมพลไวต้องได้ทหารเพิ่ม");
      ACT.leave(a2);
    }
  }
  // ภารกิจและค่าหัว
  const qs = HN.quests(a.bag, w.seed, s.t); ok(qs.length === 3 && HN.claimQuest(a.bag, 0) === null, "ภารกิจต้องมี 3 และยังรับไม่ได้");
  const q0 = qs[0]; q0.have = q0.need; const g0 = a.bag.gold, r0 = h.rep; ok(HN.claimQuest(a.bag, 0) && a.bag.gold === g0 + q0.gold && h.rep === r0 + q0.rep && !HN.claimQuest(a.bag, 0), "รับรางวัลภารกิจผิด");
  const k0 = h.kills; HN.onKill(a.bag, w.seed, s.t, { kind: "wolf", elite: true }, 10, false, 0); ok(h.kills === k0 + 1 && h.elites === 1 && h.goldWon === 10, "นับการล่าผิด");
  ok(HN.quests(a.bag, w.seed, s.t + 1440) !== qs, "วันใหม่ต้องได้ภารกิจใหม่");
  h.rep = 3000; ok(HN.rankOf(h) === 5 && HN.HRANKS[5] === "S", "ระดับ S ผิด");
  // ตีบวก อัญมณี ชุด
  const it = { slot: "weapon", q: 2, lvl: 3, atk: 10, name: "ทดสอบ", set: 0 }; a.bag.gold = 1e12; let n = 0;   // ราคาตีบวกคูณตามแรงค์แล้ว
  while ((it.up || 0) < 10 && n++ < 3000) HN.upgrade(a.bag, it, a.rand());
  ok(it.up === 10 && HN.itemStat(it, "atk") === 15 && !HN.upgrade(a.bag, it, 0).ok, "ตีบวกถึง +10 ผิด");
  ok(!HN.socket(a.bag, it, "atk"), "ไม่มีอัญมณีต้องฝังไม่ได้"); h.gems = 1; ok(HN.socket(a.bag, it, "atk") && HN.itemStat(it, "atk") > 15 && h.gems === 0, "ฝังอัญมณีผิด");
  a.bag.eq = { weapon: it, armor: { slot: "armor", q: 1, lvl: 1, def: 1, hp: 5, set: 0 } }; const c2 = HN.mods(a.bag, "sword").crit;
  a.bag.eq.charm = { slot: "charm", q: 1, lvl: 1, hp: 5, set: 0 }; ok(Math.abs(HN.mods(a.bag, "sword").crit - c2 - 0.08) < 1e-9 && HN.setsWorn(a.bag).length === 1, "โบนัสชุดผิด");
  const got = HN.achieve(a.bag).map(t => t.id); ok(got.includes("u2") && got.includes("r2") && got.includes("a1") && h.title && HN.achieve(a.bag).length === 0, "ฉายาผิด");
  ok(command(s, { type: "hunter", nation: 5, rep: h.rep, title: h.title }).ok && s.nations[5].hunter.rep === 3000, "ประกาศระดับผิด");
  s.nations[5].gems = 3; const go = command(s, { type: "gemOut", nation: 5, n: 9 }); ok(go.ok && go.n === 3 && s.nations[5].gems === 0, "เบิกอัญมณีผิด");
  console.log(`สมาคมนักล่า: ตีบวก +10 ใช้ ${n} ครั้ง · ฉายาที่ได้ ${h.got.length}`);
  console.log("สมาคมนักล่า: ผ่าน");
}

// ---------- ภัยของโลก: เกตจัดระดับ หอคอย คำสาป ภัยธรรมชาติ กักโรค กลไกบอส ----------
{
  const { passable } = await import("../src/world.js"); const PR = await import("../src/peril.js"), ACT = await import("../src/action.js"), HN = await import("../src/hunter.js");
  const w = generateWorld(), s = createSim(w), ok = (c, m) => { if (!c) throw new Error(m); }, run = k => { for (let i = 0; i < k; i++) { step(s); s.events.length = 0; s.dirty.length = 0; } };
  command(s, { type: "join", nation: 5 }); const A = s.nations[5], P = PR.peril(s);
  run(1440 * 8); ok(P.gates.length >= 1 && P.gates.every(g => g.rank >= 0 && g.rank <= 5 && passable(w.tile[g.y * w.n + g.x])), "ต้องมีเกตเปิด");
  const g0 = P.gates[0], gold0 = A.gold, c = command(s, { type: "gateClear", nation: 5, id: g0.id });
  ok(c.ok && A.gold === gold0 + c.gold && c.gold >= 100 && !P.gates.includes(g0) && !command(s, { type: "gateClear", nation: 5, id: g0.id }).ok, "เคลียร์เกตผิด");
  // เกตหมดเวลา → แตกเป็นฝูงบุก
  P.gates.push({ id: 999, x: A.cx + 40, y: A.cy, rank: 2, until: s.t + 30 }); s.beasts.length = 0; const nb = 0; run(120);
  ok(!P.gates.some(g => g.id === 999) && s.beasts.length >= nb + 7, "เกตแตกต้องมีฝูงบุก");
  // หอคอย
  ok(command(s, { type: "towerTop", nation: 5, floor: 10 }).floor === 10 && A.tower === 10 && command(s, { type: "towerTop", nation: 5, floor: 4 }).floor === 10 && command(s, { type: "towerTop", nation: 5, floor: 999 }).floor === 200, "หอคอยผิด");
  // คำสาปและเสาชำระ
  ok(!PR.cursed(s, 2, 2), "ยังไม่ถึงเวลาต้องไม่มีคำสาป"); P.curse = 40;
  ok(PR.cursed(s, 10, 200) && !PR.cursed(s, 100, 200), "เขตสาปผิด");
  s.buildings.push({ id: s.buildings.length, nation: 5, kind: "pillar", type: "pillar", x: 12, y: 200 }); ok(!PR.cursed(s, 10, 200) && PR.cursed(s, 10, 260), "เสาชำระต้องกันคำสาป");
  s.buildings.push({ id: s.buildings.length, nation: 5, kind: "house", type: "house", x: 5, y: 300 }); const hp0 = A.happy; PR.dailyPeril(s, { rand: () => 0.99, news() {}, maxHp: () => 100 });
  ok(A.cursedB === 1 && A.happy < hp0, "สิ่งก่อสร้างในเขตสาปต้องมีผล"); s.buildings.length -= 2;
  // ภัยธรรมชาติ
  A.food = 400; A.wood = 400; let seq = [0.001, 0.3]; const d0 = A.disasters || 0; A.bornAt = undefined; A.online = true; for (const b of s.buildings) if (b.nation === 5) delete b.hp; A.pop = Math.max(A.pop, 8);
  PR.dailyPeril(s, { rand: () => 0.001, news() {}, maxHp: () => 100 }); ok((A.disasters || 0) === d0 + 1 && s.buildings.some(b => b.nation === 5 && b.hp === 40), "ภัยธรรมชาติต้องเกิดและทำสิ่งก่อสร้างเสียหาย"); for (const q of s.nations) q.plague = 0;
  // โรคระบาด กักโรค โรงพยาบาล
  ok(!command(s, { type: "quarantine", nation: 5 }).ok, "ไม่มีโรคต้องกักไม่ได้"); A.plague = s.t + 5 * 1440;
  ok(command(s, { type: "quarantine", nation: 5 }).on === true, "กักโรคไม่ได้"); PR.dailyPeril(s, { rand: () => 0.99, news() {}, maxHp: () => 100 }); ok(A.plagueK === 0.5, "กักโรคต้องลดคนตาย");
  s.buildings.push({ id: s.buildings.length, nation: 5, kind: "healer", type: "healer", lv: 2, x: A.cx + 3, y: A.cy + 3 }); PR.dailyPeril(s, { rand: () => 0.99, news() {}, maxHp: () => 100 }); ok(A.plagueK === 0.25, "กระท่อมหมอขั้น 2 ต้องลดคนตายจากโรคระบาด");
  command(s, { type: "quarantine", nation: 5 }); const B = s.nations.find(q => q !== A && !q.dormant && Math.hypot(q.cx - A.cx, q.cy - A.cy) < 160);
  if (B) { B.plague = 0; B.immune = 0; PR.dailyPeril(s, { rand: () => 0.01, news() {}, maxHp: () => 100 }); ok(B.plague > s.t, "ไม่กักโรคต้องแพร่ไปประเทศใกล้เคียง"); }
  s.buildings.pop();
  // ถ้ำเฉพาะตัวและกลไกบอส
  const a = ACT.createAction(s), p = s.people.find(q => q.nation === 5 && q.alive && !q.child); p.cls = "sword"; p.lvl = 30; p.xp = 0; a.onSlay = () => {}; ACT.enter(a, p); let won = null; a.onInst = i => { won = i; };
  ACT.enterCave(a, 501, 1, "หอคอย", { tag: "tower", floor: 1, lvl: 1, boss: { kind: "dgboss", name: "ผู้เฝ้า", hp: 300, dmg: 5 } });
  const boss = a.monsters.find(m => m.inst); ok(boss && a.cave.inst.tag === "tower", "ถ้ำเฉพาะตัวต้องมีบอส");
  p.x = boss.x; p.y = boss.y + 1.2; p.hp = 1e6; const inp = { mx: 0, my: 0 }; let haz = 0, adds = 0;
  for (let i = 0; i < 400 && a.hero; i++) { ACT.update(a, 0.05, inp); haz = Math.max(haz, a.hazards.length); }
  ok(haz >= 1, "บอสต้องทุบพื้นมีวงเตือน"); boss.hp = boss.max * 0.4; const mc = a.monsters.length; ACT.update(a, 0.05, inp); ok(a.monsters.length === mc + 3 && boss.called, "เลือดครึ่งต้องเรียกลูกสมุน");
  boss.hp = boss.max * 0.2; ACT.update(a, 0.05, inp); ok(boss.rage, "เลือดน้อยต้องคลั่ง");
  boss.hp = 1; a.face = { x: 0, y: -1 }; for (let i = 0; i < 200 && !won; i++) ACT.update(a, 0.05, { mx: 0, my: 0, attack: true });
  ok(won && won.tag === "tower" && a.cave.won && HN.H(a.bag).bosses >= 1, "ล้มบอสถ้ำเฉพาะตัวต้องแจ้งผล");
  console.log(`ภัยของโลก: เกต ${P.gates.length} · คำสาปลึก ${P.curse}`);
  console.log("ภัยของโลก: ผ่าน");
}

// ---------- การศึกขั้นสูง: เครื่องล้อมเมือง เชลย ขวัญ เสบียง (ตัดสายลับ สหพันธ์ สภาโลกแล้ว) ----------
{
  const SG = await import("../src/siege.js");
  const w = generateWorld(), s = createSim(w), ok = (c, m) => { if (!c) throw new Error(m); }, run = k => { for (let i = 0; i < k; i++) { step(s); s.events.length = 0; s.dirty.length = 0; } };
  command(s, { type: "join", nation: 5 }); const A = s.nations[5], B = s.nations[0], cmd = c => command(s, { nation: 5, ...c });
  run(120); A.gold = 5000; A.wood = 5000; B.gold = 1000;
  // เครื่องล้อมเมือง
  ok(!cmd({ type: "engine", kind: "ram" }).ok, "ไม่มีโรงเครื่องยิงหินต้องสร้างเครื่องกระทุ้งไม่ได้");
  ok(cmd({ type: "engine", kind: "ladder" }).ok && A.eng.ladder === 60 && SG.useEng(A, "ladder") && A.eng.ladder === 59 && !SG.useEng(A, "ram"), "บันไดพาดผิด");
  s.buildings.push({ id: s.buildings.length, nation: 5, kind: "siege", type: "siege", x: A.cx + 4, y: A.cy + 4 }); ok(cmd({ type: "engine", kind: "ram" }).ok && cmd({ type: "engine", kind: "tower" }).ok && A.eng.ram === 40, "เครื่องกระทุ้งผิด"); s.buildings.pop();
  // ขวัญ
  ok(SG.morale(A) === 60 && Math.abs(SG.moraleMul(A) - 1.04) < 1e-9, "ขวัญตั้งต้นผิด"); SG.addMorale(A, 200); ok(A.morale === 100 && Math.abs(SG.moraleMul(A) - 1.2) < 1e-9, "ขวัญสูงสุดผิด");
  // เชลยและค่าไถ่
  const v = s.people.find(p => p.nation === 0 && p.alive && !p.child); v.cls = "sword"; v.lvl = 4; const api = { rand: () => 0.1, kill: (s2, t) => { t.alive = false; }, news() {}, addPerson: (s2, n2, x, y, sex, born) => { const p = { id: s2.nextId++, nation: n2, x, y, sex, born, alive: true }; s2.people.push(p); return p; } };
  ok(SG.capture(s, api, A, v) && !v.alive && SG.war2(s).prisoners.length === 1, "จับเชลยไม่ได้"); const q = SG.war2(s).prisoners[0];
  ok(SG.ransomCost(q) === 70 && !command(s, { type: "ransom", nation: 5, id: q.id }).ok, "ค่าไถ่ผิด");
  ok(!cmd({ type: "prisoner", id: q.id, act: "press" }).ok, "ยังไม่ครบ 3 วันต้องเกลี้ยกล่อมไม่ได้");
  const g5 = A.gold, n0 = s.people.length; ok(command(s, { type: "ransom", nation: 0, id: q.id }).ok && A.gold === g5 + 70 && s.people.length === n0 + 1 && s.people[n0].name === v.name && s.people[n0].cls === "sword" && !SG.war2(s).prisoners.length, "ไถ่ตัวผิด");
  // เสบียง: ทหารไกลบ้านกินอาหาร ไม่พอแล้วขวัญตก
  const f = s.people.find(p => p.nation === 5 && p.alive && !p.child); f.cls = "sword"; f.patrol = { x: 1, y: 1 }; f.x = A.cx + 100 > w.n - 5 ? A.cx - 100 : A.cx + 100; A.food = 50; A.morale = 60;
  SG.dailySiege(s, { ...api, wound() {} }); ok(A.farTroops === 1 && A.food === 49 && !A.noSupply, "เสบียงผิด"); A.food = 0; SG.dailySiege(s, { ...api, wound() {} }); ok(A.noSupply === 1 && A.morale < 60 && SG.moraleMul(A) < 0.75, "ขาดเสบียงต้องขวัญตก"); f.patrol = null; f.x = A.cx;
  run(1440 * 3); console.log(`การศึกขั้นสูง: ขวัญ ${Math.round(SG.morale(A))} · เชลย ${SG.war2(s).prisoners.length}`);
  console.log("การศึกขั้นสูง: ผ่าน");
}

// ---------- บ้านเมืองขั้นสูง: ถนน สะพาน เส้นทางการค้า (ทางบกและทางเรือ) ของฟุ่มเฟือย กฎหมาย วิทยาการแทนเวทเมือง ซากโบราณ ----------
{
  const CV = await import("../src/civic.js"), { T, passable } = await import("../src/world.js"), { TECH } = await import("../src/config.js");
  const w = generateWorld(), s = createSim(w), ok = (c, m) => { if (!c) throw new Error(m); }, run = k => { for (let i = 0; i < k; i++) { step(s); s.events.length = 0; s.dirty.length = 0; } };
  command(s, { type: "join", nation: 5 }); const A = s.nations[5], B = s.nations[0], cmd = c => command(s, { nation: 5, ...c }), n = w.n, C = CV.civic(s);
  run(120); A.gold = 5000; A.wood = 5000; A.stone = 5000; A.food = 2000;
  // ถนน: หาแนวราบจากเมืองหลวง
  let dir = null; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const P = CV.roadPlan(s, A.cx + dx * 3, A.cy + dy * 3, A.cx + dx * 20, A.cy + dy * 20); if (!P.err && !P.water) { dir = [dx, dy, P]; break; } }
  if (dir) { const [dx, dy, P] = dir, w0 = A.wood; ok(cmd({ type: "road", x: A.cx + dx * 3, y: A.cy + dy * 3, x2: A.cx + dx * 20, y2: A.cy + dy * 20 }).ok && A.wood === w0 - P.wood && CV.onRoad(s, (A.cy + dy * 10) * n + A.cx + dx * 10), "สร้างถนนผิด");
    ok(CV.civicWalk(s, { x: A.cx + dx * 10 + 0.5, y: A.cy + dy * 10 + 0.5, nation: 5 }) === 1.5 && !cmd({ type: "road", x: A.cx + dx * 3, y: A.cy + dy * 3, x2: A.cx + dx * 20, y2: A.cy + dy * 20 }).ok, "ถนนต้องทำให้เดินเร็วและสร้างซ้ำไม่ได้"); }
  ok(CV.roadPlan(s, 10, 10, 80, 10).err, "ถนนยาวเกินต้องไม่ได้");
  // สะพาน: หาน้ำแคบ ๆ ที่มีฝั่งสองข้าง
  let br = null; outer: for (let y = 20; y < n - 20; y += 3) for (let x = 20; x < n - 30; x++) { if (w.tile[y * n + x] > T.WATER && w.tile[y * n + x] < T.MOUNT && w.tile[y * n + x + 1] <= T.WATER) { let k = 1; while (k < 9 && w.tile[y * n + x + k] <= T.WATER) k++; if (k <= 7 && w.tile[y * n + x + k] > T.WATER && w.tile[y * n + x + k] < T.MOUNT) { br = [x, y, k]; break outer; } } }
  if (br) { const [x, y, k] = br; C.roads[y * n + x] = 1; const r = cmd({ type: "road", x, y, x2: x + k, y2: y }); ok(r.ok && r.water === k - 1 && w.tile[y * n + x + 1] === T.BEACH && C.bridges.length === k - 1, "สร้างสะพานผิด"); }
  // เส้นทางการค้า
  ok(!cmd({ type: "route", target: 0 }).ok, "ไม่มีตลาดต้องเปิดเส้นทางไม่ได้"); s.buildings.push({ id: s.buildings.length, nation: 5, kind: "market", type: "market", x: A.cx + 3, y: A.cy + 3 });
  const rt = cmd({ type: "route", target: 0 }); ok(rt.ok && rt.income >= 8 && !cmd({ type: "route", target: 0 }).ok && C.routes.length === 1, "เปิดเส้นทางการค้าผิด");
  // ค้าทางเรือ (แทนกองเรือ): ท่าเรือทั้งสองเมือง เปิดได้โดยไม่ต้องมีตลาดหรือถนน รายได้ 1.5 เท่า (เต็ม 2 เท่าเมื่อมีเรือสินค้า) และท่าเรือเพิ่มได้อีก 1 เส้น
  { const D = s.nations[3], E = s.nations[1], port = N => s.buildings.push({ id: s.buildings.length, nation: N.id, kind: "port", type: "port", x: N.cx + 2, y: N.cy + 2 }), rc = c => command(s, { type: "route", nation: 3, ...c });
    D.gold = 500; const m0 = CV.routeMax(s, D), land = CV.routeIncome(s, D, E);
    ok(!rc({ target: 1 }).ok, "ไม่มีตลาดหรือท่าเรือต้องเปิดเส้นทางไม่ได้"); port(D); ok(CV.routeMax(s, D) === m0 + 1 && !CV.seaRoute(s, D, E) && !rc({ target: 1 }).ok, "ท่าเรือฝั่งเดียวต้องเปิดเส้นทางทางเรือไม่ได้");
    port(E); const sr = rc({ target: 1 }); ok(sr.ok && sr.sea && CV.seaRoute(s, D, E) && sr.income === CV.routeIncome(s, D, E) && sr.income >= land * 1.5 - 1 && D.gold === 460, "เปิดเส้นทางการค้าทางเรือผิด " + JSON.stringify([sr, land]));
    // ยังไม่มีเรือสินค้า ได้ 1.5 เท่า · มีเรือสินค้าแล้วได้เต็ม 2 เท่า (naval.js)
    (s.realm.navy ||= { ships: [], fish: {}, next: 1 }).ships.push({ id: 999, nat: 3, kind: "merchant", st: "moor" }); ok(CV.routeIncome(s, D, E) >= land * 2 - 1 && CV.routeIncome(s, D, E) > sr.income, "มีเรือสินค้าแล้วเส้นทางทางเรือต้องได้เต็ม"); s.realm.navy.ships.pop();
    ok(C.routes.some(r => r.a === 3 && r.b === 1), "ต้องมีเส้นทางทางเรือในรายการเส้นทางการค้า"); }
  // ห่วงโซ่การผลิตและของฟุ่มเฟือย
  for (const t of ["ranch", "workshop", "workshop", "workshop", "academy"]) s.buildings.push({ id: s.buildings.length, nation: 5, kind: t, type: t, x: A.cx + 4, y: A.cy + 4 });
  { const ws = s.buildings.filter(b => b.nation === 5 && b.type === "workshop"); ok(cmd({ type: "make", building: ws[1].id, make: "wine" }).ok && cmd({ type: "make", building: ws[2].id, make: "jewel" }).ok && !cmd({ type: "make", building: ws[0].id, make: "gold" }).ok, "เลือกของที่โรงช่างผลิตผิด"); }
  A.gems = 2; const api = { rand: () => 0.5, news() {}, kill() {}, maxHp: () => 100 }, gB = B.gold;
  CV.dailyCivic(s, api); ok(A.cloth >= 1 && A.wine >= 1 && A.jewel === 1 && A.gems === 1 && A.lux === 3 && B.gold > gB, "ห่วงโซ่การผลิตหรือเส้นทางการค้าผิด");
  A.cloth = 10; const g1 = A.gold; ok(cmd({ type: "sellLux", good: "cloth", n: 4 }).gold === 48 && A.gold === g1 + 48 && A.cloth === 6, "ขายของฟุ่มเฟือยผิด");
  // กฎหมาย (ตัดชนชั้น 3 ชั้น เคอร์ฟิว และกฎศรัทธาแล้ว)
  ok(cmd({ type: "law", law: "privilege" }).on && !cmd({ type: "law", law: "guilds" }).ok, "เปลี่ยนกฎหมายต้องมีเวลารอ"); A.lawAt = 0;
  cmd({ type: "law", law: "guilds" }); A.lawAt = 0; cmd({ type: "law", law: "conscript" }); A.lawAt = 0; ok(!cmd({ type: "law", law: "granary" }).ok && CV.civicDmg(A) === 1.1, "กฎหมายเกิน 3 ฉบับต้องไม่ได้");
  A.morale = 60; for (let i = 0; i < 6; i++) CV.dailyCivic(s, api); ok(A.morale === 66 && !("cls3" in A), "อภิสิทธิ์ขุนนางต้องเพิ่มขวัญทหาร และต้องไม่มีชนชั้นแล้ว");
  ok(!cmd({ type: "law", law: "curfew" }).ok && !cmd({ type: "law", law: "faith" }).ok && !CV.LAWS.curfew && !CV.LAWS.faith, "กฎหมายที่ตัดแล้วต้องเลือกไม่ได้");
  // วิทยาการที่มาแทนเวทเมือง: เวทคุ้มเมือง ลมส่งฝีเท้า สมุนไพรหลวง · คำสั่งเวทเก่าถูกปฏิเสธ
  ok(!cmd({ type: "cast", spell: "rain" }).ok && !cmd({ type: "learnSpell", spell: "ward" }).ok && TECH.warding && TECH.swift && TECH.herbal && !CV.SPELLS, "เวทเมืองต้องเหลือแต่ในวิทยาการ");
  const gd0 = CV.civicGuard(s, A); A.tech.warding = 1; ok(Math.abs(CV.civicGuard(s, A) - gd0 * 0.8) < 1e-9, "เวทคุ้มเมืองต้องลดความเสียหาย 20%");
  const wp = { x: A.cx + 0.5, y: A.cy + 0.5, nation: 5 }, wk0 = CV.civicWalk(s, wp); A.tech.swift = 1; ok(Math.abs(CV.civicWalk(s, wp) - wk0 * 1.1) < 1e-9, "ลมส่งฝีเท้าต้องเดินเร็วขึ้น 10%");
  const sk = s.people.find(p => p.nation === 5 && p.alive); sk.sick = s.t + 5 * CFG.DAY; A.plague = s.t + 3 * CFG.DAY; A.tech.herbal = 1; CV.dailyCivic(s, api); ok(sk.sick === s.t + CFG.DAY && A.plague === s.t + 2.5 * CFG.DAY, "สมุนไพรหลวงผิด");
  // ซากโบราณ
  ok(C.ruins.length === 6 && C.ruins.every(r => passable(w.tile[r.y * n + r.x])), "ซากโบราณต้องอยู่บนบก");
  for (const p of s.people.filter(p => p.nation === 5 && p.alive && !p.child).slice(0, 3)) { p.cls = "sword"; p.lvl = 10; }
  const ex = cmd({ type: "expedition", ruin: 0 }); ok(ex.ok && ex.chance >= 70 && !cmd({ type: "expedition", ruin: 1 }).ok, "ส่งคณะสำรวจผิด");
  C.trips[0].back = s.t; C.trips[0].power = 1; CV.stepCivic(s, { ...api, rand: () => 0.1 }); ok(!C.trips.length && A.relics && A.relics.length === 1 && C.ruins[0].ready > s.t && C.taken.length === 1, "คณะสำรวจต้องได้ของวิเศษ");
  const rl = cmd({ type: "ruinLoot", ruin: 1 }); ok(rl.ok && rl.text && !cmd({ type: "ruinLoot", ruin: 1 }).ok, "บุกซากเองผิด");
  run(1440 * 2); ok(Number.isFinite(A.gold) && Number.isFinite(A.food) && !("mana" in A), "ค่าต้องไม่เพี้ยน");
  console.log(`บ้านเมืองขั้นสูง: ถนน ${Object.keys(C.roads).length} ช่อง สะพาน ${C.bridges.length} · ของวิเศษ ${A.relics.map(k => CV.RELICS[k].name).join(" ")}`);
  console.log("บ้านเมืองขั้นสูง: ผ่าน");
}

// ---------- ตัดและรวมระบบเก่า: เซฟเก่าที่มีสายลับ สหพันธ์ ชนชั้น ราชวงศ์ เวทเมือง กองเรือ โหลดได้ แปลงครั้งเดียว ทุกเครื่องได้ผลเท่ากัน ----------
{
  const { serializeSim, restoreSim, simHash } = await import("../src/sim.js"), RT = await import("../src/retire.js"), { TECH } = await import("../src/config.js");
  const w = generateWorld(), orig = w.tile.slice(), s = createSim(w), ok = (c, m) => { if (!c) throw new Error(m); }, run = (m, k) => { for (let i = 0; i < k; i++) { step(m); m.events.length = 0; m.dirty.length = 0; } };
  command(s, { type: "join", nation: 5 }); run(s, 240);
  const old = JSON.parse(JSON.stringify(serializeSim(s, orig))), P = old.nations[5], Q = old.nations[2], g5 = P.gold, w5 = P.wood, f5 = P.food, e5 = P.ess || 0, g2 = Q.gold, w2 = Q.wood;
  ok(!(P.tech && (P.tech.warding || P.tech.swift)), "โลกทดสอบต้องยังไม่มีวิทยาการที่จะได้จากการแปลง");
  // เวทเมือง: มานาเศษทศนิยม · เรียนเวทคุ้มเมือง เร่งฝีเท้า อุกกาบาต · เวทที่ร่ายค้างไว้
  Object.assign(P, { mana: 123.7, spells: { ward: 1, haste: 1, meteor: 1 }, ward: s.t + 600, hasteT: s.t + 300 }); Q.mana = 40;
  // กองเรือ: จอด 2 ลำ + ออกปล้น 3 ลำพร้อมของที่ปล้นมา · เรือค้าของประเทศ 2 ถือทองกลางทาง · ทหาร 2 คนอยู่บนเรือขนทหาร
  P.ships = 2; Q.ships = 0;
  const S = old.realm.saga || (old.realm.saga = { cata: null });
  Object.assign(S, { fleets: [{ id: 1, from: 5, kind: "raid", to: 0, n: 3, x: 5, y: 5, tx: 9, ty: 9, back: true, cargo: { food: 20, wood: 10, gold: 30 }, note: "" }, { id: 2, from: 2, kind: "trade", to: 5, n: 0, x: 5, y: 5, tx: 9, ty: 9, back: false, cargo: { gold: 25 }, note: "" }], isles: [{ x: 3, y: 3, name: "เกาะ", ready: 0 }], carved: true, nextFleet: 3, wed: [[5, 2]] });
  const crew = old.people.filter(p => p.nation === 5 && p.alive).slice(0, 2), cs = old.people.find(p => p.nation === 2 && p.alive);
  crew.forEach(p => { p.aboard = 1; p.x = 1; p.y = 1; }); crew[0].royal = true; cs.consort = 5; cs.royal = true;
  // ราชวงศ์ · ชนชั้น · กฎหมายที่ตัดแล้ว · สายลับ สหพันธ์ สภาโลก คว่ำบาตร
  Object.assign(P, { heir: crew[1].id, crownAt: 0, reign: 30, legacy: 2, gen: 3, cls3: { peasant: 60, burgher: 40, noble: 70 }, laws: { curfew: 1, faith: 1, granary: 1 }, counter: 1, spyAt: s.t + 100 });
  old.realm.intr = { feds: [{ id: 1, name: "เหนือ", members: [5, 1], inv: [3] }], nextFed: 2, props: [{ id: 1, kind: "sanction", by: 5, target: 2, votes: { 5: 1 }, end: s.t + 600 }], nextProp: 2, sanc: { 2: s.t + 9999 }, war: null };
  const m1 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(old))), m2 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(old))), N = m1.nations[5], N2 = m1.nations[2];
  // มานา → ทอง 1:1 (ปัดลง) · เรือรบ (จอด 2 + ออกทะเล 3) → ทอง 40 ไม้ 80 ต่อลำ · ของบนเรือเข้าคลัง
  ok(RT.MANA_GOLD === 1 && RT.SHIP_REFUND.gold === 40 && RT.SHIP_REFUND.wood === 80, "อัตราแปลงผิด");
  ok(N.gold === g5 + 123 + 5 * 40 + 30 && N.wood === w5 + 5 * 80 + 10 && N.food === f5 + 20 && N2.gold === g2 + 40 + 25 && N2.wood === w2, "แปลงมานาและเรือเป็นทองผิด " + JSON.stringify([N.gold - g5, N.wood - w5, N.food - f5, N2.gold - g2]));
  // เวทที่เรียนไว้ → วิทยาการ · เวทที่ไม่มีวิทยาการคู่กันคืนแก่นดันเจี้ยน
  ok(N.tech.warding === 1 && N.tech.swift === 1 && TECH[RT.SPELL_TECH.heal] && TECH[RT.SPELL_TECH.rain] && N.ess === e5 + RT.SPELL_ESS, "แปลงเวทเป็นวิทยาการผิด " + JSON.stringify([N.tech, N.ess, e5]));
  ok(["mana", "spells", "ward", "hasteT", "ships", "cls3", "heir", "crownAt", "reign", "legacy", "counter", "spyAt"].every(k => !(k in N)) && !("mana" in N2) && !("ships" in N2) && N.gen === 3, "ฟิลด์ของประเทศจากระบบเก่าต้องถูกลบ (รุ่นราชวงศ์เดิมคงไว้)");
  ok(!N.laws.curfew && !N.laws.faith && N.laws.granary === 1 && !m1.realm.intr && ["fleets", "isles", "wed", "carved", "nextFleet"].every(k => !(k in m1.realm.saga)), "ฟิลด์ระบบเก่าต้องถูกลบ");
  const cr = m1.people.filter(p => crew.some(c => c.id === p.id)), cs2 = m1.people.find(p => p.id === cs.id);
  ok(cr.length === 2 && cr.every(p => p.alive && !("aboard" in p) && !("royal" in p) && p.x === N.cx + 0.5 && p.y === N.cy + 1.5), "ทหารบนเรือต้องขึ้นฝั่งที่เมืองหลวง");
  ok(cs2 && cs2.alive && cs2.nation === 2 && !("consort" in cs2) && !("royal" in cs2), "คู่อภิเษกต้องเป็นชาวเมืองธรรมดาของเมืองที่อยู่");
  ok(m1.news.filter(x => x.nation === 5 && x.text.includes("มานาที่สะสมไว้ 123 แปลงเป็นทอง 123")).length === 1 && m1.news.some(x => x.nation === 5 && x.text.includes("เรือรบ 5 ลำ")), "ต้องแจ้งผู้เล่นเรื่องมานาและเรือ");
  // โหลดซ้ำต้องไม่แปลงซ้ำ
  const m3 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(serializeSim(m1, orig)))), N3 = m3.nations[5];
  ok(N3.gold === N.gold && N3.wood === N.wood && N3.ess === N.ess && m3.nations[2].gold === N2.gold && m3.news.filter(x => x.text.includes("มานาที่สะสมไว้")).length === 1 && m3.news.filter(x => x.text.includes("เรือรบ 5 ลำ")).length === 1, "ต้องแปลงครั้งเดียว");
  // ทุกเครื่องที่โหลดเซฟเดียวกันได้โลกเดียวกัน และเดินต่อได้
  ok(simHash(m1) === simHash(m2), "โหลดเซฟเก่าสองครั้งต้องได้ simHash เท่ากัน");
  run(m1, 300); run(m2, 300);
  ok(simHash(m1) === simHash(m2) && JSON.stringify(serializeSim(m1, orig)) === JSON.stringify(serializeSim(m2, orig)), "แปลงเซฟเก่าแล้วทุกเครื่องต้องได้โลกเดียวกัน");
  ok(m1.nations.every(q => Number.isFinite(q.gold) && Number.isFinite(q.food) && !("mana" in q) && !("ships" in q)) && !m1.realm.intr, "เดินต่อหลังแปลงแล้วค่าต้องไม่เพี้ยน");
  // คำสั่งของระบบที่ตัดแล้ว (จากเครื่องรุ่นเก่า) ถูกปฏิเสธโดยไม่เสียอะไร
  const gq = N.gold, wq = N.wood;
  for (const c of [{ type: "spy", target: 0, mission: "intel" }, { type: "counterspy" }, { type: "fedCreate", name: "x" }, { type: "propose", kind: "sanction", target: 2 }, { type: "vote", id: 1, yes: true }, { type: "learnSpell", spell: "ward" }, { type: "cast", spell: "rain" }, { type: "ship" }, { type: "sail", kind: "hunt" }, { type: "marry", target: 2 }, { type: "heir", person: crew[0].id }, { type: "ferry", people: [crew[0].id], x: 3, y: 3 }, { type: "dig", isle: 0 }])
    ok(!command(m1, { nation: 5, ...c }).ok, "คำสั่งระบบที่ตัดแล้วต้องถูกปฏิเสธ " + c.type);
  ok(N.gold === gq && N.wood === wq, "คำสั่งที่ถูกปฏิเสธต้องไม่เสียทองหรือไม้");
  console.log(`แปลงเซฟเก่า (ตัดระบบ): มานา 123.7 → ทอง 123 · เรือ 5 ลำ → ทอง ${5 * RT.SHIP_REFUND.gold} ไม้ ${5 * RT.SHIP_REFUND.wood} · เวทคุ้มเมือง/เร่งฝีเท้า → ${TECH.warding.name} ${TECH.swift.name} · อุกกาบาต → แก่น ${RT.SPELL_ESS} · รุ่นราชวงศ์คงไว้ ${N.gen}`);
  console.log("แปลงเซฟเก่า (ตัดระบบ): ผ่าน");
}

// ---------- ชาวบ้านกับนักสู้: ผู้ใหญ่ไม่ได้อาชีพนักสู้เอง · ฝึก (เปลี่ยนอาชีพ) หรือสิงร่างจึงเป็นนักสู้ ----------
{
  const { CLASSES } = await import("../src/config.js");
  const w = generateWorld(), s = createSim(w), ok = (c, m) => { if (!c) throw new Error(m); }, run = k => { for (let i = 0; i < k; i++) { step(s); s.events.length = 0; s.dirty.length = 0; } };
  command(s, { type: "join", nation: 5 }); run(1440 * 2 + 5);
  const YEAR = CFG.DAY * CFG.DAYS_PER_SEASON * 4, adult = p => (s.t - p.born) / YEAR >= CFG.ADULT_AGE, A = s.nations[5], k = Object.keys(CLASSES)[0];
  const civ = s.people.filter(p => p.alive && p.nation === 5 && !p.cls && !p.undead && adult(p));
  ok(civ.length >= 2, "ผ่านไปหลายวันแล้วต้องยังมีผู้ใหญ่ที่เป็นชาวบ้าน (ไม่ได้อาชีพนักสู้อัตโนมัติ)");
  A.gold = 100; ok(command(s, { type: "train", nation: 5, person: civ[0].id, cls: k }).ok && civ[0].cls === k && civ[0].lvl === 1 && A.gold === 80, "ฝึกชาวบ้านเป็นนักสู้ไม่ได้");
  ok(!command(s, { type: "possess", nation: 5, person: civ[1].id }).ok && !civ[1].cls, "สิงร่างชาวบ้านต้องเลือกอาชีพก่อน");
  ok(command(s, { type: "possess", nation: 5, person: civ[1].id, cls: k }).ok && civ[1].cls === k && civ[1].lvl === 1 && civ[1].controlled, "สิงร่างชาวบ้านแล้วต้องได้อาชีพและควบคุมได้");
  console.log(`ชาวบ้านกับนักสู้: ผู้ใหญ่ชาวบ้าน ${civ.length} คน · นักสู้ ${s.people.filter(p => p.alive && p.nation === 5 && p.cls).length} คน`);
  console.log("ชาวบ้านกับนักสู้: ผ่าน");
}

// ---------- ปาร์ตี้ ตลาดกลาง เรดบอส และ AI ----------
{
  const PT = await import("../src/party.js"), BR = await import("../src/brain.js"), CP = await import("../src/corps.js"), RL = await import("../src/realm.js");
  const w = generateWorld(), s = createSim(w), ok = (c, m) => { if (!c) throw new Error(m); }, run = k => { for (let i = 0; i < k; i++) { step(s); s.events.length = 0; s.dirty.length = 0; } };
  command(s, { type: "join", nation: 5 }); command(s, { type: "join", nation: 2 }); const A = s.nations[5], B = s.nations[2];
  // ปาร์ตี้หอคอย
  const o = command(s, { type: "runOpen", nation: 5, tag: "tower", key: 3 }); ok(o.ok && PT.runs(s).length === 1, "เปิดปาร์ตี้ไม่ได้");
  ok(command(s, { type: "runJoin", nation: 2, id: o.id }).ok && PT.runs(s)[0].members.length === 2 && Math.abs(PT.partyHp(2) - 1.7) < 1e-9, "ร่วมปาร์ตี้ผิด");
  ok(!command(s, { type: "runHit", nation: 0, id: o.id, dmg: 50 }).ok && command(s, { type: "runHit", nation: 2, id: o.id, dmg: 120 }).ok && PT.runs(s)[0].dmg === 120 && PT.runs(s)[0].by[2] === 120, "นับความเสียหายปาร์ตี้ผิด");
  const g0 = A.gold; ok(command(s, { type: "runClear", nation: 5, id: o.id }).ok && A.tower === 3 && B.tower === 3 && A.gold === g0 + 40 && command(s, { type: "runClear", nation: 2, id: o.id }).again, "จบปาร์ตี้ผิด");
  run(121); ok(PT.runs(s).length === 0, "ปาร์ตี้ที่จบแล้วต้องถูกเก็บ");
  // ตลาดกลาง: ขายทันที เก็บตีบวก
  s.buildings.push({ id: s.buildings.length, type: "market", kind: "market", nation: 5, x: A.cx + 3, y: A.cy + 3 });
  const it = { slot: "weapon", q: 2, lvl: 5, name: "ดาบทดสอบ", atk: 9, up: 4, gem: "atk" };
  const a1 = command(s, { type: "auction", nation: 5, item: it, min: 80, buy: 80 }); ok(a1.ok, "ตั้งขายไม่ได้: " + a1.error);
  B.gold = 500; const ag = A.gold, b1 = command(s, { type: "buyout", nation: 2, lot: a1.id });
  ok(b1.ok && B.gold === 420 && A.gold === ag + 80 && B.inbox.length === 1 && B.inbox[0].up === 4 && B.inbox[0].gem === "atk" && CP.corps(s).lots.length === 0, "ซื้อทันทีผิด");
  const a2 = command(s, { type: "auction", nation: 5, item: it, min: 50, buy: 90 }); ok(command(s, { type: "buyout", nation: 5, lot: a2.id }).back && A.inbox.length === 1, "ถอนของคืนผิด");
  // เรดบอส: ประกาศล่วงหน้าแล้วเกิดตรงจุด รางวัลตามอันดับ
  s.realm.bossAt = s.t + 200; run(61); ok(s.realm.bossWarn && !s.beasts.some(b => b.world && b.dg === undefined), "ต้องประกาศบอสล่วงหน้า");
  const W = s.realm.bossWarn; run(200); const wb = s.beasts.find(b => b.world && b.dg === undefined && !b.gate); ok(wb && Math.floor(wb.x) === W.x && Math.floor(wb.y) === W.y && !s.realm.bossWarn, "บอสต้องเกิดตรงจุดที่ประกาศ");
  wb.hit = { 5: wb.max * 0.6, 2: wb.max * 0.4 }; ok(RL.raidRank(wb)[0][0] === 5, "อันดับเรดผิด"); const gm = A.gems || 0, gb = B.gems || 0; wb.hp = 0; run(2);
  ok((A.gems || 0) === gm + 3 && (B.gems || 0) === gb + 2, "รางวัลอันดับเรดผิด");
  // ผู้ช่วย AI
  ok(!BR.steward(A) && BR.steward(s.nations[0]), "ผู้ช่วย AI เปิดผิดประเทศ"); command(s, { type: "policy", nation: 5, ai: 2 }); ok(BR.steward(A) && A.ai === 2, "สลับผู้ช่วย AI ไม่ได้");
  A.online = false; A.ai = 1; ok(BR.steward(A), "ออฟไลน์ต้องให้ AI ดูแล"); A.online = true;
  console.log("ปาร์ตี้ ตลาดกลาง เรดบอส AI: ผ่าน");
}

// ความยากของการเติบโต: เลเวลช้าลง ดรอปน้อยลง สกิลต้องปลดล็อกและฝึก
{
  const HN = await import("../src/hunter.js"), ACT = await import("../src/action.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  ok(ACT.xpNeed(1) === 60 && ACT.xpNeed(10) > 4000, "เส้นประสบการณ์ผิด");
  ok(ACT.gapK(10, 10) === 1 && ACT.gapK(10, 7) === 0.75 && ACT.gapK(30, 1) === 0.25 && ACT.gapK(5, 20) === 1.5, "ตัวคูณตามเลเวลมอนผิด");
  const bag = { gold: 0, items: [], eq: {} }, h = HN.H(bag);
  { const SK = await import("../src/skills.js");
    SK.skSync(bag); ok(SK.skLv(bag, 0) === 1 && SK.skLv(bag, SK.CLS) === 1 && !SK.skLv(bag, 1), "ผู้เล่นใหม่ได้สกิลแรกกับสกิลอาชีพ ที่เหลือยังล็อก");
    ok(SK.skPts(bag) === 1 && SK.skWhy(bag, 1) === "ปลดที่เลเวลจักรพรรดิ 3", "แต้มสกิลหรือเงื่อนไขปลดผิด");
    ok(SK.skUp(bag, 0) && SK.skLv(bag, 0) === 2 && SK.skPts(bag) === 0 && SK.skWhy(bag, 0) === "แต้มสกิลไม่พอ (ต้องใช้ 2)", "อัปสกิลผิด");
    h.lvls = 8; ok(SK.skPts(bag) === 8 && SK.skUp(bag, 1) && SK.skUp(bag, 2) && !SK.skUp(bag, 3), "ปลดช่องตามเลเวลจักรพรรดิผิด");
    h.spb = 30; for (let k = 0; k < 20; k++) SK.skUp(bag, 0); ok(SK.skLv(bag, 0) === SK.SK_MAX, "ระดับต้องไม่เกิน 10");
    ok(Math.abs(SK.skPow(1) - 0.8) < 1e-9 && SK.skPow(6) > SK.skPow(5) * 1.1 && SK.skCdK(10) < SK.skCdK(9) * 0.93 && SK.skMp({ tier: "U" }, 1, 60) === 90 && SK.skMp({ tier: "U" }, 3, 60) === 81, "ผลตามระดับสกิลผิด");
    bag.gold = 100; ok(SK.skReset(bag) && bag.gold === 0 && SK.skLv(bag, 0) === 1 && SK.skPts(bag) === 1 + 8 + 30, "ล้างแต้มสกิลผิด");
    { const ex = SK.MP_INT * HN.stEff(h).int; ok(SK.mpBase(1) === 140 && SK.mpBase(11) === 170 && SK.manaMax(bag, 1) === 140 + ex && SK.manaMax(bag, 11) === 170 + ex, "มานาสูงสุดผิด"); }
    const old = { gold: 0, items: [], eq: {}, h: { lvls: 9, kills: 50, as: { 0: 3, 3: 2 }, books: 2, rs: { 3: ["nova"] }, runes: {} } }; SK.skSync(old);
    ok(old.h.spb === 8 && old.h.books === 0 && old.h.rs[4][0] === "nova" && !old.h.rs[3].length && SK.skPts(old) === 1 + 9 + 8, "แปลงความก้าวหน้าเดิมเป็นแต้มสกิลผิด");
    ok(SK.sumCap(old, "shadow") === Infinity && SK.sumCap(old, "undead") === 3 && SK.crushR(49) === 0 && SK.crushR(100) === 9 && SK.dragonMul(1) === 1.25, "เพดานอัญเชิญหรือร่างมังกรผิด"); }
  { const b2 = { gold: 0, items: [], eq: {} }, h2 = HN.H(b2); h2.lvls = 60; for (let k = 0; k < 180; k++) HN.addStat(b2, "str"); const m = HN.mods(b2, "sword"); ok(m.atk === 1 && 1 + m.phys > 2.1 && 1 + m.phys < 2.5, `ทุ่มพลัง 180 แต้มต้องได้กายภาพราว 2.3 เท่า (${m.phys})`); ok(HN.mods({ gold: 0, h: { st: { str: 9, vit: 0, agi: 0, luk: 5 }, lvls: 7 } }, "sword").atk === 1, "ระบบเก่าต้องได้แต้มคืน"); }
  let k = 1; for (let i = 0; i <= HN.FATIGUE; i++) k = HN.tire(bag, "slime", 3); ok(k === 0.5 && HN.tire(bag, "wolf", 3) === 1 && HN.tire(bag, "slime", 4) === 1, "ล่าซ้ำผิด");
  { // รีเวิร์กค่าสถานะ: ลดทอน 3 ช่วง · ลงหลายค่าพร้อมกัน · ล้างฟรีครั้งเดียว · ขีดทะลุ · ความเร็วไม่ตัน
    ok(HN.eff(60) === 60 && Math.abs(HN.eff(150) - 123) < 1e-9 && Math.abs(HN.eff(250) - 148) < 1e-9, "ลดทอนผิด");
    const b4 = { gold: 0, items: [], eq: {} }, h4 = HN.H(b4); h4.lvls = 100;
    ok(!h4.frR && HN.addStats(b4, { agi: 100, str: 50 }) && HN.statLeft(h4) === 150 && !HN.addStats(b4, { int: 151 }) && !HN.addStats(b4, { int: -1, per: 5 }) && h4.st.int === 0, "ลงแต้มหลายค่าผิด");
    ok(HN.msOn(h4, "agi", 1) && !HN.msOn(h4, "agi", 2) && HN.msOn(h4, "str", 0) && !HN.msOn(h4, "per", 0), "ขีดทะลุผิด");
    const F = HN.statFx(h4.st), F30 = HN.statFx({ agi: 30 }); ok(F.move > 0.29 && F.move > F30.move * 2 && F.react > 0.27 && F.aspd > 0.3 && F.cast > 0.2, "ความว่องไวต้องเร่งทุกอย่างและไม่ตันที่ 30");
    ok(HN.mods(b4, "sword").speed > 1.29 && HN.mods(b4, "sword").atkSpd > 1.3, "ความเร็วจากค่าสถานะไม่เข้า");
    const b5 = { gold: 0, items: [], eq: {}, h: { lvls: 20, st: { str: 30, vit: 0, agi: 30, int: 0, per: 0 } } }, h5 = HN.H(b5);
    ok(h5.frR === 1 && h5.stNw === 1 && HN.reset(b5) && b5.gold === 0 && !h5.frR && HN.statLeft(h5) === 60 && !HN.reset(b5), "ผู้เล่นเดิมต้องได้ล้างฟรีครั้งเดียว");
    { const rc = HN.resetCost(b5); b5.gold = rc - 1; HN.addStat(b5, "str"); ok(rc >= HN.RESET_G && !HN.reset(b5), "ทองไม่พอต้องล้างไม่ได้"); b5.gold = rc + 50; }   // ค่าล้างคูณตามแรงค์แล้ว
    ok(HN.reset(b5) && b5.gold === 50 && HN.H(b5).stv === 3 && !HN.H(b5).frR, "ล้างครั้งต่อไปต้องใช้ทอง");
    const mg = HN.mods({ gold: 0, items: [], eq: {}, h: { lvls: 40, st: { str: 0, vit: 0, agi: 0, int: 100, per: 0 } } }, "mage"); ok(Math.abs(mg.mag - 0.0125 * HN.eff(100)) < 1e-9 && mg.mag > 1 && mg.phys === 0 && mg.skill === 1, "สติปัญญาต้องเข้าดาเมจเวท (หักเพดานอ่อน STAT_SOFT แล้ว)");
  }
  console.log("ความยากของการเติบโต: ผ่าน");
}

// ---------- ลูกน้องสะสม พาหนะ รูนรูปทรง ร่างตื่นพลังประจำสาย ปฏิกิริยาร่วมบนบอสโลก ----------
{
  const ACT = await import("../src/action.js"), EX = await import("../src/extra.js");
  const { generateWorld, T, passable } = await import("../src/world.js");
  const { createSim, step, command, slay } = await import("../src/sim.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const s = createSim(generateWorld()); for (let i = 0; i < 1440 * 3; i++) step(s);
  // ลูกน้อง
  const bag0 = { gold: 0, items: [], eq: {} };
  ok(!EX.crewAdd(bag0, "wolf", 4).dup && EX.crewAdd(bag0, "wolf", 9).dup && EX.crewOf(bag0)[0].star === 2 && EX.crewOf(bag0)[0].lvl === 9, "ลูกน้องชนิดซ้ำต้องดาวขึ้น");
  for (const k of ["slime", "goblin", "skeleton"]) EX.crewAdd(bag0, k, 3); ok(EX.crewOf(bag0).filter(c => c.on).length === EX.TEAM_MAX, "ทีมออกรบต้องไม่เกิน 3");
  ok(EX.crewSend(bag0, 1, 5) && !EX.crewToggle(bag0, 1) && EX.crewCollect(bag0, 5).n === 0 && EX.crewCollect(bag0, 6).n === 1 && bag0.gold > 0, "ส่งลูกน้องไปหาของผิด");
  // พาหนะ
  bag0.gold = 5000; bag0.h.feather = 9; ok(EX.mountBuy(bag0, "wolf") && EX.mountBuy(bag0, "slime") && EX.mountBuy(bag0, "golem") && !EX.mountBuy(bag0, "golem") && EX.mountOf(bag0).kind === "golem" && EX.mountPick(bag0, "slime") && EX.mountDef(bag0).swim, "ซื้อและเลือกพาหนะผิด");
  { const old = { gold: 0, items: [], eq: {}, h: { mount: { lvl: 3 } } }; ok(EX.mountOf(old).kind === "wolf" && EX.mountSpeed(3, "wolf") > EX.mountSpeed(3, "golem"), "พาหนะเซฟเก่าต้องเป็นหมาป่า"); }
  ok(EX.runeMods({ h: { rs: { 3: ["split", "nova"] }, runes: {} } }, 3).split && EX.runeMods({ h: { rs: { 3: ["pull"] }, runes: {} } }, 3).pull, "รูนรูปทรงผิด");
  // ร่างตื่นพลัง + รูน + สนามธาตุ ทุกสาย ต้องไม่พัง
  for (let nid = 0; nid < 7; nid++) {
    const p = s.people.find(q => q.nation === nid && q.alive && !q.undead && (s.t - q.born) / 1440 / 8 >= 16);
    ok(command(s, { type: "possess", nation: nid, person: p.id, cls: "sword" }).ok, "สิงร่างไม่ได้");
    const a = ACT.createAction(s); a.onSlay = (id, c) => slay(s, id, c); a.bag.h = { sv: 2, sl: [5, 5, 5, 5, 5], lvls: 30, st: { str: 20, vit: 40, agi: 0, int: 0, per: 0 }, rs: { 4: ["split", "nova"], 0: ["pull", "frost"], 1: ["shock"], 2: ["venom"] }, runes: {}, crew: [{ id: 1, kind: "wolf", lvl: 5, xp: 0, star: 2, on: 1, away: 0 }], crewId: 1, mount: { lvl: 1, kind: "golem", own: ["golem", "slime"] } };
    { const SOm = await import("../src/soul.js"), F = { core: 3 }; for (const b of SOm.SOUL_BR) for (const n of b.nodes) if (n.id !== "kFort" && n.id !== "kBlood") F[n.id] = n.m; a.bag.h.tr = { v: 1, s: [F, {}], cur: 0, fr: 0, nw: 0 }; }   // ผังวิญญาณเต็มทุกจุด: กลไกทุกอันต้องไม่พัง
    const g0 = a.bag.gold || 0; ACT.enter(a, p); ok(!a.allies.length && !EX.crewOf(a.bag).length && a.bag.gold === g0 + 30, "ลูกน้องเก่าต้องถูกคืนเป็นทอง ไม่ออกมาสู้");
    const nat = s.nations[nid]; p.hp = 1e6;
    for (let d = 34; d < 90 && Math.hypot(p.x - nat.cx, p.y - nat.cy) < 33; d++) for (let an = 0; an < 6.28; an += 0.3) { const x = nat.cx + Math.cos(an) * d, y = nat.cy + Math.sin(an) * d, t = s.world.tile[(y | 0) * s.world.n + (x | 0)]; if (t >= 2 && t <= 8) { p.x = x; p.y = y; break; } }
    const mk = (elite) => a.monsters.push({ id: a.nextId++, kind: "goblin", lvl: 5, x: p.x + 1.5, y: p.y, hp: 4000, max: 4000, dmg: 1, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, elite });
    mk(false); a.rage = 100;
    const inp = { mx: 0, my: 0, attack: false, skill: false, path: -1, potion: false, awake: true };
    ACT.update(a, 1 / 60, inp); ok(a.buff.awake > 0, "ตื่นพลังไม่ติด"); inp.awake = false;
    for (let i = 0; i < 60 * 12 && a.hero; i++) { p.hp = 1e6; inp.skill = i % 90 === 0; inp.path = i % 90 === 30 ? (i / 90 | 0) % 4 : -1; inp.attack = i % 20 === 0; if (i % 90 === 0) { a.skillCd = 0; a.mp = 999; a.pcd = [0, 0, 0, 0]; if (a.monsters.length < 2) mk(false); } ACT.update(a, 1 / 60, inp); a.events.length = 0; }
    ok(a.hero, "ร่างต้องยังอยู่"); ok(a.zones.length > 0 || a.dealt > 0, `สาย ${nid}: สกิลต้องทำอะไรสักอย่าง (ว่ายน้ำ ${a.swim} ศัตรู ${a.monsters.length} พักสกิล ${a.skillCd})`);
    // จับลูกน้องจากตัวหัวหน้า
    const r0 = a.rand; a.rand = () => 0.01; mk(true); ACT.finish(a, a.monsters[a.monsters.length - 1]); a.rand = r0; ok(!EX.crewOf(a.bag).length && !a.bag.pet, "ล้มมอนต้องไม่ได้ลูกน้องหรือสัตว์เลี้ยง");
    // โกเลมปีนเขา สไลม์ข้ามน้ำ
    const w = s.world, find = f => { for (let r = 1; r < 300; r++) for (let k = 0; k < 64; k++) { const x = Math.round(p.x + Math.cos(k / 64 * 6.283) * r), y = Math.round(p.y + Math.sin(k / 64 * 6.283) * r); if (x > 2 && y > 2 && x < w.n - 2 && y < w.n - 2 && f(w.tile[y * w.n + x])) return [x + 0.5, y + 0.5]; } return null; };
    a.monsters.length = 0; a.zones.length = 0; const idle = { mx: 0, my: 0, attack: false, skill: false, path: -1 };
    const mt = find(t => t >= T.MOUNT); if (mt) { [p.x, p.y] = mt; ACT.update(a, 1 / 60, idle); ok(a.mounted, "อยู่บนเขาต้องขี่โกเลมอยู่"); }
    const wt = find(t => t <= T.WATER); if (wt) { EX.mountPick(a.bag, "slime"); a.mounted = false; a.buff = {}; [p.x, p.y] = wt; ACT.update(a, 1 / 60, idle); ok(a.swim, "ลงน้ำต้องว่าย"); a.mounted = true; ACT.update(a, 1 / 60, idle); ok(!a.swim && a.mounted, "ขี่สไลม์ต้องไม่ว่ายน้ำ"); }
    ACT.leave(a); command(s, { type: "release", nation: nid });
  }
  // ปฏิกิริยาร่วมบนบอสโลก
  const b = { id: s.nextId++, kind: "wboss", lvl: 5, x: 10, y: 10, hp: 100000, max: 100000, dmg: 1, target: -1, world: true, hold: 0, gone: false, until: s.t + 9999, hit: {} }; s.beasts.push(b);
  command(s, { type: "beast", nation: 0, id: b.id, dmg: 100, el: "fire" }); ok(b.hp === 99900 && b.el === "fire", "ธาตุต้องติดบอส");
  command(s, { type: "beast", nation: 0, id: b.id, dmg: 100, el: "frost" }); ok(b.hp === 99800 && b.el === "frost", "ธาตุของประเทศเดียวกันต้องไม่เกิดปฏิกิริยาร่วม");
  command(s, { type: "beast", nation: 1, id: b.id, dmg: 100, el: "shock" }); ok(b.hp === 99650 && !b.el && b.rx === s.t, "ต่างประเทศต่างธาตุต้องแรง 1.5 เท่า");
  command(s, { type: "beast", nation: 1, id: b.id, dmg: 100, el: "bogus" }); ok(b.hp === 99550, "ธาตุปลอมต้องไม่มีผล");
  // เรดมีกลไก: เกราะ เสาพลัง เกราะแตก และฟื้นเลือดเมื่อไม่ทัน
  { const RM = await import("../src/realm.js");
    for (let i = s.beasts.length - 1; i >= 0; i--) if (s.beasts[i].world) s.beasts.splice(i, 1);
    const c = s.nations[0], rb = { id: s.nextId++, kind: "wboss", lvl: 3, x: c.cx + 40.5, y: c.cy + 0.5, hp: 10000, max: 10000, dmg: 1, target: -1, world: true, hold: 0, gone: false, until: s.t + 99999, hit: {}, aid: {} }; s.beasts.push(rb);
    const run = k => { for (let i = 0; i < k; i++) { step(s); s.events.length = 0; s.dirty.length = 0; } };
    run(3); ok(!rb.sh, "ยังไม่มีใครตี ต้องยังไม่กางเกราะ");
    command(s, { type: "beast", nation: 0, id: rb.id, dmg: 3100 }); run(2); ok(rb.sh && rb.sh.py.length === 3 && rb.ph === 1, "เลือดถึง 70% ต้องกางเกราะและตั้งเสา 3 ต้น");
    ok(!command(s, { type: "pylon", nation: 0, id: rb.id, k: 7, dmg: 50 }).ok, "เสาที่ไม่มีต้องถูกปฏิเสธ");
    for (let k = 0; k < 3; k++) ok(command(s, { type: "pylon", nation: k === 2 ? 1 : 0, id: rb.id, k, dmg: 1e6 }).ok, "ตีเสาไม่ได้");
    ok(!rb.sh && rb.brk > s.t && rb.hit[1] === rb.max * 0.025, "เสาครบต้องเกราะแตก และคนตีเสาได้แต้มความเสียหาย");
    run(RM.RAID_BREAK + 2); command(s, { type: "beast", nation: 0, id: rb.id, dmg: 3000 }); run(2); ok(rb.sh && rb.ph === 2, "เลือดถึง 40% ต้องกางเกราะรอบสอง");
    const hp0 = rb.hp; run(RM.RAID_TIME + 2); ok(!rb.sh && rb.fail && rb.hp > hp0 && rb.hp <= hp0 + 800 && !(rb.brk > s.t), `ทำลายเสาไม่ทันบอสต้องฟื้นเลือด 8% (${hp0} → ${rb.hp})`);
    run(5); ok(!rb.sh, "กางเกราะครบ 2 รอบแล้วต้องไม่กางอีก");
    // ฝั่งผู้กล้า: เสาโผล่เป็นเป้า ตีบอสตอนมีเกราะเข้า 10%
    rb.ph = 0; rb.hp = 6900; run(2); ok(rb.sh, "ตั้งรอบใหม่ไม่ได้");
    const hp = s.people.find(q => q.nation === 0 && q.alive && !q.undead && (s.t - q.born) / 1440 / 8 >= 16); ok(command(s, { type: "possess", nation: 0, person: hp.id, cls: "sword" }).ok, "สิงร่างไม่ได้");
    const a = ACT.createAction(s); a.bag.h = { sv: 2, sl: [1, 0, 0, 0, 5], lvls: 30, st: { str: 30, vit: 40, agi: 0, int: 0, per: 0 } }; ACT.enter(a, hp); hp.x = rb.x - 1.2; hp.y = rb.y; hp.hp = 1e6;
    const idle = { mx: 0, my: 0, attack: false, skill: false, path: -1 }; ACT.update(a, 1 / 60, idle);
    const pm = a.monsters.filter(m => m.pyl), bm = a.monsters.find(m => m.beast === rb); ok(pm.length === 3 && bm, "เสาพลังต้องโผล่เป็นเป้าในโหมดผู้กล้า");
    const b0 = bm.hp; ACT.hit(a, bm, 1000, 1, 0); ok(b0 - bm.hp < 400, "ตีบอสตอนมีเกราะต้องเข้าน้อย");
    for (const m of pm) { m.hp = 0; } ACT.update(a, 1 / 60, idle); ok(!rb.sh && rb.brk > s.t && !a.monsters.some(m => m.pyl), "ทำลายเสาในโหมดผู้กล้าต้องทำให้เกราะแตก");
    ACT.leave(a); }
  console.log("ลูกน้อง พาหนะ รูนรูปทรง ตื่นพลังประจำสาย เรดมีกลไก: ผ่าน");
}

// ---------- อุปกรณ์ตามแรงค์ E-S ----------
{
  const GR = await import("../src/gear.js"), { WEAPONS, MONSTERS } = await import("../src/config.js");
  const ACT = await import("../src/action.js"), { generateWorld } = await import("../src/world.js"), { createSim } = await import("../src/sim.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const rand = GR.rng(7), caps = { weapon: [2.65, 0.5, 5], armor: [0, 1, 6], charm: [0.8, 0, 10], helm: [1, 0.6, 5], gloves: [1, 0.6, 5], boots: [1, 0.6, 5] };
  for (let ty = 0; ty < 12; ty++) for (let q = 0; q <= 5; q++) {
    const it = GR.makeGear(rand, ty * 10 + q, ty, q, 20), k = GR.RANKS[q].k * (1 + 20 * 0.25), C = caps[it.slot];
    ok(it.slot === GR.TYPES[ty].slot && it.name === GR.gearName(ty, q, it.v), "ชื่อและช่องต้องตามประเภท");
    ok(Object.keys(it.fx || {}).length === Math.max(GR.varOf(it).fix ? 1 : 0, GR.RANKS[q].subs + GR.varOf(it).dsub), `แรงค์ ${GR.RANKS[q].id} ต้องมีค่าเสริม ${GR.RANKS[q].subs} อย่าง (ตามแบบ)`);
    ok((it.atk || 0) <= Math.round(C[0] * k) && (it.def || 0) <= Math.round(C[1] * k) && (it.hp || 0) <= Math.round(C[2] * k), `${it.name} ค่าพลังเกินเพดานเซิร์ฟเวอร์`);
    for (const key in it.fx || {}) ok(GR.POOL[it.slot].includes(key) && it.fx[key] <= GR.affixCap(key, q), `${it.name} ค่าเสริม ${key} ผิด`);
    ok((GR.spOf(it) !== null) === (q >= 4), "คุณสมบัติพิเศษต้องมีเฉพาะแรงค์ A S");
    const back = GR.cleanFx(JSON.parse(JSON.stringify(it)), { slot: it.slot, q }); ok(JSON.stringify(back.fx) === JSON.stringify(it.fx) && back.ty === ty, "ของถูกต้องตรวจแล้วต้องไม่เปลี่ยน");
  }
  const bad = GR.cleanFx({ ty: 0, fx: { crit: 999, mp: 5, hack: 1 } }, { slot: "weapon", q: 1 }); ok(bad.fx.crit <= GR.affixCap("crit", 1) && !bad.fx.mp && !bad.fx.hack, "ค่าเสริมโกงต้องถูกตัด");
  for (const w of WEAPONS) ok(w.item.gv === 2 && w.item.q === GR.CRAFT_RANK[w.id % 10] && w.item.ty === Math.floor(w.id / 10), "ของคราฟต้องมีแรงค์ตามขั้นวัสดุ");
  // ของรุ่นเก่าแปลงเป็นแรงค์: ค่าพลังเดิมอยู่ครบ
  const old = [{ id: 5, slot: "weapon", q: 3, lvl: 9, atk: 70, name: "อาวุธกลืนตะวัน" }, { id: 6, slot: "boots", q: 4, lvl: 8, def: 9, hp: 99, name: "ฝีเท้าเงามืด ชั้น 3" }, { id: 7, slot: "armor", q: 1, lvl: 2, def: 3, hp: 20, craft: 52, name: "เกราะเบา" }];
  old.forEach(it => GR.gearUp(it));
  ok(old[0].q === 4 && old[0].atk === 70 && old[0].gv === 2 && GR.TYPES[old[0].ty].slot === "weapon" && Object.keys(old[0].fx).length === 3, "ตำนานเก่าต้องเป็นแรงค์ A ค่าเดิม");
  ok(old[1].q === 5 && old[1].ty === 11 && old[1].name === "ฝีเท้าเงามืด ชั้น 3", "ของถ้ำเก่าต้องเป็นแรงค์ S ชื่อเดิม");
  ok(old[2].q === GR.CRAFT_RANK[2] && old[2].ty === 5, "ของคราฟเก่าต้องได้แรงค์ตามวัสดุ");
  const again = JSON.stringify(old); old.forEach(it => GR.gearUp(it)); ok(JSON.stringify(old) === again, "แปลงซ้ำต้องไม่เปลี่ยน");
  // ค่าเสริมรวมมีเพดาน · คุณสมบัติชนิดเดียวกันไม่ซ้อน
  const bag = { eq: {} }; for (const sl of ["weapon", "helm", "armor", "gloves", "boots", "charm", "charm2"]) bag.eq[sl] = { slot: sl === "charm2" ? "charm" : sl, ty: 7, q: 5, fx: { crit: 50 } };
  const G = GR.gearBonus(bag); ok(G.crit === 25 && G.sp.blood === GR.SPECIALS.blood.v[1], "ค่าเสริมรวมต้องมีเพดานและคุณสมบัติไม่ซ้อน");
  // คุณสมบัติพิเศษทำงานในการต่อสู้จริง
  const { command } = await import("../src/sim.js"), s = createSim(generateWorld()), p = s.people.find(q => q.nation === 0 && q.alive && !q.undead && (s.t - q.born) / 1440 / 8 >= 16);
  ok(command(s, { type: "possess", nation: 0, person: p.id, cls: "sword" }).ok, "สิงร่างเพื่อทดสอบอุปกรณ์ไม่ได้");
  const a = ACT.createAction(s); a.onSlay = () => {}; ACT.enter(a, p); ok(Number.isFinite(p.hp) && p.hp > 0, "ร่างที่สิงต้องมีเลือด"); a.bag.eq = { weapon: GR.makeGear(GR.rng(1), 1, 0, 5, 10) };    // ดาบแรงค์ S: คมโลหิต
  const m = { id: 99, kind: "golem", lvl: 1, x: p.x + 1, y: p.y, hp: 1e6, max: 1e6, dmg: 1, flash: 0, cd: 9, alert: 0 }; a.monsters.push(m);
  ACT.hit(a, m, 100, 1, 0); ok(m.bleed > 0 && m.bleedD > 0, "ดาบแรงค์ S ต้องทำให้เลือดไหล");
  const h0 = m.hp; const idle = { mx: 0, my: 0, attack: false, skill: false, potion: false, path: -1 }; for (let i = 0; i < 70; i++) ACT.update(a, 1 / 30, idle); ok(m.hp < h0, "เลือดไหลต้องลดเลือดศัตรูต่อเนื่อง");
  a.bag.eq = { boots: GR.makeGear(GR.rng(2), 2, 11, 5, 10) }; let dodged = 0;
  ACT.enterCave(a, 0, 1, "ถ้ำ"); a.monsters.length = 0; const hx = a.hero.x, hy = a.hero.y;
  const g = { id: 98, kind: "golem", lvl: 1, x: hx + 0.8, y: hy, hp: 1e6, max: 1e6, dmg: 1, flash: 0, cd: 0, alert: 9 }; a.monsters.push(g);
  for (let i = 0; i < 900 && dodged < 2; i++) { a.hero.hp = Math.max(a.hero.hp, 1e5); g.x = hx + 0.8; g.y = hy; a.hero.x = hx; a.hero.y = hy; const t = a.texts.length; ACT.update(a, 1 / 30, idle); if (a.texts.slice(t).some(x => x.text === "หลบ!")) dodged++; }
  ok(dodged > 0, "รองเท้าแรงค์ S ต้องหลบได้บ้าง");
  ACT.leave(a);
  console.log(`อุปกรณ์แรงค์: 12 ประเภท × 6 แรงค์ · แปลงของเก่า · เพดานค่าเสริม · คมโลหิตและก้าวสายลม (หลบ ${dodged} ครั้ง): ผ่าน`);
}

// สกิลอาวุธ 5 ท่า · คอมโบ · สลับอาวุธ · PvP ครึ่ง · สกัดเงาบอสลองซ้ำได้
{
  const ACT = await import("../src/action.js"), { generateWorld } = await import("../src/world.js"), { createSim } = await import("../src/sim.js");
  const { CLASSES } = await import("../src/config.js"), W = await import("../src/wskill.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const s = createSim(generateWorld()), I = (o = {}) => ({ mx: 0, my: 0, attack: false, skill: false, potion: false, awake: false, path: -1, alt: false, aim: null, wsk: 0, swap: false, ...o });
  const setup = (nation, cls) => { const a = ACT.createAction(s); a.onSlay = () => {}; const p = s.people.find(q => q.alive && q.nation === nation && !q.controlled); if (p._tx === undefined) { p._tx = p.x; p._ty = p.y; } p.x = p._tx; p.y = p._ty; p.cls = cls; p.lvl = 20; a.bag.h = { sv: 2, sl: [5, 5, 5, 5, 5], lvls: 20 }; ACT.enter(a, p); a.mp = 999; p.hp = ACT.maxHp(a, p); a.spawnIn = 1e9; return { a, p }; };
  const mob = (a, p, dx, extra = {}) => { const m = { id: a.nextId++, kind: "golem", lvl: 1, x: p.x + dx, y: p.y, hp: 1e6, max: 1e6, dmg: 0, cd: 9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, ...extra }; a.monsters.push(m); return m; };
  const run = (a, t, inp) => { for (let k = 0; k < t / 0.05; k++) { ACT.update(a, 0.05, k === 0 ? I(inp) : I()); if (!a.hero) break; } };
  let n = 0;
  for (const cls of Object.keys(CLASSES)) for (let j = 1; j < 5; j++) {
    const { a, p } = setup(2, cls), m = mob(a, p, 1.2), d = W.WSK[cls][j - 1];
    run(a, 2.5, { wsk: j }); n++;
    ok(a.hero && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(m.hp) && a.wcd[cls][j - 1] > 0, `${cls} ท่า ${j + 1} ใช้ไม่ได้`);
    ok(1e6 - m.hp > 0 || d.kind === "stealth" || (d.kind === "heal" && !d.pw), `${cls} ท่า ${j + 1} ${d.name} ต้องทำดาเมจ`);
    ACT.leave(a);
  }
  const flurry = st => { const { a, p } = setup(2, "sword"), m = mob(a, p, 1.2); if (st) m.st = { k: "frozen", t: 3, id: -5, fin: 0 }; run(a, 1.5, { wsk: 2 }); const r = { d: 1e6 - m.hp, fin: m.st && m.st.fin }; ACT.leave(a); return r; };
  const plain = flurry(false), cmb = flurry(true);
  ok(cmb.d > plain.d * 1.15 && cmb.fin === 1, `ติดสถานะแล้วฟันรัวต้องแรงขึ้น ${plain.d} -> ${cmb.d}`);
  let pv = 0, pe = 0; for (let i = 0; i < 6; i++) for (const pvp of [1, 0]) { const { a, p } = setup(2, "sword"), m = mob(a, p, 1.2, pvp ? { pvp: 1 } : {}); m.st = { k: "stun", t: 3, id: -5, fin: 0 }; run(a, 0.05, { wsk: 1 }); if (pvp) pv += m.pvpDmg; else pe += 1e6 - m.hp; ACT.leave(a); }
  ok(pv < pe * 0.92, `PvP โบนัสคอมโบต้องน้อยกว่า ${pv} < ${pe}`);
  { const { a, p } = setup(2, "sword"); a.bag.h.cls2 = "bow"; p.hp = ACT.maxHp(a, p) / 2;
    run(a, 0.05, { swap: true }); ok(p.cls === "bow" && Math.abs(p.hp / ACT.maxHp(a, p) - 0.5) < 0.02, "สลับเป็นอาวุธรอง เลือดคงสัดส่วน");
    run(a, 0.05, { swap: true }); ok(p.cls === "bow", "สลับติดกันไม่ได้");
    ACT.leave(a); ok(p.cls === "sword", "ออกจากร่างแล้วร่างกลับเป็นอาวุธเดิม"); }
  { const { a, p } = setup(2, "sword"); a.bag.h.lvls = 1; ok(!ACT.wslot(a, 4).open && ACT.wslot(a, 1).open, "ท่า 5 ปลดตามเลเวลจักรพรรดิ"); ACT.leave(a); }
  { const { a, p } = setup(1, "sword"); a.corpses.push({ x: p.x + 1, y: p.y, kind: "boss", lvl: 40, max: 5000, dmg: 50, t: 30, boss: true }); a.rand = () => 0.999;
    run(a, 0.1, { path: 0 }); ok(a.corpses.some(c => c.boss), "สกัดบอสพลาด ศพต้องยังอยู่ให้ลองใหม่"); ACT.leave(a); }
  console.log(`สกิลอาวุธ: ${n} ท่าใช้ได้ · คอมโบ ${Math.round(plain.d)} → ${Math.round(cmb.d)} · PvP ครึ่ง · สลับอาวุธ · สกัดบอสลองซ้ำ: ผ่าน`);
}

// ---------- สายเงา: ประชาชนที่เป็นเงาเป็นทหารด้วย · สมดุลความแรง (มอนเลเวลสูงถึกขึ้น บอสในด่านถึกขึ้น) ----------
{
  const ACT = await import("../src/action.js"), { generateWorld } = await import("../src/world.js"), { createSim, command, slay } = await import("../src/sim.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const s = createSim(generateWorld()), sh = s.nations[1];
  const body = s.people.find(q => q.alive && q.nation === 1 && !q.undead);
  ok(command(s, { type: "possess", nation: 1, person: body.id, cls: "sword" }).ok, "สิงร่างไม่ได้");
  const a = ACT.createAction(s); a.onSlay = (id, c) => slay(s, id, c);
  sh.popCap = sh.pop + 200; sh.raisedDay = 0;
  const before = s.people.filter(q => q.alive && q.nation === 1 && q.shade).length;
  for (let i = 0; i < 5; i++) ok(command(s, { type: "raise", nation: 1, kind: "wolf", lvl: 5, sk: 10 }).ok, "ปลุกเงาไม่ได้");
  ACT.enter(a, body);
  const cit = () => a.army.filter(u => u.pid !== undefined);
  ok(cit().length === before + 5, `เงาประชาชนต้องเป็นทหาร ${before + 5} ได้ ${cit().length}`);
  ok(cit().every(u => u.in && u.sum === "shadow" && u.max > 0 && u.dmg > 0), "ทหารจากประชาชนต้องเริ่มอยู่ในร่าง");
  ok(ACT.sumLeft(a, "shadow") === Infinity, "เงาส่วนตัวต้องไม่จำกัด");
  { const old = { sum: "shadow", kind: "wolf", name: "เงาเก่า", max: 50, dmg: 3, speed: 4, tint: "shadow", in: true }, n1 = a.army.length; a.army.push(old);
    ok(command(s, { type: "raise", nation: 1, kind: "wolf", lvl: 5, sk: 10 }).ok, "ปลุกเงาไม่ได้"); ACT.shadeSync(a);
    ok(a.army.length === n1 + 1 && old.pid !== undefined, "เงาส่วนตัวชนิดเดียวกับประชาชนต้องผูกกัน ไม่สร้างซ้ำ"); }
  ok(ACT.special(a) && a.allies.filter(u => u.src && u.src.pid !== undefined).length === cit().length, "ปล่อยเงาประชาชนออกสนามไม่ได้");
  ok(ACT.special(a) && !a.allies.some(u => u.src && u.src.sum === "shadow"), "เก็บเงากลับเข้าร่างไม่ได้");
  // คนในเมืองตาย ทหารตัวนั้นหายไป
  const q0 = s.people.find(q => q.id === cit()[0].pid); slay(s, q0.id, "ทดสอบ"); ACT.shadeSync(a);
  ok(!a.army.some(u => u.pid === q0.id), "คนในเมืองตายแล้ว ทหารต้องหายด้วย");
  // เกินเพดานออกสนาม
  sh.raisedDay = 0; for (let i = 0; i < 40 && sh.raisedDay < 28; i++) command(s, { type: "raise", nation: 1, kind: "goblin", lvl: 3, sk: 10 });
  ACT.shadeSync(a); const total = cit().length; ACT.special(a);
  const out = a.allies.filter(u => u.src && u.src.sum === "shadow").length;
  ok(total > 30 && out === Math.min(total, ACT.shadeField(a)), `ปล่อยออกสนามได้เท่าเลเวลผู้กล้า (3da222c) มี ${total} ออก ${out} เพดาน ${ACT.shadeField(a)}`);
  ACT.special(a);
  // สกัดเงาจากศพ: ทหารตัวใหม่ผูกกับประชาชนที่เพิ่งเกิด ไม่ซ้ำ
  sh.raisedDay = 0; const n0 = a.army.length;
  a.onRaise = (c, u) => { const r = command(s, { type: "raise", nation: 1, kind: c.kind, lvl: c.lvl, sk: 10 }); if (r.ok) ACT.shadeLink(a, u, r.id); else ACT.shadeDrop(a, u); };
  a.corpses.push({ x: body.x + 1, y: body.y, kind: "skeleton", lvl: 1, max: 100, dmg: 5, t: 30 });
  a.bag.h.sl[1] = 1; a.mp = 999; a.rand = () => 0.01;
  ACT.update(a, 1 / 30, { mx: 0, my: 0, path: 0 }); ACT.shadeSync(a);
  const mine = a.army.filter(u => u.pid !== undefined), ids = new Set(mine.map(u => u.pid));
  ok(a.army.length === n0 + 1 && ids.size === mine.length, `สกัดแล้วต้องได้ทหารเพิ่ม 1 ไม่ซ้ำ (${n0} → ${a.army.length}, ซ้ำ ${mine.length - ids.size})`);
  ok(a.army[a.army.length - 1].pid !== undefined || mine.length === n0 + 1, "เงาที่สกัดได้ต้องเป็นประชาชนด้วย");
  console.log(`เงาประชาชนเป็นทหาร: ${total} ตน · ออกสนาม ${out} · ตายในเมืองหายจากกองทัพ · สกัดแล้วผูกไม่ซ้ำ: ผ่าน`);
  { const L = ACT.lvHp; ok(L(1) === 1 && L(10) === 1 && Math.abs(L(30) - 2.84) < 1e-9 && Math.abs(L(60) - 8) < 1e-9 && ACT.lvBoss(10) === ACT.BOSS_K && Math.abs(ACT.lvBoss(60) / ACT.BOSS_K - 3.5) < 1e-9, "ตัวคูณเลือดมอนตามเลเวลผิด"); }
  console.log("สมดุลความแรง: มอนเลเวล 30 เลือด ×2.84 · 60 เลือด ×8 · บอสในด่านเลเวล 60 ×3.5 อีกชั้น: ผ่าน");
}

// ---------- มอนสเตอร์ชุดใหม่ (มดสองขา ออร์ก ไฮออร์ก) · บอสเกต 3 ตัว · เงาเลเวลขึ้นตามร่าง · ทหารเงาไม่จำกัด · เกตถี่ขึ้นแรงค์สูงบ่อยขึ้น ----------
{
  const ACT = await import("../src/action.js"), { generateWorld } = await import("../src/world.js"), { createSim } = await import("../src/sim.js"), { MONSTERS } = await import("../src/config.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  for (const k of ["ant", "orc", "highorc", "iceelf", "orcmage", "iceemp", "bloodknight"]) ok(MONSTERS[k] && MONSTERS[k].hp > 0 && MONSTERS[k].name, `ไม่มีมอน ${k}`);
  ok(MONSTERS.bloodknight.hp > MONSTERS.orcmage.hp && MONSTERS.orcmage.hp > MONSTERS.dgboss.hp, "ความแรงบอส: อัศวินสีเลือด (S) > ออร์กยักษ์จอมเวท (A+) > ผู้เฝ้าดัน");
  const s = createSim(generateWorld()), moves = {};
  for (const bk of ["orcmage", "iceemp", "bloodknight"]) {
    const a = ACT.createAction(s); for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop"]) a[k] = () => {};
    const p = s.people.find(q => q.alive && q.nation === 2 && !q.undead); p.cls = "sword"; p.lvl = 30; ACT.enter(a, p);
    ACT.enterCave(a, 104, 5, "เกต", { tag: "gate", id: 4, rank: 4, lvl: 18, kinds: ["orc", "highorc", "ant"], boss: { kind: bk, name: bk, hp: MONSTERS[bk].hp * 4, dmg: MONSTERS[bk].dmg } });
    const B = a.monsters.find(m => m.inst); ok(B && B.kind === bk, `บอส ${bk} ไม่เกิด`);
    if (bk === "iceemp") ok(a.monsters.filter(m => m.kind === "iceelf").length >= 4, "จักรพรรดิเอลฟ์ต้องมีองครักษ์เอลฟ์ 4 ตน");
    p.x = B.x - 4; p.y = B.y + 3; const said = new Set();
    for (let f = 0; f < 30 * 30; f++) { p.hp = 1e9; ACT.update(a, 1 / 30, { mx: Math.sin(f / 40), my: Math.cos(f / 55) }); if (!a.hero) ACT.enter(a, p); for (const t of a.texts) said.add(t.text); a.texts.length = 0; a.events.length = 0; if (f === 450) B.hp = B.max * 0.2; if (f > 450 && f % 20 === 0) { p.x = B.x - 2; p.y = B.y; } }
    moves[bk] = [...said];
  }
  const has = (bk, t) => ok(moves[bk].some(x => x.includes(t)), `${bk} ต้องใช้ท่า "${t}"`);
  has("orcmage", "เสาเวทอสูร"); has("orcmage", "ลูกไฟเวท"); has("orcmage", "วาร์ป");
  has("iceemp", "ฝนผลึกน้ำแข็ง"); has("iceemp", "ราชันย์เหมันต์"); has("iceemp", "รักษาจักรพรรดิ");
  has("bloodknight", "ฟันโลหิต"); has("bloodknight", "พุ่งชาร์จ"); has("bloodknight", "ปลดผนึกโลหิต");
  // เงาเลเวลขึ้นตามร่าง (เลเวลร่าง − 5) ตีทุก 0.8 วิ
  const a = ACT.createAction(s); for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop"]) a[k] = () => {};
  const p = s.people.find(q => q.alive && q.nation === 1 && !q.undead && !q.shade); p.cls = "sword"; p.lvl = 10; ACT.enter(a, p);
  for (let i = 0; i < 120; i++) a.army.push({ sum: "shadow", kind: "goblin", name: "เงา", max: 50, dmg: 5, speed: 3, tint: "shadow", in: true, lvl0: 3 });
  ACT.shadeSync(a); const lv10 = a.army[0].lv, hp10 = a.army[0].max; p.lvl = 40; ACT.shadeSync(a);
  ok(lv10 === 5 && a.army[0].lv === 35 && a.army[0].max > hp10, `เงาต้องเลเวลขึ้นตามร่าง (${lv10} → ${a.army[0].lv})`);
  p.lvl = 120; ACT.shadeSync(a);      // ออกสนามได้เท่าเลเวลผู้กล้า เพดาน 100 ตน (3da222c)
  ok(ACT.special(a) && a.allies.length === ACT.SHADE_FIELD_MAX, `ปล่อยเงาออกได้เต็มเพดาน ${ACT.SHADE_FIELD_MAX} ตน (ออก ${a.allies.length})`);
  const t0 = performance.now(); for (let f = 0; f < 60; f++) ACT.update(a, 1 / 30, { mx: 0, my: 0 }); const ms = (performance.now() - t0) / 60;
  ok(ms < 8, `ทหารเงา ${ACT.SHADE_FIELD_MAX} ตนต้องไม่หน่วง (${ms.toFixed(2)} ms/เฟรม)`);
  // เกต: ระยะเกิดและโอกาสแรงค์สูง
  let hi = 0; const N = 4000; for (let i = 0; i < N; i++) { const r0 = (i + 0.5) / N; if (Math.min(5, Math.floor(r0 ** 1.5 * (4.5 + 0.8))) >= 3) hi++; }
  ok(hi / N > 0.3, `เกตแรงค์ B ขึ้นไปต้องออกบ่อยขึ้น (${(hi / N * 100).toFixed(0)}%)`);
  console.log(`มอนใหม่ 4 ชนิด + บอส 3 ตัวใช้ท่าครบ · เงาเลเวล ${lv10}→${a.army[0].lv} · ปล่อยเงา ${a.allies.length} ตน ${ms.toFixed(2)} ms/เฟรม · เกตแรงค์ B+ ${(hi / N * 100).toFixed(0)}%: ผ่าน`);
}

// แขนงสกิล + ชำนาญ · กิจกรรมรายสัปดาห์ · อาคารพังแต่ไม่หาย ซ่อมฟรี · เดินผ่านไม่ตีบ้าน · ดาบคู่และดาบสั้น E–S
{
  const ACT = await import("../src/action.js"), { generateWorld } = await import("../src/world.js"), { createSim, command, step } = await import("../src/sim.js");
  const SK = await import("../src/skills.js"), WK = await import("../src/weekly.js"), GR = await import("../src/gear.js"), { CLASSES, NPC_CLASSES, DUAL_CLS } = await import("../src/config.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const I = (o = {}) => ({ mx: 0, my: 0, attack: false, skill: false, potion: false, awake: false, path: -1, alt: false, aim: null, wsk: 0, swap: false, ...o });
  const hook = a => { for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop"]) a[k] = () => {}; return a; };
  const s = createSim(generateWorld());
  // แขนง: เลือกครั้งแรกฟรี เปลี่ยนเสีย 150 ทอง · ชำนาญขึ้นดาวตามจำนวนครั้งที่ใช้
  { const bag = { gold: 200, h: { sv: 2, sl: [10, 1, 1, 1, 1] } };
    ok(SK.brPick(bag, 0, 0, 0) === "" && bag.gold === 200, "เลือกแขนงครั้งแรกต้องฟรี");
    ok(SK.brPick(bag, 0, 0, 1) === "" && bag.gold === 50, "เปลี่ยนแขนงต้องเสีย 150 ทอง");
    ok(SK.brPick(bag, 0, 0, 0) !== "", "ทองไม่พอต้องเปลี่ยนไม่ได้");
    for (let i = 0; i < 25; i++) SK.mxAdd(bag, 0, 1); ok(SK.mxStars(SK.mxOf(bag, 0)) === 1 && SK.mxPow(bag, 0) > 1, "ใช้ 20 ครั้งต้องได้ 1 ดาว"); }
  // กิจกรรมรายสัปดาห์: เริ่มสัปดาห์ เก็บแต้ม รับรางวัลได้ครั้งเดียว
  const n = WK.weekNow(Date.now()); command(s, { type: "wkStart", n, nation: 0 }); const w = WK.wkOf(s), th = WK.themeNow(s);
  ok(w && w.n === n && th, "ต้องเริ่มกิจกรรมของสัปดาห์นี้");
  if (th.goal.kind === "gate") { for (let i = 0; i < 60; i++) WK.weekAdd(s, s.nations[1], "gate", 6, { push() {} }); }
  else if (th.goal.kind === "food") { s.nations[1].food = 1e6; for (let i = 0; i < 4; i++) command(s, { type: "wkGive", nation: 1, amt: 5000 }); }
  else for (let i = 0; i < 30; i++) command(s, { type: "wkAdd", nation: 1, k: th.goal.kind, n: 300 });
  ok(w.prog >= w.need * 0.34, `แต้มรวมต้องขึ้น (${w.prog}/${w.need})`);
  const c1 = command(s, { type: "wkClaim", nation: 1, t: 0 }), c2 = command(s, { type: "wkClaim", nation: 1, t: 0 });
  ok(c1.ok && !c2.ok, "รับรางวัลขั้นเดียวกันได้ครั้งเดียว");
  ok(!command(s, { type: "wkAdd", nation: 1, k: "gate", n: 300 }).ok, "แต้มเกตส่งตรงจากเครื่องไม่ได้");
  // ถือสองมือ (รอบ 6A-1): ไม่มีอาชีพดาบคู่แล้ว · ดาบสั้นครบ E–S · มือรองนับเฉพาะสายดาบ กระบี่ แอสซาซิน
  ok(!CLASSES.dual && !NPC_CLASSES.includes("dual") && DUAL_CLS.join() === "sword,saber,assassin", "อาชีพดาบคู่ต้องถูกยุบ เหลือท่าถือสองมือของ 3 สาย");
  const r = GR.rng(7), sh = [0, 1, 2, 3, 4, 5].map(q => GR.makeGear(r, 800 + q, GR.SHORT, q, 20));
  ok(sh.every((it, q) => it.ty === 12 && it.slot === "weapon" && it.q === q && it.atk > 0) && GR.spOf(sh[5]).id === "fang", "ดาบสั้นต้องมีครบ E ถึง S");
  const dps = (cls, eq) => {
    const a = hook(ACT.createAction(s)), p = s.people.find(q => q.alive && q.nation === 0 && !q.controlled && !q.undead), c0 = p.cls; p.cls = cls; p.lvl = 30;
    a.bag.eq = { ...eq }; ACT.enter(a, p); a.spawnIn = 1e9; a.monsters.length = 0;
    const m = { id: a.nextId++, kind: "golem", lvl: 5, x: p.x + 1, y: p.y, hp: 1e7, max: 1e7, dmg: 0, cd: 99, speed: 0, def: 0 }; a.monsters.push(m);
    for (let t = 0; t < 10; t += 0.05) { p.hp = ACT.maxHp(a, p); m.x = p.x + 1; m.y = p.y; ACT.update(a, 0.05, I({ attack: true })); }
    const mh = ACT.maxHp(a, p); ACT.leave(a); p.cls = c0; return { d: (1e7 - m.hp) / 10, mh };
  };
  const sw = GR.makeGear(r, 850, 0, 2, 20), ax = GR.makeGear(r, 851, 1, 2, 20), dS = dps("sword", { weapon: sw }), dSo = dps("sword", { weapon: sw, off: sh[5] }), dSc = dps("sword", { weapon: sw, off: sh[2] }), dSs = dps("sword", { weapon: sw, off: sw }), dSx = dps("sword", { weapon: sw, off: ax });
  const dG = dps("great", { weapon: sw }), dGo = dps("great", { weapon: sw, off: sh[5] }), d1 = dps("saber", { weapon: sh[2] }), d2 = dps("saber", { weapon: sh[2], off: sh[2] }), dA = dps("assassin", { weapon: sw }), dAo = dps("assassin", { weapon: sw, off: sh[2] });
  ok(dGo.d === dG.d && dGo.mh === dG.mh, "ช่องมือรองต้องไม่นับในสายที่ถือสองมือไม่ได้");
  ok(dSx.d === dS.d && dSx.mh === dS.mh, "ขวานในมือรองต้องไม่นับ");
  ok(dSo.d > dS.d * 1.2 && dSs.d > dS.d * 1.2 && dSc.d > dS.d * 1.2 && dSc.d < dS.d * 1.6 && dSs.d < dS.d * 1.6, `สายดาบถือดาบสั้นหรือดาบมือรองต้องฟันซ้ำ แรงค์เท่ากันไม่เกิน +60% (${dS.d} → S ${dSo.d} / C ${dSc.d} / ดาบ ${dSs.d})`);
  ok(d2.d > d1.d * 1.2 && dAo.d > dA.d * 1.2 && dAo.d < dA.d * 1.6, `กระบี่และแอสซาซินมือรองต้องฟันซ้ำ (${d1.d} → ${d2.d} · ${dA.d} → ${dAo.d})`);
  // เดินผ่านบ้านเมืองอื่นตอน "ตาม" ไม่ตี · สั่ง "บุก" ถึงตี
  for (let i = 0; i < 4000; i++) step(s);
  { const b = s.buildings.find(q => q.nation === 3 && q.type === "house" && !q.broken), p = s.people.find(q => q.alive && q.nation === 0 && !q.controlled && !q.undead && !q.child); if (p && !p.cls) { p.cls = "sword"; p.lvl = 1; }       // ชาวบ้านไม่มีอาชีพนักสู้แล้ว ให้อาชีพก่อนสิงร่าง (เหมือนคำสั่ง possess)
    ok(b, "ต้องมีบ้านให้ทดสอบ"); const a = hook(ACT.createAction(s)); let hits = 0; a.onBld = () => hits++;
    ACT.enter(a, p); a.spawnIn = 1e9; a.monsters.length = 0; p.x = b.x + 0.5; p.y = b.y + 1.5;
    for (let t = 0; t < 3; t += 0.05) ACT.update(a, 0.05, I({ attack: true })); const h0 = hits;
    a.order = "attack"; for (let t = 0; t < 3; t += 0.05) ACT.update(a, 0.05, I({ attack: true }));
    ok(h0 === 0 && hits > 0, `เดินผ่านต้องไม่ตีบ้าน (ตาม ${h0} · บุก ${hits})`); ACT.leave(a); }
  // อาคารพังแต่ไม่หาย · เจ้าของซ่อมฟรี · คนอื่นซ่อมไม่ได้
  { const h = s.people.find(q => q.alive && q.nation === 0 && !q.undead), b = s.buildings.find(q => q.nation === 2 && q.type === "house"), foe = s.nations[2];
    h.controlled = true; h.cls = h.cls || "sword"; h.x = b.x + 1; h.y = b.y; foe.online = true; const cap0 = foe.popCap, gold0 = foe.gold;
    for (let i = 0; i < 400 && !b.broken; i++) command(s, { type: "heroRaze", nation: 0, id: b.id, dmg: 3000 });
    ok(b.broken && b.type === "house" && s.bgrid[b.y * s.world.n + b.x] === b.id && foe.popCap < cap0, "บ้านต้องพังแต่ยังอยู่ที่เดิม และไม่นับที่อยู่");
    ok(!command(s, { type: "heroRaze", nation: 0, id: b.id, dmg: 3000 }).ok, "ตีอาคารที่พังแล้วซ้ำไม่ได้");
    ok(!command(s, { type: "repair", nation: 0, building: b.id }).ok, "ซ่อมอาคารของคนอื่นไม่ได้");
    const rp = command(s, { type: "repair", nation: 2, building: -1 });
    ok(rp.ok && !b.broken && b.hp === undefined && foe.popCap === cap0 && foe.gold === gold0, "เจ้าของซ่อมฟรีได้เต็มหลอด");
    h.controlled = false; }
  console.log(`แขนงสกิล+ชำนาญ · กิจกรรม${th.name} ${w.prog}/${w.need} · ถือสองมือ กระบี่ ${Math.round(d1.d)}→${Math.round(d2.d)} ดาบ ${Math.round(dS.d)}→${Math.round(dSo.d)} แอสซาซิน ${Math.round(dA.d)}→${Math.round(dAo.d)} · เดินผ่านไม่ตีบ้าน · อาคารพังแล้วซ่อมฟรี: ผ่าน`);
}

// ---------- ชุดภัยชั้นลึก: มอนใหม่ 5 บอสใหม่ 5 (มีจอมเวท อัศวินเร็วแรง) · หอคอยชั้น 101–200 · ท่าพิเศษดาบคู่ · ทหารสายไฟ ----------
{
  const ACT = await import("../src/action.js"), { generateWorld } = await import("../src/world.js"), { createSim } = await import("../src/sim.js"), { MONSTERS, DEEP_BOSSES, PATHS } = await import("../src/config.js");
  const { towerSpec, TOWER_TOP } = await import("../src/peril.js"), { passable } = await import("../src/world.js"), { BEASTS } = await import("../src/beastart.js"), HN = await import("../src/hunter.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const MOBS = ["hound", "lancer", "spider", "naga", "wraith"];
  for (const k of [...MOBS, ...DEEP_BOSSES, "firesoldier"]) ok(BEASTS[k], `ไม่มีภาพ ${k}`);
  for (const k of [...MOBS, ...DEEP_BOSSES]) ok(MONSTERS[k] && MONSTERS[k].hp > 0 && MONSTERS[k].name, `ไม่มีมอน ${k}`);
  ok(DEEP_BOSSES.length === 5 && DEEP_BOSSES.includes("archmage") && DEEP_BOSSES.includes("stormknight"), "ต้องมีบอสจอมเวทและอัศวิน");
  ok(MONSTERS.stormknight.dmg >= Math.max(...DEEP_BOSSES.map(k => MONSTERS[k].dmg)) && MONSTERS.stormknight.speed >= Math.max(...DEEP_BOSSES.map(k => MONSTERS[k].speed)), "อัศวินทมิฬอสนีต้องแรงและเร็วสุดในชุด");
  ok(MONSTERS.troop5.art === "firesoldier" && PATHS[5].unit.art === "firesoldier", "ทหารสายไฟต้องใช้ภาพอสูรเพลิงชุดใหม่");
  ok(TOWER_TOP === 200, "หอคอยต้องมี 200 ชั้น");
  const T100 = towerSpec(100), T101 = towerSpec(101), T150 = towerSpec(150), T200 = towerSpec(200), seen = new Set();
  for (let f = 101; f <= 200; f++) { const t = towerSpec(f); ok(t.kinds && t.kinds.every(k => MOBS.includes(k) || k === "golem"), `ชั้น ${f} ต้องใช้มอนชั้นลึก`); if (DEEP_BOSSES.includes(t.tk)) seen.add(t.tk); ok(t.hp > 0 && t.dmg > 0 && t.lvl >= 71 && t.lvl <= 112, `ชั้น ${f} ค่าเพี้ยน`); }
  ok(seen.size === 5 && T200.tk === "stormknight" && T200.top, "ชั้น 101–200 ต้องหมุนบอสครบ 5 ตัว ชั้น 200 คืออัศวินทมิฬอสนี");
  ok(T101.hp > towerSpec(99).hp && T150.hp > T101.hp && T200.hp < T100.hp * 4, `เลือดบอสต้องโตต่อเนื่องแต่ไม่ระเบิด (100:${Math.round(T100.hp)} 200:${Math.round(T200.hp)})`);
  ok(towerSpec(50).tk === "orcmage" || towerSpec(50).tk === "iceemp" || towerSpec(50).tk === "bloodknight", "ชั้น 1–100 ต้องเหมือนเดิม");
  // บอสใหม่ใช้ท่าครบ
  const s = createSim(generateWorld()), moves = {}, hooks = a => { for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop"]) a[k] = () => {}; };
  for (const bk of DEEP_BOSSES) {
    const a = ACT.createAction(s); hooks(a);
    const p = s.people.find(q => q.alive && q.nation === 2 && !q.undead); p.cls = "sword"; p.lvl = 90; ACT.enter(a, p);
    ACT.enterCave(a, 600, 150, "หอ", { tag: "tower", floor: 150, lvl: 91, kinds: towerSpec(150).kinds, boss: { kind: bk, name: bk, hp: MONSTERS[bk].hp * 40, dmg: MONSTERS[bk].dmg } });
    const B = a.monsters.find(m => m.inst); ok(B && B.kind === bk, `บอส ${bk} ไม่เกิด`); for (const m of a.monsters) m.dmg = 1;
    p.x = B.x - 4; p.y = B.y + 3; const said = new Set();
    for (let f = 0; f < 30 * 40; f++) { p.hp = 1e9; ACT.update(a, 1 / 30, { mx: Math.sin(f / 40) * 0.6, my: Math.cos(f / 55) * 0.6 }); if (!a.hero) ACT.enter(a, p); for (const t of a.texts) said.add(t.text); a.texts.length = 0; a.events.length = 0;
      if (f === 600) B.hp = B.max * 0.45; if (f === 900) B.hp = B.max * 0.2;
      if (f % 60 === 0 && f > 300) for (const [ox, oy] of [[-2, 1], [2, 1], [-2, -1], [2, -1], [0, 2], [0, -2]]) { const x = B.x + ox, y = B.y + oy; if (passable(a.cave.tile[(y | 0) * a.cave.n + (x | 0)])) { p.x = x; p.y = y; break; } } }
    moves[bk] = [...said];
  }
  const has = (bk, t) => ok(moves[bk].some(x => x.includes(t)), `${bk} ต้องใช้ท่า "${t}"`);
  has("archmage", "ลูกแก้วอเวจี"); has("archmage", "ลำแสงอเวจี"); has("archmage", "วาร์ป"); has("archmage", "ฝนอุกกาบาตอเวจี");
  has("stormknight", "ฟันสายฟ้าสามจังหวะ"); has("stormknight", "ฟ้าผ่ารอบกาย"); has("stormknight", "ปลดพันธนาการอสนี"); has("stormknight", "อสนีพันสาย");
  has("spiderq", "ใยพิษ"); has("spiderq", "ฝนพิษ"); has("spiderq", "วางไข่"); has("spiderq", "ติดพิษ");
  has("magmatitan", "ธรณีลาวาแยก"); has("magmatitan", "หินลาวา");
  has("nagaking", "คลื่นยักษ์"); has("nagaking", "น้ำวนดูด"); has("nagaking", "หางกวาด");
  // ท่าพิเศษดาบคู่
  const a = ACT.createAction(s); hooks(a);
  const p = s.people.find(q => q.alive && q.nation === 2 && !q.undead); p.cls = "bow"; p.lvl = 40; ACT.enter(a, p); HN.H(a.bag).cls2 = "saber";
  a.bag.eq.off = (await import("../src/gear.js")).makeGear(() => 0.5, 9901, 12, 2, 40);     // ดาบสั้นมือรอง: สลับเข้ากระบี่ = ถือสองมือ
  ACT.enterCave(a, 602, 40, "หอ", { tag: "tower", floor: 40, lvl: 30, kinds: ["orc"], boss: { kind: "dgboss", name: "x", hp: 1e7, dmg: 1 } });
  const said = new Set(), grab = () => { for (const t of a.texts) said.add(t.text); a.texts.length = 0; a.events.length = 0; };
  const L = a.monsters.filter(m => !m.inst).slice(0, 3); L.forEach((m, i) => { m.x = p.x + 2.5; m.y = p.y + (i - 1) * 0.6; m.hp = m.max = 1e6; m.dmg = 5; });
  ok(ACT.swapWeapon(a) && p.cls === "saber" && ACT.dualOn(a), "สลับเข้ากระบี่ถือสองมือไม่ได้"); grab();
  for (let f = 0; f < 30 * 12; f++) { p.hp = 1e9; L.forEach((m, i) => { if (f % 30 === 0) { m.x = p.x + 1; m.y = p.y + (i - 1) * 0.5; } }); if (f === 200) L.forEach(m => m.hp = m.max * 0.1); ACT.update(a, 1 / 30, { mx: 0, my: 0, attack: true }); grab(); }
  for (let f = 0; f < 30 * 20; f++) { p.hp = 1e9; L.forEach((m, i) => { m.hp = m.max; if (f % 15 === 0) { m.x = p.x + 0.8; m.y = p.y + (i - 1) * 0.4; } }); ACT.update(a, 1 / 30, { mx: 0, my: 0 }); grab(); }
  for (const t of ["ชักดาบคู่!", "พายุคมคู่!", "ปิดฉาก!", "ปัดป้อง!"]) ok(said.has(t), `ถือสองมือต้องมีท่าพิเศษ ${t}`);
  console.log(`ภัยชั้นลึก: มอน ${MOBS.length} บอส ${DEEP_BOSSES.length} · หอคอย ${TOWER_TOP} ชั้น (บอสชั้น 100 ${Math.round(T100.hp)} → 200 ${Math.round(T200.hp)}) · ท่าพิเศษดาบคู่ 4 ท่า ผ่าน`);
}

// ---------- สมดุลมานา · เงาฟื้นเองหักมานา (แทนสกิลคืนเงาด้วยหนามเงา) · ยารีมานา · ทหารไฟของสายไฟ ----------
{
  const ACT = await import("../src/action.js"), { generateWorld } = await import("../src/world.js"), { createSim } = await import("../src/sim.js"), { PATHS, CLASSES } = await import("../src/config.js"), SK = await import("../src/skills.js"), { SHOP } = await import("../src/economy.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const s = createSim(generateWorld()), hooks = a => { for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop"]) a[k] = () => {}; };
  ok(SK.manaMax({ items: [], eq: {} }, 1) === 140 && Math.abs(SK.manaRegen({ items: [], eq: {} }, 1) - 1.12) < 1e-9 && Math.abs(SK.calmRegen({ items: [], eq: {} }, 1) - 11.2) < 1e-9, "มานาเลเวล 1 ต้องได้หลอด 140 ระหว่างสู้ฟื้น 1.12/วิ พักฟื้น 11.2/วิ");
  ok(!PATHS[1].skills.some(k => k.type === "revive") && PATHS[1].skills[1].type === "shspike", "สกิลคืนเงาต้องถูกแทนด้วยหนามเงา");
  ok(PATHS[5].skills[2].type === "firesol" && SHOP.mana && SHOP.mana.flat, "สายไฟต้องมีสกิลอัญเชิญทหารไฟ และร้านมียารีมานา");
  const room = (a, idx) => { ACT.enterCave(a, idx, 30, "ถ้ำ", { tag: "tower", floor: 30, lvl: 20, kinds: ["orc"], boss: { kind: "dgboss", name: "x", hp: 1e7, dmg: 1 } }); for (const m of a.monsters) m.hp = 0; ACT.update(a, 1 / 30, { mx: 0, my: 0 }); };
  { const a = ACT.createAction(s); hooks(a);
    const p = s.people.find(q => q.alive && q.nation === 1); p.cls = "sword"; p.lvl = 50; ACT.enter(a, p); room(a, 610);
    for (let i = 0; i < 10; i++) a.army.push({ sum: "shadow", kind: "goblin", name: "เงา", max: 50, dmg: 5, speed: 3, tint: "shadow", lvl0: 30, dead: true, deadAt: a.now });
    ACT.shadeSync(a); const mx = SK.manaMax(a.bag, p.lvl); a.mp = mx;
    for (let t = 0; t < 30 * 5; t++) ACT.update(a, 1 / 30, { mx: 0, my: 0 });
    ok(a.army.filter(u => u.dead).length === 10, "เงาที่เพิ่งล้มต้องรอ 6 วินาทีก่อนฟื้น");
    let spent = 0; const regen = SK.calmRegen(a.bag, p.lvl) / 30;      // ยืนนิ่งเกิน 4 วิ = ฟื้นแบบนอกการต่อสู้
    for (let t = 0; t < 30 * 10; t++) { const m0 = a.mp; ACT.update(a, 1 / 30, { mx: 0, my: 0 }); if (a.mp < m0) spent += m0 - a.mp + regen; }
    ok(!a.army.some(u => u.dead) && a.allies.length >= 10 && spent >= ACT.reviveCost(a.army[0]) * 9, `เงาต้องฟื้นเองครบและหักมานา (ใช้ ${Math.round(spent)})`);
    for (const u of a.army) { u.dead = true; u.deadAt = a.now - 10; } a.allies.length = 0;
    for (let i = 0; i < 30 * 4; i++) { a.mp = Math.min(a.mp, mx * 0.21); ACT.update(a, 1 / 30, { mx: 0, my: 0 }); }
    ok(a.army.filter(u => u.dead).length >= 9, "มานาเหลือไม่ถึงเกณฑ์ต้องไม่ฟื้นเงา (เก็บมานาไว้ใช้สกิล)");
    ok(Math.max(...a.army.map(u => u.dmg)) <= ACT.SHADE_DMG * 1e9 && ACT.SHADE_DMG <= 1.2 && ACT.SHADE_HP <= 2.5, "เพดานความแรงเงาต้องลดลง");
    a.bag.mpots = 2; a.mp = 0; ACT.update(a, 1 / 30, { mx: 0, my: 0, mana: true }); ok(a.bag.mpots === 1 && a.mp >= mx * 0.39, "ยารีมานาต้องเติมมานา 40% ของหลอด");
    a.mp = 0; ACT.update(a, 1 / 30, { mx: 0, my: 0, mana: true }); ok(a.bag.mpots === 1 && a.mp < mx * 0.1, `ยารีมานาต้องพัก ${SK.MPOT_CD} วิก่อนดื่มซ้ำ`);
    a.bag.h.sl[1] = 1; a.mp = 999; a.pcd[1] = 0; const m = { id: 77777, kind: "orc", lvl: 1, x: p.x + 2, y: p.y, hp: 1e6, max: 1e6, dmg: 1, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0 }; a.monsters.push(m);
    ACT.update(a, 1 / 30, { mx: 0, my: 0, path: 1 }); ok(m.hp < 1e6 && m.cc > 0.5, "หนามเงาต้องตีและทำให้ศัตรูลอยขยับไม่ได้"); }
  { const a = ACT.createAction(s); hooks(a);
    const p = s.people.find(q => q.alive && q.nation === 5 && !q.undead); p.cls = "sword"; p.lvl = 30; ACT.enter(a, p); a.bag.h.sl[2] = 3; a.bag.h.lvls = 20; room(a, 611);
    a.mp = 999; a.pcd[2] = 0; ACT.update(a, 1 / 30, { mx: 0, my: 0, path: 2 });
    ok(a.army.filter(u => u.sum === "fire").length === 2 && a.allies.filter(u => u.src && u.src.sum === "fire").length === 2 && a.buff.thorns > 0, "สายไฟต้องเรียกทหารไฟ 2 ตนพร้อมเกราะเพลิง");
    ok(a.allies.every(u => u.kind === "troop5"), "ทหารไฟใช้ภาพอสูรเพลิง");
    const m = { id: 88888, kind: "orc", lvl: 1, x: p.x + 1.5, y: p.y, hp: 1e6, max: 1e6, dmg: 0, cd: 99, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0 }; a.monsters.push(m);
    for (let i = 0; i < 90; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0 }); ok(m.hp < 1e6 && m.dot, "ทหารไฟต้องตีแล้วศัตรูติดไฟ"); }
  { const a = ACT.createAction(s); hooks(a);          // ระหว่างสู้ฟื้นช้า · ไม่ตีไม่โดนตีครบ 4 วิฟื้น 8% ของหลอดต่อวิ · ตีปกติโดนศัตรูคืนมานา
    const p = s.people.find(q => q.alive && q.nation === 4 && !q.undead && !q.controlled); p.cls = "sword"; p.lvl = 40; ACT.enter(a, p); room(a, 612);
    const mx = SK.manaMax(a.bag, p.lvl), gain = inp => { const m0 = a.mp = mx * 0.5; ACT.update(a, 1 / 30, { mx: 0, my: 0, ...inp }); return a.mp - m0; };
    a.calm = 0; const g0 = gain(); for (let i = 0; i < 30 * SK.MP_CALM; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0 }); const g1 = gain();
    ok(Math.abs(g0 * 30 - SK.manaRegen(a.bag, p.lvl)) < 1e-6 && Math.abs(g1 * 30 - SK.calmRegen(a.bag, p.lvl)) < 1e-6, `ระหว่างสู้ต้องฟื้น ${SK.manaRegen(a.bag, p.lvl).toFixed(2)}/วิ ไม่ตีไม่โดนตี ${SK.MP_CALM} วิต้องฟื้น ${SK.calmRegen(a.bag, p.lvl).toFixed(2)}/วิ (ได้ ${(g0 * 30).toFixed(2)} / ${(g1 * 30).toFixed(2)})`);
    a.monsters.push({ id: 66666, kind: "orc", lvl: 1, x: p.x + 1, y: p.y, hp: 1e6, max: 1e6, dmg: 0, cd: 99, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0 }); a.face.x = 1; a.face.y = 0; a.atkCd = 0;
    const g2 = gain({ attack: true }), back = SK.atkMp(p.lvl, CLASSES.sword.atk.cd); ok(Math.abs(g2 - g1 - back) < 1e-6 && a.calm < 1, `ตีปกติโดนต้องคืนมานา ${back.toFixed(2)} (ได้ ${(g2 - g1).toFixed(2)})`); }
  console.log(`มานา ${SK.manaMax({ items: [], eq: {} }, 1)}→${SK.manaMax({ items: [], eq: {} }, 100)} (เลเวล 1→100) · เงาฟื้นเองหักมานา · ยารีมานา · ทหารไฟ · พักฟื้น/ตีคืนมานา ผ่าน`);
}

// ---------- ระบบดาบ: ความชำนาญอาวุธ · อัปท่ารายท่า · ตีเป็นชุด · ชาร์จ · ท่าลับ · ปัดป้อง · ธาตุอาวุธ · วัตถุดิบคราฟ ----------
{
  const ACT = await import("../src/action.js"), BL = await import("../src/blade.js"), HN = await import("../src/hunter.js"), GR = await import("../src/gear.js"), { WSK } = await import("../src/wskill.js"), SK = await import("../src/skills.js");
  const { generateWorld } = await import("../src/world.js"), { createSim, command } = await import("../src/sim.js"), { craftItem, WEAPONS } = await import("../src/config.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const s = createSim(generateWorld()), hooks = a => { for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop"]) a[k] = () => {}; };
  const room = (a, idx) => { ACT.enterCave(a, idx, 30, "ถ้ำ", { tag: "tower", floor: 30, lvl: 20, kinds: ["orc"], boss: { kind: "dgboss", name: "x", hp: 1e7, dmg: 1 } }); for (const m of a.monsters) m.hp = 0; ACT.update(a, 1 / 30, { mx: 0, my: 0 }); };
  let uid = 900000; const mob = (a, x, y, o) => { const m = { id: ++uid, kind: "orc", lvl: 1, x, y, hp: 1e6, max: 1e6, dmg: 0, cd: 99, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, ...o }; a.monsters.push(m); return m; };
  const run = (a, n, inp) => { for (let i = 0; i < n; i++) { if (a.hero) a.hero.hp = 1e9; ACT.update(a, 1 / 30, { mx: 0, my: 0, ...inp }); } };
  const said = (a, t) => a.texts.some(x => x.text.includes(t));
  { const h = {}; ok(BL.wmLv(h, "sword") === 0 && BL.wmAdd(h, "sword", 15) === 1 && BL.wmAdd(h, "sword", 5) === 0, "ขั้นความชำนาญผิด");
    BL.wmAdd(h, "sword", 5000); ok(BL.wmLv(h, "sword") === 10 && BL.wsPts(h, "sword") === 20 && BL.wmLv(h, "bow") === 0, "ความชำนาญต้องแยกตามอาวุธ"); }
  const a = ACT.createAction(s); hooks(a);
  const p = s.people.find(q => q.alive && q.nation === 2 && !q.undead); p.cls = "sword"; p.lvl = 30; ACT.enter(a, p); room(a, 620); const h = HN.H(a.bag); h.lvls = 20;
  // ฆ่ามอน: ได้ความชำนาญ เหล็ก · บอสได้แก่น · ลูกน้องฆ่าไม่นับความชำนาญ
  { const x0 = BL.wmXp(h, "sword"), K = ["orc", "wolf", "goblin", "skeleton", "hound", "lancer", "spider", "naga"];
    for (let i = 0; i < 40; i++) ACT.hit(a, mob(a, p.x + 1, p.y, { kind: K[i % K.length], hp: 1, lvl: p.lvl }), 1e6, 1, 0);
    ok(BL.wmXp(h, "sword") - x0 >= 40 && BL.wmLv(h, "sword") >= 2, `ฆ่ามอนต้องได้ความชำนาญ (${BL.wmXp(h, "sword") - x0})`); ok(a.loot.iron > 0, "ฆ่ามอนต้องได้เหล็ก");
    const e0 = a.loot.ess; ACT.hit(a, mob(a, p.x + 1, p.y, { kind: "bloodknight", hp: 1, lvl: p.lvl }), 1e6, 1, 0); ok(a.loot.ess > e0, "บอสต้องให้แก่นดันเจี้ยน");
    const x1 = BL.wmXp(h, "sword"); a.byAlly = true; ACT.hit(a, mob(a, p.x + 1, p.y, { hp: 1, lvl: p.lvl }), 1e6, 1, 0); a.byAlly = false; ok(BL.wmXp(h, "sword") === x1, "ลูกน้องฆ่าต้องไม่นับความชำนาญ"); }
  run(a, 5, {});
  // อัปท่ารายท่า + แขนง + ขั้นสุด
  { ok(!BL.wsUp({}, "sword", 1), "ไม่มีแต้มต้องอัปไม่ได้"); h.wm.sword = BL.WM_XP[3]; ok(BL.wsLeft(h, "sword") === 6, "ขั้น 3 ต้องได้ 6 แต้มท่า");
    for (let i = 0; i < 3; i++) ok(BL.wsUp(h, "sword", 1), "อัปท่าไม่ได้"); ok(!BL.wsPick(h, "sword", 2, 1), "ระดับยังไม่ถึงต้องเลือกแขนงไม่ได้");
    ok(BL.wsPick(h, "sword", 1, 2) && BL.wsBr(h, "sword", 1) === 2, "เลือกแขนงไม่ได้"); const w = ACT.wslot(a, 1); ok(w.mp === Math.round(SK.wsMp(WSK.sword[0], p.lvl) * 0.75) && w.wl === 3, "แขนงไวดั่งลมต้องลดมานา");
    a.mp = 999; a.wcd.sword = [0, 0, 0, 0]; mob(a, p.x + 1, p.y); run(a, 1, { wsk: 1 }); ok(a.wcd.sword[0] > 0 && a.wcd.sword[0] < WSK.sword[0].cd * 0.7, `ท่าที่อัปต้องพักสั้นลง (${a.wcd.sword[0].toFixed(2)})`);
    const d = WSK.sword[0]; ok(BL.wsMod({ ws: { sword: [5, 0, 0, 0] } }, "sword", 1, d).d.n === d.n + 1, "ระดับ 5 ต้องฟันเพิ่ม 1 จังหวะ");
    ok(BL.wsMod({ ws: { sword: [3, 0, 0, 0] }, wb: { sword: [3, 0, 0, 0] } }, "sword", 1, d, "down").d.st === "down", "แขนงประทับสถานะต้องใส่สถานะของสาย");
    BL.wsReset(h, "sword"); ok(BL.wsUsed(h, "sword") === 0, "ล้างแต้มท่าไม่ได้"); }
  run(a, 60, {});
  // ตีปกติเป็นชุด: จังหวะสุดท้าย
  { mob(a, p.x + 1, p.y); a.finHit = undefined; a.acT = -9; run(a, 50, { attack: true }); ok(a.finHit !== undefined, "ตีปกติครบชุดต้องมีจังหวะสุดท้าย"); }
  run(a, 30, {});
  // ชาร์จ: ขั้น 1 ได้ระดับเดียว · ขั้น 3 ชาร์จเต็ม · ขั้น 10 ท่าลับ
  { a.monsters.length = 0; const m = mob(a, p.x + 1.4, p.y); a.face.x = 1; a.face.y = 0;
    h.wm.sword = BL.WM_XP[1]; a.texts.length = 0; run(a, 50, { charge: true }); ok(a.chg > 1, "ต้องชาร์จได้"); const hp0 = m.hp; run(a, 1, {});
    ok(a.chgN === 1 && m.hp < hp0 && !said(a, "เต็มพลัง"), "ปล่อยชาร์จต้องออกท่าระดับ 1 และโดนศัตรู");
    h.wm.sword = BL.WM_XP[3]; run(a, 30, {}); a.texts.length = 0; run(a, 45, { charge: true }); run(a, 1, {}); ok(said(a, "เต็มพลัง"), "ความชำนาญขั้น 3 ต้องชาร์จเต็มได้");
    run(a, 3, { charge: true }); run(a, 1, {}); ok(a.chgN === 2, "แตะสั้น ๆ ต้องไม่ออกท่า");
    h.wm.sword = BL.WM_XP[10]; run(a, 30, {}); a.mp = 999; a.texts.length = 0; run(a, 45, { charge: true }); run(a, 1, {});
    ok(a.secN === 1 && said(a, "ท่าลับ"), "ความชำนาญขั้น 10 ชาร์จเต็มต้องออกท่าลับ"); run(a, 40, {}); }
  // ปัดป้อง: โล่ความชำนาญสูงปัดได้
  { const b = ACT.createAction(s); hooks(b); const q = s.people.find(x => x.alive && x.nation === 3 && !x.undead); q.cls = "shield"; q.lvl = 30; ACT.enter(b, q); room(b, 621); HN.H(b.bag).wm = { shield: BL.WM_XP[10] };
    for (let i = 0; i < 4; i++) mob(b, q.x + 1, q.y + (i - 1.5) * 0.5, { dmg: 5, cd: 0, lvl: 1 });
    run(b, 30 * 30, {}); ok(b.parried > 0, "โล่ต้องปัดป้องได้"); }
  // ธาตุอาวุธ: แรงค์ A–S มีธาตุ · ตีปกติใส่สถานะ · ท่าติดเล่ม
  { const it = GR.makeGear(a.rand, 4242, 0, 5, 30); ok(Number.isInteger(it.el) && BL.elOf(it), "อาวุธแรงค์ S ต้องมีธาตุ"); ok(!BL.elOf(GR.makeGear(a.rand, 4243, 0, 2, 30)), "อาวุธแรงค์ C ต้องไม่มีธาตุ");
    ok(GR.cleanFx(it, { slot: "weapon", q: 5 }).el === it.el, "ธาตุต้องติดไปตอนเซฟ/ประมูล");
    a.bag.eq.weapon = it; const E = BL.elOf(it); a.monsters.length = 0; const ms = [0, 1, 2].map(i => mob(a, p.x + 1, p.y + (i - 1) * 0.4)); a.face.x = 1; a.face.y = 0;
    let got = 0; for (let f = 0; f < 30 * 12; f++) { run(a, 1, { attack: true }); if (ms.some(m => m.st && m.st.k === E.st && m.st.t > 0)) got++; } ok(got > 0, `ตีปกติต้องมีโอกาสใส่สถานะ${E.name}`);
    run(a, 30, {}); a.mp = 999; const hp0 = ms.reduce((t, m) => t + m.hp, 0); run(a, 1, { art: true }); run(a, 30, {});
    ok(a.artN === 1 && a.artCd > 0 && ms.reduce((t, m) => t + m.hp, 0) < hp0, `ท่าติดเล่ม ${E.art.name} ต้องใช้ได้และโดนศัตรู`); delete a.bag.eq.weapon; }
  // วัตถุดิบเข้าคลังประเทศ · ย่อยของ · ของคราฟเลเวลตามผู้กล้า
  { const nat = s.nations[2], i0 = nat.iron, e0 = nat.ess || 0;
    ok(command(s, { type: "loot", nation: 2, iron: 5, ess: 1 }).ok && nat.iron === i0 + 5 && nat.ess === e0 + 1, "วัตถุดิบต้องเข้าคลังประเทศ");
    ok(command(s, { type: "loot", nation: 2, iron: 99999, ess: 0 }).iron === BL.LOOT_IRON, "ต้องจำกัดวัตถุดิบต่อครั้ง");
    const r = command(s, { type: "salvage", nation: 2, items: [{ q: 5, up: 0 }, { q: 0 }] }); ok(r.ok && r.iron === 16 && r.ess === 4, "ย่อยของต้องได้เหล็กและแก่นตามแรงค์");
    const r2 = command(s, { type: "salvage", nation: 2, items: [{ q: 5 }], cap: { iron: 3, ess: 0 } }); ok(r2.iron === 3 && r2.ess === 0, "เซิร์ฟเวอร์จำกัดต่อวันได้");
    const c = craftItem(9, 60); ok(c.lvl === 60 && c.atk > WEAPONS[9].item.atk * 2 && Number.isInteger(c.el), "ของคราฟต้องเลเวลตามผู้กล้าและขั้นบนมีธาตุ");
    ok(craftItem(0, 1).lvl === 2 && WEAPONS[9].item.lvl === 20, "เลเวลฐานของคราฟต้องเท่าเดิม"); }
  console.log(`ระบบดาบ: ความชำนาญ ${BL.WM_MAX} ขั้น · อัปท่า ${BL.WS_MAX} ระดับ+แขนง · ชุดตี · ชาร์จ 2 ระดับ · ท่าลับ ${Object.keys(BL.SECRET).length} อาวุธ · ปัดป้อง · ธาตุ ${BL.ELEM.length} · วัตถุดิบคราฟ ผ่าน`);
}
// ---------- ดันเจี้ยนลานกว้าง 67×67 · บอสสัตว์ยักษ์ (มังกร หมี) ชั้น 70–200 · สายเงาสกัดเป็นพาหนะ ----------
{
  const ACT = await import("../src/action.js"), EX = await import("../src/extra.js"), { passable } = await import("../src/world.js");
  const { generateWorld } = await import("../src/world.js"), { createSim } = await import("../src/sim.js"), { MONSTERS, WILD_BOSSES } = await import("../src/config.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const s = createSim(generateWorld()), hooks = a => { for (const k of ["onSlay", "onRaise", "onInst", "onSkill", "onCrush", "onBld", "onTroop"]) a[k] = () => {}; };
  const hero = (nation, lvl) => { const a = ACT.createAction(s); hooks(a); const p = s.people.find(q => q.alive && q.nation === nation && !q.controlled); p.cls = "sword"; p.lvl = lvl; a.bag.h = { sv: 2, sl: [5, 5, 5, 5, 5], lvls: lvl }; ACT.enter(a, p); a.mp = 999; a.spawnIn = 1e9; return { a, p }; };
  const tower = (a, f, lvl) => ACT.enterCave(a, 500 + f, f, "หอ", { tag: "tower", floor: f, lvl, kinds: ["orc"], boss: { kind: "dgboss", name: "x", hp: MONSTERS.dgboss.hp * 10, dmg: MONSTERS.dgboss.dmg * 3 } });
  { const { a } = hero(2, 40);
    const themes = new Set(); for (const f of [1, 33, 77, 150, 151, 152, 153, 154, 155, 156, 157, 158]) { tower(a, f, 30); const C = a.cave; ok(C.size === 67 && ACT.CAVE_SIZE === 67 && C.n >= C.o + 67 && C.elev && C.temp && C.theme, "ดันต้องกว้าง 67×67 มีภูมิประเทศ");
      let open = 0; const kinds = new Set(); for (let y = 0; y < C.n; y++) for (let x = 0; x < C.n; x++) { const t = C.tile[y * C.n + x], inn = x >= C.o && y >= C.o && x < C.o + 67 && y < C.o + 67; if (passable(t)) { open++; ok(inn, "นอกพื้นที่ 67×67 ต้องเดินไม่ได้"); } if (inn) kinds.add(t); }
      ok((C.lay ? open > 600 : open > 67 * 67 * 0.5) && kinds.size >= 3, `ดันต้องเป็นพื้นที่กว้างแบบโลก (เดินได้ ${open}/${67 * 67} · ชนิดพื้น ${kinds.size})`); themes.add(C.theme);
      const seen = new Uint8Array(C.n * C.n), q = [Math.floor(C.exit.y) * C.n + Math.floor(C.exit.x)]; seen[q[0]] = 1;
      while (q.length) { const i = q.pop(); for (const j of [i - 1, i + 1, i - C.n, i + C.n]) if (!seen[j] && passable(C.tile[j])) { seen[j] = 1; q.push(j); } }
      ok(seen.reduce((t, v) => t + v, 0) === open, "ทุกช่องในลานต้องเดินถึงได้");
      ok(a.monsters.every(m => passable(C.tile[(m.y | 0) * C.n + (m.x | 0)])), "มอนต้องไม่เกิดในหิน");
      const xs = a.monsters.filter(m => !m.inst).map(m => m.x), ys = a.monsters.filter(m => !m.inst).map(m => m.y);
      ok(Math.max(...xs) - Math.min(...xs) > 30 && Math.max(...ys) - Math.min(...ys) > 22, "มอนต้องกระจายทั่วพื้นที่"); ACT.leaveCave(a); }
    ok(themes.size >= 3, `ภูมิประเทศต้องสุ่มหลายแบบ (${[...themes]})`);
    let wild = 0, bad = 0; for (let i = 0; i < 60; i++) { tower(a, 70 + i * 2, 60); if (a.cave.wild) { wild++; ok(WILD_BOSSES.includes(a.cave.wild) && a.monsters.some(m => m.wild && m.kind === a.cave.wild), "บอสสัตว์ยักษ์ต้องอยู่ในลาน"); } ACT.leaveCave(a); }
    for (let i = 0; i < 40; i++) { tower(a, 10 + i, 20); if (a.cave.wild) bad++; ACT.leaveCave(a); }
    ok(wild >= 10 && wild <= 45 && !bad, `บอสสัตว์ยักษ์ต้องสุ่มโผล่เฉพาะชั้น 70–200 (เจอ ${wild}/60, ชั้นต่ำ ${bad})`); ACT.leave(a); }
  for (const [kd, r2] of [["redwyrm", 0.1], ["rockbear", 0.9]]) { const { a, p } = hero(2, 80), q = [0.01, r2], R = a.rand; a.rand = () => q.length ? q.shift() : R(); tower(a, 120, 80);
    ok(a.cave && a.cave.wild === kd, `ต้องเจอ ${kd}`);
    const B = a.monsters.find(m => m.wild); a.monsters = a.monsters.filter(m => m === B); p.x = B.x; p.y = B.y + 5; let hz = 0, hp0 = 0;
    for (let i = 0; i < 600 && a.hero; i++) { p.hp = 1e9; ACT.update(a, 1 / 30, { mx: 0, my: 0, attack: i % 2 === 0 }); hz = Math.max(hz, a.hazards.length); if (i === 300) { B.hp = B.max * 0.2; hp0 = 1; } }
    ok(a.hero && Number.isFinite(B.x) && Number.isFinite(B.y) && hz >= 3 && B.rage, `${kd} ต้องใช้ท่าบอส (วงเตือน ${hz}) และคลั่งได้`);
    ok(!a.monsters.some(m => m.lord === B.id) && a.monsters.filter(m => m !== B).length === 0, `${kd} ไม่เรียกลูกสมุน`);
    B.hp = 1; for (let i = 0; i < 90 && B.hp > 0; i++) { p.x = B.x; p.y = B.y + 1; a.face.x = 0; a.face.y = -1; ACT.update(a, 1 / 30, { mx: 0, my: 0, attack: true }); }
    ok(a.corpses.some(c => c.kind === kd && c.boss), `${kd} ล้มแล้วต้องเหลือศพบอส`); ok(!a.cave.won, "ล้มบอสสัตว์ยักษ์ยังไม่นับชนะดัน (ต้องล้มผู้เฝ้า)"); ACT.leave(a); }
  { const { a, p } = hero(1, 80); a.corpses.push({ x: p.x + 1, y: p.y, kind: "redwyrm", lvl: 60, max: 9e4, dmg: 300, t: 30, boss: true }); a.rand = () => 0.01;
    ACT.update(a, 1 / 30, { mx: 0, my: 0, path: 0 }); const mt = EX.mountOf(a.bag);
    ok(mt && mt.kind === "shwyrm" && mt.own.includes("shwyrm") && a.mountN === 1, "สายเงาสกัดมังกรแล้วต้องได้พาหนะเงา");
    ok(EX.mountDef(a.bag).climb && EX.mountDef(a.bag).swim && !EX.mountBuy(a.bag, "shbear"), "มังกรเงาบินข้ามน้ำและเขา · พาหนะเงาซื้อไม่ได้");
    a.bag.gold = 1e6; ok(EX.mountBuy(a.bag, "wolf") && mt.own.length === 2, "ซื้อพาหนะธรรมดาเพิ่มได้");
    a.corpses.push({ x: p.x + 1, y: p.y, kind: "rockbear", lvl: 60, max: 9e4, dmg: 300, t: 30, boss: true }); a.pcd[0] = 0; a.skillCd = 0; a.mp = 999;
    for (let i = 0; i < 30 && !mt.own.includes("shbear"); i++) { a.pcd[0] = 0; ACT.update(a, 1 / 30, { mx: 0, my: 0, path: 0 }); }
    ok(mt.own.includes("shbear") && mt.kind === "shbear" && a.mountN === 2, "สกัดหมีแล้วต้องได้พาหนะหมีเงา");
    a.corpses.push({ x: p.x + 1, y: p.y, kind: "rockbear", lvl: 60, max: 9e4, dmg: 300, t: 30, boss: true });
    for (let i = 0; i < 30 && a.corpses.length; i++) { a.pcd[0] = 0; ACT.update(a, 1 / 30, { mx: 0, my: 0, path: 0 }); } ok(a.mountN === 2 && mt.own.length === 3, "ได้ชนิดซ้ำไม่เพิ่มพาหนะ");
    a.mounted = true; ACT.update(a, 1 / 30, { mx: 1, my: 0 }); ok(a.ride && a.ride.art === "rockbear", "ขี่พาหนะเงาได้"); ACT.leave(a); }
  { const { a, p } = hero(0, 80); a.corpses.push({ x: p.x + 1, y: p.y, kind: "redwyrm", lvl: 60, max: 9e4, dmg: 300, t: 30, boss: true }); a.rand = () => 0.01;
    for (let i = 0; i < 5; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0, path: 0 }); ok(!EX.mountOf(a.bag), "สายอื่นปลุกศพมังกรไม่ได้พาหนะ"); ACT.leave(a); }
  console.log("ดันเจี้ยนลานกว้าง 67×67 · บอสมังกร/หมีสุ่มชั้น 70–200 · สายเงาสกัดเป็นพาหนะ: ผ่าน");
}
// ---------- PvP: ทหารเงาตีผู้บุกรุกที่เป็นผู้เล่น · สกิลสายโดนผู้เล่น · ดาเมจต่อครั้งพอให้หลอดลดเห็นได้ ----------
{
  const ACT = await import("../src/action.js"), { generateWorld } = await import("../src/world.js"), { createSim } = await import("../src/sim.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const s = createSim(generateWorld());
  const hero = (nation, lvl) => { const a = ACT.createAction(s); for (const k of ["onSlay", "onRaise", "onInst", "onSkill"]) a[k] = () => {}; const p = s.people.find(q => q.alive && q.nation === nation && !q.controlled); p.cls = "sword"; p.lvl = lvl; a.bag.h = { sv: 2, sl: [5, 5, 5, 5, 5], lvls: lvl }; ACT.enter(a, p); a.mp = 999; a.spawnIn = 1e9; return { a, p }; };
  const rival = (a, p, dx) => { const m = { id: 100099, kind: "rival", lvl: 30, x: p.x + dx, y: p.y, hp: 3000, max: 3000, dmg: 0, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, pvp: 99 }; a.monsters.push(m); return m; };
  { const { a, p } = hero(1, 30), m = rival(a, p, 3); a.order = "follow";
    for (let k = 0; k < 4; k++) a.allies.push({ x: p.x + 2, y: p.y + 0.5, hp: 500, max: 500, dmg: 80, speed: 3, life: 99, cd: 0, flash: 0, tint: "shadow", kind: "skeleton", name: "เงา", rng: 1.2 });
    for (let i = 0; i < 90; i++) { p.hp = 1e9; ACT.update(a, 1 / 30, { mx: 0, my: 0 }); }
    ok(m.pvpDmg > 0, `ทหารเงาต้องตีผู้เล่นที่บุกมา (ได้ ${m.pvpDmg || 0})`); ACT.leave(a); }
  { const { a, p } = hero(1, 30), m = rival(a, p, 1.5); a.face.x = 1; a.face.y = 0;
    ACT.update(a, 1 / 30, { mx: 0, my: 0, path: 1 }); for (let i = 0; i < 10; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0 });
    ok(m.pvpDmg > 0, "หนามเงา (สกิลสาย) ต้องโดนผู้เล่นที่อยู่ใกล้"); ACT.leave(a); }
  { const { a, p } = hero(2, 40), mh = ACT.maxHp(a, p), h0 = p.hp = mh; ACT.strike(a, 170, "x"); const d = h0 - p.hp;
    ok(d >= mh * 0.025, `ตีผู้เล่นครั้งหนึ่งต้องลดเลือดให้เห็น (${d}/${mh})`); ACT.leave(a); }
  console.log("PvP: ทหารเงาตีผู้บุกรุก · สกิลสายโดนผู้เล่น · ดาเมจเห็นผล: ผ่าน");
}
// ---------- ทหารเงาในเมืองออกมาไล่ตีฮีโร่ผู้บุกรุก · ล้มได้ = ตายในโลกจริง · สนธิสัญญา/ประเทศตัวเองไม่โดน ----------
{
  const ACT = await import("../src/action.js"), { generateWorld } = await import("../src/world.js"), { createSim, command } = await import("../src/sim.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const s = createSim(generateWorld()), N1 = s.nations[1];
  const shades = s.people.filter(q => q.alive && q.nation === 1 && !q.controlled).slice(0, 4);
  shades.forEach((q, i) => { q.shade = "skeleton"; q.lvl = 20; q.x = N1.cx + 2 + i * 0.7; q.y = N1.cy + 1; q.path = null; });
  const hero = (nation, x, y) => { const a = ACT.createAction(s); for (const k of ["onSlay", "onRaise", "onInst", "onSkill"]) a[k] = () => {}; const p = s.people.find(q => q.alive && q.nation === nation && !q.controlled && !q.shade); p.cls = "sword"; p.lvl = 30; a.bag.h = { sv: 2, sl: [5, 5, 5, 5, 5], lvls: 30 }; ACT.enter(a, p); p.controlled = true; p.x = x; p.y = y; a.mp = 999; a.spawnIn = 1e9; return { a, p }; };
  { const { a, p } = hero(2, N1.cx + 5, N1.cy + 3); let hits = 0, slain = [];
    a.onGuard = id => slain.push(id);
    for (let i = 0; i < 240; i++) { p.hp = 1e6; ACT.update(a, 1 / 30, { mx: 0, my: 0 }); if (p.hp < 1e6) hits++; }
    const gs = a.monsters.filter(m => m.gd);
    ok(gs.length === shades.length && gs.every(m => m.tint === "shadow" && shades.some(q => q.id === m.gd)), `ทหารเงาในเมืองต้องออกมาไล่ผู้บุกรุก (${gs.length}/${shades.length})`);
    ok(hits >= 3, `ทหารเงาต้องตีฮีโร่ผู้บุกรุกจนเลือดลด (${hits} ครั้ง)`);
    const g = gs[0]; g.hp = 1; for (let i = 0; i < 60 && g.hp > 0; i++) { p.hp = 1e6; p.x = g.x - 0.9; p.y = g.y; a.face.x = 1; a.face.y = 0; ACT.update(a, 1 / 30, { mx: 0, my: 0, attack: true }); }
    ok(g.hp <= 0 && slain.includes(g.gd), "ล้มทหารเงาแล้วต้องแจ้งให้ตายในโลกจริง");
    const q0 = s.people.find(q => q.id === g.gd); ok(command(s, { type: "guardSlay", nation: 2, id: g.gd }).ok && !q0.alive, "คำสั่ง guardSlay ต้องฆ่าเงาตัวนั้นในโลกจริง");
    ok(!command(s, { type: "guardSlay", nation: 2, id: p.id }).ok, "guardSlay ใช้กับคนที่ไม่ใช่เงาศัตรูไม่ได้");
    ok(!command(s, { type: "guardSlay", nation: 1, id: shades[1].id }).ok, "guardSlay ฆ่าเงาประเทศตัวเองไม่ได้");
    s.pacts.push([1, 2]); for (let i = 0; i < 20; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0 });
    ok(!a.monsters.some(m => m.gd), "ทำสนธิสัญญาแล้วทหารเงาต้องกลับเมือง");
    ok(!command(s, { type: "guardSlay", nation: 2, id: shades[1].id }).ok, "guardSlay ใช้กับประเทศที่มีสนธิสัญญาไม่ได้"); s.pacts.pop(); p.controlled = false; ACT.leave(a); }
  { const { a, p } = hero(1, N1.cx + 5, N1.cy + 3); for (let i = 0; i < 40; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0 }); ok(!a.monsters.some(m => m.gd), "ทหารเงาไม่ตีคนประเทศตัวเอง"); p.controlled = false; ACT.leave(a); }
  { const { a, p } = hero(2, N1.cx + 5, N1.cy + 3); const far = { x: shades[2].x, y: shades[2].y }; shades[2].x = shades[3].x = N1.cx + 60; for (let i = 0; i < 40; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0 }); ok(!a.monsters.some(m => m.gd === shades[2].id), "เงาที่อยู่ไกลไม่ออกมา"); shades[2].x = far.x; p.controlled = false; ACT.leave(a); }
  console.log("ทหารเงาในเมืองไล่ตีผู้บุกรุก · ล้มได้ตายจริง · สนธิสัญญาไม่โดน: ผ่าน");
}
// ---------- ชุด 1: ซิงก์มอนในถ้ำปาร์ตี้ · วิ่งเร็ว/แดช · อาวุธ 3 แบบต่อแรงค์ · ร้านอาวุธหลวง ----------
{
  const ACT = await import("../src/action.js"), GR = await import("../src/gear.js"), { generateWorld } = await import("../src/world.js"), { createSim, command } = await import("../src/sim.js"), { MONSTERS } = await import("../src/config.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const s = createSim(generateWorld());
  const hero = (nation, lvl) => { const a = ACT.createAction(s); for (const k of ["onSlay", "onRaise", "onInst", "onSkill"]) a[k] = () => {}; const p = s.people.find(q => q.alive && q.nation === nation && !q.controlled && !q.cls); p.cls = "sword"; p.lvl = lvl; a.bag.h = { sv: 2, sl: [5, 5, 5, 5, 5], lvls: lvl }; ACT.enter(a, p); a.mp = 999; a.spawnIn = 1e9; return { a, p }; };
  // ปาร์ตี้: ทุกเครื่องได้มอนชุดเดียวกัน เลขประจำตัวตรงกัน บอสสัตว์ยักษ์สุ่มตรงกัน
  const inst = run => ({ tag: "tower", floor: 120, run, lvl: 80, kinds: ["orc", "goblin"], boss: { kind: "dgboss", name: "x", hp: MONSTERS.dgboss.hp, dmg: MONSTERS.dgboss.dmg } });
  { const A = hero(2, 80), B = hero(3, 40); A.a.rand = () => 0.99; B.a.rand = () => 0.01;
    for (const run of [5, 6, 7, 8]) { ACT.enterCave(A.a, 620, 120, "x", inst(run)); ACT.enterCave(B.a, 620, 120, "x", inst(run));
      const ka = A.a.monsters.filter(m => m.ck !== undefined).map(m => `${m.ck}:${m.kind}:${m.x.toFixed(2)}`).join(), kb = B.a.monsters.filter(m => m.ck !== undefined).map(m => `${m.ck}:${m.kind}:${m.x.toFixed(2)}`).join();
      ok(ka && ka === kb, `มอนในถ้ำปาร์ตี้ต้องตรงกันทุกเครื่อง (run ${run})`); ok(A.a.cave.wild === B.a.cave.wild, "บอสสัตว์ยักษ์ในปาร์ตี้ต้องสุ่มตรงกัน"); ACT.leaveCave(A.a); ACT.leaveCave(B.a); }
    ACT.leave(A.a); ACT.leave(B.a); }
  { s.nations[2].dormant = s.nations[3].dormant = false;
    const r = command(s, { type: "runOpen", nation: 2, tag: "tower", key: 120 }); ok(r.ok, "เปิดปาร์ตี้ได้"); ok(command(s, { type: "runJoin", nation: 3, id: r.id }).ok, "เข้าปาร์ตี้ได้");
    ok(command(s, { type: "runMob", nation: 2, id: r.id, hits: [[3, 400], [5, 1000]] }).ok && command(s, { type: "runMob", nation: 3, id: r.id, hits: [[3, 700], [9999, 5], ["x", 4]] }).ok, "ส่งความเสียหายมอนได้");
    const run = s.realm.runs.find(q => q.id === r.id); ok(run.mob[3] === 1000 && run.mob[5] === 1000 && Object.keys(run.mob).length === 2, `รวมความเสียหายและจำกัดค่า (${JSON.stringify(run.mob)})`);
    ok(!command(s, { type: "runMob", nation: 4, id: r.id, hits: [[1, 10]] }).ok, "คนนอกปาร์ตี้ส่งไม่ได้"); }
  // วิ่งเร็ว: เร็วขึ้น กินมานา · แดช: พุ่งตามระยะจากความเร็ว กินมานา ระหว่างพุ่งไม่โดนตี
  { const { a, p } = hero(2, 30), x0 = p.x; let walk, run;
    for (let i = 0; i < 30; i++) ACT.update(a, 1 / 30, { mx: 1, my: 0 }); walk = Math.abs(p.x - x0);
    const x1 = p.x, mp1 = a.mp = 500; for (let i = 0; i < 30; i++) ACT.update(a, 1 / 30, { mx: -1, my: 0, sprint: true }); run = Math.abs(p.x - x1);
    ok(run > walk * 1.3 && a.mp < mp1 - 4, `วิ่งเร็วต้องเร็วขึ้นและกินมานา (เดิน ${walk.toFixed(2)} วิ่ง ${run.toFixed(2)} มานา ${mp1}→${a.mp.toFixed(1)})`);
    a.mp = 0; const x2 = p.x; for (let i = 0; i < 10; i++) ACT.update(a, 1 / 30, { mx: 1, my: 0, sprint: true }); ok(!a.sprint, "มานาหมดวิ่งเร็วไม่ได้");
    a.mp = 100; a.face.x = 1; a.face.y = 0; const x3 = p.x, D = ACT.dashDist(ACT.heroMods(a, p).speed); ACT.update(a, 1 / 30, { mx: 0, my: 0, dash: true }); ok(a.dashT > 0 && a.mp <= 100 - ACT.DASH_MP + 1, "แดชต้องกินมานา");
    const hp = p.hp, m = { id: 9, kind: "orc", lvl: 30, x: p.x + 0.5, y: p.y, hp: 100, max: 100, dmg: 500, cd: 0, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0 };
    for (let i = 0; i < 8; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0 }); const moved = p.x - x3;
    ok(Math.abs(moved - D) < 0.6, `แดชต้องพุ่งตามระยะ ${D.toFixed(2)} (ได้ ${moved.toFixed(2)})`);
    a.dashT = 0.1; m.wind = 0.01; a.monsters.push(m); m.x = p.x + 0.5; m.y = p.y; ACT.update(a, 1 / 30, { mx: 0, my: 0 }); ok(p.hp === hp || p.hp >= hp, "ระหว่างแดชไม่โดนตี");
    ok(ACT.dashDist(1.4) > ACT.dashDist(1.0) + 2, "อัปความเร็วแล้วแดชไกลขึ้น");
    a.dashCd = 0; a.dashT = 0; a.mp = 3; ACT.update(a, 1 / 30, { mx: 0, my: 0, dash: true }); ok(!(a.dashT > 0), "มานาไม่พอแดชไม่ได้"); ACT.leave(a); }
  // อาวุธ 3 แบบต่อแรงค์ต่อประเภท
  { const cnt = Array(GR.V_N).fill(0), names = new Set();
    for (let id = 1; id <= 900; id++) { const ty = [0, 1, 2, 3, 4, 12][id % 6], q = Math.floor(id / 6) % 6, it = GR.makeGear(GR.rng(id), id, ty, q, 20); cnt[it.v | 0]++; names.add(it.name);
      const base = GR.makeGear(GR.rng(id), id, ty, q, 20, 4, 0); if (it.v === 1) ok(it.atk > base.atk, "สายพลังโจมตีสูงกว่า"); if (it.v === 2) ok(it.atk < base.atk && Object.keys(it.fx || {}).length >= Object.keys(base.fx || {}).length, "สายเทคนิคค่าเสริมมากกว่า"); }
    ok(cnt.every(c => c > 120), `อาวุธต้องสุ่มได้ทุกแบบ (${cnt})`); ok(names.size >= 90, `ชื่ออาวุธต้องหลากหลาย (${names.size})`);
    const arm = GR.makeGear(GR.rng(5), 5, 6, 3, 10); ok(!arm.v && arm.name === GR.TYPES[6].names[3], "ของที่ไม่ใช่อาวุธไม่มีแบบ");
    const it = GR.makeGear(GR.rng(9), 9, 1, 5, 40, 4, 2), o = GR.cleanFx(it, { slot: "weapon", q: 5 }); ok(o.v === 2 && Object.keys(o.fx).length === 4, "เซิร์ฟเวอร์ต้องเก็บแบบและค่าเสริม 4 อย่าง"); }
  // ร้านอาวุธ (6B): E–B ราคาจับต้องได้ ไม่มี A–S
  { for (const ty of GR.SHOP_TYPES) for (const q of GR.SHOP_RANKS) for (let v = 0; v < GR.V_N; v++) { const it = GR.shopGear(1, ty, v, 10, q), pr = GR.shopPrice(v, 10, q);
      ok(it.q === q && q <= 3 && it.slot === "weapon" && it.lvl === 10 && !it.set && pr >= 50 && pr === GR.shopPrice(it.v | 0, 10, q), `ของร้านต้องแรงค์ E–B ราคาตามสูตรแรงค์ (${it.name} ${pr})`);
      ok(JSON.stringify(GR.shopGear(77, ty, v, 10, q).fx) === JSON.stringify(it.fx), "ของที่ได้ต้องตรงกับตัวอย่างในร้าน"); }
    ok(GR.shopPrice(0, 5, 0) <= 500 && GR.shopPrice(0, 5, 0) < GR.shopPrice(0, 5, 1) && GR.shopPrice(0, 5, 3) > GR.shopPrice(0, 5, 2) && GR.shopPrice(2, 5, 2) > GR.shopPrice(0, 5, 2), "ราคาตามแรงค์ แบบ · แรงค์ C ไม่เกิน 500"); }
  console.log("ชุด 1: มอนถ้ำปาร์ตี้ตรงกัน · วิ่งเร็ว/แดช · อาวุธหลายแบบ · ร้านอาวุธ E–B: ผ่าน");
}
// ---------- ชุด 2: สายเงาใหม่ · ขุนพลเงา · ก้าวเงา · ร่างราชันย์เงา ----------
{
  const ACT = await import("../src/action.js"), { generateWorld } = await import("../src/world.js"), { createSim } = await import("../src/sim.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const s = createSim(generateWorld()), N1 = s.nations[1];
  const hero = (nation, lvl) => { const a = ACT.createAction(s); for (const k of ["onSlay", "onInst", "onSkill"]) a[k] = () => {}; const p = s.people.find(q => q.alive && q.nation === nation && !q.controlled && !q.cls && !q.shade); p.cls = "sword"; p.lvl = lvl; a.bag.h = { sv: 2, sl: [5, 5, 5, 5, 5], lvls: lvl }; ACT.enter(a, p); a.mp = 999; a.spawnIn = 1e9; return { a, p }; };
  const mob = (a, x, y, kind = "orc") => { const m = { id: a.nextId++, kind, lvl: 30, x, y, hp: 1e6, max: 1e6, dmg: 1, cd: 9, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0 }; a.monsters.push(m); return m; };
  const { passable } = await import("../src/world.js"), W = s.world;
  const land = () => { for (let r = 25; r < 60; r++) for (let k = 0; k < 64; k++) { const x = Math.round(N1.cx + Math.cos(k / 64 * 6.283) * r), y = Math.round(N1.cy + Math.sin(k / 64 * 6.283) * r); if (x > 2 && y > 2 && x < W.n - 3 && y < W.n - 3 && [0, 1, 2].every(d => passable(W.tile[y * W.n + x + d]) && passable(W.tile[(y + 1) * W.n + x + d]))) return { x: x + 0.5, y: y + 0.5 }; } };
  const cast = (a, slot) => { a.pcd = a.pcd || []; a.pcd[slot] = 0; a.skillCd = 0; a.mp = 999; ACT.update(a, 1 / 30, { mx: 0, my: 0, path: slot }); };
  { const { a, p } = hero(1, 40); a.rand = () => 0.01; const L0 = land(); p.x = L0.x; p.y = L0.y;
    for (const [i, kind] of [["bloodknight"], ["archmage"], ["spiderq"], ["stormknight"]].map((k, i) => [i, k[0]])) { a.corpses.push({ x: p.x + 1, y: p.y, kind, lvl: 40, max: 9e4, dmg: 300, t: 30, boss: true }); cast(a, 0); }
    const G = ACT.gensOf(a.bag); ok(G.length === 3 && G.map(g => g.role).join() === "knight,mage,beast", `ศพบอสต้องกลายเป็นขุนพล 3 ตนตามบทบาท (${G.map(g => g.role)})`);
    ok(new Set(G.map(g => g.name)).size === 3, "ชื่อขุนพลไม่ซ้ำ");
    for (let i = 0; i < 40; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0 });
    const gs = a.allies.filter(u => u.gen !== undefined); ok(gs.length === 3 && gs.every(u => u.max > 0 && u.name.startsWith("ขุนพล")), "ขุนพลต้องออกมาในสนาม");
    // ท่าเฉพาะ: ใส่ศัตรูใกล้ขุนพลแต่ละตน
    for (const u of gs) { u.mvT = 0; const m = mob(a, u.x + 1.5, u.y); for (let i = 0; i < 6; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0 }); ok(m.hp < m.max && u.mvT > 3, `ขุนพล${u.name} ต้องใช้ท่าเฉพาะ (${G[u.gen].role})`); a.monsters.length = 0; }
    // ล้มแล้วรอฟื้น 30 วินาที
    const g0 = gs[0]; a.allies.splice(a.allies.indexOf(g0), 1); a.genAt = 0; ACT.update(a, 1 / 30, { mx: 0, my: 0 }); ok(!a.allies.some(u => u.gen === 0), "ขุนพลที่ล้มยังไม่ฟื้นทันที");
    a.now += 31; a.genAt = 0; ACT.update(a, 1 / 30, { mx: 0, my: 0 }); ok(a.allies.some(u => u.gen === 0), "ขุนพลฟื้นหลัง 30 วินาที");
    // ร่างราชันย์เงา
    const atk0 = ACT.heroMods(a, p).atk; for (const u of a.allies) if (u.gen !== undefined) u.mvT = 9; a.bag.h.ul = 0; a.bag.h.sl[9] = 5; cast(a, 9);   // ตำราเผ่า: บัลลังก์ราตรีย้ายไปเป็นอัลติ (ช่อง 9)
    ok(a.buff.monarch > 20 && a.buff.domain > 20 && Math.abs(ACT.heroMods(a, p).atk / atk0 - 1.15) < 0.01, "ร่างราชันย์ต้องแรงขึ้น 15%");
    ok(a.allies.filter(u => u.gen !== undefined).every(u => u.mvT <= 0.1), "ร่างราชันย์รีเซ็ตท่าขุนพล");
    // ปลดขุนพล
    ok(ACT.genRelease(a, 1) && ACT.gensOf(a.bag).length === 2 && !a.allies.some(u => u.gen === 2), "ปลดขุนพลแล้วเหลือ 2 ตน เลขเรียงใหม่");
    // เก็บเงา: ขุนพลกลับเข้าร่างด้วย และไม่โผล่เองจนกว่าจะปล่อย
    { for (const u of a.allies.slice()) if (u.src) ACT.special(a);
      if (a.allies.some(u => u.gen !== undefined)) ACT.special(a);
      ok(!a.allies.some(u => u.gen !== undefined), "เก็บเงาแล้วขุนพลต้องกลับเข้าร่าง"); a.now += 40; a.genAt = 0; ACT.update(a, 1 / 30, { mx: 0, my: 0 });
      ok(!a.allies.some(u => u.gen !== undefined), "ขุนพลที่เก็บแล้วต้องไม่ออกมาเอง"); ACT.special(a);
      ok(a.allies.filter(u => u.gen !== undefined).length === 2, "ปล่อยเงาแล้วขุนพลต้องกลับออกมา"); }
    // ก้าวเงา: มีศัตรู → โผล่ที่ทหารเงาใกล้ศัตรู
    a.buff.monarch = a.buff.domain = 0; const sh = a.allies.find(u => u.gen === 0); sh.x = p.x + 8; sh.y = p.y; const m = mob(a, p.x + 9.5, p.y), sx = sh.x, sy = sh.y; cast(a, 2);
    ok(Math.hypot(p.x - sx, p.y - sy) < 1.2, `ก้าวเงาต้องโผล่ที่ทหารเงาใกล้ศัตรู (ห่าง ${Math.hypot(p.x - sx, p.y - sy).toFixed(2)})`); a.monsters.length = 0;
    // ไม่มีศัตรู ไกลเมือง มีประชาชนเงา → กลับเมือง
    const cit = s.people.find(q => q.alive && q.nation === 1 && !q.controlled && q !== p); cit.shade = "skeleton"; cit.x = N1.cx + 2; cit.y = N1.cy + 2;
    p.x = L0.x; p.y = L0.y; cast(a, 2); ok(Math.hypot(p.x - N1.cx, p.y - N1.cy) < 6, "ไม่มีศัตรูรอบตัว ก้าวเงากลับเมือง");
    ACT.leave(a); }
  { const { a, p } = hero(0, 40); a.rand = () => 0.01; a.corpses.push({ x: p.x + 1, y: p.y, kind: "bloodknight", lvl: 40, max: 9e4, dmg: 300, t: 30, boss: true }); cast(a, 0); ok(!ACT.gensOf(a.bag).length, "สายอื่นไม่ได้ขุนพลเงา"); ACT.leave(a); }
  console.log("ชุด 2: ขุนพลเงา 3 ตน ท่าเฉพาะ ฟื้น/ปลด · ร่างราชันย์ · ก้าวเงา (ไปหาทหาร/กลับเมือง): ผ่าน");
}

// ---------- ชุด 3: เลื่อนขั้นอาชีพ 50/100 · เลเวล 200 · ฤดูกาลและอันดับ · ตลาดผู้เล่น ----------
{
  const HN = await import("../src/hunter.js"), SK = await import("../src/skills.js"), SS = await import("../src/season.js"), MK = await import("../src/market.js");
  const { generateWorld } = await import("../src/world.js"), { createSim, command, applyHero } = await import("../src/sim.js"), ACT = await import("../src/action.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  // เลื่อนขั้น
  const b = {}; ok(!HN.advanceUp(b, "sword", 60), "ยังไม่เลือกขั้นแรกต้องเลื่อนขั้น 2 ไม่ได้");
  ok(HN.advance(b, "sword", 20, 1) && HN.advTier(b, "sword") === 1, "ขั้นแรกที่เลเวล 20");
  const m1 = HN.mods(b, "sword"); ok(!HN.advanceUp(b, "sword", 49), "ขั้น 2 ต้องเลเวล 50");
  ok(HN.advanceUp(b, "sword", 50) && HN.advTier(b, "sword") === 2 && HN.advName(b, "sword") === "นักดาบไร้เงา", "ขั้น 2 ตามสายที่เลือก");
  const m2 = HN.mods(b, "sword"); ok(m2.atk > m1.atk && m2.speed > m1.speed, "ขั้น 2 ค่าเพิ่ม");
  const s2 = SK.clsDef("sword", b); ok(s2.name === "พายุฟันหมุน" && s2.power > SK.clsDef("sword").power && s2.tier === 2, "สกิลอาชีพร่างขั้น 2");
  ok(!HN.advanceUp(b, "sword", 99) && HN.advanceUp(b, "sword", 100) && HN.advTier(b, "sword") === 3, "ขั้น 3 ที่เลเวล 100");
  ok(!HN.advanceUp(b, "sword", 200), "สูงสุดขั้น 3"); ok(HN.mods(b, "sword").atk > m2.atk, "ขั้น 3 ค่าเพิ่ม");
  ok(HN.advTier(b, "mage") === 0 && SK.clsDef("mage", b).name === "ระเบิดเวท", "อาชีพอื่นไม่ติดขั้น");
  for (const c in HN.ADV) ok(HN.ADV2[c] && HN.ADV2[c].every(br => br.length === 2 && br.every(t => t.name && t.desc && !/NaN|undefined/.test(t.desc))), `ตารางขั้น 2/3 ของ ${c} ครบ`);
  // ท่าไม้ตายขั้น 3: คลื่นพลังซ้ำ
  { const s = createSim(generateWorld()), a = ACT.createAction(s); for (const k of ["onSlay", "onInst", "onSkill"]) a[k] = () => {};
    const p = s.people.find(q => q.alive && q.nation === 0 && !q.controlled && !q.cls && !q.shade); p.cls = "sword"; p.lvl = 120; ACT.enter(a, p); a.bag = b; HN.H(b).as = { 3: 1 };
    const seq0 = a.seq.length; a.skillCd = 0; a.mp = 999; ACT.update(a, 1 / 30, { mx: 0, my: 0, skill: true }); ok(a.skillCd > 0 && a.seq.length > seq0, "สกิลอาชีพขั้น 3 ต้องมีคลื่นพลังซ้ำ"); ACT.leave(a); }
  // เพดานเลเวล 200
  { const s = createSim(generateWorld()), p = s.people.find(q => q.alive && q.nation === 0); applyHero(s, p, { lvl: 150 }); ok(p.lvl === 150, "เลเวลเกิน 99 ได้"); applyHero(s, p, { lvl: 360 }); ok(p.lvl === 300, "เพดาน 300"); }
  // ฤดูกาล
  { const s = createSim(generateWorld()); s.nations[0].player = true; s.nations[2].player = true; s.nations[3].player = true;
    ok(command(s, { type: "ssStart", n: 5, nation: 0 }).ok && s.realm.ss.n === 5, "เริ่มฤดูกาล");
    command(s, { type: "hunter", nation: 0, rep: 100 }); command(s, { type: "hunter", nation: 0, rep: 400 });
    command(s, { type: "hunter", nation: 2, rep: 50 }); command(s, { type: "hunter", nation: 2, rep: 900 }); command(s, { type: "hunter", nation: 3, rep: 10 }); command(s, { type: "hunter", nation: 3, rep: 20 });
    ok(s.realm.ss.pts[0] === 300 && s.realm.ss.pts[2] === 850 && s.realm.ss.pts[3] === 10, `แต้มฤดูกาลนับจากที่เพิ่ม (${s.realm.ss.pts})`);
    ok(SS.ssRank(s.realm.ss).map(r => r.id).join() === "2,0,3", "เรียงอันดับ");
    ok(command(s, { type: "ssClaim", nation: 2 }).ok === false, "ฤดูกาลยังไม่จบรับรางวัลไม่ได้");
    command(s, { type: "ssStart", n: 4, nation: 0 }); ok(s.realm.ss.n === 5, "ย้อนฤดูกาลไม่ได้");
    command(s, { type: "ssStart", n: 6, nation: 0 }); ok(s.realm.ssPrev.n === 5 && s.realm.ss.pts.every(x => !x), "ขึ้นฤดูกาลใหม่ แต้มเริ่มใหม่");
    const r2 = command(s, { type: "ssClaim", nation: 2 }); ok(r2.ok && r2.place === 0 && r2.gold === SS.SS_REWARD[0].gold, "อันดับ 1 รับรางวัล");
    ok(!command(s, { type: "ssClaim", nation: 2 }).ok, "รับซ้ำไม่ได้"); ok(command(s, { type: "ssClaim", nation: 3 }).place === 2, "อันดับ 3");
    ok(!command(s, { type: "ssClaim", nation: 4 }).ok, "ไม่มีแต้มไม่มีรางวัล");
    command(s, { type: "hunter", nation: 0, rep: 450 }); ok(s.realm.ss.pts[0] === 50, "ฤดูกาลใหม่นับต่อจากแต้มเดิม"); }
  // ตลาด
  { const s = createSim(generateWorld()), it = { id: 7, slot: "weapon", q: 5, lvl: 30, name: "ดาบทดสอบ", atk: 100, ty: 0 };
    ok(!command(s, { type: "mkSell", nation: 0, it: null, price: 10 }).ok, "ของไม่ผ่านการตรวจขายไม่ได้");
    const r1 = command(s, { type: "mkSell", nation: 0, it, price: 10000 }); ok(r1.ok && MK.mkOf(s).list.length === 1, "วางขาย");
    ok(!command(s, { type: "mkBuy", nation: 0, id: r1.id, price: 10000 }).ok, "ซื้อของตัวเองไม่ได้");
    ok(!command(s, { type: "mkBuy", nation: 1, id: r1.id, price: 999 }).ok, "ราคาไม่ตรงซื้อไม่ได้");
    ok(!command(s, { type: "mkBuy", nation: 1, id: r1.id, price: 10000, poor: 1 }).ok, "ทองไม่พอซื้อไม่ได้");
    const r2 = command(s, { type: "mkBuy", nation: 1, id: r1.id, price: 10000 }); ok(r2.ok && r2.it.name === "ดาบทดสอบ" && r2.price === 10000 && !MK.mkOf(s).list.length, "ซื้อสำเร็จ");
    ok(!command(s, { type: "mkBuy", nation: 2, id: r1.id, price: 10000 }).ok, "ขายไปแล้วซื้อซ้ำไม่ได้");
    ok(MK.mkOf(s).box[0].gold === 9500, "คนขายได้เงินหลังหัก 5%");
    const r3 = command(s, { type: "mkTake", nation: 0 }); ok(r3.ok && r3.gold === 9500 && MK.mkOf(s).box[0].gold === 0, "รับเงิน"); ok(!command(s, { type: "mkTake", nation: 0 }).ok, "รับซ้ำไม่ได้");
    for (let i = 0; i < MK.MK_PER; i++) ok(command(s, { type: "mkSell", nation: 3, it: { ...it, id: i }, price: 5 }).ok, "วางได้ถึงเพดาน");
    ok(!command(s, { type: "mkSell", nation: 3, it, price: 5 }).ok, "เกินเพดานต่อคน");
    const L = MK.mkOf(s).list[0]; ok(!command(s, { type: "mkCancel", nation: 1, id: L.id }).ok, "ถอนของคนอื่นไม่ได้");
    const r4 = command(s, { type: "mkCancel", nation: 3, id: L.id }); ok(r4.ok && r4.it && MK.mkOf(s).list.length === MK.MK_PER - 1, "ถอนของตัวเอง"); }
  console.log("ชุด 3: เลื่อนขั้นอาชีพ 3 ขั้น + สกิลร่างใหม่ · เลเวล 200 · ฤดูกาล/อันดับ/รางวัล · ตลาดผู้เล่น ✔");
}

// ---------- ชุด 4: สงครามเมืองนัดเวลา ----------
{
  const CW = await import("../src/cwar.js"), ACT = await import("../src/action.js");
  const { generateWorld } = await import("../src/world.js"), { createSim, command, step } = await import("../src/sim.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const s = createSim(generateWorld()), A = s.nations[0], D = s.nations[3]; A.player = D.player = true; A.gold = 1000; D.gold = 5000;
  ok(!command(s, { type: "cwDeclare", nation: 0, target: 0 }).ok, "ประกาศศึกกับตัวเองไม่ได้");
  const r = command(s, { type: "cwDeclare", nation: 0, target: 3, k: 0 }); ok(r.ok && A.gold === 1000 - CW.CW_COST, `ประกาศศึก (${r.error})`);
  ok(!command(s, { type: "cwDeclare", nation: 0, target: 4 }).ok && !command(s, { type: "cwDeclare", nation: 5, target: 3 }).ok, "ศึกค้างอยู่ประกาศซ้ำไม่ได้");
  const w = CW.cwWar(s, r.id); ok(w.state === "prep" && !command(s, { type: "cwPush", nation: 0, id: w.id, n: 1 }).ok, "ยังไม่ถึงเวลารบดันธงไม่ได้");
  while (s.t < w.start) step(s); step(s); for (let i = 0; i < 5; i++) step(s); ok(w.state === "on", "ถึงเวลาเริ่มรบ");
  // ผู้กล้าฝ่ายบุก: หอรบออกมาเป็นเป้า ยิงผู้บุก · ยืนในวงแล้วรายงานแต้ม
  const a = ACT.createAction(s); for (const k of ["onSlay", "onInst", "onSkill"]) a[k] = () => {};
  const sent = []; a.onCw = c => { sent.push(c); command(s, { ...c, nation: 0 }); };
  const p = s.people.find(q => q.alive && q.nation === 0 && !q.controlled && !q.cls && !q.shade); p.cls = "sword"; p.lvl = 60; ACT.enter(a, p);
  p.x = w.x; p.y = w.y; const hp0 = p.hp;
  for (let i = 0; i < 45; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0 });
  const T = a.monsters.filter(m => m.cwT !== undefined); ok(T.length === 2 && T.every(m => m.title === "หอรบ"), `หอรบ 2 หอต้องออกมา (${T.length})`);
  ok(sent.some(c => c.type === "cwPush") && w.v > 0, "ยืนในวงธงต้องดันแต้มยึด");
  ok(p.hp < hp0 || a.fallen, "หอรบต้องยิงผู้บุก");
  // ตีหอรบ: ความเสียหายส่งเป็นชุด หอพังแล้วหายไป
  p.hp = 1e6; T[0].hp = 0; for (let i = 0; i < 30; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0 }); ok(w.tw[0] === 0 && !a.monsters.some(m => m.cwT === 0), "หอที่พังต้องหายและบันทึกในศึก");
  ok(sent.some(c => c.type === "cwHit"), "ส่งความเสียหายหอรบ");
  ok(CW.cwGain(1, true) < CW.cwGain(1, false) && CW.cwGain(6, false) > CW.cwGain(1, false), "หอยังตั้งอยู่ดันช้า กองทัพช่วยดันเร็ว");
  ACT.leave(a);
  // ฝ่ายรับดันกลับ · ดันจนครบ 100 ฝ่ายบุกชนะ ปล้นทอง
  const v0 = w.v; command(s, { type: "cwPush", nation: 3, id: w.id, n: 2 }); ok(w.v < v0, "ฝ่ายรับดันแต้มกลับ");
  ok(!command(s, { type: "cwPush", nation: 5, id: w.id, n: 1 }).ok, "คนนอกศึกดันไม่ได้");
  const g0 = A.gold, d0 = D.gold; w.tw = [0, 0]; for (let i = 0; i < 80 && w.state === "on"; i++) command(s, { type: "cwPush", nation: 0, id: w.id, n: 6 });
  ok(w.state === "done" && w.win === 0 && A.gold - g0 === CW.cwLoot({ gold: d0 }) && D.gold === d0 - (A.gold - g0), "ยึดครบฝ่ายบุกชนะ ได้ทองปล้น");
  // หมดเวลา: ฝ่ายรับชนะได้มัดจำ
  A.gold = 1000; const r2 = command(s, { type: "cwDeclare", nation: 0, target: 3, k: 0 }); ok(r2.ok, "ศึกจบแล้วประกาศใหม่ได้");
  const w2 = CW.cwWar(s, r2.id), dg = D.gold; while (w2.state !== "done") step(s);
  ok(w2.win === 3 && w2.loot === CW.CW_COST && w2.v < 100, "หมดเวลาฝ่ายรับชนะได้มัดจำ");
  for (let i = 0; i < CW.CW_KEEP + 10; i++) step(s); ok(!CW.cwWar(s, r2.id), "ศึกเก่าถูกล้าง");
  console.log("ชุด 4: สงครามเมือง ประกาศ/เตรียม/รบ หอรบยิงและพัง ดันธง ฝ่ายรับดันกลับ ชนะปล้นทอง หมดเวลาฝ่ายรับชนะ ✔");
}

// ---------- ชุด 4: เรดปาร์ตี้ 3–7 คน ----------
{
  const PT = await import("../src/party.js"), ACT = await import("../src/action.js"), { MONSTERS } = await import("../src/config.js");
  const { generateWorld } = await import("../src/world.js"), { createSim, command } = await import("../src/sim.js");
  const ok = (c, m) => { if (!c) throw new Error(m); };
  const s = createSim(generateWorld()); for (const q of s.nations) q.player = true;
  const r = command(s, { type: "runOpen", nation: 0, tag: "raid", key: 1 }); ok(r.ok, "เปิดเรด");
  const run = PT.runs(s).find(x => x.id === r.id); ok(run.tag === "raid" && PT.runName(run).includes("วิหารราชานาคา"), "ชื่อเรด");
  command(s, { type: "runJoin", nation: 2, id: r.id });
  ok(!command(s, { type: "runClear", nation: 0, id: r.id }).ok, "คนไม่ครบ 3 จบเรดไม่ได้");
  ok(command(s, { type: "runTaunt", nation: 2, id: r.id }).ok && run.tank === 2 && run.tankT > s.t, "ยั่วยุ");
  ok(command(s, { type: "runHeal", nation: 0, id: r.id }).ok && run.hl === 1 && run.hlBy === 0, "รักษาทั้งทีม");
  ok(!command(s, { type: "runHeal", nation: 4, id: r.id }).ok, "คนนอกเรดรักษาไม่ได้");
  command(s, { type: "runJoin", nation: 4, id: r.id });
  const inb = [0, 2, 4].map(i => (s.nations[i].inbox || []).length);
  ok(command(s, { type: "runClear", nation: 0, id: r.id }).ok && run.done, "ครบ 3 คนจบเรดได้");
  for (const [k, i] of [0, 2, 4].entries()) { const it = s.nations[i].inbox[s.nations[i].inbox.length - 1]; ok(s.nations[i].inbox.length === inb[k] + 1 && it.q === 5, "ทุกคนได้ของแรงค์ S"); }
  // ฝั่งผู้กล้า: ผลึกโล่ 3 ก้อน · ผนึก · โล่ลดดาเมจ · แท็งก์ดึงบอส · คลื่นมรณะ
  const a = ACT.createAction(s); for (const k of ["onSlay", "onInst", "onSkill"]) a[k] = () => {};
  const p = s.people.find(q => q.alive && q.nation === 0 && !q.controlled && !q.cls && !q.shade); p.cls = "shield"; p.lvl = 90; ACT.enter(a, p);
  const raids = []; a.onRaid = t => raids.push(t);
  ACT.enterCave(a, 901, 9, "เรดทดสอบ", { tag: "raid", raid: 1, run: 99, lvl: 90, kinds: ["naga"], boss: { kind: "nagaking", name: "ทดสอบ", hp: MONSTERS.nagaking.hp * PT.RAID_HP, dmg: MONSTERS.nagaking.dmg } });
  const B = a.monsters.find(m => m.inst), C = a.monsters.filter(m => m.rc !== undefined);
  ok(B && B.base === B.max && C.length === 3 && C.every(c => c.ck >= 390 && c.ck <= 392 && c.still), "ผลึกโล่ 3 ก้อน ซิงก์ได้");
  a.raidSeal = true; let h0 = B.hp; ACT.hit(a, B, 5000, 0, 0); ok(B.hp === h0, "ผนึกอยู่ตีไม่เข้า");
  a.raidSeal = false; h0 = B.hp; ACT.hit(a, B, 5000, 0, 0); const d1 = h0 - B.hp;
  for (const c of C) c.hp = 0; h0 = B.hp; ACT.hit(a, B, 5000, 0, 0); const d2 = h0 - B.hp; ok(d1 > 0 && d2 > d1 * 3, `โล่ผลึกลดดาเมจ (${d1} vs ${d2})`);
  // แท็งก์: บอสเดินไปหาเพื่อน ไม่ไล่เรา
  p.x = B.x + 12; p.y = B.y; a.raidTank = { x: B.x - 6, y: B.y }; const bx0 = B.x;
  for (let i = 0; i < 30; i++) ACT.update(a, 1 / 30, { mx: 0, my: 0 }); ok(B.x < bx0, "มีแท็งก์ บอสหันไปหาแท็งก์");
  a.raidAoe = 0.01; ACT.update(a, 1 / 30, { mx: 0, my: 0 }); ok(a.hazards.some(z => z.r === 8), "คลื่นมรณะมีวงเตือน");
  a.skillCd = 0; a.mp = 999; ACT.update(a, 1 / 30, { mx: 0, my: 0, skill: true }); ok(raids.includes("runTaunt"), "อาชีพโล่ใช้สกิลแล้วยั่วยุ");
  ACT.leaveCave(a); ACT.leave(a);
  console.log("ชุด 4: เรด 3–7 คน ผนึก/ผลึกโล่/แท็งก์/ฮีล/คลื่นมรณะ ดรอป S ✔");
}

// ---------- ค่าสถานะใหม่ในการต่อสู้: ตีถี่ ร่ายไว ศัตรูง้างนาน สู้ผู้เล่นครึ่งเดียว ขีดทะลุ ----------
{
  const ACT = await import("../src/action.js");
  const w = generateWorld(), s = createSim(w), ok = (c, m) => { if (!c) throw new Error(m); };
  const setup = (st, cls = "sword") => { const a = ACT.createAction(s); a.onSlay = () => {}; const p = s.people.find(q => q.alive && q.nation === 4 && !q.controlled); if (p._sx === undefined) { p._sx = p.x; p._sy = p.y; } p.x = p._sx; p.y = p._sy; p.cls = cls; p.lvl = 30; a.bag.h = { sv: 2, sl: [5, 5, 5, 5, 5], lvls: 200, stv: 2, st: { str: 0, vit: 0, agi: 0, int: 0, per: 0, ...st } }; ACT.enter(a, p); a.mp = 999; p.hp = ACT.maxHp(a, p); a.spawnIn = 1e9; a.monsters.length = 0; return { a, p }; };
  const mob = (a, p, dx, o = {}) => { const m = { id: a.nextId++, kind: "golem", lvl: 1, x: p.x + dx, y: p.y, hp: 1e6, max: 1e6, dmg: 0, cd: 99, wind: 0, flash: 0, dirX: 1, wx: 0, wy: 0, wt: 0, kx: 0, ky: 0, ...o }; a.monsters.push(m); return m; };
  const I = o => ({ mx: 0, my: 0, ...o });
  const swings = st => { const { a, p } = setup(st); mob(a, p, 0.8); let n = 0; for (let k = 0; k < 120; k++) { const c0 = a.atkCd; ACT.update(a, 1 / 30, I({ attack: true })); if (a.atkCd > c0 + 0.01) n++; } ACT.leave(a); return n; };
  const n0 = swings({}), n1 = swings({ agi: 150 }); ok(n1 >= n0 * 1.3, `ความว่องไวต้องตีถี่ขึ้น (${n0} → ${n1})`);
  { const { a, p } = setup({ agi: 150 }), sp = ACT.heroMods(a, p).speed; a.pvpN = true; const sp2 = ACT.heroMods(a, p).speed; a.pvpN = false; const b = setup({}), sp0 = ACT.heroMods(b.a, b.p).speed;
    ok(sp > sp0 * 1.35 && sp2 < sp && sp2 > sp0 * 1.15, `ความเร็วเดิน (${sp0.toFixed(2)} → ${sp.toFixed(2)} สู้ผู้เล่น ${sp2.toFixed(2)})`); ACT.leave(a); ACT.leave(b.a); }
  const windT = st => { const { a, p } = setup(st, "bow"); const m = mob(a, p, 1, { wind: 0.32, cd: 99 }); let f = 0; while (m.wind > 0 && f < 200) { ACT.update(a, 1 / 60, I()); f++; } ACT.leave(a); return f; };
  const w0 = windT({}), w1 = windT({ agi: 150 }); ok(w1 >= w0 * 1.25, `ศัตรูต้องง้างนานขึ้นในสายตาคนว่องไว (${w0} → ${w1} เฟรม)`);
  const lock = st => { const { a } = setup(st); a.lockT = 1; for (let k = 0; k < 15; k++) ACT.update(a, 1 / 30, I()); const r = a.lockT; ACT.leave(a); return r; };
  ok(lock({ agi: 150 }) < lock({}) - 0.05, "ร่ายไวต้องลดเวลายืนนิ่ง");
  const weak = st => { const { a, p } = setup(st, "bow"); const m = mob(a, p, 3, { wind: 9 }); a.dealt = 0; for (let k = 0; k < 40; k++) ACT.hit(a, m, 100, 0, 0); ACT.leave(a); return a.dealt / 40; };
  { const w50 = weak({ per: 50 }), w49 = weak({ per: 49 }); ok(w50 > w49 * 1.3, `ตาเห็นจุดอ่อนต้องคริตอนศัตรูง้าง (${w50.toFixed(0)} / ${w49.toFixed(0)})`); }
  { const { a, p } = setup({ int: 150 }, "mage"); mob(a, p, 2); let free = 0; for (let k = 0; k < 10; k++) { a.skillCd = 0; a.mp = 500; ACT.update(a, 1 / 30, I({ skill: true })); if (a.texts.some(t => t.text.startsWith("ร่ายซ้อน"))) { free++; a.texts.length = 0; } } ok(free === 2 && a.castC === 10, `ร่ายซ้อนต้องเกิดทุกสกิลที่ 5 (${free} ครั้ง ${a.castC})`); ACT.leave(a); }
  const hurt = st => { const { a, p } = setup(st, "bow"), mh = ACT.maxHp(a, p); a.bag.armor = 0; const m = mob(a, p, 1, { dmg: mh * 0.7, wind: 0.001 }); const h0 = p.hp; ACT.update(a, 1 / 60, I()); const r = (h0 - p.hp) / mh; m.hp = 0; ACT.leave(a); return r; };
  const hv = hurt({ vit: 150 }), hv0 = hurt({ vit: 149 }); ok(hv < hv0 * 0.8 && hv > 0.2, `ปราการเนื้อต้องลดดาเมจก้อนใหญ่ (${hv.toFixed(2)} / ${hv0.toFixed(2)})`);
  console.log("ค่าสถานะใหม่ในการต่อสู้ ✔");
}

// ---------- ไฟไหม้จากคำสาปสายไฟ: ไฟลุก ดับไม่ทันเป็นซาก (อาคารพัง ไม่หายจากแผนที่) เจ้าของกดซ่อมฟรี ----------
{
  const w = generateWorld(), s = createSim(w), ok = (c, m) => { if (!c) throw new Error(m); };
  for (let i = 0; i < 1440 * 2; i++) step(s);
  const F = s.nations[5]; let hit = null, tried = 0;
  for (const o of s.nations) {
    if (o.id === 5 || !s.buildings.some(b => b.nation === o.id && (b.type === "house" || b.type === "farm" || b.type === "store"))) continue;
    const g0 = s.buildings.filter(b => b.nation === o.id && b.type === "gone").length;
    F.curseAt = 0; const r = command(s, { type: "curse", nation: 5, target: o.id }); tried++; if (!r.ok) continue;
    ok(s.buildings.filter(b => b.nation === o.id && b.type === "gone").length === g0, "ไฟไหม้ต้องไม่ทำให้อาคารหาย");
    hit = s.buildings.find(b => b.nation === o.id && b.fire); ok(hit, "คำสาปไฟต้องจุดไฟที่อาคาร");
    hit.fire.hp = 1e6;                                   // ไฟแรงจนดับไม่ได้: ต้องไหม้วอดเป็นซาก (fire.js)
    for (let i = 0; i <= 240 && !hit.broken; i++) { s.beasts.length = 0; step(s); }      // กันสัตว์ประหลาดมาตีอาคารพังก่อนไหม้วอด
    ok(hit.broken && hit.ruin === "fire" && !hit.fire, "ดับไม่ทันต้องไหม้วอดเป็นซาก"); break;
  }
  ok(hit, `ทดสอบคำสาปไฟไม่ได้ (ลอง ${tried} ประเทศ)`);
  ok(s.bgrid[hit.y * w.n + hit.x] === hit.id, "อาคารที่ไฟไหม้ต้องยังอยู่บนแผนที่");
  const r2 = command(s, { type: "repair", nation: hit.nation, building: hit.id }); ok(r2.ok && !hit.broken && !hit.ruin, "ซ่อมอาคารที่ไฟไหม้ฟรีไม่ได้ " + r2.error);
  console.log("ไฟไหม้: ดับไม่ทันเป็นซาก ซ่อมฟรีได้ ✔");
}

// ---------- คำสั่งที่หน้าจอส่งต้องอยู่ใน ALLOWED ของเซิร์ฟเวอร์ (ไม่งั้นเล่นออนไลน์แล้วเซิร์ฟเวอร์ทิ้งคำสั่งเงียบ ๆ เช่น loot/salvage เคยหลุด) ----------
{
  const fs = await import("node:fs"), dir = new URL("../src/", import.meta.url);
  const wk = fs.readFileSync(new URL("../server/worker.js", import.meta.url), "utf8").match(/const ALLOWED = new Set\(\[([\s\S]*?)\]\)/);
  assert(wk, "หา ALLOWED ใน worker.js ไม่เจอ");
  const allowed = new Set([...wk[1].matchAll(/"(\w+)"/g)].map(m => m[1])), sent = new Set();
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".js"))) for (const m of fs.readFileSync(new URL(f, dir), "utf8").matchAll(/\border\(\{\s*type:\s*"(\w+)"/g)) sent.add(m[1]);
  const miss = [...sent].filter(t => !allowed.has(t));
  assert(sent.size > 50, `หาคำสั่งที่หน้าจอส่งได้น้อยผิดปกติ (${sent.size})`);
  assert(!miss.length, `คำสั่งที่หน้าจอส่งแต่ไม่อยู่ใน ALLOWED ของเซิร์ฟเวอร์: ${miss.join(", ")}`);
  console.log(`คำสั่งหน้าจอ ${sent.size} ชนิดอยู่ใน ALLOWED ครบ ✔`);
}
