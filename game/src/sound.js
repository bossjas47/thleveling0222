// เสียงทั้งหมดสังเคราะห์สดด้วย WebAudio ไม่มีไฟล์เสียง
// เอฟเฟกต์แบบมีมิติ (ไม่ใช่เสียงชิปแบบ 8 บิต): เสียงลมจากนอยส์กรองความถี่กวาด · เสียงกระแทกมีเสียงทุ้มหนักกับเสียงแตก
// โลหะใช้ FM · ทุกเสียงผ่านห้องก้องสั้น ๆ กับตัวบีบเสียงกันแตก · สุ่มระดับเสียงนิดหน่อยทุกครั้งไม่ให้ซ้ำซาก
let ctx = null, master = null, bus = null, verb = null, musicGain = null, on = true, timer = null, step = 0;
try { on = localStorage.getItem("seven-sound") !== "0"; } catch { /* ไม่มีที่เก็บ */ }
let WHITE = null, BROWN = null;

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? 0.6 : 0;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
  master.connect(comp); comp.connect(ctx.destination);
  bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master);
  verb = ctx.createConvolver(); verb.buffer = impulse(0.7, 3);   // ห้องก้องสั้นลง (เดิม 1.4 วิ) · ความยาวคือภาระของเสียงทั้งเกมบนมือถือ const vg = ctx.createGain(); vg.gain.value = 0.28; verb.connect(vg); vg.connect(master);
  musicGain = ctx.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
  const n = ctx.sampleRate * 2; WHITE = ctx.createBuffer(1, n, ctx.sampleRate); BROWN = ctx.createBuffer(1, n, ctx.sampleRate);
  { const w = WHITE.getChannelData(0), b = BROWN.getChannelData(0); let last = 0; for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1; w[i] = r; last = (last + 0.02 * r) / 1.02; b[i] = last * 3.5; } }
  return true;
}
// ห้องก้อง: นอยส์ที่จางลงแบบเอกซ์โพเนนเชียล (สองช่องซ้ายขวาต่างกันให้กว้าง)
function impulse(sec, decay) {
  const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
  return b;
}
const rnd = (a = 0.08) => 1 + (Math.random() * 2 - 1) * a;
// ส่งสัญญาณออก: ตรง + ส่วนหนึ่งเข้าห้องก้อง
let curVol = 1;
function out(node, vol, wet = 0.25) { vol *= curVol; const g = ctx.createGain(); g.gain.value = vol; node.connect(g); g.connect(bus); if (wet > 0) { const s = ctx.createGain(); s.gain.value = vol * wet; node.connect(s); s.connect(verb); } }
// ซองเสียง: ขึ้นเร็ว ลงแบบเอกซ์โพเนนเชียล
function env(g, t, a, d, peak = 1) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + Math.max(0.002, a)); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }

// คลื่นเสียงหนึ่งตัว (ไซน์/สามเหลี่ยมเป็นหลัก) ความถี่กวาดจาก f0 ไป f1
function osc(type, f0, f1, a, d, vol, when = 0, wet = 0.25, detune = 0) {
  const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + a + d); if (detune) o.detune.value = detune;
  env(g, t, a, d); o.connect(g); out(g, vol, wet); o.start(t); o.stop(t + a + d + 0.05);
}
// นอยส์กรองความถี่: type = lowpass/bandpass/highpass · ความถี่กรองกวาดจาก f0 ไป f1
function nz(kind, f0, f1, q, a, d, vol, when = 0, wet = 0.25, brown = false) {
  const t = ctx.currentTime + when, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = brown ? BROWN : WHITE; s.playbackRate.value = rnd(0.05);
  f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + a + d);
  env(g, t, a, d); s.connect(f); f.connect(g); out(g, vol, wet); s.start(t, Math.random() * 1.2); s.stop(t + a + d + 0.05);
}
// เสียงโลหะ/ระฆังแบบ FM: ตัวพาความถี่ c ถูกมอดูเลตด้วยอัตราส่วนไม่ลงตัว
function fm(c, ratio, index, a, d, vol, when = 0, wet = 0.4) {
  const t = ctx.currentTime + when, car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
  car.frequency.value = c; mod.frequency.value = c * ratio; mg.gain.setValueAtTime(c * index, t); mg.gain.exponentialRampToValueAtTime(Math.max(1, c * index * 0.05), t + a + d);
  mod.connect(mg); mg.connect(car.frequency); env(g, t, a, d); car.connect(g); out(g, vol, wet);
  car.start(t); mod.start(t); car.stop(t + a + d + 0.05); mod.stop(t + a + d + 0.05);
}
// เสียงทุ้มหนัก (ไซน์ความถี่ต่ำดิ่งลง) สำหรับแรงกระแทก
const thump = (f, d, vol, when = 0) => osc("sine", f * rnd(0.06), f * 0.45, 0.004, d, vol, when, 0.1);

const SFX = {
  // หน้าจอ
  click() { osc("sine", 1400 * rnd(0.03), 900, 0.002, 0.05, 0.10, 0, 0.05); nz("highpass", 3000, 3000, 0.7, 0.001, 0.02, 0.05, 0, 0); },
  coin() { const f = 1568 * rnd(0.02); fm(f, 3.01, 1.2, 0.002, 0.35, 0.10); fm(f * 1.335, 3.01, 1.0, 0.002, 0.5, 0.08, 0.07); },
  good() { [659, 988].forEach((f, i) => { fm(f, 2, 0.6, 0.004, 0.5, 0.09, i * 0.09); osc("sine", f * 2, f * 2, 0.004, 0.4, 0.03, i * 0.09); }); },
  bad() { osc("triangle", 220, 196, 0.01, 0.3, 0.12, 0, 0.2); osc("triangle", 165, 147, 0.01, 0.45, 0.12, 0.15, 0.3); },
  error() { osc("triangle", 180, 150, 0.004, 0.14, 0.12, 0, 0.05); nz("lowpass", 600, 300, 1, 0.002, 0.08, 0.08, 0, 0); },
  place() { thump(150, 0.12, 0.35); nz("bandpass", 900, 500, 1.2, 0.002, 0.08, 0.25, 0, 0.1); },
  build() { for (const w of [0, 0.17]) { nz("bandpass", 1600, 900, 2, 0.001, 0.07, 0.4, w, 0.15); thump(180, 0.08, 0.25, w); fm(820, 1.41, 2, 0.001, 0.12, 0.05, w); } [392, 523, 659].forEach((f, i) => fm(f, 2, 0.4, 0.005, 0.6, 0.07, 0.32 + i * 0.08)); },
  level() { [523, 659, 784, 1047, 1319].forEach((f, i) => { fm(f, 2, 0.5, 0.004, 0.9, 0.07, i * 0.07, 0.5); osc("sine", f * 2, f * 2, 0.004, 0.6, 0.025, i * 0.07, 0.6); }); nz("highpass", 6000, 9000, 0.5, 0.2, 0.8, 0.05, 0.1, 0.6); },
  horn() { for (const [f, w] of [[147, 0], [220, 0.25]]) { osc("sawtooth", f, f, 0.12, 0.7, 0.05, w, 0.5, -8); osc("sawtooth", f, f, 0.12, 0.7, 0.05, w, 0.5, 8); osc("sine", f, f, 0.1, 0.7, 0.1, w, 0.5); } },
  death() { [392, 330, 262, 196].forEach((f, i) => fm(f, 1.5, 0.8, 0.01, 0.8, 0.08, i * 0.2, 0.6)); },
  // การต่อสู้
  swing() { nz("bandpass", 600 * rnd(), 2600 * rnd(), 1.4, 0.03, 0.12, 0.5, 0, 0.05); },
  whoosh() { nz("bandpass", 300 * rnd(), 1400 * rnd(), 0.9, 0.06, 0.2, 0.45, 0, 0.15); },
  hit() { thump(120, 0.13, 0.55); nz("lowpass", 2400 * rnd(), 400, 0.8, 0.001, 0.09, 0.5, 0, 0.05); nz("highpass", 3500, 3500, 0.7, 0.001, 0.025, 0.18, 0, 0); },
  clang() { const f = 520 * rnd(0.1); fm(f, 2.76, 3, 0.001, 0.45, 0.12, 0, 0.35); fm(f * 1.5, 3.9, 2, 0.001, 0.3, 0.07, 0, 0.35); nz("highpass", 4000, 4000, 0.8, 0.001, 0.04, 0.2, 0, 0.1); thump(160, 0.08, 0.25); },
  hurt() { thump(90, 0.18, 0.5); nz("lowpass", 900, 250, 1, 0.002, 0.16, 0.4, 0, 0.05); osc("triangle", 200, 110, 0.005, 0.16, 0.08, 0, 0.05); },
  kill() { thump(80, 0.25, 0.5); nz("lowpass", 1800, 200, 0.7, 0.004, 0.45, 0.35, 0, 0.35); nz("bandpass", 2500, 600, 1, 0.05, 0.4, 0.12, 0.05, 0.5); },
  boom() { thump(70, 0.5, 0.8); nz("lowpass", 3000 * rnd(), 120, 0.7, 0.003, 0.9, 0.6, 0, 0.35, true); nz("bandpass", 1800, 300, 0.8, 0.002, 0.25, 0.35, 0, 0.2); },
  quake() { thump(45, 0.9, 0.8); nz("lowpass", 260, 80, 1.2, 0.05, 1.3, 0.8, 0, 0.3, true); nz("bandpass", 700, 200, 1, 0.01, 0.5, 0.2, 0.05, 0.2); },
  fire() { nz("lowpass", 1800 * rnd(), 500, 0.6, 0.02, 0.55, 0.4, 0, 0.3, true); nz("bandpass", 3000, 1200, 1.5, 0.01, 0.3, 0.12, 0.03, 0.2); thump(90, 0.25, 0.3); },
  frost() { const f = 1760 * rnd(0.12); fm(f, 3.53, 1.6, 0.001, 0.55, 0.06, 0, 0.6); fm(f * 1.26, 4.1, 1.2, 0.001, 0.45, 0.045, 0.04, 0.6); nz("highpass", 5000, 7000, 1, 0.002, 0.18, 0.16, 0, 0.3); },
  shatter() { for (let i = 0; i < 4; i++) fm(2200 * rnd(0.3), 3.3, 1.5, 0.001, 0.2, 0.04, i * 0.025, 0.5); nz("highpass", 4000, 2500, 0.8, 0.001, 0.2, 0.3, 0, 0.2); thump(140, 0.1, 0.25); },
  zap() { nz("bandpass", 4500 * rnd(), 1500, 3, 0.001, 0.14, 0.4, 0, 0.2); osc("sawtooth", 1200 * rnd(), 180, 0.002, 0.12, 0.06, 0, 0.2); nz("highpass", 6000, 6000, 0.5, 0.001, 0.05, 0.2, 0.05, 0.1); },
  dark() { const f = 98 * rnd(0.1); osc("sawtooth", f, f * 0.7, 0.08, 0.6, 0.05, 0, 0.6, -15); osc("sawtooth", f, f * 0.7, 0.08, 0.6, 0.05, 0, 0.6, 15); osc("sine", f, f * 0.6, 0.05, 0.6, 0.2, 0, 0.5); nz("bandpass", 400, 1600, 2, 0.25, 0.15, 0.2, 0, 0.6); },
  soul() { fm(330 * rnd(0.1), 1.5, 1.5, 0.12, 0.6, 0.06, 0, 0.8); nz("bandpass", 2400, 800, 3, 0.1, 0.4, 0.12, 0, 0.8); },
  heal() { [784, 988, 1175, 1568].forEach((f, i) => osc("sine", f, f, 0.04, 0.7, 0.05, i * 0.06, 0.8)); nz("highpass", 7000, 9000, 0.5, 0.15, 0.5, 0.05, 0, 0.7); },
  poison() { for (let i = 0; i < 5; i++) osc("sine", 300 * rnd(0.3), 700 * rnd(0.3), 0.005, 0.07, 0.08, i * 0.05 + Math.random() * 0.03, 0.3); nz("lowpass", 900, 400, 2, 0.02, 0.3, 0.12, 0, 0.3); },
  roar() { const f = 70 * rnd(0.1); osc("sawtooth", f, f * 0.8, 0.12, 0.9, 0.12, 0, 0.5, -10); osc("sawtooth", f * 1.5, f * 1.1, 0.12, 0.9, 0.08, 0, 0.5, 12); nz("bandpass", 500, 250, 1.5, 0.1, 0.9, 0.5, 0, 0.4, true); thump(55, 0.6, 0.4); },
  form() { nz("bandpass", 200, 3000, 1.2, 0.4, 0.3, 0.3, 0, 0.6); osc("sine", 110, 220, 0.4, 0.5, 0.2, 0, 0.5); thump(60, 0.5, 0.5, 0.42); },
  skill() { nz("bandpass", 500 * rnd(), 2600 * rnd(), 1.5, 0.05, 0.25, 0.32, 0, 0.4); fm(440 * rnd(0.15), 2.01, 1, 0.01, 0.3, 0.05, 0.03, 0.5); },
  portal() { fm(220, 1.5, 3, 0.2, 0.7, 0.06, 0, 0.8); nz("bandpass", 300, 2400, 4, 0.3, 0.5, 0.2, 0, 0.8); },
  dash() { nz("bandpass", 900 * rnd(), 400, 1.2, 0.01, 0.15, 0.4, 0, 0.1); },
};
// เหตุการณ์จากการต่อสู้ (act.events) → ชนิดเสียง · ไม่อยู่ในรายการ = เสียงสกิลทั่วไป
const EV = {
  slash: "swing", sslash: "swing", scross: "swing", hit: "hit", shardhit: "hit", clang: "clang", clash: "clang", levelup: "level", poof: "kill",
  blast: "boom", siege: "boom", cannon: "boom", firestorm: "fire", fire: "fire", dbeam: "fire", dcharge: "fire", dsky: "boom", dpillar: "boom", pillar: "boom",
  quake: "quake", tombbreak: "shatter", dimbreak: "shatter", frost: "frost", icicle: "frost", icering: "shatter", lbolt: "zap", dmzap: "zap",
  dark: "dark", tombcast: "dark", drain: "dark", soul: "soul", sdpop: "soul", heal: "heal", poison: "poison", pevpulse: "poison", pevo: "poison",
  roar: "roar", form: "form", dimopen: "portal", dimcast: "portal", dash: "dash", srun: "dash", slink: "dash", sarrive: "dash", rally: "horn", built: "build", trap: "clang",
};
const last = {}; let voices = [];
const GAIN = { soul: 3, heal: 2.5, poison: 2.5, frost: 1.8, shatter: 1.8, coin: 1.5, level: 1.5, death: 1.5, good: 1.3, horn: 1.3 };      // ปรับความดังให้แต่ละเสียงพอ ๆ กัน (วัดจากไฟล์ที่อัด)
// เล่นเสียง: กันเสียงชนิดเดียวกันรัวเกินไป (ห่างอย่างน้อย 45 มิลลิวินาที) และจำกัดจำนวนเสียงพร้อมกัน
export function sfx(name, vol = 1) {
  if (!on || !ensure() || ctx.state !== "running" || !SFX[name] || vol < 0.04) return;
  const now = ctx.currentTime; if (now - (last[name] || -1) < 0.045) return; voices = voices.filter(t => t > now); if (voices.length > 14) return;
  last[name] = now; voices.push(now + 0.3);
  curVol = Math.min(1, vol) * (GAIN[name] || 1);
  try { SFX[name](); } catch { /* เสียงไม่สำคัญพอจะหยุดเกม */ }
  curVol = 1;
}
export const evSfx = type => EV[type] || "skill";

// เพลงพื้นหลัง: ดีดพิณในบันไดเสียงโดเรียน วนเปลี่ยนคอร์ดทุกสองห้อง กลางคืนช้าและทุ้มลง
const SCALE = [146.83, 164.81, 174.61, 196, 220, 246.94, 261.63, 293.66, 329.63, 349.23, 392, 440];
const CHORDS = [[0, 2, 4, 7], [3, 5, 7, 10], [4, 6, 8, 11], [0, 2, 4, 9], [5, 7, 9, 11], [3, 5, 7, 9]];
let night = false;
function pluckNote(f, v, w = 0) {
  const t = ctx.currentTime + w;
  for (const [type, k, vv, d] of [["triangle", 1, v, 1.1], ["sine", 2, v * 0.35, 0.5]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f * k; env(g, t, 0.008, d, vv); o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + d + 0.05); }
}
function beat() {
  if (!on || !ctx || ctx.state !== "running") return;
  const ch = CHORDS[Math.floor(step / 16) % CHORDS.length], k = step % 16, oct = night ? 0.5 : 1;
  if (k % 4 === 0) pluckNote(SCALE[ch[0]] * 0.5 * oct, 0.5);
  if (k % 2 === 0) pluckNote(SCALE[ch[(k / 2) % 4]] * oct, 0.32);
  const r = (step * 7919 + Math.floor(step / 16) * 104729) % 11;
  if (r < 4 && k % 2 === 1) pluckNote(SCALE[ch[r % 4]] * 2 * oct, 0.2);
  if (k === 14 && r % 2) pluckNote(SCALE[(ch[1] + 1) % 12] * 2 * oct, 0.18, 0.15);
  step++;
}
export function music(isNight) {
  night = isNight;
  if (!timer && on && ensure()) timer = setInterval(beat, 300);
}
export function unlock() { if (ensure() && ctx.state === "suspended") ctx.resume(); }
export const soundOn = () => on;
export function toggleSound() {
  on = !on; try { localStorage.setItem("seven-sound", on ? "1" : "0"); } catch { /* ไม่มีที่เก็บ */ }
  if (ensure()) { master.gain.value = on ? 0.6 : 0; if (on) ctx.resume(); }
  return on;
}
