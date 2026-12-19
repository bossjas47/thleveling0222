// รวมหน้าเกมทั้งหมด (index.html + โค้ดทุกไฟล์) เป็นหน้าเดียวให้ Worker เสิร์ฟ รันอัตโนมัติก่อน wrangler dev / deploy
// หน้าเดียวจบ = ตอนอัปเดตเซิร์ฟเวอร์ ไม่มีช่วงที่เบราว์เซอร์ได้ไฟล์เก่าปนไฟล์ใหม่
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { createHash } from "node:crypto";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), out = {};
const r = await build({ entryPoints: [join(root, "src/main.js")], bundle: true, format: "esm", minify: !process.env.NOMIN, write: false, target: "es2020", legalComments: "none" });
const js = r.outputFiles[0].text.replace(/<\/script/g, "<\\/script");
const html = readFileSync(join(root, "index.html"), "utf8");
const tag = '<script type="module" src="src/main.js"></script>';
if (!html.includes(tag)) throw new Error("ไม่พบแท็กสคริปต์หลักใน index.html");
// ฟอนต์ Chakra Petch และ Sarabun: ฝังเป็น base64 ในหน้าเดียว (เซิร์ฟเวอร์ไม่เสิร์ฟไฟล์แยก)
const fdir = join(root, "vendor/fonts"), fontTags = ["chakra-petch", "sarabun"].map(f => [`<link rel="stylesheet" href="vendor/fonts/${f}.css">`, readFileSync(join(fdir, f + ".css"), "utf8").replace(/url\(([^)]+\.woff2)\)/g, (m, w) => `url(data:font/woff2;base64,${readFileSync(join(fdir, w)).toString("base64")})`)]);
const bv = createHash("sha1").update(js).digest("hex").slice(0, 12); out["/ver"] = bv;   // รหัสรุ่นของโค้ด: หน้าเกมที่เปิดค้างไว้เทียบกับเซิร์ฟเวอร์ ถ้าเก่าให้โหลดใหม่
out["/index.html"] = html.replace(tag, () => `<script>window.__BV="${bv}"</script><script type="module">${js}</script>`); for (const [t, css] of fontTags) out["/index.html"] = out["/index.html"].replace(t, () => `<style>${css}</style>`);
for (const f of ["manifest.json", "icon.svg"]) out["/" + f] = readFileSync(join(root, f), "utf8");
out["/webgpu.html"] = readFileSync(join(root, "demo/dragon-webgpu.html"), "utf8");
{ // หน้าตัวอย่างมังกร 3D (โมเดลจาก Blender + three.js) รวมเป็นหน้าเดียวเหมือนตัวเกม
  const d = await build({ entryPoints: [join(root, "demo/dragon3d.js")], bundle: true, format: "esm", minify: true, write: false, target: "es2020", legalComments: "none", loader: { ".glb": "base64" } });
  const tag3 = '<script type="module" src="dragon3d.js"></script>', h3 = readFileSync(join(root, "demo/dragon3d.html"), "utf8");
  if (!h3.includes(tag3)) throw new Error("ไม่พบแท็กสคริปต์ใน demo/dragon3d.html");
  out["/dragon3d.html"] = h3.replace(tag3, () => `<script type="module">${d.outputFiles[0].text.replace(/<\/script/g, "<\\/script")}</script>`);
}   // หน้าตัวอย่างเอฟเฟกต์มังกรแบบ WebGPU (แยกจากตัวเกม)
writeFileSync(join(root, "server/static.gen.js"), "export default " + JSON.stringify(out) + ";\n");
console.log("static: หน้าเดียว", Math.round(out["/index.html"].length / 1024), "KB");
