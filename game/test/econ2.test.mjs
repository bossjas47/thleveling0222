// คลังเมือง (treasury.js): ซื้อของที่ขาดด้วยทอง · ไซต์ค้างคืนครึ่งและห้ามวางซ้ำ · ภาษี 5 ขั้น · ความสำคัญงาน "หยุด" · คูลดาวน์งานฉลอง · คลังถังแตก
import { createSim, step, command, prioOf, PRIO_STOP, serializeSim, restoreSim } from "../src/sim.js";
import { generateWorld } from "../src/world.js";
import { CFG, BUILD } from "../src/config.js";
import { upCost } from "../src/realm.js";
import { TAXES, TAX_IDS, BUY_PRICE, AI_BUY_RESERVE, aiCanBuy, shortfall, siteBlocked, BLOCK_DAYS, FEAST_CD, feastWait, BROKE_MOOD } from "../src/treasury.js";
import { econWork } from "../src/economy.js";
let fails = 0; const ok = (c, t) => { if (!c) { fails++; console.log("FAIL", t); } };
const DAY = CFG.DAY, run = (s, n) => { for (let i = 0; i < n; i++) step(s); };
const W = generateWorld(), orig = Uint8Array.from(W.tile);
const fresh = () => { W.tile.set(orig); const s = createSim(W); run(s, 2 * DAY); return s; };
const nid = 2;
const mine = s => { command(s, { type: "join", nation: nid, online: true }); command(s, { type: "policy", nation: nid, ai: 0 }); return s.nations[nid]; };
const toDay = s => { do step(s); while (s.t % DAY !== 0); };          // เดินถึงต้นวันถัดไป (ทำงานรายวันแล้ว)
const spots = nat => { const r = []; for (let d = 6; d < 25; d++) for (let a = 0; a < 24; a++) r.push([Math.round(nat.cx + Math.cos(a / 3.8) * d), Math.round(nat.cy + Math.sin(a / 3.8) * d)]); return r; };
const place = (s, nat, kind, extra = {}) => { for (const [x, y] of spots(nat)) { const r = command(s, { type: "build", nation: nid, kind, x, y, ...extra }); if (r.ok) return { x, y }; } return null; };
const lastNews = (s, title) => s.news.filter(q => q.nation === nid && q.title === title);

// 1) ซื้อของที่ขาดด้วยทอง
{ const s = fresh(), nat = mine(s), d = BUILD.temple, buy = d.wood * BUY_PRICE.wood + d.stone * BUY_PRICE.stone;
  Object.assign(nat, { wood: 0, stone: 0, gold: 10000 });
  const r0 = command(s, { type: "build", nation: nid, kind: "temple", x: spots(nat)[0][0], y: spots(nat)[0][1] });
  ok(!r0.ok && /ไม้ไม่พอ/.test(r0.error) && r0.error.includes(`ทอง ${buy}`), "ไม่ติ๊กซื้อ: ไม่พอ และบอกราคาทองที่ต้องซื้อ " + r0.error);
  ok(shortfall(nat, d).gold === buy, "ราคาซื้อ = ไม้×" + BUY_PRICE.wood + " + หิน×" + BUY_PRICE.stone);
  nat.gold = 100;
  const r1 = command(s, { type: "build", nation: nid, kind: "temple", x: spots(nat)[0][0], y: spots(nat)[0][1], buy: true });
  ok(!r1.ok && r1.error.includes(String(buy + d.gold)), "ติ๊กซื้อแต่ทองไม่พอ: บอกทองรวมที่ต้องใช้ " + r1.error);
  nat.gold = 10000;
  const at = place(s, nat, "temple", { buy: true });
  ok(at && nat.gold === 10000 - buy - d.gold && nat.wood === 0 && nat.stone === 0, `ติ๊กซื้อ: จ่ายทอง ${buy}+${d.gold} ได้ไซต์ (ทองเหลือ ${nat.gold})`);
  const h = s.buildings.find(b => b.nation === nid && b.type === "house" && (b.lv || 1) === 1), c = upCost(h);
  Object.assign(nat, { wood: 0, stone: 0, gold: 5000 });
  const u0 = command(s, { type: "upgrade", nation: nid, building: h.id });
  ok(!u0.ok && /ซื้อส่วนที่ขาด/.test(u0.error), "อัปเกรดไม่ติ๊กซื้อ: ไม่พอ " + u0.error);
  const u1 = command(s, { type: "upgrade", nation: nid, building: h.id, buy: true });
  ok(u1.ok && nat.gold === 5000 - c.gold - c.wood * BUY_PRICE.wood - c.stone * BUY_PRICE.stone, "อัปเกรดติ๊กซื้อ: จ่ายทองแทนไม้หิน " + JSON.stringify(u1));
  ok(aiCanBuy({ wood: 0, stone: 0, gold: AI_BUY_RESERVE + buy + d.gold }, d) && !aiCanBuy({ wood: 0, stone: 0, gold: AI_BUY_RESERVE + buy }, d) && !aiCanBuy({ wood: 0, stone: 0, gold: 99999, broke: 1 }, d), "AI ซื้อเฉพาะเมื่อเหลือทองสำรองและไม่ถังแตก"); }
// AI ใช้ทองซื้อไม้หินเมื่อทองเหลือเฟือ
{ const s = fresh(), ai = s.nations[3]; let bought = false;
  for (let h = 0; h < 48 && !bought; h++) { Object.assign(ai, { wood: 0, stone: 0, gold: 20000 }); ai.bjNo = 0; const before = s.buildings.length; run(s, 60);
    bought = s.buildings.slice(before).some(b => b.nation === 3 && b.type === "site" && BUILD[b.kind].wood > 0 && b.kind !== "house" && b.kind !== "palisade" && b.kind !== "gate"); }
  ok(bought, "ประเทศ AI ไม่มีไม้หินแต่ทองมาก ยังวางไซต์ได้โดยซื้อของ"); }

// 2) ไซต์ค้าง: คืนครึ่ง ห้ามวางช่องเดิม เซฟแล้วยังอยู่ · และ 4) ก่อสร้าง "หยุด" = ไม่มีใครไปสร้าง
{ const s = fresh(), nat = mine(s), d = BUILD.temple;
  ok(command(s, { type: "policy", nation: nid, pk: "build", pv: PRIO_STOP }).ok && prioOf(nat, "build") === PRIO_STOP, "ตั้งก่อสร้างเป็นหยุดได้");
  Object.assign(nat, { wood: 900, stone: 900, gold: 900 });
  const at = place(s, nat, "temple"), b = s.buildings.find(q => q.type === "site" && q.x === at.x && q.y === at.y);
  run(s, 600); ok(b.progress === 0 || !b.progress, "ก่อสร้างหยุด: ไซต์ไม่คืบ " + b.progress);
  b.pAt = s.t - 4 * DAY;
  while ((s.t + 1) % DAY !== 0) step(s);
  const w0 = nat.wood; step(s);
  const nw = lastNews(s, "ยกเลิกไซต์ค้าง");
  ok(b.gone && nw.length === 1 && nw[0].text.includes(`ไม้ ${Math.floor(d.wood / 2)}`) && nw[0].text.includes("ครึ่ง"), "ยกเลิกไซต์ค้างคืนครึ่ง " + (nw[0] || {}).text);
  ok(nat.wood - w0 <= d.wood / 2 + 1, `ไม้คืนไม่เกินครึ่ง (+${nat.wood - w0})`);
  const i = at.y * s.world.n + at.x;
  ok(siteBlocked(s, nat, i) && nat.siteBlock[i] - s.t > (BLOCK_DAYS - 1) * DAY, "ช่องถูกห้ามวาง " + BLOCK_DAYS + " วัน");
  const r = command(s, { type: "build", nation: nid, kind: "temple", x: at.x, y: at.y });
  ok(!r.ok && /ยกเลิกไซต์ค้าง/.test(r.error), "ผู้เล่นวางซ้ำช่องเดิมไม่ได้ " + r.error);
  const s2 = restoreSim(W, JSON.parse(JSON.stringify(serializeSim(s, orig))));
  ok(siteBlocked(s2, s2.nations[nid], i) && prioOf(s2.nations[nid], "build") === PRIO_STOP, "เซฟแล้วโหลด ยังห้ามวางและยังหยุดก่อสร้าง");
  nat.siteBlock[i] = s.t + 10; toDay(s);
  ok(!siteBlocked(s, nat, i) && !nat.siteBlock, "พ้นกำหนดแล้วลบออก"); }

// 3) ภาษี 5 ขั้น
{ ok(TAX_IDS.length === 5 && ["low", "normal", "high"].every(k => TAXES[k]), "ภาษี 5 ขั้น คีย์เดิมยังใช้ได้");
  const day = tax => { const s = fresh(), nat = mine(s); ok(command(s, { type: "tax", nation: nid, tax }).ok, "ตั้งภาษี " + tax); nat.gold = 5000; toDay(s); return { gold: nat.ledger.tax, mood: nat.mood.find(m => m[1] === "ภาษี" + TAXES[tax].name), work: econWork(nat) }; };
  const s = fresh(); ok(!command(s, { type: "tax", nation: nid, tax: "bogus" }).ok, "ภาษีที่ไม่มีตั้งไม่ได้");
  const no = day("none"), hi = day("harsh"), nm = day("normal");
  ok(no.gold === 0 && hi.gold > nm.gold * 2.5 && nm.gold > 0, `งดเก็บได้ 0 · ขูดรีดได้มากกว่าปกติ (${hi.gold.toFixed(1)} vs ${nm.gold.toFixed(1)})`);
  ok(no.mood && no.mood[0] === TAXES.none.mood && hi.mood && hi.mood[0] === TAXES.harsh.mood && !nm.mood, "ความสุขตามขั้นภาษี " + JSON.stringify([no.mood, hi.mood]));
  ok(no.work > nm.work && hi.work < nm.work, "งานเร็วช้าตามขั้นภาษี"); }

// 4) ความสำคัญ "หยุด"
{ const s = fresh();
  ok(command(s, { type: "policy", nation: nid, pk: "wood", pv: -1 }).ok, "ระดับหยุด (-1) ผ่านการตรวจคำสั่ง");
  ok(!command(s, { type: "policy", nation: nid, pk: "wood", pv: -2 }).ok, "ระดับ -2 ไม่ได้");
  const avg = (setup, key) => { const s = fresh(), nat = mine(s); setup(s, nat); run(s, 240); let k = 0;      // รอ 4 ชม. ให้คนที่ทำค้างอยู่เสร็จรอบก่อน
    for (let i = 0; i < DAY; i++) { step(s); k += key(nat); } return k / DAY; };
  const wood = v => avg((s, nat) => command(s, { type: "policy", nation: nid, pk: "wood", pv: v }), nat => nat.jc.wood);
  const w1 = wood(1), w0 = wood(-1);
  ok(w0 < 0.5 && w1 > 1, `ไม้หยุด: แทบไม่มีคนตัดไม้ (${w0.toFixed(2)} vs ปกติ ${w1.toFixed(2)})`);
  const food = (v, starve) => avg((s, nat) => { command(s, { type: "policy", nation: nid, pk: "food", pv: v }); if (!starve) nat.food = 3000; }, nat => { if (starve) nat.food = 0; return nat.jc.farm + nat.jc.forage; });
  const f1 = food(1), f0 = food(-1), fs = food(-1, true);
  ok(f0 < f1 * 0.3, `อาหารหยุด (อาหารพอ): คนหาอาหารน้อยมาก (${f0.toFixed(2)} vs ${f1.toFixed(2)})`);
  ok(fs > 2, `อาหารหยุดแต่อดอยาก: ยังหาอาหารฉุกเฉิน (${fs.toFixed(2)})`); }

// 5) คูลดาวน์งานฉลอง
{ const s = fresh(), nat = mine(s); nat.gold = 5000;
  ok(feastWait(s, nat) === 0 && command(s, { type: "feast", nation: nid }).ok, "ฉลองครั้งแรกได้");
  ok(feastWait(s, nat) === FEAST_CD * DAY, "รอ " + FEAST_CD + " วัน");
  const r = command(s, { type: "feast", nation: nid }); ok(!r.ok && r.error.includes(`${FEAST_CD} วัน`), "ฉลองซ้ำไม่ได้ บอกเวลาที่เหลือ " + r.error);
  run(s, 2 * DAY); const r2 = command(s, { type: "feast", nation: nid }); ok(!r2.ok && r2.error.includes(`${FEAST_CD - 2} วัน`), "เวลาที่เหลือลดลง " + r2.error);
  nat.feastAt = s.t; ok(command(s, { type: "feast", nation: nid }).ok, "พ้นคูลดาวน์ฉลองได้อีก"); }

// 6) คลังถังแตก
{ const s = fresh(), nat = mine(s); nat.troops = 2; nat.gold = 0; nat.tax = "none";
  const w = econWork(nat); toDay(s);
  ok(nat.broke === 1 && nat.mood.some(m => m[1].startsWith("คลังถังแตก") && m[0] === -BROKE_MOOD), "ทองหมดจ่ายค่าบำรุงไม่ครบ: ถังแตก ความสุขลด " + JSON.stringify(nat.mood));
  ok(econWork(nat) < w, "ถังแตก งานช้าลง");
  nat.gold = 0; toDay(s);
  ok(nat.broke === 2 && lastNews(s, "คลังถังแตก").length === 1, "ข่าวถังแตกครั้งเดียวตอนเข้า (วันที่ " + nat.broke + ")");
  ok(lastNews(s, "ทองไม่พอเลี้ยงกองทัพ").length >= 1, "หน่วยพิเศษหนีทัพเมื่อไม่ได้ค่าจ้าง");
  const s2 = restoreSim(W, JSON.parse(JSON.stringify(serializeSim(s, orig)))); ok(s2.nations[nid].broke === 2, "เซฟแล้วยังถังแตก");
  nat.gold = 5000; toDay(s);
  ok(!nat.broke && lastNews(s, "พ้นภาวะถังแตก").length === 1 && !nat.mood.some(m => m[1].startsWith("คลังถังแตก")), "จ่ายครบแล้วพ้นภาวะถังแตก มีข่าวตอนออก"); }

console.log(fails ? `econ2: ${fails} FAIL` : "econ2: คลังเมือง ภาษี ความสำคัญงาน งานฉลอง ✔");
process.exit(fails ? 1 : 0);
