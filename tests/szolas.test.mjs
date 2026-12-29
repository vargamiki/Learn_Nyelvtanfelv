// F3 Szólás-sziget: a szólista épsége és a generátorok
import assert from "node:assert/strict";
import { SZOLASOK, ITEMS, GAPPED, MEANT } from "../js/pack/lexicon/szolasok.js";
import { typeById, makeTask } from "../js/pack/types/index.js";
import { makeRng, plain } from "../js/pack/util.js";
import { checkAnswer, correctText } from "../js/pack/check.js";
import { maskAnswer } from "../js/pack/helpmask.js";

let n = 0; const t = (name, fn) => { fn(); n++; };
const T = typeById("F3");

t("a szólista tételei rendben vannak", () => {
  const fulls = new Set();
  for (const e of SZOLASOK) {
    assert.ok((e.t.match(/\{/g) || []).length <= 1, `${e.t}: legfeljebb egy kihagyott szó`);
    const p = ITEMS[SZOLASOK.indexOf(e)];
    assert.ok(!fulls.has(p.full), `${p.full}: kétszer szerepel`); fulls.add(p.full);
    if (p.word) {
      assert.equal(new Set([p.word, ...p.x]).size, p.x.length + 1, `${p.full}: a hibás szavak ismétlődnek vagy egyeznek a jóval`);
      assert.ok(p.x.length >= 3, `${p.full}: legalább 3 hibás szó kell`);
    }
  }
  assert.ok(GAPPED.length >= 30 && MEANT.length >= 30, "kevés a tétel");
  assert.equal(new Set(MEANT.map(e => e.m)).size, MEANT.length, "két szólásnak azonos a jelentése");
});

t("200+ minta minden altípusra és szintre: a megoldás jó, a hibás válasz nem, a súgó nem árulja el", () => {
  for (const S of T.subs) for (let lvl = 1; lvl <= 3; lvl++) {
    if ((S.minLvl || 1) > lvl) continue;
    for (let i = 0; i < 200; i++) {
      const task = makeTask(T, S.id, lvl, makeRng(i * 13 + lvl));
      const A = task.ans, sol = A.kind === "choice" ? A.value : A.value;
      assert.equal(checkAnswer(A, sol).ok, true, `${S.id} L${lvl}: a megoldás nem jó`);
      if (A.kind === "choice") {
        assert.equal(new Set(A.options).size, A.options.length, `${S.id}: ismétlődő válaszlehetőség`);
        assert.equal(checkAnswer(A, (A.value + 1) % A.options.length).ok, false);
      } else {
        assert.equal(checkAnswer(A, A.value.map(() => "x")).ok, false);
        assert.equal(new Set(A.value).size, A.value.length, `${S.id}: ismétlődő szó a szóbankban`);
      }
      // a súgó (a keret által mutatott rész) nem tartalmazhatja a kitakart választ
      const words = A.kind === "fields" ? A.value : [A.options[A.value]];
      for (const h of (task.help || []).slice(0, Math.max(1, task.help.length - (A.kind === "fields" ? 2 : 1)))) {
        for (const w of words) assert.ok(!new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, "iu").test(plain(h)), `${S.id}: a súgó elárulja: ${w} ← ${plain(h)}`);
      }
    }
  }
});

t("ékezet számít, kis-nagybetű és szóköz nem", () => {
  const A = { kind: "fields", labels: ["x"], value: ["szőlő"] };
  assert.equal(checkAnswer(A, ["  Szőlő "]).ok, true);
  assert.equal(checkAnswer(A, ["szolo"]).ok, false);
});

t("a szóbank szavai egyszer szerepelnek, és minden mezőnek saját szava van", () => {
  for (let i = 0; i < 100; i++) {
    const task = makeTask(T, "bank", 3, makeRng(i + 1));
    assert.equal(task.ans.value.length, 4);
    for (const w of task.ans.value) assert.ok(task.q.includes(`>${w}<`), `${w}: nincs a szóbankban`);
  }
});

console.log(`szolas.test: ${n} csoport rendben`);
