-- Egyszeri átalakítás: a régi, 27 táblás adatbázis átírása az új, 14 táblás szerkezetre.
-- A szerver indításkor csak akkor futtatja, ha még megvan a régi wornwell_adminok tábla. Az adatok megmaradnak:
-- a megszűnő táblák tartalma a megmaradó táblák új oszlopaiba kerül, utána a régi táblák törlődnek.
-- Minden lépés megismételhető, így ha valami félbeszakadna, a következő indítás újra lefuttatja.
USE ruhaaruhaz;

-- 1. A régi szerkezet legutóbbi változata (egy régebbi adatbázisból hiányozhat egy-egy tábla vagy oszlop).
CREATE TABLE IF NOT EXISTS gardrob_mintak (
 Lista VARCHAR(20) NOT NULL, TermekID INT NOT NULL, PRIMARY KEY (Lista,TermekID), FOREIGN KEY (TermekID) REFERENCES termekek(TermekID)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS gardrob (
 FelhasznaloID INT NOT NULL, Lista VARCHAR(20) NOT NULL, TermekID INT NOT NULL, Mentve TINYINT NOT NULL DEFAULT 1,
 PRIMARY KEY (FelhasznaloID,Lista,TermekID),
 FOREIGN KEY (FelhasznaloID) REFERENCES felhasznalok(FelhasznaloID), FOREIGN KEY (TermekID) REFERENCES termekek(TermekID)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS ww_ajanlat (
 TermekID INT NOT NULL, Bolt VARCHAR(80) NOT NULL, Ar DECIMAL(10,2) NOT NULL,
 Url VARCHAR(500), Minta TINYINT NOT NULL DEFAULT 0, PRIMARY KEY (TermekID,Bolt), FOREIGN KEY (TermekID) REFERENCES termekek(TermekID)
);
CREATE TABLE IF NOT EXISTS ww_profil (
 FelhasznaloID INT PRIMARY KEY, Foto MEDIUMBLOB, Tipus VARCHAR(24), FOREIGN KEY (FelhasznaloID) REFERENCES felhasznalok(FelhasznaloID)
);
CREATE TABLE IF NOT EXISTS ww_szettek (
 ID INT AUTO_INCREMENT PRIMARY KEY, Tulaj INT NOT NULL, Nev VARCHAR(70) NOT NULL,
 Kulcs CHAR(32) NOT NULL UNIQUE, Darabok TEXT NOT NULL, FOREIGN KEY (Tulaj) REFERENCES felhasznalok(FelhasznaloID)
);
CREATE TABLE IF NOT EXISTS ww_szavazat (
 Szett INT NOT NULL, Ki INT NOT NULL, Pont TINYINT NOT NULL, PRIMARY KEY (Szett,Ki),
 FOREIGN KEY (Szett) REFERENCES ww_szettek(ID) ON DELETE CASCADE, FOREIGN KEY (Ki) REFERENCES felhasznalok(FelhasznaloID)
);
CREATE TABLE IF NOT EXISTS ww_vetel (
 TetelID INT PRIMARY KEY, Bolt VARCHAR(80) NOT NULL, Szin VARCHAR(30) NOT NULL, FOREIGN KEY (TetelID) REFERENCES rendelestetelek(TetelID)
);
CREATE TABLE IF NOT EXISTS ww_bolt (
 Bolt VARCHAR(80) PRIMARY KEY, Jel VARCHAR(4) NOT NULL, Pont DECIMAL(2,1) NOT NULL, Nap INT NOT NULL
);
CREATE TABLE IF NOT EXISTS ww_meretek (
 FelhasznaloID INT NOT NULL, Tipus VARCHAR(50) NOT NULL, Meretek TEXT NOT NULL,
 PRIMARY KEY (FelhasznaloID,Tipus), FOREIGN KEY (FelhasznaloID) REFERENCES felhasznalok(FelhasznaloID)
);
CREATE TABLE IF NOT EXISTS ww_naplo (
 ID INT AUTO_INCREMENT PRIMARY KEY, FelhasznaloID INT NOT NULL, Nap DATE NOT NULL,
 Darabok TEXT NOT NULL, Alkalom VARCHAR(20) NOT NULL DEFAULT '', Megjegyzes VARCHAR(200) NOT NULL DEFAULT '',
 UNIQUE KEY (FelhasznaloID,Nap), FOREIGN KEY (FelhasznaloID) REFERENCES felhasznalok(FelhasznaloID) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS ww_naplo_pont (
 Naplo INT NOT NULL, Ki INT NOT NULL, Pont TINYINT NOT NULL, PRIMARY KEY (Naplo,Ki), FOREIGN KEY (Naplo) REFERENCES ww_naplo(ID) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS ww_komment (
 ID INT AUTO_INCREMENT PRIMARY KEY, Szett INT NOT NULL, Ki INT NOT NULL, Szoveg VARCHAR(500) NOT NULL,
 Datum TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (Szett) REFERENCES ww_szettek(ID) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS ww_uzenet (
 ID INT AUTO_INCREMENT PRIMARY KEY, Kitol INT NOT NULL, Kinek INT NOT NULL, Szoveg TEXT NOT NULL,
 Datum TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (Kitol) REFERENCES felhasznalok(FelhasznaloID)
);
CREATE TABLE IF NOT EXISTS ww_ertesites (
 ID INT AUTO_INCREMENT PRIMARY KEY, FelhasznaloID INT NOT NULL, Tipus VARCHAR(20) NOT NULL,
 Szoveg VARCHAR(255) NOT NULL, Link VARCHAR(255) NOT NULL DEFAULT '', Kulcs VARCHAR(80) NULL,
 Olvasva TINYINT NOT NULL DEFAULT 0, Datum TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE KEY (FelhasznaloID,Kulcs), INDEX (FelhasznaloID,Datum),
 FOREIGN KEY (FelhasznaloID) REFERENCES felhasznalok(FelhasznaloID) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS ww_rendeles_allapot (
 ID INT AUTO_INCREMENT PRIMARY KEY, RendelesID INT NOT NULL, Statusz VARCHAR(30) NOT NULL,
 Datum TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX (RendelesID,ID), FOREIGN KEY (RendelesID) REFERENCES rendelesek(RendelesID)
);
CREATE TABLE IF NOT EXISTS ww_kupon_hasznalat (
 RendelesID INT PRIMARY KEY, FelhasznaloID INT NOT NULL, KuponID INT NOT NULL, Kedvezmeny DECIMAL(10,2) NOT NULL,
 UNIQUE KEY (FelhasznaloID,KuponID), FOREIGN KEY (RendelesID) REFERENCES rendelesek(RendelesID),
 FOREIGN KEY (FelhasznaloID) REFERENCES felhasznalok(FelhasznaloID), FOREIGN KEY (KuponID) REFERENCES kuponok(KuponID)
);
CREATE TABLE IF NOT EXISTS ww_figyelo (
 FelhasznaloID INT NOT NULL, TermekID INT NOT NULL, Ar DECIMAL(10,2) NULL, Keszleten INT NOT NULL, PRIMARY KEY (FelhasznaloID,TermekID),
 FOREIGN KEY (FelhasznaloID) REFERENCES felhasznalok(FelhasznaloID) ON DELETE CASCADE, FOREIGN KEY (TermekID) REFERENCES termekek(TermekID)
);
CREATE TABLE IF NOT EXISTS ww_kedveles (
 Szett INT NOT NULL, Ki INT NOT NULL, Datum TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (Szett,Ki),
 FOREIGN KEY (Szett) REFERENCES ww_szettek(ID) ON DELETE CASCADE, FOREIGN KEY (Ki) REFERENCES felhasznalok(FelhasznaloID) ON DELETE CASCADE
);
ALTER TABLE termekek ADD COLUMN IF NOT EXISTS Stilus VARCHAR(32) NULL,
 ADD COLUMN IF NOT EXISTS SKU VARCHAR(48) NULL,
 ADD COLUMN IF NOT EXISTS MintaTipus VARCHAR(45) NULL,
 ADD COLUMN IF NOT EXISTS StilusCsoport VARCHAR(60) NULL;
CREATE UNIQUE INDEX IF NOT EXISTS ww_kulso_sku ON termekek(SKU);
CREATE UNIQUE INDEX IF NOT EXISTS ww_ertekeles_egyedi ON ertekelesek(FelhasznaloID,TermekID);
CREATE INDEX IF NOT EXISTS ww_stilus_idx ON termekek(Stilus);
ALTER TABLE ww_vetel ADD COLUMN IF NOT EXISTS Erkezes DATE NULL;
ALTER TABLE ww_naplo ADD COLUMN IF NOT EXISTS Letrehozva TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE ww_ertesites ADD COLUMN IF NOT EXISTS Rejtett TINYINT NOT NULL DEFAULT 0;
ALTER TABLE ww_szettek ADD COLUMN IF NOT EXISTS Letrehozva TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- A régi adatjavítások: helyi képek helyett online képek, a megszűnt fizetési állapotok, a típusonkénti méretek.
UPDATE termekek SET Kep='https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=760&q=85' WHERE Kep='/kepek/tee.png';
UPDATE termekek SET Kep='https://images.unsplash.com/photo-1551028719-00167b16eac5?w=760&q=85' WHERE Kep='/kepek/jacket.png';
UPDATE termekek SET Kep='https://images.unsplash.com/photo-1542272604-787c3835535d?w=760&q=85' WHERE Kep='/kepek/denim.png';
UPDATE termekek SET Kep='https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=760&q=85' WHERE Kep='/kepek/cream.png';
UPDATE termekek SET Kep='https://images.unsplash.com/photo-1544923246-77307dd654cb?w=760&q=85' WHERE Kep='/kepek/sand.png';
UPDATE termekek SET Kep='https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=760&q=85' WHERE Kep='/kepek/graphite.png';
DROP TABLE IF EXISTS ww_fizetes;
UPDATE rendelesek SET Statusz='Feldolgozás alatt' WHERE Statusz='Fizetésre vár';
UPDATE rendelesek SET Statusz='Lemondva' WHERE Statusz='Fizetés lejárt';
DELETE FROM ww_meretek WHERE Tipus NOT IN ('felso','also','ruha','kabat','cipo','fehernemu');

-- 2. Az új oszlopok a megmaradó táblákban.
ALTER TABLE felhasznalok
 ADD COLUMN IF NOT EXISTS Admin TINYINT(1) NOT NULL DEFAULT 0,
 ADD COLUMN IF NOT EXISTS Foto MEDIUMBLOB DEFAULT NULL,
 ADD COLUMN IF NOT EXISTS Meretek TEXT DEFAULT NULL;
ALTER TABLE termekek ADD COLUMN IF NOT EXISTS Alapruha TINYINT(1) NOT NULL DEFAULT 0;
ALTER TABLE rendelesek
 ADD COLUMN IF NOT EXISTS Idovonal TEXT DEFAULT NULL,
 ADD COLUMN IF NOT EXISTS KuponID INT(11) DEFAULT NULL,
 ADD COLUMN IF NOT EXISTS Kedvezmeny DECIMAL(10,2) DEFAULT NULL,
 ADD UNIQUE KEY IF NOT EXISTS egy_kupon (FelhasznaloID, KuponID),
 ADD CONSTRAINT rendeles_kupon FOREIGN KEY IF NOT EXISTS (KuponID) REFERENCES kuponok(KuponID);
ALTER TABLE rendelestetelek
 ADD COLUMN IF NOT EXISTS Bolt VARCHAR(80) DEFAULT NULL,
 ADD COLUMN IF NOT EXISTS Szin VARCHAR(30) DEFAULT NULL,
 ADD COLUMN IF NOT EXISTS Erkezes DATE DEFAULT NULL;
ALTER TABLE gardrob
 ADD COLUMN IF NOT EXISTS Mentve TINYINT NOT NULL DEFAULT 1,
 ADD COLUMN IF NOT EXISTS Ar DECIMAL(10,2) DEFAULT NULL,
 ADD COLUMN IF NOT EXISTS Keszleten INT(11) DEFAULT NULL;
ALTER TABLE ww_szavazat
 MODIFY Pont TINYINT(4) DEFAULT NULL,
 ADD COLUMN IF NOT EXISTS Kedvel TINYINT(4) NOT NULL DEFAULT 0;
ALTER TABLE ww_szettek
 MODIFY Nev VARCHAR(70) NOT NULL DEFAULT '',
 MODIFY Kulcs CHAR(32) DEFAULT NULL,
 ADD COLUMN IF NOT EXISTS Nap DATE DEFAULT NULL AFTER Darabok,
 ADD COLUMN IF NOT EXISTS Alkalom VARCHAR(20) NOT NULL DEFAULT '' AFTER Nap,
 ADD COLUMN IF NOT EXISTS Megjegyzes VARCHAR(200) NOT NULL DEFAULT '' AFTER Alkalom,
 ADD UNIQUE KEY IF NOT EXISTS egy_nap (Tulaj, Nap);
ALTER TABLE ww_uzenet
 MODIFY Kinek INT(11) DEFAULT NULL,
 ADD COLUMN IF NOT EXISTS Szett INT(11) DEFAULT NULL AFTER Kinek,
 ADD KEY IF NOT EXISTS Szett (Szett, ID),
 ADD CONSTRAINT uzenet_szett FOREIGN KEY IF NOT EXISTS (Szett) REFERENCES ww_szettek(ID) ON DELETE CASCADE;

-- 3. Az adatok átmásolása.
-- Adminok, profilképek és méretek (a méretek ruhacsoportonként egy JSON-objektumba: {"felso": ["M"], ...}).
UPDATE felhasznalok f JOIN wornwell_adminok a ON a.FelhasznaloID = f.FelhasznaloID SET f.Admin = 1;
UPDATE felhasznalok f JOIN ww_profil p ON p.FelhasznaloID = f.FelhasznaloID SET f.Foto = p.Foto;
UPDATE felhasznalok f JOIN (
  SELECT FelhasznaloID, CONCAT('{', GROUP_CONCAT(JSON_QUOTE(Tipus), ':', Meretek ORDER BY Tipus SEPARATOR ','), '}') AS Meretek
  FROM ww_meretek GROUP BY FelhasznaloID
) m ON m.FelhasznaloID = f.FelhasznaloID SET f.Meretek = m.Meretek;

-- A rendelt tételek boltja, színe és érkezése; a beváltott kuponok; az állapotok idővonala.
UPDATE rendelestetelek rt JOIN ww_vetel v ON v.TetelID = rt.TetelID SET rt.Bolt = v.Bolt, rt.Szin = v.Szin, rt.Erkezes = v.Erkezes;
UPDATE rendelesek r JOIN ww_kupon_hasznalat h ON h.RendelesID = r.RendelesID SET r.KuponID = h.KuponID, r.Kedvezmeny = h.Kedvezmeny;
UPDATE rendelesek r JOIN (
  SELECT RendelesID, CONCAT('[', GROUP_CONCAT(JSON_OBJECT('statusz', Statusz, 'datum', UNIX_TIMESTAMP(Datum) * 1000) ORDER BY ID SEPARATOR ','), ']') AS Idovonal
  FROM ww_rendeles_allapot GROUP BY RendelesID
) a ON a.RendelesID = r.RendelesID SET r.Idovonal = a.Idovonal;

-- A mintaruhák minden meglévő felhasználónak a saját ruhái közé (aki kivette őket, annál Mentve=0 sor van,
-- így ott kimaradnak), utána a kivett sorok törlése: a gardróbban ezentúl csak a mentett sorok vannak.
-- Csak a 'sajat' lista mintái számítanak (a régi alkalmazás is csak ezeket mutatta).
INSERT IGNORE INTO gardrob (FelhasznaloID, Lista, TermekID, Mentve)
SELECT f.FelhasznaloID, m.Lista, m.TermekID, 1 FROM felhasznalok f CROSS JOIN gardrob_mintak m
JOIN termekek t ON t.TermekID = m.TermekID AND t.Aktiv = 1 WHERE m.Lista = 'sajat';
DELETE FROM gardrob WHERE Mentve = 0;
DROP TABLE IF EXISTS gardrob_mintak;
ALTER TABLE gardrob DROP COLUMN IF EXISTS Mentve;

-- A kedvencek utoljára látott ára és készlete; a szettek kedvelései.
UPDATE gardrob g JOIN ww_figyelo w ON w.FelhasznaloID = g.FelhasznaloID AND w.TermekID = g.TermekID
SET g.Ar = w.Ar, g.Keszleten = w.Keszleten WHERE g.Lista = 'kedvenc';
INSERT INTO ww_szavazat (Szett, Ki, Kedvel) SELECT Szett, Ki, 1 FROM ww_kedveles ON DUPLICATE KEY UPDATE Kedvel = 1;

-- A szettnapló a szettek közé kerül (kitöltött Nap oszloppal), a naplóértékelések a szavazatok közé,
-- a szettekhez írt hozzászólások pedig az üzenetek közé (kitöltött Szett oszloppal).
INSERT IGNORE INTO ww_szettek (Tulaj, Darabok, Nap, Alkalom, Megjegyzes, Letrehozva)
SELECT FelhasznaloID, Darabok, Nap, Alkalom, Megjegyzes, Letrehozva FROM ww_naplo;
INSERT INTO ww_szavazat (Szett, Ki, Pont)
SELECT s.ID, p.Ki, p.Pont FROM ww_naplo_pont p JOIN ww_naplo n ON n.ID = p.Naplo JOIN ww_szettek s ON s.Tulaj = n.FelhasznaloID AND s.Nap = n.Nap
ON DUPLICATE KEY UPDATE Pont = VALUES(Pont);
INSERT INTO ww_uzenet (Kitol, Szett, Szoveg, Datum) SELECT Ki, Szett, Szoveg, Datum FROM ww_komment ORDER BY ID;
DROP TABLE ww_komment;

-- 4. A megszűnő táblák törlése. Utoljára a jelzőtábla: amíg megvan, a szerver újra lefuttatja ezt a fájlt.
DROP TABLE IF EXISTS ww_profil, ww_meretek, ww_vetel, ww_kupon_hasznalat, ww_rendeles_allapot, ww_figyelo, ww_kedveles, ww_bolt, ww_naplo_pont, ww_naplo;
ALTER TABLE rendelesek DROP COLUMN IF EXISTS Szimulalt, DROP COLUMN IF EXISTS FizetesKulcs;
DROP TABLE IF EXISTS wornwell_adminok;
