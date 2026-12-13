// Bolt: termékek, ajánlatok, gardrób (saját ruhák és kedvencek), méretek és termékértékelések.
const router = require('express').Router();
const { sorok, tranzakcio } = require('./adatbazis');
const { hiba, szoveg, egesz, belepve, admin, ALLAPOTOK, BOLTOK, ELERHETO_AJANLAT } = require('./seged');

// A termék- és az ajánlatlistát minden oldal betölti, ezért csak egyszer kérdezzük le, és a memóriában tartjuk.
// Ha egy termék, ár, ajánlat vagy készlet változik (admin, rendelés), a listaTorles() üríti, és a következő kérés újra lekérdezi.
const tar = {};
function listaTorles() {
  delete tar.termekek;
  delete tar.ajanlatok;
}

router.get('/api/kategoriak', async (req, res) => {
  res.json(await sorok('SELECT KategoriaID, Nev FROM kategoriak ORDER BY Nev'));
});

router.get('/api/termekek', async (req, res) => {
  tar.termekek ??= JSON.stringify(await sorok(`SELECT t.TermekID, t.Cim, t.Szin, t.Tipus, t.Marka, t.Kep, t.Meret, t.Ar, t.AkciosAr,
    t.Keszleten, t.KategoriaID, t.Stilus, t.MintaTipus, t.StilusCsoport, t.Nem, k.Nev AS Kategoria FROM termekek t
    JOIN kategoriak k ON t.KategoriaID = k.KategoriaID WHERE t.Aktiv = 1 ORDER BY t.TermekID`));
  res.type('json').send(tar.termekek);
});

router.post('/api/termekek', admin, async (req, res) => {
  const t = req.body;
  if (!szoveg(t.cim, 100) || !szoveg(t.szin, 30) || !szoveg(t.meret, 10) || !szoveg(t.tipus, 50) ||
      !egesz(t.ar, 1, 99999999) || !egesz(t.keszlet, 0, 99999) || !egesz(t.kategoria, 1, 2147483647)) {
    hiba(400, 'Ellenőrizd a termék adatait.');
  }
  if (t.kep && (!szoveg(t.kep, 255) || !/^https:\/\//i.test(t.kep))) hiba(400, 'HTTPS képlinket adj meg.');
  const uj = await sorok(`INSERT INTO termekek (Cim, Szin, Meret, Tipus, Ar, Keszleten, KategoriaID, Kep)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [t.cim, t.szin, t.meret, t.tipus, t.ar, t.keszlet, t.kategoria, t.kep || null]);
  listaTorles();
  res.status(201).json({ id: uj.insertId });
});

router.patch('/api/termekek/:id', admin, async (req, res) => {
  const { ar, keszlet } = req.body;
  if (!egesz(ar, 1, 99999999) || !egesz(keszlet, 0, 99999)) hiba(400, 'Érvénytelen ár vagy készlet.');
  await tranzakcio(async conn => {
    const [[t]] = await conn.execute('SELECT Ar, AkciosAr FROM termekek WHERE TermekID = ? AND Aktiv = 1 FOR UPDATE', [req.params.id]);
    if (!t) hiba(404, 'A termék nem található.');
    // Az űrlap a mostani eladási árat mutatja: ha nem változott, az akciós ár is megmarad (csak a készlet módosul).
    const regiAr = Number(t.AkciosAr ?? t.Ar);
    if (ar === regiAr) {
      await conn.execute('UPDATE termekek SET Keszleten = ? WHERE TermekID = ?', [keszlet, req.params.id]);
      return;
    }
    await conn.execute('UPDATE termekek SET Ar = ?, AkciosAr = NULL, Keszleten = ? WHERE TermekID = ?', [ar, keszlet, req.params.id]);
    // A mintaajánlatok az eladási árból készültek, ezért arányosan követik az új árat (a valódi bolti ajánlatok maradnak).
    if (regiAr > 0) {
      await conn.execute('UPDATE ww_ajanlat SET Ar = GREATEST(1, ROUND(Ar * ? / ?)) WHERE TermekID = ? AND Minta = 1', [ar, regiAr, req.params.id]);
    }
  });
  listaTorles();
  res.json({ message: 'Termék mentve.' });
});

router.delete('/api/termekek/:id', admin, async (req, res) => {
  const eredmeny = await sorok('UPDATE termekek SET Aktiv = 0 WHERE TermekID = ? AND Aktiv = 1', [req.params.id]);
  if (!eredmeny.affectedRows) hiba(404, 'A termék nem található.');
  listaTorles();
  res.json({ message: 'Termék levéve a kínálatból.' });
});

// Ajánlatok a boltok adataival. Az azonos ajánlatok össze vannak vonva (ids: a termékek listája), így kisebb a válasz.
router.get('/api/ajanlatok', async (req, res) => {
  if (!tar.ajanlatok) {
    const csoportok = new Map();
    for (const { TermekID, ...a } of await sorok(`SELECT a.TermekID, a.Bolt, a.Ar, a.Minta, a.Url FROM ww_ajanlat a
      JOIN termekek t ON t.TermekID = a.TermekID WHERE t.Aktiv = 1 AND ${ELERHETO_AJANLAT} ORDER BY a.Ar, a.Bolt`)) {
      const bolt = BOLTOK[a.Bolt];
      const ajanlat = { ...a, Jel: bolt?.Jel ?? null, Pont: bolt?.Pont ?? null, Nap: bolt?.Nap ?? null };
      const kulcs = JSON.stringify(ajanlat);
      if (!csoportok.has(kulcs)) csoportok.set(kulcs, { ...ajanlat, ids: [] });
      csoportok.get(kulcs).ids.push(TermekID);
    }
    tar.ajanlatok = JSON.stringify([...csoportok.values()]);
  }
  res.type('json').send(tar.ajanlatok);
});

router.post('/api/admin/ajanlat', admin, async (req, res) => {
  const { id, bolt, ar, url } = req.body;
  if (!Number.isInteger(id) || !szoveg(bolt, 80) || !egesz(ar, 1, 99999999) ||
      typeof url !== 'string' || !/^https:\/\//i.test(url) || url.length > 500) {
    hiba(400, 'Adj meg terméket, boltnevet, árat és HTTPS terméklinket.');
  }
  await sorok(`INSERT INTO ww_ajanlat (TermekID, Bolt, Ar, Url, Minta) VALUES (?, ?, ?, ?, 0)
    ON DUPLICATE KEY UPDATE Ar = VALUES(Ar), Url = VALUES(Url), Minta = 0`, [id, bolt.trim(), ar, url]);
  listaTorles();
  res.json({ ok: true });
});

router.get('/api/admin/felhasznalok', admin, async (req, res) => {
  const keres = '%' + String(req.query.q || '').trim() + '%';
  res.json(await sorok(`SELECT FelhasznaloID, Felhasznalonev, Emailcim, Admin FROM felhasznalok
    WHERE Felhasznalonev LIKE ? OR Emailcim LIKE ? ORDER BY Felhasznalonev`, [keres, keres]));
});

// Gardrób: a saját ruhák ('sajat') és a kedvencek ('kedvenc') listája.
router.get('/api/gardrob', belepve, async (req, res) => {
  res.json(await sorok('SELECT Lista, TermekID FROM gardrob WHERE FelhasznaloID = ?', [req.session.user.id]));
});

router.post('/api/gardrob', belepve, async (req, res) => {
  const { lista, id, mentve } = req.body;
  if (!['kedvenc', 'sajat'].includes(lista) || !egesz(id, 1, 2147483647) || typeof mentve !== 'boolean') {
    hiba(400, 'Érvénytelen gardróbadat.');
  }
  const [termek] = await sorok('SELECT TermekID FROM termekek WHERE TermekID = ? AND Aktiv = 1', [id]);
  if (!termek) hiba(404, 'A termék nem elérhető.');
  if (mentve) {
    await sorok('INSERT IGNORE INTO gardrob (FelhasznaloID, Lista, TermekID) VALUES (?, ?, ?)', [req.session.user.id, lista, id]);
  } else {
    await sorok('DELETE FROM gardrob WHERE FelhasznaloID = ? AND Lista = ? AND TermekID = ?', [req.session.user.id, lista, id]);
  }
  res.json({ message: 'Gardrób mentve.' });
});

// Méretek ruhacsoportonként (pl. { felso: ['M', 'L'] }), a felhasználónál JSON-ként tárolva.
router.get('/api/meretek', belepve, async (req, res) => {
  const [f] = await sorok('SELECT Meretek FROM felhasznalok WHERE FelhasznaloID = ?', [req.session.user.id]);
  res.json(JSON.parse(f?.Meretek || '{}'));
});

router.put('/api/meretek', belepve, async (req, res) => {
  const { tipus, meretek } = req.body;
  if (!szoveg(tipus, 50) || !Array.isArray(meretek) || meretek.length > 100 ||
      meretek.some(m => typeof m !== 'string' || m.length > 10)) {
    hiba(400, 'Érvénytelen méret.');
  }
  // Zárolva olvassuk és írjuk vissza, így két gyors kattintás sem írja felül egymást.
  await tranzakcio(async conn => {
    const [[f]] = await conn.execute('SELECT Meretek FROM felhasznalok WHERE FelhasznaloID = ? FOR UPDATE', [req.session.user.id]);
    const osszes = JSON.parse(f?.Meretek || '{}');
    osszes[tipus] = [...new Set(meretek)];
    await conn.execute('UPDATE felhasznalok SET Meretek = ? WHERE FelhasznaloID = ?', [JSON.stringify(osszes), req.session.user.id]);
  });
  res.json({ ok: true });
});

// Termékértékelések: csillag és szöveg. Egy modell (színek és méretek) értékelései közösek:
// a modellt a Stilus adja, ennek hiányában a márka és a cím.
async function modellTermekei(idSzoveg) {
  const id = Number(idSzoveg);
  if (!egesz(id, 1, 2147483647)) hiba(400, 'Érvénytelen termék.');
  const [t] = await sorok('SELECT TermekID, Stilus, Marka, Cim FROM termekek WHERE TermekID = ? AND Aktiv = 1', [id]);
  if (!t) hiba(404, 'A termék nem található.');
  const lista = t.Stilus
    ? await sorok('SELECT TermekID FROM termekek WHERE Stilus = ?', [t.Stilus])
    : await sorok("SELECT TermekID FROM termekek WHERE COALESCE(Marka, '') = ? AND Cim = ?", [t.Marka || '', t.Cim]);
  const ids = lista.map(sor => sor.TermekID);
  return { id, ids, helyek: ids.map(() => '?').join(',') };
}

// Csak az értékelhet, aki a modell valamelyik színét vagy méretét megvette (kifizetett rendelés).
async function vasarolt(felhasznaloId, modell) {
  const talalat = await sorok(`SELECT 1 FROM rendelesek r JOIN rendelestetelek rt ON rt.RendelesID = r.RendelesID
    WHERE r.FelhasznaloID = ? AND rt.TermekID IN (${modell.helyek}) AND r.Statusz IN (${ALLAPOTOK.map(() => '?').join(',')}) LIMIT 1`,
    [felhasznaloId, ...modell.ids, ...ALLAPOTOK]);
  return talalat.length > 0;
}

router.get('/api/termekek/:id/ertekelesek', async (req, res) => {
  const modell = await modellTermekei(req.params.id);
  const [osszesito] = await sorok(`SELECT COUNT(*) AS db, AVG(Pontszam) AS atlag FROM ertekelesek WHERE TermekID IN (${modell.helyek})`, modell.ids);
  const lista = await sorok(`SELECT e.ErtekelesID AS id, e.FelhasznaloID AS fid, f.Felhasznalonev AS nev, e.Pontszam AS pont, e.Szoveg AS szoveg, e.Datum AS datum
    FROM ertekelesek e JOIN felhasznalok f ON f.FelhasznaloID = e.FelhasznaloID
    WHERE e.TermekID IN (${modell.helyek}) ORDER BY e.Datum DESC, e.ErtekelesID DESC LIMIT 200`, modell.ids);
  const en = req.session.user?.id;
  res.json({
    vasarolt: en ? await vasarolt(en, modell) : false,
    db: Number(osszesito.db),
    atlag: osszesito.db ? Math.round(Number(osszesito.atlag) * 10) / 10 : null,
    ertekelesek: lista.map(e => ({ id: e.id, nev: e.nev, pont: e.pont, szoveg: e.szoveg, datum: e.datum, sajat: e.fid === en }))
  });
});

router.post('/api/termekek/:id/ertekelesek', belepve, async (req, res) => {
  const modell = await modellTermekei(req.params.id);
  const en = req.session.user.id;
  const pont = req.body.pont;
  const velemeny = typeof req.body.szoveg === 'string' ? req.body.szoveg.trim() : '';
  if (!egesz(pont, 1, 5) || velemeny.length > 1000) hiba(400, 'Adj meg 1–5 csillagot és legfeljebb 1000 karakteres szöveget.');
  if (!await vasarolt(en, modell)) hiba(403, 'Csak a nálunk megvásárolt termékről írhatsz véleményt.');
  // Modellenként egy értékelés: ha már van, azt frissítjük.
  const [meglevo] = await sorok(`SELECT ErtekelesID FROM ertekelesek WHERE FelhasznaloID = ? AND TermekID IN (${modell.helyek})
    ORDER BY ErtekelesID LIMIT 1`, [en, ...modell.ids]);
  if (meglevo) {
    await sorok('UPDATE ertekelesek SET Pontszam = ?, Szoveg = ?, Datum = NOW() WHERE ErtekelesID = ?', [pont, velemeny || null, meglevo.ErtekelesID]);
  } else {
    await sorok('INSERT INTO ertekelesek (FelhasznaloID, TermekID, Pontszam, Szoveg) VALUES (?, ?, ?, ?)', [en, modell.id, pont, velemeny || null]);
  }
  res.status(meglevo ? 200 : 201).json({ message: 'Az értékelés mentve.' });
});

router.delete('/api/termekek/:id/ertekelesek', belepve, async (req, res) => {
  const modell = await modellTermekei(req.params.id);
  const eredmeny = await sorok(`DELETE FROM ertekelesek WHERE FelhasznaloID = ? AND TermekID IN (${modell.helyek})`, [req.session.user.id, ...modell.ids]);
  if (!eredmeny.affectedRows) hiba(404, 'Nincs értékelésed ehhez a termékhez.');
  res.json({ message: 'Az értékelés törölve.' });
});

// A termékoldal kiegészítő adatai egy változathoz (egy szín, egy méret): leírás, cikkszám,
// az utolsó eladás ára, a legmagasabb árajánlat és a saját árajánlatod.
router.get('/api/termekek/:id/reszletek', belepve, async (req, res) => {
  const id = Number(req.params.id);
  if (!egesz(id, 1, 2147483647)) hiba(400, 'Érvénytelen termék.');
  const [t] = await sorok('SELECT Leiras, SKU FROM termekek WHERE TermekID = ? AND Aktiv = 1', [id]);
  if (!t) hiba(404, 'A termék nem található.');
  // Az utolsó eladás: a legutóbbi kifizetett rendelés ára ebből a változatból.
  const [eladas] = await sorok(`SELECT rt.Egysegar, r.Datum FROM rendelestetelek rt JOIN rendelesek r ON r.RendelesID = rt.RendelesID
    WHERE rt.TermekID = ? AND r.Statusz IN (${ALLAPOTOK.map(() => '?').join(',')}) ORDER BY r.Datum DESC LIMIT 1`, [id, ...ALLAPOTOK]);
  const [licit] = await sorok('SELECT MAX(Ar) AS Legmagasabb, COUNT(*) AS Db FROM ww_licit WHERE TermekID = ?', [id]);
  const [sajat] = await sorok('SELECT Ar FROM ww_licit WHERE FelhasznaloID = ? AND TermekID = ?', [req.session.user.id, id]);
  res.json({
    leiras: t.Leiras,
    sku: t.SKU,
    utolsoEladas: eladas ? { ar: Number(eladas.Egysegar), datum: eladas.Datum } : null,
    legmagasabbLicit: licit.Legmagasabb === null ? null : Number(licit.Legmagasabb),
    licitekSzama: Number(licit.Db),
    sajatLicit: sajat ? Number(sajat.Ar) : null
  });
});

// Árajánlat (licit): mennyit adnál egy változatért. Ha egy bolt ennyiért vagy olcsóbban adja,
// értesítést kapsz (ertesites.js), az ajánlatod pedig teljesül, és törlődik.
router.put('/api/termekek/:id/licit', belepve, async (req, res) => {
  const id = Number(req.params.id);
  const ar = req.body.ar;
  if (!egesz(id, 1, 2147483647)) hiba(400, 'Érvénytelen termék.');
  if (!egesz(ar, 1, 99999999)) hiba(400, 'Adj meg egy érvényes árat (egész forint).');
  const [t] = await sorok(`SELECT t.Keszleten, (SELECT MIN(a.Ar) FROM ww_ajanlat a WHERE a.TermekID = t.TermekID AND ${ELERHETO_AJANLAT}) AS Legolcsobb
    FROM termekek t WHERE t.TermekID = ? AND t.Aktiv = 1`, [id]);
  if (!t) hiba(404, 'A termék nem található.');
  // Ha már most kapható ennyiért, nincs mire várni: az „Új” fülön megveheted.
  if (t.Keszleten > 0 && t.Legolcsobb !== null && ar >= Number(t.Legolcsobb)) {
    hiba(400, 'Ennyiért már most megveheted: válaszd az Új fülön.');
  }
  await sorok(`INSERT INTO ww_licit (FelhasznaloID, TermekID, Ar) VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE Ar = VALUES(Ar), Datum = CURRENT_TIMESTAMP`, [req.session.user.id, id, ar]);
  res.json({ message: 'Az ajánlatod mentve. Szólunk, ha valamelyik bolt ennyiért adja.' });
});

router.delete('/api/termekek/:id/licit', belepve, async (req, res) => {
  await sorok('DELETE FROM ww_licit WHERE FelhasznaloID = ? AND TermekID = ?', [req.session.user.id, req.params.id]);
  res.json({ message: 'Az ajánlatod visszavonva.' });
});

module.exports = { router, listaTorles };
