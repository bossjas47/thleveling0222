// เสียงทั้งหมดสังเคราะห์สดด้วย WebAudio ไม่มีไฟล์เสียง: เอฟเฟกต์สั้น ๆ และเพลงพื้นหลังแบบพิณยุคกลาง
let ctx = null, master = null, musicGain = null, on = true, timer = null, step = 0;
try { on = localStorage.getItem("seven-sound") !== "0"; } catch { /* ไม่มีที่เก็บ */ }

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = on ? 0.5 : 0; master.connect(ctx.destination);
  musicGain = ctx.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
  return true;
}
// เสียงโน้ตหนึ่งตัว: คลื่น ความถี่เริ่ม→จบ ความยาว ความดัง
function tone(type, f0, f1, dur, vol, when = 0, dest = master) {
  const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, freq, when = 0) {
  const t = ctx.currentTime + when, n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; f.type = "bandpass"; f.frequency.value = freq; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
const SFX = {
  click() { tone("square", 520, 520, 0.04, 0.05); },
  swing() { noise(0.12, 0.25, 1800); },
  hit() { noise(0.09, 0.4, 700); tone("square", 180, 70, 0.1, 0.16); },
  hurt() { tone("sawtooth", 240, 90, 0.2, 0.2); noise(0.1, 0.2, 400); },
  kill() { tone("square", 330, 110, 0.22, 0.14); noise(0.2, 0.2, 500); },
  coin() { tone("square", 990, 990, 0.06, 0.09); tone("square", 1320, 1320, 0.12, 0.09, 0.06); },
  build() { noise(0.05, 0.35, 900); noise(0.05, 0.35, 900, 0.16); tone("triangle", 392, 392, 0.2, 0.14, 0.3); tone("triangle", 523, 523, 0.3, 0.14, 0.42); },
  place() { tone("triangle", 220, 160, 0.09, 0.2); noise(0.06, 0.2, 500); },
  level() { [523, 659, 784, 1047].forEach((f, i) => tone("triangle", f, f, 0.22, 0.16, i * 0.09)); },
  skill() { tone("sawtooth", 220, 880, 0.25, 0.12); noise(0.2, 0.15, 2400, 0.05); },
  good() { tone("triangle", 523, 523, 0.14, 0.14); tone("triangle", 784, 784, 0.25, 0.14, 0.12); },
  bad() { tone("sawtooth", 196, 196, 0.18, 0.14); tone("sawtooth", 147, 147, 0.35, 0.14, 0.16); },
  horn() { tone("sawtooth", 147, 147, 0.5, 0.16); tone("sawtooth", 220, 220, 0.7, 0.14, 0.2); },
  death() { [392, 330, 262, 196].forEach((f, i) => tone("triangle", f, f, 0.3, 0.16, i * 0.16)); },
  error() { tone("square", 160, 140, 0.12, 0.1); },
};
export function sfx(name) { if (!on || !ensure() || ctx.state !== "running") return; try { SFX[name](); } catch { /* เสียงไม่สำคัญพอจะหยุดเกม */ } }

// เพลงพื้นหลัง: ดีดพิณในบันไดเสียงโดเรียน วนเปลี่ยนคอร์ดทุกสองห้อง กลางคืนช้าและทุ้มลง
const SCALE = [146.83, 164.81, 174.61, 196, 220, 246.94, 261.63, 293.66, 329.63, 349.23, 392, 440];
const CHORDS = [[0, 2, 4, 7], [3, 5, 7, 10], [4, 6, 8, 11], [0, 2, 4, 9], [5, 7, 9, 11], [3, 5, 7, 9]];
let night = false;
function beat() {
  if (!on || !ctx || ctx.state !== "running") return;
  const ch = CHORDS[Math.floor(step / 16) % CHORDS.length], k = step % 16, oct = night ? 0.5 : 1;
  const pluck = (f, v, w = 0) => { tone("triangle", f, f, 1.1, v, w, musicGain); tone("sine", f * 2, f * 2, 0.5, v * 0.35, w, musicGain); };
  if (k % 4 === 0) pluck(SCALE[ch[0]] * 0.5 * oct, 0.5);
  if (k % 2 === 0) pluck(SCALE[ch[(k / 2) % 4]] * oct, 0.32);
  const r = (step * 7919 + Math.floor(step / 16) * 104729) % 11;
  if (r < 4 && k % 2 === 1) pluck(SCALE[ch[r % 4]] * 2 * oct, 0.2);
  if (k === 14 && r % 2) pluck(SCALE[(ch[1] + 1) % 12] * 2 * oct, 0.18, 0.15);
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
  if (ensure()) { master.gain.value = on ? 0.5 : 0; if (on) ctx.resume(); }
  return on;
}
