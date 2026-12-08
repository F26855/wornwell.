// Szettnapló: mit viseltél egy napon, mit tervezel előre, és mit hordanak a barátaid.
const HELYEK = ['felso','also','cipo','kabat','dress','head','necklace','wrist','ring','bag','eyes','belt','ears'];
const ALKALMAK = ['','Suli','Munka','Lazulós','Buli','Sport','Randi','Utazás'];

module.exports = function naplo(app, db, belepve, hiba) {
  async function rows(sql, args = []) {
    const [result] = await db.execute(sql, args);
    return result;
  }

  function datum(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || isNaN(Date.parse(value))) hiba(400, 'Érvénytelen dátum.');
    return value;
  }

  function idoszak(query) {
    const tol = datum(query.tol), ig = datum(query.ig);
    if (Date.parse(ig) < Date.parse(tol) || Date.parse(ig) - Date.parse(tol) > 400 * 86400000) hiba(400, 'Érvénytelen időszak.');
    return [tol, ig];
  }

  // A darabokat mindig az adatbázisból építjük fel, a böngészőből csak a termék és a hely jön.
  async function darabokEpitese(lista) {
    if (!Array.isArray(lista) || !lista.length || lista.length > HELYEK.length) hiba(400, 'Válassz legalább egy ruhát.');
    const kesz = [];
    for (const d of lista) {
      if (!d || !Number.isInteger(d.id) || !HELYEK.includes(d.hely) || kesz.some(k => k.hely === d.hely)) hiba(400, 'Érvénytelen ruhadarab.');
      const [t] = await rows('SELECT * FROM termekek WHERE TermekID=?', [d.id]);
      if (!t) hiba(400, 'Érvénytelen ruhadarab.');
      kesz.push({ id: t.TermekID, hely: d.hely, tipus: t.Tipus, meret: t.Meret, minta: t.MintaTipus, stilus: t.Stilus, nev: t.Cim, kep: t.Kep, szin: t.Szin });
    }
    return kesz;
  }

  const pontSql = `(SELECT AVG(Pont) FROM ww_naplo_pont p WHERE p.Naplo=n.ID) AS Atlag,
    (SELECT COUNT(*) FROM ww_naplo_pont p WHERE p.Naplo=n.ID) AS Szavazat`;

  app.get('/api/naplo', belepve, async (req, res) => {
    const [tol, ig] = idoszak(req.query);
    res.json(await rows(`SELECT n.ID, DATE_FORMAT(n.Nap,'%Y-%m-%d') AS Nap, n.Darabok, n.Alkalom, n.Megjegyzes, ${pontSql}
      FROM ww_naplo n WHERE n.FelhasznaloID=? AND n.Nap BETWEEN ? AND ? ORDER BY n.Nap`, [req.session.user.id, tol, ig]));
  });

  app.put('/api/naplo/:nap', belepve, async (req, res) => {
    const nap = datum(req.params.nap);
    const { alkalom = '', megjegyzes = '' } = req.body;
    if (!ALKALMAK.includes(alkalom) || typeof megjegyzes !== 'string' || megjegyzes.length > 200) hiba(400, 'Érvénytelen alkalom vagy megjegyzés.');
    const darabok = await darabokEpitese(req.body.darabok);
    await rows(`INSERT INTO ww_naplo (FelhasznaloID,Nap,Darabok,Alkalom,Megjegyzes) VALUES (?,?,?,?,?)
      ON DUPLICATE KEY UPDATE Darabok=VALUES(Darabok), Alkalom=VALUES(Alkalom), Megjegyzes=VALUES(Megjegyzes)`,
      [req.session.user.id, nap, JSON.stringify(darabok), alkalom, megjegyzes.trim()]);
    // A mai szettről a barátok is kapnak értesítést (naponta egyszer), hogy értékelhessék.
    const [[ma]] = await db.execute("SELECT DATE_FORMAT(CURRENT_DATE,'%Y-%m-%d') AS Nap");
    if (nap === ma.Nap) {
      const id = req.session.user.id;
      const baratok = await rows('SELECT IF(Elso=?,Masodik,Elso) AS Ki FROM ww_barat WHERE Elfogadva=1 AND (Elso=? OR Masodik=?)', [id, id, id]);
      for (const b of baratok) await app.locals.ertesit(b.Ki, 'naplo', req.session.user.nev + ' feljegyezte a mai szettjét – nézd meg és értékeld!', '/', 'baratnap:' + id + ':' + nap, true);
    }
    res.json({ ok: true });
  });

  app.delete('/api/naplo/:nap', belepve, async (req, res) => {
    await rows('DELETE FROM ww_naplo WHERE FelhasznaloID=? AND Nap=?', [req.session.user.id, datum(req.params.nap)]);
    res.json({ ok: true });
  });

  // Csak az elfogadott barátok bejegyzései látszanak.
  app.get('/api/baratok/naplo', belepve, async (req, res) => {
    const [tol, ig] = idoszak(req.query);
    const id = req.session.user.id;
    res.json(await rows(`SELECT n.ID, DATE_FORMAT(n.Nap,'%Y-%m-%d') AS Nap, n.Darabok, n.Alkalom, n.Megjegyzes,
      f.FelhasznaloID AS Ki, f.Felhasznalonev AS Nev, ${pontSql},
      (SELECT Pont FROM ww_naplo_pont p WHERE p.Naplo=n.ID AND p.Ki=?) AS SajatPont
      FROM ww_naplo n JOIN felhasznalok f ON f.FelhasznaloID=n.FelhasznaloID
      JOIN ww_barat b ON b.Elfogadva=1 AND ((b.Elso=? AND b.Masodik=n.FelhasznaloID) OR (b.Masodik=? AND b.Elso=n.FelhasznaloID))
      WHERE n.Nap BETWEEN ? AND ? ORDER BY n.Nap, f.Felhasznalonev`, [id, id, id, tol, ig]));
  });

  // Egy barát aznapi (vagy korábbi) szettjét lehet 1–5 csillaggal értékelni.
  app.post('/api/naplo/:id/pont', belepve, async (req, res) => {
    const pont = req.body.pont, id = req.session.user.id;
    if (!Number.isInteger(pont) || pont < 1 || pont > 5) hiba(400, 'Válassz 1–5 csillagot.');
    const [n] = await rows(`SELECT n.ID, n.FelhasznaloID, DATE_FORMAT(n.Nap,'%Y-%m-%d') AS Nap FROM ww_naplo n
      JOIN ww_barat b ON b.Elfogadva=1 AND ((b.Elso=? AND b.Masodik=n.FelhasznaloID) OR (b.Masodik=? AND b.Elso=n.FelhasznaloID))
      WHERE n.ID=? AND n.Nap<=CURRENT_DATE`, [id, id, Number(req.params.id)]);
    if (!n) hiba(403, 'Csak a barátaid mai vagy korábbi szettjét értékelheted.');
    await rows('INSERT INTO ww_naplo_pont VALUES (?,?,?) ON DUPLICATE KEY UPDATE Pont=VALUES(Pont)', [n.ID, id, pont]);
    await app.locals.ertesit(n.FelhasznaloID, 'ertekeles', req.session.user.nev + ' ' + '★'.repeat(pont) + ' értékelést adott a ' + n.Nap.replaceAll('-', '. ') + '. napi szettedre.', '/naptar.html', 'naplopont:' + n.ID + ':' + id);
    res.json({ ok: true });
  });
};
