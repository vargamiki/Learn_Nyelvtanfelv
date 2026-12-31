// F11 Szókovács-sziget: a szólista épsége és a generátorok
import assert from "node:assert/strict";
import { SCRAMBLE, ANAGRAMS, SYLLABLE_GROUPS, CHAINS, DIGRAPH_CHAINS } from "../js/pack/lexicon/szoalkotas.js";
import { sameTiles, formable, differsAt, toDigraph } from "../js/pack/types/f11_szoalkotas.js";
import { letters } from "../js/pack/abc.js";
import { hyphenate } from "../js/pack/hyphen.js";
import { typeById, makeTask, subsFor } from "../js/pack/types/index.js";
import { makeRng, plain } from "../js/pack/util.js";
import { checkAnswer } from "../js/pack/check.js";

let n = 0; const t = (name, fn) => { fn(); n++; };
const T = typeById("F11"), SEEDS = 200;
const has = (text, word) => new RegExp(`(^|[^\\p{L}])${word}([^\\p{L}]|$)`, "iu").test(text);
const tilesOf = task => [...task.q.matchAll(/<span class="chip"[^>]*>([^<]+)<\/span>/g)].map(m => m[1]);
const each = (sub, fn) => { const S = T.subs.find(s => s.id === sub); for (let lvl = 1; lvl <= (S.maxLvl || 3); lvl++) for (let i = 0; i < SEEDS; i++) fn(makeTask(T, sub, lvl, makeRng(i * 29 + lvl)), lvl); };

t("a szólista épsége", () => {
  const words = [...SCRAMBLE.flatMap(r => [r.word, r.def]), ...ANAGRAMS.flatMap(r => [r.a, r.b, r.def, ...r.alt]), ...SYLLABLE_GROUPS.flatMap(g => g.w), ...CHAINS.flatMap(r => [...r.w, ...r.bad]), ...DIGRAPH_CHAINS.flatMap(r => [r.from, ...r.good, ...r.bad])];
  assert.ok(words.every(w => w && w === w.normalize("NFC") && w.trim() === w));
  assert.equal(new Set(SCRAMBLE.map(r => r.word)).size, SCRAMBLE.length);
  for (const r of SCRAMBLE) {
    assert.equal(letters(r.word).filter(l => l === "j" || l === "ly").length, 1, `${r.word}: pontosan egy j vagy ly kell`);
    assert.ok(!r.def.toLowerCase().includes(r.word.slice(0, 4)), `${r.word}: a jelentés elárulja`);
  }
  for (const r of ANAGRAMS) for (const w of [r.b, ...r.alt]) { assert.ok(sameTiles(r.a, w), `${r.a} – ${w}`); assert.ok(!has(r.def, w)); }
  const syl = SYLLABLE_GROUPS.flatMap(g => g.w);
  assert.equal(new Set(syl).size, syl.length);
  for (const w of syl) assert.equal(hyphenate(w).join(""), w);
});

t("a szólánc: a jó szavak tartják a szabályt, a hibás lehetőségek bizonyíthatóan sértik", () => {
  for (const r of CHAINS) {
    for (const a of r.w) for (const b of r.w) if (a !== b) assert.ok(differsAt(a, b, r.at), `${a} – ${b}`);
    for (const b of r.bad) for (const a of r.w) assert.ok(!differsAt(a, b, r.at) && a !== b, `${b} illik a sorba: ${a}`);
  }
  for (const r of DIGRAPH_CHAINS) {
    for (const w of r.good) assert.ok(toDigraph(r.from, w), `${r.from} – ${w}`);
    for (const w of r.bad) assert.ok(!toDigraph(r.from, w), `${w} is jó lenne`);
  }
  assert.ok(!subsFor(T, 3).some(s => s.id === "lanc"), "a szólánc csak választós, a 3. szinten nincs");
});

t(`${SEEDS} minta: a megoldás jó, a hibás nem, a feladat és a súgó nem árulja el`, () => {
  for (const S of T.subs) each(S.id, (task, lvl) => {
    const A = task.ans, id = `${S.id} L${lvl}`;
    assert.equal(checkAnswer(A, A.value).ok, true, id);
    assert.equal(A.kind, S.id !== "szotagok" && (lvl === 1 || S.id === "lanc") ? "choice" : "fields", id);
    if (A.kind === "choice") {
      assert.equal(A.options.length, S.id === "lanc" && lvl === 2 ? 4 : 3, id);
      assert.equal(new Set(A.options).size, A.options.length, id);
      for (let k = 0; k < A.options.length; k++) assert.equal(checkAnswer(A, k).ok, k === A.value);
    } else {
      assert.equal(checkAnswer(A, A.value.map(() => "x")).ok, false);
      if (A.value.length > 1) assert.equal(checkAnswer(A, A.value.slice().reverse()).ok, false, "a két mező nem cserélhető fel");
    }
    const text = `${plain(task.q)} ${task.help.map(plain).join(" ")}`;
    for (const w of A.kind === "choice" ? [A.options[A.value]] : A.value) assert.ok(!has(text, w), `${id}: elárulja: ${w}`);
  });
});

t("betűkeverék: a darabok pontosan a szó betűi, a 3. szinten a j vagy ly nélkül; egyetlen lehetőség rakható ki", () => {
  each("betukeverek", (task, lvl) => {
    const A = task.ans, w = lvl === 1 ? A.options[A.value] : A.value[0], tiles = tilesOf(task);
    assert.deepEqual(tiles.slice().sort(), letters(w).filter(l => lvl < 3 || (l !== "j" && l !== "ly")).sort());
    assert.notEqual(tiles.join(""), w);
    if (lvl === 1) assert.equal(A.options.filter(o => sameTiles(o, w)).length, 1);
  });
});

t("szópár: a kulcs másik szava is jó, és nem lehet hibás lehetőség", () => {
  each("szopar", (task, lvl) => {
    const A = task.ans, b = lvl === 1 ? A.options[A.value] : A.value.at(-1), r = ANAGRAMS.find(x => x.b === b);
    if (lvl === 1) assert.equal(A.options.filter(o => sameTiles(o, r.a)).length, 1);
    else for (const w of r.alt) assert.equal(checkAnswer(A, [...A.value.slice(0, -1), w]).ok, true, w);
    if (lvl === 3) assert.ok(sameTiles(tilesOf(task).join(""), r.a));
  });
});

t("szótagok: a csoportból csak a megoldás rakható ki", () => {
  each("szotagok", (task, lvl) => {
    const A = task.ans, bank = tilesOf(task);
    assert.equal(bank.length, A.value.flatMap(hyphenate).length + (lvl === 2 ? 2 : 0));
    A.value.forEach((w, k) => {
      const g = SYLLABLE_GROUPS.find(x => x.w.includes(w));
      assert.ok(A.labels[k].startsWith(g.ask));
      assert.deepEqual(formable(g.w, bank), [w]);
    });
  });
});

console.log(`szoalkotas.test: ${n} csoport rendben`);
