// Közös segédfüggvények és állandók a szerver fájljaihoz.

// Hibát dob a megadott HTTP-állapottal; a server.js hibakezelője küldi vissza üzenetként.
function hiba(status, message) {
  const err = new Error(message);
  err.status = status;
  throw err;
}

// Nem üres, legfeljebb max karakteres szöveg (a szélső szóközök nélkül számolva).
function szoveg(value, max) {
  return typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;
}

// Egész szám a megadott határok között.
function egesz(n, min, max) {
  return Number.isInteger(n) && n >= min && n <= max;
}

// Erős jelszó: legalább 8 karakter, kisbetű, nagybetű és szám (a bcrypt legfeljebb 72 bájtot használ).
function jelszoEros(jelszo) {
  return typeof jelszo === 'string' && jelszo.length >= 8 && Buffer.byteLength(jelszo) <= 72 &&
    /\p{Ll}/u.test(jelszo) && /\p{Lu}/u.test(jelszo) && /\d/.test(jelszo);
}

// Útvonal-őrök: bejelentkezés, illetve adminjog kell.
function belepve(req, res, next) {
  if (!req.session.user) hiba(401, 'Ehhez jelentkezz be.');
  next();
}

function admin(req, res, next) {
  if (!req.session.user?.admin) hiba(403, 'Adminisztrátori jogosultság szükséges.');
  next();
}

// A kifizetett rendelés állapotai, sorrendben (az első három a szállítás idővonala).
const ALLAPOTOK = ['Feldolgozás alatt', 'Szállítás alatt', 'Kézbesítve', 'Átvehető', 'Átvéve'];

// A próbababa helyei; egy szettben vagy naplóbejegyzésben mindegyikből legfeljebb egy darab lehet.
const HELYEK = ['felso', 'also', 'cipo', 'kabat', 'dress', 'head', 'necklace', 'wrist', 'ring', 'bag', 'eyes', 'belt', 'ears'];

// A mintaboltok: rövid jel, értékelés és szállítási idő napokban. (Az adatbázis is ezekkel a nevekkel tölti fel az ajánlatokat.)
const BOLTOK = {
  'Studio Store': { Jel: 'ST', Pont: '4.3', Nap: 3 },
  'Street Market': { Jel: 'SM', Pont: '3.8', Nap: 4 },
  'Nord Archive': { Jel: 'NA', Pont: '4.9', Nap: 2 },
  'Tempo Goods': { Jel: 'TG', Pont: '4.4', Nap: 4 },
  'Atlas Supply': { Jel: 'AS', Pont: '4.7', Nap: 3 },
  'Forma House': { Jel: 'FH', Pont: '4.1', Nap: 5 },
  'Mono Edit': { Jel: 'ME', Pont: '4.8', Nap: 2 },
  'Orbit Store': { Jel: 'OS', Pont: '3.6', Nap: 6 },
  'Local Thread': { Jel: 'LT', Pont: '4.6', Nap: 3 },
  'Arc Outlet': { Jel: 'AO', Pont: '3.1', Nap: 7 }
};

// Egy termék darabként, ahogy a szettekben és a naplóban tároljuk.
function darab(t, hely) {
  return { id: t.TermekID, hely, tipus: t.Tipus, meret: t.Meret, minta: t.MintaTipus, stilus: t.Stilus, nev: t.Cim, kep: t.Kep, szin: t.Szin };
}

// SQL-feltétel az ajánlatokra (a tábla álneve: a): a valódi ajánlatok, és ha egy terméknek nincs ilyenje, a mintaajánlatai.
const ELERHETO_AJANLAT = '(a.Minta=0 OR NOT EXISTS (SELECT 1 FROM ww_ajanlat x WHERE x.TermekID=a.TermekID AND x.Minta=0))';

// Rövid előnézet az értesítésekbe.
function elonezet(s) {
  return s.length > 60 ? s.slice(0, 60) + '…' : s;
}

// A rendelés idővonala: JSON-ként tárolt lista ({ statusz, datum: ezredmásodperc }), dátumokká alakítva.
function idovonal(json) {
  return JSON.parse(json || '[]').map(l => ({ statusz: l.statusz, datum: new Date(l.datum) }));
}

module.exports = { hiba, szoveg, egesz, jelszoEros, belepve, admin, ALLAPOTOK, HELYEK, BOLTOK, darab, ELERHETO_AJANLAT, elonezet, idovonal };
