// Közös segédfüggvények és állandók a szerver moduljaihoz.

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

function egesz(n, min, max) {
  return Number.isInteger(n) && n >= min && n <= max;
}

function belepve(req, res, next) {
  if (!req.session.user) hiba(401, 'Ehhez jelentkezz be.');
  next();
}

function admin(req, res, next) {
  if (!req.session.user?.admin) hiba(403, 'Adminisztrátori jogosultság szükséges.');
  next();
}

// Lekérdező, ami csak a sorokat adja vissza.
const sorok = db => async (sql, args = []) => (await db.execute(sql, args))[0];

// Tranzakció: hiba esetén visszagörget. Próbánál (veglegesit = false) a végén is visszagörget,
// így csak az ellenőrzések futnak le, és nem marad nyoma.
async function tranzakcio(db, muvelet, veglegesit = true) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const eredmeny = await muvelet(conn);
    await (veglegesit ? conn.commit() : conn.rollback());
    return eredmeny;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

// A kifizetett rendelés állapotai, sorrendben (az első három a szállítás idővonala).
const ALLAPOTOK = ['Feldolgozás alatt', 'Szállítás alatt', 'Kézbesítve', 'Átvehető', 'Átvéve'];

// A próbababa helyei; egy szettben vagy naplóbejegyzésben mindegyikből legfeljebb egy darab lehet.
const HELYEK = ['felso', 'also', 'cipo', 'kabat', 'dress', 'head', 'necklace', 'wrist', 'ring', 'bag', 'eyes', 'belt', 'ears'];

// Egy termék darabként, ahogy a szettekben és a naplóban tároljuk.
function darab(t, hely) {
  return { id: t.TermekID, hely, tipus: t.Tipus, meret: t.Meret, minta: t.MintaTipus, stilus: t.Stilus, nev: t.Cim, kep: t.Kep, szin: t.Szin };
}

// SQL-feltétel az ajánlatokra (a tábla álneve: a): a valódi ajánlatok, és ha egy terméknek nincs ilyenje, a mintaajánlatai.
const ELERHETO_AJANLAT = '(a.Minta=0 OR NOT EXISTS (SELECT 1 FROM ww_ajanlat x WHERE x.TermekID=a.TermekID AND x.Minta=0))';

// Rövid előnézet az értesítésekbe.
const elonezet = s => s.length > 60 ? s.slice(0, 60) + '…' : s;

module.exports = { hiba, szoveg, egesz, belepve, admin, sorok, tranzakcio, ALLAPOTOK, HELYEK, darab, ELERHETO_AJANLAT, elonezet };
