// F5 Elválasztó-sziget: az elválasztó, a szólista épsége és a generátorok
import assert from "node:assert/strict";
import { KULCS, LAPSZO, SAJAT } from "../js/pack/lexicon/elvalasztas.js";
import { tokenize, hyphenate, entry, isVowel, FAMILY, isolated, wrongSplits } from "../js/pack/hyphen.js";
import { typeById, makeTask } from "../js/pack/types/index.js";
import { ENTRIES } from "../js/pack/types/f5_elvalasztas.js";
import { makeRng, plain } from "../js/pack/util.js";
import { checkAnswer } from "../js/pack/check.js";

let n = 0; const t = (name, fn) => { fn(); n++; };
const T = typeById("F5");

t("a betűjelekre bontás: kettős és kettőzött kettős betűk", () => {
  assert.deepEqual(tokenize("vessző", true), ["v", "e", "sz", "sz", "ő"]);
  assert.deepEqual(tokenize("edző", true), ["e", "dz", "ő"]);
  assert.deepEqual(tokenize("hattyú", true), ["h", "a", "ty", "ty", "ú"]);
  assert.deepEqual(tokenize("maharadzsa", true), ["m", "a", "h", "a", "r", "a", "dzs", "a"]);
  assert.deepEqual(tokenize("szállás", true), ["sz", "á", "l", "l", "á", "s"]);
  assert.deepEqual(tokenize("reccsen", true), ["r", "e", "cs", "cs", "e", "n"]);
});

t("a lapok kulcsa: a szabályalapú elválasztó minden nem összetett szónál ugyanazt adja", () => {
  for (const k of [...KULCS, ...LAPSZO, ...SAJAT]) {
    const e = entry(k);
    if (e.compound) continue;
    assert.equal(hyphenate(e.word).join("-"), e.hy, `${k}: az elválasztó mást ad`);
  }
  // a SZOLISTA.md 5. szakasza szerinti kulcsalakok (a kulcs a lapokról való)
  const key = Object.fromEntries(KULCS.map(k => [entry(k).word, entry(k).hy]));
  assert.deepEqual(key, {
    vasúton: "vas-ú-ton", menyasszonyok: "meny-asz-szo-nyok", szemüveges: "szem-ü-ve-ges", gallyazás: "galy-lya-zás", kertig: "ker-tig",
    ostromban: "ost-rom-ban", egymásért: "egy-má-sért", templom: "temp-lom", süllyedő: "süly-lye-dő", korosztály: "kor-osz-tály",
    elemózsia: "e-le-mó-zsi-a", hattyú: "haty-tyú", maharadzsa: "ma-ha-ra-dzsa", diadal: "di-a-dal", reccsen: "recs-csen",
    bükkerdő: "bükk-er-dő", madzagos: "ma-dza-gos", csengettyű: "csen-gety-tyű",
  });
});

t("a szólista épsége: nincs ismétlődő szó, minden szótagban egy magánhangzó van, nincs üres szótag", () => {
  const words = ENTRIES.map(e => e.word);
  assert.equal(new Set(words).size, words.length, "ismétlődő szó");
  assert.equal(new Set(ENTRIES.map(e => e.key)).size, ENTRIES.length);
  for (const e of ENTRIES) {
    assert.ok(e.word === e.word.normalize("NFC") && /^\p{L}+$/u.test(e.word), `${e.key}: nem egyszerű szó`);
    for (const s of e.syl) assert.equal(tokenize(s).filter(isVowel).length, 1, `${e.key}: a szótagban nem egy magánhangzó van`);
    if (e.syl.length > 1) assert.ok(e.bt.length === e.syl.length - 1);
  }
  assert.ok(ENTRIES.length >= 60);
});

t("hibás elválasztások: különböznek a helyestől, és nincs köztük ismétlődés", () => {
  for (const e of ENTRIES.filter(x => x.syl.length > 1)) {
    const w = wrongSplits(e);
    assert.ok(w.size >= 1, `${e.key}: nincs hibás alak`);
    assert.ok(!w.has(e.hy));
    for (const s of w.keys()) assert.ok(s.split("-").every(Boolean), `${e.key}: üres szótag a(z) ${s} alakban`);
  }
});

t("200+ minta minden altípusra és szintre: a megoldás jó, a hibás nem, a súgó nem árulja el", () => {
  for (const S of T.subs) for (let lvl = 1; lvl <= 3; lvl++) for (let i = 0; i < 200; i++) {
    const task = makeTask(T, S.id, lvl, makeRng(i * 31 + lvl)), A = task.ans;
    assert.equal(checkAnswer(A, A.value).ok, true, `${S.id} L${lvl}: a megoldás nem jó`);
    if (A.kind === "choice") {
      assert.equal(new Set(A.options).size, A.options.length, `${S.id}: ismétlődő lehetőség`);
      assert.equal(A.options.length, S.id === "nemillik" ? (lvl === 1 ? 4 : 5) : S.id === "szabalypar" ? lvl + 2 : lvl + 2);
      assert.equal(checkAnswer(A, (A.value + 1) % A.options.length).ok, false);
    } else {
      assert.equal(S.id, "elvalaszt");
      assert.equal(lvl, 3, "beírás csak a 3. szinten");
      assert.equal(checkAnswer(A, ["x"]).ok, false);
      assert.equal(checkAnswer(A, [A.value[0].replaceAll("-", "")]).ok, false, "kötőjel nélkül nem jó");
      for (const alt of A.alts[0]) assert.equal(checkAnswer(A, [alt]).ok, true);
    }
    const ans = A.kind === "fields" ? A.value[0] : A.options[A.value];
    for (const h of task.help.slice(0, Math.max(1, task.help.length - (A.kind === "fields" ? 2 : 1))))
      assert.ok(!new RegExp(`(^|[^\\p{L}])${ans}([^\\p{L}]|$)`, "iu").test(plain(h)), `${S.id}: a súgó elárulja: ${ans}`);
    assert.ok(task.steps.length >= 1 && task.hint);
  }
});

t("a „nem illik a sorba” sor egyértelmű: csak a megoldás szó emelhető ki bármely szabállyal", () => {
  for (let lvl = 1; lvl <= 3; lvl++) for (let i = 0; i < 200; i++) {
    const task = makeTask(T, "nemillik", lvl, makeRng(i * 17 + lvl)), A = task.ans;
    const es = A.options.map(w => ENTRIES.find(e => e.word === w)), at = A.value;
    assert.ok(es.every(Boolean));
    const iso = Object.values(FAMILY).map(f => isolated(es, f)).filter(x => x >= 0);
    assert.ok(iso.length >= 1 && iso.every(x => x === at), `${A.options}: nem egyértelmű`);
    for (const a of es) for (const b of es) if (a !== b) assert.ok(!b.word.startsWith(a.word), `${a.word} / ${b.word}: azonos tő`);
  }
});

t("a szópár: a megoldás ugyanazt a szabályt követi, a hibás lehetőségek egyiket sem", () => {
  for (let lvl = 1; lvl <= 3; lvl++) for (let i = 0; i < 200; i++) {
    const task = makeTask(T, "szabalypar", lvl, makeRng(i * 13 + lvl)), A = task.ans;
    const g = ENTRIES.find(e => task.q.includes(`<b>${e.word}</b>`)), es = A.options.map(w => ENTRIES.find(e => e.word === w));
    assert.ok(g && es.every(Boolean));
    const notable = [...g.types].filter(x => x !== "egy"), ans = es[A.value];
    const shared = [...g.types].filter(x => ans.types.has(x) && (x !== "egy" || !notable.length)); // az „egy mássalhangzó” csak akkor szabály, ha más nincs
    if (lvl === 1) assert.ok(es.every(e => e.syl.length === g.syl.length), `${g.word}: az 1. szinten azonos szótagszám kell`);
    assert.ok(shared.length >= 1, `${g.word} – ${ans.word}: nincs közös szabály`);
    es.forEach((e, k) => { if (k !== A.value) assert.ok(!notable.some(x => e.types.has(x)) && !shared.some(x => e.types.has(x)), `${g.word}: a(z) ${e.word} is illik`); });
  }
});

console.log(`elvalasztas.test: ${n} csoport rendben`);
