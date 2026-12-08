// Értesítések: barátjelölés, üzenet, értékelés, rendelés állapota és a ruhák érkezése.
// Egy esemény a Kulcs alapján csak egyszer kerül be; az újabb ugyanolyan esemény (pl. újabb üzenet
// ugyanattól a baráttól) a régit frissíti és újra olvasatlanná teszi, így a lista nem telik meg.
module.exports = function ertesites(app, db, belepve, hiba) {
  async function ertesit(kinek, tipus, szoveg, link = '', kulcs = null, csakEgyszer = false) {
    try {
      // csakEgyszer: a már meglévő értesítést nem frissíti (pl. az érkezést minden lekéréskor ellenőrizzük).
      await db.execute(`INSERT ${csakEgyszer ? 'IGNORE ' : ''}INTO ww_ertesites (FelhasznaloID,Tipus,Szoveg,Link,Kulcs) VALUES (?,?,?,?,?)
        ${csakEgyszer ? '' : 'ON DUPLICATE KEY UPDATE Szoveg=VALUES(Szoveg), Link=VALUES(Link), Olvasva=0, Datum=CURRENT_TIMESTAMP'}`,
        [kinek, tipus, String(szoveg).slice(0, 255), String(link).slice(0, 255), kulcs]);
    } catch (e) {
      // Az értesítés hiánya nem akadályozhatja meg magát a műveletet.
      console.error('Értesítés:', e.code || e.message);
    }
  }

  // A rendelt ruhák érkezése dátumhoz kötött, ezért lekéréskor pótoljuk az esedékes értesítéseket.
  async function erkezesek(id) {
    const [rendelesek] = await db.execute(`SELECT r.RendelesID, MAX(v.Erkezes) AS Erkezes,
        MAX(v.Erkezes) <= CURRENT_DATE AS Megerkezett, MAX(v.Erkezes) = CURRENT_DATE + INTERVAL 1 DAY AS Holnap
      FROM rendelesek r JOIN rendelestetelek rt ON rt.RendelesID=r.RendelesID JOIN ww_vetel v ON v.TetelID=rt.TetelID
      WHERE r.FelhasznaloID=? AND r.Statusz='Feldolgozás alatt' AND v.Erkezes IS NOT NULL
        AND r.Datum >= CURRENT_DATE - INTERVAL 60 DAY
      GROUP BY r.RendelesID`, [id]);
    for (const r of rendelesek) {
      if (r.Megerkezett) await ertesit(id, 'rendeles', `Megérkeztek a ruháid! (#${r.RendelesID} rendelés)`, '/profil.html#rendelesek', 'erkezett:' + r.RendelesID, true);
      else if (r.Holnap) await ertesit(id, 'rendeles', `Holnap érkeznek a ruháid (#${r.RendelesID} rendelés).`, '/profil.html#rendelesek', 'holnap:' + r.RendelesID, true);
    }
  }

  // Napi emlékeztető a szettnaplóhoz: naponta legfeljebb egy, és csak ha van mit mondani.
  async function napiSzett(id) {
    const [[ma]] = await db.execute(`SELECT DATE_FORMAT(CURRENT_DATE,'%Y-%m-%d') AS Nap,
      (SELECT Alkalom FROM ww_naplo WHERE FelhasznaloID=? AND Nap=CURRENT_DATE) AS Alkalom,
      (SELECT COUNT(*) FROM ww_naplo WHERE FelhasznaloID=? AND Nap=CURRENT_DATE) AS Van,
      (SELECT DATE(Letrehozva) < CURRENT_DATE FROM ww_naplo WHERE FelhasznaloID=? AND Nap=CURRENT_DATE) AS Elore,
      (SELECT COUNT(*) FROM ww_naplo WHERE FelhasznaloID=?) AS Osszes`, [id, id, id, id]);
    if (Number(ma.Van)) { if (Number(ma.Elore)) await ertesit(id, 'naplo', 'Ma erre készültél' + (ma.Alkalom ? ` (${ma.Alkalom})` : '') + ' – nézd meg a mai szetted!', '/', 'napi:' + ma.Nap, true); }
    else if (Number(ma.Osszes)) await ertesit(id, 'naplo', 'Mit viselsz ma? Jegyezd fel a mai szetted!', '/', 'napi:' + ma.Nap, true);
  }

  app.get('/api/ertesitesek', belepve, async (req, res) => {
    const id = req.session.user.id;
    await erkezesek(id).catch(e => console.error('Érkezések:', e.code || e.message));
    await napiSzett(id).catch(e => console.error('Napi szett:', e.code || e.message));
    const [lista] = await db.execute(`SELECT ID, Tipus, Szoveg, Link, Olvasva, Datum FROM ww_ertesites
      WHERE FelhasznaloID=? ORDER BY Datum DESC, ID DESC LIMIT 40`, [id]);
    const [[{ n }]] = await db.execute('SELECT COUNT(*) AS n FROM ww_ertesites WHERE FelhasznaloID=? AND Olvasva=0', [id]);
    res.json({ lista, olvasatlan: Number(n) });
  });

  // Egy értesítés (id) vagy mind olvasottnak jelölése.
  app.post('/api/ertesitesek/olvasva', belepve, async (req, res) => {
    const id = req.body.id;
    if (id !== undefined && !Number.isInteger(id)) hiba(400, 'Érvénytelen értesítés.');
    if (id === undefined) await db.execute('UPDATE ww_ertesites SET Olvasva=1 WHERE FelhasznaloID=?', [req.session.user.id]);
    else await db.execute('UPDATE ww_ertesites SET Olvasva=1 WHERE FelhasznaloID=? AND ID=?', [req.session.user.id, id]);
    res.json({ ok: true });
  });

  app.delete('/api/ertesitesek', belepve, async (req, res) => {
    await db.execute('DELETE FROM ww_ertesites WHERE FelhasznaloID=? AND Olvasva=1', [req.session.user.id]);
    res.json({ ok: true });
  });

  return ertesit;
};
