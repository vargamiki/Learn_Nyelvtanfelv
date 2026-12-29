// ===== Szólások és közmondások (F3): csak szókapcsolatok, a hivatalos lapok szövege nem másolódik =====
// Egy tétel: { t, m?, x?, g? }
//   t  a teljes szólás; a kihagyható szó {kapcsos zárójelben} (nincs: a tétel csak jelentés-feladatba kerül)
//   m  a jelentés (rövid, gyerekeknek)
//   x  három HIBÁS szó a hiányzó helyére: nyelvtanilag illeszkedik, de nem létező (vagy értelmetlen) változatot ad;
//      szándékosan nincs köztük olyan, ami másik valódi szólás (pl. „fél szemmel”, „fekete, mint a szén”)
//   g  jelentés-csoport: az azonos csoportú jelentések nem kerülnek egymás mellé válaszlehetőségnek
// A tételek eredete a 0. fázis szólistája (SZOLISTA.md, szokeszlet_2005-2010.md). A 47 tételt és jelentést a karbantartó jóváhagyta (2026-12-29).
export const SZOLASOK = [
  { t: "Nem esik messze az {alma} a fájától", x: ["körte", "dió", "szilva"], m: "a gyerekek hasonlítanak a szüleikre" },
  { t: "Kicsi a {bors}, de erős", x: ["só", "méz", "cukor"], m: "a kicsi is lehet váratlanul erős vagy ügyes" },
  { t: "Savanyú a {szőlő}", x: ["méz", "kenyér", "tej"], m: "csalódott, mert mást szeretett volna" },
  { t: "Lassú {víz} partot mos", x: ["tűz", "szél", "felhő"], m: "kitartó munkával érhető el a cél", g: "kitartas" },
  { t: "Szegény ember {vízzel} főz", x: ["tejjel", "borral", "mézzel"], m: "egyszerű eszközzel is be kell érni" },
  { t: "Él, mint {hal} a vízben", x: ["róka", "egér", "bagoly"], m: "gondtalanul él" },
  { t: "Ritka, mint a fehér {holló}", x: ["galamb", "kacsa", "tyúk"], m: "nagyon ritkán fordul elő" },
  { t: "Jobb ma egy {veréb}, mint holnap egy túzok", x: ["sas", "kakas", "fecske"], m: "a biztos kicsi többet ér, mint a bizonytalan nagy" },
  { t: "Két {dudás} nem fér meg egy csárdában", x: ["hegedűs", "táncos", "kereskedő"], m: "két vezető nem fér meg egy helyen" },
  { t: "Ég a keze alatt a {munka}", x: ["tűz", "kenyér", "lámpa"], m: "gyorsan, ügyesen dolgozik" },
  { t: "Sok van a {füle} mögött", x: ["lába", "keze", "szeme"], m: "titkolnivalója van" },
  { t: "Földbe gyökerezik a {lába}", x: ["keze", "füle", "haja"], m: "mozdulni sem tud a meglepetéstől" },
  { t: "Majd a {föld} alá süllyed", x: ["fa", "ház", "kő"], m: "nagyon szégyelli magát" },
  { t: "Ki se látszik a {földből}", x: ["égből", "ágból", "tűzből"], m: "nagyon alacsony" },
  { t: "Köti az {ebet} a karóhoz", x: ["őzet", "ökröt", "egeret"], m: "makacsul ragaszkodik a véleményéhez" },
  { t: "Magas {lóról} beszél", x: ["fáról", "házról", "hegyről"], m: "fölényeskedik" },
  { t: "Átesik a {ló} túlsó oldalára", x: ["tehén", "bika", "szamár"], m: "túlzásba esik, az ellenkező végletbe" },
  { t: "Minden {hájjal} megkent", x: ["vajjal", "mézzel", "olajjal"], m: "furfangos" },
  { t: "Fekete, mint a {szurok}", x: ["kréta", "tej", "hó"], m: "nagyon fekete" },
  { t: "Úgy vigyáz rá, mint a {szeme} világára", x: ["haja", "keze", "lába"], m: "nagyon vigyáz rá, féltve őrzi" },
  { t: "Ártatlan, mint a ma született {bárány}", x: ["farkas", "róka", "kígyó"], m: "teljesen ártatlan" },
  { t: "Csökönyös, mint a {szamár}", x: ["bárány", "nyuszi", "galamb"], m: "nagyon makacs" },
  { t: "Szemtelen, mint a piaci {légy}", x: ["pók", "hangya", "bogár"], m: "nagyon szemtelen, tolakodó" },
  { t: "Örül, mint {majom} a farkának", x: ["macska", "kutya", "róka"], m: "nagyon örül" },
  { t: "Addig jár a {korsó} a kútra, míg el nem törik", x: ["vödör", "kanna", "hordó"], m: "a rossz cselekedetnek előbb-utóbb következménye lesz" },
  { t: "Ki mint veti {ágyát}, úgy alussza álmát", x: ["asztalát", "kertjét", "házát"], m: "mindenki úgy jár, ahogyan tetteivel kiérdemli" },
  { t: "Mindenütt jó, de legjobb {otthon}", x: ["nyáron", "falun", "hétvégén"], m: "az otthon a legkedvesebb hely" },
  { t: "Egységben az {erő}", x: ["kincs", "tudás", "öröm"], m: "összefogva többre megyünk" },
  { t: "Gyakorlat teszi a {mestert}", x: ["tanárt", "diákot", "szakácsot"], m: "gyakorlással válunk jóvá valamiben", g: "kitartas" },
  { t: "Ne igyál előre a {medve} bőrére", x: ["farkas", "róka", "nyúl"], m: "ne számíts előre arra, ami még nem a tiéd" },
  { t: "Bajban ismerszik meg a jó {barát}", x: ["tanár", "szakács", "kereskedő"], m: "a valódi barát a nehéz helyzetben mutatkozik meg" },
  { t: "Kutyából nem lesz {szalonna}", x: ["kenyér", "tej", "sonka"], m: "valakiből nem lehet olyat faragni, ami nem ő" },
  { t: "A vér nem válik {vízzé}", x: ["tejjé", "borrá", "mézzé"], m: "a rokoni kötelék erősebb mindennél" },
  { t: "Evés közben jön meg az {étvágy}", x: ["álom", "erő", "ösztön"], m: "ha belefogunk valamibe, megjön hozzá a kedvünk" },
  { t: "Minden {csoda} három napig tart", x: ["baj", "öröm", "bánat"], m: "az újdonság hamar elmúlik" },
  { t: "Nem mind {arany}, ami fénylik", x: ["gyémánt", "kincs", "ékszer"], m: "a szép külső nem mindig jelent értéket" },
  { t: "Kétszer ad, aki {gyorsan} ad", x: ["sokat", "titokban", "ritkán"], m: "aki gyorsan segít, annak a segítsége többet ér" },
  { t: "Senki nem tud kibújni a saját {bőréből}", x: ["ruhájából", "kabátjából", "cipőjéből"], m: "senki sem változhat meg teljesen" },
  { t: "Fél {füllel} hallotta", x: ["kézzel", "lábbal", "szájjal"], m: "bizonytalan forrásból tudja" },
  { t: "Lepereg róla, mint kutyáról a {víz}", x: ["hó", "por", "homok"], m: "nem fog rajta a szidás" },
  { t: "Sok {lúd} disznót győz", x: ["tyúk", "kacsa", "galamb"] },
  // csak jelentés-feladatba (a kihagyható szó nem dönthető el egyértelműen)
  { t: "Aki á-t mond, mondjon bé-t is", m: "ha belekezdett valamibe, végig kell csinálnia", g: "kitartas" },
  { t: "Jó munkához idő kell", m: "ne kapkodj, ha jó eredményt akarsz", g: "kitartas" },
  { t: "Borsot tör valakinek az orra alá", m: "felbosszant valakit, kellemetlenséget okoz" },
  { t: "Lovat ad alá", m: "felbátorítja" },
  { t: "Felszedi a sátorfáját", m: "odébbáll" },
  { t: "Felkelne, ha az ágy is felkelne vele", m: "nagyon lusta" },
];

// Feldolgozott alak: { full, before, word, after, blank, words:[…], m, g }
export const parseSzolas = e => {
  const mt = /^(.*)\{([^}]+)\}(.*)$/.exec(e.t);
  const full = e.t.replace(/[{}]/g, "");
  return mt ? { full, word: mt[2], blank: `${mt[1]}___${mt[3]}`, x: e.x || [], m: e.m || null, g: e.g || null }
            : { full, word: null, blank: null, x: [], m: e.m || null, g: e.g || null };
};
export const ITEMS = SZOLASOK.map(parseSzolas);
export const GAPPED = ITEMS.filter(e => e.word && e.x.length >= 3);
export const MEANT = ITEMS.filter(e => e.m);
