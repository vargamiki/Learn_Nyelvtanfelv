// F4 Szópár-sziget: a szótár épsége és a generátorok (több jó megoldás: a szótár minden megoldást elfogad)
import assert from "node:assert/strict";
import { CLUSTERS, ANT, WORDS, synOf, antOf, relatedTo, posOf } from "../js/pack/lexicon/rokon.js";
import { typeById, makeTask } from "../js/pack/types/index.js";
import { makeRng, plain } from "../js/pack/util.js";
import { checkAnswer } from "../js/pack/check.js";

let n = 0; const t = (name, fn) => { fn(); n++; };
const T = typeById("F4");

t("a szótár épsége: egy szó egy csoportban, az ellentét-párok szavai léteznek, a viszonyok szimmetrikusak", () => {
  assert.equal(new Set(WORDS).size, WORDS.length);
  for (const c of CLUSTERS) assert.ok(c.w.length >= 1 && c.p, `üres csoport: ${c.w}`);
  for (const [a, b] of ANT) { assert.ok(antOf(a).includes(b) && antOf(b).includes(a), `${a} – ${b}`); assert.equal(posOf(a), posOf(b), `${a} – ${b}: különböző szófaj`); }
  for (const w of WORDS) {
    for (const s of synOf(w)) assert.ok(synOf(s).includes(w), `${w} ≈ ${s} nem szimmetrikus`);
    assert.equal(antOf(w).filter(x => synOf(w).includes(x)).length, 0, `${w}: ugyanaz rokon is, ellentét is`);
  }
});

t("több jó megoldás: a gépelt feladatnál a szótár minden azonos viszonyú szava elfogadott", () => {
  const A = { kind: "fields", labels: ["→"], value: ["jómódú"], alts: [["gazdag"]], extraKeys: true };
  assert.equal(checkAnswer(A, ["gazdag"]).ok, true);
  assert.equal(checkAnswer(A, [" Jómódú "]).ok, true);
  // a „mély” ellentéte a „sekély”; a „bátor” ellentéte a „félénk”, a „gyáva” és a csoportjuk többi szava is
  for (const w of ["félénk", "bátortalan", "gyámoltalan", "gyáva"]) assert.ok(antOf("bátor").includes(w), w);
  for (const w of ["fösvény", "fukar", "zsugori", "szűkmarkú"]) assert.ok(antOf("bőkezű").includes(w), w);
});

t("létező, de a szabályt sértő szó nem fogadható el (rokon értelmű helyett ellentét, és fordítva)", () => {
  for (let i = 0; i < 100; i++) {
    for (const [id, other] of [["syn", antOf], ["ant", synOf]]) {
      const task = makeTask(T, id, 3, makeRng(i + 7));
      const word = WORDS.find(x => plain(task.q).endsWith(x));
      assert.ok(word, `${id}: nem találom a kérdezett szót: ${plain(task.q)}`);
      for (const bad of other(word).filter(x => !(id === "syn" ? synOf(word) : antOf(word)).includes(x)))
        assert.equal(checkAnswer(task.ans, [bad]).ok, false, `${id}: ${word} → „${bad}” nem lehet jó`);
      assert.equal(checkAnswer(task.ans, [word]).ok, false, `${id}: a szó önmaga nem megoldás`);
      for (const ok of [task.ans.value[0], ...task.ans.alts[0]]) assert.equal(checkAnswer(task.ans, [ok]).ok, true, ok);
    }
  }
});

t("200+ minta minden altípusra és szintre: a megoldás jó, a hibás válasz nem, a súgó nem árulja el", () => {
  for (const S of T.subs) for (let lvl = 1; lvl <= 3; lvl++) {
    if ((S.minLvl || 1) > lvl) continue;
    for (let i = 0; i < 200; i++) {
      const task = makeTask(T, S.id, lvl, makeRng(i * 17 + lvl));
      const A = task.ans;
      assert.equal(checkAnswer(A, A.value).ok, true, `${S.id} L${lvl}: a megoldás nem jó`);
      if (A.kind === "choice") {
        assert.equal(new Set(A.options).size, A.options.length, `${S.id}: ismétlődő válaszlehetőség`);
        assert.equal(A.options.length, S.id === "pair" ? 4 : lvl === 1 ? 3 : 4, `${S.id} L${lvl}: a lehetőségek száma`);
        // a hibás lehetőség egyike sem lehet második jó megoldás
        const ans = A.options[A.value];
        const qWord = S.id === "pair" ? plain(task.q).split("–").slice(-2)[0].trim().split(" ").pop() : WORDS.find(x => plain(task.q).endsWith(`${x} ?`));
        assert.ok(qWord, `${S.id}: nem találom a kérdezett szót: ${plain(task.q)}`);
        const rel = S.id === "syn" ? synOf(qWord) : S.id === "ant" ? antOf(qWord) : (/rokon értelmű/.test(plain(task.help[1])) ? synOf(qWord) : antOf(qWord));
        assert.ok(rel.includes(ans), `${S.id}: ${qWord} → ${ans} nem a szótár megoldása`);
        A.options.forEach((o, j) => { if (j !== A.value) assert.ok(!rel.includes(o), `${S.id}: „${o}” is jó lenne ${qWord} mellett`); });
        assert.equal(checkAnswer(A, (A.value + 1) % A.options.length).ok, false);
      } else assert.equal(checkAnswer(A, ["x"]).ok, false);
      const words = A.kind === "fields" ? A.value : [A.options[A.value]];
      for (const h of (task.help || []).slice(0, Math.max(1, task.help.length - (A.kind === "fields" ? 2 : 1))))
        for (const w of words) assert.ok(!new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, "iu").test(plain(h)), `${S.id}: a súgó elárulja: ${w} ← ${plain(h)}`);
    }
  }
});

t("a hibás válaszlehetőség azonos szófajú, és nem közeli jelentésű", () => {
  for (let i = 0; i < 200; i++) {
    const task = makeTask(T, "syn", 2, makeRng(i + 3));
    const w = WORDS.find(x => plain(task.q).endsWith(`${x} ?`)), A = task.ans;
    for (const o of A.options) assert.equal(posOf(o), posOf(w), `${w}: „${o}” más szófajú`);
    for (const [j, o] of A.options.entries()) if (j !== A.value && !antOf(w).includes(o)) assert.ok(!relatedTo(w).has(o), `${w}: „${o}” közeli`);
  }
});

console.log(`rokon.test: ${n} csoport rendben`);
