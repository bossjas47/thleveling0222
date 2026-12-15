// สัตว์ (แนวคิดและตัวเลขจาก gonna5 src/rules/animals.js): ฝูงสัตว์ป่า 5 ชนิดเดินหากินรอบเมืองและออกลูก
// ชาวเมืองออกไปต้อนกลับเข้าคอกสัตว์ (งาน herd) หรือล่าเอาเนื้อ (งาน hunt) · คอกสัตว์ให้ผลผลิตจากสัตว์ที่อยู่ข้างในจริง
// - คอกหนึ่งหลังเลี้ยงชนิดเดียว (ชนิดแรกที่ต้อนเข้า) · จุได้ FAUNA.cap ตัวตามขั้นของคอก
// - ทุกวัน: วัวกับแพะให้อาหาร แกะให้ทอง (ต้องมีตลาด) · สัตว์โตแล้วจับคู่กันออกลูก · คอกเต็มแล้วตัวแก่สุดกลายเป็นเนื้อ
// - สัตว์ป่าออกลูกกลับขึ้นมาได้ถึง 1.5 เท่าของตอนเริ่ม · ชนิดที่หมดไปจากป่ามีโอกาสกลับมาเป็นฝูงใหม่
// สถานะ: s.realm.fauna = { list, next, seed, cap0 } · สัตว์ a = { id, sp, x, y, age (วัน), st, hx, hy, by, pen }
//   st: "wild" เดินหากิน · "held" มีคนจองแล้วกำลังเดินมาหา · "led" ถูกจูงตามคน · "pen" อยู่ในคอก (pen = id อาคาร)
// ตัวสุ่มเป็นของระบบนี้เอง (seed ในสถานะ) ไม่แตะตัวสุ่มกลางของโลก ระบบอื่นจึงได้ผลเหมือนเดิม
import { CFG, PATHS } from "./config.js";
import { T, passable } from "./world.js";
import { hyp } from "./dmath.js";

const DAY = CFG.DAY;
export const SPECIES = {
  cow:   { name: "วัว", young: "ลูกวัว", meat: 20, food: 3, breed: 0.3, litter: 1, herds: 2, size: 3, land: "grass" },
  horse: { name: "ม้า", young: "ลูกม้า", meat: 15, breed: 0.25, litter: 1, herds: 1, size: 4, land: "grass", ride: true },
  sheep: { name: "แกะ", young: "ลูกแกะ", meat: 10, gold: 1, breed: 0.4, litter: 1, herds: 2, size: 4, land: "grass" },
  goat:  { name: "แพะ", young: "ลูกแพะ", meat: 10, food: 2, breed: 0.4, litter: 1, herds: 2, size: 3, land: "rock" },
  pig:   { name: "หมู", young: "ลูกหมู", meat: 15, breed: 0.5, litter: 2, herds: 2, size: 3, land: "forest" },
};
export const SP_KEYS = Object.keys(SPECIES);
export const FAUNA = {
  youngDays: 3,                 // วันก่อนลูกสัตว์โต (ออกลูก ให้ผลผลิต ขี่ได้)
  away: [10, 34],               // ฝูงป่าเริ่มห่างเมืองหลวงเท่านี้ (ช่อง)
  roam: 4,                      // เดินหากินห่างจุดประจำฝูงไม่เกินเท่านี้
  wildCap: 1.5,                 // สัตว์ป่าออกลูกกลับขึ้นมาได้ถึงกี่เท่าของตอนเริ่ม
  back: 0.15,                   // โอกาสต่อวันที่ชนิดที่หมดจากป่ากลับมาเป็นฝูงใหม่
  cap: [0, 8, 14, 20],          // คอกขั้น 1–3 จุได้กี่ตัว
  reach: 30,                    // ชาวเมืองออกไปต้อนหรือล่าไกลจากเมืองหลวงไม่เกินเท่านี้
  herders: 12, hunters: 15,     // คนต้อนไม่เกิน 1 + ประชากร/12 · นายพรานไม่เกิน 1 + ประชากร/15
  huntKeep: 3,                  // นายพรานเหลือสัตว์ป่าแต่ละชนิดไว้อย่างน้อยเท่านี้
  huntFood: 20,                 // อาหารเหลือเกินกี่วันแล้วเลิกล่า
  catchWork: 20, huntWork: 60,  // นาทีที่ใช้คล้องสัตว์ · ล่าและชำแหละ
  retry: 120,                   // หาสัตว์ไม่เจอ พักกี่นาทีก่อนลองใหม่
};
const LAND = { grass: t => t === T.GRASS, rock: t => t === T.TUNDRA || t === T.DESERT || t === T.GRASS, forest: t => t === T.FOREST || t === T.GRASS };

export function fauna(s) {
  const R = s.realm;
  return R.fauna || (R.fauna = { list: [], next: 1, seed: 0x5eed1234, cap0: null });
}
// ตัวสุ่มของระบบสัตว์ (0..1) คณิตจำนวนเต็มล้วน
function rnd(F) { F.seed = (Math.imul(F.seed, 1664525) + 1013904223) | 0; return ((F.seed >>> 8) & 0xffffff) / 0x1000000; }
export const isYoung = a => a.age < FAUNA.youngDays;
export const penCap = b => FAUNA.cap[Math.max(1, Math.min(3, b.lv || 1))];
export const penned = (s, b) => fauna(s).list.filter(a => a.pen === b.id && a.st === "pen");
const pensOf = (s, nat) => s.buildings.filter(b => b.nation === nat.id && b.type === "ranch" && !b.broken);
const free = (s, x, y) => { const n = s.world.n; if (x < 1 || y < 1 || x >= n - 1 || y >= n - 1) return false; const i = y * n + x; return s.bgrid[i] < 0 && passable(s.world.tile[i]); };

function add(F, sp, x, y, age, hx, hy) { const a = { id: F.next++, sp, x: x + 0.5, y: y + 0.5, age, st: "wild", hx, hy, by: 0, pen: -1 }; F.list.push(a); return a; }
// ฝูงใหม่ของชนิด sp ใกล้เมืองของ nat: สุ่มจุดในวงแหวนรอบเมืองหลวงที่พื้นเหมาะกับชนิดนั้น
function spawnHerd(s, F, sp, nat) {
  const S = SPECIES[sp], ok = LAND[S.land], n = s.world.n;
  for (let k = 0; k < 60; k++) {
    const r = FAUNA.away[0] + Math.floor(rnd(F) * (FAUNA.away[1] - FAUNA.away[0] + 1)), side = Math.floor(rnd(F) * 4), d = Math.floor(rnd(F) * (2 * r + 1)) - r;
    const x = nat.cx + (side === 0 ? d : side === 1 ? d : side === 2 ? -r : r), y = nat.cy + (side === 0 ? -r : side === 1 ? r : d);
    if (!free(s, x, y) || !ok(s.world.tile[y * n + x])) continue;
    if (s.nations.some(o => hyp(o.cx - x, o.cy - y) < FAUNA.away[0] - 1)) continue;      // ไม่เกิดกลางเมืองใคร
    let made = 0;
    for (let j = 0; j < 12 && made < S.size; j++) { const ax = x + Math.floor(rnd(F) * 5) - 2, ay = y + Math.floor(rnd(F) * 5) - 2; if (free(s, ax, ay)) { add(F, sp, ax, ay, FAUNA.youngDays + Math.floor(rnd(F) * 6), x, y); made++; } }
    return made;
  }
  return 0;
}
// โลกใหม่หรือเซฟเก่าที่ยังไม่มีสัตว์: ปล่อยฝูงป่ารอบทุกเมือง
function populate(s, F) {
  F.cap0 = {};
  for (const sp of SP_KEYS) { let k = 0; for (const nat of s.nations) for (let h = 0; h < SPECIES[sp].herds; h++) k += spawnHerd(s, F, sp, nat); F.cap0[sp] = k; }
}

/* ---------- ทุก 20 นาที: สัตว์ป่าเดินหากิน · สัตว์ที่ถูกจูงตามคน · คืนสัตว์ที่คนจองทิ้ง ---------- */
const BUSY = { go: 1, work: 1, return: 1 };
export function stepFauna(s) {
  const F = s.realm.fauna; if (!F || !F.list.length) return;
  let who = null;
  for (const a of F.list) {
    if (a.st === "pen") continue;
    if (a.st === "wild") {
      if (rnd(F) >= 0.35) continue;
      const dx = Math.floor(rnd(F) * 3) - 1, dy = Math.floor(rnd(F) * 3) - 1, x = Math.floor(a.x) + dx, y = Math.floor(a.y) + dy;
      if ((dx || dy) && Math.abs(x - a.hx) <= FAUNA.roam && Math.abs(y - a.hy) <= FAUNA.roam && free(s, x, y)) { a.x = x + 0.5; a.y = y + 0.5; }
      continue;
    }
    if (!who) { who = new Map(); for (const p of s.people) if (p.alive && p.ani) who.set(p.id, p); }
    const p = who.get(a.by);
    if (!p || p.ani !== a.id || !BUSY[p.state] || (p.job !== "herd" && p.job !== "hunt")) { a.st = "wild"; a.by = 0; a.pen = -1; a.hx = Math.floor(a.x); a.hy = Math.floor(a.y); continue; }      // คนจองเลิกกลางทาง: กลับเป็นสัตว์ป่าตรงที่ยืนอยู่
    if (a.st === "led") { a.x = p.x; a.y = p.y; }
  }
}
// สัตว์ที่ถูกจูงขยับตามคนทุกนาที (ให้ภาพเดินตามติดกัน)
export function leadStep(s, p) { const F = s.realm.fauna; if (!F) return; const a = F.list.find(q => q.id === p.ani); if (a && a.st === "led") { a.x = p.x; a.y = p.y; } }

/* ---------- งานของชาวเมือง ---------- */
const nearCap = (nat, a) => hyp(a.x - nat.cx - 0.5, a.y - nat.cy - 0.5) <= FAUNA.reach;
// คอกที่รับสัตว์ชนิด sp ได้อีก (ว่างชนิดหรือชนิดเดียวกัน และยังไม่เต็ม นับตัวที่กำลังถูกจูงมาด้วย)
function penFor(s, nat, sp, F) {
  for (const b of pensOf(s, nat)) {
    if (b.sp && b.sp !== sp) continue;
    let k = 0; for (const a of F.list) if (a.pen === b.id) k++;
    if (k < penCap(b)) return b;
  }
  return null;
}
export function wantHerd(s, nat) {
  if ((nat.herdNo || 0) > s.t || (nat.jc.herd || 0) >= 1 + Math.floor(nat.pop / FAUNA.herders)) return false;
  return s.buildings.some(b => b.nation === nat.id && b.type === "ranch" && !b.broken);
}
export function wantHunt(s, nat) {
  if ((nat.huntNo || 0) > s.t || PATHS[nat.id].eat <= 0 || nat.foodDays >= FAUNA.huntFood) return false;
  return (nat.jc.hunt || 0) < 1 + Math.floor(nat.pop / FAUNA.hunters);
}
function nearest(F, p, ok) { let best = null, bd = 1e9; for (const a of F.list) { if (a.st !== "wild" || !ok(a)) continue; const d = hyp(a.x - p.x, a.y - p.y); if (d < bd) { bd = d; best = a; } } return best; }
function claim(s, api, p, a, job) {
  const n = s.world.n;
  if (!api.goTo(s, p, Math.floor(a.y) * n + Math.floor(a.x), "go", 4000)) return false;
  api.setJob(s, p, job); p.ani = a.id; p.rate = 1; a.st = "held"; a.by = p.id;
  return true;
}
/** ต้อนสัตว์: ไปหาสัตว์ป่าที่ใกล้ที่สุดซึ่งมีคอกรับได้ */
export function herdJob(s, api, p, nat) {
  const F = fauna(s), room = {};
  const a = nearest(F, p, q => nearCap(nat, q) && (room[q.sp] !== undefined ? room[q.sp] : (room[q.sp] = !!penFor(s, nat, q.sp, F))));
  if (!a || !claim(s, api, p, a, "herd")) { nat.herdNo = s.t + FAUNA.retry; return false; }
  const b = penFor(s, nat, a.sp, F); a.pen = b.id; if (!b.sp) b.sp = a.sp;      // จองที่ในคอกไว้ก่อน คนอื่นจะไม่ต้อนมาเกิน
  return true;
}
/** ล่าสัตว์: เหลือแต่ละชนิดในป่าใกล้เมืองไว้อย่างน้อย huntKeep ตัว */
export function huntJob(s, api, p, nat) {
  const F = fauna(s), cnt = {};
  for (const a of F.list) if (a.st !== "pen" && nearCap(nat, a)) cnt[a.sp] = (cnt[a.sp] || 0) + 1;
  const a = nearest(F, p, q => nearCap(nat, q) && cnt[q.sp] > FAUNA.huntKeep && !isYoung(q));
  if (!a || !claim(s, api, p, a, "hunt")) { nat.huntNo = s.t + FAUNA.retry; return false; }
  return true;
}
/** ทำงานกับสัตว์เสร็จหนึ่งรอบ (เรียกจาก finishWork): คืน true ถ้าจัดการสถานะของคนเองแล้ว */
export function faunaDone(s, api, p) {
  const F = fauna(s), a = F.list.find(q => q.id === p.ani), nat = s.nations[p.nation], n = s.world.n;
  if (!a || a.by !== p.id) { p.ani = 0; return false; }
  if (p.job === "hunt") {
    F.list.splice(F.list.indexOf(a), 1); p.ani = 0;
    p.carry = { kind: "food", amt: SPECIES[a.sp].meat };
    return false;                                   // เดินกลับไปส่งเนื้อด้วยทางปกติของของที่แบก
  }
  const b = s.buildings[a.pen];
  if (!b || b.type !== "ranch" || b.broken || b.nation !== nat.id) { a.st = "wild"; a.by = 0; a.pen = -1; p.ani = 0; return false; }
  a.st = "led";
  const dx = b.x, dy = b.y;
  let to = -1; for (const [ox, oy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (free(s, dx + ox, dy + oy)) { to = (dy + oy) * n + dx + ox; break; }
  if (to < 0 || !api.goTo(s, p, to, "return", 4000)) { a.st = "wild"; a.by = 0; a.pen = -1; p.ani = 0; return false; }
  return true;
}
/** จูงสัตว์มาถึงคอกแล้ว (เรียกตอนเดินกลับถึงที่หมาย) */
export function penArrive(s, api, p) {
  const F = fauna(s), a = F.list.find(q => q.id === p.ani), nat = s.nations[p.nation]; p.ani = 0;
  if (!a || a.st !== "led") return;
  const b = s.buildings[a.pen];
  if (!b || b.type !== "ranch" || b.broken) { a.st = "wild"; a.by = 0; a.pen = -1; a.hx = Math.floor(a.x); a.hy = Math.floor(a.y); return; }
  a.st = "pen"; a.by = 0; a.x = b.x + 0.5; a.y = b.y + 0.5; b.sp = a.sp;
  if (nat.player) api.logEvent(s, nat.id, `ต้อน${SPECIES[a.sp].name}เข้าคอกแล้ว (${penned(s, b).length}/${penCap(b)})`);
}

/* ---------- ทุกวัน ---------- */
export function dailyFauna(s, api) {
  const F = fauna(s);
  if (!F.cap0) populate(s, F);
  for (const a of F.list) a.age++;
  const gone = new Set();
  for (const a of F.list) if (a.st === "pen") { const b = s.buildings[a.pen]; if (!b || b.type !== "ranch" || b.broken) { a.st = "wild"; a.pen = -1; a.hx = Math.floor(a.x); a.hy = Math.floor(a.y); } }      // คอกพังหรือถูกรื้อ: สัตว์หลุดออกไป
  for (const nat of s.nations) {
    const market = s.buildings.some(b => b.nation === nat.id && b.type === "market" && !b.broken);
    for (const b of pensOf(s, nat)) {
      const In = penned(s, b);
      if (!In.length) { if (!F.list.some(a => a.pen === b.id)) b.sp = undefined; continue; }
      const S = SPECIES[b.sp] || SPECIES[In[0].sp], grown = In.filter(a => !isYoung(a));
      if (S.food) nat.food += S.food * grown.length;
      if (S.gold && market) { nat.gold += S.gold * grown.length; if (nat.today) nat.today.trade = (nat.today.trade || 0) + S.gold * grown.length; }
      let room = penCap(b) - In.length;
      if (room <= 0 && !S.ride) {                     // เต็มคอก: ตัวแก่สุดกลายเป็นเนื้อ (ม้าไม่เชือด เก็บไว้ขี่)
        let old = null; for (const a of grown) if (!old || a.age > old.age || (a.age === old.age && a.id < old.id)) old = a;
        if (old) { gone.add(old.id); nat.food += S.meat; room++; }
      }
      let born = 0;
      for (let k = 0; k < Math.floor(grown.length / 2) && room > 0; k++) {
        if (rnd(F) >= S.breed) continue;
        for (let j = 0; j < S.litter && room > 0; j++, room--, born++) { const y = add(F, In[0].sp, b.x, b.y, 0, b.x, b.y); y.st = "pen"; y.pen = b.id; }
      }
      if (born && nat.player) api.logEvent(s, nat.id, `${S.young}เกิดในคอก ${born} ตัว`);
    }
  }
  if (gone.size) F.list = F.list.filter(a => !gone.has(a.id));
  // ม้าในคอกน้อยกว่าคนขี่ (คอกพัง ม้าหลุด): คนที่ขี่ทีหลังต้องลงจากหลังม้า · ดินแดนม้าไม่ต้องใช้ม้าจากคอก
  for (const nat of s.nations) {
    if (nat.horseLand) continue;
    let left = horsesOf(s, nat), off = 0;
    for (const p of s.people) if (p.alive && p.nation === nat.id && p.mount) { if (left > 0) left--; else { p.mount = 0; off++; } }
    if (off && nat.player) api.logEvent(s, nat.id, `ม้าในคอกไม่พอ นักสู้ ${off} คนต้องลงเดิน`);
  }
  // สัตว์ป่าออกลูก · ชนิดที่หมดไปมีโอกาสกลับมา
  for (const sp of SP_KEYS) {
    const S = SPECIES[sp], wild = F.list.filter(a => a.sp === sp && a.st !== "pen");
    if (!wild.length) { if (rnd(F) < FAUNA.back) { const live = s.nations.filter(o => !o.dormant); if (live.length) spawnHerd(s, F, sp, live[Math.floor(rnd(F) * live.length)]); } continue; }
    let room = Math.floor((F.cap0[sp] || 0) * FAUNA.wildCap) - wild.length;
    const grown = wild.filter(a => !isYoung(a) && a.st === "wild");
    for (let k = 0; k < Math.floor(grown.length / 2) && room > 0; k++) {
      if (rnd(F) >= S.breed * 0.5) continue;
      const m = grown[k * 2]; add(F, sp, Math.floor(m.x), Math.floor(m.y), 0, m.hx, m.hy); room--;
    }
  }
}
/** ม้าโตแล้วในคอกของประเทศ (ขี่ได้ตัวละคน) */
export function horsesOf(s, nat) { const F = s.realm.fauna; if (!F) return 0; let n = 0; for (const a of F.list) if (a.st === "pen" && a.sp === "horse" && !isYoung(a)) { const b = s.buildings[a.pen]; if (b && b.nation === nat.id) n++; } return n; }
/** สรุปสำหรับหน้าจอ: สัตว์ในคอกของประเทศ และสัตว์ป่าใกล้เมือง */
export function faunaStats(s, nat) {
  const F = s.realm.fauna, out = { pens: [], wild: {}, horses: 0 }; if (!F) return out;
  for (const b of pensOf(s, nat)) { const In = penned(s, b); out.pens.push({ id: b.id, sp: b.sp, n: In.length, young: In.filter(isYoung).length, cap: penCap(b) }); if (b.sp === "horse") out.horses += In.filter(a => !isYoung(a)).length; }
  for (const a of F.list) if (a.st !== "pen" && nearCap(nat, a)) out.wild[a.sp] = (out.wild[a.sp] || 0) + 1;
  return out;
}
