// Rendelések: a saját rendelések, az admin rendeléskezelése és az állapotok idővonala.
// Feldolgozás alatt → Szállítás alatt → Kézbesítve. A rendelések (valódi fizetés nincs) maguktól lépnek tovább,
// hogy a folyamat kipróbálható legyen.
const router = require('express').Router();
const { sorok } = require('./adatbazis');
const { hiba, belepve, admin, ALLAPOTOK, idovonal } = require('./seged');
const { ertesit } = require('./ertesites');

const LEPESEK = ALLAPOTOK.slice(0, 3);

// Ennyi perc után lép a rendelés a következő állapotba (az előző lépéstől számítva).
const VARAKOZAS_PERC = { 'Feldolgozás alatt': 1, 'Szállítás alatt': 2 };

// Értesítés a rendelés automatikus lépéseiről.
const SZIMULALT_UZENET = {
  'Szállítás alatt': id => `Úton vannak a ruháid! A #${id} rendelésedet átadtuk a futárnak.`,
  'Kézbesítve': id => `Kézbesítettük a #${id} rendelésedet. Jó viselést!`
};

// Értesítés az admin által beállított állapotról.
const ADMIN_UZENET = {
  'Feldolgozás alatt': 'A rendelésed feldolgozás alatt van.',
  'Szállítás alatt': 'Úton vannak a ruháid!',
  'Kézbesítve': 'Kézbesítettük a rendelésed. Jó viselést!',
  'Átvehető': 'Megérkeztek a ruháid, átveheted őket!',
  'Átvéve': 'Átvetted a rendelésed. Jó viselést!'
};

// Új állapot, ha a rendelés még abban az állapotban van, amiben beolvastuk; a lépés az idővonal végére kerül.
async function allapotValtas(r, statusz) {
  const lepesek = JSON.parse(r.Idovonal || '[]');
  lepesek.push({ statusz, datum: Date.now() });
  const eredmeny = await sorok('UPDATE rendelesek SET Statusz = ?, Idovonal = ? WHERE RendelesID = ? AND Statusz = ?',
    [statusz, JSON.stringify(lepesek), r.RendelesID, r.Statusz]);
  return eredmeny.affectedRows > 0;
}

// Negyedpercenként továbblépteti azokat a rendeléseket, amelyeknél letelt a várakozási idő.
async function leptetes() {
  const lista = await sorok(`SELECT RendelesID, FelhasznaloID, Datum, Statusz, Idovonal FROM rendelesek
    WHERE Statusz IN ('Feldolgozás alatt', 'Szállítás alatt')`);
  for (const r of lista) {
    const lepesek = idovonal(r.Idovonal);
    const utolso = lepesek.length ? lepesek.at(-1).datum : r.Datum;
    if (Date.now() - utolso.getTime() < VARAKOZAS_PERC[r.Statusz] * 60000) continue;
    const kovetkezo = LEPESEK[LEPESEK.indexOf(r.Statusz) + 1];
    if (await allapotValtas(r, kovetkezo)) {
      await ertesit(r.FelhasznaloID, 'rendeles', SZIMULALT_UZENET[kovetkezo](r.RendelesID), '/profil.html#rendelesek', 'allapot:' + r.RendelesID);
    }
  }
}

setInterval(() => {
  leptetes().catch(err => console.error('Rendelések léptetése:', err.code || err.message));
}, 15000).unref();

router.get('/api/rendelesek', belepve, async (req, res) => {
  res.json(await sorok(`SELECT r.RendelesID, r.Datum, r.Vegosszeg, r.Statusz, t.Cim, t.Meret, rt.Mennyiseg, rt.Egysegar, rt.Bolt, rt.Erkezes
    FROM rendelesek r JOIN rendelestetelek rt ON rt.RendelesID = r.RendelesID JOIN termekek t ON t.TermekID = rt.TermekID
    WHERE r.FelhasznaloID = ? ORDER BY r.RendelesID DESC, rt.TetelID`, [req.session.user.id]));
});

// A saját rendelések idővonala és a beváltott kupon.
router.get('/api/rendelesek/allapot', belepve, async (req, res) => {
  const rendelesek = await sorok(`SELECT r.RendelesID, r.Datum, r.Statusz, k.Kod, r.Kedvezmeny, r.Idovonal
    FROM rendelesek r LEFT JOIN kuponok k ON k.KuponID = r.KuponID
    WHERE r.FelhasznaloID = ? ORDER BY r.RendelesID DESC`, [req.session.user.id]);
  res.json(rendelesek.map(({ Idovonal, ...r }) => {
    const lepesek = idovonal(Idovonal);
    // A régebbi rendeléseknél a feldolgozás kezdete a rendelés ideje.
    if (!lepesek.some(l => l.statusz === LEPESEK[0])) lepesek.unshift({ statusz: LEPESEK[0], datum: r.Datum });
    // A következő lépésig hátralévő idő az utolsó lépéstől számítva (legalább 1 perc, mert a léptetés negyedpercenként fut).
    const perc = VARAKOZAS_PERC[r.Statusz];
    const kovetkezoPerc = perc ? Math.max(1, Math.ceil((lepesek.at(-1).datum.getTime() + perc * 60000 - Date.now()) / 60000)) : null;
    return { ...r, lepesek, kovetkezoPerc };
  }));
});

router.get('/api/admin/rendelesek', admin, async (req, res) => {
  res.json(await sorok(`SELECT r.RendelesID, r.Statusz, r.Vegosszeg, f.Felhasznalonev, f.Telefonszam, t.Cim, t.Meret, rt.Mennyiseg
    FROM rendelesek r JOIN felhasznalok f ON f.FelhasznaloID = r.FelhasznaloID
    JOIN rendelestetelek rt ON rt.RendelesID = r.RendelesID JOIN termekek t ON t.TermekID = rt.TermekID
    ORDER BY r.RendelesID DESC, rt.TetelID`));
});

// Az admin állapotváltásáról a vásárló értesítést kap.
router.patch('/api/admin/rendelesek/:id', admin, async (req, res) => {
  const { statusz } = req.body;
  if (!ALLAPOTOK.includes(statusz)) hiba(400, 'Érvénytelen rendelési állapot.');
  const [r] = await sorok('SELECT RendelesID, FelhasznaloID, Statusz, Idovonal FROM rendelesek WHERE RendelesID = ?', [req.params.id]);
  if (!r) hiba(404, 'Nincs ilyen rendelés.');
  if (r.Statusz !== statusz && await allapotValtas(r, statusz)) {
    const kulcs = (statusz === 'Átvehető' ? 'erkezett:' : 'rendeles:') + r.RendelesID;
    await ertesit(r.FelhasznaloID, 'rendeles', ADMIN_UZENET[statusz] + ' (#' + r.RendelesID + ' rendelés)', '/profil.html#rendelesek', kulcs);
  }
  res.json({ message: 'Rendelés frissítve.' });
});

module.exports = router;
