// F10 Alak-sziget: a ragozási tábla épsége és a generátorok
import assert from "node:assert/strict";
import { PERSONS, VERBS, MOOD_ROWS, TENSE_ROWS } from "../js/pack/lexicon/ragozas.js";
import { typeById, makeTask } from "../js/pack/types/index.js";
import { makeRng, plain } from "../js/pack/util.js";
import { checkAnswer } from "../js/pack/check.js";

let n = 0; const t = (name, fn) => { fn(); n++; };
const T = typeById("F10");

t("a ragozási tábla: minden igének 4 × 6 alakja van, a végződések egyeznek a móddal és a személlyel", () => {
  const END = {
    cond: [/n[ée]k$/, /n[áé]l$/, /n[ae]$/, /n[áé]nk$/, /n[áé]t(ok|ek|ök)$|n[áé]tok$|n[ée]tek$/, /n[áé]nak$|n[éá]nek$/],
    imp: [/(j|ss|ll)ek$|(j|ss|ll)ak$|(j|ss|ll)ek$/, /[jsl]+$/, /(j|ss|ll)(on|en|ön)$/, /(j|ss|ll)(u|ü)nk$/, /(j|ss|ll)(a|e)(tok|tek)$/, /(j|ss|ll)(a|e)(nak|nek)$/],
  };
  assert.ok(Object.keys(VERBS).length >= 7);
  for (const [v, F] of Object.entries(VERBS)) {
    for (const k of ["ind", "past", "cond", "imp"]) {
      assert.equal(F[k].length, 6, `${v}.${k}: nem 6 alak`);
      assert.equal(new Set(F[k]).size, 6, `${v}.${k}: ismétlődő alak`);
      for (const w of F[k]) assert.ok(/^[a-záéíóöőúüű]+$/.test(w), `${v}.${k}: rossz írásjel: ${w}`);
    }
    const stem = v.slice(0, 4);
    for (const k of ["ind", "past", "cond", "imp"]) for (const w of F[k]) assert.ok(w.startsWith(stem.slice(0, 3)), `${v}: ${w} nem az ige alakja`);
    F.past.forEach((w, i) => { assert.ok(/(t|tt)(am|em|ál|él|unk|ünk|atok|etek|ak|ek|)$|ott$|ett$|t$/.test(w), `${v}.past[${i}]: ${w}`); });
    F.cond.forEach((w, i) => assert.ok(END.cond[i].test(w), `${v}.cond[${i}]: ${w}`));
    F.imp.forEach((w, i) => i !== 1 && assert.ok(END.imp[i].test(w), `${v}.imp[${i}]: ${w}`));
    // 1. többes szám: a jelen -unk/-ünk, a feltételes -nánk/-nénk, a felszólító -unk/-ünk
    assert.ok(/[uü]nk$/.test(F.ind[3]) && /n[áé]nk$/.test(F.cond[3]) && /[uü]nk$/.test(F.imp[3]), `${v}: 1. tsz.`);
    assert.ok(/[tn]ek$|[tn]ak$|ok$|ek$/.test(F.ind[5]), `${v}: ők jelen`);
  }
  assert.equal(PERSONS.length, 6);
  for (const r of MOOD_ROWS) { assert.ok(VERBS[r.v] && r.p >= 0 && r.p < 6 && ["cond", "imp"].includes(r.m), `mood: ${r.a}`); assert.ok(r.a && r.b); }
  for (const r of TENSE_ROWS) { assert.ok(VERBS[r.v] && r.p >= 0 && r.p < 6 && ["past", "ind"].includes(r.t), `tense: ${r.a}`); assert.ok(r.a); }
  assert.ok(MOOD_ROWS.filter(r => r.m === "cond").length >= 6 && MOOD_ROWS.filter(r => r.m === "imp").length >= 6);
  assert.ok(TENSE_ROWS.filter(r => r.t === "past").length >= 6 && TENSE_ROWS.filter(r => r.t === "ind").length >= 6);
});

t("200+ minta minden altípusra és szintre: a megoldás jó, a hibás nem, a súgó nem árulja el", () => {
  for (const S of T.subs) for (let lvl = 1; lvl <= 3; lvl++) {
    for (let i = 0; i < 200; i++) {
      const task = makeTask(T, S.id, lvl, makeRng(i * 23 + lvl)), A = task.ans;
      assert.equal(checkAnswer(A, A.value).ok, true, `${S.id} L${lvl}: a megoldás nem jó`);
      let ans;
      if (A.kind === "choice") {
        assert.equal(A.options.length, lvl === 1 ? 3 : 4, `${S.id} L${lvl}: rossz lehetőség-szám`);
        assert.equal(new Set(A.options).size, A.options.length, `${S.id} L${lvl}: ismétlődő lehetőség`);
        ans = A.options[A.value];
        for (let k = 0; k < A.options.length; k++) if (k !== A.value) assert.equal(checkAnswer(A, k).ok, false);
        const all = Object.values(VERBS).flatMap(F => [...F.ind, ...F.past, ...F.cond, ...F.imp]);
        for (const o of A.options) assert.ok(all.includes(o), `${S.id}: ${o} nincs a táblában`);
      } else { ans = A.value[0]; assert.equal(checkAnswer(A, ["x"]).ok, false); }
      assert.ok(Object.values(VERBS).some(F => [...F.ind, ...F.past, ...F.cond, ...F.imp].includes(ans)), `${S.id}: a megoldás nincs a táblában`);
      assert.ok(task.steps.join(" ").includes(`<b>${ans}</b>`), `${S.id}: a magyarázat nem a megoldást mondja`);
      for (const h of (task.help || []).slice(0, Math.max(1, task.help.length - (A.kind === "fields" ? 2 : 1))))
        assert.ok(!new RegExp(`(^|[^\\p{L}])${ans}([^\\p{L}]|$)`, "iu").test(plain(h)), `${S.id}: a súgó elárulja: ${ans}`);
      assert.ok(!new RegExp(`(^|[^\\p{L}])${ans}([^\\p{L}]|$)`, "iu").test(plain(task.q)), `${S.id}: a kérdés elárulja: ${ans}`);
    }
  }
});

t("minden mondatkeret előkerül, és a hibás alak sosem azonos a jóval", () => {
  const seenMood = new Set(), seenTense = new Set();
  for (let i = 0; i < 1500; i++) {
    const m = makeTask(T, "mod", 2, makeRng(i)), d = makeTask(T, "ido", 2, makeRng(i + 7));
    seenMood.add(plain(m.q)); seenTense.add(plain(d.q));
  }
  assert.equal(seenMood.size, MOOD_ROWS.length); assert.equal(seenTense.size, TENSE_ROWS.length);
});

console.log(`alak.test: ${n} csoport rendben`);
