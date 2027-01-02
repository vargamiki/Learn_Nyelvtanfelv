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
    const A = task.ans, id = `${S.id} L${lvl}`, rows = A.rows;
    assert.equal(A.kind, "grid", id);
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
    assert.equal(checkAnswer(A, A.value.slice().reverse().map(w => [...w].reverse().join(""))).ok, true, `${id}: a sorrend és a húzás iránya mindegy`);
    const text = `${plain(task.q)} ${A.labels.join(" ")} ${task.help.map(plain).join(" ")}`;
    for (const w of A.value) { assert.ok(!has(text, w), `${id}: elárulja: ${w}`); assert.ok(task.steps.some(s => has(plain(s), w)), id); }
    assert.ok(!task.viz && !task.vizDone, "a rács a válaszfelületen van, nem kétszer");
    assert.deepEqual(parse(task.steps.at(-1)), rows, "a megoldás ugyanazt a rácsot mutatja");
  });
});

t("elrejtett szavak: a csoport más szava csak a keresett szavak belsejében fordulhat elő", () => {
  each("elrejtett", task => {
    const A = task.ans, g = HUNT.find(x => A.labels[0].endsWith(x.name)), rows = A.rows, hidden = findAll(rows, A.value);
    assert.ok(A.value.every(w => g.w.includes(w)));
    for (const f of findAll(rows, [...g.w, ...g.more])) assert.ok(hidden.some(h => f.cells.every(c => h.cells.some(d => d[0] === c[0] && d[1] === c[1]))), `véletlenül kijött: ${f.word}`);
  });
});

t("rokon/ellentétes pár: a kapcsolat jó, és a rácsban nincs másik jó válasz", () => {
  each("par", (task, lvl) => {
    const rows = task.ans.rows;
    task.ans.value.forEach((mate, k) => {
      const [w, r] = task.ans.labels[k].split(" – "), rel = r === "rokon" ? "syn" : "ant";
      if (lvl === 1) assert.equal(rel, "syn");
      assert.ok(relOf(rel, w).includes(mate), `${w} – ${mate}`);
      const others = findAll(rows, [...relatedTo(w)]).map(f => f.word).filter(x => x !== mate && !mate.includes(x) && ![...mate].reverse().join("").includes(x));
      assert.deepEqual(others, [], `${w}: ${others}`);
    });
  });
});

// A rácsfelület: 40 képpontos cellák; a húzás a cellaközepek között megy
const CELL = 40;
function mount(item) {
  const { box } = installFakeDom(), toasts = [];
  const task = PACK.makeTask({ topic: "F12", ...item }, makeRng(1), PACK.newUser());
  const root = box(), ui = task.render(root, { answering: () => true, submit() {}, toast: m => toasts.push(m), focus() {} });
  const grid = root.querySelector(".lg"), cells = root.querySelectorAll(".lg-cell"), size = Math.round(Math.sqrt(cells.length));
  grid.getBoundingClientRect = () => ({ left: 0, top: 0, width: size * CELL, height: size * CELL, right: size * CELL, bottom: size * CELL });
  const fire = (type, [r, c]) => { const e = new Event(type, { cancelable: true }); Object.assign(e, { clientX: (c + .5) * CELL, clientY: (r + .5) * CELL, pointerId: 1, button: 0 }); grid.dispatchEvent(e); };
  const drag = (from, to) => { fire("pointerdown", from); fire("pointermove", to); fire("pointerup", to); };
  const rows = Array.from({ length: size }, (_, r) => cells.slice(r * size, (r + 1) * size).map(x => x.textContent.toLowerCase()));
  const marked = cls => cells.flatMap((x, i) => (x.classList.contains(cls) ? [`${Math.floor(i / size)},${i % size}`] : []));
  const where = w => findAll(rows, [w])[0].cells;
  const pick = (w, back) => { const c = where(w); drag(back ? c.at(-1) : c[0], back ? c[0] : c.at(-1)); };
  return { task, root, ui, rows, toasts, drag, pick, where, marked };
}

t("a felület: nincs beírómező; húzással bármely irányból és sorrendben jó, a felolvasó nem olvas rácsot", () => {
  for (const sub of ["elrejtett", "par"]) for (let seed = 1; seed <= 30; seed++) {
    const m = mount({ sub, level: 3, seed });
    assert.equal(m.root.querySelectorAll("input").length, 0);
    assert.equal(m.ui.read(), null);
    m.task.solution.slice().reverse().forEach((w, k) => m.pick(w, k % 2 === 0));
    assert.equal(m.task.check(m.ui.read()).ok, true, `${sub} ${seed}`);
  }
});

t("a felület: koppintásra törlődik, a betelt válaszhoz nem vesz fel újat", () => {
  const m = mount({ sub: "elrejtett", level: 2, seed: 4 }), [a, b, c] = m.task.solution;
  m.pick(a);
  assert.deepEqual(m.marked("on").sort(), m.where(a).map(String).sort());
  const first = m.where(a)[0];
  m.drag(first, first);
  assert.deepEqual(m.marked("on"), []);
  m.pick(a); m.pick(b); m.pick(c);
  assert.equal(m.toasts.length, 0);
  m.drag([0, 0], [0, 1]);
  assert.equal(m.toasts.length, 1);
  assert.equal(m.ui.read().length, 3);
});

t("a felület: ellenőrzés után a hibás kijelölés piros, a jó zöld", () => {
  const m = mount({ sub: "elrejtett", level: 2, seed: 4 }), [a, b] = m.task.solution;
  m.pick(a); m.pick(b);
  const used = new Set([a, b, m.task.solution[2]].flatMap(w => m.where(w).map(String)));
  const r = m.rows.findIndex((_, y) => !used.has(`${y},0`) && !used.has(`${y},1`));
  m.drag([r, 0], [r, 1]);
  assert.match(m.task.check(m.ui.read()).feedback, /2 szó már jó, 1 még nem/);
  m.ui.markWrong();
  assert.deepEqual(m.marked("wrong"), [`${r},0`, `${r},1`]);
  assert.ok(m.marked("right").length >= m.where(a).length);
  m.drag([r, 0], [r, 0]);
  assert.deepEqual(m.marked("wrong"), []);
});

t("rossz válasz után a magyarázat elejétől látszik a szavak helye, a hibás kijelölés piros marad", () => {
  const m = mount({ sub: "par", level: 3, seed: 4 });
  const used = new Set(m.task.solution.flatMap(w => m.where(w).map(String)));
  const free = m.rows.map((_, y) => y).filter(y => !used.has(`${y},0`) && !used.has(`${y},1`));
  m.drag([free[0], 0], [free[0], 1]); m.drag([free[1], 0], [free[1], 1]);
  m.ui.markWrong();
  const typed = m.root.querySelector(".lg-list").textContent;
  m.ui.lock();
  assert.deepEqual(m.marked("right").sort(), [...used].sort());
  assert.deepEqual(m.marked("wrong").sort(), [0, 1].flatMap(k => [`${free[k]},0`, `${free[k]},1`]).sort());
  assert.equal(m.root.querySelector(".lg-list").textContent, typed);
});

t("a végén: a megoldás a szavak helyét zölden mutatja, és utána nem lehet húzni", () => {
  for (const sub of ["elrejtett", "par"]) {
    const m = mount({ sub, level: 3, seed: 4 });
    m.ui.showCorrect();
    const want = [...new Set(m.task.solution.flatMap(w => m.where(w).map(String)))].sort();
    assert.deepEqual(m.marked("right").sort(), want);
    m.drag(m.where(m.task.solution[0])[0], m.where(m.task.solution[0])[0]);
    assert.deepEqual(m.marked("right").sort(), want);
    assert.equal(plain(PACK.speechText(m.task.viz)), "");
  }
});

console.log(`betuhalo.test: ${n} csoport rendben`);
