// รวมไฟล์หน้าเกม (index.html, src, vendor) เข้าเป็นโมดูลเดียวให้ Worker เสิร์ฟเอง รันอัตโนมัติก่อน wrangler dev / deploy
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), ".."), out = {};
const walk = d => { for (const f of readdirSync(join(root, d))) { const p = d + "/" + f; if (statSync(join(root, p)).isDirectory()) walk(p); else if (/\.(js|html|css|json)$/.test(f)) out["/" + p] = readFileSync(join(root, p), "utf8"); } };
walk("src"); walk("vendor");
for (const f of ["index.html", "manifest.json", "icon.svg"]) out["/" + f] = readFileSync(join(root, f), "utf8");
writeFileSync(join(root, "server/static.gen.js"), "export default " + JSON.stringify(out) + ";\n");
console.log("static:", Object.keys(out).length, "files");
