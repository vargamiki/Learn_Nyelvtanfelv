// ===== Magyar betűrend (DOM nélkül, tesztelhető) =====
// A kétjegyű (cs, dz, gy, ly, ny, sz, ty, zs) és a háromjegyű (dzs) betűk egy betűnek számítanak.
// A hosszú és rövid magánhangzó (a–á, o–ó, ö–ő, u–ú, ü–ű …) a betűrendben azonos; csak holtversenynél dönt
// (A magyar helyesírás szabályai, 12. kiadás, 14. c) pont): https://helyesiras.mta.hu/helyesiras/default/akh12#F2_4
// A kettőzött alakot (ssz, ccs, tty …) két egyszerű betűként kezeljük (ssz = sz + sz).
const ORDER = ["a", "b", "c", "cs", "d", "dz", "dzs", "e", "f", "g", "gy", "h", "i", "j", "k", "l", "ly", "m", "n", "ny", "o", "ö", "p", "q", "r", "s", "sz", "t", "ty", "u", "ü", "v", "w", "x", "y", "z", "zs"];
const PLAIN = { á: "a", é: "e", í: "i", ó: "o", ő: "ö", ú: "u", ű: "ü" };
const DOUBLED = [["ddzs", "dzs"], ["ccs", "cs"], ["ddz", "dz"], ["ggy", "gy"], ["lly", "ly"], ["nny", "ny"], ["ssz", "sz"], ["tty", "ty"], ["zzs", "zs"]];
const SINGLE = ["dzs", "cs", "dz", "gy", "ly", "ny", "sz", "ty", "zs"];

// A szó betűi (a kétjegyűek egyben): "Szabolcs" → ["sz","a","b","o","l","cs"]
export function letters(word) {
  const w = String(word).toLowerCase().normalize("NFC"), out = [];
  for (let i = 0; i < w.length;) {
    const d = DOUBLED.find(([long]) => w.startsWith(long, i));
    if (d) { out.push(d[1], d[1]); i += d[0].length; continue; }
    const s = SINGLE.find(x => w.startsWith(x, i));
    if (s) { out.push(s); i += s.length; continue; }
    out.push(w[i]); i++;
  }
  return out;
}
const rank = l => { const k = ORDER.indexOf(PLAIN[l] || l); return k < 0 ? 100 + l.charCodeAt(0) : k; };
// Az ékezet nélküli sorrendkulcs: két szó „betűrendben azonos”, ha a kulcsuk egyezik
export const abcKey = word => letters(word).map(l => String(rank(l)).padStart(3, "0")).join(".");

export function abcCompare(a, b) {
  const la = letters(a), lb = letters(b);
  for (let i = 0; i < Math.min(la.length, lb.length); i++) { const d = rank(la[i]) - rank(lb[i]); if (d) return d; }
  if (la.length !== lb.length) return la.length - lb.length;
  return String(a).toLowerCase() < String(b).toLowerCase() ? -1 : String(a).toLowerCase() > String(b).toLowerCase() ? 1 : 0;
}
export const abcSort = words => words.slice().sort(abcCompare);
// Az első n betű (a kétjegyű egy): a szinteknél ezzel mérjük, hányadik betűnél dől el a sorrend
export const lead = (word, n) => letters(word).slice(0, n).map(l => PLAIN[l] || l).join("|");

// „Csapda”: a két szó sorrendje fordított lenne, ha az á külön betű volna az a után (Ábel – András). Ezen látszik, ki ismeri a szabályt.
const splitRank = l => rank(l) + (PLAIN[l] ? 0.5 : 0);
function splitCompare(a, b) {
  const la = letters(a), lb = letters(b);
  for (let i = 0; i < Math.min(la.length, lb.length); i++) { const d = splitRank(la[i]) - splitRank(lb[i]); if (d) return d; }
  return la.length - lb.length;
}
export const isTrap = (a, b) => Math.sign(abcCompare(a, b)) !== Math.sign(splitCompare(a, b));
// A hibás sorrend, amely az ékezetes betűt külön betűnek veszi
export const splitSort = words => words.slice().sort(splitCompare);
