// ความภักดีเมืองขึ้น/เมืองรอง และการทูตเชิงลึก (loyalty.js diplo.js)
import { createSim, step, command, serializeSim, restoreSim } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG } from "../src/config.js";
import { relOf } from "../src/society.js";
import { LOY, loyOf, townPays, loyWhy } from "../src/loyalty.js";
import { DIP, repOf, trading, whyOf, offersTo } from "../src/diplo.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const world = generateWorld(), orig = world.tile.slice(), s = createSim(world), R = s.realm, DAY = CFG.DAY;
const day = (k = 1) => { for (let i = 0; i < k * DAY; i++) step(s); };
const cmd = (c, nation) => command(s, { ...c, nation });
const setRel = (a, b, v) => { s.rel[a * 7 + b] = s.rel[b * 7 + a] = v; };
day(1);
const P = 5, V = 2, A = 4, B = 3;                       // P = ผู้เล่น (เจ้า), V = เมืองขึ้น, A B = ประเทศ AI
const lord = s.nations[P], vas = s.nations[V];
Object.assign(lord, { player: "tester", online: true, ai: 0 });

// 1) สภาพแย่: ส่วยหนัก ทัพเจ้าเล็ก ราษฎรไม่สุข → เตือนแล้วแข็งเมือง
R.lord[V] = P; R.lordUntil[V] = s.t + 30 * DAY;
ok(cmd({ type: "vTribute", target: V, rate: 2 }, P).ok, "ตั้งส่วยหนักได้");
ok(!cmd({ type: "vTribute", target: V, rate: 7 }, P).ok, "อัตราส่วยผิดถูกปฏิเสธ");
ok(!cmd({ type: "vTribute", target: V, rate: 0 }, A).ok, "ประเทศอื่นตั้งส่วยเมืองขึ้นของเราไม่ได้");
lord.troops = 0; vas.troops = 6; lord.glory = 1; vas.glory = 500;
const loy0 = loyOf(s, V);
let warned = false, freed = false, d = 0, lows = [];
for (d = 0; d < 12 && !freed; d++) {
  vas.happy = 20; lord.troops = 0; vas.troops = Math.max(vas.troops, 6);
  day(1); lows.push(R.lord[V] === -1 ? "อิสระ" : Math.round(loyOf(s, V)));
  warned = warned || s.news.some(n => n.nation === P && n.title === "เมืองขึ้นคิดแข็งเมือง");
  freed = R.lord[V] === -1;
}
ok(lows[0] < loy0, `ความภักดีลดลงในสภาพแย่ (${loy0} → ${lows.join(",")})`);
ok(warned, "มีข่าวเตือนก่อนแข็งเมือง");
ok(freed, `เมืองขึ้นแข็งเมืองหลุดเป็นอิสระ ภายใน ${d} วัน`); console.log(`ความภักดีรายวัน: ${loy0} → ${lows.join(" → ")}`);
ok(s.news.some(n => n.nation === P && n.title === "เมืองขึ้นแข็งเมือง"), "เจ้าได้ข่าวแข็งเมือง");
ok(whyOf(s, V, P).some(e => e[0] === "แข็งเมือง"), "ที่มาความสัมพันธ์บอกว่าแข็งเมือง");

// 2) ของขวัญ ทหารประจำการ เพิ่มความภักดี · ตรวจคำสั่ง
R.lord[V] = P; R.lordUntil[V] = s.t + 30 * DAY;
lord.gold = 500; lord.troops = 4;
ok(!cmd({ type: "vGift", target: A }, P).ok, "ส่งของขวัญให้ประเทศที่ไม่ใช่เมืองขึ้นไม่ได้");
const l1 = loyOf(s, V), g1 = vas.gold;
const rg = cmd({ type: "vGift", target: V }, P);
ok(rg.ok && loyOf(s, V) === l1 + LOY.giftLoy && lord.gold === 400 && vas.gold === g1 + LOY.gift, `ของขวัญเพิ่มความภักดี ${l1} → ${loyOf(s, V)}`);
lord.gold = 50; ok(!cmd({ type: "vGift", target: V }, P).ok, "ทองไม่พอส่งของขวัญไม่ได้");
ok(cmd({ type: "vGarrison", target: V, n: 1 }, P).ok && lord.troops === 3 && R.garr[V] === 1, "ส่งทหารไปประจำการ");
ok(cmd({ type: "vGarrison", target: V, n: -1 }, P).ok && lord.troops === 4 && R.garr[V] === 0, "เรียกทหารกลับ");
ok(!cmd({ type: "vGarrison", target: V, n: -1 }, P).ok, "ไม่มีทหารให้เรียกกลับ");
cmd({ type: "vGarrison", target: V, n: 1 }, P); cmd({ type: "vTribute", target: V, rate: 0 }, P);
lord.troops = 12; lord.glory = 2000; vas.happy = 75; vas.troops = 1;
const l2 = loyOf(s, V); day(1);
ok(loyOf(s, V) > l2 && loyWhy(s, V).some(f => f[1] === "กองทหารประจำการ" && f[0] > 0), `สภาพดีความภักดีเพิ่ม ${l2} → ${loyOf(s, V)}`);
// ภักดีมากตอนครบกำหนด: อยู่ต่อ
R.loy[V] = 95; R.lordUntil[V] = s.t + 1; day(1);
ok(R.lord[V] === P && R.lordUntil[V] > s.t, "ภักดีมาก ครบกำหนดแล้วสมัครใจอยู่ต่อ");
// ครบกำหนดแบบภักดีน้อย: เป็นอิสระ ทหารประจำการกลับบ้าน
lord.gold = Math.max(lord.gold, 5000); lord.food = Math.max(lord.food, 5000); lord.happy = 90;      // ตัดเหตุหนีทัพเพราะคลังหมด อาหารขาด หรือขวัญตกออก ให้ดูแค่ทหารประจำการกลับบ้าน
const tr = lord.troops, gr = R.garr[V]; R.loy[V] = 50; R.lordUntil[V] = s.t + 1; day(1);
ok(R.lord[V] === -1 && lord.troops >= tr + gr - 1, `ครบกำหนด เป็นอิสระ ทหารประจำการกลับ lord=${R.lord[V]} troops=${lord.troops} tr=${tr} gr=${gr} garr=${R.garr[V]} away=${s.beasts.filter(q => q.from === P).length}`);

// 3) เมืองรอง: ภักดีต่ำไม่ส่งภาษี ถึง 0 แยกตัว · ส่งทองปลอบใจได้
const tb = s.buildings.find(b => b.nation === P && b.type !== "capital" && b.type !== "gone" && !b.town) || s.buildings.find(b => b.nation === P && b.type !== "gone");
tb.town = true; tb.loy = 30;
ok(!townPays(tb), "เมืองรองภักดีต่ำไม่ส่งภาษี");
lord.gold = 100;
ok(cmd({ type: "vGift", building: tb.id }, P).ok && tb.loy === 30 + LOY.town.giftLoy && lord.gold === 100 - LOY.town.gift, "ส่งทองปลอบใจเมืองรอง");
ok(!cmd({ type: "vGift", building: tb.id }, A).ok, "ปลอบเมืองรองของคนอื่นไม่ได้");
tb.loy = 1; tb.broken = 1; day(1);
ok(tb.type === "gone" && !tb.town, "เมืองรองภักดีหมดแยกตัวไป");
ok(s.news.some(n => n.nation === P && n.title === "เสียเมืองรอง"), "มีข่าวเสียเมืองรอง");

// 4) การทูต: ข้อตกลงการค้า
setRel(P, A, 0);
ok(!cmd({ type: "tradePact", target: A }, P).ok, "AI ปฏิเสธการค้าเมื่อความสัมพันธ์ไม่ถึง");
ok(!cmd({ type: "tradePact", target: P }, P).ok, "ทำข้อตกลงกับตัวเองไม่ได้");
setRel(P, A, 20);
ok(cmd({ type: "tradePact", target: A }, P).ok && trading(s, P, A), "ทำข้อตกลงการค้ากับ AI ได้");
ok(!cmd({ type: "tradePact", target: A }, P).ok, "ทำซ้ำไม่ได้");
const gA = s.nations[A].gold, rA = relOf(s, P, A);
lord.gold = 1000; day(1);
ok(relOf(s, P, A) > rA - 1, `ข้อตกลงการค้ารักษาความสัมพันธ์ ${rA} → ${relOf(s, P, A)}`);
ok(whyOf(s, P, A).some(e => e[0] === "ข้อตกลงการค้า"), "ที่มาความสัมพันธ์มีข้อตกลงการค้า");
ok(cmd({ type: "tradeEnd", target: A }, P).ok && !trading(s, P, A) && repOf(s, P) < 61, "ยกเลิกข้อตกลงการค้าได้ เสียชื่อเสียงนิดหน่อย");
// ผู้เล่นกับผู้เล่น: เป็นข้อเสนอ อีกฝ่ายตอบ
const Q = 6; Object.assign(s.nations[Q], { player: "other", online: true, ai: 0 }); setRel(P, Q, 10);
ok(cmd({ type: "tradePact", target: Q }, P).ok && !trading(s, P, Q) && offersTo(s, Q).length === 1, "เสนอการค้าให้ผู้เล่นเป็นข้อเสนอค้าง");
ok(!cmd({ type: "dipAnswer", target: A, kind: "trade", yes: true }, Q).ok, "ตอบข้อเสนอที่ไม่มีไม่ได้");
ok(cmd({ type: "dipAnswer", target: P, kind: "trade", yes: true }, Q).ok && trading(s, P, Q), "ผู้เล่นตอบรับการค้า");

// 5) เรียกร้องส่วย: แข็งกว่ามาก AI ยอมจ่าย · อ่อนกว่า AI ปฏิเสธ ความสัมพันธ์แย่ลง
const tgt = s.nations[B]; tgt.gold = 400; tgt.troops = 0; tgt.glory = 10; lord.troops = 20; lord.glory = 500; setRel(P, B, 0);
const lg = lord.gold, r1 = cmd({ type: "demand", target: B }, P);
ok(r1.ok && r1.paid && lord.gold === lg + r1.gold && r1.gold === 60, `AI ยอมส่งส่วย ${r1.gold}`);
ok(!cmd({ type: "demand", target: B }, P).ok, "เรียกส่วยถี่เกินไปไม่ได้");
day(1); tgt.troops = 40; tgt.glory = 3000; const rb = relOf(s, P, B);
const r2 = cmd({ type: "demand", target: B }, P);
ok(r2.ok && !r2.paid && relOf(s, P, B) < rb, "AI ที่แข็งกว่าปฏิเสธ ความสัมพันธ์แย่ลง");
// เรียกส่วยจากผู้เล่น: ค้างไว้ ไม่ตอบใน 1 วัน = ปฏิเสธ
s.realm.dip.dcool[A] = 0; s.nations[A].troops = 50; s.nations[A].glory = 5000; setRel(A, Q, 0);
const rq = cmd({ type: "demand", target: Q }, A);
ok(rq.ok && rq.pending && offersTo(s, Q).some(o => o[2] === "demand"), "เรียกส่วยจากผู้เล่นเป็นข้อเสนอค้าง");
day(2);
ok(!offersTo(s, Q).some(o => o[2] === "demand") && whyOf(s, A, Q).some(e => e[0] === "เพิกเฉยคำเรียกร้อง"), "ไม่ตอบคำเรียกร้อง = ปฏิเสธ");

// 6) ประณาม และฉีกสัญญาเสียชื่อเสียง
setRel(P, A, 0); setRel(B, A, -50); setRel(P, B, 0);
const rpb = relOf(s, P, B);
ok(cmd({ type: "denounce", target: A }, P).ok && relOf(s, P, A) <= -20, "ประณามแล้วความสัมพันธ์ตก");
ok(relOf(s, P, B) > rpb, "ศัตรูของผู้ถูกประณามชอบเรามากขึ้น");
ok(!cmd({ type: "denounce", target: A }, P).ok, "ประณามถี่เกินไม่ได้");
s.pacts.push([P, B, 1]); s.realm.dip.cool[P] = 0;
ok(!cmd({ type: "denounce", target: B }, P).ok, "ประณามคู่สัญญาไม่ได้");
const rep0 = repOf(s, P), rq0 = relOf(s, P, Q);
ok(cmd({ type: "pactBreak", target: B }, P).ok, "ฉีกสัญญาได้");
ok(repOf(s, P) === rep0 - DIP.breakRep && relOf(s, P, Q) === rq0 - 5, `ฉีกสัญญาเสียชื่อเสียง ${rep0} → ${repOf(s, P)} และประเทศอื่นไม่ไว้ใจ`);
ok(whyOf(s, P, B).some(e => e[0] === "ฉีกสนธิสัญญา") && whyOf(s, P, Q).some(e => e[0] === "ผิดสัญญากับประเทศอื่น"), "ที่มาความสัมพันธ์บันทึกการฉีกสัญญา");

// 7) บันทึกแล้วโหลด: สถานะใหม่อยู่ครบ · เซฟเก่าไม่มีสถานะใหม่ก็เดินต่อได้
R.lord[V] = P; R.lordUntil[V] = s.t + 5 * DAY; cmd({ type: "vGift", target: V }, P);
const data = JSON.parse(JSON.stringify(serializeSim(s, orig)));
const s2 = restoreSim(generateWorld(), data);
ok(JSON.stringify(s2.realm.loy) === JSON.stringify(R.loy) && JSON.stringify(s2.realm.dip) === JSON.stringify(R.dip), "บันทึก/โหลดความภักดีและการทูตครบ");
for (const k of ["loy", "loyLord", "trib", "garr", "loyWarn", "loyWhy", "dip"]) delete data.realm[k];
const s3 = restoreSim(generateWorld(), data);
for (let i = 0; i < DAY; i++) step(s3);
ok(Array.isArray(s3.realm.loy) && s3.realm.dip && s3.realm.dip.rep.length === 7, "เซฟเก่าได้ค่าเริ่มต้น");

// 8) AI ล้วนเดินหลายวันได้ ไม่พัง
for (const n of s.nations) { n.player = false; }
day(3);
ok(s.t > 10 * DAY, "โลกเดินต่อได้");
console.log(fails ? `realm2: ${fails} FAIL` : "realm2: ความภักดีเมืองขึ้น/เมืองรอง และการทูตเชิงลึก ✔");
process.exit(fails ? 1 : 0);
