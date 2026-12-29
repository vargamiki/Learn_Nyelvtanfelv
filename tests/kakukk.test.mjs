// F13 Kakukktojás-sziget: a kategóriák épsége és a generátorok
import assert from "node:assert/strict";
import { CATEGORIES, CAT_ROWS, SYN_ROWS } from "../js/pack/lexicon/kategoriak.js";
import { typeById, makeTask } from "../js/pack/types/index.js";
import { makeRng, plain } from "../js/pack/util.js";
import { checkAnswer } from "../js/pack/check.js";

let n = 0; const t = (name, fn) => { fn(); n++; };
const T = typeById("F13");
const catOf = w => CATEGORIES.filter(c => c.w.includes(w));

t("minden szó egy kategóriában van, a kategóriákban elég szó van", () => {
  const seen = new Map();
  for (const c of CATEGORIES) {
    assert.ok(c.w.length >= 6, `${c.n}: kevés szó`);
    assert.equal(new Set(c.w).size, c.w.length, `${c.n}: ismétlődő szó`);
    for (const w of c.w) { assert.ok(!seen.has(w), `${w}: két kategóriában (${seen.get(w)}, ${c.n})`); seen.set(w, c.n); }
  }
  assert.ok(new Set(CATEGORIES.map(c => c.g)).size >= 4);
  for (const r of CAT_ROWS) { const c = CATEGORIES.find(c => c.n === r.n); assert.ok(c && r.w.every(w => c.w.includes(w)), `${r.n}: a sor szavai nincsenek a kategóriában`); assert.ok(!c.w.includes(r.odd), `${r.odd}: a kategóriába tartozik`); }
  for (const r of SYN_ROWS) { assert.ok(r.w.length >= 3 && !r.w.includes(r.odd)); assert.equal(new Set([...r.w, r.odd]).size, r.w.length + 1, `${r.odd}: ismétlődő szó`); }
});

t("200+ minta minden altípusra és szintre: a megoldás jó, a hibás nem, a súgó nem árulja el", () => {
  for (const S of T.subs) for (let lvl = 1; lvl <= 3; lvl++) {
    for (let i = 0; i < 200; i++) {
      const task = makeTask(T, S.id, lvl, makeRng(i * 19 + lvl)), A = task.ans;
      assert.equal(checkAnswer(A, A.value).ok, true, `${S.id} L${lvl}: a megoldás nem jó`);
      const words = A.kind === "choice" ? A.options : plain(task.q).replace(/^.*!\s*/, "").split(" ");
      if (A.kind === "choice") {
        assert.equal(A.options.length, 4); assert.equal(new Set(A.options).size, 4);
        assert.equal(checkAnswer(A, (A.value + 1) % 4).ok, false);
      } else assert.equal(checkAnswer(A, ["x"]).ok, false);
      const odd = A.kind === "choice" ? A.options[A.value] : A.value[0];
      const all = A.kind === "choice" ? A.options : [odd, ...task.steps.join(" ").match(/<b>[^<]+<\/b>/g).map(s => s.replace(/<\/?b>/g, "")).filter(x => x !== odd)];
      const rest = all.filter(w => w !== odd);
      if (S.id === "cat") {
        const row = CAT_ROWS.find(r => r.odd === odd && rest.every(w => CATEGORIES.find(c => c.n === r.n).w.includes(w)));
        if (row) assert.ok(true);
        else {
          const cs = rest.map(w => catOf(w)[0]);
          assert.ok(cs.every(c => c === cs[0]), `cat: a többi szó nem egy kategóriából való: ${rest}`);
          assert.notEqual(catOf(odd)[0], cs[0], "cat: a kakukktojás is a kategóriába tartozik");
          assert.equal(lvl === 1 ? catOf(odd)[0].g !== cs[0].g : catOf(odd)[0].g === cs[0].g, true, `cat L${lvl}: rossz csoport-távolság`);
        }
      } else {
        const row = SYN_ROWS.find(r => r.odd === odd);
        assert.ok(row && rest.every(w => row.w.includes(w)), `syn: a sor szavai nem a lap soráról valók: ${rest}`);
      }
      for (const h of (task.help || []).slice(0, Math.max(1, task.help.length - (A.kind === "fields" ? 2 : 1))))
        assert.ok(!new RegExp(`(^|[^\\p{L}])${odd}([^\\p{L}]|$)`, "iu").test(plain(h)), `${S.id}: a súgó elárulja: ${odd}`);
    }
  }
});

console.log(`kakukk.test: ${n} csoport rendben`);
