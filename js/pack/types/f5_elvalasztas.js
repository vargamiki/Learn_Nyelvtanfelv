// ===== F5 – Elválasztás =====
// A hivatalos lapok három elválasztós feladatformája: szó elválasztása az összes lehetséges helyen (2023–2025), melyik szó nem illik a
// sorba az elválasztás szabályai szerint (2026/2), és melyik szó tartozik ugyanazon szabály alá (2026/1).
// A szavakat a lapok kulcsa és a szabályalapú elválasztó (js/pack/hyphen.js) adja; a szabálycímkéket a kulcsból számoljuk, nem kézzel írjuk.
// Szintek: 1 = három, 2 = négy választási lehetőség; 3 = a szót be kell írni elválasztva (a másik két altípus 3. szinten több szóból választ).
import { KULCS, LAPSZO, SAJAT } from "../lexicon/elvalasztas.js";
import { entry, FAMILY, isolated, wrongSplits, RULES, RULE_NAME } from "../hyphen.js";
import { esc } from "../util.js";

const q = s => `<b>${esc(s)}</b>`;
const chips = words => `<div class="chips" style="gap:8px;margin:8px 0">${words.map(x => `<span class="chip" style="font-size:1.1em">${esc(x)}</span>`).join("")}</div>`;

export const ENTRIES = [...KULCS, ...LAPSZO, ...SAJAT].map(entry);
const MULTI = ENTRIES.filter(e => e.syl.length > 1);
const NOTABLE = t => t !== "egy";
const typesOf = e => [...e.types];
// fontos szabálytípusok egy szóban (az „egy mássalhangzó” csak akkor, ha más nincs)
const mainTypes = e => { const n = typesOf(e).filter(NOTABLE); return n.length ? n : ["egy"]; };
const ruleExample = (t, avoid) => RULES[t].ex.find(x => x !== avoid) || RULES[t].ex[0];
const ruleLine = (t, avoid) => `${esc(RULES[t].text)} Például: ${q(ruleExample(t, avoid))}.`;

// 1) Írd le a szót elválasztva
const splitSub = { id: "elvalaszt", name: "Válaszd el a szót az összes lehetséges helyen!", gen(rng, lvl) {
  const need = lvl === 1 ? 2 : 3;
  const easy = e => ![...e.types].some(t => t === "comp" || t === "harom" || t === "dupdig") && e.syl.length <= 3;
  const pool = MULTI.filter(e => (lvl === 1 ? easy(e) : true) && (lvl >= 3 || wrongSplits(e).size >= need));
  const e = rng.pick(pool), types = mainTypes(e);
  const hint = "Tapsold végig a szótagokat: minden magánhangzónál új szótag kezdődik.";
  const help = [hint, `A szónak ${e.syl.length} szótagja van.`, ...types.slice(0, 2).map(t => ruleLine(t, e.hy)), `Az első szótag: ${q(e.syl[0])}`, "Ellenőrizd: ha a kötőjeleket kihagyod, az eredeti szót kell kapnod."];
  const steps = [`${q(e.word)} elválasztva: ${q(e.hy)}. ${types.map(t => esc(RULES[t].text)).join(" ")}`];
  if (lvl >= 3) {
    const alts = [e.hy.replaceAll("-", "–"), e.hy.replaceAll("-", "‐")];
    return { q: `Írd le a szót elválasztva az összes lehetséges helyen! Kötőjelet használj.<br>${q(e.word)}`, ans: { kind: "fields", labels: ["elválasztva"], value: [e.hy], alts: [alts], extraKeys: true }, hint, help, steps };
  }
  const wrong = rng.sample([...wrongSplits(e).keys()], need);
  const options = rng.shuffle([e.hy, ...wrong]);
  return { q: `Melyik az elválasztás az összes lehetséges helyen?<br>${q(e.word)}`, ans: { kind: "choice", options, value: options.indexOf(e.hy) }, hint, help, steps };
} };

// 2) Melyik szó nem illik a sorba az elválasztás szabályai szerint?
const ODD_EASY = ["dup", "ket", "mono", "egy"];
const oddSub = { id: "nemillik", name: "Melyik szó nem illik a sorba?", gen(rng, lvl) {
  const n = lvl === 1 ? 4 : 5, allowed = lvl === 1 ? ODD_EASY : Object.keys(FAMILY);
  for (let tries = 0; tries < 600; tries++) {
    const P = rng.pick(allowed), has = ENTRIES.filter(FAMILY[P]), lacks = ENTRIES.filter(e => !FAMILY[P](e));
    const oddHas = rng.next() < 0.3, group = oddHas ? lacks : has, other = oddHas ? has : lacks;
    if (group.length < n - 1 || !other.length) continue;
    const odd = rng.pick(other), words = rng.shuffle([...rng.sample(group, n - 1), odd]), at = words.indexOf(odd);
    // a sorból csak ez az egy szó emelhető ki egyik szabály szerint sem (különben két jó megoldás volna)
    if (words.some(a => words.some(b => a !== b && b.word.startsWith(a.word)))) continue; // ne legyen két azonos tövű szó (ostrom – ostromban)
    if (Object.values(FAMILY).some(f => { const i = isolated(words, f); return i >= 0 && i !== at; })) continue;
    const spelled = words.map(w => w.word);
    const hint = `Szótagold végig mind ${n === 4 ? "a négy" : "az öt"} szót, és nézd meg, mi van a magánhangzók között.`;
    const help = [hint, `${n - 1} szóban ugyanaz a szabály érvényes, egyben más.`, ruleLine(P, odd.hy), `Nem biztos? Nézd meg ezt a szabályt: ${esc(RULE_NAME[P])}.`];
    const steps = [`A szavak elválasztva: ${words.map(w => q(w.hy)).join(", ")}. ${esc(RULE_NAME[P][0].toUpperCase() + RULE_NAME[P].slice(1))}: ${oddHas ? `csak a(z) ${q(odd.word)} szóban van ilyen` : `a(z) ${q(odd.word)} kivételével mindegyik szóban van ilyen`}. ${esc(RULES[P].text)}`];
    return { q: `Melyik szó nem illik a többi közé az elválasztás szabályai szerint?${chips(spelled)}`, ans: { kind: "choice", options: spelled, value: at }, hint, help, steps };
  }
  throw new Error("F5.nemillik: nem sikerült egyértelmű sort építeni");
} };

// 3) Melyik szót kell ugyanúgy elválasztani?
const pairSub = { id: "szabalypar", name: "Melyik szót választjuk el ugyanúgy?", gen(rng, lvl) {
  const n = lvl === 1 ? 3 : lvl === 2 ? 4 : 5;
  for (let tries = 0; tries < 600; tries++) {
    const G = rng.pick(MULTI), M = rng.pick(mainTypes(G)), notable = new Set(typesOf(G).filter(NOTABLE));
    if (notable.size > 1) continue; // a kiinduló szónak egyetlen szabálya legyen, különben nem egyértelmű a pár
    const As = MULTI.filter(e => e !== G && e.types.has(M) && !typesOf(e).some(t => NOTABLE(t) && t !== M) && !e.word.startsWith(G.word) && !G.word.startsWith(e.word) && (lvl > 1 || e.syl.length === G.syl.length)); // az 1. szinten azonos szótagszám: ne a szótagszám tűnjön szabálynak
    const Ds = MULTI.filter(e => e !== G && !e.types.has(M) && ![...e.types].some(t => notable.has(t)) && (lvl > 1 || e.syl.length === G.syl.length));
    if (!As.length || Ds.length < n - 1) continue;
    const A = rng.pick(As), options = rng.shuffle([A.word, ...rng.sample(Ds, n - 1).map(d => d.word)]);
    if (new Set(options).size !== n) continue;
    const hint = "Szótagold mindkét szót, és nézd meg, hány mássalhangzó van a magánhangzók között, és milyenek.";
    const help = [hint, `A(z) ${q(G.word)} szónak ${G.syl.length} szótagja van.`, ruleLine(M, A.hy), `Keresd azt a szót, amelyben ugyanez történik: ${esc(RULE_NAME[M])}.`];
    const steps = [`${q(G.word)} → ${q(G.hy)}, ${q(A.word)} → ${q(A.hy)}. Mindkettőben ugyanaz a szabály: ${esc(RULE_NAME[M])}. ${esc(RULES[M].text)}`];
    return { q: `Melyik szót kell ugyanazon szabály szerint elválasztani, mint ezt: ${q(G.word)}?${lvl < 3 ? "<br>Nézd meg, mi van a magánhangzók között." : ""}`, ans: { kind: "choice", options, value: options.indexOf(A.word) }, hint, help, steps };
  }
  throw new Error("F5.szabalypar: nem sikerült párt építeni");
} };

export default { id: "F5", name: "Elválasztás", island: { name: "Elválasztó-sziget", emoji: "✂️", color: "#ec4899" }, subs: [splitSub, oddSub, pairSub] };
