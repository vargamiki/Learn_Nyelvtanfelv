// A magyar betűrend, a szólista és az F8 generátorok tesztje
import assert from "node:assert/strict";
import { letters, abcCompare, abcSort, abcKey, lead } from "../js/pack/abc.js";
import { ABC_POOLS } from "../js/pack/lexicon/abc-szavak.js";
import { TYPES, makeTask, subsFor, typeById } from "../js/pack/types/index.js";
import { makeRng } from "../js/pack/util.js";
import { checkAnswer, correctText } from "../js/pack/check.js";

let n = 0; const t = (name, fn) => { fn(); n++; };

t("kétjegyű betűk egy betűnek számítanak", () => {
  assert.deepEqual(letters("Szabolcs"), ["sz", "a", "b", "o", "l", "cs"]);
  assert.deepEqual(letters("vissza"), ["v", "i", "sz", "sz", "a"]);
  assert.deepEqual(letters("Gyöngyi"), ["gy", "ö", "n", "gy", "i"]);
  assert.deepEqual(letters("dzsungel"), ["dzs", "u", "n", "g", "e", "l"]);
});
t("a 2026-os lap sorrendje (Sára < Szabolcs, Ábel < András)", () => {
  assert.deepEqual(abcSort(["Sára", "Tamás", "Zita", "Ábel", "Szabolcs", "András"]), ["Ábel", "András", "Sára", "Szabolcs", "Tamás", "Zita"]);
  assert.deepEqual(abcSort(["Róbert", "Renáta", "Rezső", "Roland", "Réka", "Regina"]), ["Regina", "Renáta", "Réka", "Rezső", "Roland", "Róbert"].sort(abcCompare));
});
t("a kétjegyű betű a párja után jön (c < cs < d, s < sz, g < gy)", () => {
  assert.ok(abcCompare("cukor", "csiga") < 0 && abcCompare("csiga", "dió") < 0);
  assert.ok(abcCompare("sas", "szamár") < 0 && abcCompare("szamár", "tehén") < 0);
  assert.ok(abcCompare("gém", "gyík") < 0 && abcCompare("gyík", "hangya") < 0);
  assert.ok(abcCompare("zebra", "zsiráf") < 0);
});
t("az ékezet csak holtversenynél dönt", () => {
  assert.ok(abcCompare("ár", "bár") < 0);       // á ugyanaz, mint a
  assert.ok(abcCompare("tűz", "túra") > 0);     // ú = u, ű = ü: a harmadik betű (r < z) dönt
  assert.equal(abcCompare("egér", "egér"), 0);
});
t("a szólistákban nincs két csak ékezetben különböző szó, és nincs ismétlés", () => {
  for (const [id, P] of Object.entries(ABC_POOLS)) {
    const keys = P.words.map(abcKey);
    assert.equal(new Set(keys).size, keys.length, `${id}: azonos betűrendi kulcs`);
    assert.ok(P.words.length >= 25, `${id}: túl rövid lista`);
  }
});
t("F8: minden altípus minden szinten 300 mintát ad, a megoldás a saját ellenőrzőn át jó", () => {
  const T = typeById("F8"); let count = 0;
  for (const lvl of [1, 2, 3]) for (const S of subsFor(T, lvl)) for (let seed = 1; seed <= 300; seed++) {
    const task = makeTask(T, S.id, lvl, makeRng(seed)), A = task.ans;
    assert.ok(task.q && task.hint && task.help.length >= 2 && task.steps.length, `${S.id} L${lvl}: hiányos mezők`);
    assert.ok(checkAnswer(A, A.value.slice()).ok, `${S.id} L${lvl} #${seed}: a megoldás nem jó`);
    if (A.kind === "order") assert.equal(new Set(A.options).size, A.options.length, "ismétlődő szó");
    assert.ok(!checkAnswer(A, A.value.map((v, i) => i === 0 ? v + "x" : v)).ok, "rossz mezőt elfogadott");
    assert.deepEqual(checkAnswer(A, A.value.map((v, i) => i === 0 ? "" : v)).parts?.[0], false);
    count++;
  }
  assert.equal(count, 2 * 3 * 300);
});
t("F8: két feladat van: hat személynévből három leírása, és öt szó sorba rakása", () => {
  const T = typeById("F8"), names = new Set(ABC_POOLS.names.words);
  assert.deepEqual(T.subs.map(s => s.id), ["nth", "after"]);
  for (const lvl of [1, 2, 3]) for (let seed = 1; seed <= 200; seed++) {
    const o = makeTask(T, "after", lvl, makeRng(seed)).ans;
    assert.equal(o.kind, "order"); assert.equal(o.value.length, 5);
    const { q, ans } = makeTask(T, "nth", lvl, makeRng(seed));
    const shown = [...q.matchAll(/<span class="chip"[^>]*>([^<]+)</g)].map(m => m[1]), sorted = abcSort(shown);
    assert.equal(shown.length, 6); assert.ok(shown.every(x => names.has(x)), `nem személynév: ${shown}`);
    assert.deepEqual(ans.value, ans.labels.map(l => sorted[parseInt(l, 10) - 1]));
  }
});
t("F8: a szint tényleg a megfelelő betűnél dönt", () => {
  const T = typeById("F8");
  for (let seed = 1; seed <= 200; seed++) {
    const a = makeTask(T, "after", 1, makeRng(seed)).ans.options;
    assert.equal(new Set(a.map(w => lead(w, 1))).size, a.length, "1. szint: azonos kezdőbetű");
    const b = makeTask(T, "after", 2, makeRng(seed)).ans.options;
    assert.ok(new Set(b.map(w => lead(w, 1))).size < b.length, "2. szint: nincs azonos kezdőbetű");
    const c = makeTask(T, "after", 3, makeRng(seed)).ans.options;
    assert.ok(new Set(c.map(w => lead(w, 2))).size < c.length, "3. szint: az első két betű nem azonos");
  }
});
t("ugyanabból a magból ugyanaz a feladat (ismétlő kör)", () => {
  const T = typeById("F8");
  assert.deepEqual(makeTask(T, "after", 2, makeRng(42)), makeTask(T, "after", 2, makeRng(42)));
});
t("a fields ellenőrző: ékezet számít, kisbetű/szóköz nem", () => {
  const A = { kind: "fields", value: ["Ábel", "Szabolcs"] };
  assert.ok(checkAnswer(A, ["  ábel", "SZABOLCS "]).ok);
  assert.ok(!checkAnswer(A, ["Abel", "Szabolcs"]).ok);
  assert.deepEqual(checkAnswer(A, ["Abel", "Szabolcs"]).parts, [false, true]);
  assert.ok(!checkAnswer(A, ["Ábel", ""]).ok);
  assert.ok(checkAnswer(A, ["Ábel", "x"], { valid: (i, s) => i === 1 && s === "x" }).ok); // szótáras elfogadás
  assert.equal(correctText(A), "Ábel, Szabolcs");
});
console.log(`abc.test: ${n} teszt rendben`);
