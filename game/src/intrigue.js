// การเมืองลับและการเมืองโลก: สายลับและการต่อต้านสายลับ · สหพันธ์ · สภาโลก (คว่ำบาตร สงครามโลก)
import { CFG } from "./config.js";
import { relOf, relate, allied } from "./society.js";

const DAY = CFG.DAY;
export const MISSIONS = {
  intel:    { name: "สืบข่าว", gold: 30, base: 0.85, desc: "รู้คลัง กำลังทหาร เครื่องล้อมเมือง และขวัญของเป้าหมาย" },
  steal:    { name: "ขโมยคลัง", gold: 60, base: 0.6, desc: "ขโมยทอง 10% ของคลัง (สูงสุด 150)" },
  sabotage: { name: "ก่อวินาศกรรม", gold: 60, base: 0.6, desc: "อาคารสุ่ม 2 แห่งเสียหายหนัก" },
  poison:   { name: "วางยาคลังเสบียง", gold: 70, base: 0.55, desc: "อาหารของเป้าหมายเสียไป 30%" },
  incite:   { name: "ปลุกปั่น", gold: 50, base: 0.6, desc: "ความสุข −15 และขวัญทหาร −10" },
};
export const SPY_WAIT = 8 * 60, COUNTER_COST = 8, FED_COST = 100, PROP_COST = 50;
export const PROPS = { sanction: "คว่ำบาตร", war: "ประกาศสงครามโลกต่อ", lift: "ยกเลิกมาตรการต่อ" };
export function intrigue(s) { const R = s.realm; if (!R.intr) R.intr = { feds: [], nextFed: 1, props: [], nextProp: 1, sanc: {}, war: null }; return R.intr; }
const count = (s, nat, type) => s.buildings.reduce((a, b) => a + (b.nation === nat.id && b.type === type), 0);
const awake = s => s.nations.filter(q => !q.dormant && q.pop > 0);
export const spyChance = (s, nat, tgt, kind) => Math.max(0.1, Math.min(0.95, MISSIONS[kind].base - (tgt.counter ? 0.25 : 0) - (tgt.laws && tgt.laws.curfew ? 0.15 : 0) - 0.05 * Math.min(3, count(s, tgt, "watch")) + 0.05 * Math.min(2, count(s, nat, "tavern"))));
export const fedOf = (s, id) => intrigue(s).feds.find(f => f.members.includes(id)) || null;
export const sanctioned = (s, id) => (intrigue(s).sanc[id] || 0) > s.t;
export const worldWar = (s, a, b) => { const w = s.realm.intr && s.realm.intr.war; return !!(w && w.until > s.t && w.target === b && w.side.includes(a)); };
function bind(s, a, b) { if (a === b) return; const p = s.pacts.find(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a)); if (p) p[2] = 2; else s.pacts.push([a, b, 2]); }
function unbind(s, a, b) { const i = s.pacts.findIndex(p => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a)); if (i >= 0) s.pacts.splice(i, 1); }
function join(s, api, f, nat) { for (const m of f.members) bind(s, m, nat.id); f.members.push(nat.id); f.inv = (f.inv || []).filter(x => x !== nat.id); for (const m of f.members) if (s.nations[m].player) api.news(s, s.nations[m], "war", `${nat.name}เข้าร่วมสหพันธ์${f.name} สมาชิกทุกประเทศเป็นพันธมิตรกัน`, nat.cx, nat.cy, "สหพันธ์", "good"); }

// ทุกชั่วโมง: ปิดญัตติที่ครบเวลา
export function stepIntrigue(s, api) {
  const I = intrigue(s);
  for (let i = I.props.length - 1; i >= 0; i--) {
    const P = I.props[i], A = awake(s); if (s.t < P.end && !A.every(q => P.votes[q.id] !== undefined)) continue;
    let yes = 0, no = 0; for (const q of A) { const v = P.votes[q.id] || 0, w = fedOf(s, q.id) && fedOf(s, q.id).lead === q.id ? 2 : 1; if (v > 0) yes += w; else if (v < 0) no += w; }
    const pass = yes > no && yes >= 2, tgt = s.nations[P.target]; I.props.splice(i, 1);
    if (pass) {
      if (P.kind === "sanction") I.sanc[P.target] = s.t + 10 * DAY;
      else if (P.kind === "war") { const side = A.filter(q => P.votes[q.id] > 0).map(q => q.id); I.war = { target: P.target, until: s.t + 10 * DAY, side }; for (const m of side) { unbind(s, m, P.target); relate(s, m, P.target, -30); } }
      else { delete I.sanc[P.target]; if (I.war && I.war.target === P.target) I.war = null; }
    }
    for (const o of s.nations) if (o.player) api.news(s, o, "war", `สภาโลกลงมติ${pass ? "ผ่าน" : "ตก"}: ${PROPS[P.kind]}${tgt.name} (เห็นด้วย ${yes} ไม่เห็นด้วย ${no})${pass && P.kind !== "lift" ? " มีผล 10 วัน" : ""}`, tgt.cx, tgt.cy, "มติสภาโลก", pass === (o.id !== P.target) ? "good" : "bad");
  }
}
// ทุกวัน: ค่าต่อต้านสายลับ · ผลคว่ำบาตร · ผลประโยชน์สหพันธ์ · ประเทศที่ระบบคุมร่วมรบในสงครามโลก
export function dailyIntrigue(s, api) {
  const I = intrigue(s);
  for (const nat of awake(s)) {
    if (nat.counter) { if (nat.gold >= COUNTER_COST) nat.gold -= COUNTER_COST; else nat.counter = 0; }
    if (sanctioned(s, nat.id)) nat.gold = Math.max(0, nat.gold - (10 + Math.round(nat.pop * 0.4)));
    const f = fedOf(s, nat.id); if (f) { const g = Math.min(20, 5 * (f.members.length - 1)); nat.gold += g; if (nat.today) nat.today.tax += g; }
  }
  for (const f of I.feds) f.members = f.members.filter(m => !s.nations[m].dormant && s.nations[m].pop > 0);
  I.feds = I.feds.filter(f => f.members.length >= 1); for (const f of I.feds) if (!f.members.includes(f.lead)) f.lead = f.members[0];
  const w = I.war;
  if (w && w.until <= s.t) I.war = null;
  else if (w) for (const m of w.side) { const q = s.nations[m]; if (!q.player && !q.dormant && q.troops >= 3 && !allied(s, m, w.target) && api.rand(s) < 0.3) api.attack(s, m, w.target); }
}

export function intrigueCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error }), I = intrigue(s);
  switch (cmd.type) {
    case "spy": {
      const M = MISSIONS[cmd.mission], tgt = s.nations[cmd.target]; if (!M || !tgt || tgt === nat || tgt.dormant) return fail("เลือกภารกิจและเป้าหมายให้ถูกต้อง");
      if ((nat.spyAt || 0) > s.t) return fail(`สายลับยังไม่พร้อม รออีก ${Math.ceil((nat.spyAt - s.t) / 60)} ชั่วโมง`);
      if (nat.gold < M.gold) return fail(`ต้องใช้ทอง ${M.gold}`);
      nat.gold -= M.gold; nat.spyAt = s.t + SPY_WAIT;
      if (api.rand(s) >= spyChance(s, nat, tgt, cmd.mission)) {
        const caught = tgt.counter || api.rand(s) < 0.6;
        if (caught) { relate(s, nat.id, tgt.id, -15); api.news(s, tgt, "thieves", `จับสายลับของ${nat.name}ได้ขณะพยายาม${M.name}`, tgt.cx, tgt.cy, "จับสายลับได้", "good"); }
        return { ok: true, win: false, caught, text: caught ? `สายลับถูกจับได้ ${tgt.name}รู้ว่าเป็นฝีมือเรา ความสัมพันธ์ −15` : "ภารกิจล้มเหลว แต่สายลับหนีรอดมาได้" };
      }
      let text = "";
      if (cmd.mission === "intel") { const e = tgt.eng || {}; text = `${tgt.name}: ทอง ${Math.floor(tgt.gold)} อาหาร ${Math.round(tgt.food)} หน่วยพิเศษ ${tgt.troops} นักสู้ ${s.people.filter(p => p.alive && p.nation === tgt.id && p.cls).length} คน ขวัญ ${Math.round(tgt.morale === undefined ? 60 : tgt.morale)} · เครื่องกระทุ้ง ${e.ram || 0} หอรบ ${e.tower || 0} น้ำมันเดือด ${e.oil || 0}${tgt.counter ? " · มีหน่วยต่อต้านสายลับ" : ""}`; }
      else if (cmd.mission === "steal") { const g = Math.min(150, Math.floor(tgt.gold * 0.1)); tgt.gold -= g; nat.gold += g; text = `ขโมยทองมาได้ ${g}`; api.news(s, tgt, "thieves", `ทองในคลังหายไป ${g} ไม่รู้ฝีมือใคร`, tgt.cx, tgt.cy, "คลังถูกขโมย", "bad"); }
      else if (cmd.mission === "sabotage") { const mine = s.buildings.filter(b => b.nation === tgt.id && b.type !== "gone" && b.type !== "site" && b.type !== "capital" && b.hp === undefined); let k = 0; for (let i = 0; i < 2 && mine.length; i++) { const b = mine.splice(Math.floor(api.rand(s) * mine.length), 1)[0]; b.hp = Math.round(api.maxHp(tgt, b) * 0.3); k++; } text = `ทำลายอาคารได้ ${k} แห่ง`; api.news(s, tgt, "fire", `อาคาร ${k} แห่งถูกลอบทำลาย ไม่รู้ฝีมือใคร`, tgt.cx, tgt.cy, "ถูกก่อวินาศกรรม", "bad"); }
      else if (cmd.mission === "poison") { const f = Math.round(tgt.food * 0.3); tgt.food -= f; text = `อาหารของ${tgt.name}เสียไป ${f}`; api.news(s, tgt, "plague", `อาหารในคลัง ${f} ถูกวางยา ต้องทิ้งทั้งหมด`, tgt.cx, tgt.cy, "คลังเสบียงถูกวางยา", "bad"); }
      else { tgt.happy = Math.max(0, tgt.happy - 15); tgt.morale = Math.max(0, (tgt.morale === undefined ? 60 : tgt.morale) - 10); text = `ราษฎรและทหารของ${tgt.name}เริ่มกระด้างกระเดื่อง`; api.news(s, tgt, "revolt", "มีคนปล่อยข่าวลือปลุกปั่นราษฎรและทหาร", tgt.cx, tgt.cy, "ถูกปลุกปั่น", "bad"); }
      return { ok: true, win: true, text };
    }
    case "counterspy": { if (!nat.counter && nat.gold < COUNTER_COST) return fail(`ต้องมีทองวันละ ${COUNTER_COST}`); nat.counter = nat.counter ? 0 : 1; return { ok: true, on: !!nat.counter }; }
    case "fedCreate": {
      if (fedOf(s, nat.id)) return fail("อยู่ในสหพันธ์อยู่แล้ว"); if (nat.gold < FED_COST) return fail(`ต้องใช้ทอง ${FED_COST}`);
      const name = String(cmd.name || "").replace(/[<>&]/g, "").trim().slice(0, 16) || `ของ${nat.name}`;
      nat.gold -= FED_COST; const f = { id: I.nextFed++, name, lead: nat.id, members: [nat.id], inv: [] }; I.feds.push(f); return { ok: true, name };
    }
    case "fedInvite": {
      const f = fedOf(s, nat.id), tgt = s.nations[cmd.target]; if (!f || f.lead !== nat.id) return fail("ต้องเป็นผู้นำสหพันธ์"); if (!tgt || tgt.dormant || fedOf(s, tgt.id)) return fail("ประเทศนั้นเชิญไม่ได้");
      if (f.members.length >= 4) return fail("สหพันธ์มีสมาชิกได้ 4 ประเทศ");
      if (!tgt.player) { if (relOf(s, nat.id, tgt.id) < 20) return fail("ความสัมพันธ์ต้องถึงระดับเป็นมิตร (20) ก่อน"); join(s, api, f, tgt); return { ok: true, joined: true }; }
      if (!f.inv.includes(tgt.id)) f.inv.push(tgt.id); api.news(s, tgt, "war", `${nat.name}เชิญเข้าร่วมสหพันธ์${f.name} ตอบรับได้ที่แท็บการทูต`, nat.cx, nat.cy, "คำเชิญเข้าสหพันธ์", "good"); return { ok: true, joined: false };
    }
    case "fedJoin": { const f = I.feds.find(f => f.id === cmd.id); if (!f || !(f.inv || []).includes(nat.id) || fedOf(s, nat.id)) return fail("ไม่มีคำเชิญจากสหพันธ์นี้"); join(s, api, f, nat); return { ok: true, name: f.name }; }
    case "fedLeave": { const f = fedOf(s, nat.id); if (!f) return fail("ไม่ได้อยู่ในสหพันธ์"); f.members = f.members.filter(m => m !== nat.id); for (const m of f.members) { unbind(s, m, nat.id); relate(s, m, nat.id, -10); } if (!f.members.length) I.feds.splice(I.feds.indexOf(f), 1); else if (f.lead === nat.id) f.lead = f.members[0]; return { ok: true }; }
    case "propose": {
      const tgt = s.nations[cmd.target]; if (!PROPS[cmd.kind] || !tgt || tgt.dormant || (tgt === nat && cmd.kind !== "lift")) return fail("ญัตติไม่ถูกต้อง");
      if (I.props.length) return fail("สภากำลังพิจารณาญัตติอื่นอยู่"); if (nat.gold < PROP_COST) return fail(`ต้องใช้ทอง ${PROP_COST}`);
      if (cmd.kind === "war" && allied(s, nat.id, tgt.id)) return fail("ยังมีสนธิสัญญากับประเทศนั้นอยู่");
      nat.gold -= PROP_COST; const P = { id: I.nextProp++, kind: cmd.kind, target: tgt.id, by: nat.id, end: s.t + 12 * 60, votes: { [nat.id]: 1 } };
      if (tgt !== nat) P.votes[tgt.id] = cmd.kind === "lift" ? 1 : -1;
      for (const q of awake(s)) if (!q.player && P.votes[q.id] === undefined) { const rt = relOf(s, q.id, tgt.id), rb = relOf(s, q.id, nat.id), hostile = cmd.kind !== "lift"; P.votes[q.id] = allied(s, q.id, tgt.id) ? (hostile ? -1 : 1) : allied(s, q.id, nat.id) || rb > 10 ? 1 : (hostile ? rt < -5 : rt > 5) ? 1 : -1; }
      I.props.push(P);
      for (const o of s.nations) if (o.player && o !== nat) api.news(s, o, "war", `${nat.name}เสนอญัตติต่อสภาโลก: ${PROPS[cmd.kind]}${tgt.name} ลงคะแนนได้ที่แท็บการทูตภายใน 12 ชั่วโมง`, tgt.cx, tgt.cy, "ญัตติสภาโลก", "");
      return { ok: true, id: P.id };
    }
    case "vote": { const P = I.props.find(P => P.id === cmd.id); if (!P) return fail("ญัตตินี้ปิดไปแล้ว"); if (P.target === nat.id && P.kind !== "lift") return fail("ประเทศที่ถูกเสนอลงคะแนนไม่ได้"); P.votes[nat.id] = cmd.yes ? 1 : -1; return { ok: true }; }
  }
  if (sanctioned(s, nat.id) && ["offer", "accept", "auction", "bid", "hire"].includes(cmd.type)) return fail("ประเทศของเราถูกสภาโลกคว่ำบาตร ค้าขายกับใครไม่ได้");
  return null;
}
