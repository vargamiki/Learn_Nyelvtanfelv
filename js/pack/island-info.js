// ===== Szigetleírások gyerekeknek (F1 súgó) =====
// Minden szigethez: rövid bemutató (mit gyakorolsz itt), egy példafeladat és egy jó tanács.
export const ISLAND_INFO = {
  F3: {
    about: "A Szólás-szigeten szólásokat és közmondásokat gyűjtesz: pótlod a hiányzó szót, kitalálod a jelentésüket, és megkeresed, melyik szólás mit jelent.",
    example: "Nem esik messze az ___ a fájától. Melyik szó hiányzik?",
    tip: "Mondd ki hangosan az egész szólást! A szólás képes értelmű: nem azt jelenti, amit a szavak külön-külön.",
  },
  F4: {
    about: "A Szópár-szigeten szavak párjait keresed: megtalálod a rokon értelmű és az ellentétes szót, és folytatod a szópárok sorát.",
    example: "Melyik szó ellentétes jelentésű ezzel: mély?",
    tip: "Gondolj egy mondatra a szóval! A rokon értelmű szó kicserélhető benne, az ellentét pontosan az ellenkezőjét mondja.",
  },
  F13: {
    about: "A Kakukktojás-szigeten szavak csoportjait nézed: megtalálod azt a szót, amelyik nem illik a többi közé.",
    example: "asztal, szék, szekrény, sas – melyik nem bútor?",
    tip: "Keresd meg, mi a közös a legtöbb szóban, és adj nevet a csoportnak! Aztán nézd meg, melyik szó marad ki belőle.",
  },
  F7: {
    about: "Az Összetét-szigeten összetett szavakat rakosgatsz össze: megkeresed a két szó közös tagját, kitalálod a hiányzó állatnevet, és kiegészíted a négytagú szavakat.",
    example: "pók ___ szoba – melyik szó illik a két szó közé?",
    tip: "Próbáld ki a szót mindkét oldalon: az elsővel együtt is, a másodikkal együtt is értelmes összetett szót kell kapnod.",
  },
  F5: {
    about: "Az Elválasztó-szigeten szavakat választasz el szótagokra: megkeresed a helyes elválasztást, kiszűröd a szót, amelyik más szabály szerint választandó el, és párba állítod az azonos szabályú szavakat.",
    example: "vasúton – melyik az elválasztás az összes lehetséges helyen?",
    tip: "Tapsold végig a szót: minden magánhangzónál új szótag kezdődik. Nézd meg, mi van a magánhangzók között, és az összetett szónál keresd meg a szóhatárt!",
  },
  F6: {
    about: "A Betűfoltozó-szigeten hiányos szavakat foltozol meg: eldöntöd, hogy j vagy ly, rövid vagy hosszú betű hiányzik, és kitalálod a rokon vagy ellentétes szó hiányzó betűit.",
    example: "go___ó – kis üveggömb, gurítani lehet. j vagy ly hiányzik?",
    tip: "Először a jelentésből találd ki, melyik szóról van szó! Aztán mondd ki lassan, és gondold végig, hogyan láttad leírva.",
  },
  F9: {
    about: "A Javító-szigeten helyesírási hibákat vadászol: megkeresed a hibásan leírt szót, és helyesen leírod, vagy kiválasztod a helyes írásmódot.",
    example: "fogyasztjuk, hullajtyuk, fagyasztjuk – melyik szó hibás?",
    tip: "Mondd ki a szót szótagolva! Gondold végig a szó szerkezetét: melyik az ige töve, melyik a rag, hol van j vagy ly, hosszú vagy rövid betű.",
  },
  F10: {
    about: "Az Alak-szigeten az igék alakjaival játszol: kiválasztod vagy beírod azt az alakot, amelyik illik a mondat elejéhez, az időhöz és a személyhöz.",
    example: "Bárcsak ___ (elmegy – mi) a tengerhez! Melyik alak illik ide?",
    tip: "Először nézd meg a mondat első szavát: óhajt, kérést vagy tényt mond? Aztán nézd meg, ki csinálja, és mikor történik!",
  },
  F11: {
    about: "A Szókovács-szigeten szavakat kovácsolsz: összekevert betűkből és szótagokból raksz ki szót, két szót alkotsz ugyanazokból a betűkből, és folytatod a szóláncot.",
    example: "a, k, ty, u – négylábú háziállat, ugatni szokott. Melyik szó rakható ki?",
    tip: "Először a jelentésből vagy a kérdőszóból találd ki a szót, aztán ellenőrizd, hogy minden betű megvan-e. A kétjegyű betű egy darabnak számít.",
  },
  F12: {
    about: "A Betűhalász-szigeten betűk hálójából halászol ki szavakat: megkeresed egy csoport elrejtett szavait, vagy egy szó rokon értelmű, illetve ellentétes párját.",
    example: "Keress a rácsban két gyümölcsöt! A szavakat balról jobbra vagy fentről lefelé olvashatod.",
    tip: "Ne össze-vissza keress! Menj végig a sorokon, aztán az oszlopokon. A ritkább betűknél, például a z-nél vagy a gy-nél érdemes megállni.",
  },
  F8: {
    about: "A Betűrend-öbölben szavakat rakosgatsz az ábécé sorrendjébe: öt szót húzol a helyére, vagy megkeresed, melyik név hányadik a sorban.",
    example: "Sára, Tamás, Zita, Ábel, Szabolcs, András – melyik a betűrend szerinti 4. név?",
    tip: "Az a és az á (e–é, i–í, o–ó, ö–ő, u–ú, ü–ű) a betűrendben egyenértékű: ilyenkor a következő betű dönt. Ha csak ebben különböznek, a rövid jön előbb. A cs, sz, gy, ny, ly, ty, zs, dz egy betű, és a párja (c, s, g …) után jön.",
  },
};
