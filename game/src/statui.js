// หน้าต่างสถานะ: ลงแต้มไว้ก่อน (สีฟ้า) ดูผลกับสกิลและความเร็วสด ๆ แล้วค่อยยืนยัน · สูตรอยู่ใน hunter.js
// ctx = { bag, h, cls, lvl, clsName, natName, speed, atkCd, skills(), mobs: [[ชื่อ, ความเร็ว]], dash(sp), save(), sfx(k), onClose() }
//   skills() → [{ n, t, ph, cd, mp, cat }] ค่าฐานก่อนคูณค่าสถานะ (cat: atk ตีปกติ · sum สกิลเรียก · buff · blast)
//   tab = แท็บที่เปิดก่อน ("tr" = ทักษะฝึกฝน) · trial(id) = เข้าบททดสอบ · wall() = เวลาจริงของเครื่อง (โควตาวันนี้)
import { STATS, MILES, MS_AT, eff, statFx, statLeft, addStats, reset, RESET_G, mods } from "./hunter.js";
import { TRAIN, TR_IDS, TR_Q, TR_OVER, TR_L3, trOf, trLv, trProg, trToday, trCanTrial, trReady, trLockText } from "./train.js";

const K = ["str", "vit", "agi", "int", "per"], SH = { str: "STR", vit: "VIT", agi: "AGI", int: "INT", per: "PER" };
const COL = { str: "#ff6b5a", vit: "#5bd48a", agi: "#3fe0c5", int: "#a98bff", per: "#ffb44a" };
// แนะนำตามอาชีพ: สัดส่วนแต้มที่เหลือ
const AUTO = {
  shield: { vit: 0.4, str: 0.3, agi: 0.15, per: 0.1, int: 0.05 }, bow: { str: 0.35, agi: 0.3, per: 0.2, vit: 0.1, int: 0.05 },
  mage: { int: 0.5, agi: 0.2, per: 0.15, vit: 0.15, str: 0 }, healer: { int: 0.4, vit: 0.3, agi: 0.15, per: 0.15, str: 0 },
};
const AUTO_MELEE = { str: 0.4, agi: 0.3, vit: 0.15, per: 0.1, int: 0.05 };
const CSS = `
#stw{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(2,6,14,.74);padding:max(6px,env(safe-area-inset-top)) 6px max(6px,env(safe-area-inset-bottom));
 --ln:#25395c;--ink:#e9f2ff;--mut:#9cb0cf;--ice:#8fe3ff;--gold:#f0c35a;--good:#7fe7a5;--bad:#ff8f86;color:var(--ink);font-size:15px;line-height:1.5}
#stw.on{display:flex}
#stw *{box-sizing:border-box;min-width:0}
#stw i{width:auto;height:auto;box-shadow:none;display:inline;align-self:auto;flex:initial;margin:0;border:0;border-radius:0;background:none;position:static;font-style:normal}
#stw button{font:inherit;color:var(--ink);min-height:0;box-shadow:none;cursor:pointer;-webkit-tap-highlight-color:transparent;text-align:center}
#stw .win{position:relative;width:100%;max-width:460px;height:100%;max-height:900px;border-radius:22px;overflow:hidden;display:flex;flex-direction:column;background:linear-gradient(#0f1f3a,#0a1528);border:1px solid #3d6a9a;box-shadow:inset 0 0 0 1px #8fe3ff22,inset 0 0 40px #4fb3ff1a,0 20px 60px #000c}
#stw .wh{display:flex;align-items:center;gap:8px;padding:12px 12px 8px;border-bottom:1px solid #8fe3ff33}
#stw .wh h3{flex:1;margin:0;font:600 20px Kanit,inherit;color:var(--ice);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stw .pts{font:600 14px Kanit,inherit;color:#1b1406;background:var(--gold);border-radius:999px;padding:3px 11px;white-space:nowrap}
#stw .pts.zero{background:#1a2b48;color:var(--mut)}
#stw .ib{flex:none;width:36px;height:36px;padding:0;border-radius:50%;border:1px solid var(--ln);background:#13233d;font:600 17px Kanit,inherit}
#stw .who{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:8px 12px 4px;font-size:12.5px;color:var(--mut)}
#stw .who b{display:block;color:var(--ink);font:600 14.5px Kanit,inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stw .tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:6px 12px 10px}
#stw .tab{min-height:38px;border-radius:10px;border:1px solid var(--ln);background:#0d1829;color:var(--mut);font-weight:600;font-size:14px}
#stw .tab.on{border-color:var(--ice);color:var(--ice);background:#13284a}
#stw .body{flex:1;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:0 12px 12px}
#stw .nt{margin-bottom:8px;padding:10px 12px;border-radius:14px;border:1px solid var(--ice);background:#10284a;font-size:13.5px}
#stw .nt b{color:var(--ice)}
#stw .st{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:center;padding:10px 12px;margin-bottom:8px;border-radius:14px;background:#0d1a30;border:1px solid #1f3355;border-left:4px solid var(--c)}
#stw .st h4{margin:0;font:600 16px Kanit,inherit;color:var(--c);display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
#stw .st h4 small{font:400 12px inherit;color:var(--mut)}
#stw .val{grid-column:1/-1;font:600 24px/1 Kanit,inherit;white-space:nowrap}
#stw .val i{color:var(--ice);font-size:16px;margin-left:4px}
#stw .bar{grid-column:1/-1;position:relative;height:10px;border-radius:5px;background:#162640;overflow:hidden}
#stw .bar span,#stw .bar em{position:absolute;inset:0 auto 0 0}
#stw .bar em{background:var(--ice);opacity:.55}
#stw .bar span{background:var(--c);opacity:.85}
#stw .bar u{position:absolute;top:0;bottom:0;width:2px;background:#0a1528}
#stw .mk{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}
#stw .mk button{font:600 12px Kanit,inherit;border:1px solid #2a4066;border-radius:999px;padding:1px 9px;color:var(--mut);background:none}
#stw .mk button.on{border-color:var(--c);color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent)}
#stw .pm{display:flex;gap:6px}
#stw .pm button{width:42px;height:42px;border-radius:10px;border:1px solid #2a4066;background:#13233d;font:600 20px/1 Kanit,inherit}
#stw .pm button:disabled{opacity:.35;cursor:default}
#stw .pm button.plus{background:color-mix(in srgb,var(--c) 30%,#13233d);border-color:var(--c)}
#stw .eff{grid-column:1/-1;font-size:13px;color:var(--mut)}
#stw .eff b{color:var(--ink);font-weight:600}
#stw .md{grid-column:1/-1;font-size:13px;padding:6px 9px;border-radius:10px;background:#0a1424;border:1px solid var(--c)}
#stw .sk{padding:10px 12px;margin-bottom:8px;border-radius:14px;background:#0d1a30;border:1px solid #1f3355}
#stw .sk h4{margin:0;font:600 16px Kanit,inherit;display:flex;justify-content:space-between;gap:8px}
#stw .sk h4 small{font:400 12px inherit;color:var(--mut);white-space:nowrap}
#stw .kv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 8px;margin:6px 0}
#stw .kv div{font-size:12px;color:var(--mut)}
#stw .kv b{display:block;font:600 15px Kanit,inherit;color:var(--ink);white-space:nowrap}
#stw .up{color:var(--good);margin-left:3px}#stw .dn{color:var(--bad);margin-left:3px}
#stw .mix{display:flex;height:8px;border-radius:4px;overflow:hidden;margin:6px 0 4px}
#stw .rw{display:grid;grid-template-columns:96px minmax(0,1fr) 46px;gap:8px;align-items:center;font-size:13px;margin:5px 0}
#stw .rw .tr{height:12px;border-radius:6px;background:#162640;overflow:hidden}
#stw .rw .tr span{display:block;height:100%;border-radius:6px}
#stw .rw b{font:600 14px Kanit,inherit;text-align:right;white-space:nowrap}
#stw .big{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#stw .big div{background:#0a1424;border:1px solid #1f3355;border-radius:12px;padding:8px 10px;font-size:12px;color:var(--mut)}
#stw .big b{display:block;font:600 19px Kanit,inherit;color:var(--ink);white-space:nowrap}
#stw .act{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:10px 12px;border-top:1px solid #8fe3ff33;background:#0a1424}
#stw .act button{min-height:44px;border-radius:12px;border:1px solid var(--ln);background:#122038;font:600 14px Kanit,inherit;padding:0 4px}
#stw .act .ok{background:linear-gradient(#a6ecff,#4fb8e8);color:#06192b;border:0}
#stw .act button:disabled{opacity:.4;cursor:default}
#stw .note{font-size:12.5px;color:var(--mut);margin:4px 2px 8px}
#stw .toast{position:absolute;left:50%;bottom:76px;transform:translateX(-50%);max-width:92%;background:#000d;border:1px solid var(--ice);color:var(--ice);border-radius:999px;padding:5px 14px;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;transition:opacity .25s;pointer-events:none}
#stw .toast.on{opacity:1}
#stw .cf{position:absolute;inset:0;background:#000a;display:flex;align-items:center;justify-content:center;padding:18px}
#stw .cf>div{background:#0f1f3a;border:1px solid var(--ice);border-radius:16px;padding:16px;max-width:340px}
#stw .cf h4{margin:0 0 6px;font:600 18px Kanit,inherit;color:var(--ice)}
#stw .cf .row2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
#stw .cf button{min-height:42px;border-radius:12px;border:1px solid var(--ln);background:#122038;font-weight:600}
#stw .cf .ok{background:linear-gradient(#a6ecff,#4fb8e8);color:#06192b;border:0}

/* ---------- ธีมโฮโลแกรม (design.md): กรอบฟ้าเรือง มุมเหลี่ยม พื้นกริด ตัวเลขขาวเรือง ---------- */
#stw{--hc:#4fc3f7;--hl:#7fd8ff;--hb:#2f6f93;--hw:#dff6ff;--hm:#8fc6e2;--hg:0 0 18px #29b6f655,inset 0 0 30px #29b6f622;--ice:#7fd8ff;--mut:#8fc6e2;--ink:#dff6ff;--ln:#2f6f93}
#stw .win{border-radius:4px;border:1px solid var(--hc);box-shadow:var(--hg);background-color:rgba(4,14,26,.96);background-image:linear-gradient(rgba(79,195,247,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(79,195,247,.05) 1px,transparent 1px);background-size:32px 32px}
#stw .wh{justify-content:center;border-bottom:0;padding:12px 12px 6px}
#stw .wh h3{flex:none;padding:2px 34px;border:1px solid var(--hl);box-shadow:0 0 12px #29b6f677,inset 0 0 10px #29b6f633;color:#eafaff;letter-spacing:5px;text-shadow:0 0 10px var(--hc);font-size:19px}
#stw .wh .pts{position:absolute;left:12px;top:14px;border-radius:4px;background:#0a1a2a;color:var(--hw);border:1px solid var(--hc);box-shadow:0 0 10px #29b6f655}
#stw .wh .pts.zero{border-color:var(--hb);box-shadow:none;color:var(--hm)}
#stw .wh .ib{position:absolute;right:10px;top:10px;border-radius:6px;border-color:var(--hb);background:#0a1a2a;color:var(--hl)}
#stw .who{align-items:center;text-align:center;color:var(--hm)}
#stw .who .lv{display:flex;flex-direction:column;align-items:center;line-height:1}
#stw .who .lv b{font-size:40px;font-weight:700;color:#fff;text-shadow:0 0 14px var(--hc);font-variant-numeric:tabular-nums}
#stw .tabs .tab{border-radius:4px;border-color:var(--hb);background:transparent;color:var(--hm)}
#stw .tabs .tab.on{border-color:var(--hl);color:#eafaff;background:#0e2a44;box-shadow:0 0 10px #29b6f655}
#stw .st,#stw .sk,#stw .trk{--c:#7fd8ff !important;border-radius:4px;background:rgba(6,20,36,.85);border:1px solid var(--hb);border-left:1px solid var(--hb);box-shadow:inset 0 0 14px #29b6f61a}
#stw .st h4{color:var(--hw)} #stw .st h4 small{color:var(--hl);letter-spacing:1px}
#stw .val{color:#fff;text-shadow:0 0 8px var(--hc);font-variant-numeric:tabular-nums}
#stw .bar{height:10px;border-radius:6px;background:transparent;border:1px solid var(--hl);box-shadow:0 0 8px #29b6f655}
#stw .bar span{background:#d8f4ff;opacity:1;box-shadow:0 0 8px var(--hl)} #stw .bar em{background:var(--hc);opacity:.45} #stw .bar u{background:#041222}
#stw .pm button{border-radius:6px;border-color:var(--hb);background:#0a1a2a;color:var(--hl)}
#stw .pm button.plus{background:#0a1a2a;border-color:var(--hc);color:#bfefff;box-shadow:0 0 10px #29b6f655,inset 0 0 8px #29b6f633}
#stw .mk button{border-radius:4px}
#stw .nt,#stw .md,#stw .big div,#stw .cf>div{border-radius:4px}
#stw .act{background:rgba(4,14,26,.9);border-top:1px solid var(--hb)}
#stw .act button{border-radius:6px;border-color:var(--hb);background:transparent;color:var(--hw)}
#stw .act .ok{background:#0e2a44;color:#eafaff;border:1px solid var(--hl);box-shadow:0 0 12px #29b6f677;text-shadow:0 0 6px var(--hc)}
#stw .cf .ok{background:#0e2a44;color:#eafaff;border:1px solid var(--hl)}
@media (orientation:landscape) and (max-height:500px){
 #stw .win{max-width:820px}
 #stw .who{grid-template-columns:auto repeat(2,minmax(0,1fr));padding:0 16px}
 #stw .stg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 #stw .stg .st{margin:0}
 #stw .who .lv{flex-direction:row;align-items:baseline;gap:6px} #stw .who .lv b{font-size:30px}
 #stw .wh{padding:8px 12px 4px} #stw .who{padding:0 16px 2px} #stw .tabs{padding:4px 12px 8px} #stw .tab{min-height:34px}
 #stw .st{padding:8px 10px;gap:4px 8px} #stw .st .val{grid-column:auto;grid-row:2;font-size:22px} #stw .st .pm{grid-row:1/3;grid-column:2;align-self:center}
 #stw .mk button{font-size:11px;padding:0 7px} #stw .eff{font-size:12px;line-height:1.35}
}
`;
let root = null, C = null, S = null;
const $ = (s, p = root) => p.querySelector(s);
const f1 = v => (Math.round(v * 10) / 10).toLocaleString("th-TH"), fi = v => Math.round(v).toLocaleString("th-TH");
const pct = v => `${v >= 0 ? "+" : "−"}${f1(Math.abs(v * 100))}%`;
const arrow = (a, b, lowGood) => { const d = b - a; if (Math.abs(d) < 1e-6) return ""; const good = lowGood ? d < 0 : d > 0; return `<i class="${good ? "up" : "dn"}">${d > 0 ? "▲" : "▼"}</i>`; };
const nowSt = () => { const o = {}; for (const k of K) o[k] = (C.h.st[k] || 0) + S.add[k]; return o; };
const used = () => K.reduce((a, k) => a + S.add[k], 0), left = () => statLeft(C.h) - used();
const modsOf = st => mods({ ...C.bag, h: { ...C.h, st } }, C.cls);

function ensure() {
  if (root) return;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  root = document.createElement("div"); root.id = "stw"; document.body.appendChild(root);
  root.addEventListener("click", onClick);
  document.addEventListener("keydown", e => { if (root.classList.contains("on") && e.key === "Escape") { e.stopPropagation(); close(); } }, true);
}
export const statOpen = () => !!(root && root.classList.contains("on"));
export function openStat(ctx) {
  ensure(); C = ctx; S = { add: { str: 0, vit: 0, agi: 0, int: 0, per: 0 }, tab: ctx.tab || "st", md: null };
  const rd = TR_IDS.some(id => trReady(C.bag, id));
  root.innerHTML = `<div class="win"><div class="wh"><h3>สถานะ</h3><span class="pts" id="stwPts"></span><button class="ib" data-a="x" aria-label="ปิด">✕</button></div>
    <div class="who"><div class="lv"><b>${C.lvl}</b>เลเวล</div><div>อาชีพ<b>${C.clsName}</b></div><div>เผ่า<b>${C.natName}</b></div></div>
    <nav class="tabs"><button class="tab on" data-t="st">ค่าสถานะ</button><button class="tab" data-t="sk">ผลต่อสกิล</button><button class="tab" data-t="sp">ความเร็ว</button><button class="tab" data-t="tr">ทักษะ${rd ? '<b class="trd">!</b>' : ""}</button></nav>
    <div class="body" id="stwBody"></div>
    <div class="act"><button data-a="reset" id="stwReset"></button><button data-a="undo" id="stwUndo">ยกเลิก</button><button data-a="auto" id="stwAuto">แนะนำ</button><button class="ok" data-a="ok" id="stwOk">ยืนยัน</button></div>
    <div class="toast" id="stwToast"></div></div>`;
  root.classList.add("on"); render();
}
function close() { if (!root) return; root.classList.remove("on"); root.innerHTML = ""; if (C && C.h.stNw) { C.h.stNw = 0; C.save(); } const f = C && C.onClose; C = null; if (f) f(); }
let tt = 0;
function toast(t) { const e = $("#stwToast"); if (!e) return; e.textContent = t; e.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("on"), 1800); }
function render() {
  const l = left(), pe = $("#stwPts"); pe.textContent = `แต้มเหลือ ${l}`; pe.classList.toggle("zero", !l);
  for (const b of root.querySelectorAll(".tab")) b.classList.toggle("on", b.dataset.t === S.tab);
  const any = used() > 0; $("#stwOk").disabled = $("#stwUndo").disabled = !any; $("#stwAuto").disabled = l < 1;
  const rs = $("#stwReset"); rs.textContent = C.h.frR ? "ล้างฟรี" : `ล้าง ${RESET_G}`; rs.disabled = any || (!C.h.frR && C.bag.gold < RESET_G) || !K.some(k => C.h.st[k] > 0);
  const body = $("#stwBody"), y = body.scrollTop;
  body.innerHTML = S.tab === "st" ? stats() : S.tab === "sk" ? skills() : S.tab === "tr" ? train() : speed(); $(".win").classList.toggle("trt", S.tab === "tr");
  body.scrollTop = y;
}
// แท็บทักษะฝึกฝน (รอบ 2): ระดับ แถบแต้ม โควตาวันนี้ ระดับถัดไปได้อะไร ปุ่มเข้าบททดสอบ
function train() {
  const now = C.wall ? C.wall() : Date.now(), f = n => Math.floor(n).toLocaleString();
  return `<div class="nt">ทักษะฝึกฝนเก่งขึ้นจาก<b>การใช้จริง</b>เท่านั้น · แต่ละทักษะวันละ ${TR_Q} แต้มแรกได้เต็ม เกินแล้วได้ ${Math.round(TR_OVER * 100)}% (ขึ้นวันใหม่ 06:00 น.) · ก่อนขึ้น Lv3 ต้องผ่านบททดสอบ · ทักษะติดตัวจักรพรรดิ ไม่หายเมื่อร่างตาย</div>` + TR_IDS.map(id => {
    const T = TRAIN[id], L = trLv(C.bag, id), s = trOf(C.bag).s[id], g = trProg(C.bag, id), q = trToday(C.bag, id, now), rdy = trReady(C.bag, id);
    const head = `<h4>${T.name}<small>${T.grp} · ${T.kind}</small><span class="lvb${L >= 3 ? " max" : ""}">${L ? `Lv${L}` : "ล็อก"}</span></h4>`;
    if (!L) return `<div class="trk lock">${head}<div class="trf"><b>${trLockText(C.bag, id)}</b></div><div class="trf">Lv1: ${T.lv[0]}</div></div>`;
    const trial = L >= 3 ? "" : s.ok ? `<div class="trf"><b>ผ่านบททดสอบแล้ว</b> · แต้มครบ ${f(TR_L3)} ขึ้น Lv3 ทันที</div>` : L === 2 ? `<div class="trf">บททดสอบ: ${T.trial}${rdy ? " · <b>แต้มครบแล้ว ผ่านแล้วขึ้น Lv3 ทันที</b>" : ""}</div><button class="trb" data-tr="${id}">เข้าบททดสอบ${T.name}</button>` : `<div class="trf">บททดสอบ (เปิดเมื่อ Lv2): ${T.trial}</div>`;
    return `<div class="trk${rdy ? " rdy" : ""}">${head}<div class="trbar"><span style="width:${(g.k * 100).toFixed(1)}%"></span></div>
      <div class="trf">${L >= 3 ? "ระดับสูงสุดแล้ว" : `แต้ม <b>${f(g.p)}</b> / ${f(g.goal)}`}</div>
      ${L >= 3 ? "" : `<div class="trq${q >= TR_Q ? " full" : ""}">วันนี้ ${f(q)} / ${TR_Q} (เกินแล้วได้ ${Math.round(TR_OVER * 100)}%)</div>`}
      <div class="trf">ตอนนี้: ${T.lv[L - 1]}</div>${L < 3 ? `<div class="trn">Lv${L + 1}: ${T.lv[L]}</div>` : ""}
      <div class="trf">ฝึกจาก: ${T.from}</div>${trial}</div>`;
  }).join("");
}
function stats() {
  const s = nowSt(), F = statFx(s);
  const tx = {
    str: `ดาเมจกายภาพ <b>${pct(F.phys)}</b> · ทหารโจมตี <b>${pct(0.004 * eff(s.str))}</b> · ผลักไกล <b>${pct(F.kb)}</b>`,
    vit: `ชีวิต <b>${pct(F.hp)}</b> · รับดาเมจ <b>${pct(-F.taken)}</b> · ระหว่างร่าย <b>${pct(-F.cguard)}</b> · ฮีล โล่ บัฟ <b>${pct(F.sup)}</b>`,
    agi: `เดิน <b>${pct(F.move)}</b> · ตีถี่ <b>${pct(F.aspd)}</b> · ร่ายไว <b>${pct(F.cast)}</b> · พักแดช <b>${pct(-F.dashCd)}</b> · ศัตรูง้างนาน <b>${pct(F.react)}</b>`,
    int: `ดาเมจเวท <b>${pct(F.mag)}</b> · มานา <b>+${fi(F.mp)}</b> · สถานะ โซน บัฟนาน <b>${pct(F.dur)}</b> · มานาที่ใช้ <b>${pct(-F.cost)}</b>`,
    per: `คริ <b>${pct(F.crit)}</b> · แรงคริ <b>${pct(F.cdmg)}</b> · รัศมีสกิล <b>${pct(F.rad)}</b> · ตีปกติติดสถานะ <b>${f1(F.stc * 100)}%</b>`,
  };
  const cdK = `พักสกิลรวมจากความว่องไวและสติปัญญา <b>${pct(-F.cd)}</b> (สูงสุด −40%)`;
  const nt = C.h.stNw ? `<div class="nt"><b>ค่าสถานะแบบใหม่</b> ทุกค่ามีผลกับทุกสกิลแล้ว ความว่องไวเร่งทั้งเดิน ตี ร่าย แดช · แต้ม 1–60 ได้ผลเต็ม 61–150 ได้ 70% 151 ขึ้นไปได้ 45% · ถึง 50/100/150 ปลดขีดทะลุ · ได้ล้างแต้มฟรี 1 ครั้ง (ปุ่มล่างซ้าย)</div>` : "";
  return nt + `<div class="stg">` + K.map(k => {
    const v = s[k], a = S.add[k], c = C.h.st[k] || 0, md = S.md && S.md[0] === k ? MILES[k][S.md[1]] : null;
    return `<div class="st" style="--c:${COL[k]}"><h4>${STATS[k][0]} <small>${SH[k]} · มีผล ${f1(eff(v))}</small></h4>
      <div class="pm"><button data-m="${k}" aria-label="ลด${STATS[k][0]}" ${a ? "" : "disabled"}>−</button><button class="plus" data-p="${k}" aria-label="เพิ่ม${STATS[k][0]}" ${left() > 0 ? "" : "disabled"}>+</button></div>
      <div class="val">${c}${a ? `<i>+${a}</i>` : ""}</div>
      <div class="bar"><em style="width:${Math.min(100, v / 2)}%"></em><span style="width:${Math.min(100, c / 2)}%"></span><u style="left:30%"></u><u style="left:75%"></u></div>
      <div class="mk">${MS_AT.map((t, i) => `<button class="${v >= t ? "on" : ""}" data-md="${k}:${i}">${t} ${MILES[k][i][0]}</button>`).join("")}</div>
      ${md ? `<div class="md"><b style="color:${COL[k]}">${md[0]}</b> · ${md[1]}${v >= MS_AT[S.md[1]] ? "" : ` · ต้องลง ${MS_AT[S.md[1]]} แต้ม`}</div>` : ""}
      <div class="eff">${tx[k]}</div></div>`;
  }).join("") + `</div><p class="note">${cdK} · ได้ 3 แต้มทุกเลเวลอัป 5 แต้มต่อระดับนักล่า · เส้นในแถบคือ 60 และ 150 แต้ม (เริ่มลดทอน)</p>`;
}
function skills() {
  const s0 = { ...C.h.st }, s1 = nowSt(), m0 = modsOf(s0), m1 = modsOf(s1);
  const dmg = (m, ph) => 1 + m.phys * ph + m.mag * (1 - ph);
  return `<p class="note">ตัวเลขคือแรงที่ได้จากค่าสถานะ และพัก มานา หลังรวมทุกแหล่ง (ไม่นับบัฟชั่วคราว) ▲▼ คือผลของแต้มที่ยังไม่ยืนยัน</p>` + C.skills().map(k => {
    const d0 = dmg(m0, k.ph), d1 = dmg(m1, k.ph), cells = [];
    if (k.cat === "atk") cells.push(["แรงจากสถานะ", `×${d1.toFixed(2)}`, arrow(d0, d1)], ["ตีต่อวิ", f1(m1.atkSpd / k.cd), arrow(m0.atkSpd, m1.atkSpd)], ["คริ", `${Math.round((0.1 + m1.crit) * 100)}%`, arrow(m0.crit, m1.crit)]);
    else if (k.cat === "sum") cells.push(["ทหารโจมตี", `×${f1(m1.aatk)}`, arrow(m0.aatk, m1.aatk)], ["ชีวิตทหาร", pct(m1.F.sHp), arrow(m0.F.sHp, m1.F.sHp)], ["พัก", `${f1(k.cd * m1.cd)} วิ`, arrow(m0.cd, m1.cd, 1)]);
    else if (k.cat === "buff") cells.push(["บัฟแรงขึ้น", pct(Math.min(0.6, m1.F.sup)), arrow(m0.F.sup, m1.F.sup)], ["อยู่นาน", pct(m1.F.dur), arrow(m0.F.dur, m1.F.dur)], ["พัก", `${f1(k.cd * m1.cd)} วิ`, arrow(m0.cd, m1.cd, 1)]);
    else cells.push(["แรงจากสถานะ", `×${d1.toFixed(2)}`, arrow(d0, d1)], ["พัก", `${f1(k.cd * m1.cd)} วิ`, arrow(m0.cd, m1.cd, 1)], ["รัศมี", pct(m1.F.rad), arrow(m0.F.rad, m1.F.rad)]);
    if (k.cat !== "atk") cells.push(["มานา", fi(k.mp * (1 - m1.F.cost)), arrow(m0.F.cost, m1.F.cost)], ["ร่ายไว", pct(m1.F.cast), arrow(m0.F.cast, m1.F.cast)], ["สถานะนาน", pct(m1.F.dur), arrow(m0.F.dur, m1.F.dur)]);
    const mix = k.cat === "sum" || k.cat === "buff" ? "" : `<div class="mix" title="กายภาพ ${Math.round(k.ph * 100)}% เวท ${Math.round((1 - k.ph) * 100)}%"><span style="width:${k.ph * 100}%;background:${COL.str}"></span><span style="width:${(1 - k.ph) * 100}%;background:${COL.int}"></span></div><div class="note" style="margin:0">พลัง ${Math.round(k.ph * 100)}% · สติปัญญา ${Math.round((1 - k.ph) * 100)}%</div>`;
    return `<div class="sk"><h4>${k.n} <small>${k.t}</small></h4>${mix}<div class="kv">${cells.map(c => `<div>${c[0]}<b>${c[1]}${c[2]}</b></div>`).join("")}</div></div>`;
  }).join("");
}
function speed() {
  const m0 = modsOf({ ...C.h.st }), m1 = modsOf(nowSt()), base = C.speed, hs = base * m1.speed, mx = Math.max(8, hs * 1.15);
  const rows = [["คุณ", hs, COL.agi], ...C.mobs.map(q => [q[0], q[1], "#a05a5a"])];
  const fast = C.mobs.filter(q => q[1] < hs).length, F1 = m1.F, F0 = m0.F;
  return `<div class="sk"><h4>ความเร็วเดิน <small>ช่องต่อวินาที (ไม่นับพาหนะและบัฟ)</small></h4>${rows.map(r => `<div class="rw"><span>${r[0]}</span><div class="tr"><span style="width:${r[1] / mx * 100}%;background:${r[2]}"></span></div><b>${f1(r[1])}</b></div>`).join("")}
    <p class="note" style="margin:6px 0 0">เร็วกว่ามอนในรายการ ${fast}/${C.mobs.length} ชนิด</p></div>
    <div class="big">
      <div>เดินเร็วขึ้น<b>${pct(m1.speed - 1)}${arrow(m0.speed, m1.speed)}</b>รวมทุกแหล่ง</div>
      <div>ตีปกติต่อวินาที<b>${f1(m1.atkSpd / C.atkCd)}${arrow(m0.atkSpd, m1.atkSpd)}</b>ตีถี่ ${pct(F1.aspd)}</div>
      <div>ระยะแดช<b>${f1(C.dash(m1.speed))} ช่อง${arrow(m0.speed, m1.speed)}</b>ตามความเร็ว</div>
      <div>พักแดช<b>${f1(1.1 * (1 - F1.dashCd))} วิ${arrow(F0.dashCd, F1.dashCd)}</b>ปกติ 1.1 วิ</div>
      <div>ศัตรูง้างนานขึ้น<b>${pct(F1.react)}${arrow(F0.react, F1.react)}</b>วงเตือนก็นานขึ้น</div>
      <div>ร่ายและท่าต่อเนื่อง<b>${pct(F1.cast)}${arrow(F0.cast, F1.cast)}</b>ยืนนิ่งสั้นลง</div>
    </div><p class="note">สู้กับผู้เล่นด้วยกันได้ความเร็วจากความว่องไวครึ่งเดียว · สายตาไว (ศัตรูง้างนาน) มีผลเฉพาะมอนสเตอร์</p>`;
}
function confirmBox(title, text, okText, fn) {
  const d = document.createElement("div"); d.className = "cf";
  d.innerHTML = `<div><h4>${title}</h4><div style="font-size:14px">${text}</div><div class="row2"><button data-c="no">ยกเลิก</button><button class="ok" data-c="ok">${okText}</button></div></div>`;
  d.addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; e.stopPropagation(); d.remove(); if (b.dataset.c === "ok") fn(); });
  $(".win").appendChild(d);
}
function onClick(e) {
  if (e.target === root) return close();
  const t = e.target.closest("[data-t],[data-p],[data-m],[data-md],[data-a],[data-tr]"); if (!t || t.closest(".cf")) return;
  const d = t.dataset;
  if (d.tr) { const go = C.trial, id = d.tr; if (!go || !trCanTrial(C.bag, id)) return; C.sfx("click"); close(); go(id); return; }
  if (d.t) { S.tab = d.t; $("#stwBody").scrollTop = 0; render(); return; }
  if (d.p) { if (left() < 1) return; const k = d.p, was = (C.h.st[k] || 0) + S.add[k]; S.add[k]++; C.sfx("click"); const i = MS_AT.findIndex(x => was < x && was + 1 >= x); render(); if (i >= 0) toast(`ถึงขีดทะลุ: ${MILES[k][i][0]} (ยืนยันเพื่อปลด)`); return; }
  if (d.m) { if (S.add[d.m] > 0) S.add[d.m]--; render(); return; }
  if (d.md) { const [k, i] = d.md.split(":"); S.md = S.md && S.md[0] === k && S.md[1] === +i ? null : [k, +i]; render(); return; }
  if (d.a === "x") return close();
  if (d.a === "undo") { for (const k of K) S.add[k] = 0; render(); toast("ยกเลิกแต้มที่ยังไม่ยืนยัน"); return; }
  if (d.a === "auto") { const w = AUTO[C.cls] || AUTO_MELEE, l = left(); let g = 0; for (const k of K) { const n = Math.floor(l * (w[k] || 0)); S.add[k] += n; g += n; } S.add[Object.keys(w).sort((x, y) => w[y] - w[x])[0]] += l - g; render(); toast(`แนะนำสำหรับ${C.clsName} · กดยืนยันถ้าโอเค`); return; }
  if (d.a === "ok") {
    const before = { ...C.h.st }; if (!addStats(C.bag, { ...S.add })) { toast("แต้มไม่พอ"); return; }
    const got = []; for (const k of K) MS_AT.forEach((x, i) => { if ((before[k] || 0) < x && C.h.st[k] >= x) got.push(MILES[k][i][0]); });
    for (const k of K) S.add[k] = 0; C.save(); C.sfx(got.length ? "level" : "click"); render(); toast(got.length ? `ปลดขีดทะลุ: ${got.join(" · ")}` : "ยืนยันแล้ว"); return;
  }
  if (d.a === "reset") {
    const free = !!C.h.frR;
    confirmBox("ล้างแต้มสถานะ", `แต้มทั้งหมดคืนมาให้ลงใหม่ ${free ? "<b>ครั้งนี้ฟรี</b> (ชดเชยระบบใหม่)" : `ใช้ทอง ${RESET_G}`} · แผนภูมิวิญญาณไม่หาย`, free ? "ล้างฟรี" : `ล้าง ${RESET_G} ทอง`, () => {
      if (reset(C.bag)) { C.save(); C.sfx("click"); render(); toast("ล้างแล้ว ลงแต้มใหม่ได้เลย"); } else toast(`ทองไม่พอ ต้องใช้ ${RESET_G}`);
    });
  }
}
