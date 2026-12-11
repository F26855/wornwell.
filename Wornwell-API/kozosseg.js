// Közösség: profilkép, mentett szettek és értékelésük, barátok, üzenetek és a hírfolyam (kedvelés, hozzászólás).
const crypto = require('crypto');
const router = require('express').Router();
const { sorok } = require('./adatbazis');
const { hiba, egesz, belepve, HELYEK, darab, elonezet } = require('./seged');
const { ertesit } = require('./ertesites');

// Profilkép: kis JPEG-kép a felhasználónál tárolva.
router.put('/api/profilkep', belepve, async (req, res) => {
  const kep = Buffer.from(String(req.body.adat || ''), 'base64');
  const jpeg = kep[0] === 255 && kep[1] === 216 && kep[2] === 255;
  if (!jpeg || kep.length > 70000) hiba(400, 'Válassz kisebb JPEG-képet.');
  await sorok('UPDATE felhasznalok SET Foto = ? WHERE FelhasznaloID = ?', [kep, req.session.user.id]);
  res.json({ ok: true });
});

router.get('/api/profilkep/:id', async (req, res) => {
  const [f] = await sorok('SELECT Foto FROM felhasznalok WHERE FelhasznaloID = ?', [req.params.id]);
  res.set('Cache-Control', 'private, no-store');
  if (!f?.Foto) return res.sendStatus(204); // nincs kép: a felület a monogramot mutatja
  res.type('image/jpeg').send(f.Foto);
});

// Szettek: csak a saját ruháidból állítható össze, egy helyre (pl. felső) egy darab kerülhet.
router.post('/api/szettek', belepve, async (req, res) => {
  const { nev, darabok } = req.body;
  if (typeof nev !== 'string' || !nev.trim() || nev.length > 70 || !Array.isArray(darabok) || !darabok.length || darabok.length > HELYEK.length) {
    hiba(400, 'Adj nevet a szettnek, és válassz ruhát.');
  }
  const ruhak = await sorok(`SELECT t.* FROM termekek t JOIN gardrob g ON g.TermekID = t.TermekID
    WHERE g.FelhasznaloID = ? AND g.Lista = 'sajat' AND t.Aktiv = 1`, [req.session.user.id]);
  const mentett = [];
  for (const d of darabok) {
    const t = d && ruhak.find(r => r.TermekID === d.id);
    if (!t || !HELYEK.includes(d.hely) || mentett.some(m => m.hely === d.hely)) hiba(400, 'Érvénytelen ruhadarab.');
    const [ajanlat] = await sorok('SELECT Ar FROM ww_ajanlat WHERE TermekID = ? ORDER BY Minta, Ar, Bolt LIMIT 1', [t.TermekID]);
    mentett.push({ ...darab(t, d.hely), ar: Number(ajanlat?.Ar ?? t.AkciosAr ?? t.Ar) });
  }
  const kulcs = crypto.randomBytes(16).toString('hex');
  await sorok('INSERT INTO ww_szettek (Tulaj, Nev, Kulcs, Darabok) VALUES (?, ?, ?, ?)', [req.session.user.id, nev.trim(), kulcs, JSON.stringify(mentett)]);
  res.status(201).json({ kulcs });
});

// A szett adatai a csillagos értékelések átlagával és számával (a csak kedvelések nem számítanak bele).
const SZETT_SQL = `SELECT s.Nev, s.Kulcs, s.Darabok, s.Tulaj, f.Felhasznalonev,
    (SELECT AVG(Pont) FROM ww_szavazat WHERE Szett = s.ID) AS Atlag,
    (SELECT COUNT(Pont) FROM ww_szavazat WHERE Szett = s.ID) AS Szavazat
  FROM ww_szettek s JOIN felhasznalok f ON f.FelhasznaloID = s.Tulaj`;

router.get('/api/szettek', belepve, async (req, res) => {
  res.json(await sorok(SZETT_SQL + ' WHERE s.Tulaj = ? AND s.Nap IS NULL ORDER BY s.ID DESC', [req.session.user.id]));
});

// Megosztott szett a kulcsa alapján.
router.get('/api/szettek/:kulcs', async (req, res) => {
  const [s] = await sorok(SZETT_SQL + ' WHERE s.Kulcs = ?', [req.params.kulcs]);
  if (!s) hiba(404, 'A szett nem található.');
  const [szavazat] = await sorok('SELECT Pont FROM ww_szavazat WHERE Szett = (SELECT ID FROM ww_szettek WHERE Kulcs = ?) AND Ki = ?',
    [req.params.kulcs, req.session.user?.id || 0]);
  res.json({ ...s, SajatPont: szavazat?.Pont || 0 });
});

async function szettKulcsAlapjan(kulcs) {
  const [s] = await sorok('SELECT ID, Tulaj, Nev, Kulcs FROM ww_szettek WHERE Kulcs = ?', [String(kulcs)]);
  if (!s) hiba(404, 'A szett nem található.');
  return s;
}

router.post('/api/szettek/:kulcs/pont', belepve, async (req, res) => {
  const pont = req.body.pont;
  const en = req.session.user;
  if (!egesz(pont, 1, 5)) hiba(400, 'Válassz 1–5 csillagot.');
  const s = await szettKulcsAlapjan(req.params.kulcs);
  if (s.Tulaj === en.id) hiba(400, 'Más felhasználó szettjét értékelheted.');
  await sorok('INSERT INTO ww_szavazat (Szett, Ki, Pont) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE Pont = VALUES(Pont)', [s.ID, en.id, pont]);
  await ertesit(s.Tulaj, 'ertekeles', en.nev + ' ' + '★'.repeat(pont) + ' értékelést adott a(z) „' + s.Nev + '” szettedre.',
    '/szettek.html?id=' + s.Kulcs, 'szavazat:' + s.ID + ':' + en.id);
  res.json({ ok: true });
});

// Barátok: a kapcsolat egy sor (Elso < Masodik), a Kero a jelölő, az Elfogadva jelzi a barátságot.
async function kapcsolat(a, b) {
  const [sor] = await sorok('SELECT * FROM ww_barat WHERE Elso = ? AND Masodik = ?', [Math.min(a, b), Math.max(a, b)]);
  return sor;
}

router.get('/api/baratok', belepve, async (req, res) => {
  const id = req.session.user.id;
  const beszelgetes = '(u.Kitol = b.Elso AND u.Kinek = b.Masodik) OR (u.Kitol = b.Masodik AND u.Kinek = b.Elso)';
  res.json(await sorok(`SELECT f.FelhasznaloID AS id, f.Felhasznalonev AS nev, b.Kero, b.Elfogadva,
      (SELECT u.Szoveg FROM ww_uzenet u WHERE ${beszelgetes} ORDER BY u.ID DESC LIMIT 1) AS Elozetes,
      (SELECT MAX(u.ID) FROM ww_uzenet u WHERE ${beszelgetes}) AS Utolso
    FROM ww_barat b JOIN felhasznalok f ON f.FelhasznaloID = IF(b.Elso = ?, b.Masodik, b.Elso)
    WHERE b.Elso = ? OR b.Masodik = ? ORDER BY Utolso DESC, f.Felhasznalonev`, [id, id, id]));
});

// Jelölés név alapján. A válasz megmondja, mi történt: új jelölés, elfogadás (a másik fél már jelölt), vagy már elküldött jelölés.
router.post('/api/baratok', belepve, async (req, res) => {
  const en = req.session.user;
  const [masik] = await sorok('SELECT FelhasznaloID AS id FROM felhasznalok WHERE Felhasznalonev = ?', [String(req.body.nev || '').trim()]);
  if (!masik || masik.id === en.id) hiba(400, 'Adj meg egy másik, regisztrált felhasználónevet.');
  const b = await kapcsolat(en.id, masik.id);
  if (b?.Elfogadva) hiba(409, 'Már barátok vagytok.');
  if (!b) {
    await sorok('INSERT INTO ww_barat (Elso, Masodik, Kero) VALUES (?, ?, ?)', [Math.min(en.id, masik.id), Math.max(en.id, masik.id), en.id]);
    await ertesit(masik.id, 'barat', en.nev + ' barátnak jelölt.', '/baratok.html?kerelmek=1', 'jeloles:' + en.id);
    return res.json({ ok: true, barat: false, message: 'Barátjelölés elküldve.' });
  }
  if (b.Kero === en.id) return res.json({ ok: true, barat: false, message: 'Már elküldted a jelölést.' });
  await sorok('UPDATE ww_barat SET Elfogadva = 1 WHERE Elso = ? AND Masodik = ?', [b.Elso, b.Masodik]);
  await ertesit(masik.id, 'barat', en.nev + ' elfogadta a barátjelölésedet.', '/baratok.html?barat=' + en.id, 'elfogadta:' + en.id);
  res.json({ ok: true, barat: true, message: 'Mostantól barátok vagytok.' });
});

// Üzenni csak elfogadott barátnak lehet.
async function barat(req) {
  const masik = Number(req.params.id);
  if (!Number.isInteger(masik)) hiba(400, 'Érvénytelen felhasználó.');
  const b = await kapcsolat(req.session.user.id, masik);
  if (!b || !b.Elfogadva) hiba(403, 'Előbb fogadjátok el a barátjelölést.');
  return masik;
}

router.get('/api/chat/:id', belepve, async (req, res) => {
  const masik = await barat(req);
  const en = req.session.user.id;
  const uzenetek = await sorok(`SELECT ID, Kitol, Szoveg, Datum FROM ww_uzenet
    WHERE (Kitol = ? AND Kinek = ?) OR (Kitol = ? AND Kinek = ?) ORDER BY ID DESC LIMIT 100`, [en, masik, masik, en]);
  res.json(uzenetek.reverse());
});

router.post('/api/chat/:id', belepve, async (req, res) => {
  const masik = await barat(req);
  const en = req.session.user;
  const szoveg = String(req.body.szoveg || '').trim();
  if (!szoveg || szoveg.length > 5000) hiba(400, 'Az üzenet 1–5000 karakter lehet.');
  await sorok('INSERT INTO ww_uzenet (Kitol, Kinek, Szoveg) VALUES (?, ?, ?)', [en.id, masik, szoveg]);
  // Megosztott szettnél a nyers link helyett ez a felirat kerül az értesítésbe, ahogy a beszélgetésben is.
  const elozetes = /^\/szettek\.html\?id=[a-f0-9]{32}$/.test(szoveg) ? 'Megosztott szett' : elonezet(szoveg);
  await ertesit(masik, 'uzenet', en.nev + ': ' + elozetes, '/baratok.html?barat=' + en.id, 'uzenet:' + en.id);
  res.status(201).json({ ok: true });
});

// Hírfolyam: a barátok és a saját mentett szettek, lapozva (elotte: az utolsó látott szett azonosítója).
router.get('/api/hirfolyam', belepve, async (req, res) => {
  const id = req.session.user.id;
  const elotte = Number(req.query.elotte) || 2147483647;
  const szettek = await sorok(`SELECT s.ID, s.Nev, s.Kulcs, s.Darabok, s.Tulaj, s.Letrehozva, f.Felhasznalonev,
      (SELECT COUNT(*) FROM ww_szavazat k WHERE k.Szett = s.ID AND k.Kedvel = 1) AS Kedveles,
      EXISTS (SELECT 1 FROM ww_szavazat k WHERE k.Szett = s.ID AND k.Ki = ? AND k.Kedvel = 1) AS Kedvelem
    FROM ww_szettek s JOIN felhasznalok f ON f.FelhasznaloID = s.Tulaj
    WHERE s.ID < ? AND s.Nap IS NULL AND (s.Tulaj = ? OR EXISTS (SELECT 1 FROM ww_barat b WHERE b.Elfogadva = 1
      AND b.Elso = LEAST(s.Tulaj, ?) AND b.Masodik = GREATEST(s.Tulaj, ?)))
    ORDER BY s.ID DESC LIMIT 12`, [id, elotte, id, id, id]);
  const kommentek = szettek.length ? await sorok(`SELECT c.ID, c.Szett, c.Kitol AS Ki, c.Szoveg, c.Datum, f.Felhasznalonev
    FROM ww_uzenet c JOIN felhasznalok f ON f.FelhasznaloID = c.Kitol
    WHERE c.Szett IN (${szettek.map(() => '?').join(',')}) ORDER BY c.ID`, szettek.map(s => s.ID)) : [];
  res.json(szettek.map(s => ({
    ...s,
    Kedvelem: Boolean(s.Kedvelem),
    Kedveles: Number(s.Kedveles),
    kommentek: kommentek.filter(c => c.Szett === s.ID)
  })));
});

// Kedvelés a hírfolyamban; a megosztott linkről bármelyik bejelentkezett felhasználó kedvelhet és hozzászólhat.
router.post('/api/szettek/:kulcs/kedveles', belepve, async (req, res) => {
  const s = await szettKulcsAlapjan(req.params.kulcs);
  const en = req.session.user;
  const kedvelem = req.body.kedvelem;
  if (typeof kedvelem !== 'boolean') hiba(400, 'Érvénytelen kérés.');
  const [regi] = await sorok('SELECT Kedvel FROM ww_szavazat WHERE Szett = ? AND Ki = ?', [s.ID, en.id]);
  if (kedvelem && !regi?.Kedvel) {
    await sorok('INSERT INTO ww_szavazat (Szett, Ki, Kedvel) VALUES (?, ?, 1) ON DUPLICATE KEY UPDATE Kedvel = 1', [s.ID, en.id]);
    if (s.Tulaj !== en.id) {
      await ertesit(s.Tulaj, 'kedveles', en.nev + ' kedveli a(z) „' + s.Nev + '” szettedet.', '/hirfolyam.html#szett-' + s.Kulcs, 'kedveles:' + s.ID + ':' + en.id);
    }
  }
  if (!kedvelem) await sorok('UPDATE ww_szavazat SET Kedvel = 0 WHERE Szett = ? AND Ki = ?', [s.ID, en.id]);
  const [{ n }] = await sorok('SELECT COUNT(*) AS n FROM ww_szavazat WHERE Szett = ? AND Kedvel = 1', [s.ID]);
  res.json({ kedvelem, kedveles: Number(n) });
});

router.post('/api/szettek/:kulcs/kommentek', belepve, async (req, res) => {
  const s = await szettKulcsAlapjan(req.params.kulcs);
  const en = req.session.user;
  const szoveg = String(req.body.szoveg || '').trim();
  if (!szoveg || szoveg.length > 500) hiba(400, 'A hozzászólás 1–500 karakter lehet.');
  const uj = await sorok('INSERT INTO ww_uzenet (Szett, Kitol, Szoveg) VALUES (?, ?, ?)', [s.ID, en.id, szoveg]);
  if (s.Tulaj !== en.id) {
    await ertesit(s.Tulaj, 'komment', en.nev + ' hozzászólt a(z) „' + s.Nev + '” szettedhez: ' + elonezet(szoveg), '/hirfolyam.html#szett-' + s.Kulcs, 'komment:' + s.ID + ':' + en.id);
  }
  const [komment] = await sorok(`SELECT c.ID, c.Szett, c.Kitol AS Ki, c.Szoveg, c.Datum, f.Felhasznalonev FROM ww_uzenet c
    JOIN felhasznalok f ON f.FelhasznaloID = c.Kitol WHERE c.ID = ?`, [uj.insertId]);
  res.status(201).json(komment);
});

// A saját hozzászólásodat, vagy a saját szetted alatti bármelyiket törölheted.
router.delete('/api/kommentek/:id', belepve, async (req, res) => {
  const id = req.session.user.id;
  const eredmeny = await sorok(`DELETE c FROM ww_uzenet c JOIN ww_szettek s ON s.ID = c.Szett
    WHERE c.ID = ? AND (c.Kitol = ? OR s.Tulaj = ?)`, [Number(req.params.id) || 0, id, id]);
  if (!eredmeny.affectedRows) hiba(404, 'A hozzászólás nem található.');
  res.json({ ok: true });
});

module.exports = router;
