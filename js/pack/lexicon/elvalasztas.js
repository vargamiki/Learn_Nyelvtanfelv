// ===== Elválasztandó szavak (F5) =====
// A kulcs jelölése: „-” szótaghatár, „=” összetett szó szóhatára (ott a szabály nem tenné oda a határt, vagy a kulcs külön kéri).
// A kettőzött kettős betű kiírva szerepel („hosz-szú”), a leírt alakot a js/pack/hyphen.js állítja elő.
// Három forrás, külön tömbben, mert más a bizonyosságuk:
//  KULCS  – a lapok javítókulcsa adja az elválasztást (2023–2025, SZOLISTA.md 5. szakasz), vagy a karbantartó mondta meg (csengettyű); ezek biztosak.
//  LAPSZO – a szó a lapokról való (2026/1–2), az elválasztását a szabály adja, a kulcs nem sorolja fel; a tesztek ellenőrzik a szabállyal.
//  SAJAT  – a szó saját választás a gyakorláshoz; az elválasztása a szabályból jön, ÖSSZETETT szónál kézzel jelölt.
//           Ezek karbantartói jóváhagyásra várnak (lásd a handoffot).

export const KULCS = [
  "vas=ú-ton", "meny=asz-szo-nyok", "szem=ü-ve-ges", "galy-lya-zás", "ker-tig", "ost-rom-ban", "egy-má-sért", "temp-lom",
  "süly-lye-dő", "kor=osz-tály", "e-le-mó-zsi-a", "haty-tyú", "ma-ha-ra-dzsa", "di-a-dal", "recs-csen", "bükk=er-dő", "ma-dza-gos",
  "csen-gety-tyű", // a karbantartó megadta (2026-12-29): csen-gety-tyű
];

export const LAPSZO = [
  // 2026/1 2. feladat (azonos szabályú szópárok): ostrom–krumpli, kézírás–vasutas, loccsan–vessző, edző–madzag; leány, dió, katona, utazás, egészség, bál a zavaró szó
  "ost-rom", "krump-li", "kéz=í-rás", "vas=u-tas", "locs-csan", "vesz-sző", "e-dző", "ma-dzag",
  "le-ány", "di-ó", "ka-to-na", "u-ta-zás", "e-gész-ség", "bál",
  // 2026/2 2. feladat (melyik szó nem illik a sorba)
  "szál-lás", "csil-lag", "ál-lat", "váll", "szel-lő",
  "bog-rács", "haj-nal", "aj-tó", "lek-vár",
  "he-ge-dű", "há-bo-rú", "kö-szö-rű",
  "fog=ke-fe", "fo-gá-szat", "fog=se-lyem", "fog=mo-sás",
];

export const SAJAT = [
  "al-ma", "ab-lak", "is-ko-la", "ku-tya", "asz-tal", "ba-rát", "szek-rény", "ta-vasz", "pa-pucs", "szö-nyeg", "gye-rek", "ma-dár",
  "mo-soly", "ta-ní-tó", "mel-lett", "vo-nat", "lab-da", "tü-kör", "ka-pi-tány", "hosz-szú", "asz-szony", "di-ák", "fi-ú", "te-a",
  "ör-dög", "gyü-mölcs", "a-ján-dék", "ke-rí-tés", "bi-cik-li", "ta-nár", "für-dő", "kor-cso-lya", "szap-pan", "ka-lap", "cu-kor",
  "sü-te-mény", "bá-nyász", "va-cso-ra", "nyug-ta", "fel-vi-dít", "ha-lad-jon",
  // összetett szavak (a szóhatár kézzel jelölt)
  "tűz=ol-tó", "nagy=a-pa", "hegy=ol-dal", "nap=er-nyő", "ha-jó=út", "hét=vé-ge",
];
