// ===== F4 – Rokon értelmű és ellentétes jelentésű szavak =====
// A hivatalos lapok szópár-feladatai: „írj rokon értelmű szót”, „írd le az ellentétét”, szópár-analógia (A – B, C – ?).
// Több jó megoldás van: a generátor egy megoldást ismer (ezt mutatja a „helyes válasz”), a gépelt válasznál viszont
// a szótár (lexicon/rokon.js) minden azonos viszonyú szava elfogadott (terv 5. pont). A hibás lehetőségek nem
// lehetnek a szóhoz rokonok, ellentétesek vagy közeli jelentésűek, így nem lehet köztük második jó válasz.
// Szintek: 1 = 3 válaszlehetőség, a hibásak a szótól távoliak; 2 = 4 lehetőség, köztük a fordított viszony szava
// (rokon értelmű keresésekor az ellentét, ellentét keresésekor a rokon); 3 = a szót be kell gépelni.
import { WORDS, posOf, synOf, antOf, relatedTo, relOf, otherRel } from "../lexicon/rokon.js";
import { esc } from "../util.js";

const q = s => `<b>${esc(s)}</b>`;
const GENERIC = "Segít, ha gondolsz egy mondatra, amelyben a szó szerepel.";
const REL_NAME = { syn: "rokon értelmű", ant: "ellentétes jelentésű" };
const withRel = rel => WORDS.filter(w => relOf(rel, w).length > 0);

// n hibás szó a w-vel azonos szófajból, amelyek nem kerülnek közel a w-hez (és egymáshoz sem rokonok)
function distractors(rng, w, n, avoid) {
  const bad = relatedTo(w);
  const out = [], taken = new Set([...avoid, ...bad]);
  for (const x of rng.shuffle(WORDS.filter(x => posOf(x) === posOf(w) && !taken.has(x)))) {
    if (out.length >= n) break;
    if (taken.has(x)) continue;
    out.push(x); synOf(x).forEach(s => taken.add(s)); taken.add(x);
  }
  return out.length === n ? out : null;
}

// A fordított viszony szava, ha van; nem lehet a keresett viszonynak is jó szava
function trapFor(rng, rel, w, avoid) {
  const good = new Set(relOf(rel, w));
  const c = relOf(otherRel(rel), w).filter(x => !good.has(x) && !avoid.has(x));
  return c.length ? rng.pick(c) : null;
}

// A választós feladat szavai: { options, value } vagy null, ha ehhez a szóhoz nem áll össze elég hibás lehetőség
function choiceSet(rng, rel, w, ans, lvl, avoid = new Set()) {
  const n = lvl === 1 ? 2 : 3;
  const trap = lvl >= 2 ? trapFor(rng, rel, w, avoid) : null;
  const rest = distractors(rng, w, n - (trap ? 1 : 0), new Set([...avoid, ans, ...(trap ? [trap] : [])]));
  if (!rest) return null;
  const options = rng.shuffle([ans, ...rest, ...(trap ? [trap] : [])]);
  return { options, value: options.indexOf(ans) };
}

const typedAns = (label, ans, all) => ({ kind: "fields", labels: [label], value: [ans], alts: [all.filter(x => x !== ans)], extraKeys: true });
const accepted = all => `Elfogadott megoldások: ${all.map(x => q(x)).join(", ")}`;

function relSub(rel) {
  const syn = rel === "syn";
  return { id: rel, name: syn ? "Melyik szó rokon értelmű?" : "Melyik szó ellentétes jelentésű?", gen(rng, lvl) {
    const hint = syn ? "Melyik szót tudod ugyanabban a mondatban ugyanazzal az értelemmel használni?" : "Melyik szó mond pontosan az ellenkezőjét?";
    const help = syn
      ? ["Gondold végig, mit jelent a szó, és mondj egy mondatot vele.", "Próbáld meg kicserélni a szót a mondatban: a mondat értelme nem változhat.",
        "A rokon értelmű szó nem azonos, hanem hasonló jelentésű, és ugyanabba a szófajba tartozik.", GENERIC]
      : ["Gondold végig, mit jelent a szó: mi lenne a pontosan fordítottja?", "Az ellentét a másik végletet mondja, például a „nagy” ellentéte a „kicsi”.",
        "Az ellentét ugyanabba a szófajba tartozik, mint a szó.", GENERIC];
    for (let t = 0; t < 300; t++) {
      const w = rng.pick(withRel(rel)), all = relOf(rel, w), ans = rng.pick(all);
      if (lvl >= 3) {
        const first = ans[0];
        return {
          q: `Írj egy <b>${REL_NAME[rel]}</b> szót ehhez: ${q(w)}`, ans: typedAns("→", ans, all), hint,
          help: [...help.slice(0, -1), `A szó <b>${esc(first)}</b> betűvel kezdődik.`, GENERIC], steps: [accepted(all)],
        };
      }
      const set = choiceSet(rng, rel, w, ans, lvl);
      if (!set) continue;
      return {
        q: `Melyik szó <b>${REL_NAME[rel]}</b> ezzel: ${q(w)}?`, ans: { kind: "choice", ...set }, hint, help,
        steps: [`${q(w)} ${syn ? "≈" : "↔"} ${q(ans)}`],
      };
    }
    throw new Error(`F4/${rel}: nem sikerült feladatot készíteni`);
  } };
}

// Szópár-analógia: A – B, C – ?  (a két pár viszonya azonos)
const pairSub = { id: "pair", name: "Melyik szó illik a kérdőjel helyére?", minLvl: 2, gen(rng, lvl) {
  for (let t = 0; t < 500; t++) {
    const rel = rng.pick(["syn", "ant"]), a = rng.pick(withRel(rel)), b = rng.pick(relOf(rel, a));
    const c = rng.pick(withRel(rel));
    if (relatedTo(a).has(c) || relatedTo(b).has(c)) continue;
    const all = relOf(rel, c).filter(x => x !== a && x !== b);
    if (!all.length) continue;
    const ans = rng.pick(all), avoid = new Set([a, b]);
    const hint = "Nézd meg, milyen kapcsolat van az első két szó között, és keress a harmadik szóhoz ugyanilyet.";
    const help = [hint, `Az első két szó <b>${REL_NAME[rel]}</b>. A harmadik szóhoz is ${REL_NAME[rel]} szót keress.`,
      "Először mondd ki a kapcsolatot: „a két szó …”. Aztán a harmadik szóval ugyanezt kell igaznak lennie.", GENERIC];
    const body = `Melyik szó illik a kérdőjel helyére?<br>${q(a)} – ${q(b)}<br>${q(c)} – <b>?</b>`;
    if (lvl >= 3) return { q: body.replace("Melyik szó illik", "Írd be, melyik szó illik"), ans: typedAns("?", ans, all), hint, help: [...help.slice(0, -1), `A szó <b>${esc(ans[0])}</b> betűvel kezdődik.`, GENERIC], steps: [accepted(all)] };
    const set = choiceSet(rng, rel, c, ans, lvl, avoid);
    if (!set) continue;
    return { q: body, ans: { kind: "choice", ...set }, hint, help, steps: [`${q(a)} ${rel === "syn" ? "≈" : "↔"} ${q(b)}, ezért ${q(c)} ${rel === "syn" ? "≈" : "↔"} ${q(ans)}`] };
  }
  throw new Error("F4/pair: nem sikerült feladatot készíteni");
} };

const SUBS = [relSub("syn"), relSub("ant"), pairSub];

export default { id: "F4", name: "Rokon és ellentétes szavak", island: { name: "Szópár-sziget", emoji: "🔀", color: "#14b8a6" }, subs: SUBS };
