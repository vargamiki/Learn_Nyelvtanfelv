// ===== Közös segédfüggvények (DOM nélkül, Node-ban is futnak a tesztekhez) =====

// Véletlenszám-generátor: a közös keretből (magozható, a tesztekhez)
export { makeRng } from "../core/rng.js";

export const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const plain = html => String(html).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
// Felsorolás: "a, b és c"
export const list = xs => xs.length < 2 ? (xs[0] ?? "") : xs.slice(0, -1).join(", ") + " és " + xs[xs.length - 1];
