# Wornwell

Ruhatár, szettnapló és bolt egy helyen. A saját ruháidból szetteket rakhatsz össze egy próbababán, naplózhatod, mit mikor viseltél, megoszthatod a barátaiddal, és a boltban vásárolhatsz, vagy ajánlatot tehetsz (szimulált fizetéssel).

A szerver Node.js és Express, az adatbázis MySQL (XAMPP / MariaDB). A felület sima HTML, CSS és JavaScript, keretrendszer nélkül.

## Indítás

1. Indítsd el a XAMPP-ban a MySQL-t.
2. Ebben a mappában telepítsd a csomagokat: `npm install`
3. Másold le a `.env.example` fájlt `.env` néven, és töltsd ki.
4. Indítsd el a szervert: `npm start`, majd nyisd meg a `http://localhost:3000` címet.

Node.js 22 vagy újabb kell. Az adatbázist nem kell kézzel importálni: a szerver indításkor lefuttatja a `database/ruhaaruhaz.sql` fájlt. Ez létrehozza a hiányzó adatbázist és táblákat, és pótolja a mintaadatokat. A fiókok, rendelések és szettek megmaradnak. Ha a régi, 28 táblás adatbázis van meg, előtte a `database/atalakitas.sql` egyszer átalakítja az új szerkezetre.

## A .env beállításai

| Kulcs | Leírás |
|---|---|
| `PORT` | A webszerver portja. Ha üres, 3000. |
| `SESSION_SECRET` | A belépési süti aláírókulcsa. Ha üres, minden indításkor véletlen. |
| `WORNWELL_DB_HOST`, `WORNWELL_DB_PORT` | Az adatbázis címe és portja (XAMPP: 127.0.0.1 és 3306). |
| `WORNWELL_DB_USER`, `WORNWELL_DB_PASSWORD` | Az adatbázis felhasználója és jelszava (XAMPP: root, jelszó nélkül). |
| `WORNWELL_DB_NAME` | Az adatbázis neve (ruhaaruhaz). Ha nincs ilyen, a szerver létrehozza. |
| `ADMIN_NEV`, `ADMIN_EMAIL`, `ADMIN_JELSZO` | Ha az e-mail-cím és a legalább 6 karakteres jelszó meg van adva, indításkor adminfiók jön létre (ha még nincs ilyen fiók). |

## Oldalak

| Oldal | Mire való? |
|---|---|
| Belépés (`/belepes.html`) | Bemutatkozás, belépés, regisztráció jelszóerősség-mérővel, szabályzat. Belépés nélkül csak ez az oldal látszik. |
| Ma (`/`) | A mai szett, a heted, a barátaid szettjei, ötletek a saját ruháidból. |
| Naptár | Havi szettnapló: a múltbeli napok mentése, a jövőbeliek tervezése. |
| Szettjeim | Mentett szettek, megosztható link, teljes szett a kosárba. |
| Set Deck | Szett összeállítása a próbababán a saját ruháidból, mentés képként is. |
| Barátok | Barátjelölés felhasználónévvel, üzenetek, szett megosztása. |
| Hírfolyam | A barátok szettjei, kedvelés, hozzászólás. |
| Bolt, Kedvencek | Felül Nők / Férfiak / Mind választó (a választás megmarad), balra szűrősáv: kategóriák, méret, szín, ár, márka, ruhatípus és kollekció, mindegyik mellett a találatok számával. Telefonon a szűrők kihúzható fiókban vannak. A csillag kedvencnek jelöl, az „Ez megvan nekem” saját ruhának. |
| Keresés | A fejléc keresősávja (vagy Ctrl+K, /) teljes képernyős keresőt nyit: gépelés közben termékek képpel, árral és színekkel; név, kategória, márka, szín és nem szerint is keres („black men hoodie”). Esc zárja be. |
| Termékoldal | Nagy kép a színekkel, méretek az árukkal, panel (részletek, illeszkedés, értékelések, mentés). Egy méretre kattintva a méretlap: „Vásárlás” (ár, várható szállítás, Kosárba gomb) és „Ajánlatot teszek” (az előző eladás, a mostani ár, a legmagasabb ajánlat és a saját árajánlatod). Alatta „Teljes szett” ajánló. |
| Fizetés | Kupon (WELCOME10, WORNWELL15) és szimulált fizetés, valódi terhelés nélkül. |
| Profil | Profilkép, méretek, nyelv és téma, adatok, jelszócsere, rendelések. |
| Rendszerkezelés (`/private/admin/`) | Csak adminoknak: felhasználók, rendelések állapota, termékek. |

A felület öt nyelven érhető el (magyar, angol, német, francia, spanyol), világos és sötét témával. A választott nyelv frissítés után is megmarad.

## Adatbázis (15 tábla)

`felhasznalok`, `kategoriak`, `termekek`, `kuponok`, `rendelesek`, `rendelestetelek`, `gardrob`, `ww_szettek`, `ww_szavazat`, `ertekelesek`, `ww_barat`, `ww_uzenet`, `ww_ertesites`, `ww_licit`, `ww_mintaeladas`

A mezők leírása, a korábbi tervek és a felhasználói útmutató a `Trió Dokumentáció.docx` fájlban van.

## Fájlok

| Fájl | Feladat |
|---|---|
| `server.js` | Indítás, belépés, regisztráció, profil, az oldalak kiszolgálása. |
| `adatbazis.js` | MySQL-kapcsolat; `sorok()` egy lekérdezéshez, `tranzakcio()` több összetartozó lépéshez. |
| `seged.js` | Közös ellenőrzők, hibaüzenetek és állandók. |
| `termekek.js`, `rendelesek.js`, `fizetes.js`, `kozosseg.js`, `naplo.js`, `ertesites.js` | Az API-útvonalak témák szerint. |
| `public/` | A felület: HTML-oldalak, `style.css`, JavaScript. |
| `private/admin/` | A Rendszerkezelés oldal. |

## Jó tudni

- A termékképek helyben vannak a `public/kepek` mappában (átlátszó hátterű WebP, 900×1200, középre igazítva). A kínálatban csak felnőtt termékek vannak, modellenként 3–5 színnel, és minden színnek saját képe van. A `ruhaaruhaz.sql` minden indításkor ennek megfelelően frissíti a meglévő adatbázist is; a kivezetett termékek csak inaktívak lesznek, így a régi rendelések megmaradnak.
- Az árak és a készletek mintaadatok. Minden terméknek egy ára van: az akciós ár (`AkciosAr`), ha van, különben a rendes ár (`Ar`). A fizetés szimulált, valódi terhelés nincs.
- Árajánlat: ha a termék ára annyira vagy az alá csökken (és van készleten), amennyit ajánlottál, értesítést kapsz, és az ajánlatod teljesül. Az „Előző eladás” a legutóbbi eladás: egy valódi rendelés vagy egy minta-eladás. Ha az adott méretből még nem vettek, a modell legutóbb eladott mérete vagy színe látszik.
- Minta-eladások (`ww_mintaeladas`): kitalált adatok, hogy a legtöbb terméknél legyen „Előző eladás”. Az első indításkor a kapható termékek kb. kétharmada kap egyet az elmúlt 60 napból, a mostani ár 85–115%-áért. Csak egyszer töltődik fel; ha újra akarod sorsolni, ürítsd ki a táblát (`DELETE FROM ww_mintaeladas`), és indítsd újra a szervert.
- A rendelés állapota magától lép: Feldolgozás alatt, 1 perc múlva Szállítás alatt, újabb 2 perc múlva Kézbesítve.
- A belépések a szerver memóriájában vannak, ezért a szerver újraindítása után újra be kell lépni.
- Ikonok: mindegyik egy SVG-rajz a `style.css` Ikonok részében (`.ikon-zar`, `.ikon-csillag` …). Maszkként van használva, ezért a körülötte lévő szöveg színét veszi fel. HTML-ben így kell: `<span class="ikon ikon-zar" aria-hidden="true"></span>`. JavaScriptben `ikon('zar')`, ikonos gombhoz pedig `ikonGomb('zar', 'Bezárás', muvelet)` (`script.js`). Ikonnak ne használj betűjelet (× ★ ☀) vagy emojit.
- Olvashatóság (a design-audit szabályai):
  - A halvány szöveg (`--muted`) üvegen és szürke kitöltésen is legalább 4,5:1 kontrasztú.
  - A kattintható elemek legalább 24 px magasak.
  - A cím fölé nem kerül kis nagybetűs felirat; ami fontos, az a cím alá kerül.
  - A „kevesebb mozgás” rendszerbeállításnál nincs csúszás és nagyítás, csak áttűnés és színváltás.
