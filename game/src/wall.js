// กำแพงเมืองอัตโนมัติ (แนวคิดจาก gonna5 town wall): วางแนวรั้วสี่เหลี่ยมรอบเขตที่สร้างแล้ว เว้นประตูตรงทางเดิน ถนน และกลางทุกด้าน
// - ทุกวัน ประเทศที่เปิด nat.wallAuto (หรือประเทศ AI ระดับเมืองตั้งแต่ WALL.aiLevel) วางไซต์รั้วทีละไม่กี่ช่องเท่าที่หินพอ
// - เมืองโตจนอาคารเลยแนว: วางแนวใหม่กว้างขึ้น พอแนวใหม่ครบแล้วรื้อแนวเก่า (คืนของเต็ม)
// - แนวรั้วผ่านป่า: ถางป่าช่องนั้นทิ้ง แนวจะได้ไม่มีช่องโหว่ (น้ำ ภูเขา ขวางเองอยู่แล้ว · หิมะกับหนองน้ำปักรั้วได้)
// - รั้วที่วางเองพังแล้วซ่อมเองทุกวัน (ฟรี เหมือนกดซ่อม)
// สถานะ: nat.wallP = { r: รัศมีแนวปัจจุบัน, old: รัศมีแนวเก่าที่รอรื้อ, done: แจ้งข่าวว่าครบแล้ว } · รั้วที่ระบบวางมี b.auto = 1
import { BUILD } from "./config.js";
import { passable, T } from "./world.js";
import { terr } from "./terr.js";
import { clv } from "./realm.js";
import { onPath } from "./paths.js";
import { onRoad } from "./civic.js";
import { siteBlocked } from "./treasury.js";

export const WALL = {
  margin: 2,      // แนวรั้วห่างจากอาคารที่อยู่นอกสุดเท่านี้
  min: 10,        // รัศมีแนวเล็กสุด (ตอนเป็นหมู่บ้านเล็ก ๆ ก็ล้อมที่ว่างไว้ขยายด้วย)
  grow: 3,        // อาคารเลยแนวเดิมเกินนี้ จึงวางแนวใหม่
  open: 6,        // ไซต์รั้วที่ยังสร้างไม่เสร็จพร้อมกันได้ไม่เกินนี้
  reserve: 30,    // เหลือหินไว้อย่างน้อยเท่านี้ ไม่ใช้จนหมด
  aiLevel: 3,     // ประเทศที่ไม่มีผู้เล่น สร้างกำแพงเองเมื่อถึงระดับเมืองนี้
};
const FENCE = k => k === "palisade" || k === "gate";
export const wallOn = nat => nat.wallAuto !== undefined ? !!nat.wallAuto : !nat.player && clv(nat) >= WALL.aiLevel;
// รัศมีใหญ่สุดที่มุมแนวยังอยู่ในเขตแดน
export const wallMax = nat => Math.floor(terr(nat) * 0.7) - 1;
const cheb = (b, nat) => Math.max(Math.abs(b.x - nat.cx), Math.abs(b.y - nat.cy));

/** รัศมีแนวที่ควรเป็น: ครอบอาคารทุกหลังในเขตเมืองหลวง + margin */
export function wallWant(s, nat) {
  const lim = terr(nat); let r = 0;
  for (const b of s.buildings) {
    if (b.nation !== nat.id || b.gone || b.type === "gone" || FENCE(b.kind || b.type) || b.kind === "town") continue;
    const d = cheb(b, nat); if (d <= lim && d > r) r = d;
  }
  return Math.max(WALL.min, Math.min(wallMax(nat), r + WALL.margin));
}
/** ช่องบนแนวรัศมี r เรียงรอบวง · ช่องประตู = กลางแต่ละด้าน หรือมีทางเดิน/ถนนผ่าน */
export function ring(s, nat, r) {
  const n = s.world.n, out = [];
  const push = (x, y) => { if (x < 1 || y < 1 || x >= n - 1 || y >= n - 1) return; const i = y * n + x; out.push({ i, x, y, gate: x === nat.cx || y === nat.cy || onPath(s, i) || onRoad(s, i) }); };
  for (let x = nat.cx - r; x < nat.cx + r; x++) push(x, nat.cy - r);
  for (let y = nat.cy - r; y < nat.cy + r; y++) push(nat.cx + r, y);
  for (let x = nat.cx + r; x > nat.cx - r; x--) push(x, nat.cy + r);
  for (let y = nat.cy + r; y > nat.cy - r; y--) push(nat.cx - r, y);
  return out;
}
// ช่องนี้ต้องมีรั้วไหม: 0 = ไม่ต้อง (พื้นสร้างไม่ได้ อาคารอื่นทับ เขตคนอื่น) · 1 = มีแล้ว · 2 = ยังขาด
function need(s, nat, c, inTerritory) {
  const q = s.bgrid[c.i];
  if (q >= 0) { const b = s.buildings[q]; return b.nation === nat.id && FENCE(b.kind || b.type) ? 1 : 0; }
  if (!passable(s.world.tile[c.i])) return 0;          // น้ำ ภูเขา ขวางเองอยู่แล้ว · ป่าถางทิ้งตอนวางไซต์ · หิมะ หนองน้ำ ปักรั้วได้
  if (s.nations.some(o => o.id !== nat.id && !o.dormant && inTerritory(s, o, c.x, c.y))) return 0;
  return 2;
}
/** สรุปแนวปัจจุบัน: ช่องที่ต้องมี มีแล้ว ยังขาด (ใช้ทั้งในตัวจำลองและหน้าจอ) */
export function wallState(s, nat, inTerritory) {
  const W = nat.wallP; if (!W || !W.r) return null;
  let have = 0, miss = 0;
  for (const c of ring(s, nat, W.r)) { const k = need(s, nat, c, inTerritory); if (k === 1) have++; else if (k === 2) miss++; }
  return { r: W.r, have, miss };
}

/** ทุกวัน */
export function dailyWall(s, api, startSite, mend) {
  const n = s.world.n;
  for (const nat of s.nations) {
    if (nat.dormant || !nat.capital || !wallOn(nat)) continue;
    const W = nat.wallP || (nat.wallP = { r: 0 }), want = wallWant(s, nat);
    for (const b of s.buildings) if (b.auto && b.nation === nat.id && b.broken) mend(s, nat, b);       // รั้วที่วางเองพัง: ซ่อมเอง
    const cells = W.r ? ring(s, nat, W.r) : [];
    let miss = 0; for (const c of cells) if (need(s, nat, c, api.inTerritory) === 2) miss++;
    if (!W.r || (want >= W.r + WALL.grow && !miss)) {             // แนวแรก หรือเมืองโตเลยแนวเดิม (แนวเดิมครบแล้ว)
      if (W.r && want > W.r) { W.old = W.r; delete W.done; }
      W.r = Math.max(W.r, want);
      continue;                                                    // เริ่มวางพรุ่งนี้
    }
    let open = 0;
    for (const b of s.buildings) if (b.auto && b.nation === nat.id && b.type === "site") open++;
    for (const c of cells) {
      if (open >= WALL.open) break;
      if (need(s, nat, c, api.inTerritory) !== 2 || siteBlocked(s, nat, c.i)) continue;      // ช่องที่เพิ่งยกเลิกไซต์ค้าง ข้ามไปก่อน
      const k = c.gate ? "gate" : "palisade", d = BUILD[k];
      if ((nat.stone || 0) - (d.stone || 0) < WALL.reserve || nat.wood < d.wood || (nat.gold || 0) < (d.gold || 0)) break;
      nat.wood -= d.wood; nat.stone -= d.stone || 0; nat.gold -= d.gold || 0;
      if (s.world.tile[c.i] === T.FOREST) { s.world.tile[c.i] = T.GRASS; s.dirty.push(c.i); }      // ถางป่าเปิดแนวรั้ว
      startSite(s, nat, k, c.x, c.y).auto = 1; open++; miss--;
    }
    if (!miss && !open && !W.done) {
      W.done = 1;
      if (nat.player) api.news(s, nat, "quest", `กำแพงเมืองล้อมรอบครบแล้ว (รัศมี ${W.r} ช่อง) สัตว์ประหลาดและทัพศัตรูต้องพังรั้วก่อนเข้าเมือง`, nat.cx, nat.cy - W.r, "กำแพงเมืองเสร็จ", "good");
      if (W.old) {                                                 // แนวใหม่ครบแล้ว รื้อแนวเก่าที่ระบบวาง (คืนของเต็ม)
        for (const b of s.buildings) if (b.auto && b.nation === nat.id && !b.gone && cheb(b, nat) === W.old && FENCE(b.kind || b.type)) {
          const d = BUILD[b.kind]; nat.wood += d.wood; nat.stone = (nat.stone || 0) + (d.stone || 0); nat.gold += d.gold || 0;
          b.type = "gone"; b.gone = true; s.bgrid[b.y * n + b.x] = -1;
        }
        delete W.old;
      }
    }
  }
}
