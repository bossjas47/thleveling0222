// เมนูผู้ดูแล (ไว้ทดสอบ): เปิดได้เฉพาะโหมดเล่นคนเดียว และต้องมี ?admin=1 ใน URL · ห้องออนไลน์ของเพื่อนเปิดไม่ได้
import { GATE_T } from "./peril.js";
import * as HN from "./hunter.js";
export function initAdmin(C) {
  if (!new URLSearchParams(location.search).get("admin")) return;
  const el = (t, css, txt) => { const e = document.createElement(t); if (css) e.style.cssText = css; if (txt) e.textContent = txt; return e; };
  const tab = el("button", "position:fixed;left:4px;top:50%;z-index:99;background:#7a1020;color:#fff;border:1px solid #f66;border-radius:6px;padding:4px 6px;font:600 11px system-ui", "ADMIN");
  const box = el("div", "position:fixed;left:4px;top:8px;bottom:8px;width:230px;z-index:99;display:none;overflow:auto;background:rgba(18,10,12,.96);border:1px solid #f66;border-radius:8px;padding:6px;color:#fdd;font:12px system-ui,'Noto Sans Thai',sans-serif");
  document.body.append(tab, box);
  const solo = () => !C.net(); let god = 0;
  const row = (title, items) => { box.appendChild(el("div", "margin:6px 0 2px;color:#f99;font-weight:600", title)); const r = el("div", "display:flex;flex-wrap:wrap;gap:4px"); box.appendChild(r);
    for (const [t, fn] of items) { const b = el("button", "background:#2a1418;color:#fdd;border:1px solid #844;border-radius:5px;padding:4px 7px;font:12px system-ui", t); b.onclick = () => { if (!solo()) return C.toast("เมนูผู้ดูแลใช้ได้เฉพาะโหมดเล่นคนเดียว", "bad"); fn(); draw(); }; r.appendChild(b); } };
  const hero = () => C.act.hero, need = fn => () => (hero() ? fn(hero(), C.act.bag) : C.toast("ต้องเข้าร่างผู้กล้าก่อน", "bad"));
  const setLv = L => need((p, B) => { p.lvl = L; p.xp = 0; const h = HN.H(B); h.lvls = Math.max(h.lvls || 0, L - 1); C.full(p); C.save(); C.toast(`เลเวล ${L}`, "good"); });
  function draw() {
    box.textContent = ""; const x = el("button", "float:right;background:none;border:0;color:#f99;font:16px system-ui", "✕"); x.onclick = () => { box.style.display = "none"; tab.style.display = ""; }; box.appendChild(x);
    box.appendChild(el("div", "font-weight:700;color:#fff", "เมนูผู้ดูแล (ทดสอบ)"));
    box.appendChild(el("div", "color:#caa", solo() ? `ความเร็วโลก ×${C.getSpeed()} · วัน ${Math.floor(C.sim().t / C.DAY) + 1}${god ? " · อมตะ" : ""}` : "ออนไลน์อยู่: ใช้ไม่ได้"));
    row("ความเร็วโลก", [0, 1, 5, 20, 60, 200].map(k => [k ? `×${k}` : "หยุด", () => C.setSpeed(k)]));
    row("เลเวลผู้กล้า", [1, 15, 30, 50, 80, 110, 150].map(L => [`Lv ${L}`, setLv(L)]));
    row("ทองและของ", [["ทอง +100,000", need((p, B) => { B.gold += 1e5; C.save(); })], ["ทอง +10 ล้าน", need((p, B) => { B.gold += 1e7; C.save(); })], ["คลังเมือง +5,000", () => { C.sim().nations[C.me()].gold += 5000; }],
      ["หินมานา +100 ทุกแรงค์", need((p, B) => { B.ms = (B.ms || [0, 0, 0, 0, 0, 0]).map(n => n + 100); C.save(); })], ["แต้มสถานะ +30", need((p, B) => { const h = HN.H(B); h.bonus = (h.bonus || 0) + 30; C.save(); })]]);
    row("ร่างผู้กล้า", [["เลือดมานาเต็ม", need(p => C.full(p))], [god ? "ปิดอมตะ" : "เปิดอมตะ", () => { god = !god; }], ["ฆ่ามอนทั้งหมดในเกต", () => { for (const m of C.act.monsters || []) if (m.hp > 0 && !m.inst) m.hp = 1; }]]);
    row("เปิดเกตข้างตัว (เข้าได้เลย)", GATE_T.map((g, r) => ["EDCBAS"[r], need(p => { const G = { id: 9e5 + Math.floor(Math.random() * 9e4), x: Math.floor(p.x), y: Math.floor(p.y), rank: r, lv: g.lv[0] + Math.floor((g.lv[1] - g.lv[0]) / 2), until: C.sim().t + 9e9 }; C.gate(G); })]).concat(GATE_T.map((g, r) => ["EDCBAS"[r] + " แดง", need(p => C.gate({ id: 9e5 + Math.floor(Math.random() * 9e4), x: Math.floor(p.x), y: Math.floor(p.y), rank: r, red: 1, lv: g.lv[1], until: C.sim().t + 9e9 }))])));
  }
  tab.onclick = () => { box.style.display = "block"; tab.style.display = "none"; draw(); };
  setInterval(() => { if (god && solo() && hero()) C.full(hero()); if (box.style.display === "block" && !box.matches(":hover")) draw(); }, 500);
}
