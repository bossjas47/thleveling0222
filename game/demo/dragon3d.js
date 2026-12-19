// หน้าตัวอย่างมังกร 3D: โหลดโมเดลที่สร้างใน Blender (demo/blender/dragon.py → dragon.glb)
// วาดด้วยการ์ดจอผ่าน three.js ที่ความละเอียดต่ำ แล้วใส่เส้นขอบดำ + ไล่สีเป็นขั้น ให้ออกมาเป็นพิกเซลอาร์ตเข้ากับเกม
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import GLB from "./dragon.glb";                         // esbuild ฝังไฟล์เป็น base64

const LW = 400, LH = 225;                                     // ความละเอียดภายใน (พิกเซลเกม)
const canvas = document.getElementById("c");
const RB = new URLSearchParams(location.search).has("test");  // โหมดทดสอบ: เดินเวลาเฟรมละ 1/30 วิ
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: RB });
renderer.setPixelRatio(1); renderer.setSize(LW, LH, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;

// ---- ฉาก
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0714);
scene.fog = new THREE.Fog(0x0a0714, 30, 70);
const cam = new THREE.PerspectiveCamera(38, LW / LH, 0.5, 200);
cam.position.set(11, 5.5, -12.5);                            // มังกรหันไปทาง -z: กล้องอยู่หน้าเฉียงขวา
const ctl = new OrbitControls(cam, canvas);
ctl.target.set(0, 2.8, -0.8); ctl.enableDamping = true; ctl.autoRotate = true; ctl.autoRotateSpeed = 0.6;
ctl.minDistance = 9; ctl.maxDistance = 40; ctl.maxPolarAngle = Math.PI * 0.49; ctl.enablePan = false;

const toonRamp = (() => { const d = new Uint8Array([60, 140, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
scene.add(new THREE.HemisphereLight(0x4a4288, 0x180a06, 0.55));
const moon = new THREE.DirectionalLight(0xc8d0ff, 2.6); moon.position.set(9, 14, -8); scene.add(moon);           // แสงหลักจากด้านหน้าบน
const rim = new THREE.DirectionalLight(0xff6a2a, 2.2); rim.position.set(-6, 5, 10); scene.add(rim);           // แสงขอบส้มจากด้านหลัง
const fireLight = new THREE.PointLight(0xff7a24, 0, 26, 1.6); scene.add(fireLight);
const hitLight = new THREE.PointLight(0xff5a1a, 0, 14, 1.8); scene.add(hitLight);

// พื้นหินเป็นแผ่นกลม ขอบสูงต่ำแบบสุ่ม + ก้อนหินรอบๆ
{
  const g = new THREE.CircleGeometry(22, 48, 0, Math.PI * 2); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, r > 6 ? Math.sin(x * 0.7) * Math.cos(z * 0.6) * 0.35 * (r / 22) : 0); }
  g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, new THREE.MeshToonMaterial({ color: 0x3a2a24, gradientMap: toonRamp })));
  const rock = new THREE.MeshToonMaterial({ color: 0x5a4a44, gradientMap: toonRamp });
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4 + Math.sin(i * 7.3), r = 9 + (i * 37 % 11), s = 0.5 + (i * 13 % 7) * 0.25;
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), rock);
    m.position.set(Math.cos(a) * r, s * 0.35, Math.sin(a) * r); m.rotation.set(i, i * 2, i * 3); scene.add(m);
  }
}
// ดาว
{
  const n = 400, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, y = 0.15 + Math.random() * 0.85, r = 80; pos.set([Math.cos(a) * r * Math.sqrt(1 - y * y), y * r, Math.sin(a) * r * Math.sqrt(1 - y * y)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xc8c8ff, size: 1, sizeAttenuation: false, fog: false })));
}

// ---- ไฟพ่น: อนุภาคบนการ์ดจอ (สีและขนาดคิดใน shader)
const FN = 2400, fpos = new Float32Array(FN * 3), fvel = new Float32Array(FN * 3), flife = new Float32Array(FN), fmax = new Float32Array(FN).fill(1), fsize = new Float32Array(FN);
const fgeo = new THREE.BufferGeometry();
fgeo.setAttribute("position", new THREE.BufferAttribute(fpos, 3)); fgeo.setAttribute("life", new THREE.BufferAttribute(flife, 1)); fgeo.setAttribute("maxl", new THREE.BufferAttribute(fmax, 1)); fgeo.setAttribute("size", new THREE.BufferAttribute(fsize, 1));
const fireMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { scale: { value: LH * 0.9 } },
  vertexShader: `attribute float life; attribute float maxl; attribute float size; varying float h;
    uniform float scale;
    void main() { h = life / maxl; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
      gl_PointSize = life > 0.0 ? size * scale * (0.5 + 0.7 * (1.0 - h)) / -mv.z : 0.0; }`,
  fragmentShader: `varying float h;
    void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard;
      vec3 c = h > 0.86 ? vec3(1.0, 0.9, 0.55) : h > 0.6 ? vec3(1.0, 0.55, 0.12) : h > 0.35 ? vec3(0.9, 0.24, 0.05) : vec3(0.35, 0.05, 0.03);
      gl_FragColor = vec4(c * (1.0 - d * d) * (0.1 + h * 0.2), 1.0); }`,
});
const fire = new THREE.Points(fgeo, fireMat); fire.frustumCulled = false; scene.add(fire);
let fNext = 0;
function emitFire(o, dir, n, spread) {
  for (let k = 0; k < n; k++) {
    const i = fNext; fNext = (fNext + 1) % FN;
    const v = 16 + Math.random() * 8, rx = (Math.random() - 0.5) * spread, ry = (Math.random() - 0.5) * spread, rz = (Math.random() - 0.5) * spread;
    fpos.set([o.x, o.y, o.z], i * 3);
    fvel.set([(dir.x + rx) * v, (dir.y + ry) * v, (dir.z + rz) * v], i * 3);
    fmax[i] = flife[i] = 0.4 + Math.random() * 0.3; fsize[i] = 0.45 + Math.random() * 0.6;
  }
}
function stepFire(dt) {
  let hit = 0, hx = 0, hz = 0;
  for (let i = 0; i < FN; i++) {
    if (flife[i] <= 0) continue;
    flife[i] -= dt; const j = i * 3;
    fvel[j + 1] += 3 * dt;                                 // ไฟลอยขึ้นนิดๆ
    fpos[j] += fvel[j] * dt; fpos[j + 1] += fvel[j + 1] * dt; fpos[j + 2] += fvel[j + 2] * dt;
    if (fpos[j + 1] < 0.15) { fpos[j + 1] = 0.15; const sp = Math.hypot(fvel[j], fvel[j + 2]) * 0.6; fvel[j + 1] = Math.abs(fvel[j + 1]) * 0.25; fvel[j] *= 0.55; fvel[j + 2] *= 0.55; fsize[i] *= 1.0 + dt * 3; hit++; hx += fpos[j]; hz += fpos[j + 2]; }   // กระแทกพื้นแล้วแผ่ออก
    fsize[i] *= 1 + dt * 1.6;
  }
  for (const a of ["position", "life", "maxl", "size"]) fgeo.attributes[a].needsUpdate = true;
  return hit ? { n: hit, x: hx / hit, z: hz / hit } : null;
}

// ---- โหลดมังกร
let mixer = null, acts = {}, cur = null, head = null, jaw = null, body = null, lift = 0, mode = "Idle", modeT = 0;
const bytes = Uint8Array.from(atob(GLB), c => c.charCodeAt(0));
new GLTFLoader().parse(bytes.buffer, "", gltf => {
  const root = gltf.scene;
  root.traverse(o => {
    if (o.isMesh) {
      o.frustumCulled = false;
      const src = Array.isArray(o.material) ? o.material : [o.material];
      const out = src.map(m => {
        const emit = m.name === "Eye";
        const t = new THREE.MeshToonMaterial({ color: m.color, gradientMap: toonRamp, side: m.name.startsWith("Wing") ? THREE.DoubleSide : THREE.FrontSide, emissive: emit ? new THREE.Color(1, 0.6, 0.1) : new THREE.Color(0) });
        if (emit) t.emissiveIntensity = 2.5;
        return t;
      });
      o.material = Array.isArray(o.material) ? out : out[0];
    }
    if (o.isBone && o.name === "head") head = o;
    if (o.isBone && o.name === "jaw") jaw = o;
  });
  scene.add(root); body = root;
  mixer = new THREE.AnimationMixer(root);
  for (const c of gltf.animations) acts[c.name] = mixer.clipAction(c);
  acts.Breath.setLoop(THREE.LoopOnce); acts.Breath.clampWhenFinished = true;
  play("Idle");
  document.getElementById("load").remove();
}, e => { document.getElementById("load").textContent = "โหลดโมเดลไม่สำเร็จ: " + e.message; });

function play(name) {
  const a = acts[name]; if (!a) return;
  a.reset(); a.play();
  if (cur && cur !== a) a.crossFadeFrom(cur, 0.35, false);
  cur = a; mode = name; modeT = 0;
  for (const b of document.querySelectorAll("[data-a]")) b.classList.toggle("on", b.dataset.a === name);
}
for (const b of document.querySelectorAll("[data-a]")) b.onclick = () => play(b.dataset.a);
const bRot = document.getElementById("rot");
bRot.onclick = () => { ctl.autoRotate = !ctl.autoRotate; bRot.classList.toggle("on", ctl.autoRotate); };

// ---- ภาพสุดท้าย: เส้นขอบจากความลึก + ไล่สีเป็นขั้นแบบพิกเซลอาร์ต
const rt = new THREE.WebGLRenderTarget(LW, LH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(LW, LH), type: THREE.HalfFloatType });
const post = new THREE.ShaderMaterial({
  uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, px: { value: new THREE.Vector2(1 / LW, 1 / LH) }, near: { value: cam.near }, far: { value: cam.far }, DBG: { value: new URLSearchParams(location.search).has("depth") ? 1 : 0 } },
  vertexShader: `varying vec2 uv0; void main() { uv0 = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `uniform sampler2D tC; uniform sampler2D tD; uniform vec2 px; uniform float near; uniform float far; uniform float DBG; varying vec2 uv0; out vec4 outC;
    float lin(float z) { float n = z * 2.0 - 1.0; return 2.0 * near * far / (far + near - n * (far - near)); }
    float bay(vec2 p) { int x = int(mod(p.x, 4.0)), y = int(mod(p.y, 4.0)); int i = y * 4 + x;
      float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); return (m[i] + 0.5) / 16.0; }
    void main() {
      vec3 c = texture(tC, uv0).rgb;
      float d = lin(texture(tD, uv0).r);
      float dm = max(max(lin(texture(tD, uv0 + vec2(px.x, 0.)).r), lin(texture(tD, uv0 - vec2(px.x, 0.)).r)), max(lin(texture(tD, uv0 + vec2(0., px.y)).r), lin(texture(tD, uv0 - vec2(0., px.y)).r)));
      bool edge = dm - d > 0.5 + d * 0.04 && d < 60.0;                                  // ขอบวัตถุ: ข้างๆ ไกลกว่ามาก = เส้นขอบดำ
      if (DBG > 0.5) c = vec3(d / 40.0);
      c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
      c = floor(c * 10.0 + bay(gl_FragCoord.xy)) / 10.0;                                // ไล่สีเป็นขั้น
      if (edge) c = vec3(0.02, 0.0, 0.02);
      outC = vec4(c, 1.0); }`,
  depthTest: false, depthWrite: false, glslVersion: THREE.GLSL3,     // GLSL3: three แปลง varying/gl_FragColor ให้เอง
});
const postScene = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));

// ---- วนเฟรม
let lastT = performance.now(); const tmp = new THREE.Vector3(), dir = new THREE.Vector3(), q = new THREE.Quaternion();
let fpsAcc = 0, fpsN = 0, frames = 0;
const info = document.getElementById("info");
function tick() {
  const now = performance.now(), dt = RB ? 1 / 30 : Math.min(0.05, (now - lastT) / 1000); lastT = now; frames++;
  modeT += dt;
  if (mixer) mixer.update(dt);
  lift += ((mode === "Fly" ? 2.2 : 0) - lift) * Math.min(1, dt * 2.5);           // ท่าบิน: ลอยขึ้นและโยกขึ้นลงตามจังหวะปีก (วน 24 เฟรม = 0.8 วิ)
  if (body) body.position.y = lift + (mode === "Fly" ? Math.sin(modeT / 0.8 * Math.PI * 2 + 1.2) * 0.3 * Math.min(1, lift) : 0);
  ctl.target.y = 2.8 + lift * 0.8;                                                // กล้องมองตามตอนลอยขึ้น
  ctl.update(dt);
  // พ่นไฟ: ช่วงเฟรม 33–72 ของท่า Breath ออกจากปากตามทิศหัว
  let fireOn = 0;
  if (mode === "Breath" && head && jaw) {
    const f = modeT * 30;
    fireOn = f > 33 && f < 72 ? Math.min(1, (f - 33) / 3) : 0;           // เริ่มพ่นหลังก้มหัวลงแล้ว
    if (fireOn > 0) {
      head.getWorldQuaternion(q); dir.set(0, 1, 0).applyQuaternion(q); dir.y -= 0.08; dir.normalize();
      jaw.getWorldPosition(tmp); tmp.addScaledVector(dir, 1.5); tmp.y += 0.1;
      emitFire(tmp, dir, Math.round(42 * fireOn), 0.24);
      fireLight.position.copy(tmp).addScaledVector(dir, 2);
    }
    if (modeT > 3.4) play("Idle");
  }
  fireLight.intensity += ((fireOn ? 60 + Math.random() * 25 : 0) - fireLight.intensity) * Math.min(1, dt * 12);
  const h = stepFire(dt);
  if (h) hitLight.position.set(h.x, 0.8, h.z);
  hitLight.intensity += ((h ? Math.min(45, h.n * 0.25) : 0) - hitLight.intensity) * Math.min(1, dt * 6);
  renderer.setRenderTarget(rt); renderer.render(scene, cam);
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
  fpsAcc += RB ? 1 / 30 : dt; fpsN++;
  if (fpsAcc > 0.5) { info.textContent = `${Math.round(fpsN / fpsAcc)} fps · ${renderer.info.render.triangles} สามเหลี่ยม`; fpsAcc = 0; fpsN = 0; }
  window.__frames = frames;
}
if (!RB) renderer.setAnimationLoop(tick);                      // โหมดทดสอบ: เดินเฟรมเองทีละ step(n)
window.__demo = { play, rotate: v => { ctl.autoRotate = v; }, cam, ctl, step: n => { for (let i = 0; i < n; i++) tick(); } };
