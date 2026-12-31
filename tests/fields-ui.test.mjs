// A „fields” válaszfelület (több szövegmező) – szimulált DOM, nem böngészőteszt
import assert from "node:assert/strict";
import { installFakeDom } from "./fake-dom.mjs";
const { box, key } = installFakeDom();
const { PACK } = await import("../js/pack/index.js");
const { makeRng } = await import("../js/pack/util.js");

const io = () => { const sent = []; return { sent, answering: () => true, submit() { sent.push(1); }, toast() {}, focus() {}, signal: new AbortController().signal }; };
const task = PACK.makeTask({ topic: "F3", sub: "bank", level: 2, seed: 11 }, makeRng(1), PACK.newUser());
const root = box(), api = io(), ui = task.render(root, api);
const inputs = root.querySelectorAll("input");
assert.equal(inputs.length, 3, "három mező a három szóláshoz");
assert.equal(ui.read(), null, "üres mezőkkel nincs válasz");
assert.match(ui.empty, /mindegyik/);

// Enter az első mezőből a másodikra lép, nem ellenőriz; az utolsó üres mezőig
inputs[0].value = task.solution[0];
inputs[0].dispatchEvent(key("Enter"));
assert.equal(api.sent.length, 0);
inputs.forEach((i, k) => { i.value = task.solution[k]; });
assert.deepEqual(ui.read(), task.solution);
inputs[2].dispatchEvent(key("Enter"));
assert.equal(api.sent.length, 1, "az utolsó mezőből Enter ellenőriz");

// csak a hibás mező pirosodik
inputs[1].value = "xxx";
ui.markWrong();
assert.ok(!inputs[0].classList.contains("wrong") && inputs[1].classList.contains("wrong") && !inputs[2].classList.contains("wrong"));
// begépelés után a piros jelzés eltűnik
inputs[1].dispatchEvent(new Event("input"));
assert.ok(!inputs[1].classList.contains("wrong"));

// a jó válasz mutatása és zárolás
ui.showCorrect();
assert.deepEqual(inputs.map(i => i.value), task.solution);
assert.ok(inputs.every(i => i.disabled && i.classList.contains("right")));

// ékezetes betűk gombsora van
assert.ok(root.querySelector(".xkeys"), "ékezetes billentyűk a szövegmezők alatt");
// a mező osztályának van stílusa: hibásnál piros keret és halványpiros háttér, és ez a fókusz stílusa után áll
const { readFileSync } = await import("node:fs");
const css = ["style.css", "pack.css"].map(f => readFileSync(new URL(`../css/${f}`, import.meta.url), "utf8")).join("\n");
const cls = inputs[0].className.split(" ")[0], wrongRule = css.match(new RegExp(`\\.${cls}\\.wrong[^{]*\\{([^}]*)\\}`));
assert.ok(wrongRule, `.${cls}.wrong: nincs stílusa`);
assert.match(wrongRule[1], /border-color: var\(--bad\)/);
assert.match(wrongRule[1], /background: var\(--badbg\)/);
assert.ok(css.lastIndexOf(`.${cls}.wrong`) > css.lastIndexOf(`.${cls}:focus {`), "a piros a fókuszban lévő mezőn is látszik");

console.log("fields-ui.test: rendben");
