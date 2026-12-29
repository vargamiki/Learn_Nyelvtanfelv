// ===== F10 – Mondatkiegészítés alakkal =====
// A hivatalos lapok mondatkiegészítő feladatai: a mondat jelzőszava és a megadott személy szerint kell kiválasztani vagy beírni az
// ige alakját („Bárcsak ___ (elmegy – mi)”: elmennénk; „Tegnap a gyerekek ___ (elmegy – ők)”: elmentek). Az alakok a
// lexicon/ragozas.js táblájából jönnek; a válaszlehetőségek ugyanannak az igének más módú, idejű vagy személyű alakjai, és a mondat
// jelzőszava vagy alanya kizárja őket, így mindig egyetlen jó válasz van.
// Szintek: 1 = három alak; 2 = négy alak; 3 = az alakot be kell gépelni (a zárójelben az ige és a személy áll).
import { PERSONS, VERBS, MOOD_ROWS, TENSE_ROWS } from "../lexicon/ragozas.js";
import { esc } from "../util.js";

const q = s => `<b>${esc(s)}</b>`;
const GENERIC = "Segít, ha a mondatot hangosan, mindegyik alakkal kimondod.";
const gap = (a, b) => `${esc(a)} <b>______</b>${b && !/^[.!?,]/.test(b) ? " " : ""}${esc(b)}`;
const typed = ans => ({ kind: "fields", labels: ["alak"], value: [ans], extraKeys: true });
const askTyped = row => `Írd be az ige megfelelő alakját!<br>${gap(row.a, row.b)} <i>(${esc(row.v)} – ${esc(PERSONS[row.p])})</i>`;

// Hibás alakok: a lista elemei az ige más alakjai; a jó alakkal azonos írásúak (pl. pihentek) kimaradnak
// A „must” alakok (az idő vagy a mód tévesztése) mindig bekerülnek, a többit a sorsolás adja
function options(rng, ans, bad, n, must = []) {
  const pool = [...new Set(bad.filter(x => x !== ans))], first = must.filter(x => pool.includes(x));
  const rest = pool.filter(x => !first.includes(x));
  return pool.length >= n ? rng.shuffle([ans, ...first, ...rng.sample(rest, n - first.length)]) : null;
}

const MOOD_NAME = { cond: "feltételes mód", imp: "felszólító mód" };
const MOOD_STEP = {
  cond: row => `A mondat óhajt fejez ki („${esc(row.a.split(" ")[0])}”), ezért feltételes módú alak kell: `,
  imp: row => `A mondat kérést, felszólítást fejez ki, ezért felszólító módú alak kell: `,
};

// 1) Mód: óhajtó (feltételes) vagy felszólító alak a mondatba
const modSub = { id: "mod", name: "Melyik alak illik a mondatba?", gen(rng, lvl) {
  const row = rng.pick(MOOD_ROWS), F = VERBS[row.v], ans = F[row.m][row.p];
  const hint = "Gondold végig, mit fejez ki a mondat eleje: óhajt, kérést vagy egyszerű állítást.";
  const help = row.m === "cond"
    ? [hint, "Az óhajt, a vágyat a feltételes mód mondja ki. A feltételes alak „-na, -ne, -nék, -nánk” jellegű végződésű.", "Próbáld ki mindegyik alakot a mondatban, és hallgasd meg, melyik hangzik jól.", GENERIC]
    : [hint, "A kérést, a felszólítást a felszólító mód mondja ki. A felszólító alak „-j” hanggal épül: „-jon, -jünk, -ják” jellegű.", "Próbáld ki mindegyik alakot a mondatban, és hallgasd meg, melyik hangzik jól.", GENERIC];
  const steps = [`${MOOD_STEP[row.m](row)}${q(ans)} (${esc(row.v)} – ${esc(PERSONS[row.p])}, ${MOOD_NAME[row.m]}).`];
  if (lvl >= 3) return { q: askTyped(row), ans: typed(ans), hint, help: [...help.slice(0, -1), `A szó <b>${esc(ans[0])}</b> betűvel kezdődik.`, GENERIC], steps };
  const other = row.m === "cond" ? "imp" : "cond";
  const bad = [F.ind[row.p], F[other][row.p], ...(lvl >= 2 ? [F.past[row.p]] : [])];
  const opts = options(rng, ans, bad, lvl >= 2 ? 3 : 2, [F.ind[row.p], F[other][row.p]]);
  if (!opts) throw new Error(`F10/mod: kevés hibás alak: ${row.v}`);
  return { q: `Melyik alak illik a mondatba?<br>${gap(row.a, row.b)}`, ans: { kind: "choice", options: opts, value: opts.indexOf(ans) }, hint, help, steps };
} };

// 2) Idő és személy: a jelzőszó adja az időt, az alany a személyt
const tenseSub = { id: "ido", name: "Melyik alak illik az időhöz és a személyhöz?", gen(rng, lvl) {
  const row = rng.pick(TENSE_ROWS), F = VERBS[row.v], ans = F[row.t][row.p];
  const timeWord = row.t === "past" ? "múlt" : "jelen";
  const hint = "Nézd meg, mikor történik a dolog (a mondat eleje megmondja), és ki csinálja (az alany).";
  const help = [hint, row.t === "past" ? "A „tegnap” múlt időt jelent, a múlt idejű alak „-t, -tam, -tál, -tunk” jellegű végződésű." : "A „most” jelen időt jelent: ami éppen történik.", "Nézd meg az alanyt: egyedül vagy többen vannak? Én, te, ő, mi, ti vagy ők?", GENERIC];
  const steps = [`${q(ans)}: ${esc(row.v)}, ${timeWord} idő, ${esc(PERSONS[row.p])}.`];
  if (lvl >= 3) return { q: askTyped(row), ans: typed(ans), hint, help: [...help.slice(0, -1), `A szó <b>${esc(ans[0])}</b> betűvel kezdődik.`, GENERIC], steps };
  const otherTense = F[row.t === "past" ? "ind" : "past"][row.p];
  const otherPersons = rng.shuffle(PERSONS.map((_, i) => i).filter(i => i !== row.p)).map(i => F[row.t][i]);
  const opts = options(rng, ans, [otherTense, ...otherPersons], lvl >= 2 ? 3 : 2, [otherTense]);
  if (!opts) throw new Error(`F10/ido: kevés hibás alak: ${row.v}`);
  return { q: `Melyik alak illik a mondatba?<br>${gap(row.a, row.b)}`, ans: { kind: "choice", options: opts, value: opts.indexOf(ans) }, hint, help, steps };
} };

export default { id: "F10", name: "Mondatkiegészítés alakkal", island: { name: "Alak-sziget", emoji: "✏️", color: "#f97316" }, subs: [modSub, tenseSub] };
