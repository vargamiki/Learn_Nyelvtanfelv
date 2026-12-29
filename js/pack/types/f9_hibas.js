// ===== F9 – Hibásan írt szó =====
// A hivatalos lapok helyesírási feladatai: „keresd meg a hibásan írt szót és írd le helyesen”, „melyik írásmód helyes”.
// A hibás alakok a lapokról valók (lexicon/helyesiras.js), a helyes alakot a kulcs adja.
// Szintek: 1 = három szó, a hibásat kell kiválasztani; 2 = négy szó; 3 = négy szó, a hibásat helyesen kell beírni.
// A „pick” altípusban a helyes írásmódot kell kiválasztani a lapon szereplő hibás változatok közül.
import { PAIRS, GOOD, VARIANTS } from "../lexicon/helyesiras.js";
import { esc } from "../util.js";

const q = s => `<b>${esc(s)}</b>`;
const chips = words => `<div class="chips" style="gap:8px;margin:8px 0">${words.map(x => `<span class="chip" style="font-size:1.1em">${esc(x)}</span>`).join("")}</div>`;
const GENERIC = "Segít, ha a szavakat szótagolva, hangosan kimondod.";

const SUBS = [
  // 1) Melyik szó hibás? / írd le helyesen
  { id: "fix", name: "Melyik szó hibásan írt?", gen(rng, lvl) {
    const p = rng.pick(PAIRS), n = lvl === 1 ? 3 : 4;
    const words = rng.shuffle([p.bad, ...rng.sample(GOOD, n - 1)]);
    const help = ["Olvasd el a szavakat egyenként, és figyeld, melyiknél gyanús a betűk sorrendje vagy hossza.", "Gondold végig a szó szerkezetét: melyik az ige töve, melyik a rag, mi a szóelemek határa?", p.f, GENERIC];
    const steps = [`A hibás szó: ${q(p.bad)}, helyesen: ${q(p.good)}. ${esc(p.f)}`];
    const hint = "Melyik szónál nem biztos, hogy így kell írni?";
    if (lvl >= 3) return { q: `Az egyik szó hibásan van leírva. Keresd meg, és írd le helyesen!${chips(words)}`, ans: { kind: "fields", labels: ["helyesen"], value: [p.good], extraKeys: true }, hint, help, steps };
    return { q: `Melyik szó van hibásan leírva?`, ans: { kind: "choice", options: words, value: words.indexOf(p.bad) }, hint, help, steps };
  } },
  // 2) Melyik írásmód helyes?
  { id: "pick", name: "Melyik írásmód helyes?", gen(rng, lvl) {
    const v = rng.pick(VARIANTS.filter(x => x.bad.length >= (lvl === 1 ? 2 : 3))), n = lvl === 1 ? 2 : 3;
    const options = rng.shuffle([v.good, ...rng.sample(v.bad, n)]);
    const hint = "Mondd ki a szót szótagolva, és gondold végig, hol van hosszú vagy rövid betű, j vagy ly.";
    const help = [hint, v.f, GENERIC];
    const steps = [`A helyes írásmód: ${q(v.good)}. ${esc(v.f)}`];
    if (lvl >= 3) return { q: `Melyik írásmód helyes? Írd le helyesen!${chips(options)}`, ans: { kind: "fields", labels: ["helyesen"], value: [v.good], extraKeys: true }, hint, help, steps };
    return { q: "Melyik írásmód helyes?", ans: { kind: "choice", options, value: options.indexOf(v.good) }, hint, help, steps };
  } },
];

export default { id: "F9", name: "Hibásan írt szó", island: { name: "Javító-sziget", emoji: "🛠️", color: "#ef4444" }, subs: SUBS };
