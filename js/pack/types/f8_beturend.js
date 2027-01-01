// ===== F8 – Betűrend =====
// Két feladat, mindkettő húzással: hat személynévből három megadott helyű (a 2026/1. lap formája), és öt szó sorba rakása.
// A hivatalos lapok többi kérdésformája (melyik az első / az utolsó; mi követi; számozás) szándékosan nincs benne.
// Mindegyik feladatban van „csapda” (abc.js, isTrap): olyan szópár, amelynél csak az tud jól dönteni, aki tudja, hogy a–á, e–é … egyenértékű.
// Szintek: 1 = egy csapda, a többi szó más betűvel kezdődik; 2 = két csapda két külön kezdőbetűnél;
// 3 = három szó első két betűje azonos, és van egy második csapda is; a sorba rakásnál néha csak az ékezet a különbség (kar – kár).
import { abcSort, abcCompare, lead, letters, isTrap, splitSort } from "../abc.js";
import { ABC_POOLS, ABC_POOL_IDS, TIES } from "../lexicon/abc-szavak.js";
import { esc } from "../util.js";

const initial = x => lead(x, 1);
const pairs = xs => xs.flatMap((a, i) => xs.slice(i + 1).map(b => [a, b]));
const groups = (words, n) => { const m = new Map(); words.forEach(x => { const k = lead(x, n); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return [...m.values()]; };
const trapPairs = words => groups(words, 1).flatMap(g => pairs(g).filter(([a, b]) => isTrap(a, b)));
// három szó azonos első két betűvel, köztük csapdával
const trapTriples = words => groups(words, 2).flatMap(g => pairs(g).filter(([a, b]) => isTrap(a, b)).flatMap(p => g.filter(x => !p.includes(x)).map(x => [...p, x])));

const CACHE = new Map(Object.entries(ABC_POOLS).map(([id, P]) => [id, { pairs: trapPairs(P.words), triples: trapTriples(P.words) }]));

// n szó egy listából, a szintnek megfelelő csapdákkal; ties: lehet-e benne csak ékezetben különböző pár
export function pickSet(rng, poolId, n, lvl, ties = false) {
  const pool = ABC_POOLS[poolId].words, C = CACHE.get(poolId);
  for (let t = 0; t < 200; t++) {
    let set;
    if (lvl === 3) {
      const tie = ties && rng.chance(0.4) ? rng.pick(TIES) : null;
      const third = tie && pool.filter(x => lead(x, 2) === lead(tie[0], 2) && !tie.includes(x));
      if (tie && !third.length) continue;
      set = tie ? [...tie, rng.pick(third)] : rng.pick(C.triples).slice();
    } else set = rng.pick(C.pairs).slice();
    if (lvl >= 2) {
      const other = C.pairs.filter(p => initial(p[0]) !== initial(set[0]));
      set.push(...rng.pick(other));
    }
    const used = new Set(set.map(initial));
    for (const x of rng.shuffle(pool)) { if (set.length >= n) break; if (!used.has(initial(x))) { set.push(x); used.add(initial(x)); } }
    if (set.length === n) return rng.shuffle(set);
  }
  throw new Error(`F8: nem sikerült ${n} szót választani a(z) ${lvl}. szinthez`);
}

const fmtList = ws => ws.map(x => `<b>${esc(x)}</b>`).join(" → ");
// Ökölszabályok A magyar helyesírás szabályai (12. kiadás) 14. pontjából, gyereknyelven
const RULE = {
  length: "📏 Ökölszabály: a magánhangzó <b>hosszúsága nem számít</b>. Egyenértékű az a–á, e–é, i–í, o–ó, ö–ő, u–ú és ü–ű.",
  first: "📏 Ökölszabály: ha két szó ugyanúgy kezdődik, az <b>első különböző betű</b> dönt. Az a és az á itt nem különböző, menj tovább a következő betűre!",
  tie: "📏 Ökölszabály: ha két szó <b>csak a magánhangzó hosszúságában</b> különbözik, a rövid jön előbb.",
  dots: "📏 Vigyázz: az <b>o és az ö</b>, meg az <b>u és az ü</b> külön betű. Előbb jön az o, utána az ö; előbb az u, utána az ü.",
  digraph: "📏 Ökölszabály: a <b>cs, dz, dzs, gy, ly, ny, sz, ty, zs</b> egy külön betű, és az egyjegyű párja után jön: minden c-s szó megelőzi a cs-s szavakat.",
  doubled: "📏 Ökölszabály: a kettőzött betűt bontsd ketté: ssz = sz + sz, ggy = gy + gy, nny = ny + ny.",
};
const DIGRAPH = /(cs|dz|gy|ly|ny|sz|ty|zs)/i, DOUBLED = /(ccs|ddz|ggy|lly|nny|ssz|tty|zzs)/i;
const isTie = ([a, b]) => lead(a, 99) === lead(b, 99);
// azonos írásjeggyel kezdődnek, de más betűvel: sas – szamár
const isDigraphPair = ([a, b]) => a[0].toLowerCase() === b[0].toLowerCase() && initial(a) !== initial(b);

function help(set) {
  return [RULE.length, RULE.first,
    pairs(set).some(isTie) ? RULE.tie : null,
    set.some(x => DIGRAPH.test(x)) ? RULE.digraph : null,
    set.some(x => DOUBLED.test(x)) ? RULE.doubled : null,
    set.some(x => /[öőüű]/i.test(x)) ? RULE.dots : null,
    "Ellenőrizd a sort: menj végig rajta, és mindig két szomszédos szót hasonlíts össze!", // az utolsó lépést a helpSteps mindig elhagyja
  ].filter(Boolean);
}

// Miért ez a sorrend? Minden nehéz párhoz egy mondat: hányadik betű dönt
function whyPair(pair) {
  const [a, b] = pair.slice().sort(abcCompare), P = `<b>${esc(a)}</b> – <b>${esc(b)}</b>`;
  if (isTie(pair)) return `${P}: csak a magánhangzó hosszúságában különböznek, ezért a rövid jön előbb.`;
  const la = letters(a), lb = letters(b), k = la.findIndex((_, i) => lead(a, i + 1) !== lead(b, i + 1));
  if (k < 0 || k >= lb.length) return `${P}: az eleje azonosnak számít, ezért a rövidebb szó jön előbb.`;
  if (isDigraphPair(pair)) return `${P}: a kezdőbetű dönt, mert külön betűk: ${la[0]} előbb van, mint ${lb[0]}.`;
  return `${P}: a hosszúság nem számít, ${k === 4 ? "az" : "a"} ${k + 1}. betű dönt: ${la[k]} előbb van, mint ${lb[k]}.`;
}
const sortedSteps = (set, sorted) => [RULE.length, ...pairs(set).filter(p => isTie(p) || isTrap(...p) || isDigraphPair(p)).map(whyPair), `A betűrend: ${fmtList(sorted)}`];

const SUBS = [
  // Húzd a helyére a betűrend szerinti 1., 4. és 6. nevet: csak személynevekkel
  { id: "nth", name: "Hányadik név a betűrendben?", gen(rng, lvl) {
    const set = pickSet(rng, "names", 6, lvl), sorted = abcSort(set), wrong = splitSort(set);
    // legalább egy kérdezett helyre más név kerülne, ha valaki az á-t külön betűnek veszi
    const key = rng.pick([0, 1, 2, 3, 4, 5].filter(i => sorted[i] !== wrong[i])) + 1;
    const pos = [key, ...rng.sample([1, 2, 3, 4, 5, 6].filter(p => p !== key), 2)].sort((a, b) => a - b), [p1, p2, p3] = pos.map(p => `<b>${p}.</b>`);
    return {
      q: `Melyik név a <b>betűrend</b> szerinti ${p1}, ${p2} és ${p3}? Húzd őket a helyükre! Három név kimarad.`,
      ans: { kind: "order", labels: pos.map(p => `${p}.`), options: set, value: pos.map(p => sorted[p - 1]) },
      hint: "A rövid és a hosszú magánhangzó egyenértékű (a = á, e = é): nézd a következő betűt!", help: help(set), steps: sortedSteps(set, sorted),
    };
  } },
  // Rakd sorba: öt szó húzása öt üres mezőbe
  // Az azonosító a régi feladaté („Melyik szó követi közvetlenül?”): a mentett haladás és az ismétlő kör erre hivatkozik.
  { id: "after", name: "Rakd betűrendbe a szavakat!", minLvl: 1, gen(rng, lvl) {
    const poolId = rng.pick(ABC_POOL_IDS), set = pickSet(rng, poolId, 5, lvl, poolId === "words"), sorted = abcSort(set);
    // a felkínált sorrend soha ne legyen eleve jó
    const options = set.every((x, i) => x === sorted[i]) ? [...set.slice(1), set[0]] : set;
    return {
      q: `Húzd a ${ABC_POOLS[poolId].plural === "nevek" ? "neveket" : "szavakat"} <b>betűrendbe</b>! Az <b>1.</b> mezőbe az kerül, amelyik a betűrendben az első.`,
      ans: { kind: "order", options, value: sorted },
      hint: "A rövid és a hosszú magánhangzó egyenértékű (a = á, e = é): nézd a következő betűt!", help: help(set), steps: sortedSteps(set, sorted),
    };
  } },
];

export default { id: "F8", name: "Betűrend", island: { name: "Betűrend-öböl", emoji: "🔤", color: "#0ea5e9" }, subs: SUBS };
