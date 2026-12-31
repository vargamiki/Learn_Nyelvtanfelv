// F6 Betűfoltozó-sziget: a szólista épsége és a generátorok
import assert from "node:assert/strict";
import { JLY, VOWEL, CONSONANT, PAIRS } from "../js/pack/lexicon/hianyzo-betu.js";
import { synOf, antOf, WORDS } from "../js/pack/lexicon/rokon.js";
import { pattern } from "../js/pack/types/f6_betu.js";
import { typeById, makeTask } from "../js/pack/types/index.js";
import { makeRng, plain } from "../js/pack/util.js";
import { checkAnswer } from "../js/pack/check.js";

let n = 0; const t = (name, fn) => { fn(); n++; };
const T = typeById("F6"), LISTS = [JLY, VOWEL, CONSONANT], ALL = LISTS.flat();
const LONG = { i: "í", o: "ó", ö: "ő", u: "ú", ü: "ű" };
const has = (text, word) => new RegExp(`(^|[^\\p{L}])${word}([^\\p{L}]|$)`, "iu").test(text);

t("a szólista épsége: NFC, nincs ismétlődés, a két lehetőség egymás párja, a jelentés nem árulja el a szót", () => {
  for (const L of LISTS) assert.equal(new Set(L.map(r => r.word)).size, L.length);
  for (const r of ALL) {
    for (const s of [r.word, r.def]) assert.ok(s && s === s.normalize("NFC") && s.trim() === s, r.word);
    assert.notEqual(r.gap, r.bad);
    assert.ok(!r.def.toLowerCase().includes(r.word.slice(0, 4)), `${r.word}: a jelentés tartalmazza a szó elejét`);
  }
  for (const r of JLY) assert.deepEqual([r.gap, r.bad].sort(), ["j", "ly"]);
  for (const r of VOWEL) assert.ok(LONG[r.gap] === r.bad || LONG[r.bad] === r.gap, r.word);
  for (const r of CONSONANT) { const [s, l] = [r.gap, r.bad].sort((a, b) => a.length - b.length); assert.equal(l, s[0] + s, r.word); }
});

t("a szópárok: a hibás lehetőség nem illik a vonalakra, és a szótár más megoldása sem", () => {
  assert.equal(new Set(PAIRS.map(p => p.word)).size, PAIRS.length);
  assert.equal(new Set(PAIRS.map(p => pattern(p.word))).size, PAIRS.length, "két szónak azonos a mintája");
  assert.equal(pattern("sekély"), "_ e _ é _ _"); // mint a 2026/2 lapon
  assert.equal(pattern("ordít", 1), "o r _ í _");
  for (const p of PAIRS) if (WORDS.includes(p.cue)) for (const w of p.rel === "syn" ? synOf(p.cue) : antOf(p.cue))
    assert.ok(w === p.word || p.alt.includes(w) || pattern(w) !== pattern(p.word), `${p.cue}: ${w} is illik`);
});

t("200 minta minden altípusra és szintre: a megoldás jó, a hibás nem, a súgó nem árulja el", () => {
  for (const S of T.subs) for (let lvl = 1; lvl <= 3; lvl++) for (let i = 0; i < 200; i++) {
    const task = makeTask(T, S.id, lvl, makeRng(i * 29 + lvl)), A = task.ans, id = `${S.id} L${lvl}`;
    assert.equal(A.kind, lvl === 1 ? "choice" : "fields", id);
    assert.equal(checkAnswer(A, A.value).ok, true, id);
    const words = [...plain(task.steps[0]).matchAll(/\p{L}+/gu)].map(m => m[0]).filter(w => ALL.some(r => r.word === w) || PAIRS.some(p => p.word === w));
    assert.ok(words.length, id);
    if (A.kind === "choice") {
      assert.equal(A.options.length, S.id === "szopar" ? 3 : 2);
      assert.equal(new Set(A.options).size, A.options.length);
      assert.ok(A.value >= 0);
      for (let k = 0; k < A.options.length; k++) assert.equal(checkAnswer(A, k).ok, k === A.value);
    } else {
      assert.equal(checkAnswer(A, A.value.map(() => "x")).ok, false);
      assert.equal(A.labels.length, A.value.length);
    }
    if (S.id !== "szopar" && lvl === 2) {
      assert.equal(A.value.length, 3);
      assert.equal(new Set(A.labels).size, 3, "ismétlődő szó");
      assert.equal(checkAnswer(A, A.alts.map(a => a[0])).ok, true, "a teljes szó is jó");
      const rows = A.alts.map(([w], k) => LISTS.find(L => L.some(r => r.word === w && r.gap === A.value[k])).find(r => r.word === w));
      rows.forEach((r, k) => assert.equal(checkAnswer(A, A.value.map((v, j) => j === k ? r.bad : v)).ok, false, `${r.word}: a hibás betű átment`));
    }
    const shown = plain(task.q), help = task.help.map(plain).join(" ");
    for (const w of S.id === "szopar" ? A.kind === "choice" ? [A.options[A.value]] : A.value : words)
      assert.ok(!has(shown, w) && !has(help, w), `${id}: a feladat vagy a súgó elárulja: ${w}`);
  }
});

t("a szópárnál a közeli jelentésű szó nem hibás lehetőség", () => {
  for (let i = 0; i < 500; i++) {
    const task = makeTask(T, "szopar", 1, makeRng(i)), p = PAIRS.find(x => x.word === task.ans.options[task.ans.value]);
    for (const w of p.not) assert.ok(!task.ans.options.includes(w), `${p.cue}: ${w}`);
  }
});

t("a „tunya” is jó a szorgalmas ellentétének, de csak ha a kezdőbetű nem látszik", () => {
  for (const lvl of [2, 3]) {
    const task = [...Array(500).keys()].map(i => makeTask(T, "szopar", lvl, makeRng(i))).find(x => x.ans.value[0] === "lusta");
    assert.equal(checkAnswer(task.ans, ["tunya"]).ok, lvl === 3);
  }
});

console.log(`betu.test: ${n} csoport rendben`);
