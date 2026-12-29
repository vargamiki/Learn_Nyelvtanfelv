// ===== Igealakok és mondatkeretek (F10) =====
// A hivatalos lapok (2025/1–2, 2026/1–2) mondatkiegészítő feladatai: a megadott igét a mondat jelzőszava és a személy szerint kell
// ragozni („Bárcsak ___ (elmegy – mi)”, „Tegnap a gyerekek ___ (elmegy – ők)”). A lapok szövegét nem másoljuk, a mondatok és a
// ragozási tábla SAJÁT megfogalmazásúak, a lapok mintáját követik: a karbantartó jóváhagyása kell a táblához és a mondatokhoz.
// Csak tárgyatlan (alanyi ragozású), nem -ik végű igék szerepelnek, hogy minden alak egyértelmű legyen.

export const PERSONS = ["én", "te", "ő", "mi", "ti", "ők"];

// Minden ige: ind = jelen idő, past = múlt idő, cond = feltételes mód, imp = felszólító mód; hat alak: én, te, ő, mi, ti, ők
export const VERBS = {
  pihen:  { ind: ["pihenek", "pihensz", "pihen", "pihenünk", "pihentek", "pihennek"],
            past: ["pihentem", "pihentél", "pihent", "pihentünk", "pihentetek", "pihentek"],
            cond: ["pihennék", "pihennél", "pihenne", "pihennénk", "pihennétek", "pihennének"],
            imp: ["pihenjek", "pihenj", "pihenjen", "pihenjünk", "pihenjetek", "pihenjenek"] },
  olvas:  { ind: ["olvasok", "olvasol", "olvas", "olvasunk", "olvastok", "olvasnak"],
            past: ["olvastam", "olvastál", "olvasott", "olvastunk", "olvastatok", "olvastak"],
            cond: ["olvasnék", "olvasnál", "olvasna", "olvasnánk", "olvasnátok", "olvasnának"],
            imp: ["olvassak", "olvass", "olvasson", "olvassunk", "olvassatok", "olvassanak"] },
  tanul:  { ind: ["tanulok", "tanulsz", "tanul", "tanulunk", "tanultok", "tanulnak"],
            past: ["tanultam", "tanultál", "tanult", "tanultunk", "tanultatok", "tanultak"],
            cond: ["tanulnék", "tanulnál", "tanulna", "tanulnánk", "tanulnátok", "tanulnának"],
            imp: ["tanuljak", "tanulj", "tanuljon", "tanuljunk", "tanuljatok", "tanuljanak"] },
  sétál:  { ind: ["sétálok", "sétálsz", "sétál", "sétálunk", "sétáltok", "sétálnak"],
            past: ["sétáltam", "sétáltál", "sétált", "sétáltunk", "sétáltatok", "sétáltak"],
            cond: ["sétálnék", "sétálnál", "sétálna", "sétálnánk", "sétálnátok", "sétálnának"],
            imp: ["sétáljak", "sétálj", "sétáljon", "sétáljunk", "sétáljatok", "sétáljanak"] },
  elmegy: { ind: ["elmegyek", "elmész", "elmegy", "elmegyünk", "elmentek", "elmennek"],
            past: ["elmentem", "elmentél", "elment", "elmentünk", "elmentetek", "elmentek"],
            cond: ["elmennék", "elmennél", "elmenne", "elmennénk", "elmennétek", "elmennének"],
            imp: ["elmenjek", "elmenj", "elmenjen", "elmenjünk", "elmenjetek", "elmenjenek"] },
  odaér:  { ind: ["odaérek", "odaérsz", "odaér", "odaérünk", "odaértek", "odaérnek"],
            past: ["odaértem", "odaértél", "odaért", "odaértünk", "odaértetek", "odaértek"],
            cond: ["odaérnék", "odaérnél", "odaérne", "odaérnénk", "odaérnétek", "odaérnének"],
            imp: ["odaérjek", "odaérj", "odaérjen", "odaérjünk", "odaérjetek", "odaérjenek"] },
  megáll: { ind: ["megállok", "megállsz", "megáll", "megállunk", "megálltok", "megállnak"],
            past: ["megálltam", "megálltál", "megállt", "megálltunk", "megálltatok", "megálltak"],
            cond: ["megállnék", "megállnál", "megállna", "megállnánk", "megállnátok", "megállnának"],
            imp: ["megálljak", "megállj", "megálljon", "megálljunk", "megálljatok", "megálljanak"] },
};

// Óhajtó („Bárcsak …”, feltételes mód) és kérő/felszólító mondatok. v = ige, p = személy (PERSONS indexe),
// a = a mondat a hiány előtt, b = utána. A jelzőszó (Bárcsak, Kérlek, Hadd, hogy) kizárja a másik két módot.
const M = (m, v, p, a, b) => ({ m, v, p, a, b });
export const MOOD_ROWS = [
  M("cond", "elmegy", 3, "Bárcsak mi", "a hétvégén a tengerhez!"),
  M("cond", "pihen", 4, "Bárcsak ti is", "még egy kicsit velünk a padon!"),
  M("cond", "odaér", 3, "Bárcsak hamar", "a hegy tetejére!"),
  M("cond", "tanul", 0, "Bárcsak én többet", "a dolgozatra!"),
  M("cond", "sétál", 5, "Bárcsak ők is", "velünk a ligetben!"),
  M("cond", "elmegy", 1, "Bárcsak te is", "velünk a boltba!"),
  M("cond", "olvas", 2, "Bárcsak ő minden este", "nekem egy mesét!"),
  M("imp", "pihen", 3, "Kérlek,", "egy kicsit a padon!"),
  M("imp", "olvas", 0, "Hadd", "egy fejezetet a könyvedből!"),
  M("imp", "megáll", 3, "Szeretnéd, hogy", "a következő megállónál?"),
  M("imp", "tanul", 4, "Azt kérem, hogy ti is", "minden nap a leckét."),
  M("imp", "sétál", 0, "Hadd", "veletek a parkban!"),
  M("imp", "elmegy", 3, "Anya kéri, hogy mi is", "a nagymamához."),
  M("imp", "pihen", 1, "Kérlek,", "még egy percig!"),
];

// Múlt és jelen idejű mondatok: a jelzőszó (Tegnap / Most) az időt, az alany a személyt adja. t = past | ind
const R = (t, v, p, a, b) => ({ t, v, p, a, b });
export const TENSE_ROWS = [
  R("past", "elmegy", 5, "Tegnap a gyerekek", "a parkba."),
  R("past", "olvas", 1, "Tegnap este te sokáig", "."),
  R("past", "sétál", 3, "Tegnap mi egész délután", "a ligetben."),
  R("past", "tanul", 4, "Tegnap ti sokat", "a dolgozatra."),
  R("past", "pihen", 0, "Tegnap én egy órát", "a kertben."),
  R("past", "odaér", 2, "Tegnap ő időben", "az iskolába."),
  R("past", "megáll", 2, "Tegnap a busz a ház előtt", "."),
  R("past", "megáll", 5, "Tegnap a gyerekek az ajtó előtt", "."),
  R("ind", "pihen", 0, "Most én", "a padon."),
  R("ind", "olvas", 1, "Most te", "a kedvenc könyvedből."),
  R("ind", "sétál", 5, "Éppen most ők", "a parkban."),
  R("ind", "tanul", 4, "Most ti", "a matekdolgozatra?"),
  R("ind", "megáll", 5, "Most a gyerekek", "az ajtónál."),
  R("ind", "odaér", 3, "Éppen most mi", "a hegy tetejére."),
  R("ind", "elmegy", 3, "Most mi", "a nagymamához."),
];
