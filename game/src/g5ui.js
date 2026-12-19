// หน้าตา UI แบบ gonna5: กรอบพิกเซลหนา สีหินชนวนกับเหล็ก ตัวอักษร Sarabun สีครีม ไฮไลต์ทอง ไม่มีมุมมน
// ใส่ทับหลังสไตล์เดิมทั้งหมด (index.html และ sysui.js) · สี UI คงที่ไม่ย้อมตามสีเผ่าแล้ว (ตราเผ่ายังใช้สีเผ่า)
const CSS = `
:root { --a0:#0e0f12; --a1:#15171b; --a2:#1b1e23; --a3:#2a2e35; --a4:#454b55; --a5:#8a7a4a; --a7:#e8c25a; --a9:#efe6cf;
  --ink:#efe6cf; --ink2:#a59d8a; --text:#efe6cf; --dim:#a59d8a; --gold:#e8c25a; --good:#8fcf6f; --bad:#e66a5c; --line:#454b55;
  --p1:#2a2e35; --p2:#2a2e35; --p3:#1b1e23; --hi:#454b55; --lo:#15171b;
  --s0:#0e0f12; --s1:#15171bf0; --s2:#1b1e23; --s3:#2a2e35; --sl:#454b55; --sc:#e8c25a; --st:#efe6cf; --sd:#a59d8a; --sg:#e8c25a;
  --u0:#0e0f12; --u1:#2a2e35; --u2:#1b1e23; --u3:#1b1e23; --ul:#15171b; --ul2:#454b55; --ut:#efe6cf; --ud:#a59d8a; --ug:#e8c25a;
  --g5f:inset 2px 2px 0 #454b55, inset -2px -2px 0 #1f2228; }
html, body, .ui, button, input, select, textarea { font-family:'Sarabun','Noto Sans Thai',system-ui,sans-serif !important; }
/* แผงทุกชนิด: กรอบหมึกเข้ม ขอบนูนด้านใน เงาแข็ง */
header, #ctl, #card, #pickbox, #loginbox, #modebar, #news, #squadbar, #toast, #todo, .alert, #sheet, #hmenu, .skbox {
  background:#2a2e35 !important; border:2px solid #15171b !important; border-radius:0 !important; box-shadow:var(--g5f), 3px 3px 0 #00000088 !important; }
#ctl #tabbody, #card dl, .sec, .bcard, .row, .hm-card, .hm-tile { border-radius:0 !important; }
.bcard, #card dl > div, .chip, .cell { background:#1b1e23 !important; border:2px solid #15171b !important; border-radius:0 !important; box-shadow:inset 1px 1px 0 #2a2e35 !important; }
/* ปุ่ม: หินชนวนขอบนูน กดแล้วยุบ ปุ่มที่เลือกอยู่ขอบทอง */
.ui button, button.ui, #ctl button, #card button, #pick button, #news button, #modebar button {
  background:#2a2e35 !important; color:#efe6cf !important; border:2px solid #15171b !important; border-radius:0 !important;
  box-shadow:var(--g5f) !important; text-shadow:1px 1px 0 #000 !important; }
.ui button:active:not(:disabled), #ctl button:active:not(:disabled) { box-shadow:inset 2px 2px 0 #1f2228, inset -2px -2px 0 #3a3f48 !important; transform:translateY(1px); }
.ui button[aria-pressed="true"], #ctl button[aria-pressed="true"], #pick button[aria-pressed="true"] {
  background:#3a3f48 !important; color:#e8c25a !important; border-color:#e8c25a !important; box-shadow:inset 2px 2px 0 #5a606b, inset -2px -2px 0 #23262c !important; }
.ui button.go, button.ui.go { background:#3d5a2a !important; color:#e6f5d0 !important; box-shadow:inset 2px 2px 0 #5f8a44, inset -2px -2px 0 #23361a !important; }
.ui button.up, button.ui.up { background:#8a6a24 !important; color:#fff1a8 !important; box-shadow:inset 2px 2px 0 #c9993a, inset -2px -2px 0 #4f3a12 !important; }
.ui button.bad, button.ui.bad { background:#6a2620 !important; color:#ffd9d0 !important; box-shadow:inset 2px 2px 0 #a2453a, inset -2px -2px 0 #3a120e !important; }
.ui button:disabled, #ctl button:disabled { background:#1b1e23 !important; color:#6a665c !important; box-shadow:none !important; }
/* แท็บล่าง: ไอคอน 24px คมแบบพิกเซล */
#ctl #tabs { background:#15171b; gap:4px; padding:4px; }
#ctl #tabs button img { width:24px !important; height:24px !important; }
#ctl #tabs button[aria-pressed="true"] { background:#3a3f48 !important; }
img.ic { image-rendering:pixelated; }
/* ตัวเลขและหัวข้อ */
.chip b, .cell b, #hud b { font-variant-numeric:tabular-nums; }
h2, .sec, #sheettitle { color:#e8c25a !important; letter-spacing:0; }
.ui small, .ui p { color:#a59d8a; }
.bdg { border-radius:0 !important; background:#c0463a !important; border:2px solid #15171b !important; }
/* ---------- แถบเมนูแบบ gonna5 (จอกว้าง): แผงลอยกลางล่างทับแผนที่ แท็บไอคอนสี่เหลี่ยมเล็กอยู่บนแผงชิดซ้าย ชื่ออยู่ใน tooltip
   แถบบนไม่เต็มจอ: ธงประเทศกับทรัพยากรเป็นกรอบลอยซ้าย เวลากับเสียงเป็นกรอบลอยขวา ---------- */
@media (min-width:900px) and (min-height:560px) {
  #wrap { position:relative; }
  header.ui { position:absolute !important; left:0; right:0; top:0; z-index:4; background:none !important; border:0 !important; box-shadow:none !important; pointer-events:none; }
  header.ui > * { pointer-events:auto; }
  #bar { height:auto !important; padding:6px 6px 0 !important; gap:6px !important; align-items:flex-start !important; background:none !important; }
  #flag, #res, #date { background:#2a2e35; border:2px solid #15171b; box-shadow:var(--g5f), 3px 3px 0 #00000088; }
  #flag { padding:4px 10px 4px 6px !important; } #res { flex:0 1 auto !important; padding:4px; -webkit-mask-image:none !important; mask-image:none !important; }
  #date { margin-left:auto; padding:4px 10px; min-height:44px; } header.ui #snd { width:44px !important; height:44px !important; }
  #res > * { background:#1b1e23 !important; border:2px solid #15171b !important; border-radius:0 !important; }
  #alerts { background:none !important; border:0 !important; padding:6px 6px 0 !important; } header.ui > #alerts { pointer-events:none; } #alerts > * { pointer-events:auto; }   /* แถบแจ้งเตือนโปร่งใสเต็มความกว้าง: ให้คลิกทะลุไปปุ่มด้านบน (ถ้ำ/ศิลา/ปกครอง) ได้ */
  #wrap.hero #alerts { padding-left:256px !important; padding-right:300px !important; }
  #ctl.ui[style*="block"] { position:absolute; left:50%; bottom:6px; transform:translateX(-50%); width:min(840px, calc(100% - 500px)); min-width:620px;
    display:flex !important; flex-direction:column-reverse; background:none !important; border:0 !important; box-shadow:none !important; z-index:4; pointer-events:none; }
  #ctl.ui > * { pointer-events:auto; }
  #ctl #tabs { display:flex !important; justify-content:flex-start; gap:4px; margin:0 !important; padding:0 0 0 8px !important; background:none !important; border:0 !important; height:auto !important; }
  #ctl #tabs button { flex:none !important; width:52px !important; height:46px !important; padding:0 !important; flex-direction:row !important; justify-content:center; border-bottom:0 !important; margin-bottom:-2px; }
  #ctl #tabs button span { display:none !important; }
  #ctl #tabs button img { width:28px !important; height:28px !important; transform:none !important; }
  #ctl #tabs button[aria-pressed="true"] { height:50px !important; margin-top:-4px; border-color:#15171b !important; background:#2a2e35 !important; box-shadow:inset 2px 2px 0 #454b55 !important; z-index:1; }
  #ctl #tabs .bdg { left:auto !important; right:-4px !important; top:-6px !important; }
  #sheet { position:static !important; width:auto !important; max-height:min(44vh,420px) !important; border-radius:0 !important; padding:4px !important; }
  #ctl:has(#sheet[style*="flex"]) #tabs { margin-right:0 !important; }
  #stage:not(.hero) > #guide, #stage:not(.hero) > #news, #stage > #modebar, #stage > #squadbar { top:100px !important; left:50% !important; right:auto !important; transform:translateX(-50%); width:min(760px, calc(100% - 16px)); }
  #card.ui { position:absolute; left:50%; bottom:58px; transform:translateX(-50%); width:min(840px, calc(100% - 500px)); min-width:620px; max-height:min(46vh,440px) !important; z-index:5; }
}
/* ---------- แถบหมวดของหน้าเมือง (#cgrp) และแถบย่อย (#pills): ปุ่มไอคอนสี่เหลี่ยมแบบ gonna5 · ชื่อเต็มอยู่ใน tooltip ปุ่มที่เลือกอยู่จึงแสดงชื่อ ---------- */
#ctl #cgrp button:not(.x), #ctl #pills button:not(.q) { flex:none !important; min-width:44px !important; height:44px; min-height:44px !important; padding:0 9px !important; display:flex; align-items:center; justify-content:center; gap:5px; font-size:14px !important; font-weight:700; white-space:nowrap; }
#ctl #cgrp button img, #ctl #pills button img { display:block !important; width:24px !important; height:24px !important; margin:0 !important; flex:none; }
#ctl #cgrp button:not([aria-pressed="true"]):not(.x), #ctl #pills button:not([aria-pressed="true"]):not(.q) { flex-direction:column; gap:0; padding:0 5px !important; }
#ctl #cgrp button:not([aria-pressed="true"]):not(.x) img, #ctl #pills button:not([aria-pressed="true"]):not(.q) img { width:20px !important; height:20px !important; }
#ctl #cgrp button:not([aria-pressed="true"]):not(.x) span, #ctl #pills button:not([aria-pressed="true"]) span { font-size:10px; line-height:11px; font-weight:600; color:#aab0ba; }      /* มือถือไม่มี tooltip: แท็บที่ไม่ได้เลือกก็ต้องมีชื่อเล็ก ๆ ใต้ไอคอน */
#ctl #cgrp button:not([aria-pressed="true"]):not(.x) img, #ctl #pills button:not([aria-pressed="true"]) img { opacity:.72; }
#ctl #cgrp button.x, #ctl #pills button.q, #ctl #sheetx { flex:none !important; width:44px !important; height:44px !important; min-height:44px !important; padding:0 !important; border-radius:0 !important; }
#ctl #cgrp button.x { margin-left:auto; }
#cgrp { gap:3px !important; padding:2px 2px 0 !important; } #pills { gap:3px !important; padding:2px !important; } #ctl #pills { padding-right:2px !important; }
#sheethd { padding:2px !important; gap:4px !important; }
#ctl #pills button:not(.q) { height:40px; min-height:40px !important; background:#22252b !important; }
#ctl #pills button[aria-pressed="true"] { background:#3a3f48 !important; }
/* จอกว้างและมือถือแนวนอน: หมวด + แถบย่อย + ปุ่มพับ อยู่แถวเดียวกัน คั่นด้วยเส้น */
@media (min-width:900px) and (min-height:560px), (orientation:landscape) and (max-height:500px) and (min-width:600px) {
  #sheet.cg[style*="flex"] { display:grid !important; grid-template-columns:repeat(5, auto) minmax(0, 1fr) auto !important; grid-template-rows:auto minmax(0, 1fr); column-gap:3px; align-items:center; }
  #sheet.cg #cgrp.on { display:contents; }
  #sheet.cg #cgrp button { grid-row:1; } #sheet.cg #cgrp button:first-child { margin-left:0 !important; }
  #sheet.cg #cgrp button.x { grid-column:7 !important; margin:0 !important; }
  #sheet.cg #sheethd { grid-column:6 !important; grid-row:1; min-width:0; margin-left:4px; padding:0 0 0 6px !important; border-left:2px solid #15171b; display:flex !important; visibility:visible !important; }
  #sheet.cg #sheethd:has(#pills:empty) { border-left-color:transparent; }
  #sheet.cg #tabbody { grid-column:1 / -1; grid-row:2; min-height:0; align-self:stretch; }
  #sheet.cg #pills { flex-wrap:nowrap; overflow-x:auto; scrollbar-width:none; }
}
/* ---------- ภาพรวมเมืองแบบ gonna5 (cityview.js): ธง | แถบชื่อ + ตารางช่อง | ช่องงานชาวเมือง ---------- */
.cvw { display:grid; grid-template-columns:46px minmax(0, 1fr); gap:4px; }
#ctl .cvw button { border-radius:0 !important; text-shadow:none !important; cursor:pointer; min-height:0; }
#ctl .cvw button.cv-id { grid-row:1; display:flex; flex-direction:column; align-items:center; justify-content:space-between; gap:2px; padding:4px 0 3px !important; background:#1b1e23 !important; border:2px solid #15171b !important; box-shadow:inset 1px 1px 0 #101216 !important; }
.cv-ban { position:relative; display:block; width:36px; height:64px; }
.cv-ban .pole { position:absolute; left:2px; right:2px; top:0; height:3px; background:#5a4028; box-shadow:0 -1px 0 #0b0c10; }
.cv-ban .flag { position:absolute; left:4px; right:4px; top:3px; bottom:6px; display:grid; place-items:center; background:var(--c); box-shadow:inset 2px 0 0 #ffffff40, inset -2px 0 0 #0000004d; clip-path:polygon(0 0, 100% 0, 100% 100%, 50% 82%, 0 100%); }
.cv-ban .crest { display:block; width:20px; height:20px; margin-bottom:8px; background:center / contain no-repeat; }
.cv-lvl { font-size:12px; font-weight:700; line-height:1.1; color:#e8c25a; white-space:nowrap; }
.cv-main { display:flex; flex-direction:column; gap:3px; min-width:0; }
#ctl .cvw button.cv-name { display:flex; align-items:center; gap:6px; width:100%; height:32px; padding:0 4px 0 8px !important; background:#101216 !important; border:2px solid #15171b !important; box-shadow:none !important; text-align:left; }
.cv-name .nm { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:700; font-size:16px; color:#8fc3f0; }
.cv-name .rk { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:12px; color:#a59d8a; }
.cv-name .goal { display:flex; align-items:center; gap:3px; flex:none; } .cv-name .goal img { margin:0; }
.cv-meter { display:block; width:64px; height:8px; background:#050607; border:1px solid #2c3038; } .cv-meter .fill { display:block; height:100%; background:#e8c25a; transition:width .3s; }
.cv-grid { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:3px; }
.cv-side { grid-column:1 / -1; grid-template-columns:repeat(5, minmax(0, 1fr)); }
.cvw .cell { display:flex; align-items:center; gap:3px; min-width:0; height:30px; padding:0 5px 0 2px; font-size:14px; cursor:help; }
.cvw .cell img { flex:none; margin:0; width:24px; height:24px; }
.cvw .cell small { flex:none; font-size:12px; color:#a59d8a; white-space:nowrap; } .cvw .cell small:empty { display:none; }
.cvw .cell b { flex:1; min-width:0; text-align:right; font-weight:700; font-variant-numeric:tabular-nums; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:#efe6cf; }
.cvw .cell { height:34px; } .cvw .cvt { flex:1; min-width:0; display:flex; flex-direction:column; align-items:flex-end; justify-content:center; line-height:1.05; } .cvw .cvt b { flex:none; max-width:100%; }
.cvw .cvt u { text-decoration:none; font-size:10px; line-height:11px; color:#a59d8a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:100%; } .cvw .cvt small { font-size:10px; margin-left:3px; }
.cvw .cell.bad b { color:#e66a5c; } .cvw .cell.warn b { color:#e8c25a; }
@media (max-width:520px) { .cvw .cell small { display:none; } .cvw .cell { padding-right:4px; gap:1px; } .cv-meter { width:44px; } }
@media (min-width:900px) and (min-height:560px) {
  .cvw { grid-template-columns:52px minmax(0, 4fr) minmax(0, 3fr); gap:5px; }
  .cv-side { grid-column:auto; grid-template-columns:repeat(3, minmax(0, 1fr)); grid-auto-rows:34px; align-content:start; }
  #sheet.cg #tabbody:has(> .cvw) { padding:4px 2px 2px !important; }
}
#tabbody:has(> .cvw) { padding:4px 2px 4px !important; }
/* ---------- มือถือแนวตั้ง: แถบเมนูแบบ gonna5 · แท็บไอคอนสี่เหลี่ยมเล็กเกาะมุมบนซ้ายของแผง ลอยทับขอบล่างของแผนที่ ไม่กินแถบเต็มจอ ---------- */
@media (max-width:899px) and (min-height:501px) {
  #ctl.ui[style*="block"] { display:flex !important; flex-direction:column-reverse; position:relative; z-index:4; margin-top:-50px; background:none !important; border:0 !important; box-shadow:none !important; pointer-events:none; }
  #ctl.ui > #sheet { pointer-events:auto; }
  #ctl #tabs { display:flex !important; justify-content:flex-start; gap:3px; height:50px; margin:0 !important; padding:0 0 4px 6px !important; align-items:flex-end; background:none !important; border:0 !important; pointer-events:none; }
  #ctl #tabs button { pointer-events:auto; flex:none !important; width:48px !important; height:46px !important; padding:0 !important; flex-direction:row !important; justify-content:center; }
  #ctl #tabs button span { display:none !important; }
  #ctl #tabs button img { width:28px !important; height:28px !important; transform:none !important; }
  #ctl #tabs .bdg { left:auto !important; right:-4px !important; top:-6px !important; }
  #ctl:has(#sheet[style*="flex"]) #tabs { padding-bottom:0 !important; }
  #ctl:has(#sheet[style*="flex"]) #tabs button { border-bottom:0 !important; margin-bottom:-2px; }
  #ctl:has(#sheet[style*="flex"]) #tabs button[aria-pressed="true"] { height:50px !important; border-color:#15171b !important; background:#2a2e35 !important; box-shadow:inset 2px 2px 0 #454b55 !important; z-index:1; }
  #ctl:not(:has(#sheet[style*="flex"])) #tabs { padding-bottom:calc(4px + env(safe-area-inset-bottom)) !important; height:calc(50px + env(safe-area-inset-bottom)); }
  #sheet { max-height:min(46vh, 420px) !important; border-radius:0 !important; padding:2px 2px calc(2px + env(safe-area-inset-bottom)) !important; }
  #enter.ui { bottom:58px !important; } #bSel.ui { bottom:116px !important; }
}
`;
export function g5ui() {
  if (document.getElementById("g5ui")) return;
  const st = document.createElement("style"); st.id = "g5ui"; st.textContent = CSS; document.head.appendChild(st);
}
