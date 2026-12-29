// ===== F7 – Összetett szavak =====
// A hivatalos lapok összetett szavas feladatai: közös szó keresése („pók ___ szoba”: pókháló, hálószoba), hiányzó állatnév
// („___ vasút – régi közlekedési eszköz”) és négytagú szó kiegészítése szótagokból. A szavak a lapokról valók
// (lexicon/osszetett.js), a megoldást a javítókulcs adja; a kulcs csak a felsorolt megoldásokat fogadja el.
// Szintek: 1 = három válaszlehetőség; 2 = négy lehetőség (szótagoknál szóbank, több felesleges szótaggal); 3 = be kell gépelni.
import { LINKS, FILL, ANIMAL_ROWS, ANIMALS, SYLLABLES } from "../lexicon/osszetett.js";
import { esc } from "../util.js";

const q = s => `<b>${esc(s)}</b>`;
const chips = words => `<div class="chips" style="gap:8px;margin:8px 0">${words.map(x => `<span class="chip" style="font-size:1.1em">${esc(x)}</span>`).join("")}</div>`;
const GENERIC = "Segít, ha kimondod a két összetett szót egymás után.";
const typed = (label, value, alts) => ({ kind: "fields", labels: [label], value: [value], ...(alts?.length ? { alts: [alts] } : {}), extraKeys: true });

// 1) Közös szó: a + w és w + b is összetett szó
const linkSub = { id: "kozos", name: "Melyik szó illik a két szó közé?", gen(rng, lvl) {
  const r = rng.pick(LINKS), ans = r.w, all = [ans, ...r.alt];
  const body = `${q(r.a)} <b>______</b> ${q(r.b)}`;
  const hint = "Keress olyan szót, amelyik az első szó után is, és a második szó előtt is állhat.";
  const base = [hint, "Például: ablak – mosó – gép. Az „ablakmosó” és a „mosógép” is összetett szó.", `Próbáld ki az első szóval: ${esc(r.a)}…, majd a másodikkal: …${esc(r.b)}.`];
  const steps = [`${q(r.a + ans)} és ${q(ans + r.b)}: a közös szó ${q(ans)}.${r.alt.length ? ` A kulcs ezeket is elfogadja: ${r.alt.map(q).join(", ")}.` : ""}`];
  if (lvl >= 3) return { q: `Írd be a közös szót!<br>${body}`, ans: typed("közös szó", ans, r.alt), hint, help: [...base, `A szó <b>${esc(ans[0])}</b> betűvel kezdődik.`, GENERIC], steps };
  const options = rng.shuffle([ans, ...rng.sample(FILL, lvl === 1 ? 2 : 3)]);
  return { q: `Melyik szó illik a két szó közé úgy, hogy mindkét oldalon összetett szót kapsz?<br>${body}`, ans: { kind: "choice", options, value: options.indexOf(ans) }, hint, help: [...base, GENERIC], steps };
} };

// 2) Hiányzó állatnév az összetett szó elején
const animalSub = { id: "allat", name: "Melyik állat neve hiányzik?", gen(rng, lvl) {
  const r = rng.pick(ANIMAL_ROWS), ans = r.pre;
  const shown = r.w.map(w => q("___" + w)).join(", ");
  const body = r.def ? `${shown} – ${esc(r.def)}` : shown;
  const full = r.w.map(w => q(ans + w)).join(", ");
  const hint = r.def ? "A meghatározás megmondja, melyik szóról van szó." : "Olyan állatnevet keress, amelyből mindkét szónál összetett szó lesz.";
  const base = [hint, "Tedd az állat nevét a pontvonal helyére, és mondd ki az egész szót.", r.def ? "Gondold végig, melyik állat neve tartozik a meghatározáshoz." : "Mindegyik szót ellenőrizd: az állatnévvel együtt értelmes szót kell kapnod."];
  const steps = [`${full}${r.def ? ` – ${esc(r.def)}` : ""}.`];
  if (lvl >= 3) return { q: `Írd be a hiányzó állatnevet!<br>${body}`, ans: typed("állat", ans), hint, help: [...base, `A szó <b>${esc(ans[0])}</b> betűvel kezdődik.`, GENERIC], steps };
  const options = rng.shuffle([ans, ...rng.sample(ANIMALS.filter(x => x !== ans), lvl === 1 ? 2 : 3)]);
  return { q: `Melyik állat neve hiányzik az összetett szó elejéről?<br>${body}`, ans: { kind: "choice", options, value: options.indexOf(ans) }, hint, help: [...base, GENERIC], steps };
} };

// 3) Négytagú szó: a 2. és 3. szótagot kell pótolni
const syllableSub = { id: "szotag", name: "Egészítsd ki a négytagú szót!", gen(rng, lvl) {
  const r = rng.pick(SYLLABLES), [s1, s2, s3, s4] = r.parts;
  const extra = rng.shuffle(SYLLABLES.filter(x => x !== r).flatMap(x => [x.parts[1], x.parts[2]]).filter((x, i, a) => x !== s2 && x !== s3 && a.indexOf(x) === i)).slice(0, lvl === 1 ? 2 : 4);
  const bank = lvl >= 3 ? "" : chips(rng.shuffle([s2, s3, ...extra]));
  const hint = "Mondd ki a szót hangosan, és tapsold végig a szótagokat.";
  const help = [hint, "A szónak négy szótagja van: az első és az utolsó adott, a középső kettőt kell megtalálnod.", "A hiányzó szótagok együtt egy értelmes szót adnak ki.", `A második szótag <b>${esc(s2[0])}</b> betűvel kezdődik.`, GENERIC];
  return { q: `Egészítsd ki a négytagú szót a hiányzó szótagokkal!<br>${q(s1)} – ___ – ___ – ${q(s4)}${bank}`, ans: { kind: "fields", labels: ["2. szótag", "3. szótag"], value: [s2, s3], extraKeys: true }, hint, help, steps: [`A szó: ${q(r.word)} (${r.parts.map(esc).join(" – ")}).`] };
} };

export default { id: "F7", name: "Összetett szavak", island: { name: "Összetét-sziget", emoji: "🧩", color: "#84cc16" }, subs: [linkSub, animalSub, syllableSub] };
