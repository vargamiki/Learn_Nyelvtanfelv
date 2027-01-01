# Learn_Nyelvtanfelv – Betűsziget

4. osztályos felvételi-felkészítő a központi **magyar nyelvi** (MNy1) feladatlaphoz. A Matek Űrkaland testvére:
ugyanaz a közös keret (`js/core`, `js/shell`, `css/style.css`: **ne szerkeszd itt**, a `Learn_keret`-ből jön:
`node tools/keret-masolas.mjs ../Learn_Nyelvtanfelv`), saját feladatcsomaggal (`js/pack`) és játéktartalommal (`js/game`).

**Állapot: 2. fázis folyamatban.** Kész típusok: **F3 Szólások, közmondások** (4 altípus, `lexicon/szolasok.js`), **F4 Rokon és ellentétes szavak** (3 altípus, szótár: `lexicon/rokon.js`) és **F9 Hibásan írt szó** (2 altípus, `lexicon/helyesiras.js`), **F13 Kakukktojás** (2 altípus, `lexicon/kategoriak.js`), **F7 Összetett szavak** (3 altípus, `lexicon/osszetett.js`) és **F10 Mondatkiegészítés alakkal** (2 altípus, `lexicon/ragozas.js`), **F5 Elválasztás** (3 altípus, `hyphen.js` és `lexicon/elvalasztas.js`), **F6 Hiányzó betű** (4 altípus, `lexicon/hianyzo-betu.js`), **F11 Szóalkotás** (4 altípus, `lexicon/szoalkotas.js`), **F12 Betűháló** (2 altípus, `letter-grid.js` és `lexicon/betuhalo.js`) és **F8 Betűrend** (2 altípus, 3 szint). A többi típus a terv
(`plans/nyelvtanfelv-terv.md`, a workspace-ben) 2.–4. fázisában jön.

## Futtatás és tesztek
- Helyi próba: `python -m http.server` a mappában, majd `http://localhost:8000`. (A `file://` nem jó, a modulok miatt.)
- Tesztek (a `Learn_keret` mappából): `node tools/tesztek.mjs ../Learn_Nyelvtanfelv`; csak a csomag-ellenőrzés: `node tools/pack-ellenorzes.mjs ../Learn_Nyelvtanfelv`.
- Mintafeladatok: `node tests/sample.mjs F8`.

## Szerkezet
- `js/pack/types/` egy típus egy fájl (`{ id, name, island, subs:[{ id, name, minLvl, maxLvl, gen(rng, lvl) }] }`), a `types/index.js` tartja nyilván.
- `js/pack/lexicon/` a szólisták (csak szavak). `js/pack/abc.js` a magyar betűrend (AkH. 12. kiadás, 14. pont; `isTrap`: a–á csapdás szópár).
- `js/pack/check.js` az ellenőrzés (DOM nélkül; az **ékezet számít**, a kisbetű/nagybetű és a szóköz nem). `answer-ui.js` a válaszfelületek, köztük a csomag-szintű **`fields`** (több szövegmező; `anyOrder: true` esetén a sorrend mindegy) és az **`order`** (szavak húzása számozott mezőkbe, `order-ui.js`, stílusa: `css/pack.css`).
- `sw.js`: új fájl esetén a `SHELL` listába is be kell venni, és emelni a `VERSION`-t (a `tests/sw.test.mjs` ellenőrzi).
- A felhő: a közös `learn` Firebase, saját ág: `families/{család}/apps/nyelvtanfelv` (`js/game/config.js`).

## Nyitott (a terv szerint későbbi fázis)
- Az avatar-/hajó-/háttértárgyak még a Matek űrtémáját viszik át (`js/game/cosmetics-catalog.js`, `ranks.js`) – szigetes átnevezés az 5. fázisban.
- `FIREBASE.md`, súgó-oldal, böngészős és iPades próba: az 5.–6. fázisban.
