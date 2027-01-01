// ===== Szólista a betűrend feladathoz: kategóriánként (csak szavak, a hivatalos lapokból nem másolunk szöveget) =====
// Szabály: a listán belül nincs két szó, amely csak ékezetben különbözik (az abc.test.mjs ellenőrzi); az ilyen párok a TIES-ben vannak.
// A listákban sok a „csapda”: két szó, amelynek a sorrendje más lenne, ha az á külön betű volna az a után (Ábel – András).
const w = s => s.split(/\s+/).filter(Boolean);

export const ABC_POOLS = {
  names: {
    plural: "nevek",
    words: w(`Ábel Ádám Adél Adrienn Ágnes Ágoston Aladár Alex Alexandra Andrea András Anikó Anita Anna Antal Áron Árpád Attila
      Balázs Bálint Barbara Barnabás Bence Béla Benedek Bernadett Bianka Boglárka Botond Csaba Csenge Cecília Dalma Dániel Dávid
      Dénes Dezső Dóra Dorina Dorottya Edit Elemér Emese Endre Enikő Erika Erzsébet Eszter Éva Evelin
      Fanni Ferenc Flóra Gábor Gabriella Gergely Géza Gizella Gréta Gyula György Gyöngyi Hanna Henrik Hunor Ibolya Ilona Imre
      Írisz István Ivett Izabella Jakab János Jázmin József Jolán Judit Júlia Julianna Kálmán Karina Károly Katalin Kinga Klára
      Kristóf Kornél László Laura Lajos Lázár Lilla Lívia Lili Luca Márk Márta Margit Martin Máté Matild Mátyás Mária Marcell
      Miklós Mónika Nándor Natália Nikolett Nóra Noémi Norbert Olga Olivér Orsolya Ottó Pál Panna Patrik Péter Petra
      Réka Regina Renáta Rezső Róbert Roland Róza Rozália Sándor Sára Sarolta Szabolcs Szilvia Szilárd Tamás Tímea Tibor Tünde
      Vanda Viktor Vilmos Zalán Zita Zoé Zoltán Zsófia Zsolt Zsuzsanna`),
  },
  words: {
    plural: "szavak",
    words: w(`ablak ábra ágy ajándék ajtó alma állat állomás álom ananász árnyék arany asztal ásó autó bagoly bálna banán bánya
      bárány barack barna bátor béka beteg bika birs borjú borz borsó búza burgonya cékla ceruza cipő cukkini csiga csirke csuka
      család cseresznye csésze csengő daru dátum delfin dél denevér dió disznó dongó dóm ebéd ecset édes egér egres
      elefánt élet emelet ének énekes ember eper épület erdő érem ernyő este észak farkas fánk fazék fák fecske fény
      fésű fenyő fióka fokhagyma fóka folyó fólia füzet gálya galamb gém gepárd gesztenye géz giliszta gólya golyó gomba gorilla
      gyík gyűrű gyufa hajó háló hangya hattyú ház haza hegy hét hernyó iskola író irka ital játék jaguár jegyzet
      kacsa kályha kakas kánya kapu káposzta karfiol kecske kék kenyér kép kert kés kesztyű kivi kóc kocka kör körte könyv
      kréta kutya lámpa lakás láng lap láb lapát lencse lépcső levél létra liba lúd lugas mackó málna mandula maszk medve
      méz mese mérleg meggy mókus moly mosoly narancs nád nap nádas nóta nyár nyak nyúl nyuszi oroszlán olló óra ország orvos óvoda
      oszlop őz ördög öröm őr ősz öt pacsirta pálca palota pad pánt papagáj paprika páva patak pelikán pék penge pók pohár póni
      polc répa retek repülő réz rét róka roller rózsa rossz sajt sál saláta sátor sárkány sas sakál sapka só szakács szamár
      száj szalag szék szekér szép szeder szél szem szilva szúnyog szőlő szoknya tábla táska tanár takaró tál tenger
      tehén tégla teknős tél telefon tigris torony tó tök tőke tölgy tűz tücsök tüske tű uborka uhu újság udvar út utca üveg űrhajó
      ünnep varjú vár város vasaló váza veréb véső vese vidra víz világ vírus virág zár zászló zebra zerge zeller zene zsák zsiráf zsebkendő zsemle`),
  },
  places: {
    plural: "szavak",
    words: w(`Ács Aggtelek Ajka Aszód Baja Balassagyarmat Bátaszék Battonya Békéscsaba Berettyóújfalu Budapest Debrecen Dunaújváros
      Eger Érd Esztergom Gárdony Gyál Gyöngyös Győr Hatvan Kaposvár Kalocsa Kecskemét Keszthely Kőszeg Komárom Körmend Makó
      Mátészalka Miskolc Mohács Mór Mosonmagyaróvár Nagykanizsa Nyíregyháza Orosháza Ózd Paks Pákozd Pápa Parád Pécs
      Pásztó Salgótarján Sárvár Sárospatak Siklós Siófok Sopron Szeged Szécsény Szekszárd Szentendre Szerencs Szolnok Szombathely
      Tata Tamási Tapolca Tihany Tokaj Vác Vásárosnamény Vasvár Várpalota Veszprém Visegrád Zalaegerszeg Záhony Zirc`),
  },
};
export const ABC_POOL_IDS = Object.keys(ABC_POOLS);

// Csak a magánhangzók hosszában különböző párok: itt a rövid magánhangzós szó áll előbb (3. szint)
export const TIES = [["kar", "kár"], ["kerek", "kerék"], ["szel", "szél"], ["part", "párt"], ["vad", "vád"], ["fel", "fél"], ["hat", "hát"],
  ["koros", "kóros"], ["szeles", "széles"], ["kor", "kór"], ["tör", "tőr"]];
