# Wornwell Studio

A Wornwell HTML, CSS, böngészős JavaScript, Express és XAMPP/MariaDB alapú ruhakatalógus. A kezdőlap a feltöltött Wornwell Homepage eredeti nyitószakaszát és betűkészleteit használja. Belépés után a katalógus nyílik meg.

## Indítás

Csomagold ki a projektet a meglévő Wornwell-API mappádba. A szerver a mellette található saját .env fájlodat használja. Indítsd el a XAMPP-ban a MySQL-t, majd a projektmappában futtasd az npm start parancsot. Új telepítésnél először npm install szükséges. A Node.js ajánlott verziója 22 vagy újabb.

A szerver indításkor lefuttatja a database/ruhaaruhaz.sql fájlt a .env-ben megadott adatbázison. Az SQL phpMyAdminból is importálható. A minták újraimportálhatók a meglévő fiókok és rendelések megőrzésével.

## Katalógus és fizetés

A termékek külön szín/méret cikkszámok. Az azonos modellhez tartozó változatokat a termékoldal együtt jeleníti meg. Az ajánlatok ugyanarra a cikkszámra vonatkoznak. Az induló katalógus árai minták. Az adminisztrátor a Rendszerkezelés oldalon rögzíthet valódi webshopajánlatot és terméklinket. Valódi ajánlat megadásakor a terméken annak árai váltják fel a mintákat. A vásárló választja ki a boltot. A kosár az ajánlatokat kereskedőnként csoportosítja, a fizetés a kiválasztott árat ellenőrzi. A kész SQL-ben 478 H&M modell szerepel. 240 modellnek legalább három színváltozata van. Az archív kollekció cikkszámai mellett 8–10 mintabolt ajánlata található. Az ár, készlet, méretkínálat, bolti pontszám és szállítási idő demonstrációs adat. A szállítási díjakat és a partnerbolti készletet nem szinkronizálja.

A fizetési oldal Stripe Checkout. A kártyaadatokat a Stripe kéri be. A Wornwell adatbázisába a rendelési tételek, az ár, a bolt és a szolgáltató munkamenet-azonosítója kerül. Teszteléshez a meglévő .env fájlhoz add hozzá a saját STRIPE_SECRET_KEY tesztkulcsodat. PUBLIC_URL az oldal teljes címe, például http://localhost:3000. A helyi alapértelmezés a beállított PORT értékét használja. Éles használathoz a kereskedő saját Stripe-fiókja és HTTPS-cím szükséges. Az alkalmazás egy kereskedőként fogad fizetést, a partnerboltokhoz történő rendeléstovábbítást és elszámolást külön kell kialakítani.

A szerver a rendelést és az árut lefoglalja a szolgáltató fizetőoldalának megnyitásakor. Visszatéréskor, illetve futás közben percenként lekéri a fizetési állapotot. Lejárt fizetésnél felszabadítja a készletet. A mintatermékek ajánlataival csak tesztfizetés indítható.

## Fiók és közösség

A csillag a kedvencek közé ment. Az „Ez megvan nekem” gomb a Set Deckben felhasználható saját ruhákhoz adja a darabot. A Set Deckben a próbababa rétegeire húzhatók a ruhák, mobilon koppintással is felpróbálhatók. A kiválasztott összeállítás névvel menthető. A megosztott link birtokában a szett megtekinthető, más bejelentkezett fiók értékelheti.

Barátot pontos felhasználónévvel jelölhetsz. Kölcsönös elfogadás után üzenetet vagy mentett szett linkjét küldheted el. A profilkép a profilbeállítások között tölthető fel. A fejlécben öt nyelv és két megjelenési mód választható. A méretbeállítások a profilban és a katalógusban szerkeszthetők.
