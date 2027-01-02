// F12 Betűhalász-sziget: a rácsgenerátor, a szólista épsége, a tetszőleges sorrendű ellenőrzés és a generátorok
import assert from "node:assert/strict";
import { HUNT, BANNED } from "../js/pack/lexicon/betuhalo.js";
import { WORDS, relOf, relatedTo } from "../js/pack/lexicon/rokon.js";
import { findAll, makeGrid, whereText, gridHtml, FOUND_BG } from "../js/pack/letter-grid.js";
import { typeById, makeTask } from "../js/pack/types/index.js";
import { makeRng, plain } from "../js/pack/util.js";
import { checkAnswer } from "../js/pack/check.js";
import { PACK } from "../js/pack/index.js";
import { installFakeDom } from "./fake-dom.mjs";

let n = 0; const t = (name, fn) => { fn(); n++; };
const T = typeById("F12"), SEEDS = 200;
const has = (text, word) => new RegExp(`(^|[^\\p{L}])${word}([^\\p{L}]|$)`, "iu").test(text);
const parse = html => [...html.matchAll(/<tr>(.*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<td[^>]*>([^<]+)<\/td>/g)].map(x => x[1].toLowerCase()));
const each = (sub, fn) => { for (let lvl = 1; lvl <= 3; lvl++) for (let i = 0; i < SEEDS; i++) fn(makeTask(T, sub, lvl, makeRng(i * 37 + lvl)), lvl); };

t("a szólista épsége: nincs ismétlés, és elrejthető szó nem rejt csúnya vagy másik keresett szót", () => {
  for (const g of HUNT) {
    const all = [...g.w, ...g.more];
    assert.equal(new Set(all).size, all.length, g.name);
    assert.ok(all.every(w => w === w.normalize("NFC") && /^\p{Ll}+$/u.test(w)));
    for (const w of g.w) for (const o of g.w) assert.ok(o === w || !w.includes(o), `${w} – ${o}`);
    assert.ok(g.w.filter(w => [...w].length <= 6).length >= 3, "az 1. szintre is jut elég szó");
  }
  for (const w of [...HUNT.flatMap(g => g.w), ...WORDS]) for (const b of BANNED) assert.ok(!w.includes(b) && ![...w].reverse().join("").includes(b), `${w}: ${b}`);
});

t("findAll: mind a nyolc irányban talál", () => {
  const rows = ["dxó", "xix", "óxd"].map(s => [...s]);
  assert.deepEqual(findAll(rows, ["dió"]).map(f => f.dir), []);
  const star = ["áxáxá", "xbbbx", "ábcbá", "xbbbx", "áxáxá"].map(s => [...s]);
  assert.equal(new Set(findAll(star, ["cbá"]).map(f => f.dir)).size, 8);
});

t("a hely szövege és a kiemelés a szó celláira mutat", () => {
  for (const dir of ["right", "left", "down", "up", "upRight"]) {
    const g = makeGrid(makeRng(5), { size: 6, words: ["dió"], dirs: [dir] });
    assert.ok(whereText(g.placed[0]), dir);
    assert.equal(g.placed[0].cells.map(([r, c]) => g.rows[r][c]).join(""), "dió");
    assert.equal(gridHtml(g.rows, g.placed).split(FOUND_BG).length - 1, 3);
  }
  assert.equal(whereText({ dir: "right", cells: [[3, 1]] }), "4. sor, balról jobbra");
  assert.equal(whereText({ dir: "up", cells: [[3, 1]] }), "2. oszlop, lentről felfelé");
});

t("anyOrder: a sorrend mindegy, de egy szó csak egyszer számít", () => {
  const A = { kind: "fields", value: ["dió", "meggy", "szeder"], anyOrder: true };
  assert.equal(checkAnswer(A, ["Szeder", " dió ", "meggy"]).ok, true);
  assert.deepEqual(checkAnswer(A, ["dió", "dió", "meggy"]), { ok: false, parts: [true, false, true] });
  assert.deepEqual(checkAnswer(A, ["", "alma", "dió"]).parts, [false, false, true]);
  assert.equal(checkAnswer(A, ["dió", "meggy"]).ok, false);
  assert.equal(checkAnswer({ ...A, anyOrder: false }, ["meggy", "dió", "szeder"]).ok, false);
});

const DIRS_OK = { elrejtett: [["right", "down"], ["right", "down"], ["right", "left", "down", "upRight"]], par: [["right", "down"], ["right", "left", "down", "up"], ["right", "left", "down", "up"]] };
const SIZE = { elrejtett: [6, 8, 10], par: [7, 8, 10] }, COUNT = { elrejtett: [2, 3, 4], par: [1, 1, 2] };
t(`${SEEDS} minta: minden szó pontosan egyszer, megengedett irányban; a szöveg és a súgó nem árulja el`, () => {
  for (const S of T.subs) each(S.id, (task, lvl) => {
    const A = task.ans, id = `${S.id} L${lvl}`, rows = parse(task.viz);
    assert.equal(rows.length, SIZE[S.id][lvl - 1], id);
    assert.ok(rows.every(r => r.length === rows.length && r.every(ch => [...ch].length === 1)), id);
    assert.equal(A.value.length, COUNT[S.id][lvl - 1], id);
    assert.equal(new Set(A.value).size, A.value.length, id);
    const found = findAll(rows, A.value);
    assert.deepEqual(found.map(f => f.word).sort(), A.value.slice().sort(), id);
    assert.ok(found.every(f => DIRS_OK[S.id][lvl - 1].includes(f.dir)), id);
    assert.deepEqual(findAll(rows, BANNED), [], id);
    assert.equal(checkAnswer(A, A.value).ok, true, id);
    assert.equal(checkAnswer(A, A.value.map(() => "x")).ok, false, id);
    if (A.value.length > 1) assert.equal(checkAnswer(A, A.value.slice().reverse()).ok, S.id === "elrejtett", id);
    const text = `${plain(task.q)} ${A.labels.join(" ")} ${task.help.map(plain).join(" ")}`;
    for (const w of A.value) { assert.ok(!has(text, w), `${id}: elárulja: ${w}`); assert.ok(task.steps.some(s => has(plain(s), w)), id); }
    assert.ok(!task.viz.includes(FOUND_BG), "a feladat rácsa nem emel ki semmit");
    assert.deepEqual(parse(task.steps.at(-1)), rows, "a megoldás ugyanazt a rácsot mutatja");
  });
});

t("elrejtett szavak: a csoport más szava csak a keresett szavak belsejében fordulhat elő", () => {
  each("elrejtett", task => {
    const A = task.ans, g = HUNT.find(x => A.labels[0].endsWith(x.name)), rows = parse(task.viz), hidden = findAll(rows, A.value);
    assert.ok(A.value.every(w => g.w.includes(w)));
    for (const f of findAll(rows, [...g.w, ...g.more])) assert.ok(hidden.some(h => f.cells.every(c => h.cells.some(d => d[0] === c[0] && d[1] === c[1]))), `véletlenül kijött: ${f.word}`);
  });
});

t("rokon/ellentétes pár: a kapcsolat jó, és a rácsban nincs másik jó válasz", () => {
  each("par", (task, lvl) => {
    const rows = parse(task.viz);
    task.ans.value.forEach((mate, k) => {
      const [w, r] = task.ans.labels[k].split(" – "), rel = r === "rokon" ? "syn" : "ant";
      if (lvl === 1) assert.equal(rel, "syn");
      assert.ok(relOf(rel, w).includes(mate), `${w} – ${mate}`);
      const others = findAll(rows, [...relatedTo(w)]).map(f => f.word).filter(x => x !== mate && !mate.includes(x) && ![...mate].reverse().join("").includes(x));
      assert.deepEqual(others, [], `${w}: ${others}`);
    });
  });
});

t("a felület: felcserélt sorrend jó, csak a hibás mező pirosodik; a felolvasó kihagyja a rácsot", () => {
  const { box } = installFakeDom();
  const task = PACK.makeTask({ topic: "F12", sub: "elrejtett", level: 2, seed: 4 }, makeRng(1), PACK.newUser());
  const root = box(), ui = task.render(root, { answering: () => true, submit() {}, toast() {}, focus() {}, signal: new AbortController().signal }), ins = root.querySelectorAll("input");
  const [a, b, c] = task.solution;
  ins.forEach((i, k) => { i.value = [c, a, b][k]; });
  assert.equal(task.check(ui.read()).ok, true);
  ins[1].value = c; // ismételt szó
  assert.match(task.check(ui.read()).feedback, /2 mező már jó, 1 még nem/);
  ui.markWrong();
  assert.deepEqual(ins.map(i => i.classList.contains("wrong")), [false, true, false]);
  assert.equal(plain(PACK.speechText(task.viz)), "");
});

t("a végén (jó válasznál és a megoldásnál) a feladat rácsában is zöld a szavak helye; hibásnál nem", () => {
  for (const sub of ["elrejtett", "par"]) for (const end of ["markRight", "showCorrect"]) {
    installFakeDom();
    const task = PACK.makeTask({ topic: "F12", sub, level: 3, seed: 4 }, makeRng(1), PACK.newUser());
    const root = document.createElement("div"), viz = { innerHTML: task.viz };
    Object.defineProperty(root, "parentElement", { value: { querySelector: s => (s === ".task-viz" ? viz : null) } });
    const ui = task.render(root, { answering: () => true, submit() {}, toast() {}, focus() {}, signal: new AbortController().signal });
    ui.markWrong(); ui.lock();
    assert.equal(viz.innerHTML, task.viz, "hibás válasznál a rács nem árulja el a megoldást");
    ui[end]();
    const rows = parse(task.viz), cells = new Set(findAll(rows, task.solution).flatMap(f => f.cells.map(String)));
    assert.deepEqual(parse(viz.innerHTML), rows);
    assert.equal(viz.innerHTML.split(FOUND_BG).length - 1, cells.size, `${sub} ${end}`);
  }
});

console.log(`betuhalo.test: ${n} csoport rendben`);
