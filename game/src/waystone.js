// ศิลาเดินทาง: แท่นหินโบราณกระจายทั่วแผนที่ (คำนวณจากแผนที่ล้วน ทุกเครื่องและเซิร์ฟเวอร์ได้ตำแหน่งเดียวกัน ไม่ต้องเซฟ)
// ผู้กล้าเดินผ่านใกล้ ๆ = ค้นพบ (จำไว้ในกระเป๋า) · ยืนที่ศิลาแล้ววาร์ปไปศิลาที่ค้นพบแล้ว หรือกลับเมืองหลวงของตัวเอง
import { passable, hash } from "./world.js";
import { hyp, dsin, dcos } from "./dmath.js";

export const WS_CELL = 230, WS_FIND = 4, WS_USE = 3, WS_CD = 30, WS_SAFE = 10;   // ระยะห่างตาราง · รัศมีค้นพบ · รัศมียืนใช้ · พักวาร์ป (วิ) · ห้ามวาร์ปถ้ามีศัตรูในรัศมีนี้
const NAMES = ["ศิลาอรุณ", "ศิลาสายลม", "ศิลาจันทรา", "ศิลาดาวเหนือ", "ศิลาธารา", "ศิลาพนา", "ศิลาผาสูง", "ศิลาทะเลทราย", "ศิลาหิมะ", "ศิลาสนธยา", "ศิลาเพลิง", "ศิลาอัมพร", "ศิลามรกต", "ศิลานิลกาฬ", "ศิลาทองคำ", "ศิลาเงินยวง", "ศิลาหมอก", "ศิลาสายฟ้า", "ศิลาธุลี", "ศิลาวารี", "ศิลาบูรพา", "ศิลาประจิม", "ศิลาอุดร", "ศิลาทักษิณ", "ศิลากลางทวีป", "ศิลาโบราณ", "ศิลาเทพ", "ศิลาราชัน", "ศิลาวิญญาณ", "ศิลาแสงทอง", "ศิลาเงา", "ศิลาคีรี", "ศิลาสมุทร", "ศิลาพฤกษา", "ศิลานภา", "ศิลาดารา"];
const cache = new WeakMap();

// ใช้พื้นตอนสร้างโลก (w.base) ไม่ให้ตำแหน่งเปลี่ยนตามการขุดภูเขา/ตัดป่า · ศิลาละ 1 แท่นต่อช่องตาราง: เริ่มที่จุดสุ่มในช่อง แล้วหาพื้นที่เดินได้ (ไม่ใช่น้ำ ไม่ใช่ภูเขา) ที่ใกล้ที่สุด · ช่องที่เป็นทะเลล้วนไม่มีศิลา
export function waystones(w) {
  let L = cache.get(w); if (L) return L;
  L = []; const T0 = w.base || w.tile, n = w.n, cells = Math.max(1, Math.floor(n / WS_CELL)), sz = n / cells;
  for (let cy = 0; cy < cells; cy++) for (let cx = 0; cx < cells; cx++) {
    const x0 = Math.floor(cx * sz + sz * (0.3 + 0.4 * hash(cx, cy, 7101))), y0 = Math.floor(cy * sz + sz * (0.3 + 0.4 * hash(cx, cy, 7102)));
    let best = null;
    for (let r = 0; r < sz * 0.4 && !best; r += 2) for (let k = 0; k < 16 && !best; k++) {
      const x = Math.round(x0 + dcos(k * 0.3927) * r), y = Math.round(y0 + dsin(k * 0.3927) * r);
      if (x < 6 || y < 6 || x >= n - 6 || y >= n - 6) continue;
      let ok = true; for (let dy = -1; dy <= 1 && ok; dy++) for (let dx = -1; dx <= 1; dx++) if (!passable(T0[(y + dy) * n + x + dx])) { ok = false; break; }
      if (ok) best = { x, y };
    }
    if (best) L.push({ id: L.length + 1, x: best.x, y: best.y, name: NAMES[L.length % NAMES.length] });
  }
  cache.set(w, L); return L;
}
export const wsById = (w, id) => waystones(w).find(q => q.id === id) || null;
export const wsNear = (w, x, y, r) => waystones(w).find(q => hyp(q.x + 0.5 - x, q.y + 0.5 - y) < r) || null;
// วาร์ป: ต้องยืนที่ศิลา (หรือ cap = เมืองหลวงตัวเอง ให้กลับได้จากศิลาไหนก็ได้) · ไม่มีศัตรูใกล้ · ไม่อยู่ในถ้ำ · พัก WS_CD วินาที
// a = สถานะฉากต่อสู้ (action.js) · to = { id } ศิลา หรือ { id: 0, x, y } เมืองหลวง · คืน true = ไปแล้ว · ข้อความ = ไปไม่ได้
export function wsWarp(a, w, to, now) {
  const p = a.hero; if (!p || p.hp <= 0) return "ไม่มีร่าง";
  if (a.cave) return "ใช้ในถ้ำหรือเกตไม่ได้";
  const here = wsNear(w, p.x, p.y, WS_USE); if (!here) return "ต้องยืนที่ศิลาเดินทาง";
  if ((a.wsAt || 0) > now) return `ศิลายังไม่พร้อม รออีก ${Math.ceil(a.wsAt - now)} วินาที`;
  if (a.monsters.some(m => m.pvp && hyp(m.x - p.x, m.y - p.y) < WS_SAFE)) return "มีผู้เล่นศัตรูอยู่ใกล้ วาร์ปไม่ได้";      // ผู้เล่นศัตรูหรือทหารอัญเชิญของเขา (พันธมิตรไม่อยู่ในรายการนี้)
  if (a.monsters.some(m => !m.pvp && m.hp > 0 && hyp(m.x - p.x, m.y - p.y) < WS_SAFE)) return "มีศัตรูอยู่ใกล้ วาร์ปไม่ได้";
  const st = to.id ? wsById(w, to.id) : to; if (!st || st === here) return "ไม่มีศิลาปลายทาง";
  const x = st.x + 0.5, y = st.y + (to.id ? 1.6 : 0.5);
  a.events.push({ type: "dark", x: p.x, y: p.y, size: 2 });
  p.x = x; p.y = y; for (const u of a.allies || []) { u.x = x + (a.rand() - 0.5) * 2; u.y = y + 0.5 + (a.rand() - 0.5) * 2; }
  a.wsAt = now + WS_CD; a.wp = { id: to.id || 0, until: now + 3 };
  a.events.push({ type: "dark", x, y, size: 2.5 }); if (a.onWarp) a.onWarp(); return true;
}
