// Wornwell szerver: Express + MySQL (XAMPP). Indításkor az adatbázist is előkészíti (database/ruhaaruhaz.sql).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const { db, env, kapcsolat, sorok } = require('./adatbazis');
const { hiba, szoveg, jelszoEros, belepve, admin } = require('./seged');
const ertesitesek = require('./ertesites');

const app = express();
app.use(express.json());
app.use(session({
  secret: env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 8 * 60 * 60 * 1000 }
}));

// Bejelentkezés nélkül csak a bemutatkozó és belépő oldal látszik: minden más oldal oda irányít,
// a belépés után pedig visszavisz (vissza=…). Belépve a belépő oldal helyett a kezdőlap jön.
app.use((req, res, next) => {
  const oldal = req.method === 'GET' && (req.path.endsWith('/') || req.path.endsWith('.html'));
  if (!oldal) return next();
  if (!req.session.user && req.path !== '/belepes.html') {
    return res.redirect('/belepes.html' + (req.path === '/' ? '' : '?vissza=' + encodeURIComponent(req.originalUrl)));
  }
  if (req.session.user && req.path === '/belepes.html') return res.redirect('/');
  next();
});

app.use('/private', admin, express.static(path.join(__dirname, 'private')));
// A betűkészletek nem változnak: a böngésző tartsa meg őket, így újratöltéskor nem ugrál a szöveg.
app.use('/fonts', express.static(path.join(__dirname, 'public', 'fonts'), { maxAge: '365d', immutable: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Telefonszám: számjegyek, szóköz, kötőjel, zárójel, perjel, elején „+”; 6–15 számjeggyel.
function telefonJo(value) {
  const t = value.trim();
  const szamjegyek = t.replace(/\D/g, '').length;
  return /^\+?[\d\s()\/-]+$/.test(t) && szamjegyek >= 6 && szamjegyek <= 15;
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

const GYENGE_JELSZO = 'A jelszó legalább 8 karakter legyen, és legyen benne kisbetű, nagybetű és szám.';

// Minden új fiók a mintaruhákkal indul a saját ruhái között.
function alapruhak(felhasznaloId) {
  return sorok(`INSERT INTO gardrob (FelhasznaloID, Lista, TermekID)
    SELECT ?, 'sajat', TermekID FROM termekek WHERE Alapruha = 1 AND Aktiv = 1`, [felhasznaloId]);
}

app.post('/api/auth/register', async (req, res) => {
  const [nev, email, telefon] = fiokAdatok(req.body);
  if (!jelszoEros(req.body.jelszo)) hiba(400, GYENGE_JELSZO);
  if (req.body.elfogadom !== true) hiba(400, 'A regisztrációhoz fogadd el a felhasználási feltételeket és az adatkezelési tájékoztatót.');
  const nem = nemErtek(req.body.nem);
  const hash = await bcrypt.hash(req.body.jelszo, 10);
  const uj = await sorok('INSERT INTO felhasznalok (Felhasznalonev, Emailcim, Telefonszam, Jelszo, Nem) VALUES (?, ?, ?, ?, ?)', [nev, email, telefon, hash, nem]);
  await alapruhak(uj.insertId);
  await ertesitesek.ertesit(uj.insertId, 'udv', 'Üdv a Wornwellen! Jelöld meg a saját ruháidat a boltban, és állítsd össze az első szetted.', '/bolt.html', 'udv');
  res.status(201).json({ message: 'A fiók elkészült. Most már beléphetsz.' });
});

app.post('/api/auth/login', async (req, res, next) => {
  if (!szoveg(req.body.email, 100) || typeof req.body.jelszo !== 'string') hiba(400, 'Add meg a belépési adatokat.');
  const [f] = await sorok('SELECT FelhasznaloID, Felhasznalonev, Emailcim, Telefonszam, Nem, Jelszo, Admin FROM felhasznalok WHERE Emailcim = ?',
    [req.body.email.trim().toLowerCase()]);
  if (!f || !await bcrypt.compare(req.body.jelszo, f.Jelszo)) hiba(401, 'Hibás e-mail-cím vagy jelszó.');
  req.session.regenerate(err => {
    if (err) return next(err);
    req.session.user = {
      id: f.FelhasznaloID,
      nev: f.Felhasznalonev,
      email: f.Emailcim,
      telefon: f.Telefonszam,
      nem: f.Nem ? String(f.Nem) : '',
      admin: Boolean(f.Admin)
    };
    res.json(req.session.user);
  });
});

app.get('/api/auth/me', (req, res) => {
  res.json(req.session.user || null);
});

app.post('/api/auth/logout', (req, res, next) => {
  req.session.destroy(err => {
    if (err) return next(err);
    res.clearCookie('connect.sid').json({ message: 'Kijelentkeztél.' });
  });
});

app.patch('/api/auth/profile', belepve, async (req, res) => {
  const [nev, email, telefon] = fiokAdatok(req.body);
  const nem = nemErtek(req.body.nem);
  await sorok('UPDATE felhasznalok SET Felhasznalonev = ?, Emailcim = ?, Telefonszam = ?, Nem = ? WHERE FelhasznaloID = ?', [nev, email, telefon, nem, req.session.user.id]);
  Object.assign(req.session.user, { nev, email, telefon, nem: nem || '' });
  res.json(req.session.user);
});

app.patch('/api/auth/password', belepve, async (req, res) => {
  const { jelenlegiJelszo, ujJelszo } = req.body;
  if (typeof jelenlegiJelszo !== 'string' || !jelszoEros(ujJelszo)) hiba(400, GYENGE_JELSZO);
  const [f] = await sorok('SELECT Jelszo FROM felhasznalok WHERE FelhasznaloID = ?', [req.session.user.id]);
  if (!f || !await bcrypt.compare(jelenlegiJelszo, f.Jelszo)) hiba(403, 'Hibás jelenlegi jelszó.');
  await sorok('UPDATE felhasznalok SET Jelszo = ? WHERE FelhasznaloID = ?', [await bcrypt.hash(ujJelszo, 10), req.session.user.id]);
  res.json({ message: 'Jelszó módosítva.' });
});

app.use(require('./termekek').router);
app.use(require('./rendelesek'));
app.use(require('./fizetes'));
app.use(require('./kozosseg'));
app.use(require('./naplo'));
app.use(ertesitesek.router);

// Ismeretlen cím: a böngészőben megnyitott oldalnak a fejléces 404-es oldal (vendégnek a belépő oldal), minden másnak JSON.
app.use((req, res) => {
  if (req.method === 'GET' && !req.path.startsWith('/api/') && (req.headers.accept || '').includes('text/html')) {
    if (!req.session.user) return res.redirect('/belepes.html');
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

// Egy SQL-fájl lefuttatása a .env-ben megadott adatbázison. A MySQL egy kérésben legfeljebb
// max_allowed_packet méretet fogad (XAMPP-ban 1 MB), ezért utasításhatáron (sor végi „;”) darabolva küldjük.
async function sqlFajl(conn, fajl) {
  const nev = mysql.escapeId(env.WORNWELL_DB_NAME);
  const sql = fs.readFileSync(path.join(__dirname, 'database', fajl), 'utf8')
    .replace('EXISTS ruhaaruhaz', 'EXISTS ' + nev)
    .replace('USE ruhaaruhaz;', 'USE ' + nev + ';');
  let darab = '';
  for (const sor of sql.split('\n')) {
    darab += sor + '\n';
    if (darab.length > 512 * 1024 && sor.trimEnd().endsWith(';')) {
      await conn.query(darab);
      darab = '';
    }
  }
  if (darab.trim()) await conn.query(darab);
}

async function inditas() {
  const conn = await mysql.createConnection({ ...kapcsolat, multipleStatements: true });
  try {
    // A régi, összevonás előtti adatbázist egyszer átalakítjuk (az adatok megmaradnak).
    const [regi] = await conn.query("SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'wornwell_adminok'", [env.WORNWELL_DB_NAME]);
    if (regi.length) await sqlFajl(conn, 'atalakitas.sql');
    await sqlFajl(conn, 'ruhaaruhaz.sql');
  } finally {
    await conn.end();
  }

  // Az első admin fiók a .env alapján jön létre, ha még nincs ilyen e-mail-cím.
  if (env.ADMIN_EMAIL && env.ADMIN_JELSZO?.length >= 6) {
    const email = env.ADMIN_EMAIL.trim().toLowerCase();
    const [letezik] = await sorok('SELECT FelhasznaloID FROM felhasznalok WHERE Emailcim = ?', [email]);
    if (!letezik) {
      const hash = await bcrypt.hash(env.ADMIN_JELSZO, 10);
      const uj = await sorok("INSERT INTO felhasznalok (Felhasznalonev, Emailcim, Telefonszam, Jelszo, Admin) VALUES (?, ?, '', ?, 1)", [env.ADMIN_NEV || 'Admin', email, hash]);
      await alapruhak(uj.insertId);
    }
  }
  const port = env.PORT || 3000;
  app.listen(port, () => console.log('Wornwell: http://localhost:' + port));
}

inditas().catch(async err => {
  if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    console.error('A MySQL elutasította a belépést. Ellenőrizd a .env fájlban a WORNWELL_DB_USER és WORNWELL_DB_PASSWORD értékét.');
  } else {
    console.error('Nem sikerült elindítani a szervert:', err.code || err.message);
  }
  await db.end();
  process.exitCode = 1;
});
