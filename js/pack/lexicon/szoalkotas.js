// ===== Szóalkotás szavai (F11) =====
// A szavak a hivatalos lapokról valók (2018/2, 2019/2, 2021/1–3, 2022/3, 2024/1–2, 2025/1–2, 2026/1–2). A rövid jelentések saját
// megfogalmazások, ezeket a karbantartó jóváhagyta (2027-01-02). A szólánc hibás lehetőségei („bad”) hétköznapi szavak, nem a lapokról valók.

// 1) Betűkeverék: mindegyik szóban pontosan egy j hangot jelölő betű van (j vagy ly)
const J = (word, def) => ({ word, def });
export const SCRAMBLE = [
  J("pulyka", "nagy testű baromfi, a húsát is esszük"),
  J("papagáj", "színes tollú madár, beszélni is megtaníthatják"),
  J("varjú", "fekete, károgó madár"),
  J("sólyom", "gyors röptű ragadozó madár, vadászatra is tanítják"),
  J("furulya", "fából készült fúvós hangszer"),
  J("cserje", "bokor, alacsony fás növény"),
  J("folyosó", "az iskolában innen nyílnak a termek"),
  J("keselyű", "nagy testű, dögevő madár"),
  J("hajnal", "napfelkelte előtt, amikor világosodni kezd"),
  J("gereblye", "fogas kerti szerszám, levelet gyűjtenek vele"),
  J("kölyök", "állat kicsinye"),
  J("bagoly", "éjszaka vadászó, nagy szemű madár"),
  J("boglya", "nagy, kerek szénakupac"),
  J("borjú", "a tehén kicsinye"),
  J("paszuly", "a bab másik neve"),
  J("hajdan", "régen, sok-sok évvel ezelőtt"),
  J("pocsolya", "sáros víz, eső után marad az úton"),
  J("tavaly", "az előző évben"),
  J("ajándék", "születésnapodra kapod"),
  J("aszály", "időszak, amikor alig esik eső"),
  J("sajog", "tompán, tartósan fáj"),
  J("szomjas", "inni szeretne"),
  J("gomolyog", "kavarogva száll, mint a füst"),
];

// 2) Szópár ugyanazokból a betűkből. aq, bq: a két szó kérdőszava; alt: a kulcs másik elfogadott szava; def: a második szó jelentése
const P = (a, aq, b, bq, def, src, alt = []) => ({ a, aq, b, bq, def, src, alt });
export const ANAGRAMS = [
  P("tapos", "Mit csinál?", "posta", "Mi?", "itt adják fel a levelet", "2024/1"),
  P("lomha", "Milyen?", "halom", "Mi?", "kupac", "2024/1"),
  P("őszül", "Mit csinál?", "szülő", "Ki?", "anya vagy apa", "2024/1"),
  P("teker", "Mit csinál?", "keret", "Mi?", "ez veszi körül a képet a falon", "2024/1", ["retek"]),
  P("alszik", "Mit csinál?", "szikla", "Mi?", "nagy, kemény kő", "2024/2"),
  P("merev", "Milyen?", "verem", "Mi?", "mély gödör", "2024/2"),
  P("másol", "Mit csinál?", "álmos", "Milyen?", "aludni szeretne", "2024/2"),
  P("emel", "Mit csinál?", "elem", "Mi?", "ettől működik a zseblámpa", "2024/2", ["elme"]),
];

// 3) Szótagokból szó: a szótagokat az elválasztó (hyphen.js) adja; egy csoport szavaiból egyszerre csak egy rakható ki a szótagokból
export const SYLLABLE_GROUPS = [
  { ask: "Milyen?", w: ["állati", "igazi", "városi", "szegedi"] },
  { ask: "zöldség", w: ["hagyma", "uborka", "káposzta", "répa", "zeller", "paprika", "cukkini", "brokkoli"] },
  { ask: "gyümölcs", w: ["ribizli", "áfonya", "szilva", "narancs"] },
];

// 4) Szólánc: a sor szavai csak egy helyen különböznek. at: hányadik betű változik; bad: hibás lehetőségek
export const CHAINS = [
  { rule: "az első mássalhangzó", at: 0, w: ["méz", "néz", "réz", "kéz", "géz"], bad: ["mész", "méh", "ház", "kész"] },
  { rule: "az első mássalhangzó", at: 0, w: ["bér", "dér", "vér", "tér"], bad: ["bőr", "dél", "vár", "tűr"] },
  { rule: "az első mássalhangzó", at: 0, w: ["láz", "ház", "máz", "gáz"], bad: ["láb", "húz", "már", "gőz"] },
  { rule: "az első mássalhangzó", at: 0, w: ["lánc", "tánc", "ránc", "sánc"], bad: ["láng", "ránt", "sánta", "lencse"] },
  { rule: "az első mássalhangzó", at: 0, w: ["falu", "gyalu", "zsalu"], bad: ["fali", "kapu", "fal", "zseb"] },
  { rule: "a magánhangzó", at: 1, w: ["rag", "rög", "rúg", "rág", "rég"], bad: ["rab", "rak", "zug", "rés"] },
  { rule: "az utolsó mássalhangzó", at: 2, w: ["fék", "fél", "fér", "fém", "fény"], bad: ["fok", "szék", "tél", "fűz"] },
];
// Egyjegyű mássalhangzóból kétjegyű: a „good” szavak a kulcs megoldásai
export const DIGRAPH_CHAINS = [
  { from: "bőr", good: ["szőr", "csőr"], bad: ["tőr", "bér", "bor"] },
  { from: "sár", good: ["gyár", "nyár", "szár"], bad: ["zár", "vár", "sor"] },
  { from: "méz", good: ["mész", "mécs"], bad: ["kéz", "réz", "mér"] },
];
