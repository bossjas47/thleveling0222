// หน้าจอแผนภูมิวิญญาณ: แผ่นเต็มจอเหนือเมนูฮีโร่ · ข้อมูลและกติกาอยู่ใน soul.js · main.js ส่ง ctx มา
// ctx = { bag, h, nation, lv(), total(), rank(), learn(id), inFight(), save(), toast(t), sfx(k), onClose() }
import { SOUL_BR, SOUL_TG, BLOOD, coreNode, cost, at, soulOf, ranks, rk, spentIn, spentAll, keysOf, soulReqs, canLearn, opened, soulUnlearn, respecCost, soulRespec, soulSwap, soulFx, fxText, KEY_COST, CORE_COST, CORE_SPENT, CORE_LV, KEY_MAX } from "./soul.js";

const RO = ["", "I", "II", "III", "IV", "V"], KN = { m: "จุดเล็ก", n: "จุดเด่น", k: "แก่นแท้", c: "แก่นสายเลือด" };
const ICONS = `<symbol id="si-sword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M14.5 3.5h6v6L10 20l-6-6zM7 13l4 4M3.5 20.5l3-3"/></symbol><symbol id="si-crit" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></symbol><symbol id="si-skull" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 11a7 7 0 0 1 14 0v3l-2 1v3H7v-3l-2-1z"/><circle cx="9.5" cy="11.5" r="1.6"/><circle cx="14.5" cy="11.5" r="1.6"/></symbol><symbol id="si-shield" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></symbol><symbol id="si-heart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20z"/></symbol><symbol id="si-drop" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3s6 7 6 11.5a6 6 0 0 1-12 0C6 10 12 3 12 3z"/></symbol><symbol id="si-hourglass" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 3h10M7 21h10M8 3c0 6 8 5 8 9s-8 3-8 9M16 3c0 6-8 5-8 9s8 3 8 9"/></symbol><symbol id="si-flask" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9"/></symbol><symbol id="si-book" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 5.5c3.5-1.5 6.5-1 9 1 2.5-2 5.5-2.5 9-1V19c-3.5-1.5-6.5-1-9 1-2.5-2-5.5-2.5-9-1zM12 6.5V20"/></symbol><symbol id="si-wind" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h7"/></symbol><symbol id="si-coin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/></symbol><symbol id="si-eye" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></symbol><symbol id="si-flag" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M5 21V4h13l-3 4.5 3 4.5H5"/></symbol><symbol id="si-crown" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 17h18l-1.5-10-4.5 4-3-6-3 6-4.5-4zM4 21h16"/></symbol><symbol id="si-star" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2.5l2.9 6.2 6.6.7-5 4.5 1.4 6.6L12 17.2l-5.9 3.3 1.4-6.6-5-4.5 6.6-.7z"/></symbol><symbol id="si-bolt" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H12z"/></symbol><symbol id="si-flame" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3c1 4.5 6 6 6 11a6 6 0 0 1-12 0c0-3 1.5-4.5 3-6 0 2 1 3.2 2.2 3.2C11.2 8 10.5 5.5 12 3z"/></symbol><symbol id="si-snow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17M9 4l3 2.5L15 4M9 20l3-2.5 3 2.5"/></symbol><symbol id="si-gem" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3.5h12L22 9 12 21.5 2 9zM2 9h20M9 3.5 12 9l3-5.5M12 9v12.5"/></symbol><symbol id="si-orb" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M8 12a4 4 0 0 1 4-4M12 16a4 4 0 0 0 4-4"/></symbol><symbol id="si-thorn" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l2 6.5 6-3-3.5 5.5 6.5 1-6.5 2 3.5 5.5-6-3L12 22l-2-6.5-6 3 3.5-5.5L1 12l6.5-2L4 4.5l6 3z"/></symbol><symbol id="si-shatter" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM12 3l-1.5 6 3 3-2 4 .5 5"/></symbol><symbol id="si-combo" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 19 19 5M3 13 13 3M11 21 21 11"/></symbol><symbol id="si-claw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 20c1-6 3-11 7-16M10 21c1-5 3-9 7-13M14 21c1-3 2.5-6 6-9"/></symbol><symbol id="si-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/></symbol><symbol id="si-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></symbol>`;
const CSS = `
#soul{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(4,3,2,.72);padding:max(6px,env(safe-area-inset-top)) 6px max(6px,env(safe-area-inset-bottom));
 --p1:#211912;--p2:#2b2119;--p3:#36291e;--ln:#4a3a2b;--ink:#f1e6cc;--mut:#bba98a;--gold:#f0c35a;--good:#8fe08a;--bad:#ff8a7a;color:var(--ink);font-size:15px;line-height:1.5}
#soul.on{display:flex}
#soul *{box-sizing:border-box;min-width:0}
#soul i{width:auto;height:auto;box-shadow:none;display:inline;align-self:auto;flex:initial;margin:0;border:0;border-radius:0;background:none;position:static;font-style:normal}
#soul button{font:inherit;color:var(--ink);min-height:0;box-shadow:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
#soul button:disabled{opacity:1}
#soul .sheet{position:relative;width:100%;max-width:460px;height:100%;max-height:900px;border-radius:22px;overflow:hidden;background:linear-gradient(#271d15,#1d1610);border:1px solid #4a3a2b;display:flex;flex-direction:column;box-shadow:0 20px 60px #000c}
#soul .sh-h{display:flex;align-items:center;gap:8px;padding:12px 12px 4px}
#soul .sh-h h3{flex:1;margin:0;font:600 20px Kanit,inherit;color:var(--gold);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#soul .pts{font:600 14px Kanit,inherit;color:#1d1408;background:var(--gold);border-radius:999px;padding:3px 11px;white-space:nowrap}
#soul .pts.zero{background:var(--p3);color:var(--mut)}
#soul .ib{flex:none;width:36px;height:36px;padding:0;border-radius:50%;border:1px solid var(--ln);background:var(--p3);font:600 17px Kanit,inherit;display:grid;place-items:center}
#soul .tools{display:flex;gap:6px;padding:4px 12px 8px;align-items:center}
#soul .tools button{min-height:34px;border-radius:10px;border:1px solid var(--ln);background:var(--p2);font-weight:600;font-size:14px;padding:0 11px;white-space:nowrap}
#soul .tools button.on{background:#4a3818;border-color:var(--gold);color:var(--gold)}
#soul .tools button.dim{color:var(--mut)}
#soul .tools .sp{flex:1}
#soul .tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;padding:0 8px 8px;border-bottom:1px solid #3a2d22}
#soul .tab{position:relative;display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 0 4px;border-radius:12px;border:1px solid transparent;background:none;color:var(--mut);font-weight:600;font-size:12px;line-height:1.3}
#soul .tab svg{width:24px;height:24px;color:var(--c)}
#soul .tab.on{background:var(--p3);border-color:var(--c);color:var(--ink)}
#soul .tab i{font-style:normal;color:var(--c)}
#soul .tab .dot{position:absolute;top:3px;right:6px;width:9px;height:9px;border-radius:50%;background:#ff5a4a;box-shadow:0 0 0 2px #271d15}
#soul .tree{position:relative;flex:1;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;touch-action:pan-y}
#soul svg.ln{position:absolute;left:0;top:0;pointer-events:none}
#soul .rail{position:absolute;left:4px;width:46px;text-align:center;font-size:11.5px;line-height:1.3;color:var(--mut)}
#soul .rail b{display:block;font:600 18px Kanit,inherit;color:var(--mut)}
#soul .rail.ok b{color:var(--c)}
#soul .rail svg{width:12px;height:12px;vertical-align:-2px}
#soul .nd{position:absolute;transform:translate(-50%,-25px);display:flex;flex-direction:column;align-items:center;background:none;border:0;padding:0;width:100px}
#soul .nd.k-n{transform:translate(-50%,-29px)}
#soul .nd.k-k,#soul .nd.k-c{transform:translate(-50%,-35px)}
#soul .sh{position:relative;display:grid;place-items:center;width:50px;height:50px;background:var(--c);border-radius:50%}
#soul .sh::after{content:"";position:absolute;inset:3px;border-radius:inherit;clip-path:inherit;background:#1c1510}
#soul .sh svg{position:relative;z-index:1;width:24px;height:24px;color:var(--c)}
#soul .k-n .sh{width:58px;height:58px;border-radius:0;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}
#soul .k-n .sh::after{inset:4px}
#soul .k-k .sh,#soul .k-c .sh{width:70px;height:70px;border-radius:0;clip-path:polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%)}
#soul .k-k .sh::after,#soul .k-c .sh::after{inset:4px}
#soul .k-k .sh svg,#soul .k-c .sh svg{width:30px;height:30px}
#soul .nd.lk{--c:#54473a}
#soul .nd.lk .sh svg{opacity:.55}
#soul .nd.pa .sh::after{background:color-mix(in srgb,var(--c) 28%,#1c1510)}
#soul .nd.fu .sh::after{background:color-mix(in srgb,var(--c) 45%,#1c1510)}
#soul .nd.fu .sh svg{color:#fff6dc}
#soul .nd.av .sh{animation:soulGlow 1.6s ease-in-out infinite}
@keyframes soulGlow{50%{transform:scale(1.07)}}
#soul .nd.sel .nm{outline:2px solid var(--gold)}
#soul .pip{display:flex;gap:3px;margin-top:4px;padding:0 4px;height:9px;align-items:center;background:#221a13;border-radius:5px}
#soul .pip i{display:block;width:7px;height:7px;border-radius:50%;background:#4b3d30}
#soul .pip i.on{background:var(--c);box-shadow:0 0 6px var(--c)}
#soul .nm{margin-top:4px;padding:1px 6px;border-radius:6px;background:#221a13;font-size:12.5px;line-height:1.3;text-align:center;max-width:100px}
#soul .lk .nm{color:var(--mut)}
#soul .pick{position:absolute;transform:translate(-50%,-50%);font:600 12.5px Kanit,inherit;color:var(--gold);background:#221a13;border:1px dashed #6b5432;border-radius:999px;padding:3px 10px;white-space:nowrap}
#soul .pop{position:absolute;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;border:3px solid var(--c);pointer-events:none;animation:soulPop .6s ease-out forwards}
@keyframes soulPop{from{transform:scale(.4);opacity:1}to{transform:scale(1.5);opacity:0}}
#soul .sum{display:flex;gap:6px;align-items:center;overflow-x:auto;padding:8px 12px;border-top:1px solid #3a2d22;background:#1a140e;font-size:13px;white-space:nowrap;scrollbar-width:none}
#soul .sum>*{flex:none}
#soul .sum span{border-radius:999px;padding:2px 9px;background:var(--p3)}
#soul .sum em{font-style:normal;color:var(--mut)}
#soul .card{position:absolute;left:8px;right:8px;bottom:8px;max-height:72%;overflow-y:auto;background:#2e2319;border:1px solid #6b5432;border-radius:18px;padding:14px;box-shadow:0 -10px 30px #000a;z-index:5}
#soul [hidden]{display:none!important}
#soul .c-h{display:flex;gap:10px;align-items:center;margin-bottom:8px}
#soul .c-h .sh{flex:none;transform:scale(.8)}
#soul .c-h b{display:block;font:600 18px Kanit,inherit}
#soul .c-h small{color:var(--mut);font-size:13px}
#soul .c-h .so-gr{flex:1}
#soul .card p,#soul .modal p{font-size:14.5px;margin:0 0 8px}
#soul .good{color:var(--good)} #soul .bad{color:var(--bad)} #soul .note{font-size:13px;color:var(--mut)}
#soul .now{background:#1c1510;border-radius:10px;padding:8px 10px;font-size:14px;margin-bottom:8px}
#soul .req{list-style:none;margin:0 0 10px;padding:0;font-size:14px}
#soul .req li{padding:2px 0;color:var(--mut)}
#soul .req li.ok::before{content:"✓ ";color:var(--good)}
#soul .req li.no{color:var(--bad)}
#soul .req li.no::before{content:"✕ "}
#soul .btn{width:100%;min-height:46px;text-align:center;padding:0 10px;border-radius:12px;border:0;background:linear-gradient(#f6d27a,#d9a23e);color:#2a1b08;font:600 17px Kanit,inherit}
#soul .btn:disabled{background:#3d3127;color:var(--mut);cursor:default}
#soul .btn.ghost{background:var(--p3);color:var(--ink);border:1px solid var(--ln)}
#soul .modal{position:absolute;inset:0;background:#0009;display:grid;place-items:center;padding:16px;z-index:9}
#soul .modal>div{background:#2e2319;border:1px solid #8a6a3a;border-radius:18px;padding:18px;max-width:350px;max-height:100%;overflow-y:auto}
#soul .modal h4{margin:0 0 8px;font:600 20px Kanit,inherit;color:var(--gold)}
#soul .modal .so-row{display:flex;gap:8px;margin-top:12px}
#soul .toast{position:absolute;left:50%;bottom:56px;transform:translateX(-50%);background:#000c;border:1px solid var(--gold);color:var(--gold);border-radius:999px;padding:5px 14px;font-size:14px;white-space:nowrap;opacity:0;transition:opacity .25s;pointer-events:none;z-index:8}
#soul .toast.on{opacity:1}
#soul .core{padding:14px}
#soul .core-big{display:flex;gap:14px;align-items:center;background:var(--p2);border:1px solid var(--ln);border-radius:16px;padding:12px}
#soul .core-big .nd{position:static;transform:none;width:84px;flex:none}
#soul .core-big .nm{display:none}
#soul .core-big h3{margin:0;font:600 19px Kanit,inherit;color:var(--c)}
#soul .core-r{list-style:none;padding:0;margin:12px 0}
#soul .core-r li{display:flex;gap:10px;padding:8px 10px;border-radius:10px;font-size:14px;color:var(--mut)}
#soul .core-r li.on{background:#2a2015;color:var(--ink)}
#soul .core-r b{white-space:nowrap;color:var(--c)}
#soul .core-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#soul .core-g div{background:var(--p1);border:1px solid #342819;border-radius:12px;padding:8px 10px;font-size:13px;color:var(--mut)}
#soul .core-g b{display:block;color:var(--ink);font-size:14px}
@media(prefers-reduced-motion:reduce){#soul .nd.av .sh,#soul .pop{animation:none}#soul .toast{transition:none}}
`;
const use = i => `<svg aria-hidden="true"><use href="#si-${i}"/></svg>`;
const shape = (n, extra = "") => `<span class="sh">${use(n.i)}</span>${extra}`;

let root = null, C = null;
const S = { tab: "blade", sel: null, undo: [] };
const $ = id => root.querySelector("#so-" + id);

function mount() {
  if (root) return;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  const defs = document.createElement("div"); defs.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${ICONS}</defs></svg>`; document.body.appendChild(defs.firstChild);
  root = document.createElement("div"); root.id = "soul"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "แผนภูมิวิญญาณ");
  root.innerHTML = `<div class="sheet">
    <div class="sh-h"><h3>แผนภูมิวิญญาณ</h3><span class="pts" id="so-pts"></span><button class="ib" id="so-help" aria-label="วิธีใช้">?</button><button class="ib" id="so-x" aria-label="ปิด">✕</button></div>
    <div class="tools"><button id="so-set0">ชุด 1</button><button id="so-set1">ชุด 2</button><span class="sp"></span><button id="so-undo">ย้อน</button><button id="so-clr">ล้างผัง</button></div>
    <nav class="tabs" id="so-tabs"></nav>
    <div class="tree" id="so-tree"></div>
    <div class="sum" id="so-sum"></div>
    <div class="card" id="so-card" hidden></div>
    <div class="modal" id="so-modal" hidden></div>
    <div class="toast" id="so-toast"></div></div>`;
  document.body.appendChild(root);
  for (const ev of ["pointerdown", "pointermove", "pointerup", "wheel", "keydown"]) root.addEventListener(ev, e => e.stopPropagation());
  root.addEventListener("pointerdown", e => { if (e.target === root) close(); });
  $("x").onclick = close;
  $("tabs").onclick = e => { const b = e.target.closest("[data-tab]"); if (!b) return; S.tab = b.dataset.tab; S.sel = null; $("tree").scrollTop = 0; render(); };
  $("tree").onclick = e => { const b = e.target.closest(".nd"); if (!b) return; S.sel = b.dataset.id; render(); };
  $("card").onclick = e => {
    if (e.target.closest("#so-cx")) { S.sel = null; render(); return; }
    if (!e.target.closest("#so-learn")) return;
    const n = node(S.sel); if (!n || !can(n)) return;
    if (n.k === "k") modal(`<h4>เลือกแก่นแท้ "${n.n}"?</h4><p class="good">+ ${n.g}</p><p class="bad">− ${n.b}</p><p class="note">อีกอันใน${n.br.name}จะถูกปิดจนกว่าจะล้างผัง · ใช้ ${KEY_COST} แต้ม · ทั้งผังมีได้ ${KEY_MAX} อัน</p>`, () => learn(n));
    else learn(n);
  };
  $("undo").onclick = undo;
  $("clr").onclick = clear;
  for (const i of [0, 1]) $("set" + i).onclick = () => swap(i);
  $("help").onclick = help;
  window.addEventListener("keydown", e => { if (root.classList.contains("on") && e.key === "Escape") { e.stopPropagation(); if (!$("modal").hidden) $("modal").hidden = true; else if (S.sel) { S.sel = null; render(); } else close(); } }, true);
  new ResizeObserver(() => { if (root.classList.contains("on")) drawTree(); }).observe($("tree"));
}

const R = () => ranks(C.h);
const CORE = () => coreNode(C.nation);
const node = id => (id === "core" ? CORE() : SOUL_BR.flatMap(b => b.nodes).find(n => n.id === id));
const lv = () => C.lv(), left = () => C.total() - spentAll(R());
const can = n => canLearn(R(), n, lv(), C.total());
const reqs = n => soulReqs(R(), n, lv(), C.total());

function nodeHTML(n, x, y) {
  const r = rk(R(), n.id), cls = [`k-${n.k}`, can(n) ? "av" : "", !r && !opened(R(), n, lv()) ? "lk" : "", r && r < n.m ? "pa" : "", r >= n.m ? "fu" : "", S.sel === n.id ? "sel" : ""].join(" ");
  const pips = n.m > 1 ? `<span class="pip">${Array.from({ length: n.m }, (_, i) => `<i class="${i < r ? "on" : ""}"></i>`).join("")}</span>` : "";
  return `<button class="nd ${cls}" style="--c:${n.br.col};left:${x}px;top:${y}px" data-id="${n.id}" aria-label="${n.n} ขั้น ${r}/${n.m}">${shape(n, pips)}<span class="nm">${n.n}</span></button>`;
}
function drawTree() {
  const tree = $("tree");
  if (S.tab === "core") return drawCore(tree);
  const b = SOUL_BR.find(x => x.id === S.tab), W = tree.clientWidth || 360, rail = 50, cw = (W - rail) / 3, RH = 138, TOP = 12, Hh = TOP + 5 * RH + 10;
  const X = c => rail + cw * (c + 0.5), Y = t => TOP + (t - 1) * RH + 50, r = R();
  let lines = "", html = "";
  for (const n of b.nodes) if (n.p) for (const c of n.p) {
    const q = at(b, n.t - 1, c), on = rk(r, q.id) > 0 && rk(r, n.id) > 0, reach = rk(r, q.id) > 0;
    if (on) lines += `<line x1="${X(c)}" y1="${Y(n.t - 1)}" x2="${X(n.c)}" y2="${Y(n.t)}" stroke="${b.col}" stroke-opacity=".3" stroke-width="9"/>`;
    lines += `<line x1="${X(c)}" y1="${Y(n.t - 1)}" x2="${X(n.c)}" y2="${Y(n.t)}" stroke="${on ? b.col : reach ? "#8a7458" : "#3d3127"}" stroke-width="${on ? 3 : 2}" ${on ? "" : 'stroke-dasharray="5 6"'}/>`;
  }
  const s = spentIn(r, b);
  for (let t = 1; t <= 5; t++) {
    const g = SOUL_TG[t], ok = !g || (s >= g[0] && lv() >= g[1]);
    html += `<div class="rail ${ok ? "ok" : ""}" style="--c:${b.col};top:${Y(t) - 28}px"><b>${RO[t]}</b>${g ? `${ok ? "" : use("lock")}ลว.${g[1]}<br>${g[0]} แต้ม` : "เริ่ม"}</div>`;
  }
  html += `<span class="pick" style="left:${X(1)}px;top:${Y(5)}px">เลือก 1 ใน 2</span>`;
  for (const n of b.nodes) html += nodeHTML(n, X(n.c), Y(n.t));
  tree.innerHTML = `<div style="position:relative;height:${Hh}px"><svg class="ln" width="${W}" height="${Hh}">${lines}</svg>${html}</div>`;
}
function drawCore(tree) {
  const c = CORE(), r = rk(R(), "core"), B = BLOOD[C.nation] || BLOOD[0];
  tree.innerHTML = `<div class="core" style="--c:${c.br.col}"><div class="core-big">${nodeHTML(c, 0, 0)}<div><h3>${c.n}</h3><p class="note" style="margin:2px 0 0">แก่นสายเลือดของ${B[0]} · ขั้นละ ${CORE_COST} แต้ม · ปลดเมื่อใช้แต้มรวม ${CORE_SPENT} และเลเวลจักรพรรดิ ${CORE_LV}</p></div></div>
    <ol class="core-r">${B[3].map((t, i) => `<li class="${i < r ? "on" : ""}"><b>ขั้น ${i + 1}</b><span>${t}</span></li>`).join("")}</ol>
    <p class="note" style="margin:0 0 8px">สายเลือดของเผ่าอื่น (ผูกกับเผ่าที่คุณสังกัด)</p>
    <div class="core-g">${BLOOD.filter((_, i) => i !== C.nation).map(x => `<div><b>${x[1]}</b>${x[0]}</div>`).join("")}</div></div>`;
}
function drawTabs() {
  const r = R(), c = CORE();
  const tabs = [...SOUL_BR.map(b => ({ id: b.id, name: b.name.replace("สาย", ""), col: b.col, ic: b.ic, s: spentIn(r, b), dot: b.nodes.some(can) })), { id: "core", name: "สายเลือด", col: c.br.col, ic: c.i, s: rk(r, "core") * CORE_COST, dot: can(c) }];
  $("tabs").innerHTML = tabs.map(t => `<button class="tab ${S.tab === t.id ? "on" : ""}" style="--c:${t.col}" data-tab="${t.id}">${t.dot ? '<span class="dot"></span>' : ""}${use(t.ic)}${t.name}<i>${t.s}</i></button>`).join("");
}
function drawSum() {
  const fx = soulFx(C.h), ks = Object.keys(fx).filter(k => k !== "r" && k !== "core" && fx[k]);
  const extra = SOUL_BR.flatMap(b => b.nodes).filter(n => !n.fx && rk(fx.r, n.id)).map(n => `${n.n} ${rk(fx.r, n.id)}`);
  if (fx.core) extra.push(`${CORE().n} ${fx.core}`);
  $("sum").innerHTML = ks.length || extra.length ? `<em>ผังนี้ให้</em>${ks.map(k => `<span>${fxText(k, fx[k])}</span>`).join("")}${extra.map(t => `<span>${t}</span>`).join("")}` : "<em>ยังไม่ได้เรียนจุดไหนในชุดนี้</em>";
  const l = left(); $("pts").textContent = `เหลือ ${l} แต้ม`; $("pts").classList.toggle("zero", l <= 0);
  const T = soulOf(C.h); $("set0").classList.toggle("on", T.cur === 0); $("set1").classList.toggle("on", T.cur === 1); $("set1").classList.toggle("dim", C.rank() < 3);
  $("clr").textContent = T.fr > 0 ? "ล้างผัง (ฟรี)" : "ล้างผัง";
}
function drawCard() {
  const n = S.sel && node(S.sel), card = $("card");
  if (!n) { card.hidden = true; return; }
  const r = rk(R(), n.id), ok = can(n), rq = reqs(n), B = BLOOD[C.nation] || BLOOD[0];
  let body = n.k === "k" ? `<p class="good">+ ${n.g}</p><p class="bad">− ${n.b}</p>` : n.k === "c" ? B[3].map((t, i) => `<p class="${i < r ? "good" : ""}">ขั้น ${i + 1}: ${t}</p>`).join("") : `<p>${n.d}</p>`;
  if (n.fx) body += `<div class="now">${Object.keys(n.fx).map(k => `ตอนนี้ ${r ? fxText(k, n.fx[k] * r) : "ยังไม่มี"}${r < n.m ? ` → ขั้นถัดไป ${fxText(k, n.fx[k] * (r + 1))}` : ""}`).join("<br>")}</div>`;
  const why = rq.find(x => !x[0]);
  card.innerHTML = `<div class="c-h" style="--c:${n.br.col}"><span class="k-${n.k}" style="display:grid">${shape(n)}</span><div class="so-gr"><b>${n.n}</b><small>${KN[n.k]} · ${n.br.name}${n.t ? ` · ชั้น ${RO[n.t]}` : ""}</small></div><small>ขั้น ${r}/${n.m}</small><button class="ib" id="so-cx" aria-label="ปิด">✕</button></div>
    ${body}<ul class="req">${rq.map(x => `<li class="${x[0] ? "ok" : "no"}">${x[1]}</li>`).join("")}</ul>
    <button class="btn" id="so-learn" ${ok ? "" : "disabled"}>${ok ? `เรียน · ${cost(n)} แต้ม` : r >= n.m ? "เรียนเต็มแล้ว" : `ยังเรียนไม่ได้: ${why ? why[1].split(" (")[0] : ""}`}</button>`;
  card.hidden = false;
}
function render() { if (!C) return; drawTabs(); drawTree(); drawSum(); drawCard(); }
let tt = 0;
function toast(t) { const e = $("toast"); e.textContent = t; e.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("on"), 1700); }
function modal(html, onOk, okText = "ยืนยัน") {
  const m = $("modal"); m.innerHTML = `<div>${html}<div class="so-row"><button class="btn ghost" id="so-mno">${onOk ? "ยกเลิก" : "เข้าใจแล้ว"}</button>${onOk ? `<button class="btn" id="so-mok">${okText}</button>` : ""}</div></div>`; m.hidden = false;
  $("mno").onclick = () => { m.hidden = true; };
  if (onOk) $("mok").onclick = () => { m.hidden = true; onOk(); };
}
function learn(n) {
  if (!C.learn(n.id)) { toast("เรียนไม่ได้"); return; }
  S.undo.push(n.id); C.save(); C.sfx && C.sfx("level"); render(); toast(`เรียน${n.n} ขั้น ${rk(R(), n.id)} แล้ว`);
  const el = root.querySelector(`.nd[data-id="${n.id}"]`);
  if (el && n.k !== "c") { const p = document.createElement("span"); p.className = "pop"; p.style.cssText = `--c:${n.br.col};left:${el.style.left};top:${el.style.top}`; $("tree").firstChild.appendChild(p); setTimeout(() => p.remove(), 700); }
}
function undo() {
  const id = S.undo[S.undo.length - 1]; if (!id) return toast("ย้อนได้เฉพาะจุดที่เพิ่งเรียนตอนเปิดหน้านี้");
  if (!soulUnlearn(C.h, id, lv())) return toast("ย้อนไม่ได้ จุดอื่นยังต้องพึ่งจุดนี้");
  S.undo.pop(); C.save(); render(); toast("ย้อนแล้ว คืน 1 ขั้น");
}
function clear() {
  const r = R(), s = spentAll(r); if (!s) return toast("ผังชุดนี้ว่างอยู่แล้ว");
  const T = soulOf(C.h), c = T.fr > 0 ? 0 : respecCost(lv());
  modal(`<h4>ล้างผังชุดนี้?</h4><p>คืน ${s} แต้มทั้งหมดในชุด ${T.cur + 1}</p><p>${c ? `ใช้ ${c.toLocaleString("th-TH")} ทอง (20 × เลเวลจักรพรรดิ ${lv()}) · มีอยู่ ${Math.floor(C.bag.gold).toLocaleString("th-TH")} ทอง` : '<b class="good">ครั้งนี้ฟรี</b> (ล้างครั้งแรกหลังเปลี่ยนผัง)'}</p>`, () => {
    const o = soulRespec(C.h, C.bag, lv()); if (!o.ok) return toast(o.error);
    S.undo = []; S.sel = null; C.save(); render(); toast(o.free ? "ล้างผังแล้ว (ฟรี)" : `ล้างผังแล้ว ใช้ ${o.cost} ทอง`);
  }, "ล้างผัง");
}
function swap(i) {
  const o = soulSwap(C.h, i, C.rank(), Date.now() / 1000, C.inFight());
  if (!o.ok) return toast(o.error);
  S.undo = []; S.sel = null; C.save(); render(); toast(`ใช้ผังชุด ${i + 1} แล้ว`);
}
function help() {
  modal(`<h4>แผนภูมิวิญญาณ</h4><p>แตะจุดเพื่อดูรายละเอียดแล้วกดเรียน จุดที่เต้นอยู่คือจุดที่เรียนได้ตอนนี้ จุดสีเทายังไม่ปลด</p>
    <p>ชั้นถัดไปปลดเมื่อลงแต้มในสายนั้นครบ และเลเวลจักรพรรดิถึงตามรางด้านซ้าย ปลายสายเป็น<b>แก่นแท้</b> เลือกได้สายละ 1 อัน ทั้งผัง ${KEY_MAX} อัน แรงมากแต่มีข้อเสีย</p>
    <p>แต้มได้จาก: ทุก 2 เลเวล · เลื่อนระดับนักล่า (2) · คลาสขั้น 2 และ 3 · ปิดเกตทุก 10 ครั้ง (สูงสุด 8 แต้ม) · ปราบบอสเรดครั้งแรก</p>
    <p class="note">ผังติดตัวคุณข้ามทุกร่าง · ชุดที่ 2 ปลดที่ระดับนักล่า B สลับได้ทุก 60 วิเมื่อไม่ได้สู้ · ล้างผังใช้ทอง 20 × เลเวล</p>`);
}
function close() { if (!root || !root.classList.contains("on")) return; root.classList.remove("on"); S.undo = []; S.sel = null; const c = C; C = null; if (c && c.onClose) c.onClose(); }
export const soulOpen = () => !!(root && root.classList.contains("on"));
export function openSoul(ctx) {
  mount(); C = ctx; S.undo = []; S.sel = null;
  root.classList.add("on"); render();
  const T = soulOf(C.h);
  if (T.nw) { T.nw = 0; C.save(); modal(`<h4>ผังสกิลติดตัวเปลี่ยนใหม่</h4><p>ผังเดิม 9 สกิลถูกแทนด้วย<b>แผนภูมิวิญญาณ</b> 5 สาย 65 จุด กับแก่นสายเลือดของเผ่าคุณ</p><p class="good">แต้มเดิมคืนให้ครบ ตอนนี้มี ${left()} แต้ม</p><p class="note">ล้างผังครั้งแรกฟรี ลองจัดได้เต็มที่</p>`); }
}
export function closeSoul() { close(); }
