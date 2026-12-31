// ===== Feladattípusok nyilvántartása =====
// Új típus felvétele: új fájl a types mappában + egy sor ide. A sorrend = a szigetek sorrendje a térképen.
import F3 from "./f3_szolas.js";
import F4 from "./f4_rokon.js";
import F5 from "./f5_elvalasztas.js";
import F6 from "./f6_betu.js";
import F7 from "./f7_osszetett.js";
import F8 from "./f8_beturend.js";
import F9 from "./f9_hibas.js";
import F10 from "./f10_alak.js";
import F11 from "./f11_szoalkotas.js";
import F12 from "./f12_betuhalo.js";
import F13 from "./f13_kakukktojas.js";

export const TYPES = [F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13];

// Még nem elkészült típusok – a térképen „hamarosan” szigetként jelennek meg
export const COMING = [];

export const typeById = id => TYPES.find(t => t.id === id);

// Megvan-e még az altípus? (a mentésben egy azóta kivett feladat is szerepelhet)
export const hasSub = (topic, sub) => !!typeById(topic)?.subs.some(s => s.id === sub);

// Elérhető altípusok egy szinten (minLvl / maxLvl szerint)
export const subsFor = (T, lvl) => T.subs.filter(s => (s.minLvl || 1) <= lvl && (s.maxLvl || 3) >= lvl);

// Feladat készítése: a generátor eredményét kiegészítjük az azonosítókkal
export function makeTask(T, subId, lvl, rng) {
  const s = T.subs.find(x => x.id === subId) || subsFor(T, lvl)[0];
  const task = s.gen(rng, lvl);
  return { ...task, type: T.id, sub: s.id, lvl };
}
