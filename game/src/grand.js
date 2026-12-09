// มหาสมบัติของโลก (สถานะอยู่ใน s.realm.grand ทุกเครื่องต้องเดินตรงกัน):
// สมบัติเอก 3 ชิ้น (มีชิ้นเดียวทั้งโลก) + โรงประมูล · สิ่งมหัศจรรย์ 3 แห่ง (ประเทศเดียวต่อแห่ง) · ทหารรับจ้างมีชื่อ
import { CFG } from "./config.js";
import { hash } from "./world.js";

const DAY = CFG.DAY;
export const RELICS = [
  { name: "มงกุฎรุ่งอรุณ", desc: "ผู้กล้าของประเทศโจมตีแรง +10%" },
  { name: "โล่บรรพกาล", desc: "ผู้กล้าของประเทศรับความเสียหาย −10%" },
  { name: "นาฬิกาทรายนิรันดร์", desc: "ผู้กล้าของประเทศพักสกิลสั้นลง 10%" },
];
export const WONDERS = {
  spire: { name: "หอคอยเสียดฟ้า", desc: "ทอง +80 ต่อวัน เกียรติ +2 ต่อวัน", wood: 1200, stone: 600, gold: 1500 },
  garden: { name: "อุทยานลอยฟ้า", desc: "อาหาร +120 ต่อวัน เกียรติ +2 ต่อวัน", wood: 1500, stone: 300, gold: 1000 },
  arena: { name: "มหาสังเวียน", desc: "หน่วยพิเศษ +1 ทุก 2 วัน เกียรติ +2 ต่อวัน", wood: 1000, stone: 800, gold: 1800 },
};
export const WONDER_PARTS = 10;                     // สร้างทีละ 1 ใน 10 ของราคา
const NA = ["คา", "โร", "เซ", "วิ", "ดรา", "ไอ", "มอร์", "เท", "ลู", "ซา"], NB = ["เรน", "กัน", "ลิส", "ดอร์", "นาร์", "เวล", "ทัส", "มีร์"];
const TRAITS = ["ผู้เจนศึก", "มือสังหาร", "จอมโล่", "นักล่าอสูร", "ทหารผ่านศึก"];

// สร้างสถานะเริ่มต้นแบบไม่ขึ้นกับเวลา (ทุกเครื่องสร้างเมื่อไรก็ได้ค่าเดียวกัน)
export function grand(s) {
  const R = s.realm; if (!R.grand) R.grand = { relics: RELICS.map((_, id) => ({ id, owner: -1 })), auc: null, wonders: {}, mercs: [], mday: -1, mid: 1 };
  return R.grand;
}
export const relicsOf = (s, id) => grand(s).relics.filter(r => r.owner === id);
export const wonderOf = (s, key) => grand(s).wonders[key] || null;

// บอสโลกถูกปราบ: ประเทศอันดับ 1 ได้สมบัติเอกชิ้นที่ยังไม่มีเจ้าของ
export function grandBoss(s, api, nat) {
  const G = grand(s), r = G.relics.find(q => q.owner < 0); if (!r) return;
  r.owner = nat.id; api.news(s, nat, "boss", `ได้สมบัติเอก "${RELICS[r.id].name}" (${RELICS[r.id].desc}) มีชิ้นเดียวทั้งโลก นำไปประมูลได้`, nat.cx, nat.cy, "ได้สมบัติเอก", "good");
  for (const o of s.nations) if (o.player && o.id !== nat.id) api.news(s, o, "boss", `${nat.name}ได้ครอบครองสมบัติเอก "${RELICS[r.id].name}"`, nat.cx, nat.cy, "สมบัติเอกมีเจ้าของ", "bad");
}

export function stepGrand(s, api) {                 // ทุกชั่วโมงเกม
  const G = grand(s), A = G.auc;
  if (A && s.t >= A.end) {
    const r = G.relics[A.rel], seller = s.nations[A.seller], win = A.by >= 0 ? s.nations[A.by] : null;
    if (win && win.gold >= A.bid && r.owner === A.seller) {
      win.gold -= A.bid; seller.gold += A.bid; r.owner = win.id;
      api.news(s, win, "trade", `ชนะประมูล "${RELICS[r.id].name}" ในราคา ${A.bid} ทอง`, win.cx, win.cy, "ชนะประมูล", "good");
      api.news(s, seller, "trade", `"${RELICS[r.id].name}" ถูกประมูลไปโดย${win.name} ได้ทอง ${A.bid}`, seller.cx, seller.cy, "ประมูลสำเร็จ", "good");
    } else api.news(s, seller, "trade", `การประมูล "${RELICS[r.id].name}" ไม่มีผู้ชนะ ของยังอยู่กับเรา`, seller.cx, seller.cy, "ประมูลล่ม", "bad");
    G.auc = null;
  }
}

export function dailyGrand(s, api) {
  const G = grand(s), day = Math.floor(s.t / DAY);
  for (const key in G.wonders) {                     // ผลของสิ่งมหัศจรรย์ที่สร้างเสร็จ
    const w = G.wonders[key]; if (!w.done) continue; const nat = s.nations[w.nat]; if (nat.dormant) continue;
    nat.glory = (nat.glory || 0) + 2;
    if (key === "spire") nat.gold += 80; else if (key === "garden") nat.food += 120; else if (key === "arena" && day % 2 === 0) { nat.troops++; if (nat.units) nat.units.push(0); }
  }
  if ((day % 3 === 0 || G.mday < 0) && G.mday !== day) {             // ทหารรับจ้างชุดใหม่ทุก 3 วัน
    G.mday = day; G.mercs = [];
    for (let i = 0; i < 3; i++) {
      const v = hash(day, 600 + i, s.world.seed), pow = 2 + Math.floor(hash(day, 610 + i, s.world.seed) * 5);
      G.mercs.push({ id: G.mid++, name: NA[Math.floor(v * NA.length) % NA.length] + NB[Math.floor(hash(day, 620 + i, s.world.seed) * NB.length) % NB.length], trait: TRAITS[Math.floor(hash(day, 630 + i, s.world.seed) * TRAITS.length) % TRAITS.length], pow, cost: 120 * pow, boss: -1 });
    }
  }
}

export function grandCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error }), G = grand(s);
  if (cmd.type === "relicSell") {
    const r = G.relics[cmd.rel | 0], min = Math.max(50, Math.floor(cmd.min || 0));
    if (!r || r.owner !== nat.id) return fail("ไม่ใช่สมบัติของคุณ");
    if (G.auc) return fail("มีการประมูลค้างอยู่ รอให้จบก่อน");
    G.auc = { rel: r.id, seller: nat.id, bid: min, by: -1, end: s.t + DAY };
    for (const o of s.nations) if (o.player && o.id !== nat.id) api.news(s, o, "trade", `${nat.name}เปิดประมูล "${RELICS[r.id].name}" เริ่มที่ ${min} ทอง ปิดใน 1 วัน`, nat.cx, nat.cy, "เปิดประมูลสมบัติเอก", "good");
    return { ok: true };
  }
  if (cmd.type === "relicBid") {
    const A = G.auc, amt = Math.floor(cmd.amt || 0);
    if (!A) return fail("ไม่มีการประมูล");
    if (A.seller === nat.id) return fail("ประมูลของตัวเองไม่ได้");
    if (amt < (A.by < 0 ? A.bid : A.bid + 10)) return fail(`ต้องเสนออย่างน้อย ${A.by < 0 ? A.bid : A.bid + 10} ทอง`);
    if (nat.gold < amt) return fail("ทองในคลังไม่พอ");
    A.bid = amt; A.by = nat.id; if (A.end - s.t < 60) A.end = s.t + 60;       // เสนอนาทีสุดท้ายยืดเวลา 1 ชั่วโมงเกม
    return { ok: true };
  }
  if (cmd.type === "wonder") {
    const W = WONDERS[cmd.key]; if (!W) return fail("ไม่มีสิ่งมหัศจรรย์นี้");
    let w = G.wonders[cmd.key];
    if (w && w.nat !== nat.id) return fail(`${s.nations[w.nat].name}${w.done ? "สร้างไปแล้ว" : "กำลังสร้างอยู่"}`);
    if (w && w.done) return fail("สร้างเสร็จแล้ว");
    const c = k => Math.ceil(W[k] / WONDER_PARTS);
    if (nat.wood < c("wood") || nat.stone < c("stone") || nat.gold < c("gold")) return fail(`ต้องใช้ไม้ ${c("wood")} หิน ${c("stone")} ทอง ${c("gold")} ต่อขั้น`);
    nat.wood -= c("wood"); nat.stone -= c("stone"); nat.gold -= c("gold");
    if (!w) w = G.wonders[cmd.key] = { nat: nat.id, prog: 0, done: false };
    if (++w.prog >= WONDER_PARTS) { w.done = true; nat.glory = (nat.glory || 0) + 20; for (const o of s.nations) if (o.player) api.news(s, o, "trade", `${nat.name}สร้าง${W.name}สำเร็จ สิ่งมหัศจรรย์ของโลกแห่งนี้เป็นของ${nat.name}แล้ว`, nat.cx, nat.cy, "สิ่งมหัศจรรย์สำเร็จ", o.id === nat.id ? "good" : "bad"); }
    return { ok: true, prog: w.prog, done: w.done };
  }
  if (cmd.type === "mercHire") {
    const i = G.mercs.findIndex(m => m.id === cmd.id), m = G.mercs[i]; if (!m) return fail("ทหารรับจ้างคนนี้ไปแล้ว");
    const price = m.boss >= 0 ? Math.round(m.cost * 1.5) : m.cost;       // แย่งตัวจากประเทศอื่นจ่ายแพงกว่า 50%
    if (m.boss === nat.id) return fail("เป็นคนของคุณอยู่แล้ว");
    if (nat.gold < price) return fail(`ต้องใช้ทอง ${price}`);
    nat.gold -= price;
    if (m.boss >= 0) { const old = s.nations[m.boss], k = Math.min(old.troops, m.pow); old.troops -= k; if (old.units) old.units.splice(0, k); api.news(s, old, "war", `${m.name} ${m.trait} ถูก${nat.name}ซื้อตัวไป เสียกำลัง ${k} หน่วย`, old.cx, old.cy, "ทหารรับจ้างย้ายค่าย", "bad"); }
    m.boss = nat.id; nat.troops += m.pow; if (nat.units) for (let k = 0; k < m.pow; k++) nat.units.push(150);
    api.news(s, nat, "war", `จ้าง ${m.name} ${m.trait} พร้อมกำลัง ${m.pow} หน่วยฝีมือดี`, nat.cx, nat.cy, "จ้างทหารรับจ้าง", "good");
    return { ok: true };
  }
  return null;
}
