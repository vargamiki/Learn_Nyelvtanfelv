// ===== F8 – Betűrend =====
// A hivatalos lapok betűrendes feladatai: „írd le az 1., 4. és 6. nevet”, „melyik szó az első / az utolsó”,
// „számozd be a szavakat betűrendbe” (ezt itt a szavak sorba húzása váltja ki).
// Szintek: 1 = az első betű dönt; 2 = van két azonos kezdőbetűs szó (a második betű dönt);
// 3 = az első két betű is azonos (vagy kétjegyű betű: cs, sz, gy …) – itt dől el, ki ismeri a magyar abc-t.
import { abcSort, lead, abcKey } from "../abc.js";
import { ABC_POOLS, ABC_POOL_IDS } from "../lexicon/abc-szavak.js";
import { esc } from "../util.js";

const DIGRAPH = /^(cs|dz|gy|ly|ny|sz|ty|zs)/i;
const group = (words, fn) => { const m = new Map(); words.forEach(x => { const k = fn(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return m; };

// n szó egy listából; a szint szabja meg, hányadik betűnél dől el a sorrend
export function pickSet(rng, pool, n, lvl) {
  const distinct = set => new Set(set.map(abcKey)).size === set.length;
  const fill = (base, others) => {
    const set = base.slice(), used = new Set(set.map(x => lead(x, 1)));
    for (const x of rng.shuffle(others)) { if (set.length >= n) break; if (!used.has(lead(x, 1))) { set.push(x); used.add(lead(x, 1)); } }
    return set;
  };
  for (let t = 0; t < 200; t++) {
    let set = null;
    if (lvl >= 2) {
      const key = lvl === 3 ? w => lead(w, 2) : w => lead(w, 1);
      const fams = [...group(pool, key).values()].filter(g => g.length >= 2 && (lvl === 3 || new Set(g.map(x => lead(x, 2))).size >= 2));
      if (fams.length) {
        const fam = rng.pick(fams), take = lvl === 3 && fam.length >= 3 && rng.chance(0.4) ? 3 : 2;
        let base = rng.sample(fam, take);
        if (lvl === 2 && new Set(base.map(x => lead(x, 2))).size < 2) continue;
        set = fill(base, pool.filter(x => !fam.includes(x)));
      }
    } else set = fill([], pool);
    if (set && set.length === n && distinct(set)) {
      const d1 = n - new Set(set.map(x => lead(x, 1))).size, d2 = n - new Set(set.map(x => lead(x, 2))).size;
      if (lvl === 1 ? d1 === 0 : lvl === 2 ? d1 >= 1 && d2 === 0 : d2 >= 1) return rng.shuffle(set);
    }
  }
  throw new Error(`F8: nem sikerült ${n} szót választani a(z) ${lvl}. szinthez`);
}

const chips = words => `<div class="chips" style="gap:8px;margin:8px 0">${words.map(x => `<span class="chip" style="font-size:1.1em">${esc(x)}</span>`).join("")}</div>`;
const fmtList = ws => ws.map(x => `<b>${esc(x)}</b>`).join(" → ");
const ordinal = n => `${n}.`;

function help(set, lvl) {
  const h = ["Nézd meg minden szó <b>első betűjét</b>: az ábécében előrébb álló betű jön előbb.",
    lvl >= 2 ? "Ha két szó <b>ugyanazzal a betűvel</b> kezdődik, a <b>második betűt</b> nézd, és így tovább." : null,
    set.some(x => DIGRAPH.test(x)) ? "Vigyázz: a <b>cs, dz, gy, ly, ny, sz, ty, zs</b> egy betűnek számít, és a sorrendben a párja (c, d, g, l, n, s, t, z) után jön." : null,
    "Segít, ha a szavakat egy papíron sorba írod."];
  return h.filter(Boolean);
}
const sortedSteps = sorted => [`Sorold betűrendbe a szavakat: ${fmtList(sorted)}`];

function base(rng, lvl, n) {
  const P = ABC_POOLS[rng.pick(ABC_POOL_IDS)], set = pickSet(rng, P.words, n, lvl);
  return { P, set, sorted: abcSort(set) };
}

const SUBS = [
  // 1) Írd le a betűrend szerinti 1., 4. és 6. szót
  { id: "nth", name: "Hányadik szó a betűrendben?", gen(rng, lvl) {
    const { P, set, sorted } = base(rng, lvl, 6);
    const pos = rng.sample([1, 2, 3, 4, 5, 6], 3).sort((a, b) => a - b);
    const word = P.noun === "név" ? "nevet" : "szót";
    return {
      q: `Olvasd el a ${P.plural === "nevek" ? "neveket" : "szavakat"}, majd írd le a <b>betűrend</b> szerinti ${pos.map(p => `<b>${ordinal(p)}</b>`).join(", ").replace(/, ([^,]*)$/, " és $1")} ${word}!${chips(set)}`,
      ans: { kind: "fields", labels: pos.map(p => `${p}.`), value: pos.map(p => sorted[p - 1]), extraKeys: true },
      hint: "Nézd az első betűt! Ha egyforma, jön a második.", help: help(set, lvl), steps: sortedSteps(sorted),
    };
  } },
  // 2) Melyik szó az első / második / utolsó
  { id: "edge", name: "Melyik az első, melyik az utolsó?", gen(rng, lvl) {
    const { set, sorted } = base(rng, lvl, 5);
    const kinds = lvl === 1 ? [["az első", 0], ["az utolsó", 4]] : [["az első", 0], ["a második", 1], ["a negyedik", 3], ["az utolsó", 4]];
    const [txt, idx] = rng.pick(kinds);
    return {
      q: `Melyik szó áll a betűrendben <b>${txt}</b>? Kattints rá!`,
      ans: { kind: "choice", options: set, value: set.indexOf(sorted[idx]) },
      hint: "Nézd az első betűt! Ha egyforma, jön a második.", help: help(set, lvl), steps: sortedSteps(sorted),
    };
  } },
  // 3) Rakd sorba: öt szó húzása öt üres mezőbe
  // Az azonosító a régi feladaté („Melyik szó követi közvetlenül?”): a mentett haladás és az ismétlő kör erre hivatkozik.
  { id: "after", name: "Rakd betűrendbe a szavakat!", minLvl: 1, gen(rng, lvl) {
    const { P, set, sorted } = base(rng, lvl, 5);
    // a felkínált sorrend soha ne legyen eleve jó
    const options = set.every((x, i) => x === sorted[i]) ? [...set.slice(1), set[0]] : set;
    return {
      q: `Húzd a ${P.plural === "nevek" ? "neveket" : "szavakat"} <b>betűrendbe</b>! Az <b>1.</b> mezőbe az kerül, amelyik a betűrendben az első.`,
      ans: { kind: "order", options, value: sorted },
      hint: "Előbb keresd meg az elsőt, aztán a maradékból megint az elsőt.", help: help(set, lvl), steps: sortedSteps(sorted),
    };
  } },
];

export default { id: "F8", name: "Betűrend", island: { name: "Betűrend-öböl", emoji: "🔤", color: "#0ea5e9" }, subs: SUBS };
