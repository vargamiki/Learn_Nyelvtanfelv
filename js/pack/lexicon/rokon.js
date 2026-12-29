// ===== Rokon értelmű és ellentétes szavak (F4) =====
// Csak szavak, a hivatalos lapok szövege nem másolódik. Forrás: a 0. fázis szólistája (SZOLISTA.md 1–2. szakasz),
// a javítókulcsok szerint; a nem ellenőrzött (?) tételek kimaradtak. A „jókedvű – szomorú” és a „kutyagol – álldogál” párt a karbantartó jóváhagyta (2026-12-29).
// Felépítés:
//   CLUSTERS  egymással rokon értelmű szavak csoportjai (a csoport egyetlen szóból is állhat); p = szófaj
//   ANT       ellentétes párok; a viszony a CSOPORTOKRA vonatkozik: ha mély – sekély, akkor a „sekély” csoport
//             minden szava ellentéte a „mély” csoport minden szavának (ez a szótár, amely a több megoldást elfogadja)
//   NEAR      egymáshoz közeli jelentésű szavak, amelyek nem rokon értelműek: nem kerülhetnek egymás mellé
//             hibás válaszlehetőségnek
// A forráson túli csoportbővítéseket a karbantartó jóváhagyta (2026-12-29): apró/kicsiny/pöttöm/pirinyó, szorgalmas/szorgos,
// lusta/tunya, gyermek/kölyök/gyerek, a félénk csoportban a gyáva, a fösvény csoportban a szűkmarkú.
// A „rokon értelmű” itt a gyerekeknek szóló, feladatlapi értelem (a kulcs párjai és a velük egy csoportba tett szavak).
const C = (p, ...ws) => ({ p, w: ws });

export const CLUSTERS = [
  // melléknevek
  C("adj", "gazdag", "jómódú"), C("adj", "szomorú", "mélabús"), C("adj", "mosolygós", "kedélyes"), C("adj", "kimerült", "fáradt"),
  C("adj", "apró", "kicsiny", "pöttöm", "pirinyó"), C("adj", "fösvény", "fukar", "zsugori", "garasoskodó", "szűkmarkú"),
  C("adj", "dölyfös", "kevély"), C("adj", "bátor", "merész", "vakmerő"), C("adj", "makrancos", "csökönyös"),
  C("adj", "félénk", "bátortalan", "gyámoltalan", "gyáva"), C("adj", "csinos", "takaros"), C("adj", "ravasz", "fondorlatos"),
  C("adj", "szorgalmas", "szorgos"), C("adj", "lusta", "tunya"),
  C("adj", "nyugodt"), C("adj", "jókedvű"), C("adj", "izgatott"), C("adj", "mély"), C("adj", "sekély"), C("adj", "szigorú"), C("adj", "engedékeny"),
  C("adj", "vékony"), C("adj", "vastag"), C("adj", "tékozló"), C("adj", "alázatos"), C("adj", "engedelmes"),
  C("adj", "kiadós"), C("adj", "szűkös"), C("adj", "bőkezű"), C("adj", "óriási"), C("adj", "hideg"), C("adj", "meleg"),
  // igék
  C("ige", "nevet", "mosolyog"), C("ige", "dorgál", "korhol"), C("ige", "pazarol", "tékozol"), C("ige", "kutyagol", "bandukol"),
  C("ige", "csacsog", "fecseg"),
  C("ige", "dicsér"), C("ige", "álldogál"), C("ige", "takarékoskodik"), C("ige", "hallgat"), C("ige", "suttog"), C("ige", "ordít"), C("ige", "sétál"),
  C("ige", "rohan"), C("ige", "szétszed"), C("ige", "összerak"), C("ige", "javul"), C("ige", "romlik"), C("ige", "tol"), C("ige", "húz"),
  // főnevek, határozószók
  C("fn", "gyermek", "kölyök", "gyerek"), C("fn", "banya", "boszorkány"), C("fn", "felnőtt"),
  C("hat", "lenn"), C("hat", "fenn"),
];

export const ANT = [
  ["mély", "sekély"], ["bátor", "félénk"], ["nyugodt", "izgatott"], ["szorgalmas", "lusta"], ["szigorú", "engedékeny"],
  ["szétszed", "összerak"], ["gyerek", "felnőtt"], ["suttog", "ordít"], ["sétál", "rohan"], ["vékony", "vastag"],
  ["dorgál", "dicsér"], ["pazarol", "takarékoskodik"], ["csacsog", "hallgat"], ["fukar", "tékozló"], ["alázatos", "kevély"],
  ["gyáva", "vakmerő"], ["engedelmes", "csökönyös"], ["kiadós", "szűkös"], ["szorgos", "tunya"], ["bőkezű", "szűkmarkú"],
  ["pöttöm", "óriási"], ["lenn", "fenn"], ["javul", "romlik"], ["hideg", "meleg"], ["tol", "húz"],
  ["jókedvű", "szomorú"], ["kutyagol", "álldogál"],
];

export const NEAR = [
  ["engedékeny", "engedelmes"], ["bőkezű", "tékozló"], ["sétál", "kutyagol", "bandukol", "álldogál"], ["jókedvű", "mosolygós", "kedélyes"],
  ["kimerült", "lusta", "tunya"], ["szűkös", "fösvény"],
];

// ----- származtatott szerkezetek -----
const clusterOf = new Map();
CLUSTERS.forEach((c, i) => { c.id = i; c.w.forEach(w => { if (clusterOf.has(w)) throw new Error(`rokon.js: „${w}” két csoportban van`); clusterOf.set(w, c); }); });

const opposite = new Map(CLUSTERS.map(c => [c.id, new Set()]));
for (const [a, b] of ANT) {
  const ca = clusterOf.get(a), cb = clusterOf.get(b);
  if (!ca || !cb) throw new Error(`rokon.js: ismeretlen szó az ellentét-párban: ${a} – ${b}`);
  if (ca === cb) throw new Error(`rokon.js: ${a} és ${b} egy csoportban van, ellentét nem lehet`);
  opposite.get(ca.id).add(cb.id); opposite.get(cb.id).add(ca.id);
}

export const WORDS = [...clusterOf.keys()];
export const posOf = w => clusterOf.get(w).p;
export const synOf = w => clusterOf.get(w).w.filter(x => x !== w);
export const antOf = w => [...opposite.get(clusterOf.get(w).id)].flatMap(i => CLUSTERS[i].w);
export const nearOf = w => {
  const mine = new Set(clusterOf.get(w).w);
  return NEAR.filter(g => g.some(x => mine.has(x))).flat().filter(x => !mine.has(x));
};
// Minden, ami az adott szóhoz közeli (rokon, ellentét, közeli): ezek nem lehetnek hibás válaszlehetőségek
export const relatedTo = w => new Set([w, ...synOf(w), ...antOf(w), ...nearOf(w)]);
// A viszony szavai: "syn" | "ant"
export const relOf = (rel, w) => rel === "syn" ? synOf(w) : antOf(w);
export const otherRel = rel => rel === "syn" ? "ant" : "syn";
