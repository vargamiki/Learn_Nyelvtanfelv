// ===== F13 – Kakukktojás =====
// A hivatalos lapok kakukktojás-feladatai: négy szó közül az, amelyik nem illik a többi közé (bútor, madár, gyümölcs,
// női–férfi név …), és a rokon értelmű sorok kakukktojása. A szavak kategóriái a lexicon/kategoriak.js-ben vannak,
// egy szó csak egy kategóriába tartozik, így a kakukktojás egyértelmű.
// A lapokon szereplő sorok szó szerint a jóváhagyott szólistából jönnek; a kategóriák a lapok szavaiból épülnek, kevés kiegészítéssel.
// Szintek: 1 = négy szó, a kakukktojás egészen más csoportból való (állat – tárgy); 2 = négy szó, a kakukktojás
// rokon csoportból való (madár – emlős, gyümölcs – zöldség); 3 = öt szó, rokon csoportból, és a kakukktojást be kell gépelni.
import { CATEGORIES, CAT_ROWS, SYN_ROWS } from "../lexicon/kategoriak.js";
import { esc } from "../util.js";

const q = s => `<b>${esc(s)}</b>`;
const chips = words => `<div class="chips" style="gap:8px;margin:8px 0">${words.map(x => `<span class="chip" style="font-size:1.1em">${esc(x)}</span>`).join("")}</div>`;
const GENERIC = "Segít, ha a szavakat egyenként mondod ki, és közben a csoportra gondolsz.";
const art = w => /^[aáeéiíoóöőuúüű]/i.test(w) ? "Az" : "A";
const count = lvl => lvl === 3 ? 5 : 4;

// A kész feladat: a szavak (sorrendben), a kakukktojás, a magyarázat; L3-on beírandó, egyébként választós
function finish(rng, lvl, words, odd, steps, help, hint) {
  const set = rng.shuffle([...words, odd]);
  const intro = `Melyik szó nem illik a többi közé?`;
  if (lvl >= 3) return { q: `Írd le azt a szót, amelyik nem illik a többi közé!${chips(set)}`, ans: { kind: "fields", labels: ["kakukktojás"], value: [odd], extraKeys: true }, hint, help: [...help, `A szó <b>${esc(odd[0])}</b> betűvel kezdődik.`, GENERIC], steps };
  return { q: intro, ans: { kind: "choice", options: set, value: set.indexOf(odd) }, hint, help: [...help, GENERIC], steps };
}

const CAT_HINT = "Keresd meg, mi a közös a legtöbb szóban!";
const CAT_HELP = ["Olvasd el mindegyik szót, és gondold végig, mi tartozik össze.", "Három (vagy négy) szónak van közös csoportja. Melyik az, amelyik nem tartozik közéjük?",
  "Próbálj meg nevet adni annak a csoportnak, amelybe a legtöbb szó tartozik."];

const SUBS = [
  // 1) Kategória-kakukktojás (a 2026/1-es lap három sora szó szerint is előkerül)
  { id: "cat", name: "Melyik szó nem illik a többi közé?", gen(rng, lvl) {
    const n = count(lvl) - 1;
    if (rng.chance(0.3)) {
      const r = rng.pick(CAT_ROWS), X = CATEGORIES.find(c => c.n === r.n);
      const words = lvl >= 3 ? [...r.w, rng.pick(X.w.filter(w => !r.w.includes(w)))] : r.w;
      return finish(rng, lvl, words, r.odd, [`A többi szó mind <i>${esc(X.n)}</i>: ${words.map(q).join(", ")}. ${art(r.odd)} ${q(r.odd)} nem az.`], CAT_HELP, CAT_HINT);
    }
    for (let t = 0; t < 200; t++) {
      const X = rng.pick(CATEGORIES), Y = rng.pick(CATEGORIES.filter(c => c !== X && (lvl === 1 ? c.g !== X.g : c.g === X.g)));
      if (!Y) continue;
      const words = rng.sample(X.w, n), odd = rng.pick(Y.w);
      return finish(rng, lvl, words, odd, [`A többi szó mind <i>${esc(X.n)}</i>: ${words.map(q).join(", ")}. ${art(odd)} ${q(odd)} viszont <i>${esc(Y.n)}</i>.`], CAT_HELP, CAT_HINT);
    }
    throw new Error("F13/cat: nem sikerült feladatot készíteni");
  } },
  // 2) Rokon értelmű sor kakukktojása (a lapok sorai, a kulcs szerint)
  { id: "syn", name: "Melyik szó nem rokon értelmű a többivel?", gen(rng, lvl) {
    const n = count(lvl) - 1, row = rng.pick(SYN_ROWS.filter(r => r.w.length >= n)), words = rng.sample(row.w, n);
    return finish(rng, lvl, words, row.odd,
      [`A többi szó rokon értelmű: ${words.map(q).join(", ")}. ${art(row.odd)} ${q(row.odd)} más jelentésű.`],
      ["Olvasd el a szavakat, és gondold végig a jelentésüket.", "Három (vagy négy) szó majdnem ugyanazt jelenti. Melyik jelent mást?",
        "Ha egy mondatban a szót ki tudod cserélni egy másikra, a kettő rokon értelmű."],
      "Melyik szó jelent mást, mint a többi?");
  } },
];

export default { id: "F13", name: "Kakukktojás", island: { name: "Kakukktojás-sziget", emoji: "🥚", color: "#a855f7" }, subs: SUBS };
