// ธีม "หน้าต่างระบบ": น้ำเงินเข้ม ขอบฟ้าเรืองแสง มุมเหลี่ยม · ทับสไตล์เดิมทั้งโหมดผู้กล้า เมนูผู้กล้า และโหมดปกครอง
// แยกไฟล์จาก index.html เพื่อไม่ชนกับงานหน้าเมือง · แสงเรืองลดลงเองเมื่อเครื่องช้า (คลาส lowfx ที่ #stage)
const CSS = `
:root { --s0:#05080f; --s1:rgba(8,15,30,.92); --s2:#0d1c38; --s3:#12305e; --sl:#2f6fd0; --sc:#5cc8ff; --st:#eaf3ff; --sd:#a9bbd6; --sg:#f5c85a; --glow:0 0 14px rgba(60,140,255,.32);
  --p1:#17263f; --p2:#0d172b; --p3:#081020; --hi:#3d6fb866; --lo:#02040a; --text:#e4ecfa; --dim:#9fb0cc; --line:#24406e; --gold:#f0cf7a;
  --u0:#05080f; --u1:#15264a; --u2:#0c1830; --u3:#070d1a; --ul:#24406e; --ul2:#2f6fd0; --ut:#eaf3ff; --ud:#a9bbd6; --ug:#f5c85a; }
.lowfx { --glow:0 0 0 transparent; }
@keyframes sysin { from { opacity:0; transform:scaleY(.6); } to { opacity:1; transform:none; } }
@keyframes syspulse { 50% { box-shadow:0 0 0 1px var(--sc), 0 0 18px rgba(92,200,255,.7); } }

/* ---------- โหมดผู้กล้า: HUD ---------- */
#hud { background:linear-gradient(180deg, rgba(20,40,78,.94), rgba(6,12,26,.94)); border:1px solid var(--sl); border-radius:4px; box-shadow:var(--glow), inset 0 1px 0 rgba(140,200,255,.3); }
#hud::before, #hmbox::before { content:""; position:absolute; left:-1px; top:-1px; width:14px; height:14px; border-left:2px solid var(--sc); border-top:2px solid var(--sc); pointer-events:none; }
#hud::after, #hmbox::after { content:""; position:absolute; right:-1px; bottom:-1px; width:14px; height:14px; border-right:2px solid var(--sc); border-bottom:2px solid var(--sc); pointer-events:none; }
#hudface { border-radius:4px; border:1px solid var(--sc); background:radial-gradient(#1d3a6c,#081020); }
#hudlv { border-radius:2px; background:var(--sg); }
#hudname { color:var(--st); font-weight:700; letter-spacing:.2px; } #hudname b { color:var(--sc); }
#hud .bar { border-radius:2px; background:#060d1c; box-shadow:inset 0 0 0 1px #24406e; overflow:hidden; } #hud .bar > div { border-radius:0; transition:width .25s ease-out; }
#hudbag { color:var(--sd); } #hudbag b { color:var(--sg); }
#bHunt, #leave { border-radius:4px; background:linear-gradient(180deg, rgba(20,40,78,.95), rgba(6,12,26,.95)); border:1px solid var(--sl); box-shadow:var(--glow), inset 0 1px 0 rgba(140,200,255,.3); color:var(--st); }
#bHunt { border-color:var(--sg); color:#ffe9a8; } #bHunt:active, #leave:active { transform:translateY(1px); background:var(--s3); }
.rbtn .bd, #bHunt .bd, #hmtabs .bd, .hm-tile .bd { border-radius:2px; background:#d8414a; border:1px solid #05080f; }
#stage > #mini { border-radius:4px; border:1px solid var(--sl); box-shadow:var(--glow); } #stage > #minilab { color:var(--sc); background:rgba(5,10,20,.8); border-radius:0 0 3px 3px; }
#cave { border-radius:4px; background:linear-gradient(180deg,#f5c85a,#b8892a); color:#1a1300; border:1px solid #05080f; box-shadow:0 0 12px rgba(245,200,90,.45); font-weight:800; text-align:center; }
.rbtn { background:radial-gradient(circle at 34% 30%, #24508f, #0a1730 72%); border:1px solid var(--sc); box-shadow:0 0 8px rgba(92,200,255,.35), 0 3px 8px #000a; }
.rbtn::after { color:var(--st); font-weight:700; }
#pad .sk { --ring:rgba(92,200,255,.6); border:2px solid #05080fcc; }
#toast, #news { border-radius:4px !important; }
#toast > *, #news > * { border-radius:4px !important; }
#stage.hero #toast > * { background:rgba(6,12,26,.92); border:1px solid var(--sl); color:var(--st); }
/* ตอนกำลังสู้: ปุ่มที่ไม่เกี่ยวกับการสู้จางลง จอโล่งขึ้น · หยุดสู้ 3 วินาทีกลับมาชัด */
#stage.fight .rbtn:not(#bAwk):not(#bCmd), #stage.fight #leave, #stage.fight #hudbag, #stage.fight #minilab, #stage.fight #bFold { opacity:.3; transition:opacity .4s; }
.rbtn, #leave, #hudbag, #minilab { transition:opacity .4s; }
/* พับปุ่มข้างจอ */
#bFold { position:absolute; left:8px; bottom:8px; z-index:3; display:none; width:44px; height:44px; min-height:0; padding:0; border-radius:4px; text-align:center; font:800 18px/1 system-ui,sans-serif; color:var(--sc); background:var(--s1); border:1px solid var(--sl); box-shadow:none; }
#stage.hero #bFold { display:block; } #stage.lefty #bFold { left:auto; right:8px; }
#stage.rbfold .rbtn:not(#bAwk) { display:none !important; } #stage.rbfold #rallybar, #stage.rbfold #cmdring { display:none !important; }
#stage.padedit.rbfold .rbtn { display:block !important; }
/* แถบเลือดบอส */
#bossbar { position:absolute; left:50%; top:84px; transform:translateX(-50%); width:min(44%,380px); z-index:2; display:none; pointer-events:none; }
#bossbar .bsn { display:flex; justify-content:space-between; align-items:baseline; gap:8px; font-weight:800; font-size:13px; color:#ffdede; text-shadow:0 1px 3px #000, 0 0 4px #000; white-space:nowrap; }
#bossbar .bsn span:first-child { overflow:hidden; text-overflow:ellipsis; }
#bossbar .bsb { position:relative; height:12px; margin-top:2px; background:#1a0b10; border:1px solid #a8323c; box-shadow:0 0 10px rgba(255,70,70,.35); }
#bossbar .bsb i { position:absolute; left:0; top:0; bottom:0; width:100%; height:auto; box-shadow:none; background:#ffd9a0; transition:width .7s ease-out; }
#bossbar .bsb b { position:absolute; left:0; top:0; bottom:0; background:linear-gradient(90deg,#a8232e,#ff5a5a); transition:width .12s linear; }
#bossbar .bst { margin-top:2px; font-size:11.5px; color:#f3dede; text-shadow:0 1px 3px #000, 0 0 4px #000; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; text-align:center; }
@media (max-height:430px) { #bossbar { top:80px; } #bossbar .bst { display:none; } }
@media (max-width:640px) and (orientation:portrait) { #bossbar { top:262px; width:70%; } }

/* ---------- เมนูผู้กล้า: หน้าต่างระบบ ---------- */
#hmenu { padding:6px; background:rgba(2,5,12,.72); }
#hmbox { max-width:960px; background-color:rgba(4,14,26,.96); background-image:linear-gradient(rgba(79,195,247,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(79,195,247,.05) 1px,transparent 1px); background-size:32px 32px; border:1px solid #4fc3f7; border-radius:4px; box-shadow:0 0 18px #29b6f655, inset 0 0 30px #29b6f622, 0 16px 50px #000; overflow:visible; animation:sysin .16s ease-out; }
#hmhd { background:linear-gradient(90deg, rgba(47,111,208,.35), rgba(5,10,20,.2)); border-bottom:1px solid var(--sl); padding:5px 6px 5px 10px; border-radius:3px 3px 0 0; }
#hmface { border-radius:4px; border:1px solid var(--sc); background:radial-gradient(#1d3a6c,#081020); width:40px; height:40px; }
#hmttl b { color:var(--sc); letter-spacing:.4px; } #hmttl span { color:var(--sd); }
#hmx { border-radius:4px; background:var(--s2); border:1px solid var(--sl); color:var(--st); box-shadow:none; }
#hmtabs { background:rgba(5,10,20,.6); gap:4px; }
#hmtabs .tl { display:block; line-height:1.1; font-weight:700; font-size:10.5px; letter-spacing:.5px; white-space:nowrap; } #hmtabs .tl small { display:block; font-size:10px; font-weight:400; letter-spacing:0; opacity:.8; } #hmtabs .tl, #hmtabs .tl small { color:inherit; } body #hmtabs button[aria-pressed="true"] .tl { color:#fff; text-shadow:0 0 8px rgba(92,200,255,.7); }
#hmtabs button { border-radius:3px; background:transparent; border:1px solid #1b335e; box-shadow:none; color:var(--sd); }
body #hmtabs button[aria-pressed="true"] { background:var(--s3); border-color:var(--sc); color:#fff; box-shadow:inset 3px 0 0 var(--sc), 0 0 10px rgba(92,200,255,.3); }
#hmbody { min-height:0; flex:1; }
.hm-h { color:var(--sc); letter-spacing:.6px; text-transform:none; } .hm-h small { color:var(--sd); }
.hm-h::before { content:""; width:3px; height:13px; background:var(--sc); box-shadow:0 0 6px var(--sc); flex:none; }
.hm-card, .hm-tile, .hm-stat { border-radius:4px; background:linear-gradient(180deg,#10224a,#0a1630); border:1px solid #24406e; box-shadow:inset 0 1px 0 rgba(140,200,255,.12); }
.hm-card b, .hm-tile b, .hm-stat b { color:#fff; } .hm-card p, .hm-tile span, .hm-stat span { color:var(--sd); } .hm-card .lv, .hm-stat em { color:var(--sg); }
.hm-card .gi { border-radius:4px; border:1px solid #05080f; }
.hm-tile:active, #hmtabs button:active { transform:translateY(1px); }
.hm-go { border-radius:3px; background:linear-gradient(180deg,#ffd978,#c9972c); border:1px solid #05080f; }
.hm-go.blue { background:linear-gradient(180deg,#58a6ff,#1f56c0); } .hm-go.dark { background:var(--s2); border-color:var(--sl); color:var(--st); }
.hm-go.green { background:linear-gradient(180deg,#63e08a,#1f8a4a); }
.gacts .hm-go, .gbtns .hm-go { border-radius:3px; }
#hmbody > .hm-btns > button:not(.hm-go) { border-radius:3px; background:transparent; border:1px solid #24406e; color:var(--sd); box-shadow:none; }
#hmbody > .hm-btns > button[aria-pressed="true"] { background:var(--s3); border-color:var(--sc); color:#fff; }
.hm-stat button { border-radius:4px; }
#hmbody > .hm-duel { display:flex; align-items:center; gap:8px; width:100%; flex:none; min-height:48px; padding:6px 12px; border-radius:4px; font-size:14.5px; text-align:left; color:#ffe9a8; background:linear-gradient(90deg, rgba(245,200,90,.28), rgba(245,200,90,.06)); border:1px solid #c9972c; box-shadow:0 0 10px rgba(245,200,90,.25); }
#hmbody > .hm-duel small { margin-left:auto; color:var(--sd); font-weight:600; }
@media (min-width:640px) and (orientation:landscape) {
  #hmbox { display:grid; grid-template-columns:164px minmax(0,1fr); grid-template-rows:auto minmax(0,1fr); height:100%; }
  #hmhd { grid-column:1 / -1; }
  #hmtabs { grid-template-columns:1fr 1fr; align-content:start; overflow-y:auto; border-right:1px solid #1b335e; scrollbar-width:none; }
  #hmtabs button { min-height:50px; font-size:12px; }
}
@media (max-height:430px) { #hmhd { padding:3px 5px 3px 8px; } #hmface { width:34px; height:34px; } #hmttl b { font-size:14.5px; } #hmtabs button { min-height:46px; } #hmx { width:40px; height:40px; } }
#hmq { width:100%; min-height:44px; margin:0 0 8px; padding:8px 12px; border-radius:4px; border:1px solid var(--sl); background:#060d1c; color:var(--st); font:600 15px/1.2 system-ui,'Noto Sans Thai',sans-serif; outline:none; } #hmq:focus { border-color:var(--sc); box-shadow:0 0 10px rgba(92,200,255,.35); } #hmq::placeholder { color:#6f86aa; font-weight:500; }
#bFold { box-shadow:0 0 0 1px var(--sc), 0 0 10px rgba(92,200,255,.35); }
/* ---------- ปรับปรุง UI รอบ 3 (หน้าเมือง มือถือแนวนอน): แผงสูงเต็มจอ แถวแท็บเตี้ยลง ตัวหนังสือใหญ่ขึ้น ---------- */
@media (orientation:landscape) and (max-height:500px) and (min-width:600px) {
  #ctl:has(#sheet[style*="flex"]) #tabs { margin-right:min(480px,56vw); }
  #ctl:has(#sheet[style*="flex"]) #sheet { bottom:0; padding-bottom:env(safe-area-inset-bottom); width:min(480px,56vw); border-radius:6px 0 0 0; }
  #cgrp { padding:4px 4px 0; gap:3px; } #ctl #cgrp button { min-height:36px; font-size:14px; border-radius:4px; } #ctl #cgrp button.x { width:38px; }
  #sheethd { padding:3px 4px 3px 8px; gap:6px; } #ctl #pills button { min-height:32px; padding:0 12px; font-size:13.5px; }
  #sheethd > b, #sheethd > span:first-child { font-size:14px; }
  .bcard { padding:6px 6px 7px; gap:3px; } .bcard .pic { width:52px; height:52px; }
}
.sec { font-size:16px; } .chip { height:28px; font-size:13.5px; } .bcard > b { font-size:15px; } .bcard p { font-size:13.5px; line-height:1.45; } .bcard .bstat { font-size:12.5px; } .bgroup { font-size:14px; }
#day, #season { font-size:11.5px; } #tabbody { font-size:14px; line-height:1.45; } #tabbody small { font-size:max(12px, .88em); }
/* ---------- ปรับปรุง UI รอบ 1 (HUD และเมนูผู้กล้า): ตัวหนังสือใหญ่ขึ้น ป้ายไทยนำ ปุ่มที่ล็อกไม่รก ---------- */
#hmtabs .tl { display:flex; flex-direction:column-reverse; gap:1px; font-size:8.5px; font-weight:600; letter-spacing:1.2px; color:#7f95b8; } #hmtabs .tl small { font-size:14px; font-weight:800; letter-spacing:0; opacity:1; color:var(--st); }
body #hmtabs button[aria-pressed="true"] .tl { color:#bfe6ff; } #hmtabs button img { width:24px; height:24px; }
#hmbody { font-size:14px; line-height:1.45; }
.hm-h { font-size:14px; } .hm-h small, .hm-card .hm-btns small { font-size:12px; } .hm-card b { font-size:15.5px; } .hm-card b small { font-size:12.5px; } .hm-card .lv { font-size:13px; } .hm-card p { font-size:13.5px; line-height:1.5; }
.hm-go { font-size:14px; } .hm-go:disabled { font-size:12.5px; } .hm-go small { font-size:11.5px; } .hm-tile b { font-size:14.5px; } .hm-tile span { font-size:12.5px; line-height:1.35; } .hm-btns > button:not(.hm-go) { font-size:13.5px; } .hm-stat b { font-size:15px; } .hm-stat span { font-size:12.5px; }
#hmbody small, #hmbody span { font-size:max(12px, 1em * .88); }
#hud { font-size:12.5px; } #hud .bar { height:16px; } #hud .bar span { font:700 11.5px/15px system-ui,'Noto Sans Thai',sans-serif; } #hudbag { font-size:12.5px; }
.rbtn::after { margin-top:2px; padding:1px 6px; border-radius:8px; background:rgba(4,9,20,.78); font-size:11.5px; text-shadow:none; color:#eaf3ff; }
#pad .sk .nm { padding:0 5px; border-radius:7px; background:rgba(4,9,20,.72); font-size:11px; text-shadow:none; }
#pad .sk.lock { opacity:.55; } #pad .sk.lock .cdt { inset:auto 0 -3px 0; font-size:10.5px; font-weight:700; } #pad .sk.lock .cdt, #pad .sk.lock .nm { color:#b8c6dc; } #pad .sk.lock .nm { display:none; }
@media (min-width:521px) and (max-height:430px) { #bHome { top:78px; } #bMount { top:132px; } #bRally { top:186px; } #bAwk { top:240px; } #bParty { top:294px; } #bWeek { top:284px; } #bWeek::after { left:0; transform:none; } #rallybar { top:188px; } #bCmd { top:190px; } #cmdring { top:207px; } }
@media (max-height:430px) { #hud { transform:scale(.96); } #hmtabs .tl small { font-size:13px; } #hmtabs .tl { font-size:0; gap:0; } }

/* ---------- หน้าต่างเลือก/ยืนยัน และโหมดปกครอง: ใช้โทนเดียวกัน ---------- */
#pickbox, #loginbox { background:linear-gradient(180deg,#0e1b36,#070d1c) !important; border:1px solid var(--sl) !important; border-radius:4px !important; box-shadow:var(--glow), 0 16px 50px #000 !important; }
.ui button, button.ui { border-radius:4px; border:1px solid #24406e; background:linear-gradient(180deg,#17305c,#0d1c38); box-shadow:inset 0 1px 0 rgba(140,200,255,.16); color:var(--st); }
.ui button[aria-pressed="true"], button.ui[aria-pressed="true"] { background:var(--s3); border-color:var(--sc); color:#fff; box-shadow:inset 0 -3px 0 var(--sc), 0 0 10px rgba(92,200,255,.3); }
.hm-go:disabled { background:#16233c; border-color:#24406e; color:#8fa0bc; box-shadow:none; }
header.ui { background:linear-gradient(180deg,#12244a,#070d1c); border-bottom:1px solid var(--sl); box-shadow:0 2px 10px rgba(47,111,208,.25); }
#ctl.ui { background:#05080f; }
#sheet, #card.ui { background:linear-gradient(180deg,#0f1f40,#070d1c); border-top:1px solid var(--sc); border-radius:6px 6px 0 0; box-shadow:0 -4px 16px rgba(47,111,208,.25); }
#card h2 { background:#0a1630; border-radius:6px 6px 0 0; border-bottom:1px solid var(--sl); }
#tabs { background:linear-gradient(180deg,#0a1630,#05080f); border-top:1px solid var(--sl); }
#ctl #tabs button { border-radius:3px; }
#ctl #tabs button[aria-pressed="true"], #ctl #cgrp button[aria-pressed="true"], #squadbar.ui #squadrow button[aria-pressed="true"] { background:var(--s3); border-color:var(--sc); color:#fff; box-shadow:inset 0 3px 0 var(--sc), 0 0 10px rgba(92,200,255,.3); }
#ctl #cgrp button, #ctl #pills button { border-radius:4px; }
.ui button:disabled, .ui button.go:disabled, .ui button.up:disabled, .ui button.bad:disabled { background:#101a2e; border-color:#1b2c4c; color:#7f90ad; }
.ui #picklist button:disabled { background:#0c1526; border-color:#1b2c4c; color:#9fb0cc; }
#pickbox h1, #pickbox #picktitle { color:var(--sc); }
#enter.ui { border-radius:4px; box-shadow:0 0 14px rgba(245,200,90,.5), 0 3px 0 #000a; }
/* ---------- หน้า SKILLS: โทนเดียวกับหน้าต่างสถานะ (กริด ขอบเรืองฟ้า มุมวงเล็บ ตัวเลขเรือง) ---------- */
#hmbody { --hc:#4fc3f7; --hl:#7fd8ff; --hb:#2f6f93; --hw:#dff6ff; --hm:#8fc6e2; }
.hm-h .t i { display:inline; width:auto; height:auto; background:none; box-shadow:none; border:0; font-style:normal; font-weight:400; font-size:11.5px; color:var(--hm); letter-spacing:0; margin-left:4px; }
.hm-h > .t { letter-spacing:1.5px; color:var(--hl); text-shadow:0 0 8px rgba(79,195,247,.55); }
.skhd, .skc, .skbox { position:relative; border-radius:2px; background-color:#040d18; background-image:linear-gradient(rgba(79,195,247,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(79,195,247,.055) 1px,transparent 1px); background-size:24px 24px; }
.skhd::before, .skhd::after, .skbox::before, .skbox::after { content:""; position:absolute; width:14px; height:14px; pointer-events:none; border:0 solid var(--hl); }
.skhd::before, .skbox::before { left:-1px; top:-1px; border-left-width:2px; border-top-width:2px; } .skhd::after, .skbox::after { right:-1px; bottom:-1px; border-right-width:2px; border-bottom-width:2px; }
.skhd { gap:16px; padding:10px 14px; border:1px solid var(--hc); box-shadow:0 0 18px rgba(41,182,246,.35), inset 0 0 30px rgba(41,182,246,.13); }
.skhd h4 { margin:0; display:flex; align-items:baseline; gap:10px; font-size:19px; font-weight:700; color:#f2fcff; letter-spacing:6px; text-shadow:0 0 10px var(--hc); }
.skhd h4 small { font-size:11.5px; font-weight:400; letter-spacing:0; color:var(--hm); text-shadow:none; }
.skhd .skkv { display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 10px; font-size:12px; color:var(--hm); }
.skhd .skkv > span { font-size:10.5px; letter-spacing:1.5px; color:var(--hm); line-height:1.1; } .skhd .skkv > span small { display:block; font-size:10px; letter-spacing:0; color:#6f9bb6; line-height:1.2; }
.skhd .skkv > b { font-size:20px; color:#fff; text-shadow:0 0 10px var(--hc); font-variant-numeric:tabular-nums; margin-right:8px; } .skhd .skkv > b i { display:inline; width:auto; height:auto; box-shadow:none; font-style:normal; font-size:12px; color:var(--hm); text-shadow:none; }
.skhd .skkv em { padding:2px 8px; border:1px solid var(--sg); color:var(--sg); font-size:11.5px; letter-spacing:1px; line-height:1.15; box-shadow:0 0 8px rgba(245,200,90,.35); } .skhd .skkv em small { display:block; font-size:10px; letter-spacing:0; }
.skhd > div > small { color:#6f9bb6; font-size:11px; }
.skorb { width:74px; height:74px; border-radius:2px; display:grid; place-content:center; gap:0; background:rgba(5,16,28,.8); border:1px solid var(--hb); box-shadow:inset 0 0 14px rgba(41,182,246,.15); color:var(--hm); line-height:1.05; }
.skorb small { font-size:9.5px; font-weight:600; letter-spacing:1.5px; color:var(--hm); } .skorb small + b + small { letter-spacing:0; font-weight:400; }
.skorb b { font-size:32px; font-weight:700; color:#fff; text-shadow:0 0 12px var(--hc); font-variant-numeric:tabular-nums; }
.skorb.live { border-color:var(--hc); animation:skorbh 1.6s ease-in-out infinite; } @keyframes skorbh { 50% { box-shadow:0 0 18px rgba(79,195,247,.7), inset 0 0 18px rgba(41,182,246,.3); } }
.skc { border:1px solid var(--hb); box-shadow:inset 3px 0 0 var(--t), inset 0 0 22px rgba(41,182,246,.1); }
.skc:hover { border-color:var(--hc); } .skc.off { opacity:.78; }
.skc.t3 { border-color:#8a6d1e; box-shadow:inset 3px 0 0 var(--t), inset 0 0 22px rgba(245,200,90,.12), 0 0 12px rgba(245,200,90,.2); }
.skring .bg { stroke:#0a1a2c; } .skring img { border-radius:2px; } .skring b { border-radius:2px; background:#040d18; font-family:inherit; }
.skn b { font-size:16px; color:#fff; letter-spacing:.5px; }
.skn .tg, .skc .sks .ch { border-radius:2px; background:transparent; border:1px solid var(--hb); color:var(--hw); }
.skn .tg { font-size:10.5px; letter-spacing:1px; } .skn .tg small, .skt small { font-size:10.5px; letter-spacing:0; font-weight:400; color:var(--hm); }
.skt { letter-spacing:1.5px; font-size:12px; }
.sks .ch { background:rgba(5,16,28,.7); border-radius:2px; border-color:var(--hb); color:#fff; font-variant-numeric:tabular-nums; } .sks .ch small { color:var(--hm); letter-spacing:1px; font-weight:600; }
.sktr { border-top:1px solid rgba(79,195,247,.15); } .sktr > small { line-height:1.1; letter-spacing:1px; color:var(--hm); } .sktr .ln { background:var(--hb); }
.bn { border-radius:2px; font-family:inherit; } .bn.lock { background:transparent; border:1px dashed #1b3a52; color:#3f6480; letter-spacing:1px; }
.bn.on { background:#0b243a; border:1px solid var(--hl); color:#f2fcff; box-shadow:0 0 8px rgba(41,182,246,.35); }
.bn.pick { background:transparent; border:1px solid var(--sg); color:var(--sg); box-shadow:0 0 10px rgba(245,200,90,.4); letter-spacing:.5px; }
.skup { border-radius:2px; min-width:84px; background:rgba(5,16,28,.6); border:1px solid var(--hc); color:#e8f9ff; box-shadow:0 0 12px rgba(41,182,246,.4), inset 0 0 10px rgba(41,182,246,.2); }
.skup b { font-size:13px; letter-spacing:1.5px; text-shadow:0 0 8px var(--hc); } .skup small { color:var(--hm); font-weight:400; }
.skup:disabled { background:transparent; border-color:#1b3a52; color:#3f6480; box-shadow:none; } .skup:disabled b { text-shadow:none; } .skup:disabled small { color:#3f6480; }
.skup.max:disabled { background:transparent; border-color:var(--sg); color:var(--sg); box-shadow:0 0 10px rgba(245,200,90,.35); }
.skov { background:rgba(2,6,12,.82); }
.skbox { border:1px solid var(--hc); box-shadow:0 0 22px rgba(41,182,246,.4), inset 0 0 40px rgba(41,182,246,.13), 0 16px 40px #000; }
.skx { border-radius:3px; background:transparent; border:1px solid var(--hb); color:var(--hl); }
.skdh b { color:#fff; letter-spacing:1px; text-shadow:0 0 10px rgba(79,195,247,.5); } .skdh span { letter-spacing:1px; } .skdh span small { color:var(--hm); letter-spacing:0; font-weight:400; }
.skdd { color:var(--hw); }
.skmx, .brlv { border-radius:2px; background:rgba(5,16,28,.75); border:1px solid var(--hb); } .skmx b { color:var(--hw); letter-spacing:1px; } .skmx b small { color:var(--hm); font-weight:400; letter-spacing:0; } .skmx div { color:var(--hm); }
.skmx i { display:block; width:auto; height:9px; box-sizing:border-box; border-radius:6px; background:transparent; border:1px solid var(--hl); padding:1px; box-shadow:0 0 8px rgba(41,182,246,.35); } .skmx u { border-radius:4px; background:#d8f4ff; box-shadow:0 0 8px var(--hl); }
.skms { color:var(--hm); }
.brlv { color:var(--hm); letter-spacing:1px; } .brlv b { color:#fff; text-shadow:0 0 8px var(--hc); }
.brc { border-radius:2px; background:rgba(5,16,28,.7); border:1px solid var(--hb); box-shadow:none; } .brc b { color:#fff; } .brc span { color:var(--hm); }
.brc.on { background:#0b243a; border-color:var(--hl); box-shadow:0 0 10px rgba(41,182,246,.4); } body .brc:disabled { background:transparent; border:1px dashed #1b3a52; }
.brt small { color:var(--hl); letter-spacing:1.5px; } .brt b { color:#fff; text-shadow:0 0 10px var(--hc); }
.brbig { border-radius:2px; background:rgba(5,16,28,.8); border:1px solid var(--hb); box-shadow:inset 0 0 20px rgba(41,182,246,.12); }
.brbig .bri { border-radius:2px; background:#0b243a; box-shadow:0 0 0 1px var(--hl), 0 0 14px rgba(41,182,246,.5); } .brbig span { color:var(--hm); }
.brbig em { border-radius:2px; background:transparent; border:1px solid var(--hc); color:#e8f9ff; letter-spacing:.5px; box-shadow:0 0 8px rgba(41,182,246,.4); }
.brbig.on { background:#0b243a; border-color:var(--sg); box-shadow:0 0 14px rgba(245,200,90,.35); } .brbig.on em { background:transparent; border-color:var(--sg); color:var(--sg); }
.hm-card b small { font-size:11px; font-weight:400; color:var(--hm); margin-left:4px; }
/* แผงทางลัด: รวมปุ่มข้างจอเป็นการ์ดใหญ่มีชื่อ */
#bFold { font:800 10px/1.15 system-ui,'Noto Sans Thai',sans-serif; color:var(--st); } #bFold b { display:block; font-size:17px; line-height:.9; color:var(--sc); }
#qpanel { position:absolute; left:58px; bottom:8px; z-index:6; display:none; grid-template-columns:1fr 1fr; gap:6px; width:236px; padding:6px; background:var(--s1); border:1px solid var(--sl); border-radius:4px; box-shadow:var(--glow), 0 8px 24px #000; transform-origin:0 100%; }
#qpanel.on { display:grid; animation:sysin .14s ease-out; } #stage.lefty #qpanel { left:auto; right:58px; transform-origin:100% 100%; }
#qpanel button { min-height:48px; padding:4px 6px; display:flex; align-items:center; gap:6px; border-radius:3px; background:var(--s2); border:1px solid #24406e; box-shadow:none; color:var(--st); font-size:12.5px; font-weight:700; text-align:left; line-height:1.15; }
#qpanel button:active { background:var(--s3); } #qpanel button img { width:22px; height:22px; image-rendering:pixelated; margin:0; flex:none; }
#qpanel button.w { grid-column:1 / -1; justify-content:center; min-height:44px; color:var(--sd); font-weight:600; }
/* เลเวลอัป · เลือดต่ำ */
@keyframes lvup { 0% { opacity:0; transform:translate(-50%,-50%) scaleX(.2); } 12% { opacity:1; transform:translate(-50%,-50%) scaleX(1); } 80% { opacity:1; } 100% { opacity:0; transform:translate(-50%,-80%); } }
#lvup { position:absolute; left:50%; top:30%; transform:translate(-50%,-50%); z-index:5; pointer-events:none; display:none; padding:7px 44px; text-align:center; white-space:nowrap; background:linear-gradient(90deg, transparent, rgba(8,15,30,.94) 22%, rgba(8,15,30,.94) 78%, transparent); border-top:1px solid var(--sc); border-bottom:1px solid var(--sc); color:#fff; font-weight:800; font-size:21px; letter-spacing:2px; text-shadow:0 0 12px var(--sc); }
#lvup small { display:block; font-size:12px; font-weight:700; color:var(--sg); letter-spacing:1px; text-shadow:none; } #lvup.on { display:block; animation:lvup 1.9s ease-out forwards; }
@keyframes hudlow { 50% { border-color:#ff5a5a; box-shadow:0 0 16px rgba(255,70,70,.75); } } #hud.low { animation:hudlow .9s infinite; }
/* โหมดปกครอง: การ์ด "ต้องทำตอนนี้" */
#todo { position:absolute; left:8px; bottom:8px; z-index:2; display:none; flex-direction:column; gap:4px; width:min(256px,62%); padding:6px; background:var(--s1); border:1px solid var(--sl); border-radius:4px; box-shadow:var(--glow); }
#todo.on { display:flex; } #stage.hero #todo { display:none; }
#todo > b { display:flex; align-items:center; gap:6px; padding:0 2px; font-size:12.5px; color:var(--sc); letter-spacing:.5px; } #todo > b::before { content:""; width:3px; height:12px; background:var(--sc); }
#todo button { min-height:44px; display:flex; align-items:center; gap:8px; padding:4px 10px; border-radius:3px; background:var(--s2); border:1px solid #24406e; box-shadow:none; text-align:left; color:#fff; font-size:13px; font-weight:700; line-height:1.2; }
#todo button small { display:block; font-size:11.5px; font-weight:500; color:var(--sd); } #todo button em { margin-left:auto; font-style:normal; font-size:12px; color:var(--sg); white-space:nowrap; }

/* ---------- ปรับปรุง UI รอบ 4 (มือถือแนวนอน: หน้าเข้าเกม รายการเลือก ป้ายปุ่มริมจอ ป๊อปอัป) ---------- */
@media (orientation:landscape) and (max-height:500px) {
  #pick.ui, #login.ui, #pick, #login { padding:6px; }
  #loginbox { max-width:760px !important; grid-template-columns:repeat(3,1fr); gap:8px 10px !important; padding-bottom:10px !important; align-content:start; }
  #loginbox > :not(h1) { margin:0 !important; } #loginbox label:first-of-type { margin-left:12px !important; } #loginbox label:nth-of-type(3) { margin-right:12px !important; }
  #loginbox h1 { grid-column:1 / -1; padding:8px 16px 7px !important; font-size:19px !important; } #loginbox h1 small { display:inline !important; margin-left:10px; }
  #loginbox > p { grid-column:1 / -1; margin:0 12px !important; min-height:0 !important; } #loginbox p:empty { display:none; }
  #loginbox button { min-height:46px !important; } #loginbox > #lgo { grid-column:1 / 3; margin-left:12px !important; } #loginbox > #lsolo { margin-right:12px !important; } #loginbox > #lcont { grid-column:1 / -1; margin:0 12px !important; }
}
/* ป้ายใต้ปุ่มกลมริมซ้าย: ชิดขอบปุ่มแทนกึ่งกลาง ไม่ให้ตัวหนังสือล้นขอบจอ */
.rbtn::after { left:0 !important; transform:none !important; } #stage.lefty .rbtn::after { left:auto !important; right:0; }

/* ---------- ปรับปรุง UI รอบ 5: หน้าต่างรายการเลือก ออกแบบใหม่ทั้งหมด ----------
   เดิม: กล่องแคบกลางจอ ปุ่มเม็ดยาเรียงลงมาแถวเดียว ต้องเลื่อน · ใหม่: แผงกว้าง หัวเตี้ย ตัวเลือกเป็นการ์ดเรียงหลายคอลัมน์ เห็นครบในจอเดียว
   ตัวเลือกที่กดไม่ได้เป็นแถบข้อมูลเรียบ ๆ ไม่ใช่ปุ่ม · ปิดด้วย × หรือแตะนอกแผง (ไม่มีแถว "ยกเลิก" กินที่) */
body #pick { padding:10px 14px !important; background:rgba(3,7,16,.74) !important; }
body #pickbox { max-width:900px !important; width:100%; border-radius:8px !important; background:linear-gradient(180deg,#0c1a34,#070e1e) !important; border:1px solid #2b4a7e !important; box-shadow:0 0 0 1px #000, 0 18px 50px #000 !important; outline:0 !important; }
body #pick h1 { padding:9px 100px 8px 16px !important; font-size:16px !important; line-height:1.25 !important; color:#eaf3ff !important; background:linear-gradient(90deg,#16356a,#0b1832 70%) !important; border-bottom:1px solid #2b4a7e !important; letter-spacing:0 !important; }
body #pickhd { top:5px !important; right:8px !important; gap:6px !important; } body #pickhd button { width:34px !important; height:34px !important; min-height:0 !important; border-radius:6px !important; font-size:17px !important; padding:0 !important; }
body #pickdesc { padding:8px 16px 0 !important; font-size:12.5px !important; line-height:1.45 !important; color:#9fb4d6 !important; }
body #picklist { grid-template-columns:repeat(auto-fill,minmax(232px,1fr)) !important; gap:8px !important; padding:10px 12px 12px !important; }
body #picklist button { display:block; min-height:56px !important; padding:8px 12px 9px 13px !important; text-align:left; border-radius:6px !important; background:#10223f !important; border:1px solid #25426f !important; border-left:3px solid #4aa3ff !important; box-shadow:none !important; color:#eaf3ff !important; line-height:1.3 !important; font-size:14px !important; font-weight:600; }
body #picklist button b { display:block; font-size:14.5px !important; font-weight:800; color:#fff; } body #picklist button span { display:block; margin-top:3px !important; font-size:12px !important; font-weight:400; line-height:1.4; color:#a9bcda !important; }
body #picklist button:active { background:#1a3564 !important; transform:translateY(1px); }
body #picklist button.go, body #picklist button.up { border-left-color:#5fd38a !important; background:#0f2f24 !important; }
body #picklist button:disabled { background:transparent !important; border-color:#172846 !important; border-left-color:#2a3d5e !important; color:#8ea2c2 !important; } body #picklist button:disabled b { color:#9fb0cc; font-weight:700; } body #picklist button:disabled span { color:#7f93b3 !important; }
body #picklist button.cancel { display:none !important; }
@media (max-width:520px) { body #picklist { grid-template-columns:1fr !important; } }
`;
export function sysInit(stage) {
  const st = document.createElement("style"); st.id = "sysui"; st.textContent = CSS; document.head.appendChild(st);
  const bb = document.createElement("div"); bb.id = "bossbar"; bb.innerHTML = '<div class="bsn"><span></span><span></span></div><div class="bsb"><i></i><b></b></div><div class="bst"></div>'; stage.appendChild(bb);
  const f = document.createElement("button"); f.id = "bFold"; f.setAttribute("aria-label", "พับ/กางปุ่มข้างจอ"); stage.appendChild(f);
  let fold = true; try { const v = localStorage.getItem("seven-fold2"); if (v !== null) fold = v === "1"; } catch { /* ไม่มีที่เก็บ */ }   // ค่าเริ่มต้น: พับปุ่มข้างจอ จอโล่ง กดทางลัดเมื่อต้องใช้
  const qp = document.createElement("div"); qp.id = "qpanel"; stage.appendChild(qp);
  for (const [id, cls] of [["lvup", ""], ["todo", "ui"]]) { const e = document.createElement("div"); e.id = id; if (cls) e.className = cls; stage.appendChild(e); }
  f.innerHTML = "<b>≡</b>ทางลัด";
  const set = v => { fold = v; stage.classList.toggle("rbfold", v); try { localStorage.setItem("seven-fold2", v ? "1" : "0"); } catch { /* ไม่มีที่เก็บ */ } };
  const close = () => qp.classList.remove("on");
  const open = () => {                                // สร้างจากปุ่มข้างจอที่เกมเปิดให้ใช้อยู่ตอนนี้ กดแล้วเรียกปุ่มจริง
    qp.innerHTML = "";
    for (const o of stage.querySelectorAll(".rbtn")) { if (o.style.display === "none" || !o.dataset.l || o.id === "bAwk" || o.id === "bCmd") continue;
      const t = document.createElement("button"), im = o.querySelector("img"); t.innerHTML = (im ? im.outerHTML : "") + "<span></span>"; t.lastChild.textContent = o.dataset.l; t.onclick = () => { close(); o.click(); }; qp.appendChild(t); }
    const w = document.createElement("button"); w.className = "w"; w.textContent = fold ? "แสดงปุ่มข้างจอตลอด" : "ซ่อนปุ่มข้างจอ (จอโล่ง)"; w.onclick = () => { set(!fold); close(); }; qp.appendChild(w);
    qp.classList.add("on");
  };
  set(fold); f.onclick = () => (qp.classList.contains("on") ? close() : open());
  stage.addEventListener("pointerdown", e => { if (qp.classList.contains("on") && !qp.contains(e.target) && e.target !== f && !f.contains(e.target)) close(); }, true);
  return bb;
}
// อัปเดตแถบบอส: m = บอสที่กำลังสู้ (หรือ null) · เรียกไม่เกิน 10 ครั้ง/วินาที
export function bossBar(bb, m, name, tip) {
  if (!m) { if (bb._on) { bb._on = 0; bb.style.display = "none"; } return; }
  const k = Math.max(0, Math.min(1, m.hp / (m.max || 1))), pc = Math.ceil(k * 100);
  if (!bb._on) { bb._on = 1; bb.style.display = "block"; }
  if (bb._n !== name) { bb._n = name; bb.querySelector(".bsn span").textContent = name; bb.querySelector(".bst").textContent = tip || ""; }
  if (bb._p !== pc) { bb._p = pc; bb.querySelector(".bsn span:last-child").textContent = pc + "%"; }
  const w = (k * 100).toFixed(1) + "%"; if (bb._w !== w) { bb._w = w; bb.querySelector(".bsb b").style.width = w; bb.querySelector(".bsb i").style.width = w; }
}
// แถบ "เลเวลอัป" กลางจอ
export function sysLevel(lv) { const e = document.getElementById("lvup"); if (!e) return; e.innerHTML = ""; const s = document.createElement("small"); s.textContent = "SYSTEM · เลเวลอัป"; e.appendChild(s); e.appendChild(document.createTextNode("LV " + lv)); e.classList.remove("on"); void e.offsetWidth; e.classList.add("on"); }
export function sysLow(on) { const e = document.getElementById("hud"); if (e && e._low !== on) { e._low = on; e.classList.toggle("low", on); } }
// การ์ด "ต้องทำตอนนี้" ในโหมดปกครอง: items = [{ t, s, go, fn }] สูงสุด 3 เรื่อง · ว่าง = ซ่อน
export function sysTodo(items) {
  const e = document.getElementById("todo"); if (!e) return; const key = items.map(i => i.t + "|" + i.s).join("~"); if (e._k === key) return; e._k = key;
  e.innerHTML = ""; e.classList.toggle("on", items.length > 0); if (!items.length) return;
  const h = document.createElement("b"); h.textContent = "ต้องทำตอนนี้ · " + items.length; e.appendChild(h);
  for (const it of items.slice(0, 3)) { const b = document.createElement("button"), d = document.createElement("div"), sm = document.createElement("small"), em = document.createElement("em"); d.textContent = it.t; sm.textContent = it.s; d.appendChild(sm); em.textContent = it.go + " ›"; b.appendChild(d); b.appendChild(em); b.onclick = it.fn; e.appendChild(b); }
}
