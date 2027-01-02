// ===== Betűháló szavai (F12) =====
// Az elrejtett szavak (w) a hivatalos lapokról valók. A „more” szavak nem kerülnek a rácsba: a csoportba illő további, főleg rövid
// szavak, amelyek a kitöltő betűkből sem jöhetnek ki véletlenül, különben a gyerek egy valódi, de el nem fogadott szót találna.
// A rokon és ellentétes párok a lexicon/rokon.js-ből jönnek. A listákat a karbantartó jóváhagyta (2027-01-02).
export const HUNT = [
  { name: "gyümölcs", acc: "gyümölcsöt", w: ["narancs", "ribizli", "szilva", "szőlő", "dió", "meggy", "szeder", "áfonya"],
    more: ["alma", "körte", "eper", "málna", "banán", "citrom", "barack", "kivi", "füge", "birs", "som", "dinnye", "mangó", "mandula", "mogyoró", "datolya", "lime", "noni", "egres"] },
  { name: "zöldség", acc: "zöldséget", w: ["hagyma", "cukkini", "uborka", "paprika", "zeller", "brokkoli", "káposzta", "répa"],
    more: ["tök", "bab", "borsó", "retek", "saláta", "karfiol", "sóska", "spenót", "kel", "cékla", "gomba", "lencse", "torma", "kapor", "póré"] },
  { name: "állat", acc: "állatot", w: ["víziló", "rigó", "varjú", "sólyom", "gorilla", "hattyú", "borjú", "daru", "pulyka", "papagáj", "bagoly", "keselyű"],
    more: ["ló", "őz", "kos", "hal", "sas", "méh", "légy", "tyúk", "liba", "kacsa", "kutya", "macska", "cica", "róka", "medve", "nyúl", "sün", "egér", "béka", "kígyó", "hód", "rák", "pók", "borz", "teve", "bika", "ökör", "juh", "csiga", "héja", "gém", "bolha", "tetű", "hiúz", "vidra", "zebra", "puma", "majom", "farkas", "oroszlán", "eb", "szú", "jak", "gnú", "emu", "mén", "ürü", "pele", "boci", "gida", "réce", "láma", "fóka", "cápa", "ara", "bak", "kan", "boa", "cet", "lúd", "atka", "lile", "tinó", "rája", "moly", "ölyv", "gyík", "ürge", "üsző", "póni", "amur"] },
];

// Csúnya szavak, amelyek nem jöhetnek ki a rácsból
export const BANNED = ["szar", "fos", "pina", "fasz", "kurva", "geci", "segg", "picsa", "basz", "buzi", "húgy", "kaki", "pisi", "ribanc", "fing", "cici", "punci", "köcsög", "csöcs", "hülye", "ringyó", "náci", "szex", "pöcs", "kúr", "puki", "kuki", "nuni", "kula", "here", "anus", "fika", "hugy", "kaka", "szop", "kéj", "ondó"];
