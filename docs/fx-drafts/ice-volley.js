import { Particles, Bits, B, Lights, P, PF, Rng, fit, sparkle, flare, READY, clamp, ease, TAU, WHITE } from "../../core/index.js";
import { blade } from "../ice/_lib.js";

// five mid-sized ice shards condense behind the caster, hang there glinting, then fire one after another
// over his shoulder and shatter on the target 12 m away
const N = 5, FORM = 0.09, FIRE0 = 0.62, GAP = 0.085, TX = 262, SPEED = 760, LEN = 19, WID = 9;
// where each shard hangs behind the back (a fan, top to bottom), and where on the target it lands
const SLOT = [[-9, -63], [-24, -52], [-33, -36], [-28, -20], [-13, -8]], AIM = [-30, -22, -26, -16, -20], ORDER = [2, 1, 3, 0, 4];
const fireAt = (i) => FIRE0 + ORDER.indexOf(i) * GAP;
const hitAt = (i) => fireAt(i) + (TX - 6 - SLOT[i][0]) / SPEED;
const LAST = Math.max(...SLOT.map((_, i) => hitAt(i)));

export const meta = {
  name: "Ice volley",
  desc: "Five jagged ice shards condense out of frost behind the caster, hang glinting in a fan, then fire one after another over his shoulder, streak 12 m and shatter on the target.",
  tags: ["move", "ice", "spell", "projectile", "volley", "one-shot"],
  size: [430, 164],
  origin: [76, 140],
  duration: LAST + 2.0,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: ["#151a3d", "#212f6b", "#2c58aa", "#3a8bd8", "#62c8f4", "#a6ecff", "#dcfbff", "#ffffff"], seed: 7 },
};

const CALL = { ...READY, x: -2, crouch: 3, lean: -3, turn: 1, fx: -9, fy: -34, bx: 10, by: -30, armsFront: true };
const HOLD = { ...CALL, crouch: 4, lean: -4, fy: -37, by: -33 };
const CAST = { ...READY, x: 5, crouch: 5, lean: 7, fx: 20, fy: -25, bx: -8, by: -20, ffx: 12, fbx: -9, toeB: true };
export const act = {
  target: { x: TX },
  poses: [
    [-0.35, { ...READY, x: -2 }],
    [0.05, CALL, "out"],
    [FIRE0 - 0.12, HOLD],
    [FIRE0, CAST, "snap"],
    [LAST + 0.15, { ...CAST, crouch: 4, lean: 5 }],
    [LAST + 0.8, { ...READY, x: -2 }],
    [LAST + 2.0, { ...READY, x: -2 }],
  ],
  hits: [
    ...ORDER.map((i, k) => ({ t: hitAt(i), stop: k === 0 ? 0.07 : k === N - 1 ? 0.12 : 0.025, shake: 0.14, amp: k === N - 1 ? 3 : 1.5, push: 1.1, straw: 8, skin: "ice", shiver: 0.5, y: AIM[i] })),
    { t: LAST + 1.5, push: 0.2, straw: 0, flash: 0, skin: null },
  ],
  dust: [{ t: FIRE0, x: 10, n: 6, dir: 1, c: "#d8f2ff" }],
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[4]], haze: C[4] }), bits = new Bits({ ground: floor }), lights = new Lights();
  const sh = SLOT.map(([x, y], i) => ({ i, x, y, born: i * FORM, fire: fireAt(i), hit: hitAt(i), st: 0, bob: R.range(0, TAU), tilt: 0, trail: [] }));
  let t = 0, mote = 0;
  const angleOf = (s) => Math.atan2(AIM[s.i] - s.y, TX - s.x);
  function shatter(s) {
    const x = TX - 6, y = AIM[s.i];
    lights.add(x, y, 30, C[4], 0.5, 0.3); lights.add(x, y, 9, WHITE, 0.7, 0.1);
    for (let k = 0; k < 9; k++) { const a = R.range(-2.6, 2.6) + Math.PI, sp = R.range(70, 250); bits.add({ kind: B.SHARD, x, y, vx: Math.cos(a) * sp + 40, vy: Math.sin(a) * sp - 70, a: R.range(0, TAU), va: R.range(-18, 18), s: R.range(2.5, 5.5), c: C[R.int ? 5 : 5], g: 1, drag: 1.2, bounce: 0.4, life: R.range(0.7, 1.4) }); }
    for (let k = 0; k < 16; k++) { const a = R.range(0, TAU), sp = R.range(60, 300); ps.spawn(P.SPARK, x, y, Math.cos(a) * sp - 30, Math.sin(a) * sp - 50, R.range(0.2, 0.55)); }
    for (let k = 0; k < 6; k++) ps.spawn(P.VAPOUR, x + R.range(-6, 6), y + R.range(-6, 6), R.range(-30, 50), R.range(-40, 5), R.range(0.5, 1.1), C[6], R.range(4, 8));
    for (let k = 0; k < 5; k++) ps.spawn(P.FLAKE, x + R.range(-8, 8), y + R.range(-8, 8), R.range(-50, 60), R.range(-70, -10), R.range(0.8, 1.6), C[6], R.range(1, 2.4));
    for (let k = 0; k < 3; k++) ps.spawn(P.STAR, x + R.range(-14, 14), y + R.range(-16, 12), 0, -6, R.range(0.5, 1.2), WHITE, 2, R.range(0.05, 0.5));
  }
  return {
    update(dt) {
      t += dt; ps.update(dt); bits.update(dt); lights.update(dt);
      for (const s of sh) {
        if (s.st === 0 && t >= s.born) { s.st = 1; lights.add(s.x, s.y, 20, C[5], 0.7, 0.3); for (let k = 0; k < 4; k++) ps.spawn(P.STAR, s.x + R.range(-7, 7), s.y + R.range(-6, 6), 0, 0, R.range(0.25, 0.5), WHITE, 2, R.range(0, 0.2)); }
        if (s.st === 1 && t >= s.fire) {
          s.st = 2; s.a = angleOf(s); s.px = s.x; s.py = s.y;
          lights.add(s.x, s.y, 20, C[6], 0.7, 0.14);
          for (let k = 0; k < 7; k++) ps.spawn(P.SPARK, s.x, s.y, -R.range(40, 190), R.range(-90, 90), R.range(0.15, 0.4));
        }
        if (s.st === 2) {
          s.px += Math.cos(s.a) * SPEED * dt; s.py += Math.sin(s.a) * SPEED * dt;
          s.trail.push([s.px, s.py, t]); if (s.trail.length > 60) s.trail.shift();
          if (R.next() < dt * 55) ps.spawn(P.FLAKE, s.px - R.range(4, 16), s.py + R.range(-2, 2), -R.range(40, 120), R.range(-30, 30), R.range(0.25, 0.6), C[6], R.range(1, 2));
          if (R.next() < dt * 40) ps.spawn(P.MOTE, s.px - 8, s.py + R.range(-2, 2), -R.range(120, 260), R.range(-40, 40), R.range(0.15, 0.35), C[5]);
          if (t >= s.hit) { s.st = 3; s.gone = t; shatter(s); }
        }
      }
      // frost streaming in from the air to feed the growing shards
      mote += dt;
      while (mote > 0.012 && t < FIRE0 - 0.1) {
        mote -= 0.012; const s = sh[Math.floor(R.next() * N)]; if (t < s.born - 0.05 || t > s.born + 0.4) continue;
        const a = R.range(0, TAU), d = R.range(14, 30);
        ps.spawn(P.STREAK, s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, -Math.cos(a) * d * 3.2, -Math.sin(a) * d * 3.2, 0.3, C[5]);
      }
    },
    drawBack(p) {
      // a cold pool of light behind the caster while the shards hang there
      const k = clamp(t / 0.3, 0, 1) * clamp((FIRE0 + N * GAP - t) / 0.3, 0, 1);
      if (k > 0) { p.glow(-20, -33, 46, C[3], 0.22 * k); p.glow(-20, 0, 30, C[3], 0.1 * k); }
      if (k > 0) { const r = 27 * ease.outBack(clamp(t / 0.35, 0, 1)), w = t * 2.2; for (let j = 0; j < 3; j++) { p.arc(-20, -35, r, 1, w + j * TAU / 3, w + j * TAU / 3 + 1.2, C[5], 0.8 * k); p.arc(-20, -35, r - 5, 1, -w * 1.4 + j * TAU / 3, -w * 1.4 + j * TAU / 3 + 0.7, C[4], 0.6 * k); } p.glowRing(-20, -35, r, 3, C[4], 0.12 * k); }
      for (const s of sh) if (s.st === 1) drawShard(p, s);
      ps.draw(p, "back");
    },
    draw(p) {
      for (const s of sh) {
        if (s.st !== 2 && !(s.st === 3 && t - s.gone < 0.12)) continue;
        // the wake: a frost ribbon thinning behind the shard, light along it
        const tr = s.trail;
        for (let k = 1; k < tr.length; k++) { const age = t - tr[k][2], u = clamp(1 - age / 0.16, 0, 1); if (u <= 0) continue; p.line(tr[k - 1][0], tr[k - 1][1], tr[k][0], tr[k][1], u > 0.7 ? WHITE : u > 0.4 ? C[6] : C[4], u); if (u > 0.5) p.line(tr[k - 1][0], tr[k - 1][1] + 1, tr[k][0], tr[k][1] + 1, C[4], u * 0.6); }
        if (tr.length > 1) { const k0 = Math.max(0, tr.length - 12); p.glowLine(tr[k0][0], tr[k0][1], tr[tr.length - 1][0], tr[tr.length - 1][1], 7, C[4], 0.14); }
        if (s.st === 2) drawShard(p, s);
      }
      // the hero frame on each impact: a white star and an 8-ray flare
      for (const s of sh) if (s.st === 3) { const d = t - s.gone; if (d < 0.1) { sparkle(p, TX - 6, AIM[s.i], 9 * (1 - d / 0.1), WHITE, C[5]); flare(p, TX - 6, AIM[s.i], 12 * (1 - d / 0.1), 0.45, [C[4], C[6], WHITE]); } }
      bits.draw(p); ps.draw(p, "front"); lights.draw(p);
    },
  };
  function drawShard(p, s) {
    const fly = s.st === 2, grow = fly ? 1 : ease.outBack ? ease.outBack(clamp((t - s.born) / 0.22, 0, 1)) : clamp((t - s.born) / 0.22, 0, 1);
    const wait = clamp((s.fire - t) / 0.1, 0, 1), a = fly ? s.a : angleOf(s) * (1 - wait) + (-0.34 + s.i * 0.17) * wait;
    const cx = fly ? s.px : s.x - (1 - wait) * 3, cy = fly ? s.py : s.y + Math.sin(t * 5 + s.bob) * 1.2, L = LEN * grow * (fly ? 1.15 : 1), w = WID * (0.4 + 0.6 * grow);
    const ca = Math.cos(a), sa = Math.sin(a), bx = cx - ca * L * 0.5, by = cy - sa * L * 0.5, tx = cx + ca * L * 0.5, ty = cy + sa * L * 0.5;
    const white = (!fly && t - s.born > 0.2 && t - s.born < 0.26) || (fly && t - s.fire < 0.035);
    // two short barbs at the back make it a jagged chunk, not a needle
    blade(p, bx + ca * 3, by + sa * 3, bx - ca * 3 - sa * 4, by - sa * 3 + ca * 4, w * 0.6, C, { white });
    blade(p, bx + ca * 3, by + sa * 3, bx - ca * 4 + sa * 3.5, by - sa * 4 - ca * 3.5, w * 0.55, C, { white });
    blade(p, bx, by, tx, ty, w, C, { white, jag: 0.45, glint: fly ? -1 : ((t * 0.9 + s.i * 0.21) % 1) * 1.6 - 0.3 });
    p.glow(cx, cy, fly ? 12 : 11, C[4], fly ? 0.35 : 0.22 * grow);
    p.glow(tx, ty, 4, WHITE, fly ? 0.45 : 0.25 * grow);
    if (!fly && wait < 1) p.glow(cx, cy, 16, WHITE, 0.5 * (1 - wait));
  }
}
