// โรคระบาดรายคน: ติดจากคนใกล้ตัว (บ้านเดียวกัน ที่ทำงาน ยืนใกล้กัน) แทนการสุ่มคนตายทั้งเมือง
// สถานะต่อคน (ช่องเดิมของเซฟเก่าไม่มี = ไม่ติดเชื้อ):
//   p.inc  = ฟักเชื้อจนถึงเวลานี้ (ยังทำงานปกติ แพร่ได้บ้าง)
//   p.sick = ป่วยจนถึงเวลานี้ (ช่องเดิมที่ทั้งเกมใช้: ป่วยแล้วพักอยู่บ้าน ทำงานช้าลง) · p.plg = 1 ถ้าที่ป่วยอยู่คือโรคระบาด
//   p.imm  = หายแล้วมีภูมิจนถึงเวลานี้
// nat.plague ยังเป็นเวลาสิ้นสุดเหมือนเดิม แต่คำนวณจากคนที่ติดเชื้ออยู่จริง (มีคนติด = ระบาดอยู่) · nat.plgN = จำนวนผู้ติดเชื้อ
// ใครก็ตามที่ตั้ง nat.plague เอง (เซฟเก่า เหตุการณ์ คำสาป ลามจากประเทศข้างเคียง) จะได้ผู้ป่วยรายแรกในรอบตรวจถัดไป
// ใช้แค่ + − × ÷ และ Math.floor: ผลต้องตรงกันทุกเครื่อง
import { CFG, PATHS } from "./config.js";
import { knows } from "./realm.js";

const DAY = CFG.DAY;
export const PLAGUE = {
  every: 30,              // ตรวจการแพร่ทุกครึ่งชั่วโมงเกม (ไม่ใช่ทุกนาที)
  cell: 4,                // ช่องตาราง 4×4 ช่องแผนที่: คนในช่องเดียวกันนับว่าใกล้กัน
  inc: [1, 2],            // วันฟักเชื้อ
  days: [3, 5],           // วันป่วย
  immune: 12,             // วันมีภูมิหลังหาย
  beta: 0.004,            // โอกาสติดต่อการตรวจหนึ่งครั้ง ต่อผู้ป่วยหนึ่งคนที่อยู่ใกล้ (วันละ 48 ครั้ง)
  home: 0.004,            // บวกเพิ่มต่อผู้ป่วยหนึ่งคนในบ้านเดียวกัน
  incW: 0.4,              // คนที่ยังฟักเชื้อแพร่ได้เท่านี้ของคนป่วย
  cross: 0.3,             // คนต่างประเทศที่มาอยู่ใกล้ (พ่อค้า ทหาร คนเมืองข้างเคียง) แพร่ข้ามแดนได้เท่านี้
  quar: 0.35,             // กักโรค: การแพร่ในเมืองเหลือเท่านี้ และไม่ติดข้ามแดน
  healer: [1, 0.7, 0.5],  // กระท่อมหมอขั้น 2 ขึ้นไป 0 / 1 / 2+ แห่ง
  temple: 0.8, med: 0.7, tech: 0.85, hungry: 1.5,
  season: [1, 0.8, 1, 1.4],      // ใบไม้ผลิ ร้อน ใบไม้ร่วง หนาว
  death: 0.04,            // โอกาสตายต่อวันระหว่างป่วย (คูณ nat.plagueK จากการกักโรค/หมอ, มียาครึ่งหนึ่ง, คนแก่ 2 เท่า)
  elder: 50, caravan: 0.15,
};
const per = PLAGUE.every / DAY;                    // ส่วนของวันต่อการตรวจหนึ่งครั้ง

const immuneNation = id => id === 3 || !(PATHS[id] && PATHS[id].eat > 0);   // ชาวแมลงไม่ติดโรค · ชาวเงาไม่กินไม่ป่วย
const plagueSick = (s, p) => p.plg && p.sick > s.t;
export const infected = (s, p) => p.alive && (p.inc > s.t || plagueSick(s, p));
const canCatch = (s, p) => p.alive && !p.undead && !p.controlled && !immuneNation(p.nation) && !(p.inc > s.t) && !p.plg && !(p.imm > s.t);
const span = (s, api, r) => (r[0] + (r[1] - r[0]) * api.rand(s)) * DAY;
const built = (s, nat, type, lv) => { let k = 0; for (const b of s.buildings) if (b.nation === nat.id && b.type === type && !b.broken && (b.lv || 1) >= lv) k++; return k; };

export function infect(s, api, p) { p.inc = s.t + Math.floor(span(s, api, PLAGUE.inc)); }

// ปล่อยเชื้อเข้าเมือง n คน (เหตุการณ์ คำสาป คาราวาน) คืนจำนวนที่ติดจริง
export function seedPlague(s, api, nat, n) {
  if (immuneNation(nat.id)) return 0;
  const c = s.people.filter(p => p.nation === nat.id && canCatch(s, p));
  let k = 0;
  for (; k < n && c.length; k++) { const i = Math.floor(api.rand(s) * c.length); infect(s, api, c[i]); c.splice(i, 1); }
  if (k) { nat.plague = Math.max(nat.plague || 0, s.t + PLAGUE.every + 1); nat.plgN = (nat.plgN || 0) + k; if (!nat.plgDead) nat.plgDead = 0; }
  return k;
}

// โอกาสติดต่อหนึ่งครั้งในเมืองนี้ (การกักโรค หมอ วิหาร ยา ความรู้การแพทย์ ฤดู)
export function spreadK(s, nat) {
  const season = Math.floor((Math.floor(s.t / DAY) % (CFG.DAYS_PER_SEASON * 4)) / CFG.DAYS_PER_SEASON);
  return (nat.quar ? PLAGUE.quar : 1) * PLAGUE.healer[Math.min(2, built(s, nat, "healer", 2))] * (built(s, nat, "temple", 1) ? PLAGUE.temple : 1)
    * (nat.med >= 1 ? PLAGUE.med : 1) * (knows(nat, "medicine") ? PLAGUE.tech : 1) * PLAGUE.season[season];
}

// เรียกทุก PLAGUE.every นาทีเกม
export function stepPlague(s, api) {
  const N = s.nations.length, any = new Array(N).fill(0);
  let busy = false;
  for (const p of s.people) if (p.alive && (p.inc > 0 || p.plg)) { busy = true; break; }
  for (const nat of s.nations) if (nat.plague > s.t || nat.plgN) busy = true;
  if (!busy) return;
  // 1) ฟักเชื้อครบ → ป่วย · ป่วยครบ → หายและมีภูมิ · ระหว่างป่วยอาจตาย
  const dead = new Array(N).fill(0);
  for (const p of s.people) {
    if (!p.alive) continue;
    const nat = s.nations[p.nation];
    if (p.inc > 0 && p.inc <= s.t) { p.inc = 0; p.plg = 1; p.sick = Math.max(p.sick || 0, s.t + Math.floor(span(s, api, PLAGUE.days))); }
    if (!p.plg) continue;
    if (!(p.sick > s.t)) { p.plg = 0; p.sick = 0; p.imm = s.t + PLAGUE.immune * DAY; continue; }
    if (nat.med >= 1) p.sick -= PLAGUE.every / 2;                        // มียา: หายเร็วขึ้นครึ่งเท่า
    const old = (s.t - p.born) / (DAY * CFG.DAYS_PER_SEASON * 4) >= PLAGUE.elder;
    const k = PLAGUE.death * per * (nat.plagueK === undefined ? 1 : nat.plagueK) * (nat.med >= 1 ? 0.5 : 1) * (old ? 2 : 1) * (p.hunger > 40 ? PLAGUE.hungry : 1);
    if (!p.controlled && nat.pop > 2 && api.rand(s) < k) { api.kill(s, p, "โรคระบาด"); dead[p.nation]++; nat.plgDead = (nat.plgDead || 0) + 1; }
  }
  // 2) ตารางคนแพร่เชื้อ: ช่องละ 4×4 แยกตามประเทศ · บ้านเดียวกัน
  const C = PLAGUE.cell, W = Math.floor(s.world.n / C) + 1, grid = new Map(), homes = new Map();
  for (const p of s.people) {
    if (!infected(s, p)) continue;
    any[p.nation]++;
    const w = plagueSick(s, p) ? 1 : PLAGUE.incW, key = Math.floor(p.y / C) * W + Math.floor(p.x / C);
    let g = grid.get(key); if (!g) { g = new Array(N).fill(0); grid.set(key, g); } g[p.nation] += w;
    if (p.home >= 0) homes.set(p.home, (homes.get(p.home) || 0) + w);
  }
  // 3) คนที่ยังไม่ติด: รับเชื้อจากคนในช่องเดียวกันและในบ้าน
  const K = s.nations.map(nat => spreadK(s, nat)), fresh = new Array(N).fill(0);
  if (grid.size) for (const p of s.people) {
    if (!canCatch(s, p)) continue;
    const g = grid.get(Math.floor(p.y / C) * W + Math.floor(p.x / C)), h = p.home >= 0 ? homes.get(p.home) || 0 : 0;
    if (!g && !h) continue;
    const me = s.nations[p.nation];
    let w = 0;
    if (g) for (let i = 0; i < N; i++) if (g[i]) w += i === p.nation ? g[i] : me.quar || s.nations[i].quar ? 0 : g[i] * PLAGUE.cross;
    const pr = Math.min(0.5, (PLAGUE.beta * w + PLAGUE.home * h) * K[p.nation] * (p.hunger > 40 ? PLAGUE.hungry : 1));
    if (pr > 0 && api.rand(s) < pr) { infect(s, api, p); fresh[p.nation]++; any[p.nation]++; }
  }
  // 4) สรุปรายประเทศ: nat.plague ตามจริง · ยาถูกใช้ระหว่างระบาด · ผู้ป่วยรายแรกเมื่อมีคนตั้งโรคไว้แต่ยังไม่มีใครติด
  for (const nat of s.nations) {
    if (!any[nat.id] && nat.plague > s.t && !immuneNation(nat.id) && !nat.plgN) any[nat.id] = seedPlague(s, api, nat, 1);
    let end = 0, sick = 0;
    if (any[nat.id]) for (const p of s.people) {
      if (p.nation !== nat.id || !infected(s, p)) continue;
      end = Math.max(end, p.inc > s.t ? p.inc + 4 * DAY : p.sick);
    }
    for (const p of s.people) if (p.alive && p.nation === nat.id && p.sick > s.t && !p.undead) sick++;
    nat.sickCount = sick;
    if (any[nat.id]) {
      nat.plgN = any[nat.id]; nat.plague = Math.max(end, s.t + PLAGUE.every + 1);
      if (nat.med >= 1 && s.t % 180 < PLAGUE.every) nat.med -= 1;              // ยาวันละ 8 ขวดระหว่างระบาด
      if (fresh[nat.id] >= 3 && api.rand(s) < 0.25) api.news(s, nat, "plague", `โรคระบาดลาม ติดเชื้อเพิ่ม ${fresh[nat.id]} คน (ติดเชื้ออยู่ ${any[nat.id]})`, nat.cx, nat.cy, "โรคระบาดลาม", "bad");
    } else if (nat.plague || nat.plgN) {
      const d = nat.plgDead || 0; nat.plague = 0; nat.plgN = 0; nat.plgDead = 0;
      if (!immuneNation(nat.id)) api.news(s, nat, "plague", `โรคระบาดสงบลงแล้ว${d ? ` เสียชีวิต ${d} คน` : ""} ผู้หายป่วยมีภูมิ ${PLAGUE.immune} วัน`, nat.cx, nat.cy, "โรคระบาดสงบ", "good");
    }
  }
}

// คาราวานจากเมืองที่มีโรคไปถึงปลายทาง: บางครั้งพาเชื้อติดไปด้วย
export function caravanPlague(s, api, from, to) {
  if (from === to || !(from.plgN > 0) || from.quar || to.quar || to.plgN || immuneNation(to.id)) return;
  if (api.rand(s) < PLAGUE.caravan && seedPlague(s, api, to, 1)) api.news(s, to, "plague", `คาราวานจาก${from.name}พาโรคระบาดเข้าเมือง`, to.cx, to.cy, "โรคระบาดแพร่มาถึง", "bad");
}
