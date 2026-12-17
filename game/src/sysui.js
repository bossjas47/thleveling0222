// ธีม "หน้าต่างระบบ": น้ำเงินเข้ม ขอบฟ้าเรืองแสง มุมเหลี่ยม · ทับสไตล์เดิมทั้งโหมดผู้กล้า เมนูผู้กล้า และโหมดปกครอง
// แยกไฟล์จาก index.html เพื่อไม่ชนกับงานหน้าเมือง · แสงเรืองลดลงเองเมื่อเครื่องช้า (คลาส lowfx ที่ #stage)
const CSS = `
/* ---------- ตัวแปรกลาง: ทุกสีของ UI มาจากสีเผ่า (--acc) · ขนาดตัวอักษร 12/14/16/20 · มุม 4/8 · ปุ่มแตะ 44px ---------- */
:root { --acc:#6fb4e6; --a9:color-mix(in oklab, var(--acc) 18%, #fff); --a7:color-mix(in oklab, var(--acc) 62%, #fff); --a5:var(--acc);
  --a4:color-mix(in oklab, var(--acc) 58%, #07090d); --a3:color-mix(in oklab, var(--acc) 30%, #07090d); --a2:color-mix(in oklab, var(--acc) 13%, #090b10);
  --a1:color-mix(in oklab, var(--acc) 7%, #07090d); --a0:color-mix(in oklab, var(--acc) 3%, #040507);
  --ink:color-mix(in oklab, var(--acc) 6%, #f4f6fa); --ink2:color-mix(in oklab, var(--acc) 16%, #b4bcc8); --hit:44px; }
:root { --s0:var(--a0); --s1:color-mix(in srgb, var(--a1) 92%, transparent); --s2:var(--a2); --s3:var(--a3); --sl:var(--a5); --sc:var(--a7); --st:var(--a9); --sd:var(--ink2); --sg:#f5c85a; --glow:none;
  --p1:var(--a2); --p2:var(--a2); --p3:var(--a1); --hi:color-mix(in srgb, var(--a5) 40%, transparent); --lo:var(--a0); --text:var(--a9); --dim:var(--ink2); --line:var(--a3); --gold:#f0cf7a;
  --u0:var(--a0); --u1:var(--a3); --u2:var(--a2); --u3:var(--a1); --ul:var(--a3); --ul2:var(--a5); --ut:var(--a9); --ud:var(--ink2); --ug:#f5c85a; }
.lowfx { --glow:0 0 0 transparent; }
@keyframes sysin { from { opacity:0; transform:scaleY(.6); } to { opacity:1; transform:none; } }
@keyframes syspulse { 50% { box-shadow:0 0 0 1px var(--sc); } }

/* ---------- โหมดผู้กล้า: HUD ---------- */
#hud { background:linear-gradient(180deg, color-mix(in srgb, var(--a3) 94%, transparent), color-mix(in srgb, var(--a1) 94%, transparent)); border:1px solid var(--sl); border-radius:4px; box-shadow:inset 0 1px 0 color-mix(in srgb, var(--a7) 30%, transparent); }
#hudface { border-radius:4px; border:1px solid var(--sc); background:radial-gradient(var(--a3),var(--a1)); }
#hudlv { border-radius:4px; background:var(--sg); }
#hudname { color:var(--st); font-weight:700; letter-spacing:0; } #hudname b { color:var(--sc); }
#hud .bar { border-radius:4px; background:var(--a1); box-shadow:inset 0 0 0 1px var(--a3); overflow:hidden; } #hud .bar > div { border-radius:0; transition:width .25s ease-out; }
#hudbag { color:var(--sd); } #hudbag b { color:var(--sg); }
#bHunt, #leave { border-radius:4px; background:linear-gradient(180deg, color-mix(in srgb, var(--a3) 95%, transparent), color-mix(in srgb, var(--a1) 95%, transparent)); border:1px solid var(--sl); box-shadow:inset 0 1px 0 color-mix(in srgb, var(--a7) 30%, transparent); color:var(--st); }
#bHunt { border-color:var(--sg); color:#ffe9a8; } #bHunt:active, #leave:active { transform:translateY(1px); background:var(--s3); }
.rbtn .bd, #bHunt .bd, #hmtabs .bd, .hm-tile .bd { border-radius:4px; background:#c2323b; border:1px solid var(--a0); }
#stage > #mini { border-radius:4px; border:1px solid var(--sl); box-shadow:none; } #stage > #minilab { color:var(--sc); background:color-mix(in srgb, var(--a0) 80%, transparent); border-radius:0 0 4px 4px; }
#cave { border-radius:4px; background:linear-gradient(180deg,#f5c85a,#b8892a); color:var(--a1); border:1px solid var(--a0); box-shadow:none; font-weight:800; text-align:center; }
.rbtn { background:radial-gradient(circle at 34% 30%, var(--a4), var(--a2) 72%); border:1px solid var(--sc); box-shadow:0 3px 8px #000a; }
.rbtn::after { color:var(--st); font-weight:700; }
#pad .sk { --ring:color-mix(in srgb, var(--a7) 60%, transparent); border:2px solid color-mix(in srgb, var(--a0) 80%, transparent); }
#toast, #news { border-radius:4px; }
#toast > *, #news > * { border-radius:4px; }
#stage.hero #toast > * { background:color-mix(in srgb, var(--a1) 92%, transparent); border:1px solid var(--sl); color:var(--st); }
/* ตอนกำลังสู้: ปุ่มที่ไม่เกี่ยวกับการสู้จางลง จอโล่งขึ้น · หยุดสู้ 3 วินาทีกลับมาชัด */
#stage.fight .rbtn:not(#bAwk):not(#bCmd), #stage.fight #leave, #stage.fight #hudbag, #stage.fight #minilab, #stage.fight #bFold { opacity:.3; transition:opacity .4s; }
.rbtn, #leave, #hudbag, #minilab { transition:opacity .4s; }
/* พับปุ่มข้างจอ */
#bFold { position:absolute; left:8px; bottom:8px; z-index:3; display:none; width:44px; height:44px; min-height:0; padding:0; border-radius:4px; text-align:center; font:800 20px/1 system-ui,sans-serif; color:var(--sc); background:var(--s1); border:1px solid var(--sl); box-shadow:none; }
#stage.hero #bFold { display:block; } #stage.lefty #bFold { left:auto; right:8px; }
#stage.rbfold .rbtn:not(#bAwk) { display:none !important; } #stage.rbfold #rallybar, #stage.rbfold #cmdring { display:none !important; }
#stage.padedit.rbfold .rbtn { display:block; }
/* แถบเลือดบอส */
#bossbar { position:absolute; left:50%; top:84px; transform:translateX(-50%); width:min(44%,380px); z-index:2; display:none; pointer-events:none; }
#bossbar .bsn { display:flex; justify-content:space-between; align-items:baseline; gap:8px; font-weight:800; font-size:14px; color:#ffdede; text-shadow:0 1px 3px #000, 0 0 4px #000; white-space:nowrap; }
#bossbar .bsn span:first-child { overflow:hidden; text-overflow:ellipsis; }
#bossbar .bsb { position:relative; height:12px; margin-top:2px; background:#1a0b10; border:1px solid #a8323c; box-shadow:none; }
#bossbar .bsb i { position:absolute; left:0; top:0; bottom:0; width:100%; height:auto; box-shadow:none; background:#ffd9a0; transition:width .7s ease-out; }
#bossbar .bsb b { position:absolute; left:0; top:0; bottom:0; background:linear-gradient(90deg,#a8232e,#ff5a5a); transition:width .12s linear; }
#bossbar .bst { margin-top:2px; font-size:12px; color:#f3dede; text-shadow:0 1px 3px #000, 0 0 4px #000; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; text-align:center; }
@media (max-height:430px) { #bossbar { top:80px; } #bossbar .bst { display:none; } }
@media (max-width:640px) and (orientation:portrait) { #bossbar { top:262px; width:70%; } }

/* ---------- เมนูผู้กล้า: หน้าต่างระบบ ---------- */
#hmenu { padding:6px; background:color-mix(in srgb, var(--a0) 72%, transparent); }
#hmbox { max-width:960px; background-color:color-mix(in srgb, var(--a1) 96%, transparent);  border:1px solid var(--a7); border-radius:4px; box-shadow:0 16px 50px #000; overflow:visible; animation:sysin .16s ease-out; }
#hmhd { background:linear-gradient(90deg, color-mix(in srgb, var(--a5) 35%, transparent), color-mix(in srgb, var(--a0) 20%, transparent)); border-bottom:1px solid var(--sl); padding:5px 6px 5px 10px; border-radius:4px 4px 0 0; }
#hmface { border-radius:4px; border:1px solid var(--sc); background:radial-gradient(var(--a3),var(--a1)); width:40px; height:40px; }
#hmttl b { color:var(--sc); letter-spacing:0; } #hmttl span { color:var(--sd); }
#hmx { border-radius:4px; background:var(--s2); border:1px solid var(--sl); color:var(--st); box-shadow:none; }
#hmtabs { background:color-mix(in srgb, var(--a0) 60%, transparent); gap:4px; }
#hmtabs .tl { display:block; line-height:1.1; font-weight:700; font-size:12px; letter-spacing:0; white-space:nowrap; } #hmtabs .tl small { display:block; font-size:12px; font-weight:400; letter-spacing:0; opacity:.8; } #hmtabs .tl, #hmtabs .tl small { color:inherit; } body #hmtabs button[aria-pressed="true"] .tl { color:#fff; text-shadow:none; }
#hmtabs button { border-radius:4px; background:transparent; border:1px solid var(--a3); box-shadow:none; color:var(--sd); }
body #hmtabs button[aria-pressed="true"] { background:var(--s3); border-color:var(--sc); color:#fff;  }
#hmbody { min-height:0; flex:1; }
.hm-h { color:var(--sc); letter-spacing:0; text-transform:none; } .hm-h small { color:var(--sd); }

.hm-card, .hm-tile, .hm-stat { border-radius:4px; background:linear-gradient(180deg,var(--a2),var(--a2)); border:1px solid var(--a3); box-shadow:inset 0 1px 0 color-mix(in srgb, var(--a7) 12%, transparent); }
.hm-card b, .hm-tile b, .hm-stat b { color:#fff; } .hm-card p, .hm-tile span, .hm-stat span { color:var(--sd); } .hm-card .lv, .hm-stat em { color:var(--sg); }
.hm-card .gi { border-radius:4px; border:1px solid var(--a0); }
.hm-tile:active, #hmtabs button:active { transform:translateY(1px); }
.hm-go { border-radius:4px; background:linear-gradient(180deg,#ffd978,#c9972c); border:1px solid var(--a0); }
.hm-go.blue { background:linear-gradient(180deg,var(--a7),var(--a4)); } .hm-go.dark { background:var(--s2); border-color:var(--sl); color:var(--st); }
.hm-go.green { background:linear-gradient(180deg,#63e08a,#1f8a4a); }
.gacts .hm-go, .gbtns .hm-go { border-radius:4px; }
#hmbody > .hm-btns > button:not(.hm-go) { border-radius:4px; background:transparent; border:1px solid var(--a3); color:var(--sd); box-shadow:none; }
#hmbody > .hm-btns > button[aria-pressed="true"] { background:var(--s3); border-color:var(--sc); color:#fff; }
.hm-stat button { border-radius:4px; }
#hmbody > .hm-duel { display:flex; align-items:center; gap:8px; width:100%; flex:none; min-height:48px; padding:6px 12px; border-radius:4px; font-size:14px; text-align:left; color:#ffe9a8; background:linear-gradient(90deg, rgba(245,200,90,.28), rgba(245,200,90,.06)); border:1px solid #c9972c; box-shadow:none; }
#hmbody > .hm-duel small { margin-left:auto; color:var(--sd); font-weight:600; }
@media (min-width:640px) and (orientation:landscape) {
  #hmbox { display:grid; grid-template-columns:164px minmax(0,1fr); grid-template-rows:auto minmax(0,1fr); height:100%; }
  #hmhd { grid-column:1 / -1; }
  #hmtabs { grid-template-columns:1fr 1fr; align-content:start; overflow-y:auto; border-right:1px solid var(--a3); scrollbar-width:none; }
  #hmtabs button { min-height:50px; font-size:12px; }
}
@media (max-height:430px) { #hmhd { padding:3px 5px 3px 8px; } #hmface { width:34px; height:34px; } #hmttl b { font-size:14px; } #hmtabs button { min-height:46px; } #hmx { width:40px; height:40px; } }
#hmq { width:100%; min-height:44px; margin:0 0 8px; padding:8px 12px; border-radius:4px; border:1px solid var(--sl); background:var(--a1); color:var(--st); font:600 16px/1.2 system-ui,'Noto Sans Thai',sans-serif; outline:none; } #hmq:focus { border-color:var(--sc); box-shadow:none; } #hmq::placeholder { color:var(--a5); font-weight:500; }
#bFold { box-shadow:0 0 0 1px var(--sc); }
/* ---------- หน้าเมือง มือถือแนวนอน: แผงสูงเต็มจอ แถวแท็บเตี้ยลง ตัวหนังสือใหญ่ขึ้น ---------- */
@media (orientation:landscape) and (max-height:500px) and (min-width:600px) {
  #ctl:has(#sheet[style*="flex"]) #tabs { margin-right:min(480px,56vw); }
  #ctl:has(#sheet[style*="flex"]) #sheet { bottom:0; padding-bottom:env(safe-area-inset-bottom); width:min(480px,56vw); border-radius:8px 0 0 0; }
  #cgrp { padding:4px 4px 0; gap:3px; } #ctl #cgrp button { min-height:36px; font-size:14px; border-radius:4px; } #ctl #cgrp button.x { width:38px; }
  #sheethd { padding:3px 4px 3px 8px; gap:6px; } #ctl #pills button { min-height:32px; padding:0 12px; font-size:14px; }
  #sheethd > b, #sheethd > span:first-child { font-size:14px; }
  .bcard { padding:6px 6px 7px; gap:3px; } .bcard .pic { width:52px; height:52px; }
}
.sec { font-size:16px; } .chip { height:28px; font-size:14px; } .bcard > b { font-size:16px; } .bcard p { font-size:14px; line-height:1.45; } .bcard .bstat { font-size:12px; } .bgroup { font-size:14px; }
#day, #season { font-size:12px; } #tabbody { font-size:14px; line-height:1.45; } #tabbody small { font-size:max(12px, .88em); }
/* ---------- HUD และเมนูผู้กล้า: ตัวหนังสือใหญ่ขึ้น ป้ายไทยนำ ปุ่มที่ล็อกไม่รก ---------- */
#hmtabs .tl { display:flex; flex-direction:column-reverse; gap:1px; font-size:12px; font-weight:600; letter-spacing:0; color:var(--ink2); } #hmtabs .tl small { font-size:14px; font-weight:800; letter-spacing:0; opacity:1; color:var(--st); }
body #hmtabs button[aria-pressed="true"] .tl { color:var(--a9); } #hmtabs button img { width:24px; height:24px; }
#hmbody { font-size:14px; line-height:1.45; }
.hm-h { font-size:14px; } .hm-h small, .hm-card .hm-btns small { font-size:12px; } .hm-card b { font-size:16px; } .hm-card b small { font-size:12px; } .hm-card .lv { font-size:14px; } .hm-card p { font-size:14px; line-height:1.5; }
.hm-go { font-size:14px; } .hm-go:disabled { font-size:12px; } .hm-go small { font-size:12px; } .hm-tile b { font-size:14px; } .hm-tile span { font-size:12px; line-height:1.35; } .hm-btns > button:not(.hm-go) { font-size:14px; } .hm-stat b { font-size:16px; } .hm-stat span { font-size:12px; }
#hmbody small, #hmbody span { font-size:max(12px, 1em * .88); }
#hud { font-size:12px; } #hud .bar { height:16px; } #hud .bar span { font:700 12px/15px system-ui,'Noto Sans Thai',sans-serif; } #hudbag { font-size:12px; }
.rbtn::after { margin-top:2px; padding:1px 6px; border-radius:8px; background:color-mix(in srgb, var(--a0) 78%, transparent); font-size:12px; text-shadow:none; color:var(--a9); }
#pad .sk .nm { padding:0 5px; border-radius:8px; background:color-mix(in srgb, var(--a0) 72%, transparent); font-size:12px; text-shadow:none; }
#pad .sk.lock { opacity:.55; } #pad .sk.lock .cdt { inset:auto 0 -3px 0; font-size:12px; font-weight:700; } #pad .sk.lock .cdt, #pad .sk.lock .nm { color:var(--ink2); } #pad .sk.lock .nm { display:none; }
@media (min-width:521px) and (max-height:430px) { #bHome { top:78px; } #bMount { top:132px; } #bRally { top:186px; } #bAwk { top:240px; } #bParty { top:294px; } #bWeek { top:284px; } #bWeek::after { left:0; transform:none; } #rallybar { top:188px; } #bCmd { top:190px; } #cmdring { top:207px; } }
@media (max-height:430px) { #hud { transform:scale(.96); } #hmtabs .tl small { font-size:14px; } #hmtabs .tl { font-size:0; gap:0; } }

/* ---------- หน้าต่างเลือก/ยืนยัน และโหมดปกครอง: ใช้โทนเดียวกัน ---------- */
#pickbox, #loginbox { background:linear-gradient(180deg,var(--a2),var(--a1)); border:1px solid var(--sl); border-radius:4px; box-shadow:0 16px 50px #000; }
.ui button, button.ui { border-radius:4px; border:1px solid var(--a3); background:linear-gradient(180deg,var(--a3),var(--a2)); box-shadow:inset 0 1px 0 color-mix(in srgb, var(--a7) 16%, transparent); color:var(--st); }
.ui button[aria-pressed="true"], button.ui[aria-pressed="true"] { background:var(--s3); border-color:var(--sc); color:#fff; box-shadow:inset 0 -3px 0 var(--sc); }
.hm-go:disabled { background:var(--a2); border-color:var(--a3); color:var(--ink2); box-shadow:none; }
header.ui { background:linear-gradient(180deg,var(--a3),var(--a1)); border-bottom:1px solid var(--sl); box-shadow:0 2px 10px color-mix(in srgb, var(--a5) 25%, transparent); }
#ctl.ui { background:var(--a0); }
#sheet, #card.ui { background:linear-gradient(180deg,var(--a2),var(--a1)); border-top:1px solid var(--sc); border-radius:8px 8px 0 0; box-shadow:0 -4px 16px #0008; }
#card h2 { background:var(--a2); border-radius:8px 8px 0 0; border-bottom:1px solid var(--sl); }
#tabs { background:linear-gradient(180deg,var(--a2),var(--a0)); border-top:1px solid var(--sl); }
#ctl #tabs button { border-radius:4px; }
#ctl #tabs button[aria-pressed="true"], #ctl #cgrp button[aria-pressed="true"], #squadbar.ui #squadrow button[aria-pressed="true"] { background:var(--s3); border-color:var(--sc); color:#fff; box-shadow:inset 0 3px 0 var(--sc); }
#ctl #cgrp button, #ctl #pills button { border-radius:4px; }
.ui button:disabled, .ui button.go:disabled, .ui button.up:disabled, .ui button.bad:disabled { background:var(--a2); border-color:var(--a3); color:var(--ink2); }
.ui #picklist button:disabled { background:var(--a2); border-color:var(--a3); color:var(--ink2); }
#pickbox h1, #pickbox #picktitle { color:var(--sc); }
#enter.ui { border-radius:4px; box-shadow:0 3px 0 #000a; }
/* ---------- หน้า SKILLS: โทนเดียวกับหน้าต่างสถานะ (กริด ขอบเรืองฟ้า มุมวงเล็บ ตัวเลขเรือง) ---------- */
#hmbody { --hc:var(--a7); --hl:var(--a7); --hb:var(--a4); --hw:var(--a9); --hm:var(--a7); }
.hm-h .t i { display:inline; width:auto; height:auto; background:none; box-shadow:none; border:0; font-style:normal; font-weight:400; font-size:12px; color:var(--hm); letter-spacing:0; margin-left:4px; }
.hm-h > .t { letter-spacing:0; color:var(--hl); text-shadow:none; }
.skhd, .skc, .skbox { position:relative; border-radius:4px; background-color:var(--a1);  }
.skhd { gap:16px; padding:10px 14px; border:1px solid var(--hc); box-shadow:none; }
.skhd h4 { margin:0; display:flex; align-items:baseline; gap:10px; font-size:20px; font-weight:700; color:var(--a9); letter-spacing:0; text-shadow:none; }
.skhd h4 small { font-size:12px; font-weight:400; letter-spacing:0; color:var(--hm); text-shadow:none; }
.skhd .skkv { display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 10px; font-size:12px; color:var(--hm); }
.skhd .skkv > span { font-size:12px; letter-spacing:0; color:var(--hm); line-height:1.1; } .skhd .skkv > span small { display:block; font-size:12px; letter-spacing:0; color:var(--a5); line-height:1.2; }
.skhd .skkv > b { font-size:20px; color:#fff; text-shadow:none; font-variant-numeric:tabular-nums; margin-right:8px; } .skhd .skkv > b i { display:inline; width:auto; height:auto; box-shadow:none; font-style:normal; font-size:12px; color:var(--hm); text-shadow:none; }
.skhd .skkv em { padding:2px 8px; border:1px solid var(--sg); color:var(--sg); font-size:12px; letter-spacing:0; line-height:1.15; box-shadow:none; } .skhd .skkv em small { display:block; font-size:12px; letter-spacing:0; }
.skhd > div > small { color:var(--a5); font-size:12px; }
.skorb { width:74px; height:74px; border-radius:4px; display:grid; place-content:center; gap:0; background:color-mix(in srgb, var(--a1) 80%, transparent); border:1px solid var(--hb); box-shadow:none; color:var(--hm); line-height:1.05; }
.skorb small { font-size:12px; font-weight:600; letter-spacing:0; color:var(--hm); } .skorb small + b + small { letter-spacing:0; font-weight:400; }
.skorb b { font-size:32px; font-weight:700; color:#fff; text-shadow:none; font-variant-numeric:tabular-nums; }
.skorb.live { border-color:var(--hc); animation:skorbh 1.6s ease-in-out infinite; } @keyframes skorbh { 50% { box-shadow:none; } }
.skc { border:1px solid var(--hb);  }
.skc:hover { border-color:var(--hc); } .skc.off { opacity:.78; }
.skc.t3 { border-color:var(--a4);  }
.skring .bg { stroke:var(--a2); } .skring img { border-radius:4px; } .skring b { border-radius:4px; background:var(--a1); font-family:inherit; }
.skn b { font-size:16px; color:#fff; letter-spacing:0; }
.skn .tg, .skc .sks .ch { border-radius:4px; background:transparent; border:1px solid var(--hb); color:var(--hw); }
.skn .tg { font-size:12px; letter-spacing:0; } .skn .tg small, .skt small { font-size:12px; letter-spacing:0; font-weight:400; color:var(--hm); }
.skt { letter-spacing:0; font-size:12px; }
.sks .ch { background:color-mix(in srgb, var(--a1) 70%, transparent); border-radius:4px; border-color:var(--hb); color:#fff; font-variant-numeric:tabular-nums; } .sks .ch small { color:var(--hm); letter-spacing:0; font-weight:600; }
.sktr { border-top:1px solid color-mix(in srgb, var(--a7) 15%, transparent); } .sktr > small { line-height:1.1; letter-spacing:0; color:var(--hm); } .sktr .ln { background:var(--hb); }
.bn { border-radius:4px; font-family:inherit; } .bn.lock { background:transparent; border:1px dashed var(--a3); color:var(--ink2); letter-spacing:0; }
.bn.on { background:var(--a2); border:1px solid var(--hl); color:var(--a9); box-shadow:none; }
.bn.pick { background:transparent; border:1px solid var(--sg); color:var(--sg); box-shadow:none; letter-spacing:0; }
.skup { border-radius:4px; min-width:84px; background:color-mix(in srgb, var(--a1) 60%, transparent); border:1px solid var(--hc); color:var(--a9); box-shadow:none; }
.skup b { font-size:14px; letter-spacing:0; text-shadow:none; } .skup small { color:var(--hm); font-weight:400; }
.skup:disabled { background:transparent; border-color:var(--a3); color:var(--ink2); box-shadow:none; } .skup:disabled b { text-shadow:none; } .skup:disabled small { color:var(--ink2); }
.skup.max:disabled { background:transparent; border-color:var(--sg); color:var(--sg); box-shadow:none; }
.skov { background:color-mix(in srgb, var(--a0) 82%, transparent); }
.skbox { border:1px solid var(--hc); box-shadow:0 16px 40px #000; }
.skx { border-radius:4px; background:transparent; border:1px solid var(--hb); color:var(--hl); }
.skdh b { color:#fff; letter-spacing:0; text-shadow:none; } .skdh span { letter-spacing:0; } .skdh span small { color:var(--hm); letter-spacing:0; font-weight:400; }
.skdd { color:var(--hw); }
.skmx, .brlv { border-radius:4px; background:color-mix(in srgb, var(--a1) 75%, transparent); border:1px solid var(--hb); } .skmx b { color:var(--hw); letter-spacing:0; } .skmx b small { color:var(--hm); font-weight:400; letter-spacing:0; } .skmx div { color:var(--hm); }
.skmx i { display:block; width:auto; height:9px; box-sizing:border-box; border-radius:8px; background:transparent; border:1px solid var(--hl); padding:1px; box-shadow:none; } .skmx u { border-radius:4px; background:var(--a9); box-shadow:none; }
.skms { color:var(--hm); }
.brlv { color:var(--hm); letter-spacing:0; } .brlv b { color:#fff; text-shadow:none; }
.brc { border-radius:4px; background:color-mix(in srgb, var(--a1) 70%, transparent); border:1px solid var(--hb); box-shadow:none; } .brc b { color:#fff; } .brc span { color:var(--hm); }
.brc.on { background:var(--a2); border-color:var(--hl); box-shadow:none; } body .brc:disabled { background:transparent; border:1px dashed var(--a3); }
.brt small { color:var(--hl); letter-spacing:0; } .brt b { color:#fff; text-shadow:none; }
.brbig { border-radius:4px; background:color-mix(in srgb, var(--a1) 80%, transparent); border:1px solid var(--hb); box-shadow:none; }
.brbig .bri { border-radius:4px; background:var(--a2); box-shadow:0 0 0 1px var(--hl); } .brbig span { color:var(--hm); }
.brbig em { border-radius:4px; background:transparent; border:1px solid var(--hc); color:var(--a9); letter-spacing:0; box-shadow:none; }
.brbig.on { background:var(--a2); border-color:var(--sg); box-shadow:none; } .brbig.on em { background:transparent; border-color:var(--sg); color:var(--sg); }
.hm-card b small { font-size:12px; font-weight:400; color:var(--hm); margin-left:4px; }
/* แผงทางลัด: รวมปุ่มข้างจอเป็นการ์ดใหญ่มีชื่อ */
#bFold { font:800 12px/1.15 system-ui,'Noto Sans Thai',sans-serif; color:var(--st); } #bFold b { display:block; font-size:16px; line-height:.9; color:var(--sc); }
#qpanel { position:absolute; left:58px; bottom:8px; z-index:6; display:none; grid-template-columns:1fr 1fr; gap:6px; width:236px; padding:6px; background:var(--s1); border:1px solid var(--sl); border-radius:4px; box-shadow:0 8px 24px #000; transform-origin:0 100%; }
#qpanel.on { display:grid; animation:sysin .14s ease-out; } #stage.lefty #qpanel { left:auto; right:58px; transform-origin:100% 100%; }
#qpanel button { min-height:48px; padding:4px 6px; display:flex; align-items:center; gap:6px; border-radius:4px; background:var(--s2); border:1px solid var(--a3); box-shadow:none; color:var(--st); font-size:12px; font-weight:700; text-align:left; line-height:1.15; }
#qpanel button:active { background:var(--s3); } #qpanel button img { width:22px; height:22px; image-rendering:pixelated; margin:0; flex:none; }
#qpanel button.w { grid-column:1 / -1; justify-content:center; min-height:44px; color:var(--sd); font-weight:600; }
/* เลเวลอัป · เลือดต่ำ */
@keyframes lvup { 0% { opacity:0; transform:translate(-50%,-50%) scaleX(.2); } 12% { opacity:1; transform:translate(-50%,-50%) scaleX(1); } 80% { opacity:1; } 100% { opacity:0; transform:translate(-50%,-80%); } }
#lvup { position:absolute; left:50%; top:30%; transform:translate(-50%,-50%); z-index:5; pointer-events:none; display:none; padding:7px 44px; text-align:center; white-space:nowrap; background:linear-gradient(90deg, transparent, color-mix(in srgb, var(--a1) 94%, transparent) 22%, color-mix(in srgb, var(--a1) 94%, transparent) 78%, transparent); border-top:1px solid var(--sc); border-bottom:1px solid var(--sc); color:#fff; font-weight:800; font-size:20px; letter-spacing:0; text-shadow:none; }
#lvup small { display:block; font-size:12px; font-weight:700; color:var(--sg); letter-spacing:0; text-shadow:none; } #lvup.on { display:block; animation:lvup 1.9s ease-out forwards; }
@keyframes hudlow { 50% { border-color:#ff5a5a; box-shadow:none; } } #hud.low { animation:hudlow .9s infinite; }
/* โหมดปกครอง: การ์ด "ต้องทำตอนนี้" */
#todo { position:absolute; left:8px; bottom:8px; z-index:2; display:none; flex-direction:column; gap:4px; width:min(256px,62%); padding:6px; background:var(--s1); border:1px solid var(--sl); border-radius:4px; box-shadow:none; }
#todo.on { display:flex; } #stage.hero #todo { display:none; }
#todo > b { display:flex; align-items:center; gap:6px; padding:0 2px; font-size:12px; color:var(--sc); letter-spacing:0; } #todo > b::before { content:""; width:3px; height:12px; background:var(--sc); }
#todo button { min-height:44px; display:flex; align-items:center; gap:8px; padding:4px 10px; border-radius:4px; background:var(--s2); border:1px solid var(--a3); box-shadow:none; text-align:left; color:#fff; font-size:14px; font-weight:700; line-height:1.2; }
#todo button small { display:block; font-size:12px; font-weight:500; color:var(--sd); } #todo button em { margin-left:auto; font-style:normal; font-size:12px; color:var(--sg); white-space:nowrap; }

/* ---------- มือถือแนวนอน: หน้าเข้าเกม รายการเลือก ป้ายปุ่มริมจอ ป๊อปอัป) ---------- */
@media (orientation:landscape) and (max-height:500px) {
  #pick.ui, #login.ui, #pick, #login { padding:6px; }
  #loginbox { max-width:760px; grid-template-columns:repeat(3,1fr); gap:8px 10px; padding-bottom:10px; align-content:start; }
  #loginbox > :not(h1) { margin:0; } #loginbox label:first-of-type { margin-left:12px; } #loginbox label:nth-of-type(3) { margin-right:12px; }
  #loginbox h1 { grid-column:1 / -1; padding:8px 16px 7px; font-size:20px; } #loginbox h1 small { display:inline; margin-left:10px; }
  #loginbox > p { grid-column:1 / -1; margin:0 12px; min-height:0; } #loginbox p:empty { display:none; }
  #loginbox button { min-height:46px; } #loginbox > #lgo { grid-column:1 / 3; margin-left:12px; } #loginbox > #lsolo { margin-right:12px; } #loginbox > #lcont { grid-column:1 / -1; margin:0 12px; }
}
/* ป้ายใต้ปุ่มกลมริมซ้าย: ชิดขอบปุ่มแทนกึ่งกลาง ไม่ให้ตัวหนังสือล้นขอบจอ */
.rbtn::after { left:0; transform:none; } #stage.lefty .rbtn::after { left:auto; right:0; }

/* ---------- หน้าต่างรายการเลือก ออกแบบใหม่ทั้งหมด ----------
   เดิม: กล่องแคบกลางจอ ปุ่มเม็ดยาเรียงลงมาแถวเดียว ต้องเลื่อน · ใหม่: แผงกว้าง หัวเตี้ย ตัวเลือกเป็นการ์ดเรียงหลายคอลัมน์ เห็นครบในจอเดียว
   ตัวเลือกที่กดไม่ได้เป็นแถบข้อมูลเรียบ ๆ ไม่ใช่ปุ่ม · ปิดด้วย × หรือแตะนอกแผง (ไม่มีแถว "ยกเลิก" กินที่) */
body #pick { padding:10px 14px !important; background:color-mix(in srgb, var(--a0) 74%, transparent) !important; }
body #pickbox { max-width:900px; width:100%; border-radius:8px; background:linear-gradient(180deg,var(--a2),var(--a1)); border:1px solid var(--a4); box-shadow:0 0 0 1px #000, 0 18px 50px #000; outline:0; }
body #pick h1 { padding:9px 100px 8px 16px !important; font-size:16px !important; line-height:1.25 !important; color:var(--a9) !important; background:linear-gradient(90deg,var(--a3),var(--a2) 70%) !important; border-bottom:1px solid var(--a4) !important; letter-spacing:0 !important; }
body #pickhd { top:5px; right:8px; gap:6px; } body #pickhd button { border-radius:8px; font-size:16px; padding:0; }
body #pickdesc { padding:8px 16px 0; font-size:12px; line-height:1.45; color:var(--ink2); }
body #picklist { grid-template-columns:repeat(auto-fill,minmax(232px,1fr)); gap:8px; padding:10px 12px 12px; }
body #picklist button { display:block; min-height:56px; padding:8px 12px 9px 13px; text-align:left; border-radius:8px; background:var(--a2); border:1px solid var(--a3); box-shadow:none; color:var(--a9); line-height:1.3; font-size:14px; font-weight:600; }
body #picklist button b { display:block; font-size:14px; font-weight:800; color:#fff; } body #picklist button span { display:block; margin-top:3px; font-size:12px; font-weight:400; line-height:1.4; color:var(--ink2); }
body #picklist button:active { background:var(--a3); transform:translateY(1px); }
body #picklist button.go, body #picklist button.up { border-left-color:#5fd38a; background:#0f2f24; }
body #picklist button:disabled { background:transparent !important; border-color:var(--a3) !important; border-left-color:var(--a3) !important; color:var(--ink2) !important; } body #picklist button:disabled b { color:var(--ink2); font-weight:700; } body #picklist button:disabled span { color:var(--ink2) !important; }
body #picklist button.cancel { display:none; }
@media (max-width:520px) { body #picklist { grid-template-columns:1fr; } }
/* ---------- ชิ้นส่วนกลาง (ชุดเดียวทั้งเกม): ปุ่มหลัก ปุ่มปิด ขนาดแตะ ---------- */
.ui button.go, button.ui.go, #picklist button.go { background:var(--a5) !important; border-color:var(--a7) !important; color:#0b0d11 !important; font-weight:700; }
.ui button.go span, #picklist button.go span { color:#1a1d24; }
#pad .sk.lv { display:none !important; }
#hud #ssbar { display:none; }
input::placeholder { color:var(--ink2); opacity:.9; }
/* แผ่นเมืองบนมือถือแนวนอน: หมวด (ไอคอน) + แถบย่อย + ปุ่มปิด อยู่แถวเดียว จาก 2 แถวเหลือ 1 */
@media (orientation:landscape) and (max-height:500px) and (min-width:600px) {
  #sheet.cg[style*="flex"] { display:grid !important; grid-template-columns:repeat(4, auto) minmax(0, 1fr) auto; grid-template-rows:auto minmax(0, 1fr); column-gap:4px; align-items:center; padding-top:4px; }
  #sheet.cg #cgrp.on { display:contents; }
  #sheet.cg #cgrp button { flex:none; min-width:var(--hit); padding:0 8px; grid-row:1; } #sheet.cg #cgrp button:first-child { margin-left:4px; }
  #sheet.cg #cgrp button.x { grid-column:6; margin-right:4px; }
  #sheet.cg #sheethd { grid-column:5; grid-row:1; padding:0; min-width:0; } #sheet.cg #sheethd:has(#pills:empty) { display:block; visibility:hidden; }
  #sheet.cg #tabbody { grid-column:1 / -1; grid-row:2; min-height:0; align-self:stretch; }
  #sheet.cg #pills { padding-right:0; }
  #sheet.cg #ctl #pills button, #sheet.cg #pills button { padding:0 9px; } #sheet.cg #cgrp button { padding:0 6px; }
}
#hmtabs .tl { font-size:0 !important; gap:0; letter-spacing:0; } #hmtabs .tl small { font-size:14px !important; opacity:1; }
.sec.top { min-height:32px; margin-top:4px; }
/* แผ่นเมือง: ลดชั้นนำทาง · หัวข้อแรกที่ซ้ำกับแถบย่อยไม่แสดงชื่อ · ปุ่ม ? ไปอยู่ท้ายแถบย่อย */
#sheet.cg #sheettitle { display:none; } .sec.top > img, .sec.top > span:first-of-type { display:none; } .sec.top { margin-top:0; } .sec.top:not(:has(.chips)) { display:none; }
#ctl #pills button.pq { margin-left:auto; flex:none; }
#sheet { border-top-width:1px; } #pad .sk .up { animation:none; } #bAtk { color:#fff; text-shadow:0 1px 2px #000; }
/* หน้าสถานะ: หัวเรียงแถวเดียว ไม่ทับกัน · แท็บ 4 ช่อง */
#stw .wh { justify-content:space-between; padding:4px 4px 6px; } #stw .wh h3 { flex:none; border:0; padding:0 4px; letter-spacing:0; font-size:16px; } #stw .wh .pts { position:static; font-size:14px; padding:6px 12px; } #stw .wh h3 { order:-1; margin-right:auto; } #stw .wh .ib { position:static; } #stw * { letter-spacing:0; }
#stw .tabs { grid-template-columns:repeat(4, minmax(0, 1fr)); } #stw .tabs .tab, #stw .act button { letter-spacing:0; font-size:14px; }
#hud #xpbar { height:4px; } #hud #stbar { height:9px; }
/* รูปร่างกาย 4 ส่วนในหน้าต่างรายการ */
#pickfig { flex:none; padding:10px 16px 0; } #pickfig p { margin:8px 0 0; font-size:12px; color:var(--ink2); }
.limbs { display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; }
.limb { padding:8px 10px; border-radius:8px; border:1px solid var(--a3); background:var(--a1); } .limb small { display:block; font-size:12px; color:var(--ink2); } .limb b { font-size:16px; color:#a6e58e; }
.limb.s1 { border-color:#c9972c; } .limb.s1 b { color:#ffd24a; } .limb.s2 { border-color:#b8402e; } .limb.s2 b { color:#ff9478; } .limb.hand { border-style:double; border-width:3px; }
#enter { background:var(--a5); border-color:var(--a7); color:#0b0d11; font-weight:700; }
.ui button.q, button.q { border:1px solid var(--a4); background:var(--a2); color:var(--ink); }
/* ข้อความกฎ/คำอธิบายยาว: แสดงบรรทัดเดียว แตะเพื่ออ่านทั้งหมด (ใส่คลาส .open ผ่าน sysInit) */
.hm-h small, .gnote, .hm-card > p, .skhd > div > small { display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; cursor:pointer; }
.hm-h small.open, .gnote.open, .hm-card > p.open, .skhd > div > small.open { white-space:normal; overflow:visible; }
.hm-go, .hm-go.green, .hm-go.blue { background:var(--a5); border-color:var(--a7); color:#0b0d11; } .hm-go.dark, .hm-go:disabled { background:var(--a2); border-color:var(--a4); color:var(--ink); }
body #picklist button.go { background:var(--a5); border-color:var(--a7); } body #picklist button.go b, body #picklist button.go span { color:#0b0d11; }
#pickdesc.clamp { -webkit-line-clamp:1; } .hm-h { min-width:0; } .hm-h small { flex:1; min-width:0; }
/* ตราเผ่า: แถบบนของเมือง หัวเมนูผู้กล้า และการ์ดเลือกเผ่า */
#flag > div { background:var(--crest, none) center/18px no-repeat var(--a1); border:0; border-radius:4px; box-shadow:none; }
#hmhd { background:var(--crest, none) right 60px center/34px no-repeat var(--a2); }
.hm-tip { color:var(--mut, #9aa); font-size:13px; margin:10px 2px; }
#picklist b i.crest { width:22px; height:22px; border-radius:0; background-color:transparent; background-position:center; background-size:contain; background-repeat:no-repeat; box-shadow:none; border:0; }
.ui button.q, button.q { width:var(--hit); border-radius:8px; }
#ctl #pills { padding-right:52px; }
#lsolo { background:var(--a2) !important; border-color:var(--a4) !important; color:var(--ink) !important; }
body #pickhd { height:auto; }
#hmx, #sheetx, #pickhd button, .skx, #stw .ib, #ctl #cgrp button.x, #card .x, .wkov button.x, #bAwk, #snd { min-width:var(--hit); min-height:var(--hit); }
#hmx, #sheetx, #pickhd button, .skx, #stw .ib { width:var(--hit); height:var(--hit); }
.hm-go, .gchips button, .gchips .best, #ctl #pills button, #ctl #cgrp button, #stw .tab, #stw .ft button, #stw .plus, #stw .ms, .ui button.q, button.q { min-height:var(--hit); }
.gchips { gap:8px; } .gchips button, .gchips .best { padding-left:14px; padding-right:14px; border-radius:8px; }
@media (orientation:landscape) and (max-height:500px) and (min-width:600px) {
  body.sheeton #guide { right:calc(min(460px,54vw) + 8px); }
  body.sheeton #toast { left:calc((100vw - min(460px,54vw)) / 2); max-width:calc(100vw - min(460px,54vw) - 16px); white-space:normal; }
}

/* ---------- เกต แผ่นเมือง การ์ดไม่ซ้อน คอนทราสต์ ---------- */
#cave { background:var(--a5); color:var(--a0); }
#mine { background:var(--a2); color:var(--ink); border:1px solid var(--a4); border-radius:4px; box-shadow:none; font-weight:700; text-align:center; min-height:var(--hit); }
.bcard { background:var(--a2); border:0; } .bcard .chip, .cost .chip { background:none; border:0; padding:0 4px 0 0; height:22px; }
.bcard .pic { box-shadow:none; }
.sec.top { float:right; margin:0 0 4px 8px; } .sec.top + .bgroup { margin-top:6px; }
@media (orientation:landscape) and (max-height:500px) {
  #sheet.cg:not(:has(#pills:empty)) #ctl #cgrp button[aria-pressed="true"]:not(.x), #ctl #sheet.cg:not(:has(#pills:empty)) #cgrp button[aria-pressed="true"]:not(.x) { flex-direction:column; gap:0; padding:0 5px !important; font-size:10px !important; line-height:11px; }      /* มีแถบย่อยด้วย: หมวดที่เลือกย่อชื่อลงใต้ไอคอน (เดิมซ่อนชื่อ)*/
  #sheethd:not(:has(#pills:empty)) #sheettitle { display:none; } #sheethd #pills { flex-wrap:nowrap; overflow-x:auto; scrollbar-width:none; } #sheethd #pills button { flex:none; }
  #sheet.cg #pills { flex-wrap:nowrap; overflow-x:auto; scrollbar-width:none; } #sheet.cg #pills::-webkit-scrollbar { display:none; }
  #sheet.cg #ctl #pills button, #sheet.cg #pills button { flex:none; padding:0 7px; }
}

.hm-h { letter-spacing:0; }
:focus-visible { outline:2px solid var(--a7); outline-offset:2px; } canvas:focus-visible, #stage:focus-visible { outline:none; }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration:.01ms !important; animation-iteration-count:1 !important; transition-duration:.01ms !important; scroll-behavior:auto !important; } }

#tabbody .nw, #tabbody .lrow, #tabbody .grow, #tabbody .empty, #tabbody .seg, #hmbody .hm-card, #hmbody .shc, #hmbody .hm-stat, #hmbody .skc, #hmbody .skhd { border:0; background:var(--a2); }
#tabbody .chip, #tabbody .tag, #tabbody .meter { border:0; }

.nw:has(> button:only-of-type) { display:grid; grid-template-columns:minmax(0, 1fr) auto; } .nw:has(> button:only-of-type) > * { grid-column:1; }
.nw:has(> button:only-of-type) > button { grid-column:2; grid-row:1 / span 3; align-self:center; }

@media (max-width:900px) { #season { display:none; } }

@media (orientation:landscape) and (max-height:500px) {
  #sheet:not(.cg) #sheethd:has(#pills:empty) { position:absolute; right:0; top:0; z-index:2; background:none; border:0; padding:4px; } #sheet:not(.cg) #sheethd:has(#pills:empty) #sheettitle { display:none; }
  #sheet:not(.cg):has(#pills:empty) #tabbody { padding-top:8px; } #sheet:not(.cg):has(#pills:empty) #tabbody > :first-child { margin-right:52px; }
}

/* ---------- หน้าสกิล 2.0: หัวแต้ม + การ์ดสกิลแบบแถวเดียว 5 ขั้น ---------- */
.skhd2 { display:flex; align-items:center; gap:10px; padding:8px 10px; background:var(--a2); border-radius:8px; }
.skhd2 .pts { flex:none; min-width:56px; text-align:center; line-height:1.1; } .skhd2 .pts b { display:block; font-size:28px; color:var(--ink2); font-variant-numeric:tabular-nums; } .skhd2 .pts.live b { color:#ffcf4a; } .skhd2 .pts small { font-size:12px; color:var(--ink2); }
.skhd2 p { flex:1; min-width:0; margin:0; font-size:12px; line-height:1.45; color:var(--ink2); } .skhd2 p em { font-style:normal; color:#ffcf4a; font-weight:700; }
.skhd2 button { flex:none; min-height:var(--hit); padding:0 14px; font-size:14px; font-weight:800; border-radius:4px; background:var(--a5); color:var(--a0); border:0; box-shadow:none; text-align:center; } .skhd2 button:disabled { background:var(--a1); color:var(--ink2); border:1px solid var(--a4); }
.skr .skup:not(:disabled):not(.max) { background:var(--a5); color:var(--a0); border:0; box-shadow:none; } .skr .skup:not(:disabled):not(.max) small { color:var(--a0); opacity:1; }
/* ร้านอาวุธ: ตัวหนังสือเล็กบนปุ่มซื้อเคยใช้สีเดียวกับพื้นปุ่ม เหตุผลที่ซื้อไม่ได้จึงมองไม่เห็น */
#hmbody .shc .hm-go small { color:#3a2a06; opacity:1; } #hmbody .shc .hm-go:disabled { background:var(--a1); border-color:var(--a4); color:var(--ink2); min-width:104px; } #hmbody .shc .hm-go:disabled small { color:var(--ink2); } #hmbody .shc .hm-go:disabled small.why { color:#ff9a8a; font-weight:800; }
.shgold { position:sticky; top:0; z-index:2; margin:0 0 6px; padding:6px 10px; font-size:14px; color:var(--ink); background:var(--a1); border-radius:4px; } .shgold b { color:#ffd24a; }
.skr { background:var(--a2); border-radius:8px; padding:8px 10px; } .skr.off { opacity:.75; }
.skr .r1 { display:flex; align-items:center; gap:10px; } .skr .ico { flex:none; width:44px; height:44px; border-radius:8px; background:var(--a0); image-rendering:pixelated; }
.skr .nm { flex:1; min-width:0; display:flex; flex-wrap:wrap; align-items:center; gap:3px 8px; } .skr .nm b { flex:1 1 100%; font-size:16px; line-height:1.2; color:var(--a9); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .skr .nm small { flex:1; min-width:0; font-size:12px; color:var(--ink2); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.skr .pips { display:flex; gap:3px; } .skr .pips i { width:14px; height:6px; border-radius:2px; background:var(--a4); } .skr .pips i.on { background:var(--a7); }
.skr .skup { flex:none; min-width:92px; max-width:112px; min-height:var(--hit); padding:2px 10px; border-radius:4px; line-height:1.2; text-align:center; } .skr .skup b { display:block; font-size:14px; } .skr .skup small { display:block; font-size:12px; font-weight:600; }
.skr .skup:disabled { background:var(--a1); border:1px solid var(--a4); color:var(--ink2); } .skr .skup.max { background:none; border:0; color:#ffcf4a; }
.skr .r2 { display:none; flex-wrap:wrap; gap:4px 14px; margin-top:8px; padding-top:8px; border-top:1px solid var(--a3); font-size:14px; color:var(--ink2); } .skr.open .r2 { display:flex; }
.skr .r2 b { color:var(--ink); font-variant-numeric:tabular-nums; } .skr .r2 em { font-style:normal; color:#7fe08a; } .skr .r2 p { flex:1 1 100%; margin:0; font-size:12px; line-height:1.45; color:var(--a7); }
.skr .brs { flex:1 1 100%; display:flex; flex-wrap:wrap; align-items:center; gap:6px; } .skr .brs small { font-size:12px; color:var(--ink2); }
.skr .bn { display:inline-flex; align-items:center; gap:5px; min-height:var(--hit); padding:0 12px; border-radius:4px; font-size:14px; font-weight:700; background:var(--a1); border:1px solid var(--a4); color:var(--ink); } .skr .bn img { width:18px; height:18px; image-rendering:pixelated; }
.skr .bn.pick { background:#ffcf4a; border-color:#ffcf4a; color:#1a1408; } .skr .bn.lock { border-style:dashed; color:var(--ink2); font-weight:600; }
@media (max-width:520px) { #hmhd { background-position:right 56px center; } #hmttl { padding-right:40px; min-width:0; } #hmttl b, #hmttl span, #hmttl small { display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; } .skhd2 { flex-wrap:wrap; } .skhd2 button { flex:1 1 100%; } }
/* ---------- เมนูผู้กล้า: แถบไอคอนกลมซ้าย + แผงเมนูย่อยเด้งออก ---------- */
body #hmenu { padding-left:calc(84px + env(safe-area-inset-left)); }
body #hmenu { background:rgba(6,4,10,.42) !important; border:0 !important; box-shadow:none !important; }
body #hmbox { display:flex; flex-direction:column; height:100%; }
body #hmenu.rail #hmbox { display:none; }
#hmenu.fly #hmbox { filter:brightness(.5); }
#hmrail { position:absolute; left:calc(6px + env(safe-area-inset-left)); top:6px; bottom:6px; width:70px; display:flex; flex-direction:column; padding:3px 0; background:color-mix(in srgb, var(--a0) 86%, transparent); border:1px solid var(--a4); border-radius:6px; overflow-y:auto; scrollbar-width:none; z-index:2; }
#hmrail::-webkit-scrollbar { display:none; }
body:has(#hmenu.rail[style*="flex"]) #hud { visibility:hidden; }      /* แถบเมนูผู้กล้าเปิดอยู่: ซ่อนกล่องชื่อ/หลอดเลือดมุมซ้ายที่โดนแถบทับครึ่ง ๆ */
#hmrail button { position:relative; flex:1 1 0; min-height:44px; max-height:62px; width:100%; padding:0; margin:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:1px; background:none; border:0; box-shadow:none; color:var(--ink2); font:600 11px/13px system-ui,'Noto Sans Thai',sans-serif; }
#hmrail .dot { width:34px; height:34px; box-sizing:border-box; border-radius:50%; display:grid; place-items:center; border:2px solid #6b5428; background:#221c2b; }
#hmrail .dot img { width:20px; height:20px; margin:0; }
#hmrail button.on { color:#f3d98a; } #hmrail button.on .dot { background:#e8c060; border-color:#f3d98a; box-shadow:0 0 10px #e8c0608c; }
#hmrail button:active .dot { transform:scale(.94); }
#hmrail .bd { position:absolute; top:1px; left:calc(50% + 8px); min-width:16px; height:16px; padding:0 4px; box-sizing:border-box; border-radius:8px; background:#c43a2c; border:1px solid var(--a0); color:#fff; font:700 10px/14px system-ui,sans-serif; text-align:center; }
#hmfly .fh .fx { width:44px; height:44px; min-height:0; margin:-6px -8px -6px 0; padding:0; border:0; background:none; box-shadow:none; color:#cfc3ab; font-size:18px; }
@media (max-height:430px) { #hmrail button { font-size:10px; line-height:11px; gap:1px; min-height:40px; } #hmrail .dot { width:29px; height:29px; } #hmrail .dot img { width:17px; height:17px; } #hmrail .bd { font-size:10px; line-height:14px; } }      /* จอเตี้ย (มือถือแนวนอน): ย่อวงกลมแต่ยังมีชื่อหมวดใต้ไอคอน ไม่ต้องเดา */
#hmfly { position:absolute; left:calc(84px + env(safe-area-inset-left)); top:var(--ft, 6px); width:min(300px, calc(100% - 96px - env(safe-area-inset-left))); max-height:calc(100% - 12px); display:none; flex-direction:column; background:#1a1521; border:2px solid #c9a14a; border-radius:6px; box-shadow:0 0 0 2px #0b0910, 0 10px 30px #0000008c; z-index:3; animation:sysin .12s ease-out; }
#hmenu.fly #hmfly { display:flex; }
#hmfly .ar { position:absolute; left:-8px; top:var(--at, 20px); width:12px; height:12px; background:#1a1521; border-left:2px solid #c9a14a; border-bottom:2px solid #c9a14a; transform:rotate(45deg); }
#hmfly .fh { display:flex; align-items:center; gap:8px; padding:6px 12px; border-bottom:1px solid #3b2f1c; color:#f3d98a; font-weight:700; font-size:15px; }
#hmfly .fh img { width:18px; height:18px; } #hmfly .fh small { margin-left:auto; font-size:11px; font-weight:500; color:#a89c86; }
#hmfly .fl { display:flex; flex-direction:column; padding:4px; overflow-y:auto; min-height:0; scrollbar-width:none; }
#hmfly .fr { display:grid; grid-template-columns:34px minmax(0,1fr) auto 10px; align-items:center; gap:10px; min-height:48px; padding:6px 8px; margin:0; border:0; border-radius:4px; background:none; box-shadow:none; text-align:left; color:var(--st, #efe6d2); }
#hmfly .fr:hover, #hmfly .fr:active { background:#2a2233; }
#hmfly .fr .fi { width:34px; height:34px; box-sizing:border-box; border-radius:4px; background:#241d2d; border:1px solid #4a3a20; display:grid; place-items:center; } #hmfly .fr .fi img { width:20px; height:20px; margin:0; }
#hmfly .fr b { display:block; font-size:14px; line-height:18px; font-weight:600; color:#efe6d2; } #hmfly .fr small { display:block; font-size:11px; line-height:15px; color:#a89c86; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#hmfly .fr .bd { min-width:18px; height:18px; padding:0 5px; box-sizing:border-box; border-radius:9px; background:#c43a2c; color:#fff; font:700 11px/18px system-ui,sans-serif; text-align:center; }
#hmfly .fr .go { color:#8a7a58; font-weight:800; font-size:16px; }
@media (orientation:portrait) and (max-width:480px) { body #hmenu { padding-left:calc(66px + env(safe-area-inset-left)); } #hmrail { width:58px; left:calc(4px + env(safe-area-inset-left)); } #hmfly { left:calc(68px + env(safe-area-inset-left)); width:calc(100% - 76px - env(safe-area-inset-left)); } }
`;
export function sysInit(stage) {
  document.addEventListener("click", e => { const t = e.target.closest && e.target.closest(".hm-h small, .gnote, .hm-card > p, .skhd > div > small"); if (t) t.classList.toggle("open"); });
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
// สีเผ่าของผู้เล่น = สีหลักของ UI ทั้งเกม (null = ยังไม่เลือกเผ่า ใช้สีกลาง)
let natCol = "";
// ตราประจำเผ่า (วาดเอง 24×24): 0 หัวกะโหลก 1 จันทร์เสี้ยว 2 อุ้งเท้า 3 รังหกเหลี่ยม 4 ผลึกน้ำแข็ง 5 เปลวไฟ 6 เขี้ยวมังกร
const CREST = [
  '<path fill-rule="evenodd" d="M12 2a8 8 0 0 0-8 8c0 3 1.5 5 3 6v4h2.2v-2h1.6v2h2.4v-2h1.6v2H17v-4c1.5-1 3-3 3-6a8 8 0 0 0-8-8zM8.5 9a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm7 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/>',
  '<path d="M15 2a10 10 0 1 0 7 15A8.5 8.5 0 0 1 15 2z"/>',
  '<path d="M3 2c0 5 2 8.200 5.600 9.200L7.200 8.600C5.600 7 4 5 3 2zM21 2c0 5-2 8.200-5.600 9.200l1.400-2.600C18.400 7 20 5 21 2z"/><path fill-rule="evenodd" d="M12 6.500c-3.600 0-6 2.600-6 6.200 0 2.700 1.500 4.600 3 5.600V22h6v-3.700c1.500-1 3-2.900 3-5.600 0-3.600-2.400-6.200-6-6.200zM8.600 11.400l2.800 1.400-2.800 1.200zm6.800 0v2.600l-2.800-1.200z"/>',   // ปีศาจ: หัวมีเขา
  '<path fill-rule="evenodd" d="M12 2l9 5v10l-9 5-9-5V7zM12 7.200l-4.5 2.500v4.600l4.5 2.5 4.5-2.500V9.700z"/>',
  '<g><rect x="10.8" y="2" width="2.4" height="20" rx="1"/><rect x="10.8" y="2" width="2.4" height="20" rx="1" transform="rotate(60 12 12)"/><rect x="10.8" y="2" width="2.4" height="20" rx="1" transform="rotate(120 12 12)"/></g>',
  '<path d="M12.5 2c.5 4.5 6 6.5 6 12.500a6.5 6.5 0 0 1-13 0c0-2.5 1.2-4.5 2.5-5.5 0 2 1 3.2 2 3.2 0-4 .5-7.2 2.5-10.200z"/>',
  '<path d="M3 3l9 6.500L21 3l-3.2 10L12 22 6.2 13z"/>',
];
export function crestUrl(i, col) { return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${col}">${CREST[i] || ""}</svg>`)}")`; }
const UI_ACC = { 3: "#a9b85a", 6: "#e0566a" };
export function sysNation(col, i) { col = col ? UI_ACC[i] || col : ""; if (col === natCol) return; natCol = col; const r = document.documentElement; if (col) { r.style.setProperty("--acc", col); r.style.setProperty("--crest", crestUrl(i, col)); } else { r.style.removeProperty("--acc"); r.style.removeProperty("--crest"); } }
export function sysLow(on) { const e = document.getElementById("hud"); if (e && e._low !== on) { e._low = on; e.classList.toggle("low", on); } }
// การ์ด "ต้องทำตอนนี้" ในโหมดปกครอง: items = [{ t, s, go, fn }] สูงสุด 3 เรื่อง · ว่าง = ซ่อน
export function sysTodo(items) {
  const e = document.getElementById("todo"); if (!e) return; const key = items.map(i => i.t + "|" + i.s).join("~"); if (e._k === key) return; e._k = key;
  e.innerHTML = ""; e.classList.toggle("on", items.length > 0); if (!items.length) return;
  const h = document.createElement("b"); h.textContent = "ต้องทำตอนนี้ · " + items.length; e.appendChild(h);
  for (const it of items.slice(0, 3)) { const b = document.createElement("button"), d = document.createElement("div"), sm = document.createElement("small"), em = document.createElement("em"); d.textContent = it.t; sm.textContent = it.s; d.appendChild(sm); em.textContent = it.go + " ›"; b.appendChild(d); b.appendChild(em); b.onclick = it.fn; e.appendChild(b); }
}
