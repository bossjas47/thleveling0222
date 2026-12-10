// กำแพงและประตูแบบวางเป็นช่อง: ขวางสัตว์ประหลาด กองทัพ และคนของประเทศอื่น · ประตูเปิดให้พันธมิตรผ่าน
import { allied } from "./society.js";

export const FENCE_HP = { palisade: 300, gate: 200 };
export const isFence = t => t === "palisade" || t === "gate";
// คืนกำแพงที่ขวางผู้เดินของประเทศ nation (−1 = สัตว์ประหลาด) บนช่อง i หรือ null
export function fenceAt(s, i, nation) {
  const q = s.bgrid[i]; if (q < 0) return null;
  const b = s.buildings[q]; if (!b || !isFence(b.type) || b.broken || b.nation === nation) return null;      // รั้วที่พังแล้วเดินผ่านได้
  if (b.type === "gate" && nation >= 0 && allied(s, b.nation, nation)) return null;
  if (b.type === "palisade" && nation >= 0) { const e = s.nations[nation].eng; if (e && e.ladder > 0) { e.ladder = Math.max(0, e.ladder - 0.05); return null; } }      // บันไดพาด: ปีนข้ามรั้วไม้ได้
  return b;
}
export function batter(s, b, dmg) {
  b.hp = (b.hp === undefined ? FENCE_HP[b.type] * (b.lv || 1) : b.hp) - dmg;
  s.events.push({ type: "clash", x: b.x + 0.5, y: b.y + 0.5 });
  if (b.hp > 0) return false;
  b.broken = 1; b.hp = 0; s.events.push({ type: "fire", x: b.x, y: b.y });      // พังแต่ไม่หายจากแผนที่ เดินผ่านได้จนกว่าเจ้าของกดซ่อม (ฟรี)
  return true;
}
