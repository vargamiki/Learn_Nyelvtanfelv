// F7 Összetét-sziget: a szólista épsége és a generátorok
import assert from "node:assert/strict";
import { LINKS, FILL, ANIMAL_ROWS, ANIMALS, SYLLABLES } from "../js/pack/lexicon/osszetett.js";
import { typeById, makeTask } from "../js/pack/types/index.js";
import { makeRng, plain } from "../js/pack/util.js";
import { checkAnswer } from "../js/pack/check.js";

let n = 0; const t = (name, fn) => { fn(); n++; };
const T = typeById("F7");

t("a szólista épsége: nincs ismétlődés, a hibás lehetőségek nem a megoldások", () => {
  const all = [...LINKS.flatMap(r => [r.a, r.w, r.b, ...r.alt]), ...FILL, ...ANIMAL_ROWS.flatMap(r => [r.pre, ...r.w]), ...ANIMALS, ...SYLLABLES.flatMap(s => s.parts)];
  assert.ok(all.every(w => w === w.normalize("NFC") && w.trim() === w && w.length > 0), "nem NFC vagy üres szó");
  assert.equal(new Set(LINKS.map(r => r.a + r.w + r.b)).size, LINKS.length);
  assert.equal(new Set(SYLLABLES.map(s => s.word)).size, SYLLABLES.length);
  assert.equal(new Set([...FILL, ...ANIMALS]).size, FILL.length + ANIMALS.length);
  for (const r of LINKS) assert.ok(!FILL.includes(r.w) && !r.alt.includes(r.w), `${r.w}: a megoldás hibás lehetőség is`);
  const linkWords = new Set(LINKS.flatMap(r => [r.a, r.w, r.b, ...r.alt]));
  for (const f of FILL) assert.ok(!linkWords.has(f), `${f}: hibás lehetőség, de a lapokon szerepel`);
  for (const r of ANIMAL_ROWS) { assert.ok(!ANIMALS.includes(r.pre)); assert.ok(r.w.length >= 1 && (r.def || r.w.length >= 2), `${r.pre}: egy szóhoz meghatározás kell`); }
  for (const s of SYLLABLES) assert.equal(s.parts.length, 4);
});

t("200+ minta minden altípusra és szintre: a megoldás jó, a hibás nem, a súgó nem árulja el", () => {
  for (const S of T.subs) for (let lvl = 1; lvl <= 3; lvl++) for (let i = 0; i < 200; i++) {
    const task = makeTask(T, S.id, lvl, makeRng(i * 29 + lvl)), A = task.ans;
    assert.equal(checkAnswer(A, A.value).ok, true, `${S.id} L${lvl}: a megoldás nem jó`);
    if (A.kind === "choice") {
      assert.equal(new Set(A.options).size, A.options.length);
      assert.equal(A.options.length, S.id === "szotag" ? 0 : lvl === 1 ? 3 : 4);
      assert.equal(checkAnswer(A, (A.value + 1) % A.options.length).ok, false);
    } else {
      assert.equal(checkAnswer(A, A.value.map(() => "x")).ok, false);
      assert.equal(lvl, S.id === "szotag" ? lvl : 3, `${S.id}: gépelés csak a 3. szinten`);
      if (S.id === "szotag") assert.equal(checkAnswer(A, [A.value[1], A.value[0]]).ok, false, "a szótagok sorrendje számít");
      for (const alt of A.alts?.[0] || []) assert.equal(checkAnswer(A, [alt]).ok, true);
    }
    const ans = A.kind === "fields" ? A.value[0] : A.options[A.value];
    for (const h of (task.help || []).slice(0, Math.max(1, task.help.length - (A.kind === "fields" ? 2 : 1))))
      assert.ok(!new RegExp(`(^|[^\\p{L}])${ans}([^\\p{L}]|$)`, "iu").test(plain(h)), `${S.id}: a súgó elárulja: ${ans}`);
  }
});

t("a szótag-feladat szóbankja tartalmazza a megoldást, és nincs ismétlődő szótag", () => {
  for (let lvl = 1; lvl <= 2; lvl++) for (let i = 0; i < 200; i++) {
    const task = makeTask(T, "szotag", lvl, makeRng(i + 7)), bank = [...task.q.matchAll(/<span class="chip"[^>]*>([^<]+)<\/span>/g)].map(m => m[1]);
    assert.equal(bank.length, lvl === 1 ? 4 : 6);
    assert.equal(new Set(bank).size, bank.length);
    for (const v of task.ans.value) assert.ok(bank.includes(v));
  }
});

console.log(`osszetett.test: ${n} csoport rendben`);
