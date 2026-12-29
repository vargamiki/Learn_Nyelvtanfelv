// ===== Szólista a betűrend feladathoz: kategóriánként (csak szavak, a hivatalos lapokból nem másolunk szöveget) =====
// Szabály: a listán belül nincs két szó, amely csak ékezetben különbözik (az abc.test.mjs ellenőrzi).
const w = s => s.split(/\s+/).filter(Boolean);

export const ABC_POOLS = {
  names: {
    noun: "név", acc: "nevet", plural: "nevek", cap: true,
    words: w(`Ábel Ádám Adrienn Aladár Alex Alexandra András Anikó Anita Anna Antal Árpád Attila Balázs Barbara Bence Benedek
      Bernadett Bianka Boglárka Botond Csaba Csenge Cecília Dániel Dávid Dénes Dóra Dorina Edit Eszter Emese Endre Erika Éva
      Fanni Ferenc Flóra Gábor Gergely Gizella Gréta Gyula György Gyöngyi Hanna Henrik Hunor Ibolya Ilona Imre István Ivett
      János Jázmin József Judit Júlia Kálmán Karina Katalin Kinga Klára Kristóf Kornél László Laura Lajos Lilla Lívia Luca
      Márk Márta Máté Mária Marcell Miklós Mónika Nándor Natália Nikolett Noémi Norbert Olivér Orsolya Ottó Pál Panna Péter
      Petra Réka Regina Renáta Rezső Roland Róbert Sándor Sára Szabolcs Szilvia Szilárd Tamás Tímea Tibor Tünde Vanda Viktor
      Vilmos Zalán Zita Zoltán Zsófia Zsolt Zsuzsanna`),
  },
  animals: {
    noun: "állatnév", acc: "szót", plural: "állatnevek", cap: false,
    words: w(`bagoly bárány béka bika borjú borz csiga csirke csuka daru delfin disznó dongó egér elefánt farkas fecske gém gepárd
      giliszta gólya gorilla gyík hangya hattyú jaguár kacsa kecske kutya lúd ló macska medve nyuszi nyúl oroszlán őz pacsirta
      pelikán pók róka sas sakál szamár szarvas szúnyog teknős tehén tigris tyúk uhu varjú veréb vidra zebra zerge zsiráf`),
  },
  produce: {
    noun: "növénynév", acc: "szót", plural: "szavak", cap: false,
    words: w(`alma ananász banán barack birs borsó burgonya cékla cukkini cseresznye dinnye dió eper fokhagyma gesztenye gomba
      görögdinnye grépfrút hagyma káposzta karfiol kivi körte lencse málna meggy mandula narancs paprika paradicsom
      petrezselyem répa retek ribizli saláta spenót szilva szőlő tök uborka zeller`),
  },
  places: {
    noun: "településnév", acc: "szót", plural: "szavak", cap: true,
    words: w(`Aggtelek Baja Békéscsaba Budapest Debrecen Dunaújváros Eger Esztergom Gyöngyös Győr Hatvan Kaposvár Kecskemét
      Keszthely Miskolc Mohács Nagykanizsa Nyíregyháza Orosháza Paks Pákozd Pápa Parád Pécs Salgótarján Siófok Sopron Szeged
      Szentendre Szolnok Szombathely Tata Tihany Tokaj Vác Veszprém Visegrád Zalaegerszeg Zirc`),
  },
  school: {
    noun: "szó", acc: "szót", plural: "szavak", cap: false,
    words: w(`ceruza cipő csengő füzet golyóstoll gumi hegyező irka jegyzet kréta könyv körző lap lyukasztó olló pad radír szék
      tábla tanterem tankönyv toll tolltartó vonalzó zsebkendő`),
  },
};
export const ABC_POOL_IDS = Object.keys(ABC_POOLS);
