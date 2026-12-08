// รวมหน้าเกมทั้งหมด (index.html + โค้ดทุกไฟล์) เป็นหน้าเดียวให้ Worker เสิร์ฟ รันอัตโนมัติก่อน wrangler dev / deploy
// หน้าเดียวจบ = ตอนอัปเดตเซิร์ฟเวอร์ ไม่มีช่วงที่เบราว์เซอร์ได้ไฟล์เก่าปนไฟล์ใหม่
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), out = {};
const r = await build({ entryPoints: [join(root, "src/main.js")], bundle: true, format: "esm", minify: true, write: false, target: "es2020", legalComments: "none" });
const js = r.outputFiles[0].text.replace(/<\/script/g, "<\\/script");
const html = readFileSync(join(root, "index.html"), "utf8");
const tag = '<script type="module" src="src/main.js"></script>';
if (!html.includes(tag)) throw new Error("ไม่พบแท็กสคริปต์หลักใน index.html");
out["/index.html"] = html.replace(tag, () => `<script type="module">${js}</script>`);
for (const f of ["manifest.json", "icon.svg"]) out["/" + f] = readFileSync(join(root, f), "utf8");
writeFileSync(join(root, "server/static.gen.js"), "export default " + JSON.stringify(out) + ";\n");
console.log("static: หน้าเดียว", Math.round(out["/index.html"].length / 1024), "KB");
