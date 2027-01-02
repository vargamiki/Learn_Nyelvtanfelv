// ===== Betűrács (F12): szavak elrejtése, kitöltés, keresés, megjelenítés (DOM nélkül, tesztelhető) =====
// Egy cella = egy írásjegy, a kétjegyű betű is két cella (mint a lapokon).
import { esc } from "./util.js";

// Irányok: [sor-, oszloplépés]
export const DIRS = { right: [0, 1], left: [0, -1], down: [1, 0], up: [-1, 0], upRight: [-1, 1], upLeft: [-1, -1], downRight: [1, 1], downLeft: [1, -1] };
// A kitöltő betűk: a gyakoribb többször szerepel
const FILL = [..."aaaeeeeáéiioóöőuúüűí" + "kkllttnnssrrmmzzggbbddvhjpfcy"];

// A szavak minden előfordulása mind a nyolc irányban: [{ word, dir, cells: [[sor, oszlop], …] }]
export function findAll(rows, words) {
  const byFirst = new Map(), out = [];
  for (const w of new Set(words)) { const cs = [...w]; if (!byFirst.has(cs[0])) byFirst.set(cs[0], []); byFirst.get(cs[0]).push({ word: w, cs }); }
  rows.forEach((row, r) => row.forEach((ch, c) => {
    for (const { word, cs } of byFirst.get(ch) || []) for (const [dir, [dr, dc]] of Object.entries(DIRS)) {
      if (cs.every((x, i) => rows[r + i * dr]?.[c + i * dc] === x)) out.push({ word, dir, cells: cs.map((_, i) => [r + i * dr, c + i * dc]) });
    }
  }));
  return out;
}

const key = ([r, c]) => `${r},${c}`;
const inside = (cells, placed) => { const s = new Set(placed.cells.map(key)); return cells.every(x => s.has(key(x))); };

// Egy szó helye a megadott irányban, véletlenszerűen; a már lerakott szót csak azonos betűn keresztezheti
function place(rng, rows, word, dir) {
  const n = rows.length, cs = [...word], [dr, dc] = DIRS[dir], spots = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const cells = cs.map((_, i) => [r + i * dr, c + i * dc]);
    if (cells.every(([y, x], i) => y >= 0 && y < n && x >= 0 && x < n && (rows[y][x] === null || rows[y][x] === cs[i]))) spots.push(cells);
  }
  if (!spots.length) return null;
  const cells = rng.pick(spots);
  cells.forEach(([y, x], i) => { rows[y][x] = cs[i]; });
  return { word, dir, cells };
}

// Rács: words[i] a dirs[i] irányban. avoid: szavak, amelyek nem jöhetnek ki véletlenül sehol
// (egy elrejtett szó belsejében állhatnak). Az elrejtett szavak pontosan egyszer szerepelnek.
export function makeGrid(rng, { size, words, dirs, avoid = [] }) {
  const watch = [...words, ...avoid];
  for (let attempt = 0; attempt < 200; attempt++) {
    const rows = Array.from({ length: size }, () => Array(size).fill(null));
    const placed = words.map((w, i) => place(rng, rows, w, dirs[i]));
    if (placed.includes(null)) continue;
    const free = new Set();
    rows.forEach((row, r) => row.forEach((ch, c) => { if (ch === null) { free.add(key([r, c])); row[c] = rng.pick(FILL); } }));
    // a véletlenül kijött szavakban a kitöltő betűket cseréljük, amíg van ilyen
    for (let k = 0; k < 200; k++) {
      const bad = findAll(rows, watch).filter(f => !placed.some(p => inside(f.cells, p)));
      if (!bad.length) return { rows, placed };
      const swaps = bad.map(f => f.cells.filter(x => free.has(key(x))));
      if (swaps.some(s => !s.length)) break; // csak elrejtett szavak betűiből áll: új elrendezés kell
      swaps.forEach(s => { const [r, c] = rng.pick(s); rows[r][c] = rng.pick(FILL); });
    }
  }
  throw new Error(`letter-grid: nem fér el: ${words.join(", ")}`);
}

// A szó helye szövegesen
export function whereText({ dir, cells: [[r, c]] }) {
  const row = `${r + 1}. sor`, col = `${c + 1}. oszlop`;
  return { right: `${row}, balról jobbra`, left: `${row}, jobbról balra`, down: `${col}, fentről lefelé`, up: `${col}, lentről felfelé`, upRight: `a ${row} ${c + 1}. betűjétől átlósan, jobbra felfelé` }[dir];
}

// A megtalált szavak zöld háttere (a --okbg halványabb, a fehér cellák között alig látszana)
export const FOUND_BG = "#86efac";
// A rács táblázatként (a felolvasó a táblázatot kihagyja); marks: a kiemelendő szavak helyei
export function gridHtml(rows, marks = []) {
  const on = new Set(marks.flatMap(m => m.cells.map(key)));
  const td = (ch, r, c) => `<td style="border:1px solid #cbd5e1;padding:0;height:1.8em;text-align:center;font-weight:${on.has(key([r, c])) ? `900;background:${FOUND_BG}` : "700;background:#fff"}">${esc(ch.toUpperCase())}</td>`;
  return `<table style="border-collapse:collapse;table-layout:fixed;width:100%;max-width:${rows.length * 2}em;margin:8px 0;line-height:1">${rows.map((row, r) => `<tr>${row.map((ch, c) => td(ch, r, c)).join("")}</tr>`).join("")}</table>`;
}
