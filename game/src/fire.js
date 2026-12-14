// ไฟลามและซากอาคาร (แนวคิดจาก gonna5 src/rules/events.js)
// อาคารไม้ที่ติดไฟจะลุกแรงขึ้นเรื่อย ๆ ลามไปอาคารไม้ข้าง ๆ และไหม้จนเหลือแต่ซากถ้าดับไม่ทัน
// ชาวบ้านแถวนั้นวิ่งมาช่วยกันสาดน้ำดับ (ตื่นมาช่วยตอนกลางคืนด้วย) · ฝนและหิมะทำให้ไฟไม่โตและลามยาก
// พายุมีฟ้าผ่าให้ไฟไหม้บ่อยขึ้น · ซาก = อาคารพัง (b.broken) ที่มี b.ruin = "fire" ซ่อมฟรีแบบอาคารพังอื่น
// หน่วยเวลาเป็นติ๊ก (1 ติ๊ก = 1 นาทีเกม) · เก็บรายการอาคารที่ไหม้อยู่ใน s.realm.fires
import { CFG } from "./config.js";
import { skyOf, isWet } from "./climate.js";

const DAY = CFG.DAY;
export const FIRE = {
  flammable: { house: 1, store: 1, market: 1, farm: 1, bakery: 1, healer: 1, tavern: 1, sawmill: 1, workshop: 1, camp: 1, ranch: 1, stable: 1 },
  hp: 12, max: 20, grow: 20,       // ถังน้ำที่ต้องใช้ดับ · ไฟโตขึ้น 1 ทุก GROW ติ๊ก สูงสุด MAX
  burn: 240,                       // ติ๊กจนไหม้วอดเป็นซาก (4 ชั่วโมงเกม)
  spread: 0.18, spreadEvery: 30,   // โอกาสลามไปอาคารไม้แต่ละหลังที่อยู่ใกล้ ทุก SPREADEVERY ติ๊ก
  near: 3, gap: 0.5,               // ใกล้ = ห่างไม่เกิน NEAR ช่อง · ห่าง NEAR ช่องพอดี (คนละแปลง) โอกาส × GAP
  damp: 0.3,                       // ฝนหรือหิมะ: โอกาสลาม × เท่านี้ และไฟไม่โต
  crew: 4, perHp: 3, reach: 14,    // คนดับไฟ CREW + 1 ต่อความแรง PERHP มาจากในระยะ REACH ช่อง
  bucket: 6,                       // ติ๊กต่อการสาดน้ำหนึ่งถัง
  lightning: 0.03, storm: 6,       // โอกาสฟ้าผ่าต่อวันของเมืองที่มีคน 12+ · วันพายุ × STORM
};
const fires = s => s.realm.fires || (s.realm.fires = []);
export const isFlammable = b => !!FIRE.flammable[b.type] && !b.broken && !b.gone;

/** จุดไฟที่อาคาร b (ไม่ทำอะไรถ้าไหม้อยู่แล้ว ไม่ใช่อาคารไม้ หรือเป็นของสายไฟ) */
export function startFire(s, b) {
  if (b.fire || !isFlammable(b) || b.nation === 5) return false;
  b.fire = { hp: FIRE.hp, burn: FIRE.burn };
  fires(s).push(b.id);
  return true;
}

const NAME = { house: "บ้าน", store: "โกดัง", market: "ตลาด", farm: "ไร่", bakery: "โรงอบขนมปัง", healer: "กระท่อมหมอ", tavern: "โรงเตี๊ยม", sawmill: "โรงเลื่อย", workshop: "โรงช่าง", camp: "ค่าย", ranch: "คอกสัตว์", stable: "คอกม้า" };
export const fireName = b => NAME[b.type] || "อาคาร";

/** ทุกติ๊ก: ไฟโต ลาม เรียกคนมาดับ ไหม้วอด */
export function stepFires(s, api) {
  const F = fires(s); if (!F.length) return;
  const n = s.world.n;
  for (let k = F.length - 1; k >= 0; k--) {
    const b = s.buildings[F[k]], f = b && b.fire;
    if (!f || b.broken || b.gone) { if (b) delete b.fire; F.splice(k, 1); continue; }
    const nat = s.nations[b.nation], wet = isWet(skyOf(s, b.nation));
    f.burn--;
    if (!wet && (s.t + b.id) % FIRE.grow === 0 && f.hp < FIRE.max) f.hp++;
    if ((s.t + b.id) % 10 === 0) callCrew(s, api, b);
    if ((s.t + b.id) % FIRE.spreadEvery === 0) {
      const p = FIRE.spread * (wet ? FIRE.damp : 1);
      for (let y = b.y - FIRE.near; y <= b.y + FIRE.near; y++) for (let x = b.x - FIRE.near; x <= b.x + FIRE.near; x++) {
        if (x < 0 || y < 0 || x >= n || y >= n) continue;
        const j = s.bgrid[y * n + x]; if (j < 0 || j === b.id) continue;
        const o = s.buildings[j], d = Math.max(Math.abs(x - b.x), Math.abs(y - b.y));
        if (!o.fire && isFlammable(o) && api.rand(s) < p * (d >= FIRE.near ? FIRE.gap : 1) && startFire(s, o))
          api.news(s, s.nations[o.nation], "fire", `ไฟลามไปถึง${fireName(o)}! ชาวบ้านกำลังช่วยกันดับ`, o.x, o.y, "ไฟลาม", "bad");
      }
    }
    if (f.burn <= 0) {
      delete b.fire; F.splice(k, 1);
      api.wreck(s, nat, b); b.ruin = "fire";
      api.news(s, nat, "fire", `${fireName(b)}ถูกไฟไหม้วอดเหลือแต่ซาก (กดซ่อมฟรีได้)`, b.x, b.y, "ไฟไหม้วอด", "bad");
    }
  }
}

// คนที่ดับไฟอยู่ที่อาคาร b
const crewOf = (s, b) => { let k = 0; for (const p of s.people) if (p.alive && p.state === "fire" && p.fireB === b.id) k++; return k; };

/** เรียกชาวบ้านผู้ใหญ่ที่ใกล้ที่สุดมาช่วยดับไฟให้พอกับความแรงของไฟ */
function callCrew(s, api, b) {
  const want = FIRE.crew + Math.floor(b.fire.hp / FIRE.perHp), on = crewOf(s, b);
  if (on >= want) return;
  const n = s.world.n, ti = b.y * n + b.x, cand = [];
  for (const p of s.people) {
    if (!p.alive || p.nation !== b.nation || p.controlled || p.undead || p.atk || p.state === "fire" || p.state === "flee" || p.aboard) continue;
    if (api.ageYears(s, p) < CFG.ADULT_AGE) continue;
    const d = Math.max(Math.abs(p.x - b.x), Math.abs(p.y - b.y)); if (d > FIRE.reach) continue;
    cand.push([d, p]);
  }
  cand.sort((a, c) => a[0] - c[0] || a[1].id - c[1].id);
  for (const [, p] of cand.slice(0, want - on)) {
    api.release(s, p); p.wait = 0;
    if (api.goTo(s, p, ti, "fire", 4000)) p.fireB = b.id; else p.state = "idle";
  }
}

/** ชาวบ้านสถานะ "fire": วิ่งไปที่อาคาร แล้วสาดน้ำทีละถังจนไฟดับ */
export function stepFirefighter(s, api, p) {
  const b = s.buildings[p.fireB];
  if (!b || !b.fire) { p.state = "idle"; p.fireB = -1; p.path = null; return; }
  if (p.path && p.pi < p.path.length && Math.max(Math.abs(p.x - b.x - 0.5), Math.abs(p.y - b.y - 0.5)) > 1.2) { api.follow(s, p, 1.4); return; }
  p.path = null;
  if ((s.t + p.id) % FIRE.bucket !== 0) return;
  b.fire.hp--;
  if (b.fire.hp > 0) return;
  delete b.fire;
  for (const q of s.people) if (q.state === "fire" && q.fireB === b.id) { q.state = "idle"; q.fireB = -1; q.path = null; }
  api.news(s, s.nations[b.nation], "fire", `ชาวบ้านช่วยกันดับไฟที่${fireName(b)}ได้ทัน`, b.x, b.y, "ดับไฟสำเร็จ", "good");
}

/** ขึ้นวันใหม่: ทอยฟ้าผ่า (วันพายุบ่อยขึ้น) · เวลาที่ฟ้าผ่าเก็บใน nat.fireAt */
export function dailyFire(s, api) {
  for (const nat of s.nations) {
    if (nat.dormant || nat.pop < 12 || nat.id === 5) continue;
    const sky = skyOf(s, nat.id), storm = sky === "storm" || sky === "blizzard";
    if (api.rand(s) < FIRE.lightning * (storm ? FIRE.storm : 1)) nat.fireAt = s.t + Math.floor(api.rand(s) * DAY);
  }
}

/** ทุกชั่วโมง: ถึงเวลาฟ้าผ่าก็จุดไฟที่อาคารไม้สักหลัง */
export function hourlyFire(s, api) {
  for (const nat of s.nations) {
    if (!nat.fireAt || s.t < nat.fireAt) continue;
    nat.fireAt = 0;
    const wood = s.buildings.filter(b => b.nation === nat.id && isFlammable(b) && !b.fire);
    if (!wood.length) continue;
    const b = wood[Math.floor(api.rand(s) * wood.length)];
    if (startFire(s, b)) api.news(s, nat, "fire", `ฟ้าผ่าลง${fireName(b)} ไฟกำลังลุก!`, b.x, b.y, "ฟ้าผ่า ไฟไหม้", "bad");
  }
}
