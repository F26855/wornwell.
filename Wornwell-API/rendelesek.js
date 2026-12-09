// Rendelések idővonala: Feldolgozás alatt → Szállítás alatt → Kézbesítve.
// A szimulált (valódi fizetés nélküli) rendelések maguktól lépnek tovább, hogy a folyamat kipróbálható legyen.
const { belepve, ALLAPOTOK } = require('./seged');

const LEPESEK = ALLAPOTOK.slice(0, 3);
// Ennyi perc után lép a szimulált rendelés a következő állapotba (az előző lépéstől számítva).
const VARAKOZAS_PERC = { 'Feldolgozás alatt': 1, 'Szállítás alatt': 2 };
const ERTESITES = {
  'Szállítás alatt': id => `Úton vannak a ruháid! A #${id} rendelésedet átadtuk a futárnak.`,
  'Kézbesítve': id => `Kézbesítettük a #${id} rendelésedet. Jó viselést!`
};

module.exports = function rendelesek(app, db) {
  // Állapotváltás: a rendelés új állapota, egy sor az idővonalon és értesítés a vásárlónak.
  async function lep(rendeles, statusz) {
    const [r] = await db.execute('UPDATE rendelesek SET Statusz=? WHERE RendelesID=? AND Statusz=?', [statusz, rendeles.RendelesID, rendeles.Statusz]);
    if (!r.affectedRows) return;
    await db.execute('INSERT INTO ww_rendeles_allapot (RendelesID,Statusz) VALUES (?,?)', [rendeles.RendelesID, statusz]);
    await app.locals.ertesit(rendeles.FelhasznaloID, 'rendeles', ERTESITES[statusz](rendeles.RendelesID), '/profil.html#rendelesek', 'allapot:' + rendeles.RendelesID);
  }

  async function leptetes() {
    for (const [statusz, perc] of Object.entries(VARAKOZAS_PERC)) {
      const kovetkezo = LEPESEK[LEPESEK.indexOf(statusz) + 1];
      const [lista] = await db.execute(`SELECT r.RendelesID, r.FelhasznaloID, r.Statusz FROM rendelesek r
        WHERE r.Szimulalt=1 AND r.Statusz=?
          AND COALESCE((SELECT MAX(a.Datum) FROM ww_rendeles_allapot a WHERE a.RendelesID=r.RendelesID), r.Datum) <= NOW() - INTERVAL ? MINUTE`, [statusz, perc]);
      for (const r of lista) await lep(r, kovetkezo);
    }
  }
  let fut = false;
  setInterval(async () => {
    if (fut) return;
    fut = true;
    try { await leptetes(); } catch (e) { console.error('Rendelések léptetése:', e.code || e.message); } finally { fut = false; }
  }, 15000).unref();

  // A saját rendelések idővonala és a beváltott kupon.
  app.get('/api/rendelesek/allapot', belepve, async (req, res) => {
    const [rendelesek] = await db.execute(`SELECT r.RendelesID, r.Datum, r.Statusz, r.Szimulalt, k.Kod, h.Kedvezmeny
      FROM rendelesek r LEFT JOIN ww_kupon_hasznalat h ON h.RendelesID=r.RendelesID LEFT JOIN kuponok k ON k.KuponID=h.KuponID
      WHERE r.FelhasznaloID=? ORDER BY r.RendelesID DESC`, [req.session.user.id]);
    const [lepesek] = await db.execute(`SELECT a.RendelesID, a.Statusz, a.Datum FROM ww_rendeles_allapot a
      JOIN rendelesek r ON r.RendelesID=a.RendelesID WHERE r.FelhasznaloID=? ORDER BY a.ID`, [req.session.user.id]);
    res.json(rendelesek.map(r => {
      const sajat = lepesek.filter(l => l.RendelesID === r.RendelesID);
      // A régebbi rendeléseknél a feldolgozás kezdete a rendelés ideje.
      if (!sajat.some(l => l.Statusz === LEPESEK[0])) sajat.unshift({ Statusz: LEPESEK[0], Datum: r.Datum });
      // A szimulációból hátralévő idő az utolsó lépéstől számítva (legalább 1 perc, mert a léptetés negyedpercenként fut).
      const perc = r.Szimulalt ? VARAKOZAS_PERC[r.Statusz] : null;
      const hatra = perc ? Math.max(1, Math.ceil((new Date(sajat.at(-1).Datum).getTime() + perc * 60000 - Date.now()) / 60000)) : null;
      return { ...r, lepesek: sajat.map(l => ({ statusz: l.Statusz, datum: l.Datum })), kovetkezoPerc: hatra };
    }));
  });
};
