// ===== F6 – Hiányzó betű =====
// A hivatalos lapok betűpótló feladatai: j vagy ly, rövid vagy hosszú betű, és a szópár hiányzó mássalhangzói.
// A szavak a lapokról valók (lexicon/hianyzo-betu.js); mindegyik mellett ott a jelentés, mert pl. a „me___” lehetne „megy” is.
// Szintek: 1 = két betű közül választ; 2 = három szó, mezőnként a hiányzó betű; 3 = a teljes szót írja be.
// A szópárnál: 1 = három szó közül választ; 2 = beírja, az első mássalhangzó is látszik; 3 = beírja, csak a magánhangzók látszanak.
import { JLY, VOWEL, CONSONANT, PAIRS } from "../lexicon/hianyzo-betu.js";
import { esc } from "../util.js";

const q = s => `<b>${esc(s)}</b>`;
const holey = r => `${esc(r.pre)}___${esc(r.post)}`;
const line = r => `<b>${holey(r)}</b> – ${esc(r.def)}`;
const GENERIC = "A jelentés megmondja, melyik szóról van szó.";
const LAST = "Ha beírtad, olvasd el az egész szót még egyszer.";

// Egy betűpótló altípus: words = a szavak, isA = a két betűfajta közül az első (hogy mindkettő egyformán gyakori legyen)
const gapSub = ({ id, name, words, isA, ask, options, tips }) => {
  const groups = [words.filter(isA), words.filter(r => !isA(r))];
  return { id, name, gen(rng, lvl) {
    const hint = tips[0], help = [...tips, GENERIC, LAST];
    if (lvl === 2) {
      const two = groups.map(g => rng.pick(g));
      const rows = rng.shuffle([...two, rng.pick(words.filter(r => !two.some(x => x.word === r.word)))]);
      return {
        q: `Írd be mindegyik szóba a hiányzó betűt: ${ask}!<br>${rows.map(line).join("<br>")}`,
        // a teljes szó beírása is jó válasz
        ans: { kind: "fields", labels: rows.map(holey), value: rows.map(r => r.gap), alts: rows.map(r => [r.word]), extraKeys: true },
        hint, help, steps: [`${rows.map(r => q(r.word)).join(", ")}.`],
      };
    }
    const r = rng.pick(rng.pick(groups)), steps = [`A szó helyesen: ${q(r.word)} – ${esc(r.def)}.`];
    if (lvl >= 3) return { q: `Írd le az egész szót! A hiányzó betű: ${ask}.<br>${line(r)}`, ans: { kind: "fields", labels: ["a teljes szó"], value: [r.word], extraKeys: true }, hint, help, steps };
    const opts = options(r);
    return { q: `Melyik betű hiányzik a szóból?<br>${line(r)}`, ans: { kind: "choice", options: opts, value: opts.indexOf(r.gap) }, hint, help, steps };
  } };
};
// A rövid betű áll elöl
const shortFirst = r => [r.gap, r.bad].sort((a, b) => a.length - b.length || (/[íóőúű]/.test(a) ? 1 : -1));
const isLong = r => shortFirst(r)[1] === r.gap;

const jlySub = gapSub({
  id: "jly", name: "j vagy ly?", words: JLY, isA: r => r.gap === "j", ask: "j vagy ly", options: () => ["j", "ly"],
  tips: ["A j és az ly ugyanúgy hangzik, ezért emlékezz vissza, hogyan láttad leírva a szót.", "Keress rokon szót vagy toldalékos alakot, amelyiknek biztosan tudod az írásmódját."],
});
const vowelSub = gapSub({
  id: "maganhangzo", name: "Rövid vagy hosszú magánhangzó?", words: VOWEL, isA: isLong, ask: "rövid vagy hosszú magánhangzó", options: shortFirst,
  tips: ["Mondd ki lassan a szót, és figyeld meg, rövid vagy hosszú a hiányzó hang.", "A szó végén csak hosszú ó és ő állhat, az u és az ú közül viszont bármelyik."],
});
const consonantSub = gapSub({
  id: "massalhangzo", name: "Rövid vagy hosszú mássalhangzó?", words: CONSONANT, isA: isLong, ask: "rövid vagy hosszú mássalhangzó", options: shortFirst,
  tips: ["Szótagold a szót: ha a hang a szótag végén és a következő elején is hallatszik, akkor hosszú.", "A kétjegyű betű hosszú alakjában csak az első jelet kettőzzük meg, például: sz, hosszan ssz.", "Másik mássalhangzó mellett nehéz hallani a hosszúságot, ott a leírt szóra kell emlékezni."],
});

// Szópár: a magánhangzók látszanak, minden hiányzó jel külön vonal (a kétjegyű betű két vonal, mint a lapokon)
const isVowel = c => /[aáeéiíoóöőuúüű]/.test(c);
export const pattern = (word, shown = 0) => [...word].map(c => isVowel(c) || shown-- > 0 ? c : "_").join(" ");
const REL = { syn: "rokon értelmű", ant: "ellentétes jelentésű" };
const pairSub = { id: "szopar", name: "Rokon vagy ellentétes szó hiányzó betűi", gen(rng, lvl) {
  const r = rng.pick(PAIRS), rel = REL[r.rel], first = [...r.word].find(c => !isVowel(c));
  const shape = pattern(r.word, lvl === 2 ? 1 : 0);
  const body = `${q(r.cue)} – <b style="white-space:nowrap">${shape}</b>`;
  const hint = `Olyan szót keress, amelyik ${rel} ezzel: ${esc(r.cue)}.`;
  const base = [hint, r.rel === "ant" ? "Az ellentétes szó pontosan az ellenkezőjét jelenti." : "A rokon értelmű szó majdnem ugyanazt jelenti.", "Minden vonal helyére egy jel kerül, a kétjegyű betű két vonalat kap."];
  const steps = [`${q(r.cue)} – ${q(r.word)} (${rel}).${lvl >= 3 && r.alt.length ? ` Ez is jó: ${r.alt.map(q).join(", ")}.` : ""}`];
  if (lvl === 1) {
    const options = rng.shuffle([r.word, ...rng.sample(PAIRS.map(x => x.word).filter(w => w !== r.word && !r.not.includes(w)), 2)]);
    return { q: `Melyik ${rel} szóból hiányoznak a mássalhangzók?<br>${body}`, ans: { kind: "choice", options, value: options.indexOf(r.word) }, hint, help: [...base, LAST], steps };
  }
  const known = lvl === 2 ? 1 : 0, alts = r.alt.filter(w => pattern(w, known) === shape);
  const more = lvl >= 3 ? [`Az első hiányzó betűjel: <b>${esc(first)}</b>.`] : [];
  return { q: `Pótold a hiányzó mássalhangzókat, hogy ${rel} szót kapj! Írd be az egész szót!<br>${body}`, ans: { kind: "fields", labels: ["a teljes szó"], value: [r.word], ...(alts.length ? { alts: [alts] } : {}), extraKeys: true }, hint, help: [...base, ...more, "Mondd ki sorban a látható betűket.", LAST], steps };
} };

export default { id: "F6", name: "Hiányzó betű", island: { name: "Betűfoltozó-sziget", emoji: "🪡", color: "#6366f1" }, subs: [jlySub, vowelSub, consonantSub, pairSub] };
