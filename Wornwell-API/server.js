const fs = require('fs');
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const session = require('express-session');
const path = require('path');
const crypto = require('crypto');
const { hiba, szoveg, egesz, belepve, admin, tranzakcio, ALLAPOTOK } = require('./seged');

const app = express();
const envPath = path.join(__dirname, '.env');
if (!fs.existsSync(envPath)) throw new Error('Hiányzik a projekt .env fájlja. Másold le a .env.example fájlt .env néven.');
// A Node.js beépített .env-olvasója (külön csomag nélkül).
process.loadEnvFile(envPath);
const env = process.env;
for (const key of ['WORNWELL_DB_HOST', 'WORNWELL_DB_PORT', 'WORNWELL_DB_USER', 'WORNWELL_DB_NAME']) {
  if (!env[key]) throw new Error('Hiányzó .env beállítás: ' + key);
}
if (env.WORNWELL_DB_PASSWORD === undefined) {
  throw new Error('Hiányzik a WORNWELL_DB_PASSWORD sor a .env fájlból. Üres jelszónál hagyd üresen az értékét.');
}
const kapcsolatAdatok = {
  host: env.WORNWELL_DB_HOST,
  port: Number(env.WORNWELL_DB_PORT),
  user: env.WORNWELL_DB_USER,
  password: env.WORNWELL_DB_PASSWORD
};
const db = mysql.createPool({ ...kapcsolatAdatok, database: env.WORNWELL_DB_NAME, connectionLimit: 10 });

app.use(express.json());
app.use(session({
  secret: env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 8 * 60 * 60 * 1000 }
}));
app.use('/private', admin, express.static(path.join(__dirname, 'private')));
// A betűkészletek nem változnak: a böngésző tartsa meg őket, így újratöltéskor nem ugrál a szöveg.
app.use('/fonts', express.static(path.join(__dirname, 'public', 'fonts'), { maxAge: '365d', immutable: true }));
app.use(express.static(path.join(__dirname, 'public')));

function jelszoJo(value) {
  return typeof value === 'string' && value.length >= 6 && Buffer.byteLength(value) <= 72;
}

// Telefonszám: számjegyek, szóköz, kötőjel, zárójel, perjel, elején „+”; 6–15 számjeggyel.
function telefonJo(value) {
  const t = value.trim(), szamjegy = t.replace(/\D/g, '').length;
  return /^\+?[\d\s()\/-]+$/.test(t) && szamjegy >= 6 && szamjegy <= 15;
}

function fiokAdatok(body) {
  if (!szoveg(body.nev, 50) || !szoveg(body.telefon, 20) || !telefonJo(body.telefon) ||
      !szoveg(body.email, 100) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    hiba(400, 'Adj meg nevet, érvényes e-mail-címet és telefonszámot.');
  }
  return [body.nev.trim(), body.email.trim().toLowerCase(), body.telefon.trim()];
}

// A nem: '1' = nő, '2' = férfi, '3' = egyéb, '' = nincs megadva.
function nemErtek(value) {
  if (value == null || value === '') return null;
  if (!['1', '2', '3'].includes(String(value))) hiba(400, 'Érvénytelen választás.');
  return String(value);
}

app.post('/api/auth/register', async (req, res) => {
  const adatok = fiokAdatok(req.body);
  if (!jelszoJo(req.body.jelszo)) hiba(400, 'A jelszó legalább 6 karakter és legfeljebb 72 bájt legyen.');
  const gender = nemErtek(req.body.nem);
  const hash = await bcrypt.hash(req.body.jelszo, 10);
  const [uj] = await db.execute('INSERT INTO felhasznalok (Felhasznalonev, Emailcim, Telefonszam, Jelszo, Nem) VALUES (?, ?, ?, ?, ?)', [...adatok, hash, gender]);
  await app.locals.ertesit(uj.insertId, 'udv', 'Üdv a Wornwellen! Jelöld meg a saját ruháidat a boltban, és állítsd össze az első szetted.', '/bolt.html', 'udv');
  res.status(201).json({ message: 'A fiók elkészült. Most már beléphetsz.' });
});

app.post('/api/auth/login', async (req, res, next) => {
  if (!szoveg(req.body.email, 100) || typeof req.body.jelszo !== 'string') hiba(400, 'Add meg a belépési adatokat.');
  const [rows] = await db.execute(
    `SELECT f.FelhasznaloID AS id, Felhasznalonev AS nev, Emailcim AS email, Telefonszam AS telefon,
            Nem AS nem, Jelszo, a.FelhasznaloID AS adminId FROM felhasznalok f
     LEFT JOIN wornwell_adminok a ON a.FelhasznaloID = f.FelhasznaloID WHERE Emailcim = ?`, [req.body.email.trim().toLowerCase()]
  );
  const fiok = rows[0];
  if (!fiok || !await bcrypt.compare(req.body.jelszo, fiok.Jelszo)) hiba(401, 'Hibás e-mail-cím vagy jelszó.');
  req.session.regenerate(err => {
    if (err) return next(err);
    req.session.user = { id: fiok.id, nev: fiok.nev, email: fiok.email, telefon: fiok.telefon, nem: fiok.nem ? String(fiok.nem) : '', admin: Boolean(fiok.adminId) };
    res.json(req.session.user);
  });
});

app.get('/api/auth/me', (req, res) => res.json(req.session.user || null));

app.post('/api/auth/logout', (req, res, next) => {
  req.session.destroy(err => {
    if (err) return next(err);
    res.clearCookie('connect.sid').json({ message: 'Kijelentkeztél.' });
  });
});

app.patch('/api/auth/profile', belepve, async (req, res) => {
  const [nev, email, telefon] = fiokAdatok(req.body);
  const nem = nemErtek(req.body.nem);
  await db.execute('UPDATE felhasznalok SET Felhasznalonev=?, Emailcim=?, Telefonszam=?, Nem=? WHERE FelhasznaloID=?', [nev, email, telefon, nem, req.session.user.id]);
  Object.assign(req.session.user, { nev, email, telefon, nem: nem || '' });
  res.json(req.session.user);
});

app.patch('/api/auth/password', belepve, async (req, res) => {
  const { jelenlegiJelszo, ujJelszo } = req.body;
  if (!jelszoJo(ujJelszo) || typeof jelenlegiJelszo !== 'string') hiba(400, 'Ellenőrizd a jelszó hosszát (legalább 6 karakter, legfeljebb 72 bájt).');
  const id = req.session.user.id;
  const [[f]] = await db.execute('SELECT Jelszo FROM felhasznalok WHERE FelhasznaloID=?', [id]);
  if (!f || !await bcrypt.compare(jelenlegiJelszo, f.Jelszo)) hiba(403, 'Hibás jelenlegi jelszó.');
  await db.execute('UPDATE felhasznalok SET Jelszo=? WHERE FelhasznaloID=?', [await bcrypt.hash(ujJelszo, 10), id]);
  res.json({ message: 'Jelszó módosítva.' });
});

app.get('/api/kategoriak', async (req, res) => {
  const [rows] = await db.query('SELECT KategoriaID, Nev FROM kategoriak ORDER BY Nev');
  res.json(rows);
});

app.get('/api/termekek', async (req, res) => {
  const [rows] = await db.query(`SELECT t.*, k.Nev AS Kategoria FROM termekek t
    JOIN kategoriak k ON t.KategoriaID = k.KategoriaID WHERE t.Aktiv=1 ORDER BY t.TermekID`);
  res.json(rows);
});

app.post('/api/termekek', admin, async (req, res) => {
  const t = req.body;
  if (!szoveg(t.cim, 100) || !szoveg(t.szin, 30) || !szoveg(t.meret, 10) ||
      !szoveg(t.tipus, 50) || !egesz(t.ar, 1, 99999999) || !egesz(t.keszlet, 0, 99999) ||
      !egesz(t.kategoria, 1, 2147483647)) hiba(400, 'Ellenőrizd a termék adatait.');
  if (t.kep && (!szoveg(t.kep, 255) || !/^https:\/\//i.test(t.kep))) hiba(400, 'HTTPS képlinket adj meg.');
  const [row] = await db.execute(`INSERT INTO termekek (Cim,Szin,Meret,Tipus,Ar,Keszleten,KategoriaID,Kep)
    VALUES (?,?,?,?,?,?,?,?)`, [t.cim, t.szin, t.meret, t.tipus, t.ar, t.keszlet, t.kategoria, t.kep || null]);
  res.status(201).json({ id: row.insertId });
});

app.patch('/api/termekek/:id', admin, async (req, res) => {
  const { ar, keszlet } = req.body;
  if (!egesz(ar, 1, 99999999) || !egesz(keszlet, 0, 99999)) hiba(400, 'Érvénytelen ár vagy készlet.');
  await tranzakcio(db, async conn => {
    const [[t]] = await conn.execute('SELECT Ar, AkciosAr FROM termekek WHERE TermekID=? AND Aktiv=1 FOR UPDATE', [req.params.id]);
    if (!t) hiba(404, 'A termék nem található.');
    // Az űrlap a mostani eladási árat mutatja: ha nem változott, az akciós ár is megmarad (csak a készlet módosul).
    const regi = Number(t.AkciosAr ?? t.Ar);
    if (ar === regi) return conn.execute('UPDATE termekek SET Keszleten=? WHERE TermekID=?', [keszlet, req.params.id]);
    await conn.execute('UPDATE termekek SET Ar=?, AkciosAr=NULL, Keszleten=? WHERE TermekID=?', [ar, keszlet, req.params.id]);
    // A mintaajánlatok az eladási árból készültek, ezért arányosan követik az új árat (a valódi bolti ajánlatok maradnak).
    if (regi > 0) await conn.execute('UPDATE ww_ajanlat SET Ar=GREATEST(1, ROUND(Ar * ? / ?)) WHERE TermekID=? AND Minta=1', [ar, regi, req.params.id]);
  });
  res.json({ message: 'Termék mentve.' });
});

app.delete('/api/termekek/:id', admin, async (req, res) => {
  const [row] = await db.execute('UPDATE termekek SET Aktiv=0 WHERE TermekID=? AND Aktiv=1', [req.params.id]);
  if (!row.affectedRows) hiba(404, 'A termék nem található.');
  res.json({ message: 'Termék levéve a kínálatból.' });
});

app.get('/api/rendelesek', belepve, async (req, res) => {
  const [rows] = await db.execute(`SELECT r.RendelesID, Datum, Vegosszeg, Statusz, Cim, Meret, Mennyiseg, Egysegar, v.Bolt, v.Erkezes
    FROM rendelesek r JOIN rendelestetelek rt ON r.RendelesID=rt.RendelesID
    JOIN termekek t ON t.TermekID=rt.TermekID LEFT JOIN ww_vetel v ON v.TetelID=rt.TetelID WHERE r.FelhasznaloID=? ORDER BY r.RendelesID DESC, rt.TetelID`, [req.session.user.id]);
  res.json(rows);
});

app.get('/api/admin/rendelesek', admin, async (req, res) => {
  const [rows] = await db.query(`SELECT r.RendelesID, r.Statusz, r.Vegosszeg, f.Felhasznalonev, f.Telefonszam,
    t.Cim, t.Meret, rt.Mennyiseg FROM rendelesek r JOIN felhasznalok f ON f.FelhasznaloID=r.FelhasznaloID
    JOIN rendelestetelek rt ON rt.RendelesID=r.RendelesID JOIN termekek t ON t.TermekID=rt.TermekID
    ORDER BY r.RendelesID DESC, rt.TetelID`);
  res.json(rows);
});

// Az admin által beállított állapotról a vásárló értesítést kap.
const ALLAPOT_UZENET = {
  'Feldolgozás alatt': 'A rendelésed feldolgozás alatt van.',
  'Szállítás alatt': 'Úton vannak a ruháid!',
  'Kézbesítve': 'Kézbesítettük a rendelésed. Jó viselést!',
  'Átvehető': 'Megérkeztek a ruháid, átveheted őket!',
  'Átvéve': 'Átvetted a rendelésed. Jó viselést!'
};

app.patch('/api/admin/rendelesek/:id', admin, async (req, res) => {
  const { statusz } = req.body, id = req.params.id;
  if (!ALLAPOTOK.includes(statusz)) hiba(400, 'Érvénytelen rendelési állapot.');
  const [row] = await db.execute("UPDATE rendelesek SET Statusz=? WHERE RendelesID=? AND Statusz NOT IN ('Fizetésre vár','Fizetés lejárt')", [statusz, id]);
  if (!row.affectedRows) hiba(404, 'Nincs ilyen rendelés.');
  if (row.changedRows) {
    await db.execute('INSERT INTO ww_rendeles_allapot (RendelesID,Statusz) VALUES (?,?)', [id, statusz]);
    const [[r]] = await db.execute('SELECT FelhasznaloID FROM rendelesek WHERE RendelesID=?', [id]);
    await app.locals.ertesit(r.FelhasznaloID, 'rendeles', ALLAPOT_UZENET[statusz] + ' (#' + id + ' rendelés)', '/profil.html#rendelesek', (statusz === 'Átvehető' ? 'erkezett:' : 'rendeles:') + id);
  }
  res.json({ message: 'Rendelés frissítve.' });
});

app.get('/api/admin/felhasznalok', admin, async (req, res) => {
  const keres = '%' + String(req.query.q || '').trim() + '%';
  const [rows] = await db.execute(`SELECT f.FelhasznaloID, Felhasznalonev, Emailcim,
    a.FelhasznaloID IS NOT NULL AS Admin FROM felhasznalok f
    LEFT JOIN wornwell_adminok a ON a.FelhasznaloID=f.FelhasznaloID
    WHERE Felhasznalonev LIKE ? OR Emailcim LIKE ? ORDER BY Felhasznalonev`, [keres, keres]);
  res.json(rows);
});

app.get('/api/gardrob', belepve, async (req, res) => {
  const id = req.session.user.id;
  const [rows] = await db.execute(`SELECT Lista, TermekID FROM gardrob WHERE FelhasznaloID=? AND Mentve=1
    UNION ALL SELECT m.Lista, m.TermekID FROM gardrob_mintak m WHERE m.Lista='sajat' AND NOT EXISTS
    (SELECT 1 FROM gardrob g WHERE g.FelhasznaloID=? AND g.Lista=m.Lista AND g.TermekID=m.TermekID)`, [id, id]);
  res.json(rows);
});

app.post('/api/gardrob', belepve, async (req, res) => {
  const { lista, id, mentve } = req.body;
  if (!['kedvenc', 'sajat'].includes(lista) || !egesz(id, 1, 2147483647) ||
      typeof mentve !== 'boolean') hiba(400, 'Érvénytelen gardróbadat.');
  const [termek] = await db.execute('SELECT TermekID FROM termekek WHERE TermekID=? AND Aktiv=1', [id]);
  if (!termek.length) hiba(404, 'A termék nem elérhető.');
  await db.execute(`INSERT INTO gardrob (FelhasznaloID,Lista,TermekID,Mentve) VALUES (?,?,?,?)
    ON DUPLICATE KEY UPDATE Mentve=VALUES(Mentve)`, [req.session.user.id, lista, id, mentve]);
  res.json({ message: 'Gardrób mentve.' });
});

// Termékértékelések: csillag és szöveg. Egy modell (színek és méretek) értékelései közösek,
// a modellt ugyanúgy határozzuk meg, mint a termékoldal (Stilus, vagy Márka + Cím).
function termekId(req) {
  const id = Number(req.params.id);
  if (!egesz(id, 1, 2147483647)) hiba(400, 'Érvénytelen termék.');
  return id;
}

async function modellTermekek(id) {
  const [[t]] = await db.execute('SELECT TermekID, Stilus, Marka, Cim FROM termekek WHERE TermekID=? AND Aktiv=1', [id]);
  if (!t) hiba(404, 'A termék nem található.');
  const [rows] = t.Stilus
    ? await db.execute('SELECT TermekID FROM termekek WHERE Stilus=?', [t.Stilus])
    : await db.execute("SELECT TermekID FROM termekek WHERE COALESCE(Marka,'')=? AND Cim=?", [t.Marka || '', t.Cim]);
  const ids = rows.map(r => r.TermekID);
  return { ids, helyek: ids.map(() => '?').join(',') };
}

// Csak az értékelhet, aki a modell valamelyik színét vagy méretét megvette (kifizetett rendelés).
async function vasarolt(felhasznaloId, ids, helyek) {
  const [rows] = await db.execute(
    `SELECT 1 FROM rendelesek r JOIN rendelestetelek rt ON rt.RendelesID=r.RendelesID
     WHERE r.FelhasznaloID=? AND rt.TermekID IN (${helyek})
       AND r.Statusz IN (${ALLAPOTOK.map(() => '?').join(',')}) LIMIT 1`,
    [felhasznaloId, ...ids, ...ALLAPOTOK]);
  return rows.length > 0;
}

app.get('/api/termekek/:id/ertekelesek', async (req, res) => {
  const { ids, helyek } = await modellTermekek(termekId(req));
  const [[osszesito]] = await db.execute(
    `SELECT COUNT(*) AS db, AVG(Pontszam) AS atlag FROM ertekelesek WHERE TermekID IN (${helyek})`, ids);
  const [rows] = await db.execute(
    `SELECT e.ErtekelesID AS id, e.FelhasznaloID AS fid, f.Felhasznalonev AS nev, e.Pontszam AS pont, e.Szoveg AS szoveg, e.Datum AS datum
     FROM ertekelesek e JOIN felhasznalok f ON f.FelhasznaloID=e.FelhasznaloID
     WHERE e.TermekID IN (${helyek}) ORDER BY e.Datum DESC, e.ErtekelesID DESC LIMIT 200`, ids);
  const en = req.session.user?.id;
  res.json({
    vasarolt: en ? await vasarolt(en, ids, helyek) : false,
    db: Number(osszesito.db),
    atlag: osszesito.db ? Math.round(Number(osszesito.atlag) * 10) / 10 : null,
    ertekelesek: rows.map(r => ({ id: r.id, nev: r.nev, pont: r.pont, szoveg: r.szoveg, datum: r.datum, sajat: r.fid === en }))
  });
});

app.post('/api/termekek/:id/ertekelesek', belepve, async (req, res) => {
  const id = termekId(req), en = req.session.user.id;
  const { ids, helyek } = await modellTermekek(id);
  const pont = req.body.pont;
  const velemeny = typeof req.body.szoveg === 'string' ? req.body.szoveg.trim() : '';
  if (!egesz(pont, 1, 5) || velemeny.length > 1000) hiba(400, 'Adj meg 1–5 csillagot és legfeljebb 1000 karakteres szöveget.');
  if (!await vasarolt(en, ids, helyek)) hiba(403, 'Csak a nálunk megvásárolt termékről írhatsz véleményt.');
  const [[meglevo]] = await db.execute(
    `SELECT ErtekelesID FROM ertekelesek WHERE FelhasznaloID=? AND TermekID IN (${helyek}) ORDER BY ErtekelesID LIMIT 1`, [en, ...ids]);
  if (meglevo) await db.execute('UPDATE ertekelesek SET Pontszam=?, Szoveg=?, Datum=NOW() WHERE ErtekelesID=?', [pont, velemeny || null, meglevo.ErtekelesID]);
  else await db.execute('INSERT INTO ertekelesek (FelhasznaloID, TermekID, Pontszam, Szoveg) VALUES (?,?,?,?)', [en, id, pont, velemeny || null]);
  res.status(meglevo ? 200 : 201).json({ message: 'Az értékelés mentve.' });
});

app.delete('/api/termekek/:id/ertekelesek', belepve, async (req, res) => {
  const { ids, helyek } = await modellTermekek(termekId(req));
  const [row] = await db.execute(
    `DELETE FROM ertekelesek WHERE FelhasznaloID=? AND TermekID IN (${helyek})`, [req.session.user.id, ...ids]);
  if (!row.affectedRows) hiba(404, 'Nincs értékelésed ehhez a termékhez.');
  res.json({ message: 'Az értékelés törölve.' });
});

app.locals.ertesit = require('./ertesites')(app, db);
require('./studio')(app, db);
require('./fizetes')(app, db, env);
require('./naplo')(app, db);
require('./rendelesek')(app, db);
require('./kozosseg')(app, db);

// Ismeretlen cím: a böngészőben megnyitott oldalnak a fejléces 404-es oldal, minden másnak JSON.
app.use((req, res) => {
  if (req.method === 'GET' && !req.path.startsWith('/api/') && (req.headers.accept || '').includes('text/html')) {
    return res.status(404).sendFile(path.join(__dirname, 'public', '404.html'));
  }
  res.status(404).json({ error: 'Nem található.' });
});
app.use((err, req, res, next) => {
  if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Ez a név vagy e-mail-cím már foglalt.' });
  // A JSON-olvasó saját (angol, technikai) hibaüzenete helyett egy általános üzenet.
  if (err.type) return res.status(err.status || 400).json({ error: 'Érvénytelen kérés.' });
  if (err.status && err.status < 500) return res.status(err.status).json({ error: err.message });
  console.error(err.code || err.message);
  res.status(500).json({ error: 'Adatbázishiba. Ellenőrizd a kapcsolatot és az SQL importját.' });
});

async function inditas() {
  const kapcsolat = await mysql.createConnection({ ...kapcsolatAdatok, multipleStatements: true });
  try {
    const sql = fs.readFileSync(path.join(__dirname, 'database', 'ruhaaruhaz.sql'), 'utf8');
    // Az import és az alkalmazás ugyanazt a .env-ben megadott adatbázist használja.
    const nev = mysql.escapeId(env.WORNWELL_DB_NAME);
    const teljes = sql.replace('EXISTS ruhaaruhaz', 'EXISTS ' + nev).replace('USE ruhaaruhaz;', 'USE ' + nev + ';');
    // A MySQL egy kérésben legfeljebb max_allowed_packet méretet fogad (XAMPP-ban 1 MB), ezért utasításhatáron
    // (sor végi „;”) darabolva, sorban küldjük el; ugyanazon a kapcsolaton maradnak az ideiglenes táblák is.
    const darabok = [];
    let darab = '';
    for (const sor of teljes.split('\n')) {
      darab += sor + '\n';
      if (darab.length > 512 * 1024 && sor.trimEnd().endsWith(';')) { darabok.push(darab); darab = ''; }
    }
    if (darab.trim()) darabok.push(darab);
    for (const d of darabok) await kapcsolat.query(d);
  } finally { await kapcsolat.end(); }

  // Az első admin fiók a .env alapján jön létre, ha még nincs ilyen e-mail-cím.
  if (env.ADMIN_EMAIL && jelszoJo(env.ADMIN_JELSZO)) {
    const adminEmail = env.ADMIN_EMAIL.trim().toLowerCase();
    await tranzakcio(db, async conn => {
      const [rows] = await conn.execute('SELECT FelhasznaloID FROM felhasznalok WHERE Emailcim=?', [adminEmail]);
      if (rows.length) return;
      const hash = await bcrypt.hash(env.ADMIN_JELSZO, 10);
      const [result] = await conn.execute('INSERT INTO felhasznalok (Felhasznalonev,Emailcim,Telefonszam,Jelszo) VALUES (?,?,?,?)', [env.ADMIN_NEV || 'Admin', adminEmail, '', hash]);
      await conn.execute('INSERT INTO wornwell_adminok VALUES (?)', [result.insertId]);
    });
  }
  const port = env.PORT || 3000;
  app.listen(port, () => console.log('Wornwell: http://localhost:' + port));
}

if (require.main === module) inditas().catch(async err => {
  if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    console.error('A MySQL elutasította a belépést (' + env.WORNWELL_DB_USER + ' @ ' + env.WORNWELL_DB_HOST + ':' + env.WORNWELL_DB_PORT + '). Ellenőrizd a projekt .env fájljában a WORNWELL_DB_USER és WORNWELL_DB_PASSWORD értékét.');
  } else if (err.code === 'ER_BAD_DB_ERROR' || err.code === 'ER_NO_SUCH_TABLE') {
    console.error('Hiányzik az adatbázis vagy egy tábla. Importáld a database/ruhaaruhaz.sql fájlt.');
  } else {
    console.error('MySQL indítási hiba:', err.code || err.message);
  }
  await db.end();
  process.exitCode = 1;
});
module.exports = app;
