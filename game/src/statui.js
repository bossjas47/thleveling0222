// หน้าต่างสถานะ: ลงแต้มไว้ก่อน (สีฟ้า) ดูผลกับสกิลและความเร็วสด ๆ แล้วค่อยยืนยัน · สูตรอยู่ใน hunter.js
// ctx = { bag, h, cls, lvl, clsName, natName, speed, atkCd, skills(), mobs: [[ชื่อ, ความเร็ว]], dash(sp), save(), sfx(k), onClose() }
//   skills() → [{ n, t, ph, cd, mp, cat }] ค่าฐานก่อนคูณค่าสถานะ (cat: atk ตีปกติ · sum สกิลเรียก · buff · blast)
//   tab = แท็บที่เปิดก่อน ("tr" = ทักษะฝึกฝน) · trial(id) = เข้าบททดสอบ · wall() = เวลาจริงของเครื่อง (โควตาวันนี้)
import { STATS, eff, statFx, stEff, STAT_BASE, STAT_PER_LV, statLeft, addStats, reset, RESET_G, resetCost, mods } from "./hunter.js";
import { TRAIN, TR_IDS, TR_Q, TR_OVER, TR_L3, trOf, trLv, trProg, trToday, trCanTrial, trReady, trLockText } from "./train.js";

const sv = d => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = { str: sv('<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>'), vit: sv('<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>'), agi: sv('<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'),
  int: sv('<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 3 5 3 3 0 0 0 5 1V5a3 3 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-3 5 3 3 0 0 1-5 1"/>'), per: sv('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  hp: sv('<path d="M12 4v16M4 12h16"/>'), mp: sv('<path d="M9 3h6M10 3v4l-4 5a6 6 0 1 0 12 0l-4-5V3"/>') };
const K = ["str", "vit", "agi", "int", "per"], SH = { str: "STR", vit: "VIT", agi: "AGI", int: "INT", per: "PER" };
const COL = { str: "#ff6b5a", vit: "#5bd48a", agi: "#3fe0c5", int: "#a98bff", per: "#ffb44a" };
// แนะนำตามอาชีพ: สัดส่วนแต้มที่เหลือ
const AUTO = {
  shield: { vit: 0.4, str: 0.3, agi: 0.15, per: 0.1, int: 0.05 }, bow: { str: 0.35, agi: 0.3, per: 0.2, vit: 0.1, int: 0.05 },
  mage: { int: 0.5, agi: 0.2, per: 0.15, vit: 0.15, str: 0 }, healer: { int: 0.4, vit: 0.3, agi: 0.15, per: 0.15, str: 0 },
};
const AUTO_MELEE = { str: 0.4, agi: 0.3, vit: 0.15, per: 0.1, int: 0.05 };
const CSS = `
@layer win {
#stw{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:color-mix(in srgb, var(--a0) 74%, transparent);padding:max(6px,env(safe-area-inset-top)) 6px max(6px,env(safe-area-inset-bottom));
 --ln:var(--a3);--ink:var(--a9);--mut:var(--ink2);--ice:var(--a7);--gold:#f0c35a;--good:#7fe7a5;--bad:#ff8f86;color:var(--ink);font-size:16px;line-height:1.5}
#stw.on{display:flex}
#stw *{box-sizing:border-box;min-width:0}
#stw i{width:auto;height:auto;box-shadow:none;display:inline;align-self:auto;flex:initial;margin:0;border:0;border-radius:0;background:none;position:static;font-style:normal}
#stw button{font:inherit;color:var(--ink);min-height:0;box-shadow:none;cursor:pointer;-webkit-tap-highlight-color:transparent;text-align:center}
#stw .win{position:relative;width:100%;max-width:460px;height:100%;max-height:900px;border-radius:8px;overflow:hidden;display:flex;flex-direction:column;background:linear-gradient(var(--a2),var(--a2));border:1px solid var(--a4);box-shadow:inset 0 0 0 1px color-mix(in srgb, var(--a7) 13%, transparent), 0 20px 60px #000c}
#stw .wh{display:flex;align-items:center;gap:8px;padding:12px 12px 8px;border-bottom:1px solid color-mix(in srgb, var(--a7) 20%, transparent)}
#stw .wh h3{flex:1;margin:0;font:600 20px Kanit,inherit;color:var(--ice);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stw .pts{font:600 14px Kanit,inherit;color:var(--a1);background:var(--gold);border-radius:8px;padding:3px 11px;white-space:nowrap}
#stw .pts.zero{background:var(--a3);color:var(--mut)}
#stw .ib{flex:none;width:36px;height:36px;padding:0;border-radius:50%;border:1px solid var(--ln);background:var(--a2);font:600 16px Kanit,inherit}
#stw .who{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:8px 12px 4px;font-size:12px;color:var(--mut)}
#stw .who b{display:block;color:var(--ink);font:600 14px Kanit,inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stw .tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:6px 12px 10px}
#stw .tab{min-height:38px;border-radius:8px;border:1px solid var(--ln);background:var(--a2);color:var(--mut);font-weight:600;font-size:14px}
#stw .tab.on{border-color:var(--ice);color:var(--ice);background:var(--a3)}
#stw .body{flex:1;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:0 12px 12px}
#stw .nt{margin-bottom:8px;padding:10px 12px;border-radius:8px;border:1px solid var(--ice);background:var(--a2);font-size:14px}
#stw .nt b{color:var(--ice)}
#stw .st{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:center;padding:10px 12px;margin-bottom:8px;border-radius:8px;background:var(--a2);border:1px solid var(--a3)}
#stw .st h4{margin:0;font:600 16px Kanit,inherit;color:var(--c);display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
#stw .st h4 small{font:400 12px inherit;color:var(--mut)}
#stw .val{grid-column:1/-1;font:600 24px/1 Kanit,inherit;white-space:nowrap}
#stw .val i{color:var(--ice);font-size:16px;margin-left:4px}
#stw .bar{grid-column:1/-1;position:relative;height:10px;border-radius:4px;background:var(--a2);overflow:hidden}
#stw .bar span,#stw .bar em{position:absolute;inset:0 auto 0 0}
#stw .bar em{background:var(--ice);opacity:.55}
#stw .bar span{background:var(--c);opacity:.85}
#stw .bar u{position:absolute;top:0;bottom:0;width:2px;background:var(--a2)}
#stw .mk{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}
#stw .mk button{font:600 12px Kanit,inherit;border:1px solid var(--a3);border-radius:8px;padding:1px 9px;color:var(--mut);background:none}
#stw .mk button.on{border-color:var(--c);color:var(--c);background:color-mix(in srgb,var(--c) 14%,transparent)}
#stw .pm{display:flex;gap:6px}
#stw .pm button{width:42px;height:42px;border-radius:8px;border:1px solid var(--a3);background:var(--a2);font:600 20px/1 Kanit,inherit}
#stw .pm button:disabled{opacity:.35;cursor:default}
#stw .pm button.plus{background:color-mix(in srgb,var(--c) 30%,var(--a2));border-color:var(--c)}
#stw .eff{grid-column:1/-1;font-size:14px;color:var(--mut)}
#stw .eff b{color:var(--ink);font-weight:600}
#stw .md{grid-column:1/-1;font-size:14px;padding:6px 9px;border-radius:8px;background:var(--a2);border:1px solid var(--c)}
#stw .sk{padding:10px 12px;margin-bottom:8px;border-radius:8px;background:var(--a2);border:1px solid var(--a3)}
#stw .sk h4{margin:0;font:600 16px Kanit,inherit;display:flex;justify-content:space-between;gap:8px}
#stw .sk h4 small{font:400 12px inherit;color:var(--mut);white-space:nowrap}
#stw .kv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 8px;margin:6px 0}
#stw .kv div{font-size:12px;color:var(--mut)}
#stw .kv b{display:block;font:600 16px Kanit,inherit;color:var(--ink);white-space:nowrap}
#stw .up{color:var(--good);margin-left:3px}#stw .dn{color:var(--bad);margin-left:3px}
#stw .mix{display:flex;height:8px;border-radius:4px;overflow:hidden;margin:6px 0 4px}
#stw .rw{display:grid;grid-template-columns:96px minmax(0,1fr) 46px;gap:8px;align-items:center;font-size:14px;margin:5px 0}
#stw .rw .tr{height:12px;border-radius:8px;background:var(--a2);overflow:hidden}
#stw .rw .tr span{display:block;height:100%;border-radius:8px}
#stw .rw b{font:600 14px Kanit,inherit;text-align:right;white-space:nowrap}
#stw .big{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#stw .big div{background:var(--a2);border:1px solid var(--a3);border-radius:8px;padding:8px 10px;font-size:12px;color:var(--mut)}
#stw .big b{display:block;font:600 20px Kanit,inherit;color:var(--ink);white-space:nowrap}
#stw .act{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:10px 12px;border-top:1px solid color-mix(in srgb, var(--a7) 20%, transparent);background:var(--a2)}
#stw .act button{min-height:44px;border-radius:8px;border:1px solid var(--ln);background:var(--a2);font:600 14px Kanit,inherit;padding:0 4px}
#stw .act .ok{background:linear-gradient(var(--a9),var(--a5));color:var(--a2);border:0}
#stw .act button:disabled{opacity:.4;cursor:default}
#stw .note{font-size:12px;color:var(--mut);margin:4px 2px 8px}
#stw .toast{position:absolute;left:50%;bottom:76px;transform:translateX(-50%);max-width:92%;background:#000d;border:1px solid var(--ice);color:var(--ice);border-radius:8px;padding:5px 14px;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0;transition:opacity .25s;pointer-events:none}
#stw .toast.on{opacity:1}
#stw .cf{position:absolute;inset:0;background:#000a;display:flex;align-items:center;justify-content:center;padding:18px}
#stw .cf>div{background:var(--a2);border:1px solid var(--ice);border-radius:8px;padding:16px;max-width:340px}
#stw .cf h4{margin:0 0 6px;font:600 20px Kanit,inherit;color:var(--ice)}
#stw .cf .row2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
#stw .cf button{min-height:42px;border-radius:8px;border:1px solid var(--ln);background:var(--a2);font-weight:600}
#stw .cf .ok{background:linear-gradient(var(--a9),var(--a5));color:var(--a2);border:0}

/* ---------- ธีมโฮโลแกรม (design.md) · ตรงกับต้นแบบ artifact "หน้าต่างสถานะ" ---------- */
#stw{--hc:var(--a7);--hl:var(--a7);--hb:var(--a4);--hw:var(--a9);--hm:var(--a7);--ice:var(--a7);--mut:var(--a7);--ink:var(--a9);--ln:var(--a4);background:color-mix(in srgb, var(--a0) 80%, transparent)}
#stw,#stw *{font-family:"Chakra Petch","Bai Jamjuree","Kanit",sans-serif;letter-spacing:0}
#stw .win{max-width:480px;border-radius:4px;border:1px solid var(--hc);box-shadow:none;background-color:var(--a1);justify-content:center;border:0;padding:12px 12px 4px}
#stw .wh h3{flex:none;padding:3px 44px;border:1px solid var(--hl);box-shadow:none;color:var(--a9);letter-spacing:0;text-shadow:none;font-size:20px;font-weight:700}
#stw .wh .pts{position:absolute;left:12px;top:15px;border-radius:4px;background:transparent;color:var(--hm);border:1px solid var(--hb);font-size:12px;font-weight:600;padding:2px 9px}
#stw .wh .pts b{color:#fff;margin-left:4px;text-shadow:none} #stw .wh .pts:not(.zero){border-color:var(--hc);box-shadow:none;color:var(--hw)}
#stw .wh .ib{position:absolute;right:10px;top:9px;width:38px;height:38px;border-radius:4px;border:1px solid var(--hb);background:transparent;color:var(--hl);font-size:16px}
#stw .who{display:flex;justify-content:center;align-items:center;gap:26px;padding:4px 16px 6px;color:var(--hm);font-size:12px}
#stw .who .lv{display:flex;flex-direction:column;align-items:center;line-height:1}
#stw .who .lv b{font-size:46px;font-weight:700;color:#fff;text-shadow:none;font-variant-numeric:tabular-nums}
#stw .who .lv span{font-size:12px;letter-spacing:0;color:var(--hm);margin-top:2px}
#stw .who .kv2{display:grid;grid-template-columns:auto auto;gap:2px 8px;align-items:baseline}
#stw .who .kv2 span{font-size:12px;letter-spacing:0;color:var(--hm);text-align:right} #stw .who .kv2 b{color:var(--hw);font-size:14px;font-weight:600}
#stw .tabs{padding:4px 12px 8px;gap:6px}
#stw .tabs .tab{min-height:38px;border-radius:4px;border:1px solid var(--hb);background:transparent;color:var(--hm);font-size:12px;font-weight:700;letter-spacing:0;line-height:1.1}
#stw .tabs .tab small{display:block;font-size:12px;font-weight:400;letter-spacing:0;opacity:.85}
#stw .tabs .tab.on{border-color:var(--hl);color:var(--a9);background:var(--a2);box-shadow:none;text-shadow:none}
#stw .pnl{border:1px solid var(--hb);box-shadow:none;background:color-mix(in srgb, var(--a1) 70%, transparent);padding:10px 14px;margin-bottom:8px}
#stw .vt{display:flex;gap:18px;align-items:center}
#stw .vt .b1{flex:1;display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 8px;align-items:center}
#stw .vt .b1 svg{grid-row:1/3} #stw .vt .b1 .lb{display:flex;justify-content:space-between;font-size:12px;font-weight:700;color:var(--hw)} #stw .vt .b1 .lb i{font-weight:400;color:var(--hm);font-variant-numeric:tabular-nums}
#stw .rail{height:9px;border:1px solid var(--hl);border-radius:8px;padding:1px;box-shadow:none} #stw .rail span{display:block;height:100%;border-radius:4px;background:var(--a9);box-shadow:none}
#stw .atr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 26px}
#stw .ar{display:grid;grid-template-columns:20px 32px minmax(0,1fr) auto auto;gap:6px;align-items:center;min-height:46px;cursor:pointer;border-bottom:1px solid transparent}
#stw .ar.sel{border-bottom-color:var(--hb)}
#stw .ar svg{color:var(--a9)} #stw .ar .cd{font-size:14px;font-weight:700;color:var(--hw);letter-spacing:0} #stw .ar.sel .cd{color:var(--hl);text-shadow:none}
#stw .ar .nm{font-size:12px;color:var(--hm);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stw .ar .v{font-size:24px;font-weight:700;color:#fff;text-shadow:none;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap} #stw .ar .v i{font-size:14px;color:var(--hl);margin-left:2px}
#stw .ar button{height:36px;border-radius:4px;border:1px solid var(--hb);background:transparent;color:var(--hl);font-size:20px;font-weight:700;padding:0}
#stw .ar button.plus{height:40px;border-color:var(--hc);color:var(--a9);box-shadow:none}
#stw .ar button{width:40px} #stw .ar button.mn{width:30px} #stw .ar button:disabled{border-color:var(--a3);color:var(--ink2);box-shadow:none} #stw .ar button.mn:disabled{visibility:hidden}
#stw .pm2{display:flex;align-items:center;gap:4px}
#stw .ai{width:46px;height:34px;box-sizing:border-box;border-radius:4px;border:1px solid var(--hb);background:var(--a1,#111);color:#fff;font:700 15px Kanit,inherit;text-align:center;padding:0 2px;-moz-appearance:textfield;appearance:textfield}
#stw .ai::-webkit-outer-spin-button,#stw .ai::-webkit-inner-spin-button{-webkit-appearance:none;margin:0} #stw .ai:disabled{opacity:.4}
#stw .ap{display:flex;align-items:center;justify-content:flex-end;gap:12px;min-height:46px}
#stw .ap span{font-size:12px;letter-spacing:0;color:var(--hm);text-align:right;line-height:1.25} #stw .ap span small{display:block;letter-spacing:0;font-size:12px}
#stw .ap b{font-size:30px;font-weight:700;color:#fff;text-shadow:none;font-variant-numeric:tabular-nums}
#stw .det h4{margin:0 0 6px;display:flex;align-items:baseline;gap:8px;font-size:14px;color:var(--hw);font-weight:700} #stw .det h4 small{font-size:12px;color:var(--hm);font-weight:400}
#stw .det .bar{height:9px;border-radius:8px;background:transparent;border:1px solid var(--hl);box-shadow:none;position:relative;overflow:hidden;margin-bottom:6px}
#stw .det .bar span{position:absolute;inset:0 auto 0 0;background:var(--a9);box-shadow:none} #stw .det .bar em{position:absolute;inset:0 auto 0 0;background:var(--hc);opacity:.45} #stw .det .bar u{position:absolute;top:0;bottom:0;width:2px;background:var(--a1)}
#stw .det .mk{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px} #stw .det .mk button{border-radius:4px;border:1px solid var(--hb);background:transparent;color:var(--hm);font-size:12px;padding:2px 8px;min-height:28px}
#stw .det .mk button.on{border-color:var(--hl);color:var(--a9);box-shadow:none}
#stw .det .md{font-size:12px;padding:6px 9px;border:1px solid var(--hl);margin-bottom:6px;background:var(--a2)}
#stw .det .eff{font-size:12px;color:var(--hm);line-height:1.45} #stw .det .eff b{color:var(--hw)}
#stw .note{color:var(--hm);font-size:12px}
#stw .nt{border-radius:4px;border-color:var(--hl);background:var(--a2)}
#stw .sk,#stw .trk,#stw .big div,#stw .cf>div{border-radius:4px;background:color-mix(in srgb, var(--a1) 75%, transparent);border:1px solid var(--hb)}
#stw .sk h4,#stw .trk h4{color:var(--hw)} #stw .kv b,#stw .big b{color:#fff}
#stw .act{background:color-mix(in srgb, var(--a0) 92%, transparent);border-top:1px solid var(--hb);gap:8px}
#stw .act button{border-radius:4px;border:1px solid var(--hb);background:transparent;color:var(--hw);font-size:12px;font-weight:700;letter-spacing:0;line-height:1.1}
#stw .act button small{display:block;font-size:12px;font-weight:400;letter-spacing:0;color:var(--hm)}
#stw .act .ok{background:var(--a2);color:var(--a9);border:1px solid var(--hl);box-shadow:none;text-shadow:none} #stw .act .ok small{color:var(--hw)}
#stw .cf .ok{background:var(--a2);color:var(--a9);border:1px solid var(--hl);border-radius:4px} #stw .cf button{border-radius:4px}
#stw .toast{border-radius:4px}
@media (max-width:520px){ #stw .atr{grid-template-columns:minmax(0,1fr)} }
@media (orientation:landscape) and (max-height:500px){
 #stw .win{max-width:860px}
 #stw .wh{padding:8px 12px 2px} #stw .wh h3{font-size:20px;padding:2px 40px}
 #stw .who{gap:22px;padding:0 16px 2px} #stw .who .lv{flex-direction:row;align-items:baseline;gap:6px} #stw .who .lv b{font-size:32px} #stw .who .kv2{grid-template-columns:auto auto auto auto auto auto}
 #stw .tabs{padding:2px 12px 6px} #stw .tabs .tab{min-height:34px}
 #stw .stx{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1fr);gap:8px} #stw .atr{column-gap:18px} #stw .ar{min-height:40px} #stw .stx .pnl{margin:0}
 #stw .stx .vt{grid-column:1/-1;padding:8px 14px}
 #stw .ar{min-height:38px} #stw .ar button.plus{height:36px} #stw .ar button{height:34px}
 #stw .act{padding:6px 12px} #stw .act button{min-height:38px} #stw .stx .vt{padding:5px 14px} #stw .pnl{padding:6px 12px} #stw .body{padding:0 12px 6px}
}
@media (orientation:landscape) and (max-height:420px){      /* มือถือแนวนอนเตี้ย: ซ่อนแถวเลเวลกับหลอด HP/MP (มีบนจออยู่แล้ว) ให้แถวค่าสถานะเห็นครบไม่โดนปุ่มล่างบัง */
 #stw .who{display:none} #stw .stx .vt{display:none} #stw .tabs .tab{min-height:30px} #stw .tabs{padding:2px 12px 4px} #stw .act button{min-height:34px} #stw .act{padding:4px 12px}
}
}
`;
let root = null, C = null, S = null;
const $ = (s, p = root) => p.querySelector(s);
const f1 = v => (Math.round(v * 10) / 10).toLocaleString("th-TH"), fi = v => Math.round(v).toLocaleString("th-TH");
const pct = v => `${v >= 0 ? "+" : "−"}${f1(Math.abs(v * 100))}%`;
const arrow = (a, b, lowGood) => { const d = b - a; if (Math.abs(d) < 1e-6) return ""; const good = lowGood ? d < 0 : d > 0; return `<i class="${good ? "up" : "dn"}">${d > 0 ? "▲" : "▼"}</i>`; };
const effOf = st => stEff({ ...C.h, st });
const nowSt = () => { const o = {}; for (const k of K) o[k] = (C.h.st[k] || 0) + S.add[k]; return o; };
const used = () => K.reduce((a, k) => a + S.add[k], 0), left = () => statLeft(C.h) - used();
const modsOf = st => mods({ ...C.bag, h: { ...C.h, st } }, C.cls);

function ensure() {
  if (root) return;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  root = document.createElement("div"); root.id = "stw"; document.body.appendChild(root);
  root.addEventListener("click", onClick);
  root.addEventListener("change", e => {                 // พิมพ์จำนวนแต้มเองได้ (ลงทีละมาก ๆ ไม่ต้องกด + รัว) · เกินแต้มที่เหลือจะตัดให้พอดี
    const t = e.target.closest && e.target.closest("input[data-i]"); if (!t) return; const k = t.dataset.i;
    S.add[k] = 0; S.add[k] = Math.max(0, Math.min(Math.floor(Number(t.value) || 0), left())); S.sel = k; C.sfx("click"); render();
  });
  root.addEventListener("keydown", e => { if (e.target.matches && e.target.matches("input[data-i]") && e.key === "Enter") e.target.blur(); });
  document.addEventListener("keydown", e => { if (root.classList.contains("on") && e.key === "Escape") { e.stopPropagation(); close(); } }, true);
}
export const statOpen = () => !!(root && root.classList.contains("on"));
export function openStat(ctx) {
  ensure(); C = ctx; S = { add: { str: 0, vit: 0, agi: 0, int: 0, per: 0 }, tab: ctx.tab || "st", md: null, sel: "str" };
  const rd = TR_IDS.some(id => trReady(C.bag, id));
  root.innerHTML = `<div class="win"><div class="wh"><span class="pts" id="stwPts"></span><h3>สถานะ</h3><button class="ib" data-a="x" aria-label="ปิด">✕</button></div>
    <div class="who"><div class="lv"><b>${C.lvl}</b><span>เลเวล</span></div><div class="kv2"><span>อาชีพ</span><b>${C.clsName}</b><span>ฉายา</span><b>${C.title || "—"}</b><span>เผ่า</span><b>${C.natName}</b></div></div>
    <nav class="tabs"><button class="tab on" data-t="st">ค่าสถานะ</button><button class="tab" data-t="sk">ผลต่อสกิล</button><button class="tab" data-t="sp">ความเร็ว</button><button class="tab" data-t="tr">ฝึกฝน${rd ? '<b class="trd">!</b>' : ""}</button></nav>
    <div class="body" id="stwBody"></div>
    <div class="act"><button data-a="reset" id="stwReset"></button><button data-a="undo" id="stwUndo">ยกเลิก</button><button data-a="auto" id="stwAuto">แนะนำ</button><button class="ok" data-a="ok" id="stwOk">ยืนยัน</button></div>
    <div class="toast" id="stwToast"></div></div>`;
  root.classList.add("on"); render();
}
function close() { if (!root) return; root.classList.remove("on"); root.innerHTML = ""; if (C && C.h.stNw) { C.h.stNw = 0; C.save(); } const f = C && C.onClose; C = null; if (f) f(); }
let tt = 0;
function toast(t) { const e = $("#stwToast"); if (!e) return; e.textContent = t; e.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("on"), 1800); }
function render() {
  const l = left(), pe = $("#stwPts"); pe.innerHTML = `แต้ม<b>${l}</b>`; pe.classList.toggle("zero", !l);
  for (const b of root.querySelectorAll(".tab")) b.classList.toggle("on", b.dataset.t === S.tab);
  const any = used() > 0; $("#stwOk").disabled = $("#stwUndo").disabled = !any; $("#stwAuto").disabled = l < 1;
  const rs = $("#stwReset"); rs.innerHTML = `ล้างแต้ม<small>${C.h.frR ? "ล้างฟรี" : `ล้าง ${resetCost(C.bag)} ทอง`}</small>`; rs.disabled = any || (!C.h.frR && C.bag.gold < resetCost(C.bag)) || !K.some(k => C.h.st[k] > 0);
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
  const s = nowSt(), E = effOf(s), F = statFx(E), base = STAT_BASE;
  const tx = {
    str: `ดาเมจตีปกติและทุกสกิล <b>${pct(0.008 * E.str)}</b> · ทหารโจมตี <b>${pct(0.002 * E.str)}</b> · ผลักไกล <b>${pct(F.kb)}</b>`,
    vit: `ชีวิต <b>${pct(F.hp)}</b> · รับดาเมจ <b>${pct(-F.taken)}</b> · ระหว่างร่าย <b>${pct(-F.cguard)}</b> · ฮีล โล่ บัฟ <b>${pct(F.sup)}</b>`,
    agi: `เดิน <b>${pct(F.move)}</b> · ตีถี่ <b>${pct(F.aspd)}</b> · ร่ายไว <b>${pct(F.cast)}</b> · พักแดช <b>${pct(-F.dashCd)}</b> · หลบอัตโนมัติ <b>${f1(F.dodge * 100)}%</b>`,
    int: `ดาเมจเวท <b>${pct(0.008 * E.int)}</b> · มานา <b>+${fi(F.mp)}</b> · ฟื้นมานาเร็วขึ้น`,
    per: `วงเตือนท่าศัตรูนานขึ้น <b>${pct(F.react)}</b> · มองเห็นไกลขึ้น <b>${pct(F.sight)}</b> · ลูกศรเตือนอันตรายนอกจอ · รู้ทันตีสวน <b>${f1(F.counter * 100)}%</b>`,
  };
  const cdK = `ค่าทุกค่าเริ่ม ${STAT_BASE} · เลเวลอัปได้ ${STAT_PER_LV} แต้มไปลงเอง`;
  const nt = C.h.stNw === 3 ? `<div class="nt"><b>กลับมาลงแต้มเอง</b> เลเวลอัปได้ ${STAT_PER_LV} แต้มไปแจกเองแทนการขึ้นทุกค่าอัตโนมัติ · ค่าที่ได้จากเลเวลเดิมถูกนับเป็นแต้มที่ลงไว้แล้ว พลังเท่าเดิม · ล้างแต้มฟรี 1 ครั้งเพื่อจัดใหม่</div>` : C.h.stNw === 2 ? `<div class="nt"><b>ปรับค่าสถานะ</b> พลังเพิ่มดาเมจกายภาพ สติปัญญาเพิ่มดาเมจเวท แยกกันแล้ว (ดูสัดส่วนกายภาพ/เวทของเผ่าในแถบดาเมจ) · ว่องไวโตเร็วขึ้น หลบได้สูงสุด 30% · ล้างแต้มฟรี 1 ครั้ง</div>` : C.h.stNw ? `<div class="nt"><b>ค่าสถานะแบบใหม่</b> เลเวลอัปแล้วทุกค่า +1 เอง · แต้มอิสระได้จากภารกิจประจำวันครบ (3 แต้ม) และระดับนักล่า · แต้มเดิมคืนให้แล้ว พร้อมชดเชย 1 ใน 3 ของแต้มที่เคยได้</div>` : "";
  const sel = S.sel, v = s[sel], a0 = S.add[sel], c0 = C.h.st[sel] || 0, l = left();
  const bar = (k, n, x) => x ? `<div class="b1">${IC[k]}<div class="lb">${n}<i>${fi(x[0])}/${fi(x[1])}</i></div><div class="rail"><span style="width:${Math.max(0, Math.min(100, x[0] / x[1] * 100)).toFixed(1)}%"></span></div></div>` : "";
  const vt = C.hp || C.mp ? `<div class="pnl vt">${bar("hp", "HP", C.hp)}${bar("mp", "MP", C.mp)}</div>` : "";
  const rows = K.map(k => { const a = S.add[k]; return `<div class="ar${k === sel ? " sel" : ""}" data-s="${k}">${IC[k]}<b class="cd">${SH[k]}</b><span class="nm">${STATS[k][0]}</span><b class="v">${base + (C.h.st[k] || 0)}${a ? `<i>+${a}</i>` : ""}</b><span class="pm2"><button class="mn" data-m="${k}" aria-label="ลด${STATS[k][0]}" ${a ? "" : "disabled"}>−</button><input class="ai" type="number" inputmode="numeric" min="0" step="1" data-i="${k}" value="${a || ""}" placeholder="0" aria-label="จำนวนแต้มที่จะลง${STATS[k][0]}" ${l > 0 || a ? "" : "disabled"}><button class="plus" data-p="${k}" aria-label="เพิ่ม${STATS[k][0]}" ${l > 0 ? "" : "disabled"}>+</button></span></div>`; }).join("");
  const det = `<div class="pnl det"><h4>${SH[sel]} · ${STATS[sel][0]} <small>ค่า ${fi(E[sel])} · พื้นฐาน ${base} ลงเอง ${v}${a0 ? ` (ลงเพิ่ม +${a0})` : ""}</small></h4>
      <div class="eff">${tx[sel]}</div></div>`;
  return nt + `<div class="stx">${vt}<div class="pnl"><div class="atr">${rows}<div class="ap"><span>แต้มคงเหลือ<br>แต้มที่แจกได้</span><b>${l}</b></div></div></div>${det}</div><p class="note">${cdK} · แต้มอิสระ: ภารกิจประจำวันครบ 3 แต้ม · ระดับนักล่าขั้นละ 5 แต้ม · แตะค่าสถานะเพื่อดูผล</p>`;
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
      <div>หลบอัตโนมัติ<b>${f1(F1.dodge * 100)}%${arrow(F0.dodge, F1.dodge)}</b>จากความว่องไว</div>
      <div>ร่ายและท่าต่อเนื่อง<b>${pct(F1.cast)}${arrow(F0.cast, F1.cast)}</b>ยืนนิ่งสั้นลง</div>
    </div><p class="note">สู้กับผู้เล่นด้วยกันได้ความเร็วจากความว่องไวครึ่งเดียว · หลบและรู้ทันได้ครึ่งเดียวตอนสู้กับผู้เล่น</p>`;
}
function confirmBox(title, text, okText, fn) {
  const d = document.createElement("div"); d.className = "cf";
  d.innerHTML = `<div><h4>${title}</h4><div style="font-size:14px">${text}</div><div class="row2"><button data-c="no">ยกเลิก</button><button class="ok" data-c="ok">${okText}</button></div></div>`;
  d.addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; e.stopPropagation(); d.remove(); if (b.dataset.c === "ok") fn(); });
  $(".win").appendChild(d);
}
function onClick(e) {
  if (e.target === root) return close();
  if (e.target.tagName === "INPUT") return;          // แตะช่องพิมพ์: อย่าวาดใหม่ (คีย์บอร์ดจะหุบ)
  const t = e.target.closest("[data-t],[data-p],[data-m],[data-md],[data-a],[data-tr],[data-s]"); if (!t || t.closest(".cf")) return;
  const d = t.dataset;
  if (d.tr) { const go = C.trial, id = d.tr; if (!go || !trCanTrial(C.bag, id)) return; C.sfx("click"); close(); go(id); return; }
  if (d.s) { S.sel = d.s; S.md = null; render(); return; }
  if (d.t) { S.tab = d.t; $("#stwBody").scrollTop = 0; render(); return; }
  if (d.p) { if (left() < 1) return; const k = d.p; S.sel = k; const was = (C.h.st[k] || 0) + S.add[k]; S.add[k]++; C.sfx("click"); render(); return; }
  if (d.m) { if (S.add[d.m] > 0) S.add[d.m]--; render(); return; }
  if (d.md) { const [k, i] = d.md.split(":"); S.md = S.md && S.md[0] === k && S.md[1] === +i ? null : [k, +i]; render(); return; }
  if (d.a === "x") return close();
  if (d.a === "undo") { for (const k of K) S.add[k] = 0; render(); toast("ยกเลิกแต้มที่ยังไม่ยืนยัน"); return; }
  if (d.a === "auto") { const w = AUTO[C.cls] || AUTO_MELEE, l = left(); let g = 0; for (const k of K) { const n = Math.floor(l * (w[k] || 0)); S.add[k] += n; g += n; } S.add[Object.keys(w).sort((x, y) => w[y] - w[x])[0]] += l - g; render(); toast(`แนะนำสำหรับ${C.clsName} · กดยืนยันถ้าโอเค`); return; }
  if (d.a === "ok") {
    const before = { ...C.h.st }; if (!addStats(C.bag, { ...S.add })) { toast("แต้มไม่พอ"); return; }
    const got = [];
    for (const k of K) S.add[k] = 0; C.save(); C.sfx(got.length ? "level" : "click"); render(); toast(got.length ? `ปลดขีดทะลุ: ${got.join(" · ")}` : "ยืนยันแล้ว"); return;
  }
  if (d.a === "reset") {
    const free = !!C.h.frR;
    confirmBox("ล้างแต้มสถานะ", `แต้มทั้งหมดคืนมาให้ลงใหม่ ${free ? "<b>ครั้งนี้ฟรี</b> (ชดเชยระบบใหม่)" : `ใช้ทอง ${resetCost(C.bag)}`} · แผนภูมิวิญญาณไม่หาย`, free ? "ล้างฟรี" : `ล้าง ${RESET_G} ทอง`, () => {
      if (reset(C.bag)) { C.save(); C.sfx("click"); render(); toast("ล้างแล้ว ลงแต้มใหม่ได้เลย"); } else toast(`ทองไม่พอ ต้องใช้ ${resetCost(C.bag)}`);
    });
  }
}
