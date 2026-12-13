// อีเวนต์ตามนาฬิกาจริง (เวลาไทย) ฝั่งผู้กล้า: คืนจันทร์เลือด · พ่อค้าลึกลับ
// ทั้งสองอย่างคิดจากนาฬิกาของเครื่องเอง ไม่ต้องผ่านเซิร์ฟเวอร์ (ผลอยู่ที่การล่าและกระเป๋าของแต่ละคน)
import { weekNow } from "./weekly.js";
import { hash } from "./world.js";
import { SHOP_TYPES, V_N, makeGear } from "./gear.js";

const TH = 7 * 3600e3;
const th = now => { const T = now + TH; return { wd: new Date(T).getUTCDay(), m: Math.floor((T % 864e5) / 6e4), d: Math.floor(T / 864e5) }; };
const at = (d, m) => d * 864e5 + m * 6e4 - TH;          // วันที่ d (เวลาไทย) นาทีที่ m → ms จริง

/* ---------- คืนจันทร์เลือด: ทุกวันเสาร์ 21:00–22:00 ---------- */
export const BM = { hp: 1.5, dmg: 1.5, xp: 2, mat: 2, relic: 0.03, wd: 6, from: 21 * 60, to: 22 * 60 };
export const bmOn = now => { const t = th(now); return t.wd === BM.wd && t.m >= BM.from && t.m < BM.to; };
export const bmEnd = now => at(th(now).d, BM.to);
export function bmNext(now) { const t = th(now); for (let k = 0; k < 8; k++) { const d = t.d + k; if (new Date(d * 864e5).getUTCDay() === BM.wd && at(d, BM.from) > now) return at(d, BM.from); } return 0; }

/* ---------- พ่อค้าลึกลับ: ศุกร์ 18:00 ถึงอาทิตย์ 24:00 · ของ 4 ชิ้นสุ่มแรงค์ A–S ต่อสัปดาห์ · ซื้อได้คนละ 1 ชิ้นต่อช่อง ---------- */
export const MM = { n: 4, price: [0, 0, 0, 0, 3000, 8000], gems: 20, sP: 0.35 };
export const mmOn = now => { const t = th(now); return (t.wd === 5 && t.m >= 18 * 60) || t.wd === 6 || t.wd === 0; };
export const mmWeek = now => weekNow(now);
export function mmEnd(now) { const t = th(now); const left = (7 - t.wd) % 7; return at(t.d + left + 1, 0); }   // เที่ยงคืนหลังวันอาทิตย์
export function mmNext(now) { const t = th(now); for (let k = 0; k < 8; k++) { const d = t.d + k; if (new Date(d * 864e5).getUTCDay() === 5 && at(d, 18 * 60) > now) return at(d, 18 * 60); } return 0; }
export function mmStock(w) {                              // ของประจำสัปดาห์ w: ทุกเครื่องเห็นชุดเดียวกัน
  const out = [];
  for (let i = 0; i < MM.n; i++) {
    const r = k => hash(w * 31 + i, 9091, k);
    out.push({ ty: SHOP_TYPES[Math.floor(r(1) * SHOP_TYPES.length)], v: Math.floor(r(2) * V_N), q: r(3) < MM.sP ? 5 : 4 });
  }
  return out;
}
export const mmBought = (h, w) => (h.mm && h.mm.w === w ? h.mm.b : 0);
export function mmMark(h, w, i) { const b = mmBought(h, w); h.mm = { w, b: b | (1 << i) }; }
export const fmtLeft = ms => { const m = Math.max(0, Math.ceil(ms / 6e4)); return m >= 60 ? `${Math.floor(m / 60)} ชม. ${m % 60} นาที` : `${m} นาที`; };
export function mmGear(id, w, i, lvl) {                 // ของจริงที่ได้ = ตัวอย่างที่โชว์ (สุ่มตายตัวจากสัปดาห์ ช่อง และเลเวลตอนซื้อ)
  const S = mmStock(w)[i]; let k = 0; const it = makeGear(() => hash(w * 131 + i, 4243 + lvl, ++k), id, S.ty, S.q, lvl, 4, S.v); delete it.set; return it;
}
