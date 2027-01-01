// ===== Sorba rakó felület („order”): szavak húzása számozott üres mezőkbe =====
// Húzás ujjal vagy egérrel (pointer események, iPaden is); koppintásra a szó a következő üres mezőbe ugrik,
// a mezőben lévő szó koppintásra visszamegy. Foglalt mezőre húzva a két szó helyet cserél.
// Több szó is lehet, mint mező (A.options > A.value); A.labels: a mezők felirata, ha nem 1., 2., 3. …
import { el, btn } from "../core/dom.js";

const DRAG_MIN = 6; // ennyi képpont elmozdulás alatt koppintásnak számít

export function orderUI(A, box, io) {
  const n = A.value.length, slots = new Array(n).fill(null); // slots[hely] = a szólap, vagy null
  let done = false, moved = false;
  const live = () => !done && io.answering();
  const wrap = el("div", "ord"), pool = el("div", "ord-pool"), list = el("div", "ord-slots");
  const name = k => A.labels?.[k] ?? `${k + 1}.`;
  const boxes = A.value.map((_, k) => {
    const row = el("div", "ord-slot"), hole = el("div", "ord-box");
    row.append(el("span", "ord-n", name(k)), hole); list.append(row);
    return hole;
  });
  // minden szónak állandó helye van a készletben, így kihúzáskor semmi nem ugrik el
  const tiles = A.options.map(word => {
    const home = el("div", "ord-home"), b = btn("tile", "");
    b.textContent = word; home.append(b); pool.append(home);
    const tile = { word, home, b };
    b.addEventListener("click", e => {
      const skip = moved && e.detail; // a húzást záró kattintás nem koppintás (billentyűnél a detail 0)
      moved = false;
      if (skip || !live()) return;
      if (slots.includes(tile)) put(tile, -1);
      else { const free = slots.indexOf(null); if (free >= 0) put(tile, free); }
    });
    dragging(tile);
    return tile;
  });
  wrap.append(pool, list); box.append(wrap);

  const label = (tile, k) => tile.b.setAttribute("aria-label", k < 0 ? tile.word : `${tile.word}, ${name(k)} hely`);
  // a szót a k. mezőbe teszi (k = -1: vissza a készletbe)
  function put(tile, k) {
    const from = slots.indexOf(tile), other = k >= 0 ? slots[k] : null;
    if (from === k) return;
    const focused = document.activeElement === tile.b;
    if (from >= 0) slots[from] = null;
    if (other) { if (from >= 0) { slots[from] = other; boxes[from].append(other.b); } else other.home.append(other.b); label(other, from); }
    if (k >= 0) { slots[k] = tile; boxes[k].append(tile.b); } else tile.home.append(tile.b);
    label(tile, k);
    tiles.forEach(t => t.b.classList.remove("wrong"));
    if (focused) tile.b.focus({ preventScroll: true });
  }

  // melyik mező van a pont alatt; a mezők között a legközelebbi számít
  function slotAt(x, y) {
    const r = list.getBoundingClientRect();
    if (x < r.left - 10 || x > r.right + 10 || y < r.top - 20 || y > r.bottom + 20) return -1;
    const far = boxes.map(h => { const q = h.getBoundingClientRect(); return Math.abs(y - (q.top + q.bottom) / 2); });
    return far.indexOf(Math.min(...far));
  }
  function dragging(tile) {
    const b = tile.b;
    let start = null, on = false;
    const mark = k => boxes.forEach((h, i) => h.classList.toggle("over", i === k));
    const stop = () => { start = null; on = false; b.classList.remove("drag"); b.style.transform = ""; mark(-1); };
    b.addEventListener("pointerdown", e => {
      if (!live() || e.button || start) return;
      moved = false; start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      try { b.setPointerCapture(e.pointerId); } catch { /* a húzás enélkül is működik, amíg a szó az ujj alatt van */ }
    });
    b.addEventListener("pointermove", e => {
      if (!start || e.pointerId !== start.id) return;
      if (!live()) return stop();
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!on && Math.hypot(dx, dy) < DRAG_MIN) return;
      on = moved = true; b.classList.add("drag");
      b.style.transform = `translate(${dx}px, ${dy}px)`;
      mark(slotAt(e.clientX, e.clientY));
    });
    b.addEventListener("pointerup", e => {
      if (!start || e.pointerId !== start.id) return;
      const drop = on && live(); stop();
      if (drop) put(tile, slotAt(e.clientX, e.clientY)); // a mezőkön kívül elengedve visszamegy a készletbe
    });
    b.addEventListener("pointercancel", e => { if (start && e.pointerId === start.id) stop(); });
  }

  const lock = () => { done = true; tiles.forEach(t => { t.b.disabled = true; }); };
  const green = () => { tiles.forEach(t => { t.b.classList.remove("wrong"); t.b.classList.add("locked"); }); lock(); };
  return {
    auto: false, empty: "Húzz egy szót mindegyik mezőbe!",
    read: () => (slots.includes(null) ? null : slots.map(t => t.word)),
    // csak a rossz helyen álló szavakat jelöli; minden szó mozgatható marad
    markWrong: () => slots.forEach((t, k) => { if (t) { t.b.classList.remove("wrong"); if (t.word !== A.value[k]) { void t.b.offsetWidth; t.b.classList.add("wrong"); } } }),
    markRight: green,
    lock,
    showCorrect: () => { A.value.forEach((w, k) => put(tiles.find(t => t.word === w), k)); green(); },
    dispose: lock,
  };
}
