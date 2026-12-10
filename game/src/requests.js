// คำขอชาวเมือง: ทุกเช้าแต่ละประเทศได้คำขอ 3 ข้อจากชาวเมืองตัวจริง (ขาดน้ำ ไม่มีบ้าน ขอของ อยากได้อาคาร อยากให้ฉลอง)
// ทำสำเร็จแล้วคนนั้นอารมณ์ดีไปอีก 3 วัน ประเทศได้ทองและบารมีเล็กน้อย และนับเป็นเป้าหมายระดับเมือง (nat.reqDone)
// ส่วนหนึ่งของตัวจำลอง: ไม่แตะหน้าจอ สุ่มด้วยตัวสุ่มของโลกเท่านั้น ทุกเครื่องได้คำขอตรงกัน
import { CFG, BUILD, PATHS } from "./config.js";
import { clv, rulerRank } from "./realm.js";

const DAY = CFG.DAY, YEAR = DAY * CFG.DAYS_PER_SEASON * 4;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
export const REQ_PER_DAY = 3;         // คำขอใหม่ต่อวันต่อประเทศ
export const REQ_DAYS = 2;            // คำขอหมดเวลาใน 2 วัน (ขอให้ฉลองหมดในวันนั้น)
export const REQ_GLAD = 20;           // คนที่ได้ตามขอ: ความสุขเป้าหมาย +20 ...
export const REQ_GLAD_DAYS = 3;       // ... นาน 3 วัน (คิดใน dailySociety)
export const REQ_RENOWN = 2;          // บารมีต่อคำขอที่สำเร็จ
export const WELL_RANGE = 18;         // ระยะที่ชาวบ้านเดินไปตักน้ำได้ (ตรงกับ dailySociety)
// ของที่ขอได้: n = จำนวนที่ระดับเมืองขั้น 1 (ขั้นละ +50%) · val = ราคาฐานใช้คิดทองตอบแทน · need = มีอาคารนี้หรือมีของอยู่แล้วจึงขอ
export const REQ_GOODS = {
  wood:  { name: "ไม้", unit: "ท่อน", n: 20, val: 2, why: "ไปซ่อมหลังคาบ้าน" },
  stone: { name: "หิน", unit: "ก้อน", n: 15, val: 3, why: "ไปก่อรั้วบ้าน", need: "quarry" },
  iron:  { name: "เหล็ก", unit: "ก้อน", n: 10, val: 6, why: "ไปซ่อมคันไถ", need: "mine" },
  bread: { name: "ขนมปัง", unit: "ก้อน", n: 10, val: 3, why: "ไปให้ลูก ๆ กิน", need: "bakery" },
  med:   { name: "ยา", unit: "ขวด", n: 2, val: 15, why: "ไปรักษาแม่ที่ป่วย", need: "healer" },
  tools: { name: "เครื่องมือ", unit: "ชิ้น", n: 3, val: 20, why: "ไว้ใช้ทำไร่", need: "smith" },
};
// อาคารที่ชาวบ้านอยากให้เมืองมี (ใช้เฉพาะชนิดที่ยังมีอยู่ในเกมและระดับเมืองสร้างได้แล้ว)
export const REQ_BUILDS = { tavern: "ไว้นั่งคุยกันตอนเย็น", market: "จะได้มีที่ซื้อขายของ", healer: "เผื่อยามเจ็บไข้ได้ป่วย", bakery: "อยากกินขนมปังหอม ๆ", temple: "ไว้ไปทำบุญ" };
export const REQ_KINDS = { well: "บ่อน้ำ", home: "บ้าน", goods: "ขอของ", build: "อาคาร", fest: "งานฉลอง" };

const fail = error => ({ ok: false, error });
const has = (s, nat, type) => s.buildings.some(b => b.nation === nat.id && b.type === type && !b.broken);
const wellNear = (s, nat, x, y) => s.buildings.some(b => b.nation === nat.id && b.type === "well" && !b.broken && hyp(b.x - x, b.y - y) <= WELL_RANGE);
const person = (s, id) => s.people.find(q => q.id === id);
const houseOf = (s, p) => { const b = s.buildings[p.home]; return b && b.type === "house" && b.nation === p.nation ? b : null; };
// ทิศของจุดเทียบกับเมืองหลวง (แกน y ของแผนที่ชี้ลงใต้)
export function dirOf(nat, x, y) {
  const dx = x - nat.cx, dy = y - nat.cy;
  if (hyp(dx, dy) < 4) return "";
  return Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "ตะวันออก" : "ตะวันตก") : (dy > 0 ? "ใต้" : "เหนือ");
}

/* ---------- ข้อความ (ใช้ทั้งข่าวในตัวจำลองและหน้าจอ) ---------- */
export function reqText(r) {
  switch (r.k) {
    case "well": return `${r.name}บ้านอยู่ไกลบ่อน้ำ อยากได้บ่อน้ำใหม่ใกล้บ้าน${r.dir ? `ทาง${r.dir}ของเมือง` : ""}`;
    case "home": return `${r.name}ยังไม่มีบ้านอยู่ อยากได้บ้านเป็นของตัวเอง`;
    case "goods": { const G = REQ_GOODS[r.g]; return `${r.name}ขอ${G ? G.name : r.g} ${r.n} ${G ? G.unit : ""} ${G ? G.why : ""}`.trim(); }
    case "build": return `${r.name}อยากให้เมืองมี${BUILD[r.b] ? BUILD[r.b].name : r.b} ${REQ_BUILDS[r.b] || ""}`.trim();
    case "fest": return `${r.name}อยากให้จัดงานฉลองวันนี้ ชาวบ้านจะได้พักผ่อนกันบ้าง`;
  }
  return r.name;
}
// วิธีทำให้สำเร็จ
export function reqHint(r) {
  switch (r.k) {
    case "well": return `สร้างบ่อน้ำห่างบ้านเขาไม่เกิน ${WELL_RANGE} ช่อง`;
    case "home": return "สร้างบ้านเพิ่ม เขาจะได้ที่อยู่ตอนเช้าวันใหม่";
    case "goods": return "กดให้ของจากคลัง";
    case "build": return `สร้าง${BUILD[r.b] ? BUILD[r.b].name : r.b}ให้เสร็จ`;
    case "fest": return "จัดงานฉลองที่แท็บปกครอง ภายในวันนี้";
  }
  return "";
}
// ทองตอบแทน: ขั้นเมืองยิ่งสูงยิ่งมาก คำขอของได้ค่าของคืนครึ่งหนึ่งด้วย
const reward = (nat, k, g, n) => 15 + 5 * clv(nat) + (k === "goods" ? Math.round(n * REQ_GOODS[g].val * 0.5) : 0);

/* ---------- ตรวจและปิดคำขอ ---------- */
function met(s, nat, r, p) {
  switch (r.k) {
    case "well": return wellNear(s, nat, r.x, r.y);
    case "home": return p.home >= 0;
    case "build": return has(s, nat, r.b);
    case "fest": return (nat.festival || 0) >= r.at + DAY;     // ฉลองหลังคำขอเกิด (งานฉลองตั้ง festival = เวลาฉลอง + 1 วัน)
  }
  return false;
}
function complete(s, api, nat, r, p) {
  r.done = s.t; nat.reqDone = (nat.reqDone || 0) + 1;
  nat.gold += r.gold; nat.renown = (nat.renown || 0) + REQ_RENOWN;
  if (p) { p.glad = s.t + REQ_GLAD_DAYS * DAY; p.mood = Math.min(100, (p.mood === undefined ? 60 : p.mood) + 10); }
  api.logEvent(s, nat.id, `${r.name} ดีใจที่ได้${r.k === "goods" ? "ของ" : r.k === "fest" ? "ไปงานฉลอง" : r.k === "home" ? "บ้าน" : r.k === "well" ? "บ่อน้ำใกล้บ้าน" : "สิ่งที่ขอ"}ตามที่ขอไว้`);
  if (nat.player) api.news(s, nat, "quest", `${reqText(r)} · ทำให้แล้ว ${r.name}ดีใจมาก ได้ทอง ${r.gold} และบารมี ${REQ_RENOWN}`, r.x, r.y, "คำขอชาวเมืองสำเร็จ", "good");
}
// ทุกชั่วโมง: คำขอที่สถานะเมืองตรงแล้วสำเร็จเอง · ผู้ขอตายหรือย้ายไปแล้วคำขอตกไป · ประเทศที่ไม่มีผู้เล่นให้ของเองเมื่อมีเหลือเฟือ
export function stepRequests(s, api) {
  for (const nat of s.nations) {
    const L = nat.reqs; if (!L || !L.length) continue;
    for (let i = L.length - 1; i >= 0; i--) {
      const r = L[i]; if (r.done || s.t >= r.until) continue;
      const p = person(s, r.who);
      if (!p || !p.alive || p.nation !== nat.id) { L.splice(i, 1); continue; }
      if (met(s, nat, r, p)) complete(s, api, nat, r, p);
      else if (r.k === "goods" && !nat.player && (nat[r.g] || 0) >= r.n * 3) { nat[r.g] -= r.n; complete(s, api, nat, r, p); }
    }
  }
}

/* ---------- ทุกเช้า (หลังจัดบ้านแล้ว): ปิดคำขอที่ทำได้ ลบที่หมดเวลา แล้วออกคำขอใหม่ 3 ข้อ ---------- */
export function dailyRequests(s, api) {
  stepRequests(s, api);
  for (const nat of s.nations) {
    if (!nat.reqs) nat.reqs = [];
    nat.reqs = nat.reqs.filter(r => s.t < r.until);
    if (!nat.dormant) newRequests(s, api, nat);
  }
}
function newRequests(s, api, nat) {
  const L = nat.reqs, open = L.filter(r => !r.done), busy = new Set(open.map(r => r.who)), living = PATHS[nat.id].eat > 0, rank = rulerRank(nat);
  let folk = s.people.filter(p => p.alive && p.nation === nat.id && !p.undead && !p.controlled && (s.t - p.born) / YEAR >= CFG.ADULT_AGE && !busy.has(p.id));
  const used = {}, pickOf = arr => arr[Math.floor(api.rand(s) * arr.length)];
  for (let k = 0; k < REQ_PER_DAY && folk.length; k++) {
    const thirsty = living && !used.well ? folk.filter(p => { const h = p.thirst && houseOf(s, p); return h && !wellNear(s, nat, h.x, h.y) && !open.some(r => r.k === "well" && hyp(r.x - h.x, r.y - h.y) < 8); }) : [];
    const homeless = !used.home && !open.some(r => r.k === "home") ? folk.filter(p => p.home < 0) : [];
    const lack = used.build ? [] : Object.keys(REQ_BUILDS).filter(b => BUILD[b] && !BUILD[b].tech && !(BUILD[b].rank > rank) && !s.buildings.some(q => q.nation === nat.id && (q.type === b || (q.type === "site" && q.kind === b))) && !open.some(r => r.k === "build" && r.b === b));
    const fest = !used.fest && !open.some(r => r.k === "fest") && (nat.feastAt || 0) <= s.t && !((nat.festival || 0) > s.t);
    const goods = Object.keys(REQ_GOODS).filter(g => !REQ_GOODS[g].need || has(s, nat, REQ_GOODS[g].need) || (nat[g] || 0) >= 1);
    const opts = [];
    if (thirsty.length) opts.push(["well", 3]);
    if (homeless.length) opts.push(["home", 3]);
    if (lack.length) opts.push(["build", 2]);
    if (fest) opts.push(["fest", 1]);
    if (goods.length) opts.push(["goods", 3]);
    if (!opts.length) break;
    let w = api.rand(s) * opts.reduce((a, o) => a + o[1], 0), kind = opts[opts.length - 1][0];
    for (const [o, ow] of opts) { if (w < ow) { kind = o; break; } w -= ow; }
    used[kind] = 1;
    const p = pickOf(kind === "well" ? thirsty : kind === "home" ? homeless : folk);
    const h = houseOf(s, p), r = { id: ++nat.reqN, k: kind, who: p.id, name: p.name, at: s.t, until: s.t + (kind === "fest" ? DAY : REQ_DAYS * DAY), x: h ? h.x : nat.cx, y: h ? h.y : nat.cy, done: 0 };
    if (kind === "well") r.dir = dirOf(nat, h.x, h.y);
    if (kind === "build") r.b = pickOf(lack);
    if (kind === "goods") { const G = REQ_GOODS[r.g = pickOf(goods)]; r.n = Math.round(G.n * (1 + 0.5 * (clv(nat) - 1))); }
    r.gold = reward(nat, kind, r.g, r.n);
    L.push(r); folk = folk.filter(q => q !== p);
  }
}

/* ---------- คำสั่งของผู้เล่น: ให้ของตามคำขอ (req = ลำดับในรายการ, id = รหัสคำขอ กันกดผิดข้อหลังรายการเปลี่ยน) ---------- */
export function requestCommand(s, nat, cmd, api) {
  if (cmd.type !== "reqGive") return null;
  const L = nat.reqs || [], r = Number.isInteger(cmd.req) ? L[cmd.req] : null;
  if (!r || (cmd.id !== undefined && r.id !== cmd.id)) return fail("ไม่พบคำขอนี้ อาจหมดเวลาไปแล้ว");
  if (r.k !== "goods") return fail("คำขอนี้ต้องทำตามที่ขอ ให้ของแทนไม่ได้");
  if (r.done) return fail("คำขอนี้สำเร็จไปแล้ว");
  if (s.t >= r.until) return fail("คำขอนี้หมดเวลาแล้ว");
  const p = person(s, r.who); if (!p || !p.alive || p.nation !== nat.id) return fail(`${r.name}ไม่อยู่ในเมืองแล้ว`);
  const G = REQ_GOODS[r.g], have = Math.floor(nat[r.g] || 0);
  if (have < r.n) return fail(`${G.name}ไม่พอ ต้องใช้ ${r.n} มี ${have}`);
  nat[r.g] -= r.n; complete(s, api, nat, r, p);
  return { ok: true, name: r.name, gold: r.gold };
}
