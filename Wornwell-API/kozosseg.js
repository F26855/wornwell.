// Hírfolyam: a barátok (és a saját) mentett szettjei kedvelésekkel és hozzászólásokkal.
module.exports = function kozosseg(app, db, belepve, hiba) {
  async function rows(sql, args = []) {
    const [result] = await db.execute(sql, args);
    return result;
  }
  // Egy szett a megosztási kulcsa alapján; a hírfolyamban csak a barátoké és a sajátod látszik,
  // a megosztott linket viszont bárki bejelentkezett felhasználó kedvelheti és kommentelheti.
  async function szett(kulcs) {
    const [s] = await rows('SELECT ID,Tulaj,Nev,Kulcs FROM ww_szettek WHERE Kulcs=?', [String(kulcs)]);
    if (!s) hiba(404, 'A szett nem található.');
    return s;
  }

  app.get('/api/hirfolyam', belepve, async (req, res) => {
    const id = req.session.user.id;
    const elotte = Number(req.query.elotte) || 2147483647;
    const szettek = await rows(`SELECT s.ID, s.Nev, s.Kulcs, s.Darabok, s.Tulaj, s.Letrehozva, f.Felhasznalonev,
        (SELECT COUNT(*) FROM ww_kedveles k WHERE k.Szett=s.ID) AS Kedveles,
        EXISTS (SELECT 1 FROM ww_kedveles k WHERE k.Szett=s.ID AND k.Ki=?) AS Kedvelem
      FROM ww_szettek s JOIN felhasznalok f ON f.FelhasznaloID=s.Tulaj
      WHERE s.ID < ? AND (s.Tulaj=? OR EXISTS (SELECT 1 FROM ww_barat b WHERE b.Elfogadva=1
        AND b.Elso=LEAST(s.Tulaj,?) AND b.Masodik=GREATEST(s.Tulaj,?)))
      ORDER BY s.ID DESC LIMIT 12`, [id, elotte, id, id, id]);
    const kommentek = szettek.length ? await rows(`SELECT c.ID, c.Szett, c.Ki, c.Szoveg, c.Datum, f.Felhasznalonev
      FROM ww_komment c JOIN felhasznalok f ON f.FelhasznaloID=c.Ki
      WHERE c.Szett IN (${szettek.map(() => '?').join(',')}) ORDER BY c.ID`, szettek.map(s => s.ID)) : [];
    res.json(szettek.map(s => ({ ...s, Kedvelem: Boolean(s.Kedvelem), Kedveles: Number(s.Kedveles),
      kommentek: kommentek.filter(c => c.Szett === s.ID) })));
  });

  app.post('/api/szettek/:kulcs/kedveles', belepve, async (req, res) => {
    const s = await szett(req.params.kulcs), id = req.session.user.id;
    if (typeof req.body.kedvelem !== 'boolean') hiba(400, 'Érvénytelen kérés.');
    if (req.body.kedvelem) {
      const [r] = await db.execute('INSERT IGNORE INTO ww_kedveles (Szett,Ki) VALUES (?,?)', [s.ID, id]);
      if (r.affectedRows && s.Tulaj !== id) await app.locals.ertesit(s.Tulaj, 'kedveles', req.session.user.nev + ' kedveli a(z) „' + s.Nev + '” szettedet.', '/hirfolyam.html#szett-' + s.Kulcs, 'kedveles:' + s.ID + ':' + id);
    } else await db.execute('DELETE FROM ww_kedveles WHERE Szett=? AND Ki=?', [s.ID, id]);
    const [[{ n }]] = await db.execute('SELECT COUNT(*) AS n FROM ww_kedveles WHERE Szett=?', [s.ID]);
    res.json({ kedvelem: req.body.kedvelem, kedveles: Number(n) });
  });

  app.post('/api/szettek/:kulcs/kommentek', belepve, async (req, res) => {
    const s = await szett(req.params.kulcs), id = req.session.user.id;
    const szoveg = String(req.body.szoveg || '').trim();
    if (!szoveg || szoveg.length > 500) hiba(400, 'A hozzászólás 1–500 karakter lehet.');
    const [r] = await db.execute('INSERT INTO ww_komment (Szett,Ki,Szoveg) VALUES (?,?,?)', [s.ID, id, szoveg]);
    if (s.Tulaj !== id) {
      const elonezet = szoveg.length > 60 ? szoveg.slice(0, 60) + '…' : szoveg;
      await app.locals.ertesit(s.Tulaj, 'komment', req.session.user.nev + ' hozzászólt a(z) „' + s.Nev + '” szettedhez: ' + elonezet, '/hirfolyam.html#szett-' + s.Kulcs, 'komment:' + s.ID + ':' + id);
    }
    const [[c]] = await db.execute(`SELECT c.ID, c.Szett, c.Ki, c.Szoveg, c.Datum, f.Felhasznalonev FROM ww_komment c
      JOIN felhasznalok f ON f.FelhasznaloID=c.Ki WHERE c.ID=?`, [r.insertId]);
    res.status(201).json(c);
  });

  // A saját hozzászólásodat, vagy a saját szetted alatti bármelyiket törölheted.
  app.delete('/api/kommentek/:id', belepve, async (req, res) => {
    const id = req.session.user.id;
    const [r] = await db.execute(`DELETE c FROM ww_komment c JOIN ww_szettek s ON s.ID=c.Szett
      WHERE c.ID=? AND (c.Ki=? OR s.Tulaj=?)`, [Number(req.params.id) || 0, id, id]);
    if (!r.affectedRows) hiba(404, 'A hozzászólás nem található.');
    res.json({ ok: true });
  });
};
