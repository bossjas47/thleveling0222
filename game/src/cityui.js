// หน้าจอระดับเมืองและคำขอชาวเมือง: ฟังก์ชันคืนสตริง HTML ล้วน ๆ กับตัวรับการแตะปุ่ม (แยกจาก main.js ให้รวมโค้ดง่าย)
// H = ตัวช่วยวาดจาก main.js { ic, chip, tchip, meter } ไม่ส่งมาก็ใช้แบบไม่มีไอคอน (ใช้ในเทสบน Node ได้)
// ปุ่มในแผงมี data-cui: "go" = ไปหน้าที่ทำเป้าหมายนั้น (data-to = "แท็บ:หน้าย่อย") · "up" = เลื่อนระดับเมือง · "give" = ให้ของตามคำขอ (data-req, data-id) · "look" = ดูบนแผนที่ (data-x, data-y)
import { BUILD, RULER, WEAPONS } from "./config.js";
import { CITY, clv, cityName, cityGoals, giftText, rulerRank, terrOf } from "./realm.js";
import { townLimit } from "./frontier.js";
import { REQ_GOODS, REQ_RENOWN, REQ_GLAD, REQ_GLAD_DAYS, REQ_PER_DAY, REQ_DAYS, reqText, reqHint } from "./requests.js";

const BASE = {
  ic: () => "",
  chip: (icon, val, tip = "", cls = "") => `<span class="chip ${cls}"${tip ? ` title="${tip}"` : ""}>${val}</span>`,
  tchip: (text, cls = "") => `<span class="chip t ${cls}">${text}</span>`,
  meter: (v, max, cls = "") => `<span class="meter ${cls}"><i style="width:${Math.max(0, Math.min(100, v / (max || 1) * 100)).toFixed(1)}%"></i></span>`,
};
const helpers = H => ({ ...BASE, ...(H || {}) });
const card = (cls, head, text, extra = "") => `<div class="nw ${cls}"><div class="nh"><b>${head}</b></div>${text ? `<p class="nt">${text}</p>` : ""}${extra}</div>`;
const sec = (h, icon, title, chips = "") => `<div class="sec">${h.ic(icon, 20)}<span>${title}</span>${chips ? `<span class="chips">${chips}</span>` : ""}</div>`;
const button = (cls, label, data, why) => `<button class="${cls}" ${Object.entries(data).map(([k, v]) => `data-${k}="${v}"`).join(" ")}${why ? " disabled" : ""}>${label}${why ? `<small class="why">${why}</small>` : ""}</button>`;

/* ---------- ระดับเมือง ---------- */
// สิ่งที่ปลดล็อกเมื่อถึงยศ r (= ระดับเมือง − 1)
export function unlocksOf(r) {
  const out = [`ผู้ปกครองได้ยศ${RULER[r] ? RULER[r].name : ""}`];
  const bs = Object.keys(BUILD).filter(k => BUILD[k].rank === r).map(k => BUILD[k].name);
  if (bs.length) out.push(`สร้าง${bs.join(" ")}ได้`);
  if (r >= 1) out.push(`เขตแดนกว้างขึ้นเป็น ${terrOf(r + 1)} ช่อง`);
  if (r === 1) out.push("อัปเกรดสิ่งก่อสร้างได้");
  if (townLimit(r) > townLimit(r - 1)) out.push(`มีเมืองรองได้ ${townLimit(r)} แห่ง`);
  const w = WEAPONS.filter(x => x.rank === r).length; if (w && r > 0) out.push(`ตีอาวุธและของสวมใส่ขั้นใหม่ได้อีก ${w} แบบ`);
  return out;
}
export function cityLevelPanel(sim, nat, H) {
  const h = helpers(H), L = clv(nat), T = CITY[L - 1], N = CITY[L], goals = cityGoals(sim, nat), left = goals.filter(g => !g.done).length;
  let out = sec(h, "crown", `ระดับเมือง: ${T.name}`, `${h.tchip(`ขั้น ${L}/${CITY.length}`, "ok")}${h.chip("crown", RULER[rulerRank(nat)].name, "ยศผู้ปกครอง")}${h.chip("glory", nat.renown || 0, "บารมี")}`);
  out += `<p class="pinfo">ทำเป้าหมายของขั้นนี้ให้ครบแล้วกดเลื่อนขั้น เมืองใหญ่ขึ้น ยศสูงขึ้น ปลดล็อกสิ่งก่อสร้างและการอัปเกรด และได้ของขวัญ</p>`;
  out += `<div class="cost">${CITY.map((c, i) => h.tchip(`${i + 1 < L ? "✓ " : i + 1 === L ? "▶ " : ""}${c.name}`, i + 1 <= L ? "ok" : "")).join("")}</div>`;
  if (!N) return out + card("good", `${h.ic("crown")}เป็น${T.name}แล้ว ขั้นสูงสุด`, "บ้านเมืองยิ่งใหญ่ที่สุดในแผ่นดิน ทำคำขอชาวเมืองต่อไปเพื่อบารมีและความสุขของผู้คน");
  out += sec(h, "quest", `เป้าหมายสู่${N.name}`, h.tchip(`ครบ ${goals.length - left}/${goals.length}`, left ? "" : "ok"));
  for (const g of goals) out += card(g.done ? "good" : "", `${h.ic(g.done ? "ok" : "quest")}${g.desc}`, g.done ? "" : g.hint,
    `${h.meter(g.cur, g.goal, g.done ? "green" : "")}<div class="cost">${h.tchip(`${g.cur}/${g.goal}`, g.done ? "ok" : "")}</div>${!g.done && g.go ? button("", "ไปทำ", { cui: "go", to: g.go }, "") : ""}`);
  const gift = `${giftText(N.gift)} · บารมี +${N.renown}`;
  out += card(left ? "" : "good", `${h.ic("up")}เลื่อนเป็น${N.name}`, `ของขวัญ: ${gift}<br>ปลดล็อก: ${unlocksOf(L).join(" · ")}`,
    button("go", `เลื่อนขั้นเป็น${N.name}`, { cui: "up" }, left ? `ขาดอีก ${left} ข้อ` : ""));
  out += sec(h, "city", "ทุกขั้นของเมือง");
  CITY.forEach((c, i) => { if (i) out += card(i + 1 <= L ? "good" : "", `${i + 1 <= L ? h.ic("ok") : ""}ขั้น ${i + 1} ${c.name}`, unlocksOf(i).join(" · ")); });
  return out;
}
// ลายเซ็นของแผงระดับเมือง เปลี่ยนเมื่อไรจึงวาดใหม่
export const cityKey = (sim, nat) => `${clv(nat)}:${nat.renown || 0}:${nat.reqDone || 0}:${nat.feasts || 0}:${nat.pop}:${nat.happy}:${Object.keys(nat.tech || {}).length}:${sim.buildings.length}`;

/* ---------- คำขอชาวเมือง ---------- */
const KIND_IC = { well: "water", home: "home", build: "build", fest: "feast" };
function status(sim, nat, r) {
  if (r.done) return ["ทำให้แล้ว", "ok"];
  if (r.k === "goods") { const have = Math.floor(nat[r.g] || 0); return [`มี ${have}/${r.n}`, have >= r.n ? "ok" : "no"]; }
  if (r.k === "well") return ["ยังไม่มีบ่อน้ำใกล้บ้าน", "no"];
  if (r.k === "home") return ["ยังไม่มีบ้าน", "no"];
  if (r.k === "build") return [`ยังไม่มี${BUILD[r.b] ? BUILD[r.b].name : r.b}`, "no"];
  if (r.k === "fest") return ["ยังไม่ได้ฉลอง", "no"];
  return ["", ""];
}
export function requestsPanel(sim, nat, H) {
  const h = helpers(H), L = nat.reqs || [], open = L.filter(r => !r.done && sim.t < r.until).length;
  let out = sec(h, "quest", "คำขอชาวเมือง", `${h.tchip(`รอทำ ${open}`, open ? "" : "ok")}${h.chip("ok", nat.reqDone || 0, "ทำสำเร็จแล้วทั้งหมด")}`);
  out += `<p class="pinfo">ทุกเช้ามีคำขอใหม่ ${REQ_PER_DAY} ข้อจากชาวเมืองตัวจริง หมดเวลาใน ${REQ_DAYS} วัน · ทำสำเร็จแล้วคนนั้นมีความสุข +${REQ_GLAD} นาน ${REQ_GLAD_DAYS} วัน ได้ทองและบารมี และนับเป็นเป้าหมายระดับเมือง</p>`;
  if (!L.length) return out + `<div class="empty">ยังไม่มีคำขอ คำขอใหม่มาทุกเช้า</div>`;
  const order = L.map((r, i) => [r, i]).sort((a, b) => (a[0].done ? 1 : 0) - (b[0].done ? 1 : 0) || b[0].at - a[0].at || a[1] - b[1]);
  for (const [r, i] of order) {
    const [st, cls] = status(sim, nat, r), hrs = Math.max(0, Math.ceil((r.until - sim.t) / 60)), G = REQ_GOODS[r.g];
    const icon = r.k === "goods" ? r.g : KIND_IC[r.k] || "quest";
    let act = "";
    if (!r.done && r.k === "goods" && G) { const have = Math.floor(nat[r.g] || 0); act = button("go", `ให้${G.name} ${r.n}`, { cui: "give", req: i, id: r.id }, have < r.n ? `${G.name}ไม่พอ` : ""); }
    if (!r.done && (r.k === "well" || r.k === "home")) act += button("icon", h.ic("ping", 20) || "ดู", { cui: "look", x: r.x, y: r.y }, "");
    out += card(r.done ? "good" : "", `${h.ic(r.done ? "ok" : icon)}${reqText(r)}`, `${r.done ? `${r.name}ดีใจมาก อารมณ์ดีไปอีกหลายวัน` : reqHint(r)}${r.done ? "" : ` <small>เหลือ ${hrs} ชม.</small>`}`,
      `<div class="cost">${h.tchip(st, cls)}${h.chip("gold", `+${r.gold}`, "ทองตอบแทน")}${h.chip("glory", `+${REQ_RENOWN}`, "บารมี")}</div>${act}`);
  }
  return out;
}
// ลายเซ็นของแผงคำขอ
export const reqKey = nat => (nat.reqs || []).map(r => `${r.id}${r.done ? "d" : ""}${r.k === "goods" && (nat[r.g] || 0) >= r.n ? "+" : ""}`).join(",") + ":" + cityName(nat);

/* ---------- การแตะปุ่ม ---------- */
// act = { order(cmd, cb), done(r, okText), look(x, y) } จาก main.js · คืน true เมื่อเป็นปุ่มของแผงนี้
export function cityClick(e, me, act) {
  const b = e.target && e.target.closest && e.target.closest("[data-cui]"); if (!b || b.disabled) return false;
  const k = b.dataset.cui, done = act.done || (() => {});
  if (k === "up") act.order({ type: "cityUp", nation: me }, r => done(r, r.ok ? `บ้านเมืองเติบโตเป็น${r.name}แล้ว` : ""));
  else if (k === "give") act.order({ type: "reqGive", nation: me, req: Number(b.dataset.req), id: Number(b.dataset.id) }, r => done(r, r.ok ? `${r.name}ดีใจมาก ได้ทอง ${r.gold}` : ""));
  else if (k === "look" && act.look) act.look(Number(b.dataset.x), Number(b.dataset.y));
  else if (k === "go" && act.go) act.go(b.dataset.to);
  else return false;
  return true;
}
// วางแผงลงในหน้า: กล่องที่ไม่กินที่ (display: contents) ให้การ์ดเรียงต่อกับของเดิม แล้วรับการแตะปุ่มในกล่อง
export function cityMount(parent, html, me, act) {
  const d = document.createElement("div"); d.style.display = "contents"; d.innerHTML = html;
  d.onclick = e => cityClick(e, me, act);
  parent.appendChild(d); return d;
}
