// ===== Betűrács-felület („grid”): a szavak kijelölése húzással =====
// Húzás ujjal vagy egérrel az egyik végbetűtől a másikig (vízszintesen, függőlegesen vagy átlósan);
// kijelölt négyzetre koppintva a kijelölés törlődik. Ellenőrzés után a hibás kijelölés piros, a jó zöld.
import { el } from "../core/dom.js";
import { findAll } from "./letter-grid.js";
import { checkAnswer } from "./check.js";
import { esc } from "./util.js";

// a nyolc irány 45 fokonként, jobbra kezdve, az óramutató járása szerint: [sor-, oszloplépés]
const STEPS = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
const TAP = 0.6; // ennyi cellányi elmozdulás alatt koppintásnak számít

export function gridUI(A, box, io) {
  const n = A.rows.length, need = A.value.length;
  let found = [], shown = [], drag = null, done = false; // shown: a helyes helyek magyarázatkor; found: [{ cells: [[sor, oszlop], …], state: "on" | "right" | "wrong" }]
  const live = () => !done && io.answering();
  const grid = el("div", "lg"), list = el("p", "lg-list soft small");
  grid.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
  grid.style.maxWidth = `${n * 46}px`;
  grid.setAttribute("role", "group"); grid.setAttribute("aria-label", "Betűrács: húzd végig az ujjad a szó betűin");
  list.setAttribute("aria-live", "polite");
  const cells = A.rows.map(row => row.map(ch => { const c = el("div", "lg-cell", esc(ch.toUpperCase())); grid.append(c); return c; }));
  box.append(grid, list);

  const word = f => f.cells.map(([r, c]) => A.rows[r][c]).join("");
  const has = (f, [r, c]) => f.cells.some(([y, x]) => y === r && x === c);
  function paint(preview = []) {
    cells.flat().forEach(c => c.classList.remove("on", "right", "wrong", "sel"));
    // közös betűnél a piros látszik
    for (const state of ["on", "right", "wrong"]) for (const f of found) if (f.state === state) for (const [r, c] of f.cells) {
      cells[r][c].classList.remove("on", "right");
      cells[r][c].classList.add(state);
    }
    // a helyes hely a hibás kijelölés keresztezésénél is zöld
    for (const f of shown) for (const [r, c] of f.cells) { cells[r][c].classList.remove("on", "wrong"); cells[r][c].classList.add("right"); }
    for (const [r, c] of preview) cells[r][c].classList.add("sel");
    list.textContent = found.length ? `Kijelölve: ${found.map(f => word(f).toUpperCase()).join(", ")}` : "";
  }

  // a pont helye cellában mérve (0,0 a rács bal felső sarka)
  function at(e) {
    const b = grid.getBoundingClientRect();
    return [(e.clientY - b.top) / (b.height / n), (e.clientX - b.left) / (b.width / n)];
  }
  // egyenes a kezdő cellától a pont felé: a legközelebbi a nyolc irány közül, a rácson belül
  function line([r, c], e) {
    const [y, x] = at(e), dy = y - r - .5, dx = x - c - .5;
    if (Math.hypot(dx, dy) < TAP) return [[r, c]];
    const k = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8, [sr, sc] = STEPS[k];
    let len = Math.round(sr && sc ? (Math.abs(dx) + Math.abs(dy)) / 2 : Math.max(Math.abs(dx), Math.abs(dy)));
    const inside = i => i >= 0 && i < n;
    while (len > 0 && !(inside(r + sr * len) && inside(c + sc * len))) len--;
    return Array.from({ length: len + 1 }, (_, i) => [r + sr * i, c + sc * i]);
  }

  function choose(picked) {
    if (picked.length === 1) { // koppintás: az utoljára húzott, ezt a négyzetet tartalmazó kijelölés törlődik
      const k = found.findLastIndex(f => has(f, picked[0]));
      if (k >= 0) found.splice(k, 1);
      return;
    }
    if (found.some(f => f.cells.length === picked.length && picked.every(p => has(f, p)))) return;
    if (found.length >= need) { io.toast(need === 1 ? "Előbb töröld a kijelölést: koppints rá!" : "Előbb törölj egy kijelölést: koppints rá!"); return; }
    found.push({ cells: picked, state: "on" });
  }

  const stop = () => { drag = null; paint(); };
  grid.addEventListener("pointerdown", e => {
    if (!live() || e.button || drag) return;
    const [r, c] = at(e).map(Math.floor);
    if (!cells[r]?.[c]) return;
    e.preventDefault();
    drag = { from: [r, c], id: e.pointerId };
    try { grid.setPointerCapture(e.pointerId); } catch { /* a húzás enélkül is működik, amíg az ujj a rács fölött van */ }
    paint([drag.from]);
  });
  grid.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!live()) return stop();
    paint(line(drag.from, e));
  });
  grid.addEventListener("pointerup", e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (live()) choose(line(drag.from, e));
    stop();
  });
  grid.addEventListener("pointercancel", e => { if (drag && e.pointerId === drag.id) stop(); });

  const lock = () => { done = true; drag = null; paint(); };
  const solved = () => findAll(A.rows, A.value).map(f => ({ cells: f.cells, state: "right" }));
  return {
    auto: false, empty: need === 1 ? "Jelöld ki a szót a rácsban!" : `Jelöld ki mind a ${need} szót a rácsban!`,
    read: () => (found.length < need ? null : found.map(word)),
    markWrong: () => { const { parts = [] } = checkAnswer(A, found.map(word)); found.forEach((f, k) => { f.state = parts[k] ? "right" : "wrong"; }); paint(); },
    markRight: () => { found.forEach(f => { f.state = "right"; }); lock(); },
    // a keret a magyarázat elején hívja: a helyes helyek rögtön látszanak, nem csak az utolsó lépésnél
    lock: () => { shown = solved(); lock(); },
    showCorrect: () => { found = solved(); shown = []; lock(); },
    dispose: lock,
  };
}
