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
  #alerts { background:none !important; border:0 !important; padding:6px 6px 0 !important; }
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
`;
export function g5ui() {
  if (document.getElementById("g5ui")) return;
  const st = document.createElement("style"); st.id = "g5ui"; st.textContent = CSS; document.head.appendChild(st);
}
