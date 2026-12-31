// A csomag a keret szerződése szerint: feladat-készítés, ellenőrzés, haladás, ismétlő kör
import assert from "node:assert/strict";
import { PACK } from "../js/pack/index.js";
import { makeRng } from "../js/pack/util.js";
import { recordProgress, typeLvl, typeState, planMission } from "../js/pack/progress.js";

const u = PACK.normUser(PACK.newUser());
const rng = makeRng(7);

// minden feladat: kötelező mezők, a megoldás jó, a súgó nem árulja el a választ
for (const topic of PACK.topics) for (let lvl = 1; lvl <= 3; lvl++) for (let i = 0; i < 60; i++) {
  const task = PACK.makeTask({ topic: topic.id, level: lvl }, rng, u);
  assert.ok(task.q && task.meta && typeof task.render === "function" && typeof task.check === "function");
  assert.equal(task.check(task.solution).ok, true, `${task.topic}.${task.sub} L${lvl}: a megoldás nem jó`);
  assert.equal(PACK.progressKey(task), `${task.topic}|${task.sub}|${lvl}|${task.seed}`);
  assert.ok(task.helpSteps.every(s => !s.includes("→")), "a súgó nem mutathatja a rendezett sort");
}

// ugyanabból a magból ugyanaz a feladat
const a = PACK.makeTask({ topic: "F8", sub: "after", level: 2, seed: 99 }, rng, u), b = PACK.makeTask({ topic: "F8", sub: "after", level: 2, seed: 99 }, rng, u);
assert.equal(a.q, b.q); assert.deepEqual(a.solution, b.solution);

// részben jó válasz: a visszajelzés megmondja
const ord = PACK.makeTask({ topic: "F8", sub: "after", level: 1, seed: 5 }, rng, u);
const half = ord.solution.map((v, i) => i === 0 ? "x" : v);
const r = ord.check(half);
assert.equal(r.ok, false); assert.match(r.feedback, /4 mező már jó/);

// három jó válasz egymás után a szint csillagát adja; rossz válasz nullázza a sorozatot
const L = typeLvl(u, "F8");
for (let i = 0; i < 3; i++) recordProgress(u, { topic: "F8", sub: "after", level: L }, 1);
assert.equal(typeState(u, "F8").stars, 1);
assert.equal(typeLvl(u, "F8"), 2);

// ismétlő kör: az elrontott feladat visszajön, ha elsőre jó, lekerül
const bad = PACK.makeTask({ topic: "F8", sub: "after", level: 2, seed: 123 }, rng, u);
PACK.record(u, bad, 0);
assert.equal(PACK.review.count(u), 1);
const again = PACK.review.plan(u, 5, rng)[0];
assert.deepEqual(PACK.makeTask(again, rng, u).solution, bad.solution);
PACK.record(u, bad, 1);
assert.equal(PACK.review.count(u), 0);

// egy azóta kivett altípus a régi mentésben: nem omlik össze, és nem kerül a körökbe
for (const gone of ["ranks", "edge"]) {
  const old = PACK.normUser({ types: {}, subs: { [`F8:${gone}`]: { n: 3, due: 1, last: [0, 0, 0] } }, review: [{ topic: "F8", sub: gone, level: 2, seed: 7 }] });
  assert.equal(PACK.review.count(old), 0);
  assert.deepEqual(PACK.review.plan(old, 5, rng), []);
  assert.ok(planMission(old, rng, 10).every(x => x.sub !== gone));
  assert.notEqual(PACK.makeTask({ topic: "F8", sub: gone, level: 2, seed: 7 }, rng, old).sub, gone);
}

// napi küldetés: a megadott számú, érvényes feladat
const plan = planMission(u, rng, 10);
assert.equal(plan.length, 10);
assert.ok(plan.every(p => PACK.topics.some(t => t.id === p.topic)));
console.log("pack.test: rendben");
