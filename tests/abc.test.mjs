// A magyar betűrend, a szólista és az F8 generátorok tesztje
import assert from "node:assert/strict";
import { letters, abcCompare, abcSort, abcKey, lead, isTrap, splitSort } from "../js/pack/abc.js";
import { ABC_POOLS, TIES } from "../js/pack/lexicon/abc-szavak.js";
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
t("a helyesírási szabályzat (AkH. 12., 14. pont) példasorai", () => {
  for (const row of ["cudar cukor cuppant csalit csata", "ír Irak iram Irán írandó iránt író iroda irónia", "Eger egér egyfelé egyféle elöl elől",
    "kerek kerék keres kérés koros kóros", "szel szél szeles széles szüret szűret", "lom lomb lombik Lontay lovagol",
    "kas Kasmír Kassák kastély kasza kaszinó kassza kaszt", "mennek mennének menü menza meny Menyhért mennybolt mennyi",
    "nagy naggyá nagygyakorlat naggyal nagyít nagyobb nagyol nagyoll"]) {
    const words = row.split(" ");
    assert.deepEqual(abcSort(words.slice().reverse()), words);
  }
});
t("csapda: a sorrend megfordulna, ha az á külön betű volna", () => {
  assert.ok(isTrap("Ábel", "András") && isTrap("András", "Ábel"));
  assert.ok(!isTrap("Anna", "Áron") && !isTrap("kar", "kár") && !isTrap("sas", "szamár"));
  assert.deepEqual(splitSort(["Ábel", "András"]), ["András", "Ábel"]);
});
t("a TIES párjai csak ékezetben különböznek, és a rövid áll elöl", () => {
  for (const [a, b] of TIES) { assert.equal(abcKey(a), abcKey(b)); assert.deepEqual(abcSort([b, a]), [a, b]); }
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
t("F8: két feladat van: hat személynévből három a helyére húzva, és öt szó sorba rakása", () => {
  const T = typeById("F8"), names = new Set(ABC_POOLS.names.words);
  assert.deepEqual(T.subs.map(s => s.id), ["nth", "after"]);
  for (const lvl of [1, 2, 3]) for (let seed = 1; seed <= 200; seed++) {
    const o = makeTask(T, "after", lvl, makeRng(seed)).ans;
    assert.equal(o.kind, "order"); assert.equal(o.value.length, 5);
    const { ans } = makeTask(T, "nth", lvl, makeRng(seed)), shown = ans.options, sorted = abcSort(shown), wrong = splitSort(shown);
    assert.equal(ans.kind, "order"); assert.equal(ans.value.length, 3);
    assert.equal(shown.length, 6); assert.ok(shown.every(x => names.has(x)), `nem személynév: ${shown}`);
    assert.ok(ans.labels.some(l => sorted[parseInt(l, 10) - 1] !== wrong[parseInt(l, 10) - 1]), "a kérdezett helyeken nem számít az a–á szabály");
    assert.deepEqual(ans.value, ans.labels.map(l => sorted[parseInt(l, 10) - 1]));
  }
});
t("F8: minden szinten kell az a–á szabály, és a szintek nehezednek", () => {
  const T = typeById("F8"), first = w => lead(w, 1);
  const traps = ws => ws.flatMap((a, i) => ws.slice(i + 1).filter(b => first(a) === first(b) && isTrap(a, b)).map(() => first(a)));
  let ties = 0;
  for (const sub of ["after", "nth"]) for (let seed = 1; seed <= 300; seed++) {
    const [a, b, c] = [1, 2, 3].map(lvl => makeTask(T, sub, lvl, makeRng(seed)).ans.options);
    assert.equal(traps(a).length, 1, `1. szint: ${a}`); assert.equal(new Set(a.map(first)).size, a.length - 1);
    assert.equal(new Set(traps(b)).size, 2, `2. szint: ${b}`);
    assert.ok(traps(c).length >= 1 && c.some(x => c.filter(y => lead(y, 2) === lead(x, 2)).length >= 3), `3. szint: ${c}`);
    const tie = new Set(c.map(abcKey)).size < c.length;
    if (tie) { ties++; assert.equal(sub, "after"); }
  }
  assert.ok(ties > 10, "a 3. szinten legyen csak ékezetben különböző pár is");
});
t("F8: a súgó az ökölszabállyal kezd, a magyarázat megmondja, melyik betű dönt", () => {
  const T = typeById("F8");
  for (const lvl of [1, 2, 3]) for (let seed = 1; seed <= 200; seed++) {
    const t = makeTask(T, "after", lvl, makeRng(seed));
    assert.match(t.help[0], /hosszúsága nem számít/);
    assert.ok(t.steps.some(s => /betű dönt|rövidebb szó|csak a magánhangzó/.test(s)));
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
