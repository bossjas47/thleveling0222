// เอฟเฟกต์ pixel จากไลบรารี pixelfx (vendor/pixelfx, MIT) เล่นสดแล้ววาดลงแคนวาสย่อยของตัวเอง
import { createFrame, clearFrame, createFx, composite } from "../vendor/pixelfx/core/index.js";
import * as campfire from "../vendor/pixelfx/fx/fire/campfire.js";
import * as poof from "../vendor/pixelfx/fx/spawn/poof.js";
import * as snow from "../vendor/pixelfx/fx/weather/snow.js";
import * as leaves from "../vendor/pixelfx/fx/weather/falling-leaves.js";
import * as fireflies from "../vendor/pixelfx/fx/weather/fireflies.js";
import * as shadowFlames from "../vendor/pixelfx/fx/shadow/shadow-flames.js";
import * as necroSkulls from "../vendor/pixelfx/fx/shadow/necro-skulls.js";
import * as toxicPuddle from "../vendor/pixelfx/fx/nature/toxic-puddle.js";
import * as iceCrystal from "../vendor/pixelfx/fx/ice/ice-crystal.js";

// ภาพอากาศเต็มจอ: เก็บเฉพาะจุดทึบกับแสง ทิ้งสีท้องฟ้าโปร่งแสงของเอฟเฟกต์เพื่อไม่ให้บังโลก
function compositeSparse(f, out) {
  const n = f.w * f.h, C = f.color, L = f.light;
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const c = C[i], l = L[i] & 0xffffff;
    if (c >>> 24 === 255) { out[j] = c & 255; out[j + 1] = (c >>> 8) & 255; out[j + 2] = (c >>> 16) & 255; out[j + 3] = 255; }
    else if (l) { const r = l & 255, g = (l >>> 8) & 255, b = (l >>> 16) & 255; out[j] = r; out[j + 1] = g; out[j + 2] = b; out[j + 3] = Math.max(r, g, b); }
    else out[j + 3] = 0;
  }
}

class Live {
  constructor(mod, opts = {}, sparse = false) {
    const [w, h] = mod.meta.size, [ox, oy] = mod.meta.origin;
    this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.sparse = sparse;
    this.frame = createFrame(w, h);
    this.fx = createFx(mod, { x: ox, y: oy, ...opts });
    this.canvas = document.createElement("canvas"); this.canvas.width = w; this.canvas.height = h;
    this.g = this.canvas.getContext("2d"); this.img = this.g.createImageData(w, h);
    this.acc = 0; this.used = false;
  }
  tick(dt, fps) {
    this.acc += dt;
    if (this.acc < 1 / fps) return;
    this.fx.update(this.acc); this.acc = 0;
    clearFrame(this.frame); this.fx.draw(this.frame);
    if (this.sparse) compositeSparse(this.frame, this.img.data); else composite(this.frame, this.img.data, null);
    this.g.putImageData(this.img, 0, 0);
  }
}

// เอฟเฟกต์ประจำเมืองหลวงของแต่ละสาย (ลำดับตรงกับ NATIONS) และกองไฟสำหรับสายที่เหลือ
const AMBIENT = [
  { mod: necroSkulls, scale: 0.5 }, { mod: shadowFlames, scale: 0.5 }, null,
  { mod: toxicPuddle, scale: 0.45 }, { mod: iceCrystal, scale: 0.55 }, { mod: campfire, scale: 0.5, always: true }, null,
];

export function createFxLayer() {
  const ambient = AMBIENT.map(a => a && { ...a, live: new Live(a.mod) });
  const fire = { live: new Live(campfire), scale: 0.5 };
  const weather = { snow: new Live(snow, {}, true), leaves: new Live(leaves, {}, true), fireflies: new Live(fireflies, {}, true) };
  const bursts = [];
  return {
    // เอฟเฟกต์ที่ใช้กับเมืองหลวงนี้ตอนนี้ (หรือ null)
    forCapital(nationId, night) {
      const a = ambient[nationId];
      if (a) return a;
      return night ? fire : null;
    },
    burst(x, y) { if (bursts.length < 12) bursts.push({ x, y, live: new Live(poof) }); },
    bursts,
    weatherFor(season, night) { return season === 3 ? weather.snow : season === 2 ? weather.leaves : season === 1 && night ? weather.fireflies : null; },
    tick(dt, used, w) {
      for (const l of used) l.tick(dt, 20);
      if (w) w.tick(dt, 12);
      for (let i = bursts.length - 1; i >= 0; i--) { bursts[i].live.tick(dt, 30); if (bursts[i].live.fx.done()) bursts.splice(i, 1); }
    },
  };
}
