// A sorba rakó felület („order”): koppintás, csere, hibajelzés – szimulált DOM; a valódi húzást böngészőben kell nézni
import assert from "node:assert/strict";
import { installFakeDom } from "./fake-dom.mjs";
const { box } = installFakeDom();
const { PACK } = await import("../js/pack/index.js");
const { makeRng } = await import("../js/pack/util.js");

const io = () => ({ answering: () => true, submit() {}, toast() {}, focus() {}, signal: new AbortController().signal });
const make = (level, seed) => PACK.makeTask({ topic: "F8", sub: "after", level, seed }, makeRng(1), PACK.newUser());
const task = make(1, 11), root = box(), ui = task.render(root, io());
const tile = w => root.querySelectorAll(".tile").find(b => b.textContent === w);
const inSlots = () => root.querySelectorAll(".ord-box").map(h => h.children[0]?.textContent ?? null);
const [a, b, c, d, e] = task.solution;

assert.equal(root.querySelectorAll(".ord-box").length, 5, "öt üres mező");
assert.equal(root.querySelectorAll(".tile").length, 5);
assert.equal(ui.read(), null, "üres mezőkkel nincs válasz");

// koppintás: a következő üres mezőbe ugrik, a mezőből vissza a készletbe
for (const w of [b, a, c, d]) tile(w).click();
assert.deepEqual(inSlots(), [b, a, c, d, null]); assert.equal(ui.read(), null);
tile(a).click(); assert.deepEqual(inSlots(), [b, null, c, d, null]);
tile(e).click(); tile(a).click();
assert.deepEqual(ui.read(), [b, e, c, d, a]);

// rossz sorrend: csak a rossz helyen álló szavak pirosak; mozgatásra a jelzés eltűnik
const r = task.check(ui.read());
assert.equal(r.ok, false); assert.match(r.feedback, /2 mező már jó, 3 még nem/);
ui.markWrong();
assert.deepEqual([a, b, c, d, e].map(w => tile(w).classList.contains("wrong")), [true, true, false, false, true]);
tile(e).click(); assert.ok(!root.querySelectorAll(".tile").some(x => x.classList.contains("wrong")));

// a megoldás mutatása és zárolás
ui.showCorrect();
assert.deepEqual(inSlots(), task.solution); assert.ok(task.check(ui.read()).ok);
assert.ok(root.querySelectorAll(".tile").every(x => x.disabled && x.classList.contains("locked")));
tile(a).click(); assert.deepEqual(inSlots(), task.solution, "zárolás után nem mozog");

// több szó, mint mező („Hányadik név”): hat név, három feliratozott mező
{
  const t = PACK.makeTask({ topic: "F8", sub: "nth", level: 2, seed: 4 }, makeRng(1), PACK.newUser()), root = box(), ui = t.render(root, io());
  const tile = w => root.querySelectorAll(".tile").find(b => b.textContent === w), A = t.raw.ans;
  assert.equal(root.querySelectorAll(".tile").length, 6); assert.equal(root.querySelectorAll(".ord-box").length, 3);
  assert.deepEqual(root.querySelectorAll(".ord-n").map(x => x.textContent), A.labels);
  for (const w of t.solution) tile(w).click();
  assert.ok(t.check(ui.read()).ok);
  const extra = A.options.find(w => !t.solution.includes(w));
  tile(extra).click(); assert.deepEqual(ui.read(), t.solution, "tele mezőknél a koppintás nem csinál semmit");
  tile(t.solution[0]).click(); tile(extra).click(); assert.ok(!t.check(ui.read()).ok);
  ui.markWrong(); assert.ok(tile(extra).classList.contains("wrong") && !tile(t.solution[1]).classList.contains("wrong"));
  ui.showCorrect(); assert.deepEqual(ui.read(), t.solution);
}

// a szavak soha nem a jó sorrendben indulnak, és a feladat szövege nem árulja el a sorrendet
for (const level of [1, 2, 3]) for (let seed = 1; seed <= 300; seed++) {
  const t = make(level, seed), A = t.raw.ans;
  assert.deepEqual(A.options.slice().sort(), t.solution.slice().sort());
  assert.notDeepEqual(A.options, t.solution);
  for (const h of [t.q, ...t.helpSteps]) { const words = h.match(/\p{L}+/gu); assert.ok(!t.solution.some(w => words.includes(w)), `elárulja: ${h}`); }
}
console.log("order-ui.test: rendben");
