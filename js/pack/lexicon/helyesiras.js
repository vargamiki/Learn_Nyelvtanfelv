// ===== Hibásan írt szavak és a helyes alakjuk (F9) =====
// A szavak a hivatalos lapokról valók (2023/2, 2024/1, 2026/1, 2026/2; a helyes alakot a javítókulcs adja); a lapok
// szövegét nem másoljuk. A hibás alak a lapon szerepelt (a 2024/1 „odu” és a lap többi szava is így állt a szósorban).
// Az „f” a rövid szabály-tipp: saját megfogalmazás, a karbantartó jóváhagyta (2026-12-29).

// hibás → helyes
const P = (bad, good, src, f) => ({ bad, good, src, f });
export const PAIRS = [
  P("hullajtyuk", "hullajtjuk", "2026/2", "Az ige töve hullajt, a ragja -juk: hullajt + juk."),
  P("pattannyon", "pattanjon", "2026/2", "Az ige töve pattan, a felszólító módú ragja -jon: pattan + jon."),
  P("szalagyjon", "szaladjon", "2026/2", "Az ige töve szalad, a felszólító módú ragja -jon: szalad + jon."),
  P("kültték", "küldték", "2026/2", "Az ige töve küld, a múlt idejű ragja -ték: küld + ték."),
  P("villámlík", "villámlik", "2024/1", "Az -ik végű igék végén rövid i van."),
  P("állakert", "állatkert", "2024/1", "Összetett szó: állat + kert, a t-t is le kell írni."),
  P("külömbség", "különbség", "2024/1", "A szó a különb szóból jön: különb + ség, és ü-vel írjuk, mint a külön szót."),
  P("sekéj", "sekély", "2024/1", "A szó végén ly van, nem j: sekély."),
  P("odu", "odú", "2024/1", "A szó végén hosszú ú van."),
];

// helyesen írt szavak a lapokról (kiegészítő szavak a feladatokhoz)
export const GOOD = ["fogyasztjuk", "fagyasztjuk", "pottyanjon", "fröccsenjen", "küzdjél", "adj", "fogadták", "mondták", "vasút", "adja",
  "barátság", "kastély", "szakáll", "menyasszony", "korábban", "gyógyul", "kenjék", "készítsétek", "felvidít", "haladjon"];

// Melyik írásmód helyes? a helyes alak és a lapon szereplő hibás változatok (2023/2); csak olyan változat, amely
// önmagában, mondat nélkül sem értelmes szó
export const VARIANTS = [
  { good: "bélyeggyűjtemény", bad: ["bélyeggyüjtemény", "bélyegyűjtemény"], f: "A bélyeg és a gyűjtemény határán ggy van (g + gy); a gyűjt ige töve hosszú ű-s." },
  { good: "rejtélyes", bad: ["rejtéjes", "relytélyes", "relytéjes"], f: "A rejtély szó ly-os, és a -es képzővel lesz belőle melléknév." },
  { good: "óvodában", bad: ["óvódában", "ovódában", "ovodában"], f: "Az óvoda első ó-ja hosszú, a második o rövid." },
];
