/* ผังปุ่มต่อสู้แบบโค้งรอบปุ่มโจมตี: ตำแหน่ง ขนาด มือซ้าย และการลากย้ายปุ่มเอง (จำไว้ในเครื่อง)
   ตัวเลขคือจุดกลางปุ่มวัดจากขอบขวาและขอบล่างของจอ [dx, dy, เส้นผ่านศูนย์กลาง, ความกว้าง (ปุ่มแคปซูล)] */
export const PAD = {
  bAtk: [87, 74, 88], bDash: [199, 42, 60],
  bS0: [198, 108, 56], bS1: [165, 160, 56], bS2: [109, 188, 56], bS3: [47, 183, 56],
  bUlt: [170, 252, 64], bSet: [57, 242, 46, 84],
  bPot: [267, 38, 46], bMp: [267, 92, 46], bSp: [257, 172, 50], bArt: [232, 236, 50], bRz: [317, 172, 50],
};
export const SIZES = [0.88, 1, 1.14], SIZE_TH = ["เล็ก", "กลาง", "ใหญ่"];
const KEY = "sr.pad.v1";
const fresh = () => ({ size: 1, left: false, run: true, pos: {} });

export function loadPad() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (!o || typeof o !== "object") return fresh();
    const pos = {}; if (o.pos && typeof o.pos === "object") for (const id in PAD) { const p = o.pos[id]; if (Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)) pos[id] = p; }
    return { size: [0, 1, 2].includes(o.size) ? o.size : 1, left: !!o.left, run: o.run !== false, pos };
  } catch { return fresh(); }
}
export function savePad(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* โหมดส่วนตัวบางเบราว์เซอร์เขียนไม่ได้ */ } }
export const resetPad = c => { c.size = 1; c.left = false; c.pos = {}; return c; };

// ขนาดจริง: ตามที่เลือก แต่ย่อลงเองถ้าจอเตี้ยหรือแคบจนปุ่มจะชนแถบบน (เว้นบนไว้ 90 px ให้แถบยุค มินิแมปกับป้ายใต้แผนที่ และปุ่มเมนู)
export const padScale = (c, W, H) => Math.max(0.6, Math.min(SIZES[c.size] || 1, (H - 90) / 284, (W - 60) / 290));

// วางทุกปุ่ม · get(id) คืน element · คืนค่าสเกลที่ใช้
export function layoutPad(c, W, H, get) {
  const k = padScale(c, W, H);
  for (const id in PAD) {
    const b = get(id); if (!b) continue;
    const [bx, by, d, w] = PAD[id], p = c.pos[id] || [bx, by], cw = Math.round((w || d) * k), ch = Math.round(d * k);
    const cx = Math.max(cw / 2 + 4, Math.min(W - cw / 2 - 4, p[0] * k)), cy = Math.max(ch / 2 + 4, Math.min(H - ch / 2 - 4, p[1] * k));
    const s = b.style; s.width = cw + "px"; s.height = ch + "px"; s.bottom = Math.round(cy - ch / 2) + "px"; s.top = "auto";
    if (c.left) { s.left = Math.round(cx - cw / 2) + "px"; s.right = "auto"; } else { s.right = Math.round(cx - cw / 2) + "px"; s.left = "auto"; }
  }
  return k;
}

// โหมดจัดปุ่ม: ลากปุ่มไปวางตรงไหนก็ได้ ปล่อยนิ้วแล้วจำตำแหน่งทันที
export function padEditor(root, c, W, H, onMove) {
  let drag = null;
  const down = e => {
    const b = e.target.closest && e.target.closest("#pad > *"); if (!b || !PAD[b.id]) return;
    e.preventDefault(); e.stopPropagation();
    const r = b.getBoundingClientRect(); drag = { b, id: b.id, pid: e.pointerId, x0: e.clientX, y0: e.clientY, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    b.classList.add("drag"); try { b.setPointerCapture(e.pointerId); } catch { /* บางเครื่องไม่รองรับ */ }
  };
  const move = e => {
    if (!drag || e.pointerId !== drag.pid) return; e.preventDefault(); e.stopPropagation();
    const { b } = drag, R = root.getBoundingClientRect(), k = padScale(c, W(), H());
    const x = drag.cx + e.clientX - drag.x0 - R.left, y = drag.cy + e.clientY - drag.y0 - R.top;
    c.pos[drag.id] = [Math.round((c.left ? x : R.width - x) / k), Math.round((R.height - y) / k)];
    onMove(); b.classList.add("drag");
  };
  const up = e => { if (!drag || e.pointerId !== drag.pid) return; e.stopPropagation(); drag.b.classList.remove("drag"); drag = null; savePad(c); };
  const stop = e => { if (e.target.closest && e.target.closest("#pad > *")) { e.stopPropagation(); e.preventDefault(); } };
  root.addEventListener("pointerdown", down, true); root.addEventListener("pointermove", move, true);
  root.addEventListener("pointerup", up, true); root.addEventListener("pointercancel", up, true);
  root.addEventListener("click", stop, true); root.addEventListener("contextmenu", stop, true);
  return () => {
    root.removeEventListener("pointerdown", down, true); root.removeEventListener("pointermove", move, true);
    root.removeEventListener("pointerup", up, true); root.removeEventListener("pointercancel", up, true);
    root.removeEventListener("click", stop, true); root.removeEventListener("contextmenu", stop, true);
  };
}

/* ---------- คีย์บอร์ด: ตั้งปุ่มเองได้ (Shift แตะ = แดช กดค้าง = วิ่ง · WASD/ลูกศร = เดิน · Esc = ออก ตั้งไม่ได้) ---------- */
export const KEYACT = [
  ["atk", "โจมตี (กดค้างตีต่อเนื่อง)", ["Space", "KeyJ"]], ["chg", "ชาร์จ (กดค้างแล้วปล่อย)", ["KeyC"]],
  ["s0", "ช่องสกิล 1", ["Digit1"]], ["s1", "ช่องสกิล 2", ["Digit2"]], ["s2", "ช่องสกิล 3", ["Digit3"]], ["s3", "ช่องสกิล 4", ["Digit4"]],
  ["ult", "ปุ่มอัลติ", ["KeyR"]], ["set", "สลับชุดสกิล (และอาวุธ)", ["KeyX", "KeyZ", "Tab"]],
  ["sp", "แปลงร่าง / ปล่อยเงา", ["KeyT", "KeyE"]], ["rz", "ปลุกศพ / ผูกเงา", ["KeyP"]], ["dash", "แดช", ["KeyL", "KeyH"]], ["pot", "ยาเลือด", ["KeyQ"]], ["mpot", "ยามานา", ["KeyV"]],
  ["art", "ท่าติดเล่มอาวุธ", ["KeyB"]], ["cls", "สกิลอาชีพ (ตรง)", ["Digit5", "KeyK"]],
  ["w1", "ท่าอาวุธ 2 (ตรง)", ["Digit6"]], ["w2", "ท่าอาวุธ 3 (ตรง)", ["Digit7"]], ["w3", "ท่าอาวุธ 4 (ตรง)", ["Digit8"]], ["w4", "ท่าอาวุธ 5 (ตรง)", ["Digit9"]],
  ["rally", "รวมพล", ["KeyY"]], ["awk", "ตื่นพลัง", ["KeyF"]], ["mount", "ขี่พาหนะ", ["KeyG"]], ["menu", "เมนู", ["KeyM"]],
  ["t0", "ล่องหน (ทักษะฝึกฝน)", ["KeyO"]], ["t1", "หัตถ์บัญชา (ทักษะฝึกฝน)", ["KeyI"]], ["t2", "สมาธิ (ทักษะฝึกฝน)", ["KeyN"]],
  ["cmd", "สั่งลูกน้อง (กดซ้ำวนคำสั่ง)", ["KeyU"]],
];
const KKEY = "sr.keys.v1", FIXED = new Set(["ShiftLeft", "ShiftRight", "Escape", "KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
export const keyFixed = code => FIXED.has(code);
export function loadKeys() {
  const m = {}; for (const [id, , d] of KEYACT) m[id] = d.slice();
  try { const o = JSON.parse(localStorage.getItem(KKEY) || "null"); if (o && typeof o === "object") for (const [id] of KEYACT) if (Array.isArray(o[id]) && o[id].every(k => typeof k === "string" && !FIXED.has(k))) m[id] = o[id].slice(0, 3); } catch { /* ใช้ค่าเริ่มต้น */ }
  return m;
}
export function saveKeys(m) { try { localStorage.setItem(KKEY, JSON.stringify(m)); } catch { /* เขียนไม่ได้ก็ใช้ได้แค่รอบนี้ */ } }
export function resetKeys(m) { for (const [id, , d] of KEYACT) m[id] = d.slice(); try { localStorage.removeItem(KKEY); } catch { /* ไม่เป็นไร */ } return m; }
// ตั้งคีย์หลักของคำสั่ง id เป็น code · ถ้าคีย์นี้ไปอยู่กับคำสั่งอื่น ให้เอาออกจากคำสั่งนั้น
export function bindKey(m, id, code) {
  if (FIXED.has(code) || !m[id]) return false;
  for (const k in m) m[k] = m[k].filter(c => c !== code);
  m[id] = [code, ...m[id].filter(c => c !== code)].slice(0, 3); return true;
}
export function keyMap(m) { const r = {}; for (const id in m) for (const c of m[id]) if (!(c in r)) r[c] = id; return r; }
export const keyName = c => !c ? "—" : c.startsWith("Key") ? c.slice(3) : c.startsWith("Digit") ? c.slice(5) : c.startsWith("Numpad") ? "นัม" + c.slice(6) : ({ Space: "Space", Tab: "Tab", Enter: "Enter", Backquote: "`", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", Backslash: "\\", ControlLeft: "Ctrl", ControlRight: "Ctrl ขวา", AltLeft: "Alt", AltRight: "Alt ขวา", CapsLock: "Caps" })[c] || c;
