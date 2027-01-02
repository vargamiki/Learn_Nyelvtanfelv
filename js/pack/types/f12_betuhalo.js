// ===== F12 – Betűháló =====
// A hivatalos lapok betűrácsai: egy csoport elrejtett szavai (2023/1), illetve egy szó rokon vagy ellentétes párja a rácsban (2026/1).
// A rács generált (letter-grid.js); minden keresett szó pontosan egyszer szerepel benne, más odaillő szó nem jön ki véletlenül.
// Szintek: a szókeresésnél 1 = 6×6, két szó; 2 = 8×8, három szó (jobbra és le); 3 = 10×10, négy szó (jobbra, balra, le, átlósan felfelé);
// a párkeresésnél 1 = 7×7, rokon értelmű szó (jobbra vagy le); 2 = 8×8, rokon vagy ellentétes, négy irányban; 3 = 10×10, mindkettő egyszerre.
import { HUNT, BANNED } from "../lexicon/betuhalo.js";
import { WORDS, relOf, relatedTo } from "../lexicon/rokon.js";
import { makeGrid, gridHtml, whereText } from "../letter-grid.js";
import { esc } from "../util.js";

const q = s => `<b>${esc(s)}</b>`;
const len = w => [...w].length;
const LAST = "Ha kész vagy, ellenőrizd betűről betűre, hogy jól másoltad-e le a szavakat.";
const COUNT = { 2: "két", 3: "három", 4: "négy" };
const solution = g => [...g.placed.map(p => `${q(p.word)}: ${whereText(p)}.`), `Itt vannak a rácsban:${gridHtml(g.rows, g.placed)}`];

// 1) Egy csoport elrejtett szavai
const HUNT_LEVELS = {
  1: { size: 6, dirs: ["right", "down"], how: "balról jobbra vagy fentről lefelé" },
  2: { size: 8, dirs: ["right", "down"], how: "balról jobbra vagy fentről lefelé" },
  3: { size: 10, dirs: ["right", "left", "down", "upRight"], how: "balról jobbra, jobbról balra, fentről lefelé vagy átlósan, jobbra felfelé" },
};
const huntSub = { id: "elrejtett", name: "Keresd meg az elrejtett szavakat!", gen(rng, lvl) {
  const L = HUNT_LEVELS[lvl], n = lvl + 1, r = rng.pick(HUNT);
  const words = rng.sample(r.w.filter(w => len(w) <= L.size), n);
  const dirs = rng.shuffle(Array.from({ length: n }, (_, i) => L.dirs[i] ?? rng.pick(L.dirs)));
  // a rács teljes szélességét kitöltő szavak egy irányba kerülnek: keresztben csak közös betűvel férnének el (hagyma – zeller)
  const full = words.map((w, i) => i).filter(i => len(words[i]) === L.size);
  full.forEach(i => { dirs[i] = dirs[full[0]]; });
  const g = makeGrid(rng, { size: L.size, words, dirs, avoid: [...r.w, ...r.more, ...BANNED] });
  const hint = "Haladj sorban, soronként és oszloponként, és figyeld, hol kezdődik ismerős szó.";
  return {
    q: `Keress a rácsban ${COUNT[n]} ${r.acc}! A szavakat ${L.how} olvashatod. A sorrend mindegy.`, viz: gridHtml(g.rows),
    ans: { kind: "fields", labels: words.map((_, i) => `${i + 1}. ${r.name}`), value: words, anyOrder: true, extraKeys: true }, hint,
    help: [hint, `Gondolj a csoportba illő szavakra (${r.name}), és keresd meg a rácsban a kezdőbetűjüket.`,
      `A keresett szavak kezdőbetűi: ${words.map(w => q([...w][0].toUpperCase())).join(", ")}.`, "A kétjegyű betű két négyzetet foglal el.", LAST],
    steps: solution(g), vizDone: gridHtml(g.rows, g.placed),
  };
} };

// 2) Rokon vagy ellentétes pár a rácsban
const REL = { syn: "rokon értelmű", ant: "ellentétes jelentésű" };
const PAIR_LEVELS = {
  1: { size: 7, rels: ["syn"], dirs: ["right", "down"], how: "balról jobbra vagy fentről lefelé" },
  2: { size: 8, rels: null, dirs: ["right", "left", "down", "up"], how: "balról jobbra, jobbról balra, fentről lefelé vagy lentről felfelé" },
  3: { size: 10, rels: ["syn", "ant"], dirs: ["right", "left", "down", "up"], how: "balról jobbra, jobbról balra, fentről lefelé vagy lentről felfelé" },
};
// Egy feladat-szó és a rácsba kerülő párja
function pickPair(rng, rel, size) {
  const fits = w => relOf(rel, w).filter(x => len(x) <= size), w = rng.pick(WORDS.filter(x => fits(x).length));
  return { rel, w, mate: rng.pick(fits(w)) };
}
const pairSub = { id: "par", name: "Rokon vagy ellentétes szó a rácsban", gen(rng, lvl) {
  const L = PAIR_LEVELS[lvl], rels = L.rels || [rng.pick(["syn", "ant"])];
  let ps;
  do ps = rels.map(rel => pickPair(rng, rel, L.size)); while (ps.length > 1 && [...relatedTo(ps[0].w)].some(x => relatedTo(ps[1].w).has(x)));
  const words = ps.map(p => p.mate);
  const g = makeGrid(rng, { size: L.size, words, dirs: rng.sample(L.dirs, words.length), avoid: [...ps.flatMap(p => [...relatedTo(p.w)]), ...BANNED] });
  const hint = "Először gondold végig, mit jelent a megadott szó, és mondj rá hasonló vagy ellentétes szavakat.";
  const ask = ps.length === 1 ? `Keresd meg a rácsban ennek a szónak az egyik ${REL[ps[0].rel]} párját: ${q(ps[0].w)}!`
    : `Keresd meg a rácsban a szavak párját!<br>${ps.map(p => `${q(p.w)} – ${REL[p.rel]} szó`).join("<br>")}`;
  return {
    q: `${ask}<br>A szavakat ${L.how} olvashatod.`, viz: gridHtml(g.rows),
    ans: { kind: "fields", labels: ps.map(p => `${p.w} – ${p.rel === "syn" ? "rokon" : "ellentét"}`), value: words, extraKeys: true }, hint,
    help: [hint, "Olvasd végig a sorokat és az oszlopokat minden megengedett irányban.",
      ...ps.map(p => `${q(p.w)} párja ${len(p.mate)} négyzetet foglal el, és így kezdődik: ${q([...p.mate][0].toUpperCase())}.`), "A kétjegyű betű két négyzetet foglal el.", LAST],
    steps: [ps.map(p => `${q(p.w)} – ${q(p.mate)} (${REL[p.rel]}).`).join("<br>"), ...solution(g)], vizDone: gridHtml(g.rows, g.placed),
  };
} };

export default { id: "F12", name: "Betűháló", island: { name: "Betűhalász-sziget", emoji: "🎣", color: "#06b6d4" }, subs: [huntSub, pairSub] };
