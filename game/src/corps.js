// กองทัพขั้นสูง: ท่าที ลาดตระเวน จุดรวมพล ม้า เรือขนทหาร · กองทัพเงา · ตลาดประมูลและทหารรับจ้าง · คอกสัตว์
// ไม่แตะหน้าจอ ผลซ้ำได้เสมอ เรียกจาก sim.js ผ่าน api
import { CFG, MONSTERS, PATHS, CLASSES, NPC_CLASSES, WEAPONS, craftItem } from "./config.js";
import { gearUp, cleanFx, RANK_MAX } from "./gear.js";
import { T, passable } from "./world.js";
import { saga, route, portOf } from "./saga.js";
import { raidLvl } from "./frontier.js";

const DAY = CFG.DAY, YEAR = DAY * CFG.DAYS_PER_SEASON * 4, hyp = (x, y) => Math.sqrt(x * x + y * y);
const adult = (s, p) => (s.t - p.born) / YEAR >= CFG.ADULT_AGE, num = v => typeof v === "number" && Number.isFinite(v), ci = (v, a, b) => Math.max(a, Math.min(b, Math.floor(num(v) ? v : a)));
export const STANCES = ["ปกติ", "ตั้งรับ", "บุกตะลุย"], MOUNT_COST = 30, MERC_COST = 80, MERC_DAYS = 3;
export function corps(s) {
  const R = s.realm; if (!R.corps) R.corps = { lots: [], nextLot: 1 };
  for (const nat of s.nations) if (!nat.inbox) nat.inbox = [];
  return R.corps;
}
const has = (s, nat, type) => s.buildings.some(b => b.nation === nat.id && b.type === type);
const own = (s, nat, id) => { const p = s.people.find(q => q.id === id); return p && p.alive && p.nation === nat.id && !p.aboard ? p : null; };
// หาช่องว่างเดินได้รอบจุด (เรียงเป็นก้นหอย) สำหรับวางคนหลายคน
function spots(s, x, y, k) {
  const n = s.world.n, out = [];
  for (let i = 0; i < 400 && out.length < k; i++) { const r = Math.ceil((Math.sqrt(i + 1) - 1) / 2), a = i * 2.4, X = x + Math.round(Math.cos(a) * r), Y = y + Math.round(Math.sin(a) * r); if (X > 0 && Y > 0 && X < n - 1 && Y < n - 1 && passable(s.world.tile[Y * n + X]) && s.bgrid[Y * n + X] < 0 && !out.some(o => o[0] === X && o[1] === Y)) out.push([X, Y]); }
  while (out.length < k) out.push([x, y]);
  return out;
}
const place = (p, x, y) => { p.x = x + 0.5; p.y = y + 0.5; p.path = null; p.order = -1; p.state = "idle"; };
export const itemValue = it => 20 * ((it.q || 0) + 1) * (1 + (it.lvl || 1));
function cleanItem(it) {
  if (!it || typeof it !== "object") return null;
  if (Number.isInteger(it.craft) && WEAPONS[it.craft]) { const o = craftItem(it.craft, ci(it.lvl, 1, 200)); if (it.up > 0) o.up = ci(it.up, 0, 10); if (["atk", "hp", "def"].includes(it.gem)) o.gem = it.gem; return o; }
  if (!["weapon", "helm", "armor", "gloves", "boots", "charm"].includes(it.slot)) return null;
  it = gearUp({ ...it });
  const o = { slot: it.slot, q: ci(it.q, 0, RANK_MAX), lvl: ci(it.lvl, 1, 60), name: String(it.name || "ของ").replace(/[<>&]/g, "").slice(0, 40) };
  for (const k of ["atk", "def", "hp"]) if (num(it[k]) && it[k] > 0) o[k] = Math.min(5000, Math.round(it[k]));
  if (it.up > 0) o.up = ci(it.up, 0, 10); if (["atk", "hp", "def"].includes(it.gem)) o.gem = it.gem; if (Number.isInteger(it.set)) o.set = ci(it.set, 0, 9);      // ตีบวก อัญมณี ชุดเซ็ต ติดไปกับของ
  return cleanFx(it, o);
}

/* ---------- ทุกชั่วโมง ---------- */
export function stepCorps(s, api) {
  const C = corps(s), S = saga(s), n = s.world.n;
  for (const p of s.people) {
    if (!p.alive) continue;
    if (p.aboard) { const f = S.fleets.find(f => f.id === p.aboard); if (f) { p.x = f.x; p.y = f.y; } else { const nat = s.nations[p.nation]; p.aboard = 0; place(p, nat.cx, nat.cy + 1); } continue; }
    if (p.controlled) continue;
    if (p.patrol && !p.atk) {                        // ลาดตระเวนไปกลับระหว่างสองจุด
      const e = p.patrol[p.pk || 0], d = hyp(e % n + 0.5 - p.x, Math.floor(e / n) + 0.5 - p.y);
      if (d <= 2.5) { p.pk = 1 - (p.pk || 0); p.order = p.patrol[p.pk]; }
      else if (p.order < 0 && !(p.path && p.pi < p.path.length)) p.order = e;
    }
    if (p.stance === 2 && p.cls && !p.atk) {         // บุกตะลุย: เห็นผู้บุกรุกในระยะ 9 ช่องเข้าตีเอง
      let best = null, bd = 9;
      for (const b of s.beasts) { if (b.gone || b.hp <= 0 || b.from === p.nation || (b.target !== p.nation && !b.world)) continue; const d = hyp(b.x - p.x, b.y - p.y); if (d < bd) { bd = d; best = b; } }
      if (best) p.atk = { k: "m", id: best.id, n: -1 };
    }
  }
  for (let i = C.lots.length - 1; i >= 0; i--) {     // ปิดประมูล
    const L = C.lots[i]; if (L.end > s.t) continue;
    C.lots.splice(i, 1); const seller = s.nations[L.seller];
    if (L.bidder >= 0) {
      const w = s.nations[L.bidder]; seller.gold += L.bid; if (seller.today) seller.today.tax += L.bid; w.inbox.push(L.item);
      api.news(s, w, "trade", `ชนะประมูล ${L.item.name} ในราคา ${L.bid} ทอง ของเข้ากระเป๋าผู้ปกครองแล้ว`, w.cx, w.cy, "ชนะประมูล", "good");
      api.news(s, seller, "trade", `${w.name}ประมูล ${L.item.name} ไปในราคา ${L.bid} ทอง`, seller.cx, seller.cy, "ขายของประมูลได้", "good");
    } else { seller.inbox.push(L.item); api.news(s, seller, "trade", `ไม่มีใครประมูล ${L.item.name} ของกลับเข้ากระเป๋า`, seller.cx, seller.cy, "ประมูลไม่มีผู้ซื้อ", ""); }
  }
}
/* ---------- ทุกวัน ---------- */
export function dailyCorps(s, api) {
  const C = corps(s), day = Math.floor(s.t / DAY);
  for (const nat of s.nations) {
    let ranch = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === "ranch") ranch += 1 + 0.5 * ((b.lv || 1) - 1);
    if (ranch) nat.food += Math.round(18 * ranch);
  }
  for (const p of s.people) if (p.alive && p.merc && p.merc <= s.t && !p.controlled && !p.aboard) {      // ทหารรับจ้างหมดสัญญา
    api.release(s, p); p.alive = false; p.cause = "หมดสัญญาจ้าง";
  }
  for (const L of C.lots) {                          // ประเทศที่ระบบคุมร่วมประมูล ถ้าราคายังไม่เกินมูลค่าของ
    const nat = s.nations[(L.id + day) % s.nations.length], need = L.bidder < 0 ? L.min : L.bid + Math.max(5, Math.ceil(L.bid * 0.1));
    if (nat.player || nat.id === L.seller || nat.id === L.bidder || need > itemValue(L.item) || nat.gold < need + 300) continue;
    if (L.bidder >= 0) s.nations[L.bidder].gold += L.bid;
    nat.gold -= need; L.bid = need; L.bidder = nat.id;
  }
}

export function corpsCommand(s, nat, cmd, api) {
  const fail = error => ({ ok: false, error }), n = s.world.n, C = corps(s);
  const tileOk = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x > 0 && y > 0 && x < n - 1 && y < n - 1 && passable(s.world.tile[y * n + x]);
  const crew = ids => (Array.isArray(ids) ? ids.slice(0, 30) : []).map(id => own(s, nat, id)).filter(p => p && !p.controlled && adult(s, p));
  switch (cmd.type) {
    case "stance": {
      const st = ci(cmd.stance, 0, 2), ps = crew(cmd.people); if (!ps.length) return fail("ไม่ได้เลือกใคร");
      for (const p of ps) p.stance = st; return { ok: true, n: ps.length, name: STANCES[st] };
    }
    case "patrol": {
      if (!tileOk(cmd.x, cmd.y)) return fail("เดินไปตรงนั้นไม่ได้");
      const ps = crew(cmd.people); if (!ps.length) return fail("ไม่ได้เลือกใคร");
      const sp = spots(s, cmd.x, cmd.y, ps.length);
      ps.forEach((p, i) => { p.patrol = [Math.floor(p.y) * n + Math.floor(p.x), sp[i][1] * n + sp[i][0]]; p.pk = 1; p.order = p.patrol[1]; p.atk = null; });
      return { ok: true, n: ps.length };
    }
    case "unpatrol": { const ps = crew(cmd.people); for (const p of ps) { p.patrol = null; p.pk = 0; } return { ok: true, n: ps.length }; }
    case "rally": {                                  // จุดรวมพล: นักสู้ทุกคนที่ว่างเดินมารวมกัน
      if (!tileOk(cmd.x, cmd.y)) return fail("เดินไปตรงนั้นไม่ได้");
      const ps = s.people.filter(p => p.alive && p.nation === nat.id && p.cls && !p.controlled && !p.aboard && !p.atk && adult(s, p)), sp = spots(s, cmd.x, cmd.y, ps.length);
      ps.forEach((p, i) => { p.order = sp[i][1] * n + sp[i][0]; p.patrol = null; if (p.state === "sleep") p.state = "idle"; });
      return { ok: true, n: ps.length };
    }
    case "mount": {
      const p = own(s, nat, cmd.person); if (!p || !p.cls || p.undead) return fail("ต้องเป็นนักสู้ของคุณ");
      if (p.mount) return fail("ขี่ม้าอยู่แล้ว");
      const sb = s.buildings.filter(b => b.nation === nat.id && b.type === "stable"), st = sb.length, cap = sb.reduce((a, b) => a + Math.floor(6 * (1 + 0.5 * ((b.lv || 1) - 1))), 0); if (!st) return fail("ต้องมีคอกม้าก่อน");
      if (s.people.filter(q => q.alive && q.nation === nat.id && q.mount).length >= cap) return fail(`คอกม้า ${st} แห่งมีม้าได้ ${cap} ตัว`);
      if (!nat.horseLand) { if (nat.gold < MOUNT_COST || nat.food < 20) return fail(`ต้องใช้ทอง ${MOUNT_COST} และอาหาร 20`); nat.gold -= MOUNT_COST; nat.food -= 20; }
      p.mount = 1; return { ok: true };
    }
    case "ferry": {                                  // เรือขนทหารข้ามน้ำไปขึ้นฝั่ง
      const port = portOf(s, nat), S = saga(s); if (!port) return fail("ต้องมีท่าเรือก่อน");
      if (!tileOk(cmd.x, cmd.y)) return fail("ต้องเลือกจุดขึ้นฝั่งที่เป็นแผ่นดิน");
      let coast = false; for (let dy = -5; dy <= 5 && !coast; dy++) for (let dx = -5; dx <= 5; dx++) { const X = cmd.x + dx, Y = cmd.y + dy; if (X >= 0 && Y >= 0 && X < n && Y < n && s.world.tile[Y * n + X] <= T.WATER) { coast = true; break; } }
      if (!coast) return fail("จุดขึ้นฝั่งต้องอยู่ใกล้ชายน้ำไม่เกิน 5 ช่อง");
      const ps = crew(cmd.people).filter(p => hyp(p.x - port.x, p.y - port.y) <= 16); if (!ps.length) return fail("คนที่เลือกต้องอยู่ใกล้ท่าเรือไม่เกิน 16 ช่อง");
      const need = Math.ceil(ps.length / 4); if (nat.ships < need) return fail(`ต้องใช้เรือ ${need} ลำ (ลำละ 4 คน) ตอนนี้มี ${nat.ships}`);
      if (S.fleets.some(f => f.from === nat.id && f.kind !== "trade")) return fail("กองเรือชุดก่อนยังไม่กลับมา");
      const f = { id: S.nextFleet++, from: nat.id, kind: "ferry", to: -1, n: need, x: port.x + 0.5, y: port.y + 0.5, tx: cmd.x + 0.5, ty: cmd.y + 0.5, back: false, cargo: {}, note: "", crew: ps.map(p => p.id) };
      for (const p of ps) { p.aboard = f.id; p.path = null; p.order = -1; p.atk = null; p.patrol = null; api.release(s, p); p.state = "idle"; p.x = f.x; p.y = f.y; }
      nat.ships -= need; S.fleets.push(f);
      return { ok: true, n: ps.length, ships: need };
    }
    case "rename": {
      const p = own(s, nat, cmd.person); if (!p) return fail("ไม่ใช่ประชากรของคุณ");
      const name = String(cmd.name || "").replace(/[<>&"]/g, "").trim().slice(0, 18); if (name.length < 2) return fail("ชื่อสั้นเกินไป");
      p.name = name; return { ok: true, name };
    }
    case "shadeUp": {
      const p = own(s, nat, cmd.person); if (!p || !p.shade) return fail("ต้องเป็นเงาของคุณ");
      if (p.elite) return fail("เป็นเงาชั้นยอดอยู่แล้ว");
      if ((nat.ess || 0) < 1 || nat.gold < 50) return fail("ต้องใช้แก่นดันเจี้ยน 1 และทอง 50");
      nat.ess -= 1; nat.gold -= 50; p.elite = 1; p.lvl = Math.min(99, (p.lvl || 1) + 3); p.life = undefined; return { ok: true, name: p.name };
    }
    case "shadeCall": {                              // สายเงา: เรียกเงาทั้งหมดมาที่จุดเดียวทันที
      if (!PATHS[nat.id].noBirth) return fail("เฉพาะสายเงา");
      if (!tileOk(cmd.x, cmd.y)) return fail("เรียกไปตรงนั้นไม่ได้");
      if ((nat.callAt || 0) > s.t) return fail(`เงายังเหนื่อย เรียกได้อีกครั้งใน ${Math.ceil((nat.callAt - s.t) / 60)} ชั่วโมง`);
      if (hyp(cmd.x - nat.cx, cmd.y - nat.cy) > CFG.TERRITORY && !s.people.some(p => p.alive && p.nation === nat.id && p.controlled && hyp(p.x - cmd.x, p.y - cmd.y) <= 10)) return fail("เรียกได้ในเขตแดน หรือใกล้ร่างที่คุณสิงอยู่");
      const ps = s.people.filter(p => p.alive && p.nation === nat.id && p.shade && !p.controlled && !p.aboard); if (!ps.length) return fail("ยังไม่มีเงาในเมือง");
      const sp = spots(s, cmd.x, cmd.y, ps.length);
      ps.forEach((p, i) => { api.release(s, p); place(p, sp[i][0], sp[i][1]); p.atk = null; let best = null, bd = 12; for (const b of s.beasts) { if (b.gone || b.hp <= 0 || b.from === nat.id || (b.target !== nat.id && !b.world)) continue; const d = hyp(b.x - p.x, b.y - p.y); if (d < bd) { bd = d; best = b; } } if (best) p.atk = { k: "m", id: best.id, n: -1 }; });
      nat.callAt = s.t + DAY / 2; s.events.push({ type: "dark", x: cmd.x + 0.5, y: cmd.y + 0.5, size: 3 });
      return { ok: true, n: ps.length };
    }
    case "auction": {
      if (!has(s, nat, "market")) return fail("ต้องมีตลาดก่อน");
      if (C.lots.filter(L => L.seller === nat.id).length >= 6) return fail("ตั้งขายพร้อมกันได้ 6 ชิ้น");
      const item = cleanItem(cmd.item); if (!item) return fail("ของชิ้นนี้ลงประมูลไม่ได้");
      const L = { id: C.nextLot++, seller: nat.id, item, min: ci(cmd.min, 10, 100000), bid: 0, bidder: -1, end: s.t + (cmd.buy ? 2 : 1) * DAY }; if (cmd.buy) { L.buy = ci(cmd.buy, 10, 1000000); L.min = Math.min(L.min, L.buy); } C.lots.push(L);
      for (const o of s.nations) if (o.player && o.id !== nat.id) api.news(s, o, "trade", `${nat.name}ลงประมูล ${item.name} ${L.buy ? `ซื้อทันที ${L.buy} ทอง` : `เริ่มที่ ${L.min} ทอง ปิดใน 1 วัน`} ดูได้ที่แท็บการค้า`, nat.cx, nat.cy, "ของใหม่ในตลาดกลาง", "");
      return { ok: true, id: L.id };
    }
    case "bid": {
      const L = C.lots.find(L => L.id === cmd.lot); if (!L) return fail("การประมูลนี้ปิดไปแล้ว");
      if (L.seller === nat.id) return fail("ประมูลของตัวเองไม่ได้");
      const need = L.bidder < 0 ? L.min : L.bid + Math.max(5, Math.ceil(L.bid * 0.1)), amt = ci(cmd.amt, need, 1e7);
      if (nat.gold < amt) return fail(`ทองไม่พอ ต้องใช้อย่างน้อย ${need}`);
      if (L.bidder >= 0) { const o = s.nations[L.bidder]; o.gold += L.bid; if (o.id !== nat.id) api.news(s, o, "trade", `${nat.name}ประมูล ${L.item.name} แซงเราที่ ${amt} ทอง ทองของเราคืนมาแล้ว`, o.cx, o.cy, "ถูกประมูลแซง", "bad"); }
      nat.gold -= amt; L.bid = amt; L.bidder = nat.id; if (L.end - s.t < 60) L.end = s.t + 60;
      return { ok: true, amt };
    }
    case "buyout": {                                 // ตลาดกลาง: ซื้อทันทีตามราคาที่ผู้ขายตั้ง
      const i = C.lots.findIndex(L => L.id === cmd.lot), L = C.lots[i]; if (!L) return fail("ของชิ้นนี้ขายไปแล้ว");
      if (L.seller === nat.id) { C.lots.splice(i, 1); if (L.bidder >= 0) s.nations[L.bidder].gold += L.bid; nat.inbox.push(L.item); return { ok: true, back: true, name: L.item.name }; }   // เจ้าของถอนของคืน
      if (!L.buy) return fail("ชิ้นนี้เปิดประมูลอย่างเดียว");
      if (nat.gold < L.buy) return fail(`ทองในคลังไม่พอ ต้องใช้ ${L.buy}`);
      if (L.bidder >= 0) { const o = s.nations[L.bidder]; o.gold += L.bid; if (o.id !== nat.id) api.news(s, o, "trade", `${L.item.name} ถูกซื้อทันทีไปแล้ว ทองประมูลของเราคืนมาแล้ว`, o.cx, o.cy, "ของถูกซื้อไป", ""); }
      const seller = s.nations[L.seller]; nat.gold -= L.buy; seller.gold += L.buy; if (seller.today) seller.today.tax += L.buy; nat.inbox.push(L.item); C.lots.splice(i, 1);
      api.news(s, seller, "trade", `${nat.name}ซื้อ ${L.item.name} ไปในราคา ${L.buy} ทอง`, seller.cx, seller.cy, "ขายของในตลาดกลางได้", "good");
      return { ok: true, name: L.item.name, gold: L.buy };
    }
    case "claim": { const items = nat.inbox.splice(0); return { ok: true, items }; }
    case "hire": {
      if (!has(s, nat, "market")) return fail("ต้องมีตลาดก่อน");
      const k = ci(cmd.n, 1, 3), cur = s.people.filter(p => p.alive && p.nation === nat.id && p.merc).length;
      if (cur + k > 6) return fail(`จ้างทหารรับจ้างได้พร้อมกัน 6 คน ตอนนี้มี ${cur}`);
      if (nat.gold < MERC_COST * k) return fail(`ทองไม่พอ ต้องใช้ ${MERC_COST * k}`);
      nat.gold -= MERC_COST * k; const keys = NPC_CLASSES, sp = spots(s, nat.cx, nat.cy + 2, k), lvl = 3 + Math.min(12, Math.floor(raidLvl(s) / 2));
      for (let i = 0; i < k; i++) { const p = api.addPerson(s, nat.id, sp[i][0] + 0.5, sp[i][1] + 0.5, "M", s.t - 24 * YEAR, 0, 0); p.cls = keys[Math.floor(api.rand(s) * keys.length)]; p.lvl = lvl; p.merc = s.t + MERC_DAYS * DAY; p.name = `ทหารรับจ้าง ${p.name}`; }
      return { ok: true, n: k, lvl };
    }
  }
  return null;
}
