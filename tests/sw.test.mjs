// A service worker előtölti az app összes fájlját (különben offline hiányozna valami)
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const walk = d => readdirSync(join(root, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]);
const sw = readFileSync(join(root, "sw.js"), "utf8");
const listed = [...sw.slice(sw.indexOf("const SHELL"), sw.indexOf("];")).matchAll(/"([^"]+)"/g)].map(m => m[1]);

for (const f of walk("js")) assert.ok(listed.includes(f), `${f}: nincs a sw.js SHELL listájában`);
for (const f of listed) if (f !== "./") assert.ok(existsSync(join(root, f)), `${f}: a sw.js listáján van, de nincs ilyen fájl`);
for (const f of ["index.html", "css/style.css", "manifest.webmanifest", "icon.svg"]) assert.ok(listed.includes(f), `${f}: hiányzik a listáról`);
assert.ok(/const VERSION = "betusziget-v\d+"/.test(sw), "a VERSION formátuma: betusziget-vN");
console.log(`sw.test: ${listed.length} fájl rendben`);
