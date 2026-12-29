// ===== F3 – Szólás, közmondás =====
// A hivatalos lapok szólás-feladatai: hiányzó szó pótlása, a szavak megadott listából (egy szót egyszer),
// jelentés párosítása. A „melyik mondat NEM írja le a jelentést” és a betűkevert szólás kimarad (lásd TIPUSOK.md).
// Szintek: 1 = 3 válaszlehetőség; 2 = 4 válaszlehetőség, szóbank; 3 = a szót be kell gépelni, hosszabb szóbank.
// A hibás válaszlehetőségek kézzel írtak (lexicon/szolasok.js), így nem lehet köztük másik valódi szólás.
import { GAPPED, MEANT } from "../lexicon/szolasok.js";
import { esc, list } from "../util.js";

const q = s => `<b>${esc(s)}</b>`;
const chips = words => `<div class="chips" style="gap:8px;margin:8px 0">${words.map(x => `<span class="chip" style="font-size:1.1em">${esc(x)}</span>`).join("")}</div>`;
const GENERIC = "Segít, ha többször, hangosan kimondod az egész szólást.";

// a jelentés-lehetőségek közül kimarad az azonos csoportú és az azonos szövegű
const otherMeanings = (e, n, rng) => rng.sample(MEANT.filter(o => o !== e && o.m !== e.m && !(e.g && o.g === e.g)), n);

const SUBS = [
  // 1) Egészítsd ki a szólást
  { id: "gap", name: "Egészítsd ki a szólást!", gen(rng, lvl) {
    const e = rng.pick(GAPPED), steps = [`A teljes szólás: ${q(e.full)}`];
    const help = ["Mondd ki hangosan az egész szólást vagy közmondást, és figyeld, melyik szó hiányzik.",
      e.m && !new RegExp(`(^|[^\\p{L}])${e.word}([^\\p{L}]|$)`, "iu").test(e.m) ? `Jelentése: <i>${esc(e.m)}</i>` : "Olyan szót keress, amely jelentésben is, nyelvtanilag is jól illik a helyére.", GENERIC];
    const hint = "Mondd ki az egész szólást! Melyik szó illik a helyére?";
    if (lvl >= 3) return { q: "Írd be a hiányzó szót a szólásba vagy közmondásba!", ans: { kind: "fields", labels: [e.blank], value: [e.word], extraKeys: true }, hint, help, steps };
    const options = rng.shuffle([e.word, ...rng.sample(e.x, lvl === 1 ? 2 : 3)]);
    return { q: `Egészítsd ki a szólást vagy közmondást!<br>${q(e.blank)}`, ans: { kind: "choice", options, value: options.indexOf(e.word) }, hint, help, steps };
  } },
  // 2) Mit jelent?
  { id: "meaning", name: "Mit jelent a szólás?", gen(rng, lvl) {
    const e = rng.pick(MEANT), options = rng.shuffle([e.m, ...otherMeanings(e, lvl === 1 ? 2 : 3, rng).map(o => o.m)]);
    return {
      q: `Mit jelent ez a szólás vagy közmondás?<br>${q(e.full)}`,
      ans: { kind: "choice", options, value: options.indexOf(e.m) },
      hint: "Ne a szavak szó szerinti értelmét keresd: a szólás képes értelemben mond valamit.",
      help: ["Mondd ki a szólást, és gondold végig, mikor szokták mondani.", "A szólás képes értelmű: nem azt jelenti, amit a szavak külön-külön.",
        "Húzd ki azokat a válaszokat, amelyek egészen más helyzetről szólnak.", GENERIC],
      steps: [`${q(e.full)} = ${esc(e.m)}`],
    };
  } },
  // 3) Melyik szólás jelentése …
  { id: "which", name: "Melyik szólás jelentése ez?", minLvl: 2, gen(rng, lvl) {
    const e = rng.pick(MEANT), options = rng.shuffle([e.full, ...otherMeanings(e, lvl === 2 ? 2 : 3, rng).map(o => o.full)]);
    return {
      q: `Melyik szólás vagy közmondás jelentése: <b>„${esc(e.m)}”</b>?`,
      ans: { kind: "choice", options, value: options.indexOf(e.full) },
      hint: "Olvasd el mindegyik szólást, és gondold végig, mit jelent.",
      help: ["Olvasd el mindegyik szólást, és gondold végig, mit jelent.", "Először húzd ki azokat, amelyekről biztosan tudod, hogy más a jelentésük.", GENERIC],
      steps: [`${q(e.full)} = ${esc(e.m)}`],
    };
  } },
  // 4) Szóbank: több szólás kiegészítése a megadott szavakkal
  { id: "bank", name: "Szólások a megadott szavakkal", minLvl: 2, gen(rng, lvl) {
    const n = lvl === 2 ? 3 : 4;
    let set;
    for (let t = 0; t < 100; t++) { set = rng.sample(GAPPED, n); if (new Set(set.map(e => e.word)).size === n) break; set = null; }
    if (!set) throw new Error("F3: nem sikerült különböző szavú szólásokat választani");
    return {
      q: `Egészítsd ki a szólásokat vagy közmondásokat a megadott szavakkal! Minden szót <b>csak egyszer</b> használj fel!${chips(rng.shuffle(set.map(e => e.word)))}`,
      ans: { kind: "fields", labels: set.map(e => e.blank), value: set.map(e => e.word), extraKeys: true },
      hint: "Kezd azzal, amelyik szólást biztosan tudod, és húzd ki a szót a listából.",
      help: ["Olvasd el mindegyik szólást, mielőtt választanál szót.", "Kezd azzal, amelyiket biztosan tudod, és húzd ki a szót a listából.",
        "A maradék szavaknál a jelentés és a nyelvtan segít: a szónak a toldalékkal is illenie kell.", "A kiválasztott szót mindig ugyanúgy írd le, ahogy a listán áll.", GENERIC],
      steps: [`A kiegészített szólások: ${list(set.map(e => q(e.full)))}`],
    };
  } },
];

export default { id: "F3", name: "Szólások, közmondások", island: { name: "Szólás-sziget", emoji: "💬", color: "#f59e0b" }, subs: SUBS };
