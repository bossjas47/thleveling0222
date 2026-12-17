// หน้าภาพรวมเมืองแบบ gonna5 (src/ui/ui.js overview): ธงประจำประเทศ ชื่อเมืองกับแถบความคืบหน้าสู่ขั้นถัดไป
// แล้วตารางช่องเล็ก ๆ ไอคอนซ้าย ตัวเลขชิดขวา ชื่อเต็มอยู่ใน tooltip (แตะช่องบนมือถือ = ขึ้นข้อความบอกชื่อ)
// สร้าง DOM ครั้งเดียวตอนเปิดแท็บ จากนั้น cityViewUpdate เปลี่ยนเฉพาะตัวเลขที่ต่างจากเดิม ไม่วาดแผงใหม่
// ฝั่งหน้าจออย่างเดียว อ่านค่าจากตัวจำลอง ไม่แก้อะไรในเกม
import { CFG, PATHS, BUILD, RULER } from "./config.js";
import { CITY, clv, cityGoals, rulerRank, troopCap, terr } from "./realm.js";
import { TAXES } from "./treasury.js";
import { ic, iconURL } from "./icons.js";
import { crestUrl } from "./sysui.js";

const num = v => { v = Math.floor(v); return Math.abs(v) < 10000 ? String(v) : (v / 1000).toFixed(Math.abs(v) < 100000 ? 1 : 0) + "k"; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// นับตายและเกิด "วันนี้" จากยอดสะสมของประเทศ: จดยอดตอนขึ้นวันใหม่ไว้เทียบ (เรียก cityDayTrack เรื่อย ๆ แม้ไม่ได้เปิดแผง)
let day = { nat: -1, d: -1, died: 0, born: 0 };
export function cityDayTrack(sim, nat) {
  const d = Math.floor(sim.t / CFG.DAY), died = nat.deaths || 0, born = nat.births || 0;
  if (day.nat !== nat.id || day.d !== d || died < day.died || born < day.born) day = { nat: nat.id, d, died, born };
  return day;
}

// ตัวเลขทั้งหมดของหน้า คิดรอบเดียวต่อการอัปเดต
function stats(sim, nat, adult) {
  const S = { house: 0, site: 0, market: 0, miner: 0, farmB: 0, idle: 0, sleep: 0, sitePct: -1 };
  for (const b of sim.buildings) {
    if (b.nation !== nat.id) continue;
    if (b.type === "house") S.house++; else if (b.type === "market") S.market++; else if (b.type === "farm") S.farmB++;
    else if (b.type === "site") { S.site++; const need = (BUILD[b.kind] || {}).work || 0, p = need > 0 ? Math.floor((b.progress || 0) / need * 100) : -1; if (p > S.sitePct) S.sitePct = Math.min(99, p); }
    if ((b.type === "quarry" || b.type === "mine") && b.worker) S.miner++;
  }
  for (const p of sim.people) if (p.alive && p.nation === nat.id && !p.undead && adult(p)) { if (p.state === "sleep") S.sleep++; else if (!p.job) S.idle++; }
  const goals = cityGoals(sim, nat), L = clv(nat), next = CITY[L];
  S.pct = next && goals.length ? Math.round(goals.reduce((a, g) => a + Math.min(1, g.cur / (g.goal || 1)), 0) / goals.length * 100) : 100;
  S.goal = next ? `เป้าหมาย: เลื่อนเป็น${next.name} · ${goals.some(g => !g.done) ? "ยังขาด " + goals.filter(g => !g.done).map(g => `${g.desc.replace(/ \d+( \S+)?$/, "")} ${g.cur}/${g.goal}`).join(" · ") : "ครบแล้ว กดเลื่อนขั้นได้"}` : "ระดับสูงสุดแล้ว";
  S.level = CITY[L - 1].name; S.cap = troopCap(sim, nat);
  const T = cityDayTrack(sim, nat); S.diedToday = (nat.deaths || 0) - T.died; S.bornToday = (nat.births || 0) - T.born;
  return S;
}

// ช่อง: [รหัส, ไอคอน, (nat, S, P) => [ค่า, ชื่อเต็มใน tooltip, "bad" ถ้าน่าห่วง, ไอคอนแทน, ข้อความเล็กข้างไอคอน]]
const MAIN = [
  ["pop", "pop", (n, S) => [`${n.pop}/${n.popCap}`, `ประชากร ${n.pop} คน · ที่อยู่อาศัยรองรับ ${n.popCap} คน · ผู้ใหญ่ ${n.adults} เด็ก ${Math.max(0, n.pop - n.adults)}`, n.pop >= n.popCap ? "warn" : ""]],
  ["house", "home", (n, S) => [S.house, `บ้าน ${S.house} หลัง · รองรับคนได้ ${n.popCap} คน (รวมเมืองหลวง)`]],
  ["troop", "troop", (n, S, P) => [S.cap ? `${n.troops}/${S.cap}` : n.troops, `${P.unit.name} ${n.troops}${S.cap ? ` · ค่ายรองรับ ${S.cap}` : " · ยังไม่มีค่ายประจำสาย"}`]],
  ["market", "g5:market", (n, S) => [S.market, S.market ? `ตลาด ${S.market} แห่ง` : "ยังไม่มีตลาด"]],
  ["food", "food", (n, S, P) => P.eat > 0 ? [num(n.food), `อาหาร ${Math.round(n.food)} · พอกิน ${n.foodDays.toFixed(1)} วัน${n.bread >= 1 ? ` · ขนมปัง ${Math.floor(n.bread)}` : ""}`, n.foodDays < 3 ? "bad" : "", "", `${Math.min(99, Math.floor(n.foodDays))} วัน`] : [num(n.food), "อาหาร · ชาวเผ่านี้ไม่ต้องกิน"]],
  ["wood", "wood", n => [num(n.wood), `ไม้ ${Math.floor(n.wood)}`]],
  ["stone", "stone", n => [num(n.stone), `หิน ${Math.floor(n.stone)}`]],
  ["gold", "gold", n => { const L = n.ledger, net = L ? Math.round(L.tax + L.upkeep) : 0; return [num(n.gold), `ทองในคลัง ${Math.floor(n.gold)}${L ? ` · ${net >= 0 ? "+" : ""}${net} ต่อวัน` : ""}`, n.gold < 5 && net < 0 ? "bad" : ""]; }],
  ["happy", "happy", n => [`${n.happy}%`, `ความสุขเฉลี่ย ${n.happy} จาก 100 · ต่ำกว่า 45 คือไม่มีความสุข`, n.happy < 35 ? "bad" : "", n.happy >= 60 ? "happy" : n.happy >= 45 ? "g5:neutral" : "sad"]],
  ["tax", "tax", n => { const t = TAXES[n.tax] || {}; return [t.name || "—", `ภาษี: ${t.name || "—"} · ${t.rate ?? 0} ทองต่อคน · ความสุข ${t.mood > 0 ? "+" : ""}${t.mood ?? 0}`]; }],
  ["land", "g5:land", n => [terr(n), `เขตแดน: รัศมี ${terr(n)} ช่องรอบเมืองหลวง · กว้างขึ้นเมื่อเลื่อนระดับเมือง`]],
  ["site", "g5:plan", (n, S) => [S.site ? (S.sitePct >= 0 && S.site === 1 ? `${S.sitePct}%` : S.site) : "—", S.site ? `กำลังสร้าง ${S.site} แห่ง` : "ไม่มีงานก่อสร้าง"]],
];
const JOBS = [
  ["jwood", "axe", n => [n.jc.wood || 0, "คนตัดไม้"]],
  ["jbuild", "build", n => [n.jc.build || 0, "คนก่อสร้าง"]],
  ["jfarm", "farm", (n, S) => [n.jc.farm || 0, `คนทำไร่ · ไร่ ${S.farmB} แปลง`]],
  ["jforage", "forage", n => [n.jc.forage || 0, "คนหาอาหาร"]],
  ["jmine", "g5:pick", (n, S) => [S.miner, "คนงานเหมืองหินและเหมืองเหล็ก"]],
  ["jpost", "post", (n, S) => [Math.max(0, (n.jc.post || 0) - S.miner), "คนประจำอาคาร (ตลาด โรงช่าง โรงหมอ ฯลฯ)"]],
  ["idle", "g5:idle", (n, S) => [S.idle, `ผู้ใหญ่ว่างงาน ${S.idle} คน${S.sleep ? ` · นอนหลับ ${S.sleep} คน` : ""}`]],
  ["child", "g5:child", (n, S) => [Math.max(0, n.pop - n.adults), `เด็ก (ยังไม่ทำงาน) · เกิดวันนี้ ${S.bornToday} · เกิดสะสม ${n.births || 0}`]],
  ["sick", "plague", n => [n.sickCount || 0, `คนป่วย ${n.sickCount || 0} คน${n.dry ? ` · ขาดน้ำ ${n.dry} คน` : ""}`, n.sickCount ? "bad" : ""]],
  ["died", "g5:died", (n, S) => [S.diedToday, `ตายวันนี้ ${S.diedToday} คน · ตายสะสม ${n.deaths || 0}`, S.diedToday ? "bad" : ""]],
];

// ชื่อสั้นใต้ตัวเลข (มือถือไม่มี tooltip ให้ชี้ดู · แตะช่องยังขึ้นคำอธิบายเต็มเหมือนเดิม)
const LBL = { pop: "ประชากร", house: "บ้าน", troop: "ทหาร", market: "ตลาด", food: "อาหาร", wood: "ไม้", stone: "หิน", gold: "ทอง", happy: "ความสุข", tax: "ภาษี", land: "เขตแดน", site: "ก่อสร้าง",
  jwood: "ตัดไม้", jbuild: "ช่างสร้าง", jfarm: "ทำไร่", jforage: "หาอาหาร", jmine: "เหมือง", jpost: "ประจำอาคาร", idle: "ว่างงาน", child: "เด็ก", sick: "ป่วย", died: "ตายวันนี้" };
/** สร้างหน้าภาพรวมเมือง · o = { adult(p) → เป็นผู้ใหญ่ไหม, go(tab, sub) เปิดแท็บอื่น, tip(text) แสดงข้อความสั้น } */
export function cityView(sim, nat, o) {
  const root = document.createElement("div"); root.className = "cvw";
  const cellHtml = ([id, icon]) => `<span class="cell" data-c="${id}">${ic(icon, 24)}<span class="cvt"><u>${LBL[id] || ""}<small></small></u><b></b></span></span>`;
  root.innerHTML = `<button class="cv-id" data-go="policy:quest"><span class="cv-ban" style="--c:${nat.color}"><span class="pole"></span><span class="flag"><span class="crest" style='background-image:${crestUrl(nat.id, "#15171b")}'></span></span></span><span class="cv-lvl"></span></button>
    <div class="cv-main"><button class="cv-name" data-go="policy:quest"><span class="nm">${esc(nat.name)}</span><span class="rk"></span><span class="goal">${ic("g5:arrow", 20)}<span class="cv-meter"><span class="fill"></span></span>${ic("crown", 20)}</span></button>
    <div class="cv-grid">${MAIN.map(cellHtml).join("")}</div></div>
    <div class="cv-side cv-grid">${JOBS.map(cellHtml).join("")}</div>`;
  root._o = o; root._cells = {}; root._last = {};
  for (const e of root.querySelectorAll(".cell")) root._cells[e.dataset.c] = { e, b: e.querySelector("b"), sm: e.querySelector("small"), img: e.querySelector("img") };
  root.onclick = ev => {
    const g = ev.target.closest("[data-go]"); if (g) { const [t, s] = g.dataset.go.split(":"); return o.go(t, s); }
    const c = ev.target.closest(".cell"); if (c && o.tip) o.tip(c.title);
  };
  cityViewUpdate(root, sim, nat);
  return root;
}
/** ใส่ตัวเลขล่าสุดลงช่อง แตะ DOM เฉพาะช่องที่ค่าเปลี่ยน */
export function cityViewUpdate(root, sim, nat) {
  const S = stats(sim, nat, root._o.adult), P = PATHS[nat.id], L = root._last;
  const set = (k, v, fn) => { if (L[k] !== v) { L[k] = v; fn(v); } };
  for (const [id, icon, fn] of [...MAIN, ...JOBS]) {
    const c = root._cells[id], [val, tip, cls = "", icon2 = "", sm = ""] = fn(nat, S, P);
    set(id + "v", String(val), v => { c.b.textContent = v; });
    set(id + "t", tip, v => { c.e.title = v; c.e.dataset.tip = v; });
    set(id + "c", cls, v => { c.e.className = "cell " + v; });
    set(id + "i", icon2 || icon, v => { c.img.src = iconURL(v); });
    set(id + "s", sm, v => { c.sm.textContent = v; });
  }
  set("lvl", S.level, v => { root.querySelector(".cv-lvl").textContent = v; });
  set("rk", RULER[rulerRank(nat)].name, v => { root.querySelector(".rk").textContent = v; });
  set("pct", S.pct, v => { root.querySelector(".cv-meter .fill").style.width = v + "%"; });
  set("goal", S.goal, v => { for (const e of root.querySelectorAll("[data-go]")) e.title = v; });
}
