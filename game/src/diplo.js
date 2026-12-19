// การทูตเชิงลึก (แนวคิดจาก gonna5 kingdom.js): ความสัมพันธ์มีที่มาให้เห็น (s.realm.dip.why) ขยับตามเหตุการณ์ทุกวัน
// ข้อตกลงการค้า เรียกร้องส่วย ประณาม ชื่อเสียงในการรักษาสัญญา และ AI ที่ตอบโต้ตามความสัมพันธ์และกำลัง
// ไม่แตะหน้าจอ ใช้แค่ + − × ÷ และ Math.floor ผลซ้ำได้เสมอ
import { CFG } from "./config.js";
import { relOf, relate, allied, leagued } from "./society.js";
import { terr } from "./terr.js";
import { steward } from "./brain.js";

const DAY = CFG.DAY, hyp = (x, y) => Math.sqrt(x * x + y * y), N = 7;
export const DIP = {
  rep: 60, repMax: 100, breakRep: 25, allyBreakRep: 35, denounceRep: 5, demandRep: 3, tradeEndRep: 3,
  trade: { gold: 10, rel: 2, cap: 60, need: 0, accept: 10, seal: 5 },
  demand: { share: 0.15, min: 30, ratio: 1.5, cool: DAY, rel: -10, refuse: -8, paid: -5, ignore: -10 },
  denounce: { rel: -20, foe: 5, friend: -5, cool: DAY, days: 3 },
  offerDays: 1, keepWhy: 6, whyDays: 6,
};
export function dipState(s) {
  const R = s.realm;
  if (!R.dip) R.dip = {};
  const D = R.dip;
  if (!D.why) D.why = {};
  if (!D.trade) D.trade = [];
  if (!D.offers) D.offers = [];
  if (!D.den) D.den = [];
  if (!D.rep) D.rep = new Array(N).fill(DIP.rep);
  if (!D.cool) D.cool = new Array(N).fill(0);
  if (!D.dcool) D.dcool = new Array(N).fill(0);
  return D;
}
const pairKey = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`);
const day = s => Math.floor(s.t / DAY);
// อ่านอย่างเดียว (หน้าจอเรียกได้)
export const repOf = (s, id) => (s.realm.dip && s.realm.dip.rep ? s.realm.dip.rep[id] : DIP.rep);
export const repMod = (s, id) => Math.floor((repOf(s, id) - DIP.rep) / 2);         // ชื่อเสียงดี/เสีย: ผลต่อการตอบรับข้อเสนอ −30 ถึง +20
export const repName = v => (v >= 80 ? "น่าเชื่อถือยิ่ง" : v >= 55 ? "รักษาคำพูด" : v >= 35 ? "ไม่ค่อยน่าไว้ใจ" : "ผิดสัญญาเป็นนิจ");
export const trading = (s, a, b) => !!(s.realm.dip && s.realm.dip.trade.some(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a)));
export const whyOf = (s, a, b) => (s.realm.dip && s.realm.dip.why[pairKey(a, b)]) || [];
export const offersTo = (s, id) => (s.realm.dip ? s.realm.dip.offers.filter(o => o[1] === id) : []);
export const offerFrom = (s, a, b, kind) => (s.realm.dip ? s.realm.dip.offers.find(o => o[0] === a && o[1] === b && o[2] === kind) : undefined);
export const denounced = (s, a, b) => !!(s.realm.dip && s.realm.dip.den.some(d => d[0] === a && d[1] === b && d[2] > s.t));
export const atWar = (s, a, b) => s.beasts.some(q => !q.gone && !q.world && ((q.from === a && q.target === b) || (q.from === b && q.target === a)));
export const strength = n => (n.glory || 0) + n.troops * 10 + (n.sol || 0) * 4;      // ทหารเกณฑ์ (army.js) นับด้วย

// จดที่มาของความสัมพันธ์ (society.js relate เรียกเมื่อมีเหตุผลแนบมา) รวมเหตุเดียวกันเข้าด้วยกัน เก็บไว้ 6 วันล่าสุด
export function noteWhy(s, a, b, d, why) {
  if (!s.realm || a === b) return;
  const D = dipState(s), k = pairKey(a, b), today = day(s), L = (D.why[k] = (D.why[k] || []).filter(e => e[2] >= today - DIP.whyDays));
  const e = L.find(x => x[0] === why);
  if (e) { e[1] = Math.round((e[1] + d) * 10) / 10; e[2] = today; } else L.push([why, Math.round(d * 10) / 10, today]);
  L.sort((x, y) => y[2] - x[2]); if (L.length > DIP.keepWhy) L.length = DIP.keepWhy;
}

// ฉีกสนธิสัญญา (society.js เรียก): เสียชื่อเสียง ทุกประเทศไม่ไว้ใจ พันธมิตรของผู้ถูกฉีกโกรธ
export function breakRep(s, api, nat, tid, level) {
  const D = dipState(s);
  D.rep[nat.id] = Math.max(0, D.rep[nat.id] - (level === 2 ? DIP.allyBreakRep : DIP.breakRep));
  for (const o of s.nations) {
    if (o.id === nat.id || o.id === tid || o.dormant) continue;
    relate(s, nat.id, o.id, leagued(s, o.id, tid) ? -10 : -5, "ผิดสัญญากับประเทศอื่น");
  }
}

function sealTrade(s, api, a, b) {
  const D = dipState(s), A = s.nations[a], B = s.nations[b];
  D.offers = D.offers.filter(o => !(o[2] === "trade" && ((o[0] === a && o[1] === b) || (o[0] === b && o[1] === a))));
  D.trade.push([a, b, s.t]); relate(s, a, b, DIP.trade.seal, "ทำข้อตกลงการค้า");
  api.news(s, A, "trade", `ทำข้อตกลงการค้ากับ${B.name}แล้ว ได้ทองวันละ ${DIP.trade.gold}`, B.cx, B.cy, "ข้อตกลงการค้า", "good");
  api.news(s, B, "trade", `ทำข้อตกลงการค้ากับ${A.name}แล้ว ได้ทองวันละ ${DIP.trade.gold}`, A.cx, A.cy, "ข้อตกลงการค้า", "good");
}
function endTrade(s, a, b) { const D = dipState(s); D.trade = D.trade.filter(p => !((p[0] === a && p[1] === b) || (p[0] === b && p[1] === a))); }
// ประเทศที่ AI ตัดสินใจ: ยอมรับข้อตกลงการค้าไหม
const acceptsTrade = (s, from, to) => !atWar(s, from, to) && relOf(s, from, to) + repMod(s, from) >= DIP.trade.accept;
// ยอมจ่ายส่วยเมื่อผู้เรียกแข็งกว่ามากและยังไม่เกลียดกันสุด ๆ
const yields = (s, from, to) => strength(s.nations[from]) >= DIP.demand.ratio * strength(s.nations[to]) && relOf(s, from, to) > -60;
const demandAmt = n => Math.min(Math.floor(n.gold), Math.max(DIP.demand.min, Math.floor(n.gold * DIP.demand.share)));
function payDemand(s, api, from, to) {
  const A = s.nations[from], B = s.nations[to], g = demandAmt(B);
  B.gold -= g; A.gold += g; relate(s, from, to, DIP.demand.paid, "ถูกบังคับส่งส่วย");
  api.news(s, A, "trade", `${B.name}ยอมส่งส่วย ทอง ${g}`, B.cx, B.cy, "ได้ส่วย", "good");
  api.news(s, B, "trade", `ส่งทอง ${g} ให้${A.name}ตามคำเรียกร้อง`, A.cx, A.cy, "ส่งส่วย", "bad");
  return g;
}
function refuseDemand(s, api, from, to, why = "ปฏิเสธคำเรียกร้อง") {
  const A = s.nations[from], B = s.nations[to];
  relate(s, from, to, DIP.demand.refuse, why);
  api.news(s, A, "war", `${B.name}ไม่ยอมส่งส่วยตามคำเรียกร้อง`, B.cx, B.cy, "ถูกปฏิเสธ", "bad");
}

// ทุกวัน (realm.js เรียกท้าย dailyRealm): ความสัมพันธ์ขยับตามเหตุการณ์ ข้อตกลงการค้าให้ทอง ข้อเสนอค้างหมดอายุ AI คิดการทูต
export function dailyDiplo(s, api) {
  const D = dipState(s), live = s.nations.filter(n => !n.dormant);
  // ชื่อเสียงค่อย ๆ กลับมา: เข้าหา 60 + 10 ต่อสัญญาที่ถือไว้ วันละ 1
  for (const n of live) { const goal = Math.min(DIP.repMax, DIP.rep + 10 * s.pacts.filter(p => p[0] === n.id || p[1] === n.id).length); if (D.rep[n.id] < goal) D.rep[n.id] += 1; else if (D.rep[n.id] > goal) D.rep[n.id] -= 1; }
  // ข้อตกลงการค้า: ทองทุกวันและสนิทขึ้น · สงครามระหว่างกันยกเลิกข้อตกลง
  for (const p of [...D.trade]) {
    const A = s.nations[p[0]], B = s.nations[p[1]];
    if (atWar(s, A.id, B.id)) { endTrade(s, A.id, B.id); relate(s, A.id, B.id, -5, "การค้าล่มเพราะสงคราม"); continue; }
    for (const n of [A, B]) { n.gold += DIP.trade.gold; if (n.today) n.today.trade += DIP.trade.gold; }
    if (relOf(s, A.id, B.id) < DIP.trade.cap) relate(s, A.id, B.id, DIP.trade.rel, "ข้อตกลงการค้า");
  }
  // เหตุการณ์ระหว่างคู่ประเทศ
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
    const A = live[i], B = live[j], a = A.id, b = B.id;
    if (atWar(s, a, b)) relate(s, a, b, -2, "กำลังรบกันอยู่");
    else if (!allied(s, a, b) && relOf(s, a, b) > -30 && hyp(A.cx - B.cx, A.cy - B.cy) < terr(A) + terr(B) + 12) relate(s, a, b, -1, "ชายแดนกระทบกระทั่ง");
    if (relOf(s, a, b) < 40 && live.some(c => c.id !== a && c.id !== b && relOf(s, a, c.id) <= -40 && relOf(s, b, c.id) <= -40)) relate(s, a, b, 2, "มีศัตรูร่วมกัน");
  }
  // รุกรานพันธมิตร: ทุกกองทัพที่กำลังตีใคร ประเทศที่มีสัญญากับผู้ถูกตีไม่พอใจผู้รุกราน
  for (const q of s.beasts) {
    if (q.gone || q.world || q.from === undefined || q.from < 0 || q.target === undefined || q.target < 0) continue;
    for (const o of live) if (o.id !== q.from && o.id !== q.target && allied(s, o.id, q.target)) relate(s, o.id, q.from, leagued(s, o.id, q.target) ? -3 : -1, "รุกรานพันธมิตรของเรา");
  }
  // ถูกประณาม: ผู้ถูกประณามขุ่นเคืองทุกวันจนหมดเวลา
  D.den = D.den.filter(d => d[2] > s.t);
  for (const d of D.den) relate(s, d[0], d[1], -1, "ถูกประณาม");
  // ข้อเสนอค้างเกินกำหนด: ข้อตกลงการค้าตกไปเงียบ ๆ · คำเรียกร้องส่วยที่ไม่ตอบ = ปฏิเสธ
  for (const o of [...D.offers]) if (s.t - o[3] >= DIP.offerDays * DAY) {
    D.offers.splice(D.offers.indexOf(o), 1);
    if (o[2] === "demand") refuseDemand(s, api, o[0], o[1], "เพิกเฉยคำเรียกร้อง");
  }
  for (const n of live) if (steward(n)) aiDiplo(s, api, n);
}

// AI การทูต: ตอบข้อเสนอที่ค้าง ชวนค้ากับเพื่อน เรียกส่วยจากผู้อ่อนแอที่ไม่ชอบ ประณามศัตรู ฉีกสัญญากับผู้ที่เกลียด
function aiDiplo(s, api, n) {
  const D = s.realm.dip, cmd = c => api.command(s, { nation: n.id, ...c });
  for (const o of offersTo(s, n.id)) cmd({ type: "dipAnswer", target: o[0], kind: o[2], yes: o[2] === "trade" ? acceptsTrade(s, n.id, o[0]) : yields(s, o[0], n.id) });
  const others = s.nations.filter(o => o.id !== n.id && !o.dormant).sort((x, y) => relOf(s, n.id, y.id) - relOf(s, n.id, x.id) || x.id - y.id);
  const friend = others.find(o => !trading(s, n.id, o.id) && relOf(s, n.id, o.id) >= 25 && !offerFrom(s, n.id, o.id, "trade") && !atWar(s, n.id, o.id) && !whyOf(s, n.id, o.id).some(e => e[0] === "ปฏิเสธข้อตกลงการค้า"));
  if (friend && (friend.player || acceptsTrade(s, friend.id, n.id))) cmd({ type: "tradePact", target: friend.id });
  const r = api.rand(s);
  const weak = others.filter(o => relOf(s, n.id, o.id) <= -10 && !allied(s, n.id, o.id) && s.realm.lord[o.id] !== n.id && s.realm.lord[n.id] !== o.id && strength(n) >= 2 * strength(o) && o.gold >= 60).pop();
  if (weak && n.troops >= 4 && r < 0.3 && s.t >= D.dcool[n.id]) cmd({ type: "demand", target: weak.id });
  const foe = others.filter(o => relOf(s, n.id, o.id) <= -60 && !allied(s, n.id, o.id)).pop();
  if (foe && s.t >= D.cool[n.id] && r >= 0.5) cmd({ type: "denounce", target: foe.id });
  const traitor = others.find(o => allied(s, n.id, o.id) && relOf(s, n.id, o.id) <= -40);
  if (traitor && D.rep[n.id] >= 50) cmd({ type: "pactBreak", target: traitor.id });
}

/* ---------- คำสั่ง ---------- */
const DIPLO_CMDS = new Set(["tradePact", "tradeEnd", "demand", "dipAnswer", "denounce"]);
export function diploCommand(s, nat, cmd, api) {
  if (!DIPLO_CMDS.has(cmd.type)) return null;
  const fail = error => ({ ok: false, error }), D = dipState(s);
  const to = Number.isInteger(cmd.target) ? s.nations[cmd.target] : null;
  if (!to || to.id === nat.id || to.dormant) return fail("เลือกประเทศไม่ถูกต้อง");
  const a = nat.id, b = to.id;
  switch (cmd.type) {
    case "tradePact": {                              // ข้อตกลงการค้า: ทั้งสองฝ่ายได้ทองวันละ 10 และสนิทขึ้นวันละ 1
      if (trading(s, a, b)) return fail("มีข้อตกลงการค้ากันอยู่แล้ว");
      if (atWar(s, a, b)) return fail("กำลังรบกันอยู่");
      if (relOf(s, a, b) < DIP.trade.need) return fail("ความสัมพันธ์ติดลบ เขาไม่ค้าด้วย");
      if (offerFrom(s, b, a, "trade")) { sealTrade(s, api, a, b); return { ok: true, made: true }; }   // อีกฝ่ายเสนอมาก่อน = ตกลง
      if (offerFrom(s, a, b, "trade")) return fail("เสนอไปแล้ว รอคำตอบ");
      if (to.player && !steward(to)) {
        D.offers.push([a, b, "trade", s.t, 0]);
        api.news(s, to, "trade", `${nat.name}เสนอข้อตกลงการค้า (ทองวันละ ${DIP.trade.gold} ทั้งสองฝ่าย) ตอบได้ที่แท็บการทูต`, nat.cx, nat.cy, "ข้อเสนอการค้า", "good");
        return { ok: true, made: false };
      }
      if (!acceptsTrade(s, b, a)) return fail(`${to.name}ปฏิเสธ ความสัมพันธ์หรือชื่อเสียงยังไม่ดีพอ`);
      sealTrade(s, api, a, b); return { ok: true, made: true };
    }
    case "tradeEnd": {
      if (!trading(s, a, b)) return fail("ไม่มีข้อตกลงการค้ากับประเทศนี้");
      endTrade(s, a, b); relate(s, a, b, -5, "ยกเลิกข้อตกลงการค้า"); D.rep[a] = Math.max(0, D.rep[a] - DIP.tradeEndRep);
      api.news(s, to, "trade", `${nat.name}ยกเลิกข้อตกลงการค้ากับเรา`, nat.cx, nat.cy, "การค้าสิ้นสุด", "bad");
      return { ok: true };
    }
    case "demand": {                                 // เรียกร้องส่วย 15% ของทองในคลัง (อย่างน้อย 30)
      if (leagued(s, a, b)) return fail("เป็นพันธมิตรกันอยู่ เรียกส่วยไม่ได้");
      if (s.realm.lord[b] === a) return fail("เมืองขึ้นส่งส่วยให้เราอยู่แล้ว");
      if (s.t < D.dcool[a]) return fail(`เพิ่งเรียกร้องไป รออีก ${Math.ceil((D.dcool[a] - s.t) / 60)} ชั่วโมงในเกม`);
      if (offerFrom(s, a, b, "demand")) return fail("เรียกร้องไปแล้ว รอคำตอบ");
      if (to.gold < 1) return fail(`${to.name}ไม่มีทองให้เรียก`);
      D.dcool[a] = s.t + DIP.demand.cool; D.rep[a] = Math.max(0, D.rep[a] - DIP.demandRep);
      if (to.player && !steward(to)) {
        D.offers.push([a, b, "demand", s.t, demandAmt(to)]);
        api.news(s, to, "war", `${nat.name}เรียกร้องทอง ${demandAmt(to)} ถ้าไม่จ่ายภายใน 1 วันความสัมพันธ์จะแย่ลง ตอบได้ที่แท็บการทูต`, nat.cx, nat.cy, "ถูกเรียกส่วย", "bad");
        return { ok: true, paid: false, pending: true };
      }
      if (yields(s, a, b)) return { ok: true, paid: true, gold: payDemand(s, api, a, b) };
      refuseDemand(s, api, a, b); return { ok: true, paid: false };
    }
    case "dipAnswer": {                              // ตอบข้อเสนอการค้าหรือคำเรียกร้องส่วยที่ค้างอยู่
      const o = offerFrom(s, b, a, cmd.kind);
      if (!o) return fail("ไม่มีข้อเสนอนี้ค้างอยู่");
      D.offers.splice(D.offers.indexOf(o), 1);
      if (o[2] === "trade") { if (cmd.yes) sealTrade(s, api, b, a); else relate(s, a, b, -2, "ปฏิเสธข้อตกลงการค้า"); return { ok: true }; }
      if (cmd.yes) { if (nat.gold < 1) { refuseDemand(s, api, b, a); return { ok: true, paid: 0 }; } return { ok: true, paid: payDemand(s, api, b, a) }; }
      refuseDemand(s, api, b, a); return { ok: true, paid: 0 };
    }
    case "denounce": {                               // ประณามต่อหน้าทุกประเทศ: ศัตรูของเขาชอบเรา พันธมิตรของเขาไม่พอใจ
      if (allied(s, a, b)) return fail("มีสนธิสัญญากันอยู่ ต้องฉีกก่อน");
      if (s.t < D.cool[a]) return fail(`เพิ่งประณามไป รออีก ${Math.ceil((D.cool[a] - s.t) / 60)} ชั่วโมงในเกม`);
      D.cool[a] = s.t + DIP.denounce.cool; D.rep[a] = Math.max(0, D.rep[a] - DIP.denounceRep);
      relate(s, a, b, DIP.denounce.rel, "ถูกประณาม");
      D.den = D.den.filter(d => !(d[0] === a && d[1] === b)); D.den.push([a, b, s.t + DIP.denounce.days * DAY]);
      for (const o of s.nations) {
        if (o.id === a || o.id === b || o.dormant) continue;
        if (leagued(s, o.id, b)) relate(s, a, o.id, DIP.denounce.friend, "ประณามพันธมิตรของเรา");
        else if (relOf(s, o.id, b) <= -30) relate(s, a, o.id, DIP.denounce.foe, "ประณามศัตรูร่วม");
        if (o.player) api.news(s, o, "pact", `${nat.name}ประณาม${to.name}ต่อหน้าทุกประเทศ`, nat.cx, nat.cy, "ข่าวการทูต", "");
      }
      api.news(s, to, "pact", `${nat.name}ประณามเราต่อหน้าทุกประเทศ`, nat.cx, nat.cy, "ถูกประณาม", "bad");
      return { ok: true };
    }
  }
  return null;
}
