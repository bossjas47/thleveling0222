// เมืองรอบ 4: รวมอาคารเดิม · แปลงเซฟเก่า · ผลของอาคารที่ถูกรวมยังอยู่ครบ
import { penCap } from "../src/fauna.js";
import assert from "node:assert";
import { generateWorld } from "../src/world.js";
import { createSim, step, command, serializeSim, restoreSim } from "../src/sim.js";
import { BUILD, MERGED } from "../src/config.js";
import { dailyWorks } from "../src/war.js";

const ok = (c, m) => assert(c, m);
const w = generateWorld(), orig = w.tile.slice(), s = createSim(w), n = w.n;
for (let i = 0; i < 1440 * 4; i++) step(s);

// ---------- เซฟเก่า: ใส่อาคารชนิดเดิมลงไปตรง ๆ แล้วบันทึก/โหลด ----------
{
  const free = (nat, skip) => {                      // ช่องว่างใกล้เมืองหลวง เว้นระยะกันซ้อน
    for (let r = 4; r < 26; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const x = nat.cx + dx, y = nat.cy + dy, k = y * n + x;
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || s.bgrid[k] >= 0 || skip.has(k) || !(w.tile[k] > 1)) continue;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) skip.add(k + a * n + b);
      return [x, y];
    }
    throw new Error("หาที่ว่างไม่ได้");
  };
  const add = (nat, kind, extra = {}) => {
    const [x, y] = free(nat, used), b = { id: s.buildings.length, nation: nat.id, kind, type: kind, x, y, progress: 0, ...extra };
    s.buildings.push(b); if (b.type !== "gone") s.bgrid[y * n + x] = b.id; return b;
  };
  const used = new Set(), A = s.nations[0];
  let B = s.nations.find(q => q.id !== 0 && !s.buildings.some(b => b.nation === q.id && b.kind === "market" && b.type !== "gone"));
  if (!B) { B = s.nations[1]; for (const b of s.buildings) if (b.nation === B.id && b.kind === "market" && b.type !== "gone") { b.type = "gone"; if (s.bgrid[b.y * n + b.x] === b.id) s.bgrid[b.y * n + b.x] = -1; } }   // แผนที่ใหม่ทุกประเทศมีตลาดเร็ว: รื้อของประเทศหนึ่งไว้ทดสอบ
  ok(B, "ต้องมีประเทศที่ยังไม่มีตลาดไว้ทดสอบ");
  const mkt = s.buildings.find(b => b.nation === 0 && b.type === "market") || add(A, "market");
  const bankA = add(A, "bank"), bankB = add(B, "bank", { lv: 1 }), gran = add(A, "granary", { lv: 2 }), watch = add(A, "watch"), arm = add(A, "armory"), hosp = add(A, "hospital");
  const shaft = add(A, "shaft"), wv = add(A, "weaver"), wn = add(A, "winery"), jw = add(A, "jeweler");
  const site = add(A, "site", { kind: "granary" }), gone = add(A, "gone", { kind: "bank", gone: true });
  const p = s.people.find(q => q.alive && q.nation === 0 && !q.controlled); p.bld = bankA.id; bankA.worker = p.id;
  A.player = true; const res0 = { wood: A.wood, stone: A.stone, gold: A.gold };
  const snap = JSON.parse(JSON.stringify(serializeSim(s, orig))), s2 = restoreSim(generateWorld(), snap);
  const at = b => s2.buildings[b.id], A2 = s2.nations[0], B2 = s2.nations[B.id];

  ok(!s2.buildings.some(b => MERGED[b.kind] || MERGED[b.type]), "ต้องไม่เหลืออาคารชนิดเดิม");
  ok(s2.buildings.every(b => b.type === "capital" || BUILD[b.kind]), "ทุกอาคารต้องมีชนิดอยู่ใน BUILD");
  ok(at(bankA).type === "gone" && s2.bgrid[bankA.y * n + bankA.x] === -1, "ธนาคารที่ซ้ำกับตลาดต้องถูกรื้อ");
  ok(A2.wood === res0.wood + 20 && A2.stone === res0.stone + 60 && A2.gold === res0.gold + 150, "รื้อธนาคารซ้ำต้องคืนค่าก่อสร้างเต็ม");
  ok(at(mkt).lv === 3, "ตลาดเดิมต้องขึ้นเป็นขั้น 3 แทนธนาคาร");
  ok(s2.people.find(q => q.id === p.id).bld === -1, "คนที่ประจำธนาคารที่ถูกรื้อต้องถูกปลด");
  ok(at(bankB).type === "market" && at(bankB).lv === 3, "ธนาคารของเมืองที่ไม่มีตลาดต้องเป็นตลาดขั้น 3");
  ok(at(gran).type === "store" && at(gran).lv === 2, "ยุ้งฉางต้องเป็นโกดัง คงขั้นเดิม");
  ok(at(watch).type === "tower" && at(arm).type === "dojo" && at(arm).lv === 2 && at(hosp).type === "healer" && at(hosp).lv === 2 && at(shaft).type === "mine" && at(shaft).lv === 2, "อาคารที่รวมต้องได้ชนิดและขั้นตาม MERGED");
  ok([wv, wn, jw].every(b => at(b).type === "workshop") && at(wv).make === "cloth" && at(wn).make === "wine" && at(jw).make === "jewel", "โรงทอ/โรงบ่ม/ร้านเพชรพลอยต้องเป็นโรงช่างที่ผลิตของเดิม");
  ok(at(site).type === "site" && at(site).kind === "store" && at(gone).type === "gone" && at(gone).kind === "market", "ไซต์ก่อสร้างและซากต้องเปลี่ยนชนิดด้วย");
  ok(JSON.stringify(s2.news).includes("ปรับผังอาคารใหม่"), "ผู้เล่นต้องได้ข่าวการปรับผังอาคาร");

  // ผลเดิมยังอยู่: ดอกเบี้ยตลาดขั้น 3 · ลานฝึกขั้น 2 ให้โจมตี +15%
  B2.gold = 1000; const g0 = B2.gold; dailyWorks(s2, {}); ok(B2.gold >= g0 + 20, "ตลาดขั้น 3 ต้องได้ดอกเบี้ย");
  ok(A2.armory === 1, "ลานฝึกขั้น 2 ต้องให้โจมตีแรงขึ้นแบบคลังอาวุธเดิม");

  // โหลดซ้ำต้องไม่แปลงซ้ำ และเดินต่อได้ผลตรงกัน
  const snap2 = JSON.parse(JSON.stringify(serializeSim(s2, orig))), s3 = restoreSim(generateWorld(), snap2);
  ok(JSON.stringify(s3.buildings) === JSON.stringify(s2.buildings) && s3.nations[0].gold === A2.gold, "โหลดซ้ำต้องไม่แปลงซ้ำ");
  for (let i = 0; i < 1440 * 2; i++) { step(s2); step(s3); }
  const sig = x => JSON.stringify([x.t, x.nations.map(q => [q.pop, Math.round(q.gold), Math.round(q.food), q.cloth || 0, q.wine || 0])]);
  ok(sig(s2) === sig(s3), "หลังแปลงแล้วเดินต่อต้องได้ผลตรงกันทุกเครื่อง");
  console.log("แปลงเซฟเก่า: ธนาคาร ยุ้งฉาง เหมืองลึก หอสังเกตการณ์ คลังอาวุธ โรงพยาบาล โรงทอ/บ่ม/เพชรพลอย → อาคารใหม่ ✔");
}

// ---------- สร้างอาคารชนิดเดิมไม่ได้แล้ว · สร้างโรงช่างได้ ----------
{
  const A = s.nations[0]; A.wood = A.stone = A.gold = 5000;
  for (const k of Object.keys(MERGED)) ok(!command(s, { type: "build", nation: 0, kind: k, x: A.cx + 5, y: A.cy + 5 }).ok, `ต้องสร้าง${k}ไม่ได้แล้ว`);
  ok(Object.keys(BUILD).length <= 30, "อาคารต้องเหลือไม่เกิน 30 ชนิด (รวมกำแพงช่อง ประตู และของพิเศษ)");
  console.log(`อาคารเหลือ ${Object.keys(BUILD).length} ชนิด ✔`);
}

// ---------- ทุกอาคารอัปได้ 3 ขั้น และขั้นมีผลจริง ----------
{
  const { UPGRADABLE, lv } = await import("../src/realm.js"), { routeMax } = await import("../src/civic.js"), { dailyCorps } = await import("../src/corps.js");
  const A = s.nations[0], mk = kind => { const b = { id: s.buildings.length, nation: 0, kind, type: kind, x: A.cx, y: A.cy, progress: 0 }; s.buildings.push(b); return b; };
  A.clv = 3; A.tech.architecture = 1; A.wood = A.stone = A.gold = 1e6;
  for (const k of ["market", "tower", "siege", "temple", "port", "tavern", "sawmill", "dojo", "monument", "ranch", "stable", "workshop"]) {
    ok(UPGRADABLE[k], `${k} ต้องอัปได้`);
    const b = mk(k);
    for (const L of [2, 3]) { const r = command(s, { type: "upgrade", nation: 0, building: b.id }); ok(r.ok && lv(b) === L, `อัป${k}เป็นขั้น ${L} ไม่ได้: ${r.error}`); }
    ok(!command(s, { type: "upgrade", nation: 0, building: b.id }).ok, `${k} ต้องอัปเกินขั้น 3 ไม่ได้`);
    b.type = "gone"; b.gone = true;
  }
  // ผลตามขั้น: คอกสัตว์จุ 8 → 14 → 20 ตัว · ตลาดขั้นละ 1 เส้นทาง · คอกม้า 6 → 9 → 12
  const ranch = mk("ranch"); s.buildings.filter(b => b.nation === 0 && b.type === "ranch" && b !== ranch).forEach(b => { b.type = "gone"; b.gone = true; });
  const food = () => { const f = A.food; dailyCorps(s, { release() {} }); return Math.round(A.food - f); };
  ok(food() === 0, "คอกสัตว์ไม่ให้อาหารคงที่แล้ว (ผลผลิตมาจากสัตว์ในคอก ดู fauna1)"); ok(penCap(ranch) === 8, "คอกขั้น 1 จุ 8 ตัว"); ranch.lv = 3; ok(penCap(ranch) === 20, "คอกขั้น 3 จุ 20 ตัว");
  const mkts = s.buildings.filter(b => b.nation === 0 && b.type === "market"); mkts.forEach(b => { b.type = "gone"; b.gone = true; });
  const m = mk("market"), ports = s.buildings.some(b => b.nation === 0 && b.type === "port") ? 1 : 0;
  ok(routeMax(s, A) === 2 + ports, "ตลาดขั้น 1 เปิดได้ 2 เส้น"); m.lv = 3; ok(routeMax(s, A) === 4 + ports, "ตลาดขั้น 3 เปิดได้ 4 เส้น");
  console.log("อาคารใหม่อัปได้ 3 ขั้นครบ 12 ชนิด · ผลตามขั้น (คอกสัตว์ ตลาด) ✔");
}

// ---------- ผังเขต: ทาเขต ลบเขต และเมืองโตเองในเขต ----------
{
  const { ZONE_SIDE, zoneCount } = await import("../src/zone.js");
  const s = createSim(generateWorld()), n = s.world.n, A = s.nations[2], cmd = c => command(s, { nation: 2, ...c });
  ok(!cmd({ type: "zone", z: 1, x: A.cx, y: A.cy, x2: A.cx + ZONE_SIDE, y2: A.cy }).ok, "ทาเขตใหญ่เกินต้องไม่ได้");
  ok(!cmd({ type: "zone", z: 9, x: A.cx, y: A.cy, x2: A.cx, y2: A.cy }).ok, "เขตชนิดที่ไม่มีต้องไม่ได้");
  ok(!cmd({ type: "zone", z: 1, x: 0, y: 0, x2: 3, y2: 3 }).ok, "ทาเขตนอกเขตแดนต้องไม่ได้");
  // เขตบ้านทางตะวันออก เขตไร่ทางตะวันตก
  const hx = A.cx + 8, fx = A.cx - 14;
  const r1 = cmd({ type: "zone", z: 1, x: hx, y: A.cy - 5, x2: hx + 6, y2: A.cy + 5 }), r2 = cmd({ type: "zone", z: 2, x: fx, y: A.cy - 4, x2: fx + 6, y2: A.cy + 4 });
  ok(r1.ok && r2.ok && zoneCount(A, 1) === r1.n && zoneCount(A, 2) === r2.n, "ทาเขตบ้าน/เขตไร่ไม่ได้");
  const er = cmd({ type: "zone", z: 0, x: hx, y: A.cy - 5, x2: hx, y2: A.cy + 5 }); ok(er.ok && zoneCount(A, 1) === r1.n - er.n, "ลบเขตไม่ได้");
  const before = new Set(s.buildings.map(b => b.id));
  for (let i = 0; i < 1440 * 8; i++) step(s);
  const fresh = s.buildings.filter(b => !before.has(b.id) && b.nation === 2 && (b.kind === "house" || b.kind === "farm") && b.type !== "gone");
  ok(fresh.some(b => b.kind === "house") && fresh.some(b => b.kind === "farm"), "เมืองต้องโตเองทั้งบ้านและไร่");
  ok(fresh.every(b => (A.zone[b.y * n + b.x] || 0) === (b.kind === "house" ? 1 : 2)), "บ้านและไร่ใหม่ต้องอยู่ในเขตของมันเท่านั้น");
  // เซฟ/โหลดแล้วเขตยังอยู่และเดินต่อตรงกัน
  const orig = generateWorld().tile, snap = JSON.parse(JSON.stringify(serializeSim(s, orig))), s2 = restoreSim(generateWorld(), snap);
  ok(zoneCount(s2.nations[2]) === zoneCount(A), "เขตต้องอยู่ครบหลังโหลด");
  console.log(`ผังเขต: บ้านใหม่ ${fresh.filter(b => b.kind === "house").length} หลัง ไร่ใหม่ ${fresh.filter(b => b.kind === "farm").length} แปลง อยู่ในเขตทั้งหมด ✔`);
}

// ---------- คำสั่งแปลก ๆ ต้องถูกปฏิเสธ · ไซต์ที่ถูกรวมได้ขั้นด้วย ----------
{
  const s = createSim(generateWorld()), A = s.nations[2], cmd = c => command(s, { nation: 2, ...c });
  for (const z of ["1", "constructor", "toString", 1.5, null, [1]]) ok(!cmd({ type: "zone", z, x: A.cx + 3, y: A.cy, x2: A.cx + 4, y2: A.cy + 1 }).ok, "เขตชนิดแปลกต้องไม่ได้ " + JSON.stringify(z));
  ok(!A.zone || Object.values(A.zone).every(v => Number.isInteger(v) && v >= 1 && v <= 3), "ห้ามมีค่าเขตแปลกค้าง");
  const w = s.buildings.length; s.buildings.push({ id: w, nation: 2, kind: "workshop", type: "workshop", x: A.cx + 6, y: A.cy + 6 });
  for (const make of ["__proto__", "toString", ["wine"], 7]) ok(!cmd({ type: "make", building: w, make }).ok, "ของแปลกต้องไม่ได้ " + JSON.stringify(make));
  ok(cmd({ type: "make", building: w, make: "wine" }).ok && s.buildings[w].make === "wine", "เลือกไวน์ต้องได้");
  // ไซต์ธนาคารเก่า → ไซต์ตลาดขั้น 3
  const s2 = createSim(generateWorld()), B = s2.nations[3], id = s2.buildings.length;
  s2.buildings.push({ id, nation: 3, kind: "bank", type: "site", x: B.cx + 5, y: B.cy + 5, progress: 0 });
  const orig = generateWorld().tile, s3 = restoreSim(generateWorld(), JSON.parse(JSON.stringify(serializeSim(s2, orig))));
  const b = s3.buildings[id]; ok(b.kind === "market" && b.type === "site" && b.lv === 3, "ไซต์ธนาคารต้องเป็นไซต์ตลาดขั้น 3 " + JSON.stringify(b));
  console.log("คำสั่งแปลก ๆ ถูกปฏิเสธ · ไซต์ที่ถูกรวมได้ขั้นตามชนิดใหม่ ✔");
}

// ---------- ประเทศ AI ทาเขตเอง: ครบทุกชนิด บ้าน/ไร่ใหม่อยู่ในเขต ผลตรงกันทุกเครื่อง · ผู้เล่นไม่ถูกทาให้ถ้าไม่ได้เปิดผู้ช่วยตลอดเวลา ----------
{
  const { ZONE_MAX, zoneCount } = await import("../src/zone.js"), { PATHS } = await import("../src/config.js"), { inTerritory } = await import("../src/sim.js");
  const DAYS = 20;
  const run = () => {
    const s = createSim(generateWorld());
    s.nations[0].player = true; s.nations[0].online = false;                  // ผู้เล่นออฟไลน์ ผู้ช่วยแบบเริ่มต้น (เฉพาะตอนออฟไลน์): ต้องไม่ถูกทาเขตให้
    s.nations[5].player = true; s.nations[5].online = true; s.nations[5].ai = 2; // ผู้เล่นที่เปิดผู้ช่วยตลอดเวลา: ทาให้ได้
    for (let i = 0; i < 1440 + 1; i++) step(s);                                  // ผ่านวันแรก: ทาเขตชุดแรกแล้ว
    const old = new Set(s.buildings.map(b => b.id)), zones0 = s.nations.map(q => JSON.stringify(q.zone || {}));
    for (let i = 0; i < 1440 * DAYS; i++) step(s);
    return { s, old, zones0 };
  };
  const A = run(), B = run(), s = A.s, n = s.world.n;
  const ai = s.nations.filter(q => !q.dormant && (!q.player || q.ai === 2));
  ok(ai.length >= 5, "ต้องมีประเทศที่ AI ดูแลผังเมืองหลายประเทศ");
  ok(!s.nations[0].zone || zoneCount(s.nations[0]) === 0, "ผู้เล่นที่ไม่ได้เปิดผู้ช่วยตลอดเวลาต้องไม่ถูกทาเขตให้");
  let houses = 0, farms = 0;
  for (const nat of ai) {
    const eats = PATHS[nat.id].eat > 0, has = z => zoneCount(nat, z) > 0;
    ok(A.zones0[nat.id] !== "{}", `${nat.name}: ต้องทาเขตตั้งแต่วันแรก`);
    ok(has(1) && has(3) && has(2) === eats, `${nat.name}: ต้องมีเขตบ้าน เขตโรงงาน${eats ? " และเขตไร่" : " (ไม่กินอาหาร ไม่ต้องมีเขตไร่)"}`);
    ok(zoneCount(nat) <= ZONE_MAX, `${nat.name}: เขตรวมเกินเพดาน`);
    const tiles = Object.keys(nat.zone).map(Number);
    ok(tiles.every(i => inTerritory(s, nat, i % n, (i / n) | 0)), `${nat.name}: เขตต้องอยู่ในเขตแดน`);
    // เว้นลานรอบเมืองหลวงไว้ ไม่ทาทับ
    ok(tiles.every(i => Math.max(Math.abs(i % n - nat.cx), Math.abs(((i / n) | 0) - nat.cy)) > 2), `${nat.name}: เขตต้องไม่ทับลานหน้าเมือง`);
    const fresh = s.buildings.filter(b => !A.old.has(b.id) && b.nation === nat.id && (b.kind === "house" || b.kind === "farm") && b.type !== "gone");
    ok(fresh.every(b => nat.zone[b.y * n + b.x] === (b.kind === "house" ? 1 : 2)), `${nat.name}: บ้านและไร่ใหม่ต้องอยู่ในเขตของมัน`);
    houses += fresh.filter(b => b.kind === "house").length; farms += fresh.filter(b => b.kind === "farm").length;
  }
  // ไร่ถูกสร้างครบตั้งแต่วันแรก (ก่อนจุดเทียบ) และอาหารเหลือเฟือ จึงไม่บังคับว่าต้องมีไร่ใหม่ใน 20 วัน · ไร่ใหม่ที่มีถูกตรวจแล้วว่าอยู่ในเขต
  ok(houses >= ai.length && ai.filter(q => PATHS[q.id].eat > 0).every(q => s.buildings.some(b => b.nation === q.id && b.type === "farm")), `เมืองต้องโตในเขต (บ้านใหม่ ${houses} ไร่ใหม่ ${farms})`);
  const owner = {}; for (const nat of ai) for (const i in nat.zone) { ok(owner[i] === undefined, `เขตของ${nat.name}ทับเขตประเทศอื่น`); owner[i] = nat.id; }
  ok(JSON.stringify(A.s.nations.map(q => q.zone || {})) === JSON.stringify(B.s.nations.map(q => q.zone || {})), "สองรอบจากเมล็ดเดียวกันต้องได้เขตตรงกันทุกช่อง");
  ok(JSON.stringify(A.s.buildings) === JSON.stringify(B.s.buildings), "สองรอบจากเมล็ดเดียวกันต้องได้อาคารตรงกัน");
  console.log(`AI ทาเขตเอง: ${ai.length} ประเทศครบทุกชนิดเขต · ${DAYS} วันบ้านใหม่ ${houses} หลัง ไร่ใหม่ ${farms} แปลง อยู่ในเขตทั้งหมด · สองรอบได้เขตตรงกัน ✔`);
}
