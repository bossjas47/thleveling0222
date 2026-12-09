// ฤดูกาล: ทุก 4 สัปดาห์จริง (เริ่มพร้อมกิจกรรมโลกรายสัปดาห์) จัดอันดับผู้เล่นตามแต้มสมาคมที่ได้เพิ่มในฤดูกาลนั้น
// จบฤดูกาลแล้วเก็บผลไว้ให้รับรางวัล (ฉายา กรอบรูป พาหนะพิเศษสำหรับอันดับ 1) · ของเดิมไม่หาย ไม่รีเซ็ตเลเวล
// เซิร์ฟเวอร์เป็นคนเริ่มฤดูกาลใหม่ด้วยคำสั่ง ssStart (เครื่องเล่นคนเดียวเริ่มเอง)
import { WEEK_MS, WEEK_EPOCH, weekNow } from "./weekly.js";

export const SS_WEEKS = 4;
export const seasonNow = now => Math.floor(weekNow(now) / SS_WEEKS);
export const seasonEnd = n => WEEK_EPOCH + (n + 1) * SS_WEEKS * WEEK_MS;
export const SS_BASE = 38;                                 // ฤดูกาลแรกของเกม (ธ.ค. 2026) แสดงเป็นฤดูกาล 1
export const ssLabel = n => Math.max(1, n - SS_BASE + 1);
export const FRAMES = ["", "#ffd24a", "#c8d4e4", "#d88a4a"];   // กรอบรูปอันดับ 1/2/3
export const SS_REWARD = [
  { gold: 30000, gems: 40, sp: 3, title: "ราชันย์แห่งฤดูกาล", mount: "sswolf", text: "ทอง 30,000 · อัญมณี 40 · แต้มสกิล 3 · ฉายา · กรอบทอง · พาหนะหมาป่าสุริยัน" },
  { gold: 18000, gems: 25, sp: 2, title: "ขุนพลแห่งฤดูกาล", text: "ทอง 18,000 · อัญมณี 25 · แต้มสกิล 2 · ฉายา · กรอบเงิน" },
  { gold: 10000, gems: 15, sp: 1, title: "ยอดนักล่าแห่งฤดูกาล", text: "ทอง 10,000 · อัญมณี 15 · แต้มสกิล 1 · ฉายา · กรอบทองแดง" },
  { gold: 3000, gems: 5, text: "ทอง 3,000 · อัญมณี 5 (ทุกคนที่ได้แต้มในฤดูกาล)" },
];
export const ssOf = s => (s.realm && s.realm.ss) || null;
// อันดับ: [{ id, pts }] เรียงมากไปน้อย เฉพาะคนที่ได้แต้ม
export const ssRank = c => (c ? c.pts.map((p, id) => ({ id, pts: p || 0 })).filter(r => r.pts > 0).sort((a, b) => b.pts - a.pts || a.id - b.id) : []);

export function seasonStart(s, n, news) {
  const R = s.realm; if (!R || !Number.isInteger(n)) return { ok: false };
  const c = R.ss; if (c && c.n >= n) return { ok: true, n: c.n };
  const N = s.nations.length;
  if (c) {
    const top = ssRank(c); R.ssPrev = { n: c.n, rank: top.map(r => r.id), pts: c.pts.slice(), got: new Array(N).fill(0) };
    const names = top.slice(0, 3).map((r, i) => `${i + 1}. ${s.nations[r.id].name} (${r.pts})`).join(" · ");
    for (const q of s.nations) if (q.player) news(s, q, "quest", `จบฤดูกาล ${ssLabel(c.n)}! ${names || "ไม่มีผู้ได้แต้ม"} · รับรางวัลได้ที่หน้าอันดับ`, q.cx, q.cy, `จบฤดูกาล ${ssLabel(c.n)}`, "good");
  }
  R.ss = { n, pts: new Array(N).fill(0), base: s.nations.map(q => (q.hunter ? q.hunter.rep : -1)) };
  for (const q of s.nations) if (q.player) news(s, q, "quest", `เริ่มฤดูกาล ${ssLabel(n)} · แข่งเก็บแต้มสมาคม 4 สัปดาห์ อันดับ 1–3 ได้ฉายา กรอบรูป และอันดับ 1 ได้พาหนะพิเศษ`, q.cx, q.cy, `ฤดูกาล ${ssLabel(n)}`, "good");
  return { ok: true, n };
}
// เรียกเมื่อผู้เล่นประกาศแต้มสมาคม: แต้มฤดูกาล = แต้มที่เพิ่มขึ้นนับจากต้นฤดูกาล
export function seasonRep(s, nat, rep) {
  const c = ssOf(s); if (!c) return;
  if (!(c.base[nat.id] >= 0) || rep < c.base[nat.id]) c.base[nat.id] = rep;
  c.pts[nat.id] = Math.max(c.pts[nat.id] || 0, rep - c.base[nat.id]);
}
// ลำดับที่ (0..2) หรือ 3 = ผู้ร่วม · -1 = ไม่มีสิทธิ์
export const ssPlace = (w, id) => { if (!w || !(w.pts[id] > 0)) return -1; const i = w.rank.indexOf(id); return i >= 0 && i < 3 ? i : 3; };

export function seasonCommand(s, nat, cmd) {
  if (cmd.type !== "ssClaim") return null;
  const w = s.realm && s.realm.ssPrev, pl = ssPlace(w, nat.id);
  if (pl < 0) return { ok: false, error: "ไม่มีรางวัลฤดูกาลให้รับ" };
  if (w.got[nat.id]) return { ok: false, error: "รับรางวัลฤดูกาลนี้แล้ว" };
  w.got[nat.id] = 1;
  return { ok: true, n: w.n, place: pl, gold: SS_REWARD[pl].gold };
}
