// ===== Összetett szavak (F7) =====
// A szavak a hivatalos lapokról valók (2022/1, 2022/2, 2022/3, 2024/1, 2024/2, 2025/2, 2026/2); a megoldást a javítókulcs adja.
// A lapok szövegét nem másoljuk, csak a szavakat. Új szó nincs, csak a hibás válaszlehetőségek (FILL, ANIMALS) kitaláltak:
// ezekből soha nem lesz értelmes összetett szó a feladat szavaival, és a karbantartó hagyja jóvá őket.

// Közös szó: az „a” utótagja = a „w” = a „b” előtagja (a + w, w + b). A „alt” a kulcs további elfogadott szavai.
const L = (a, w, b, src, alt = []) => ({ a, w, b, src, alt });
export const LINKS = [
  L("pók", "háló", "szoba", "2022/1"),
  L("zsír", "párna", "huzat", "2022/1"),
  L("kártya", "vár", "rom", "2022/1"),
  L("űr", "séta", "hajó", "2022/1"),
  L("vízi", "labda", "rúgás", "2022/3"),
  L("gyógy", "torna", "terem", "2022/3", ["tesi"]),
  L("bordás", "fal", "mászás", "2022/3"),
  L("ugró", "kötél", "húzás", "2022/3"),
  L("űr", "hajó", "törés", "2025/2"),
  L("vész", "jelző", "lámpa", "2025/2"),
  L("hulló", "csillag", "vizsgáló", "2025/2"),
  L("bank", "kártya", "játék", "2025/2", ["alap", "csőd", "világ"]),
];

// Hibás válaszlehetőségek a közös szóhoz: egyikből sem lesz összetett szó a lapok szavaival
export const FILL = ["tál", "ecset", "tű", "gyertya"];

// Hiányzó állatnév: az állat + a „w” szavak összetett szót adnak. A „def” a lapon szereplő meghatározás (2024/1),
// enélkül (2022/2) két szóhoz kell az állat neve, így csak egy állat illik mindkettőhöz.
const A = (pre, w, src, def = "") => ({ pre, w, src, def });
export const ANIMAL_ROWS = [
  A("egér", ["út"], "2024/1", "menekülési lehetőség"),
  A("ló", ["vasút"], "2024/1", "régi közlekedési eszköz"),
  A("kutya", ["hűség"], "2024/1", "alázatos, feltétel nélküli ragaszkodás"),
  A("macska", ["zene"], "2024/1", "hamis, fülsértő zene"),
  A("tyúk", ["leves", "anyó"], "2022/2"),
  A("egér", ["út", "lyuk"], "2022/2"),
];

// Hibás állatnevek: a definícióval megadott szavaknál a meghatározás dönt, a két szóhoz kereset soroknál pedig
// legalább az egyik szóval nem lesz belőlük összetett szó
export const ANIMALS = ["medve", "sün", "teve", "pingvin", "zebra"];

// Négytagú szavak szótagokra bontva (a 2. és 3. szótagot kell pótolni)
const S = (src, ...parts) => ({ src, parts, word: parts.join("") });
export const SYLLABLES = [
  S("2024/2", "ab", "lak", "tör", "lő"),
  S("2024/2", "ba", "lett", "ci", "pő"),
  S("2024/2", "ke", "nyér", "mor", "zsa"),
  S("2024/2", "ta", "ní", "tó", "nő"),
  S("2026/2", "fu", "ru", "lyá", "val"),
  S("2026/2", "ét", "te", "rem", "ben"),
  S("2026/2", "be", "cso", "ma", "gol"),
  S("2026/2", "e", "gész", "sé", "ges"),
];
