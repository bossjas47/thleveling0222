// กำแพงเมืองแบบต่อกันเป็นแนว (โทนหินของ gonna5 มองเฉียงจากด้านหน้า)
// แต่ละช่องดูเพื่อนบ้านสี่ทิศ (mask: 1 เหนือ 2 ตะวันออก 4 ใต้ 8 ตะวันตก) แล้ววาดแนวกำแพงยื่นไปหาเพื่อนบ้าน
// มุมและทางแยกเป็นป้อมสูงกว่า ประตูเมืองเป็นซุ้มไม้มีธงสีประเทศ · ภาพกว้าง 16 สูง 16+TOP ฐานภาพ = ขอบล่างของช่อง
const TOP = 14;                                    // พื้นที่เหนือช่องสำหรับความสูงกำแพงและป้อม
const H = 8, HT = 13, HG = 12;                     // สูงกำแพง ป้อมมุม ซุ้มประตู (พิกเซลภาพ)
const A = 4, B = 12;                               // ความหนากำแพง: แถบกลางช่องจาก A ถึง B
const P = {
  out: "#141114", mortar: "#1f1b1a", face0: "#2f2926", face1: "#3b3430", face2: "#48403a",
  top0: "#3e3732", top1: "#554b43", top2: "#62574d", tj: "#433b35", shade: "#26211f", moss: "#33402a",
  wood0: "#24180e", wood1: "#3a2716", wood2: "#4e3620", iron: "#1a1a1e",
};
const cache = new Map();
const hash = (x, y, s) => { let h = Math.imul(x * 73856093 ^ y * 19349663 ^ s * 83492791, 2654435761) >>> 0; return (h >>> 8) / 16777216; };

/** ภาพช่องกำแพง: mask เพื่อนบ้าน gate = ประตู color = สีประเทศ (ธง) */
export function wallArt(mask, gate, color, seed = 0) {
  const key = `${mask}:${gate ? 1 : 0}:${color}:${seed & 3}`;
  let cv = cache.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas"); cv.width = 16; cv.height = 16 + TOP;
  const g = cv.getContext("2d");
  const px = (x, y, c) => { g.fillStyle = c; g.fillRect(x, y + TOP, 1, 1); };
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y + TOP, w, h); };
  const N = mask & 1, E = mask & 2, S = mask & 4, Wd = mask & 8;
  const straight = (N && S && !E && !Wd) || (E && Wd && !N && !S);
  const tower = !gate && !straight && (mask !== 0) && ((N || S) && (E || Wd) || [1, 2, 4, 8].includes(mask));
  // footprint ของแนวกำแพงในพิกัดช่อง (0..16) เป็นสี่เหลี่ยมหลายก้อน
  const arms = [[A, A, B, B]];
  if (N) arms.push([A, 0, B, A]); if (S) arms.push([A, B, B, 16]); if (Wd) arms.push([0, A, A, B]); if (E) arms.push([B, A, 16, B]);
  if (!mask) arms[0] = [A - 1, A - 1, B + 1, B + 1];
  const face = (x0, x1, y1, h) => {                         // ผนังด้านหน้า (ใต้) สูง h: ก้อนหินเรียงสลับ ล่างชื้นเข้มมีตะไคร่
    for (let x = x0; x < x1; x++) for (let z = 0; z < h; z++) {
      const yy = y1 - 1 - z, row = Math.floor(z / 3), joint = z % 3 === 2 || (x + (row % 2 ? 2 : 0)) % 4 === 0;
      let c = joint ? P.mortar : hash(x, row, seed) < 0.3 ? P.face0 : hash(x + 9, row, seed) < 0.5 ? P.face1 : P.face2;
      if (!joint && z < 2) c = hash(x, z, seed + 3) < 0.35 ? P.moss : P.face0;
      px(x, yy, c);
    }
  };
  const top = (x0, y0, x1, y1, h, eN, eW, eE) => {           // สันบนเลื่อนขึ้นตามความสูง ขอบที่ไม่ต่อกับใครสีเข้มกว่า
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const edge = (eW && x === x0) || (eE && x === x1 - 1) || (eN && y === y0), joint = (x + (Math.floor(y / 3) % 2) * 2) % 4 === 0 || y % 3 === 0;
      const c = edge ? P.top0 : joint ? P.tj : hash(x, y, seed + 7) < 0.25 ? P.top2 : P.top1;
      px(x, y - h, c);
    }
  };
  const block = (x0, y0, x1, y1, h) => { face(x0, x1, y1, h); top(x0, y0, x1, y1, h, true, true, true); };
  // แขนกำแพง: ผนังหน้าทั้งหมดก่อน แล้วค่อยสันบน (แขนเหนืออยู่หลังแกนกลาง ไม่มีผนังหน้า · แขนใต้ที่ต่อลงไปไม่มีผนังหน้า)
  const [c0] = arms;
  if (!S) face(c0[0], c0[2], c0[3], H);
  if (Wd) face(0, A, B, H);
  if (E) face(B, 16, B, H);
  top(c0[0], c0[1], c0[2], c0[3], H, !N, !Wd, !E);
  if (N) top(A, 0, B, A, H, false, true, true);
  if (S) top(A, B, B, 16, H, false, true, true);
  if (Wd) top(0, A, A, B, H, true, false, false);
  if (E) top(B, A, 16, B, H, true, false, false);
  // ใบเสมาตามขอบนอกของสันบน (ด้านหน้าและด้านข้างของแนวตั้ง)
  const merlon = (x, y, h) => { rect(x, y - h - 2, 2, 2, P.top2); px(x, y - h - 1, P.top1); px(x + 1, y - h - 2, P.top2); px(x + 1, y - h - 1, P.shade); };
  if (E || Wd) for (let x = (Wd ? 0 : A); x < (E ? 16 : B); x += 4) merlon(x, B - 1, H);
  if (N || S) for (let y = (N ? 1 : A + 1); y < (S ? 16 : B); y += 4) { merlon(A, y, H); merlon(B - 2, y, H); }
  if (tower) {                                             // ป้อมมุม: ใหญ่และสูงกว่า มีช่องยิงธนู
    block(A - 3, A - 3, B + 3, B + 3, HT);
    for (let x = A - 3; x < B + 3; x += 3) merlon(x, B + 2, HT);
    rect(7, B + 3 - 8, 2, 4, P.out); px(7, B + 3 - 8, P.shade);
  }
  if (gate) {                                              // ซุ้มประตู: ป้อมคร่อมทาง บานไม้ อกไก่เหล็ก ธงสีประเทศ
    const vert = (N || S) && !(E || Wd);
    block(A - 2, A - 1, B + 2, B + 1, HG);
    for (let x = A - 2; x < B + 2; x += 3) merlon(x, B, HG);
    const dx = 6, dw = 4, base = B + 1;
    rect(dx - 1, base - 8, dw + 2, 8, P.out);
    for (let y = base - 7; y < base; y++) for (let x = dx; x < dx + dw; x++) px(x, y, (x - dx) % 2 ? P.wood1 : P.wood2);
    rect(dx, base - 5, dw, 1, P.iron); rect(dx, base - 2, dw, 1, P.iron); px(dx, base - 8, P.out); px(dx + dw - 1, base - 8, P.out);
    if (vert) { rect(A - 1, base - HG - 1, B - A + 2, 1, P.wood0); }
    const fy = A - 1 - HG;                                 // เสาธงบนซุ้ม
    rect(8, fy - 6, 1, 6, P.wood0); rect(9, fy - 6, 4, 3, color); px(12, fy - 4, color); px(9, fy - 4, P.out);
  }
  // เส้นขอบมืดรอบภาพทั้งหมด ให้เข้ากับภาพอาคาร gonna5
  const img = g.getImageData(0, 0, cv.width, cv.height), d = img.data, Wp = cv.width, Hp = cv.height, out = new Uint8ClampedArray(d);
  for (let y = 0; y < Hp; y++) for (let x = 0; x < Wp; x++) {
    const i = (y * Wp + x) * 4; if (d[i + 3]) continue;
    const on = (xx, yy) => xx >= 0 && yy >= 0 && xx < Wp && yy < Hp && d[(yy * Wp + xx) * 4 + 3];
    if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) {
      // ไม่ตีเส้นตรงขอบภาพที่ต่อกับช่องข้าง ๆ (ให้แนวกำแพงต่อเนียน)
      if ((x === 0 && Wd) || (x === Wp - 1 && E)) continue;
      if (N && y === TOP - H - 1 && x >= A && x < B) continue;      // ไม่ตีเส้นขวางแนวกำแพงตั้งตรงรอยต่อช่อง
      out[i] = 20; out[i + 1] = 17; out[i + 2] = 20; out[i + 3] = 255;
    }
  }
  g.putImageData(new ImageData(out, Wp, Hp), 0, 0);
  cache.set(key, cv);
  return cv;
}
export const WALL_TOP = TOP;
