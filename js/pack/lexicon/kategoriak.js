// ===== Kakukktojás-feladatok szavai (F13) =====
// A szavak a hivatalos lapokról valók (SZOLISTA.md 4., 7., 8. szakasz, szokeszlet_2005-2010.md); a lapok szövegét nem
// másoljuk, csak a szavakat. A kakukktojást a hivatalos kulcs adja. A „+” után álló kevés szó új kiegészítés (a karbantartó
// jóváhagyta 2026-12-29-én). Minden szó pontosan egy kategóriában szerepel (a teszt ellenőrzi), és nincs benne két kategóriába is illő szó
// (paradicsom, dinnye, tök, pók …), különben a kakukktojás nem lenne egyértelmű.

// 1) Rokon értelmű sorok a lapokról: 4 rokon értelmű szó + a kulcs szerinti kakukktojás
const S = (src, odd, ...w) => ({ src, odd, w });
export const SYN_ROWS = [
  S("2008/1", "ócska", "ép", "érintetlen", "hiánytalan", "hibátlan"),
  S("2008/1", "lelkes", "vidám", "jókedvű", "kedélyes", "mókázó"),
  S("2008/1", "adakozó", "lusta", "rest", "tunya", "naplopó"),
  S("2008/1", "törtető", "igyekvő", "serény", "eleven", "fürge"),
  S("2008/2", "nyilvános", "nyilvánvaló", "kézzelfogható", "világos", "érthető"),
  S("2008/2", "elemi", "viharos", "szeles", "fergeteges", "heves"),
  S("2008/2", "érdes", "puha", "bársonyos", "süppedős", "lágy"),
  S("2008/2", "kortalan", "öreg", "elaggott", "éltes", "vén"),
  S("2015/1", "fütyül", "énekel", "dalol", "nótázik", "dalolgat"),
  S("2015/1", "elront", "megcsinál", "elkészít", "megalkot", "megvalósít"),
  S("2015/1", "nevel", "bevág", "memorizál", "magol", "tanul"),
  S("2015/1", "gyaláz", "körülrajong", "imád", "dicsőít", "magasztal"),
  S("2015/2", "raktár", "kupac", "halmaz", "csomó", "halom"),
  S("2015/2", "mocskos", "makulátlan", "tiszta", "folttalan", "hófehér"),
  S("2015/2", "kiindulás", "finálé", "befejezés", "végződés"),
  S("2015/2", "padlás", "korlát", "palánk", "kerítés", "sövény"),
];

// 2) Kategóriák: g = rokon csoport (azonos csoportból való kakukktojás a nehezebb), n = a kategória neve,
//    a szavak: a lapokról valók + (a „+” utáni) kevés új kiegészítés
const K = (g, n, sheet, added = []) => ({ g, n, w: [...sheet, ...added], added });
export const CATEGORIES = [
  K("állat", "madár", ["sas", "sólyom", "bagoly", "rigó", "varjú", "hattyú", "daru", "ölyv", "fürj", "héja", "sirály", "karvaly", "harkály", "papagáj", "pulyka"]),
  K("állat", "emlős", ["borz", "víziló", "gorilla", "borjú", "jaguár", "bivaly"], ["róka", "farkas"]),
  K("növény", "gyümölcs", ["szeder", "ribizli", "áfonya", "szőlő", "meggy", "narancs", "szilva"]),
  K("növény", "zöldség", ["hagyma", "cukkini", "uborka", "zeller", "brokkoli", "petrezselyem", "paprika", "káposzta"]),
  K("növény", "virág", ["jácint", "ibolya", "jázmin", "mályva", "zsálya", "nefelejcs", "gyöngyvirág", "kankalin", "szegfű"]),
  K("tárgy", "bútor", ["dívány", "komód", "íróasztal"], ["asztal", "szék", "szekrény", "ágy"]),
  K("ember", "testrész", ["láb", "ujj", "száj", "fül", "szem", "kéz", "áll", "köröm", "térd"]),
  K("név", "női keresztnév", ["Anita", "Anikó", "Sára", "Zita", "Réka", "Renáta", "Regina"]),
  K("név", "férfi keresztnév", ["András", "Antal", "Ábel", "Tamás", "Szabolcs", "Rezső", "Roland", "Róbert"]),
];

// 3) A 2026/1-es lap három kakukktojás-sora (a kulcs szerint), szó szerint: { n: kategória, w: a három szó, odd }
export const CAT_ROWS = [
  { n: "bútor", w: ["dívány", "komód", "íróasztal"], odd: "kamra" },
  { n: "madár", w: ["sas", "sólyom", "bagoly"], odd: "borz" },
  { n: "gyümölcs", w: ["szeder", "ribizli", "áfonya"], odd: "lencse" },
];
