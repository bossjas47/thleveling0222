// วาดพื้นโลกทีละก้อน (16×16 ช่อง = 256×256 พิกเซล) แบบคิดสีทีละพิกเซล แล้วเก็บไว้ใช้ซ้ำ
// ขอบชีวภูมิโค้งตามธรรมชาติ ไล่สีแบบ dither มีแสงเงาตามความสูง หน้าผาริมน้ำ ฟองคลื่น และต้นไม้ซ้อนทับกัน
import { ramp, RAMP } from "../vendor/pixelfx/core/index.js";
import { CFG, SEASONS } from "./config.js";
import { T, hash, vnoise } from "./world.js";

export const PPT = 16, CH = 16, CPX = PPT * CH;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);

const GRASS = [
  ramp(["#2f6b2e", "#3f8a36", "#57a53f", "#74bd4b", "#98d45e"]),
  ramp(["#27602a", "#35802f", "#4a9a37", "#62b041", "#84c650"]),
  ramp(["#5e6a26", "#7f8530", "#a39a3c", "#c2ad4a", "#dcc45e"]),
  ramp(["#56705a", "#6b8668", "#839b78", "#9aae8a", "#b2c2a0"]),
];
const FLOOR = [
  ramp(["#1c4422", "#255a2a", "#327232", "#43893c", "#5a9f48"]),
  ramp(["#183c20", "#204f26", "#2b662d", "#3a7c36", "#4e9140"]),
  ramp(["#4a4a1c", "#635f24", "#7f752c", "#9a8a38", "#b39f48"]),
  ramp(["#3c5444", "#4b6652", "#5c7a62", "#708e74", "#86a288"]),
];
const SAND = ramp(["#b89a5e", "#cfb172", "#e0c688", "#eed9a0", "#f8e9bc"]);
const DESERT = ramp(["#a8793c", "#c4944a", "#d9ad5c", "#e8c474", "#f4d990"]);
const SWAMP = ramp(["#263a2c", "#32503a", "#40664a", "#527c58", "#68926a"]);
const BOG = ramp(["#16282c", "#1e3a3e", "#2a4f52"]);
const TUNDRA = ramp(["#6b7460", "#808a72", "#96a086", "#abb49c", "#c2cab6"]);
const SNOW = ramp(["#9fb4d4", "#c2d2ea", "#dde8f6", "#f0f5fc", "#ffffff"]);
const ROCK = ramp(["#2e2a34", "#45404c", "#615b66", "#827c84", "#a39ea4", "#c6c2c6"]);
const WATER = ramp(["#0c2850", "#11407a", "#175fa6", "#2582cc", "#46a6e6", "#7cc8f4"]);
const ICE = ramp(["#7fb0d8", "#a4cdea", "#c4e2f4", "#e0f2fb"]);
const EARTH = RAMP.earth, FOAM = 0xfffff8e8 | 0, GLINT = 0xfffff0c4 | 0;   // ABGR

// เลือกขั้นสีจากชุดไล่ระดับ โดย dither ระหว่างสองขั้นที่ติดกัน
function pick(r, t, px, py) {
  const x = (t < 0 ? 0 : t > 1 ? 1 : t) * (r.length - 1), i = Math.floor(x);
  return x - i > BAYER[((py & 3) << 2) | (px & 3)] && i < r.length - 1 ? r[i + 1] : r[i];
}

export function createTerrain(world, art, decorSheet, decorOf) {
  const n = world.n, { elev, temp, tile } = world, SEA = CFG.SEA;
  const cache = new Map(), queue = [];
  const NCH = n / CH;

  const bil = (a, x, y) => {
    x = x < 0 ? 0 : x > n - 1.001 ? n - 1.001 : x; y = y < 0 ? 0 : y > n - 1.001 ? n - 1.001 : y;
    const ix = x | 0, iy = y | 0, fx = x - ix, fy = y - iy, i = iy * n + ix;
    return (a[i] * (1 - fx) + a[i + 1] * fx) * (1 - fy) + (a[i + n] * (1 - fx) + a[i + n + 1] * fx) * fy;
  };
  const kindAt = (x, y) => (x < 0 || y < 0 || x >= n || y >= n ? T.DEEP : tile[(y | 0) * n + (x | 0)]);
  const isWater = k => k <= T.WATER;

  function bake(cx, cy, season) {
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = CPX;
    const g = canvas.getContext("2d"), img = g.createImageData(CPX, CPX);
    const out = new Uint32Array(img.data.buffer), dt = SEASONS[season].dt;
    const G = GRASS[season], F = FLOOR[season];
    for (let py = 0; py < CPX; py++) for (let px = 0; px < CPX; px++) {
      const ax = cx * CPX + px, ay = cy * CPX + py;                  // พิกเซลในพิกัดโลก
      const wx = (ax + 0.5) / PPT, wy = (ay + 0.5) / PPT;            // ช่องในพิกัดโลก
      // บิดพิกัดเล็กน้อยก่อนอ่านชนิดพื้น ขอบชีวภูมิจึงโค้งไม่เป็นตาราง
      const sx = wx + (vnoise(wx * 0.9, wy * 0.9, 11) - 0.5) * 0.7 + (vnoise(wx * 3.3, wy * 3.3, 13) - 0.5) * 0.22;
      const sy = wy + (vnoise(wx * 0.9 + 31, wy * 0.9 + 17, 12) - 0.5) * 0.7 + (vnoise(wx * 3.3 + 7, wy * 3.3 + 3, 14) - 0.5) * 0.22;
      const k = kindAt(sx, sy);
      const tex = vnoise(wx * 1.3, wy * 1.3, 31) * 0.6 + vnoise(wx * 4.7, wy * 4.7, 32) * 0.4;
      const tmp = bil(temp, wx - 0.5, wy - 0.5) + dt + (tex - 0.5) * 0.05;
      let c;
      if (isWater(k)) {
        const near = !isWater(kindAt(sx + 0.32, sy)) || !isWater(kindAt(sx - 0.32, sy)) || !isWater(kindAt(sx, sy + 0.32)) || !isWater(kindAt(sx, sy - 0.32));
        if (tmp < 0.1) {
          c = pick(ICE, 0.45 + (tex - 0.5) * 0.9, ax, ay);
          if (vnoise(wx * 2.1, wy * 2.1, 44) > 0.5 !== vnoise(wx * 2.1 + 0.07, wy * 2.1 + 0.07, 44) > 0.5) c = ICE[0];   // รอยแตก
        } else {
          const e = bil(elev, wx - 0.5, wy - 0.5);
          let t = 1 - (SEA - e) / 0.2; t = t * 0.75 + (tex - 0.5) * 0.25 + (near ? 0.18 : 0);
          c = pick(WATER, t, ax, ay);
          if (vnoise(wx * 1.9, wy * 6.5, 41) > 0.8) c = pick(WATER, t + 0.22, ax, ay);              // ริ้วคลื่น
          if (near) {
            const very = !isWater(kindAt(sx + 0.13, sy)) || !isWater(kindAt(sx - 0.13, sy)) || !isWater(kindAt(sx, sy + 0.13)) || !isWater(kindAt(sx, sy - 0.2));
            if (very && vnoise(wx * 5, wy * 5, 42) > 0.3) c = FOAM;
            else if (vnoise(wx * 7, wy * 7, 43) > 0.86) c = GLINT;
          }
        }
      } else {
        // แสงเงาตามความชัน แสงมาจากซ้ายบน
        const relief = Math.max(-0.4, Math.min(0.4, (bil(elev, wx, wy) - bil(elev, wx - 1, wy - 1)) * 7));
        const h = hash(ax, ay, 5);
        const snowy = tmp < 0.2 || (tmp < 0.235 && BAYER[((ay & 3) << 2) | (ax & 3)] > (tmp - 0.2) / 0.035);
        if (k >= T.MOUNT) {
          // พื้นหินเรียบๆ รองรับภาพภูเขาที่ประทับทับด้านบน
          const t = 0.38 + relief * 0.8 + (tex - 0.5) * 0.5;
          c = tmp < 0.24 ? pick(SNOW, t + 0.25, ax, ay) : pick(ROCK, t, ax, ay);
          if (h < 0.02) c = tmp < 0.24 ? SNOW[1] : ROCK[0];
        } else if (snowy) {
          c = pick(SNOW, 0.6 + relief * 1.3 + (tex - 0.5) * 0.5, ax, ay);
          if (h > 0.992) c = SNOW[4];
        } else {
          const t = 0.5 + (tex - 0.5) * 1.1 + relief;
          switch (k) {
            case T.BEACH: c = pick(SAND, t + 0.1, ax, ay); if (h < 0.015) c = SAND[0]; break;
            case T.DESERT: {
              const dune = Math.sin((wy + vnoise(wx * 0.6, wy * 0.6, 51) * 3) * 4.2);
              c = pick(DESERT, t + dune * 0.16, ax, ay); if (h < 0.012) c = DESERT[0]; break;
            }
            case T.SWAMP:
              c = vnoise(wx * 1.7, wy * 1.7, 61) > 0.62 ? pick(BOG, 0.5 + (tex - 0.5), ax, ay) : pick(SWAMP, t, ax, ay);
              if (h < 0.02) c = SWAMP[0]; break;
            case T.TUNDRA: case T.SNOW: c = pick(TUNDRA, t, ax, ay); if (h < 0.02) c = TUNDRA[0]; else if (h > 0.985) c = SNOW[2]; break;
            case T.FOREST: c = pick(F, t - 0.05, ax, ay); if (h < 0.03) c = F[0]; break;
            default: c = pick(G, t, ax, ay); if (h < 0.025) c = G[0]; else if (h > 0.985) c = G[4];
          }
        }
        // หน้าผาดินตรงขอบล่างที่ติดน้ำ ทำให้แผ่นดินดูยกตัว
        if (isWater(kindAt(sx, sy + 0.24))) c = isWater(kindAt(sx, sy + 0.11)) ? EARTH[1] : k === T.BEACH || k === T.DESERT ? SAND[0] : EARTH[3];
      }
      out[py * CPX + px] = c;
    }
    g.putImageData(img, 0, 0);

    // ของบนพื้น: เรียงจากบนลงล่างให้ซ้อนกันถูกลำดับ เผื่อขอบ 2 ช่องให้ต้นไม้ข้ามรอยต่อก้อนได้
    const stamps = [];
    const put = (im, tx, ty, ox, oy) => stamps.push([im, Math.round((tx - cx * CH + ox) * PPT - im.width / 2), Math.round((ty - cy * CH + oy) * PPT - im.height), (ty + oy)]);
    for (let ty = cy * CH - 2; ty < cy * CH + CH + 4; ty++) for (let tx = cx * CH - 3; tx < cx * CH + CH + 3; tx++) {
      if (tx < 0 || ty < 0 || tx >= n || ty >= n) continue;
      const i = ty * n + tx, k = tile[i], tmp = temp[i] + dt, snowy = tmp < 0.2;
      const h1 = hash(tx, ty, 71), h2 = hash(tx, ty, 72), h3 = hash(tx, ty, 73), v = Math.floor(h3 * 3);
      if (k === T.FOREST) {
        const cold = temp[i] < 0.42;
        const pickTree = vv => (cold ? (tmp < 0.26 ? art.pineSnow[vv] : art.pine[vv]) : snowy ? art.trees[season].broadSnow[vv] : art.trees[season].broad[vv]);
        put(pickTree(v), tx, ty, 0.25 + h1 * 0.5, 0.55 + h2 * 0.45);
        if (h3 > 0.35) put(pickTree((v + 1) % 3), tx, ty, 0.75 - h2 * 0.5, 0.2 + h1 * 0.3);
      } else if (k === T.GRASS && !snowy) {
        if (h1 < 0.1) put(art.tuft[season][v % 2], tx, ty, 0.2 + h2 * 0.6, 0.4 + h3 * 0.5);
        else if (h1 < 0.13 && season < 2) put(art.flowers[v], tx, ty, 0.5, 0.4 + h2 * 0.5);
        else if (h1 < 0.137) put(art.boulder[v], tx, ty, 0.5, 0.8);
        else if (h1 < 0.146) put(art.trees[season].broad[v], tx, ty, 0.5, 0.9);
      } else if (k === T.PEAK) {
        if ((tx + ty) % 2 === 0 || h1 < 0.3) put((tmp < 0.34 ? art.peakSnow : art.peak)[v], tx, ty, 0.3 + h2 * 0.4, 0.6 + h1 * 0.4);
      } else if (k === T.MOUNT && (((tx + ty * 2) % 3 === 0) || h2 < 0.12)) {
        put((tmp < 0.3 ? art.hillSnow : art.hill)[v], tx, ty, 0.3 + h2 * 0.4, 0.6 + h1 * 0.4);
      } else if (k === T.MOUNT || k === T.TUNDRA || k === T.SNOW) {
        if (h1 < 0.09) put((tmp < 0.3 ? art.boulderSnow : art.boulder)[v], tx, ty, 0.2 + h2 * 0.6, 0.5 + h3 * 0.4);
        else if (k !== T.MOUNT && h1 < 0.11) put(tmp < 0.26 ? art.pineSnow[v] : art.pine[v], tx, ty, 0.5, 0.9);
      } else if (k === T.SWAMP && !snowy) { if (h1 < 0.22) put(art.reeds, tx, ty, 0.2 + h2 * 0.6, 0.5 + h3 * 0.4); }
      else if (k === T.DESERT) { if (h1 < 0.035) put(art.cactus, tx, ty, 0.5, 0.9); else if (h1 < 0.05) put(art.boulder[v], tx, ty, 0.5, 0.8); }
      const dc = decorOf[i];
      if (dc >= 0 && k !== T.FOREST) stamps.push([decorSheet, (tx - cx * CH) * PPT, (ty - cy * CH) * PPT, ty + 0.99, dc]);
    }
    stamps.sort((a, b) => a[3] - b[3]);
    for (const s of stamps) {
      if (s[4] !== undefined) g.drawImage(s[0], s[4] * 16, 0, 16, 16, s[1], s[2], 16, 16);
      else g.drawImage(s[0], s[1], s[2]);
    }
    return canvas;
  }

  const key = (cx, cy) => cy * NCH + cx;
  return {
    // คืนแคนวาสของก้อน หรือ null ถ้ายังไม่ได้วาด (แล้วเข้าคิวไว้)
    get(cx, cy, season, frameNo) {
      const k = key(cx, cy), e = cache.get(k);
      if (e) { e.used = frameNo; if (e.season !== season || e.stale) { if (!e.queued) { e.queued = true; queue.push([cx, cy]); } } return e.canvas; }
      cache.set(k, { canvas: null, season: -1, stale: true, queued: true, used: frameNo });
      queue.push([cx, cy]);
      return null;
    },
    // วาดก้อนที่ค้างคิว ก้อนใกล้กลางจอก่อน ภายในงบเวลาต่อเฟรม
    work(season, centerCx, centerCy, budgetMs, frameNo) {
      if (!queue.length) return;
      const t0 = performance.now();
      queue.sort((a, b) => Math.hypot(b[0] - centerCx, b[1] - centerCy) - Math.hypot(a[0] - centerCx, a[1] - centerCy));
      do {
        const [cx, cy] = queue.pop(), e = cache.get(key(cx, cy));
        if (!e) continue;
        e.queued = false;
        if (frameNo - e.used > 30) { if (!e.canvas) cache.delete(key(cx, cy)); continue; }     // เลื่อนผ่านไปแล้ว ไม่ต้องวาด
        e.canvas = bake(cx, cy, season); e.season = season; e.stale = false;
      } while (queue.length && performance.now() - t0 < budgetMs);
      if (cache.size > 150) for (const [k, e] of cache) if (frameNo - e.used > 600 && !e.queued) { cache.delete(k); if (cache.size <= 110) break; }
    },
    // ช่องเปลี่ยน (ป่าถูกตัดหรืองอกใหม่): ก้อนที่เกี่ยวข้องต้องวาดใหม่
    invalidate(i) {
      const tx = i % n, ty = (i / n) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const cx = Math.floor((tx + dx * 3) / CH), cy = Math.floor((ty + dy * 3) / CH), e = cache.get(key(cx, cy));
        if (e) e.stale = true;
      }
    },
    pending: () => queue.length,
  };
}
