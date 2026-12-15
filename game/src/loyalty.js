// ความภักดีของเมืองขึ้นและเมืองรอง (แนวคิดจาก gonna5 colony.js: ความภักดีขึ้นลงทุกวัน ต่ำนักก็ลุกฮือแยกตัว)
// เมืองขึ้น: s.realm.loy[id] 0–100 ลดเพราะส่วยหนัก เจ้าบารมีน้อย ทัพเจ้าเล็ก อยู่ไกล ราษฎรไม่สุข เจ้าถูกรุกราน
//   เพิ่มเพราะเวลา ของขวัญ กองทหารประจำการ และศัตรูร่วม · ต่ำกว่า 35 มีข่าวเตือน ต่ำกว่า 15 แข็งเมืองหลุดเป็นอิสระ
//   สูงตั้งแต่ 80 ตอนครบกำหนด: สมัครใจเป็นเมืองขึ้นต่ออีก 4 วัน
// เมืองรอง: b.loy ต่ำกว่า 40 ไม่ส่งภาษี ถึง 0 แยกตัวเป็นอิสระ (เมืองรองหายไป)
// ไม่แตะหน้าจอ ใช้แค่ + − × ÷ และ Math.floor ผลซ้ำได้เสมอ
import { CFG } from "./config.js";
import { relOf, relate, allied } from "./society.js";
import { raze } from "./realm.js";
import { steward } from "./brain.js";

const DAY = CFG.DAY, hyp = (x, y) => Math.sqrt(x * x + y * y);
export const LOY = {
  start: 50, warn: 35, revolt: 15, stay: 80, stayDays: 4, stayCost: 20,
  trib: [0.1, 0.25, 0.4], tribName: ["เบา", "ปกติ", "หนัก"], tribLoy: [1, -3, -8],
  gift: 100, giftLoy: 15, garrMax: 3, garrLoy: 2,
  town: { start: 70, noTax: 40, warn: 20, gift: 60, giftLoy: 20 },
};
const N = 7, fill = v => new Array(N).fill(v);

// สถานะใน s.realm (บันทึกพร้อม realm อยู่แล้ว) · เซฟเก่าที่ไม่มีก็สร้างค่าเริ่มต้นตอนใช้ครั้งแรกในตัวจำลอง
export function loyState(s) {
  const R = s.realm;
  if (!R.loy) R.loy = fill(LOY.start);
  if (!R.loyLord) R.loyLord = fill(-1);
  if (!R.trib) R.trib = fill(1);
  if (!R.garr) R.garr = fill(0);
  if (!R.loyWarn) R.loyWarn = fill(0);
  if (!R.loyWhy) R.loyWhy = fill(null).map(() => []);
  return R;
}
// อ่านอย่างเดียว (หน้าจอเรียกได้ ไม่แก้สถานะ)
export const loyOf = (s, id) => (s.realm.loy && s.realm.loyLord && s.realm.loyLord[id] === s.realm.lord[id] ? s.realm.loy[id] : LOY.start);
export const tribOf = (s, id) => (s.realm.trib && s.realm.loyLord && s.realm.loyLord[id] === s.realm.lord[id] ? s.realm.trib[id] : 1);
export const tribRate = (s, id) => LOY.trib[tribOf(s, id)];
export const garrOf = (s, id) => (s.realm.garr && s.realm.loyLord && s.realm.loyLord[id] === s.realm.lord[id] ? s.realm.garr[id] : 0);
export const loyWhy = (s, id) => (s.realm.loyWhy && s.realm.loyWhy[id]) || [];
export const townLoy = b => (b.loy === undefined ? LOY.town.start : b.loy);
export const townPays = b => townLoy(b) >= LOY.town.noTax;
export const loyName = v => (v >= 80 ? "จงรักภักดี" : v >= 50 ? "สงบ" : v >= LOY.warn ? "ไม่พอใจ" : "คิดแข็งเมือง");
const clamp = v => Math.max(0, Math.min(100, v));
const fighting = (s, id) => s.beasts.some(b => b.target === id && b.from !== undefined && b.from >= 0 && !b.gone && !b.world);

// เปลี่ยนเจ้า (ถูกยึดใหม่ หรือได้เอกราช): ตั้งค่าใหม่ กองทหารประจำการกลับบ้านเจ้าเดิม
function sync(s, id) {
  const R = s.realm, L = R.lord[id];
  if (R.loyLord[id] === L) return;
  const old = R.loyLord[id];
  if (old >= 0 && R.garr[id] > 0) s.nations[old].troops += R.garr[id];
  R.loyLord[id] = L; R.loy[id] = LOY.start; R.trib[id] = 1; R.garr[id] = 0; R.loyWarn[id] = 0; R.loyWhy[id] = [];
}

// องค์ประกอบความภักดีรายวัน [ค่า, เหตุผล]
export function loyFactors(s, v, L) {
  const R = s.realm, m = [], add = (d, why) => { if (d) m.push([d, why]); };
  add(3, "เวลาผ่านไป เริ่มยอมรับ");
  const t = tribOf(s, v.id); add(LOY.tribLoy[t], `ส่วย${LOY.tribName[t]}`);
  if ((L.glory || 0) < (v.glory || 0)) add(-4, "เจ้าบารมีน้อยกว่าเรา"); else if ((L.glory || 0) >= 2 * (v.glory || 0)) add(2, "เกรงบารมีเจ้า");
  if (L.troops < v.troops) add(-4, "ทัพเจ้าเล็กกว่าเรา"); else if (L.troops >= v.troops + 3) add(2, "ทัพเจ้าเข้มแข็ง");
  add(-Math.min(4, Math.floor(hyp(L.cx - v.cx, L.cy - v.cy) / 200)), "อยู่ห่างเจ้าไกล");
  if (v.happy < 45) add(-Math.floor((45 - v.happy) / 5), "ราษฎรไม่มีความสุข"); else if (v.happy >= 70) add(1, "ราษฎรอยู่ดีกินดี");
  if (fighting(s, L.id)) add(-3, "เจ้ากำลังถูกรุกราน");
  if (L.hold < 50) add(-4, "เมืองหลวงของเจ้าใกล้แตก");
  add(LOY.garrLoy * garrOf(s, v.id), "กองทหารประจำการ");
  if (s.nations.some(o => o.id !== v.id && o.id !== L.id && !o.dormant && relOf(s, v.id, o.id) <= -30 && relOf(s, L.id, o.id) <= -30)) add(2, "มีศัตรูร่วมกับเจ้า");
  const r = relOf(s, v.id, L.id); if (r >= 20) add(1, "สัมพันธ์ดีกับเจ้า"); else if (r <= -50) add(-2, "เกลียดชังเจ้า");
  return m;
}
export function townFactors(s, nat, b) {
  const m = [], add = (d, why) => { if (d) m.push([d, why]); };
  add(2, "อยู่ใต้การปกครองนานขึ้น");
  add(-Math.min(4, Math.floor(hyp(b.x - nat.cx, b.y - nat.cy) / 30)), "ห่างเมืองหลวง");
  if (nat.happy < 45) add(-Math.floor((45 - nat.happy) / 5), "ราษฎรไม่มีความสุข");
  if (s.buildings.some(q => q.nation === nat.id && q.type === "tower" && !q.broken && hyp(q.x - b.x, q.y - b.y) <= 18)) add(2, "มีหอคอยคุ้มกัน");
  if (s.beasts.some(q => !q.gone && q.target === nat.id && hyp(q.x - b.x, q.y - b.y) <= 25)) add(-5, "ศัตรูประชิดเมือง");
  if (s.realm.lord[nat.id] >= 0) add(-2, "ประเทศเป็นเมืองขึ้น");
  if (b.broken) add(-5, "เมืองรองเสียหาย");
  return m;
}

// เมืองขึ้นแข็งเมือง: หลุดเป็นอิสระทันที กองทหารประจำการถูกฆ่า ถ้ามีหน่วยพอ (และไม่ใช่ผู้เล่นคุมเอง) ยกทัพไปตีเจ้าเดิม
export function revolt(s, api, v, L) {
  const R = s.realm, g = R.garr[v.id];
  R.lord[v.id] = -1; R.garr[v.id] = 0; R.loyLord[v.id] = -1; R.loy[v.id] = LOY.start; R.loyWarn[v.id] = 0;
  relate(s, v.id, L.id, -25, "แข็งเมือง");
  v.hold = Math.max(v.hold, 60);
  api.news(s, v, "war", `ราษฎรลุกฮือขับไล่อำนาจของ${L.name} ประเทศเราเป็นอิสระแล้ว${g ? ` (กองทหารประจำการ ${g} หน่วยถูกกวาดล้าง)` : ""}`, v.cx, v.cy, "แข็งเมืองสำเร็จ", "good");
  api.news(s, L, "war", `${v.name}แข็งเมือง ไม่ยอมเป็นเมืองขึ้นอีก${g ? ` กองทหารประจำการ ${g} หน่วยของเราถูกกวาดล้าง` : ""}`, v.cx, v.cy, "เมืองขึ้นแข็งเมือง", "bad");
  for (const o of s.nations) if (o.player && o.id !== v.id && o.id !== L.id) api.news(s, o, "war", `${v.name}แข็งเมืองจาก${L.name}`, v.cx, v.cy, "ข่าวการเมือง", "");
  if (!v.player && v.troops >= 2 && !allied(s, v.id, L.id) && !s.beasts.some(b => b.from === v.id)) api.attack(s, v.id, L.id);
}

// ครบกำหนดเป็นเมืองขึ้น: ถ้าภักดีมาก สมัครใจอยู่ต่อ (realm.js เรียก) คืน true ถ้าอยู่ต่อ
export function stayLoyal(s, api, v) {
  const R = s.realm; if (!R.loy) return false;
  const L = R.lord[v.id]; if (L < 0 || R.loyLord[v.id] !== L || R.loy[v.id] < LOY.stay) return false;
  R.lordUntil[v.id] = s.t + LOY.stayDays * DAY; R.loy[v.id] -= LOY.stayCost;
  api.news(s, s.nations[L], "war", `${v.name}จงรักภักดี สมัครใจเป็นเมืองขึ้นต่ออีก ${LOY.stayDays} วัน`, v.cx, v.cy, "เมืองขึ้นภักดี", "good");
  api.news(s, v, "war", `ราษฎรพอใจในร่มเงาของ${s.nations[L].name} ขอเป็นเมืองขึ้นต่ออีก ${LOY.stayDays} วัน (กู้เอกราชเองได้ที่แท็บการทูต)`, v.cx, v.cy, "ยังเป็นเมืองขึ้น", "");
  return true;
}

// ทุกวัน (realm.js เรียกท้าย dailyRealm)
export function dailyLoyalty(s, api) {
  const R = loyState(s);
  for (const v of s.nations) {
    sync(s, v.id);
    const lid = R.lord[v.id]; if (lid < 0) continue;
    const L = s.nations[lid];
    if (steward(L) && !L.dormant) aiLord(s, L, v);
    const f = loyFactors(s, v, L); R.loyWhy[v.id] = f;
    R.loy[v.id] = clamp(R.loy[v.id] + f.reduce((a, x) => a + x[0], 0));
    if (R.loy[v.id] >= LOY.warn + 10) R.loyWarn[v.id] = 0;
    if (R.loy[v.id] < LOY.revolt) { revolt(s, api, v, L); continue; }
    if (R.loy[v.id] < LOY.warn && !R.loyWarn[v.id]) {
      R.loyWarn[v.id] = 1;
      api.news(s, L, "war", `${v.name}ไม่พอใจ ความภักดีเหลือ ${Math.round(R.loy[v.id])} ต่ำกว่า ${LOY.revolt} จะแข็งเมือง ลดส่วย ส่งของขวัญ หรือส่งทหารไปประจำการได้ที่แท็บการทูต`, v.cx, v.cy, "เมืองขึ้นคิดแข็งเมือง", "bad");
      api.news(s, v, "war", `ราษฎรเริ่มคิดแข็งเมืองจาก${L.name}`, v.cx, v.cy, "กระแสแข็งเมือง", "good");
    }
  }
  // เมืองรอง
  for (const b of s.buildings) {
    if (!b.town || b.type === "gone" || b.gone) continue;
    const nat = s.nations[b.nation];
    if (b.loy === undefined) b.loy = LOY.town.start;
    if (steward(nat) && b.loy < 35 && nat.gold >= 160) { nat.gold -= LOY.town.gift; b.loy += LOY.town.giftLoy; }
    const was = b.loy;
    b.loy = clamp(b.loy + townFactors(s, nat, b).reduce((a, x) => a + x[0], 0));
    if (b.loy <= 0) {
      raze(s, api, nat, b); delete b.town;
      api.news(s, nat, "war", "เมืองรองแข็งเมือง แยกตัวเป็นอิสระ เราเสียเมืองรองนี้ไป", b.x, b.y, "เสียเมืองรอง", "bad");
      continue;
    }
    if (was >= LOY.town.noTax && b.loy < LOY.town.noTax) api.news(s, nat, "war", `ราษฎรเมืองรองไม่พอใจ (ภักดี ${Math.round(b.loy)}) หยุดส่งภาษี ส่งทองปลอบใจหรือสร้างหอคอยใกล้ ๆ`, b.x, b.y, "เมืองรองไม่สงบ", "bad");
    if (was >= LOY.town.warn && b.loy < LOY.town.warn) api.news(s, nat, "war", `เมืองรองใกล้แยกตัว ภักดีเหลือ ${Math.round(b.loy)} ถึง 0 จะเสียเมืองไป`, b.x, b.y, "เมืองรองจะแข็งเมือง", "bad");
  }
}

// เจ้าประเทศที่ AI ดูแล: ส่วยตามความภักดี ของขวัญและทหารเมื่อเริ่มกระด้างกระเดื่อง
function aiLord(s, L, v) {
  const R = s.realm, l = R.loy[v.id];
  R.trib[v.id] = l < 40 ? 0 : l > 75 ? 2 : 1;
  if (l < 40 && L.gold >= 250) { L.gold -= LOY.gift; v.gold += LOY.gift; R.loy[v.id] = clamp(l + LOY.giftLoy); }
  if (l < 30 && L.troops >= 4 && R.garr[v.id] < LOY.garrMax) { L.troops--; R.garr[v.id]++; }
}

/* ---------- คำสั่งของผู้เล่น ---------- */
export function loyCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error });
  if (cmd.type !== "vGift" && cmd.type !== "vTribute" && cmd.type !== "vGarrison") return null;
  const R = loyState(s);
  if (cmd.type === "vGift" && cmd.building !== undefined) {   // ส่งทองปลอบใจเมืองรองของตัวเอง
    const b = Number.isInteger(cmd.building) ? s.buildings[cmd.building] : null;
    if (!b || b.nation !== nat.id || !b.town || b.type === "gone") return fail("ไม่ใช่เมืองรองของคุณ");
    if (townLoy(b) >= 100) return fail("เมืองรองภักดีเต็มที่แล้ว");
    if (nat.gold < LOY.town.gift) return fail(`ทองไม่พอ ต้องใช้ ${LOY.town.gift}`);
    nat.gold -= LOY.town.gift; b.loy = clamp(townLoy(b) + LOY.town.giftLoy);
    return { ok: true, loy: b.loy };
  }
  const v = Number.isInteger(cmd.target) ? s.nations[cmd.target] : null;
  if (!v || v.id === nat.id || R.lord[v.id] !== nat.id) return fail("ไม่ใช่เมืองขึ้นของเรา");
  sync(s, v.id);
  switch (cmd.type) {
    case "vGift": {
      if (R.loy[v.id] >= 100) return fail("ภักดีเต็มที่แล้ว");
      if (nat.gold < LOY.gift) return fail(`ทองไม่พอ ต้องใช้ ${LOY.gift}`);
      nat.gold -= LOY.gift; v.gold += LOY.gift; R.loy[v.id] = clamp(R.loy[v.id] + LOY.giftLoy);
      api.news(s, v, "trade", `${nat.name}ส่งทอง ${LOY.gift} มาบำรุงเมือง`, nat.cx, nat.cy, "ของขวัญจากเจ้า", "good");
      return { ok: true, loy: R.loy[v.id] };
    }
    case "vTribute": {
      const r = Math.floor(Number(cmd.rate));
      if (!(r >= 0 && r < LOY.trib.length)) return fail("อัตราส่วยไม่ถูกต้อง");
      R.trib[v.id] = r; return { ok: true };
    }
    case "vGarrison": {
      if (cmd.n === -1) {
        if (R.garr[v.id] < 1) return fail("ไม่มีทหารประจำการอยู่");
        R.garr[v.id]--; nat.troops++; return { ok: true, garr: R.garr[v.id] };
      }
      if (R.garr[v.id] >= LOY.garrMax) return fail(`ประจำการได้มากสุด ${LOY.garrMax} หน่วย`);
      if (nat.troops < 1) return fail("ไม่มีหน่วยพิเศษว่าง");
      if (s.beasts.some(b => b.from === nat.id)) return fail("กองทัพยังออกศึกอยู่");
      nat.troops--; R.garr[v.id]++; return { ok: true, garr: R.garr[v.id] };
    }
  }
  return null;
}
