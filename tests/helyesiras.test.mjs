// F9 Javító-sziget: a szólista épsége és a generátorok
import assert from "node:assert/strict";
import { PAIRS, GOOD, VARIANTS } from "../js/pack/lexicon/helyesiras.js";
import { typeById, makeTask } from "../js/pack/types/index.js";
import { makeRng, plain } from "../js/pack/util.js";
import { checkAnswer } from "../js/pack/check.js";

let n = 0; const t = (name, fn) => { fn(); n++; };
const T = typeById("F9");

t("a szólista épsége: a hibás és helyes alak különbözik, nincs ismétlődés, a helyes szó nem hibás", () => {
  const all = [...PAIRS.flatMap(p => [p.bad, p.good]), ...GOOD, ...VARIANTS.flatMap(v => [v.good, ...v.bad])];
  for (const p of PAIRS) assert.notEqual(p.bad, p.good);
  assert.equal(new Set(PAIRS.map(p => p.bad)).size, PAIRS.length);
  assert.equal(new Set(GOOD).size, GOOD.length);
  for (const g of GOOD) assert.ok(!PAIRS.some(p => p.bad === g), `${g}: hibás is, helyes is`);
  for (const v of VARIANTS) assert.ok(v.bad.length >= 2 && !v.bad.includes(v.good));
  assert.ok(all.every(w => w === w.normalize("NFC")), "nem NFC alak");
});

t("200+ minta minden altípusra és szintre: a megoldás jó, a hibás nem, a súgó nem árulja el", () => {
  for (const S of T.subs) for (let lvl = 1; lvl <= 3; lvl++) for (let i = 0; i < 200; i++) {
    const task = makeTask(T, S.id, lvl, makeRng(i * 23 + lvl)), A = task.ans;
    assert.equal(checkAnswer(A, A.value).ok, true, `${S.id} L${lvl}: a megoldás nem jó`);
    if (A.kind === "choice") {
      assert.equal(new Set(A.options).size, A.options.length);
      assert.equal(checkAnswer(A, (A.value + 1) % A.options.length).ok, false);
    } else {
      assert.equal(checkAnswer(A, ["x"]).ok, false);
      const bad = PAIRS.find(p => p.good === A.value[0]);
      if (bad) assert.equal(checkAnswer(A, [bad.bad]).ok, false, "a hibás alak nem fogadható el");
    }
    const ans = A.kind === "fields" ? A.value[0] : A.options[A.value];
    for (const h of (task.help || []).slice(0, Math.max(1, task.help.length - (A.kind === "fields" ? 2 : 1))))
      assert.ok(!new RegExp(`(^|[^\\p{L}])${ans}([^\\p{L}]|$)`, "iu").test(plain(h)), `${S.id}: a súgó elárulja: ${ans}`);
  }
});

console.log(`helyesiras.test: ${n} csoport rendben`);
