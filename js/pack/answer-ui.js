// ===== Betűsziget csomag: válaszadó felületek =====
// Feladatonként egy vezérlőt ad vissza (a keret szerződése: read, empty, auto, markWrong, markRight, lock, showCorrect).
// io: { submit(), answering(), toast(üzenet), focus?(elem) }
import { choiceUI } from "../core/answer-ui.js";
import { HUNGARIAN_KEYS } from "../core/answer-spec.js";
import { el, btn } from "../core/dom.js";
import { esc } from "./util.js";
import { checkAnswer } from "./check.js";
import { orderUI } from "./order-ui.js";

export function renderAnswer(A, box, io) {
  if (A.kind === "choice") return choiceUI(box, io, { options: A.options, correct: A.value, getValue: (_, index) => index, shortcuts: false });
  if (A.kind === "fields") return fieldsUI(A, box, io);
  if (A.kind === "order") return orderUI(A, box, io);
  throw new Error(`Ismeretlen válaszfajta: ${A.kind}`);
}

// Ha a feladatnak van kész ábrája (vizDone), a jó válasznál és a megoldás mutatásakor az kerül a feladat ábrája helyére.
export function withDoneViz(ui, box, vizDone) {
  if (!vizDone) return ui;
  for (const name of ["markRight", "showCorrect"]) {
    const orig = ui[name];
    ui[name] = () => { orig(); const viz = box.parentElement?.querySelector(".task-viz"); if (viz) viz.innerHTML = vizDone; };
  }
  return ui;
}

// „fields”: több szövegmező, mindegyik előtt a felirat. Enter: a következő mezőre, az utolsón ellenőriz.
// Hibás válasznál csak a rossz mező pirosodik, a jó marad.
function fieldsUI(A, box, io) {
  const rows = el("div", "fields"), inputs = [];
  let active = null;
  A.value.forEach((_, k) => {
    const row = el("div", "ans-row"), i = el("input", "typeinp");
    i.type = "text"; i.autocomplete = "off"; i.autocapitalize = "off"; i.spellcheck = false; i.setAttribute("autocorrect", "off");
    i.setAttribute("aria-label", A.labels?.[k] ?? `${k + 1}. mező`);
    i.addEventListener("focus", () => { active = i; });
    i.addEventListener("input", () => { i.classList.remove("wrong"); });
    i.addEventListener("keydown", e => {
      if (e.key !== "Enter" || e.isComposing || e.keyCode === 229) return;
      e.preventDefault();
      const next = inputs.slice(k + 1).find(x => !x.disabled && !x.value.trim());
      if (next) next.focus(); else io.submit();
    });
    row.append(el("span", "unit", esc(A.labels?.[k] ?? "")), i);
    rows.append(row); inputs.push(i);
  });
  box.append(rows);
  if (A.extraKeys) {
    const bar = el("div", "xkeys");
    bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Ékezetes betűk");
    HUNGARIAN_KEYS.forEach(ch => {
      const b = btn("xkey", ""); b.textContent = ch;
      b.addEventListener("mousedown", e => e.preventDefault());
      b.addEventListener("click", () => {
        if (!io.answering() || !active || active.disabled) return;
        const a = active.selectionStart ?? active.value.length, z = active.selectionEnd ?? a;
        active.value = active.value.slice(0, a) + ch + active.value.slice(z);
        active.setSelectionRange?.(a + 1, a + 1); active.classList.remove("wrong"); active.focus();
      });
      bar.append(b);
    });
    box.append(bar);
  }
  const ui = { auto: false, empty: "Írj be mindegyik mezőbe!", inputs };
  ui.read = () => (inputs.some(i => !i.value.trim()) ? null : inputs.map(i => i.value.trim()));
  ui.markWrong = () => {
    const parts = checkAnswer(A, inputs.map(i => i.value)).parts || [];
    inputs.forEach((i, k) => { i.classList.remove("wrong"); if (!parts[k]) { void i.offsetWidth; i.classList.add("wrong"); } });
  };
  ui.markRight = () => inputs.forEach(i => { i.classList.remove("wrong"); i.classList.add("right"); i.disabled = true; });
  ui.lock = () => inputs.forEach(i => { i.disabled = true; });
  ui.showCorrect = () => inputs.forEach((i, k) => { i.value = A.value[k]; i.classList.remove("wrong"); i.classList.add("right"); i.disabled = true; });
  io.focus?.(inputs[0]);
  return ui;
}
