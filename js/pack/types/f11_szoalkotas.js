// ===== F11 – Szóalkotás =====
// A hivatalos lapok szóalkotós feladatai: szó a megadott betűkből és a jelentésből, két szó ugyanazokból a betűkből,
// szó szótagokból és szólánc. A szavak a lapokról valók (lexicon/szoalkotas.js). A betűk között a kétjegyű egy darab, mint a lapokon.
// Szintek: a betűkeveréknél 1 = választós, 2 = minden betű látszik, 3 = a j vagy ly hiányzik a betűk közül;
// a szópárnál 1 = választós, 2 = a második szót írja be, 3 = mindkettőt; a szótagoknál 1 = csak a szó szótagjai, 2 = két felesleges
// szótag, 3 = két szó szótagjai keverve. A szólánc csak választós (a szabad beíráshoz teljes szótár kellene), és csak 1–2. szintű.
import { SCRAMBLE, ANAGRAMS, SYLLABLE_GROUPS, CHAINS, DIGRAPH_CHAINS } from "../lexicon/szoalkotas.js";
import { letters } from "../abc.js";
import { hyphenate } from "../hyphen.js";
import { esc } from "../util.js";

const q = s => `<b>${esc(s)}</b>`;
const chips = xs => `<div class="chips" style="gap:8px;margin:8px 0">${xs.map(x => `<span class="chip" style="font-size:1.1em">${esc(x)}</span>`).join("")}</div>`;
const LAST = "Ha kész vagy, olvasd el még egyszer, amit kaptál.";
const choice = (options, value) => ({ kind: "choice", options, value: options.indexOf(value) });
export const sameTiles = (a, b) => letters(a).sort().join("|") === letters(b).sort().join("|");
// Keverés úgy, hogy a darabok sorban ne adják ki egyik szót sem
const mix = (rng, tiles, words) => { let x; do x = rng.shuffle(tiles); while (words.includes(x.join(""))); return x; };

// 1) Betűkeverék és jelentés
const isJ = l => l === "j" || l === "ly";
const scrambleSub = { id: "betukeverek", name: "Rakj ki szót a betűkből!", gen(rng, lvl) {
  const r = rng.pick(SCRAMBLE), all = letters(r.word);
  const tiles = mix(rng, lvl >= 3 ? all.filter(l => !isJ(l)) : all, [r.word]);
  const body = `${esc(r.def)}${chips(tiles)}`;
  const hint = "Először a jelentésből találd ki a szót, aztán ellenőrizd a betűkkel.";
  const help = [hint, "A kétjegyű betű egy darabnak számít, például: sz, cs, gy.", ...(lvl >= 3 ? ["A hiányzó betű j vagy ly. Gondold végig, hogyan láttad leírva a szót."] : ["Minden betűt pontosan annyiszor használj fel, ahányszor szerepel."])];
  const steps = [`A szó: ${q(r.word)} – ${esc(r.def)}.`];
  if (lvl === 1) {
    // közel azonos hosszú szavak, de nem ugyanazokból a betűkből (bagoly – boglya)
    const near = SCRAMBLE.map(x => x.word).filter(w => !sameTiles(w, r.word) && Math.abs(letters(w).length - all.length) <= 1);
    const options = rng.shuffle([r.word, ...rng.sample(near, 2)]);
    return { q: `Melyik szó rakható ki a betűkből? A jelentése: ${body}`, ans: choice(options, r.word), hint, help: [...help, LAST], steps };
  }
  const ask = lvl === 2 ? "Rakj ki szót az összes betűből!" : "Rakj ki szót az összes betűből! Egy j hangot jelölő betű (j vagy ly) hiányzik közülük, azt neked kell hozzátenned.";
  return { q: `${ask} A jelentése: ${body}`, ans: { kind: "fields", labels: ["a szó"], value: [r.word], extraKeys: true }, hint, help: [...help, ...(lvl >= 3 ? [`A szó első betűje: <b>${esc(all[0])}</b>.`] : []), "Kezdd egy mássalhangzóval vagy magánhangzóval, és próbálgasd a sorrendet.", LAST], steps };
} };

// 2) Két szó ugyanazokból a betűkből
const anagramSub = { id: "szopar", name: "Két szó ugyanazokból a betűkből", gen(rng, lvl) {
  const r = rng.pick(ANAGRAMS), good = [r.b, ...r.alt];
  const hint = "Mindkét szóban ugyanazok a betűk vannak, csak más sorrendben.";
  const base = [hint, "A kérdőszó megmondja, hogy cselekvést, tulajdonságot vagy valakinek, valaminek a nevét keresed.", "A kétjegyű betű együtt marad, nem válhat szét."];
  const steps = [`${q(r.a)} (${r.aq}) – ${good.map(q).join(" vagy ")} (${r.bq})`];
  if (lvl === 1) {
    const options = rng.shuffle([r.b, ...rng.sample(ANAGRAMS.filter(x => x !== r).map(x => x.b), 2)]);
    return { q: `Melyik szó áll ugyanazokból a betűkből, mint ez: ${q(r.a)}?`, ans: choice(options, r.b), hint, help: [...base, LAST], steps };
  }
  const help = [...base, `A ${lvl === 2 ? "keresett" : "második"} szó jelentése lehet például: ${esc(r.def)}.`, "Írd le a betűket egy papírra, és húzd ki, amelyiket már felhasználtad.", LAST];
  const alts = r.alt.length ? r.alt : null;
  if (lvl === 2) return { q: `Alkoss másik szót a szó összes betűjéből!<br>${q(r.a)} (${r.aq}) – ______ (${r.bq})`, ans: { kind: "fields", labels: [r.bq], value: [r.b], ...(alts ? { alts: [alts] } : {}), extraKeys: true }, hint, help, steps };
  return { q: `Alkoss két különböző szót! Mindkettőhöz használd fel az összes betűt, és mindkettő feleljen a kérdésére!${chips(mix(rng, letters(r.a), [r.a, ...good]))}`, ans: { kind: "fields", labels: [r.aq, r.bq], value: [r.a, r.b], ...(alts ? { alts: [[], alts] } : {}), extraKeys: true }, hint, help, steps };
} };

// 3) Szótagokból szó
// A csoport szavai közül melyik rakható ki a megadott szótagokból
export const formable = (words, bank) => words.filter(w => { const b = bank.slice(); return hyphenate(w).every(s => { const i = b.indexOf(s); if (i >= 0) b.splice(i, 1); return i >= 0; }); });
const askOf = (g, w) => `${g.ask} (${hyphenate(w).length} szótag)`;
const syllableSub = { id: "szotagok", name: "Rakj ki szót a szótagokból!", gen(rng, lvl) {
  const hint = "Próbáld ki, melyik szótaggal kezdődhet a szó, és mondd ki hangosan.";
  const base = [hint, "Ha elakadsz, gondolj sorban a csoportba illő szavakra, és nézd meg, megvannak-e a szótagjaik."];
  const field = (labels, value) => ({ kind: "fields", labels, value, extraKeys: true });
  if (lvl >= 3) for (;;) {
    const [g1, g2] = rng.sample(SYLLABLE_GROUPS, 2), w1 = rng.pick(g1.w), w2 = rng.pick(g2.w), s1 = hyphenate(w1), s2 = hyphenate(w2), all = [...s1, ...s2];
    if (new Set(all).size < all.length || formable(g1.w, all).length !== 1 || formable(g2.w, all).length !== 1) continue;
    return { q: `Két szó szótagjai összekeveredtek. Rakd ki mindkét szót! Minden szótagot egyszer használj fel!${chips(mix(rng, all, [w1 + w2, w2 + w1]))}`, ans: field([askOf(g1, w1), askOf(g2, w2)], [w1, w2]), hint,
      help: [...base, `Az első keresett szó így kezdődik: <b>${esc(s1[0])}</b>.`, "Ami az első szóból kimaradt, abból áll a másik.", LAST], steps: [`${q(w1)} (${s1.map(esc).join(" – ")}) és ${q(w2)} (${s2.map(esc).join(" – ")}).`] };
  }
  const g = rng.pick(SYLLABLE_GROUPS), w = rng.pick(lvl === 1 ? g.w.filter(x => hyphenate(x).length >= 3) : g.w), s = hyphenate(w);
  let bank = s;
  if (lvl === 2) {
    const others = [...new Set(SYLLABLE_GROUPS.flatMap(x => x.w).flatMap(hyphenate))].filter(x => !s.includes(x));
    do bank = [...s, ...rng.sample(others, 2)]; while (formable(SYLLABLE_GROUPS.flatMap(x => x.w), bank).length !== 1);
  }
  const ask = lvl === 1 ? "Rakd sorba a szótagokat, hogy értelmes szót kapj!" : "Rakj ki egy szót a szótagokból! Két szótag felesleges.";
  return { q: `${ask}${chips(mix(rng, bank, [w]))}`, ans: field([askOf(g, w)], [w]), hint, help: [...base, `A szó első szótagja: <b>${esc(s[0])}</b>.`, "A feliratból látod, hány szótagú a szó.", LAST], steps: [`A szó: ${q(w)} (${s.map(esc).join(" – ")}).`] };
} };

// 4) Szólánc: csak egy betű változik
// Igaz, ha a két szó pontosan az „at” helyen tér el
export const differsAt = (a, b, at) => { const x = letters(a), y = letters(b); return x.length === y.length && x.every((l, i) => (l !== y[i]) === (i === at)); };
// Igaz, ha b úgy lesz a-ból, hogy egy egyjegyű mássalhangzó helyére kétjegyű kerül
export const toDigraph = (a, b) => { const x = letters(a), y = letters(b), d = x.map((l, i) => i).filter(i => x[i] !== y[i]); return x.length === y.length && d.length === 1 && x[d[0]].length === 1 && y[d[0]].length === 2; };
const chainSub = { id: "lanc", name: "Melyik szó folytatja a szóláncot?", maxLvl: 2, gen(rng, lvl) {
  const n = lvl === 1 ? 2 : 3, r = rng.pick([...CHAINS, ...DIGRAPH_CHAINS]);
  const base = ["Hasonlítsd össze a szavakat betűről betűre.", "A kétjegyű betű egy betűnek számít."];
  if (r.from) {
    const w = rng.pick(r.good), options = rng.shuffle([w, ...rng.sample(r.bad, n)]);
    return { q: `Cserélj ki a szóban egy egyjegyű mássalhangzót kétjegyűre! Melyik szót kaphatod?<br>${q(r.from)} – ______`, ans: choice(options, w), hint: base[1], help: [base[1], base[0], "Kétjegyű mássalhangzó például: cs, gy, ny, sz, zs.", LAST], steps: [`${q(r.from)} – ${q(w)}: csak egy betű változott, és kétjegyű lett belőle.`] };
  }
  const [w, ...shown] = rng.sample(r.w, Math.min(4, r.w.length)), options = rng.shuffle([w, ...rng.sample(r.bad, n)]);
  const ask = lvl === 1 ? `A sor szavaiban csak ${r.rule} változik. Melyik szó folytatja a sort?` : "Figyeld meg, melyik betű változik a sorban! Melyik szó folytatja a sort?";
  return { q: `${ask}<br>${shown.map(q).join(" – ")} – ______`, ans: choice(options, w), hint: base[0], help: [...base, "Az új szóban minden más betűnek a helyén kell maradnia.", LAST], steps: [`Csak ${r.rule} változik: ${[...shown, w].map(q).join(" – ")}.`] };
} };

export default { id: "F11", name: "Szóalkotás", island: { name: "Szókovács-sziget", emoji: "🔨", color: "#d946ef" }, subs: [scrambleSub, anagramSub, syllableSub, chainSub] };
