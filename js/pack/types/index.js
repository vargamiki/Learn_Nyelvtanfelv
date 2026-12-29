// ===== Feladattípusok nyilvántartása =====
// Új típus felvétele: új fájl a types mappában + egy sor ide. A sorrend = a szigetek sorrendje a térképen.
import F8 from "./f8_beturend.js";

export const TYPES = [F8];

// Még nem elkészült típusok – a térképen „hamarosan” szigetként jelennek meg
export const COMING = [];

export const typeById = id => TYPES.find(t => t.id === id);

// Elérhető altípusok egy szinten (minLvl / maxLvl szerint)
export const subsFor = (T, lvl) => T.subs.filter(s => (s.minLvl || 1) <= lvl && (s.maxLvl || 3) >= lvl);

// Feladat készítése: a generátor eredményét kiegészítjük az azonosítókkal
export function makeTask(T, subId, lvl, rng) {
  const s = T.subs.find(x => x.id === subId) || subsFor(T, lvl)[0];
  const task = s.gen(rng, lvl);
  return { ...task, type: T.id, sub: s.id, lvl };
}
