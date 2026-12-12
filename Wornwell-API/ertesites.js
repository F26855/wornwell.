// Értesítések: barátjelölés, üzenet, értékelés, rendelés állapota, a ruhák érkezése, a kedvencek és az árajánlatok.
// Egy esemény a Kulcs alapján csak egyszer kerül be: az újabb ugyanolyan esemény (pl. újabb üzenet
// ugyanattól a baráttól) a régit frissíti és újra olvasatlanná teszi, így a lista nem telik meg.
const router = require('express').Router();
const { sorok } = require('./adatbazis');
const { hiba, belepve, ELERHETO_AJANLAT } = require('./seged');

// Ár forintban az értesítések szövegéhez (pl. 12 990 Ft).
const ft = n => Math.round(Number(n)).toLocaleString('hu-HU') + ' Ft';

// csakEgyszer: a már meglévő értesítést nem frissíti (pl. az érkezést minden lekéréskor ellenőrizzük).
async function ertesit(kinek, tipus, szoveg, link = '', kulcs = null, csakEgyszer = false) {
  const frissites = csakEgyszer ? '' : 'ON DUPLICATE KEY UPDATE Szoveg=VALUES(Szoveg), Link=VALUES(Link), Olvasva=0, Rejtett=0, Datum=CURRENT_TIMESTAMP';
  try {
    await sorok(`INSERT ${csakEgyszer ? 'IGNORE' : ''} INTO ww_ertesites (FelhasznaloID, Tipus, Szoveg, Link, Kulcs)
      VALUES (?, ?, ?, ?, ?) ${frissites}`, [kinek, tipus, String(szoveg).slice(0, 255), link, kulcs]);
  } catch (err) {
    // Egy elmaradt értesítés miatt maga a művelet (pl. az üzenetküldés) még sikeres.
    console.error('Értesítés:', err.code || err.message);
  }
}

// A rendelt ruhák érkezése dátumhoz kötött, ezért lekéréskor pótoljuk az esedékes értesítéseket.
async function erkezesek(id) {
  const rendelesek = await sorok(`SELECT r.RendelesID,
      MAX(rt.Erkezes) <= CURRENT_DATE AS Megerkezett, MAX(rt.Erkezes) = CURRENT_DATE + INTERVAL 1 DAY AS Holnap
    FROM rendelesek r JOIN rendelestetelek rt ON rt.RendelesID = r.RendelesID
    WHERE r.FelhasznaloID = ? AND r.Statusz = 'Feldolgozás alatt' AND rt.Erkezes IS NOT NULL
      AND r.Datum >= CURRENT_DATE - INTERVAL 60 DAY
    GROUP BY r.RendelesID`, [id]);
  for (const r of rendelesek) {
    if (Number(r.Megerkezett)) {
      await ertesit(id, 'rendeles', `Megérkeztek a ruháid! (#${r.RendelesID} rendelés)`, '/profil.html#rendelesek', 'erkezett:' + r.RendelesID, true);
    } else if (Number(r.Holnap)) {
      await ertesit(id, 'rendeles', `Holnap érkeznek a ruháid (#${r.RendelesID} rendelés).`, '/profil.html#rendelesek', 'holnap:' + r.RendelesID, true);
    }
  }
}

// Napi emlékeztető a szettnaplóhoz: naponta legfeljebb egy, és csak ha van mit mondani.
async function napiSzett(id) {
  const [ma] = await sorok(`SELECT DATE_FORMAT(CURRENT_DATE, '%Y-%m-%d') AS Nap,
      (SELECT COUNT(*) FROM ww_szettek WHERE Tulaj = ? AND Nap = CURRENT_DATE) AS Van,
      (SELECT Alkalom FROM ww_szettek WHERE Tulaj = ? AND Nap = CURRENT_DATE) AS Alkalom,
      (SELECT DATE(Letrehozva) < CURRENT_DATE FROM ww_szettek WHERE Tulaj = ? AND Nap = CURRENT_DATE) AS Elore,
      (SELECT COUNT(*) FROM ww_szettek WHERE Tulaj = ? AND Nap IS NOT NULL) AS Osszes`, [id, id, id, id]);
  const kulcs = 'napi:' + ma.Nap;
  if (Number(ma.Van)) {
    // A mai szett előre meg volt tervezve: emlékeztetünk rá.
    if (Number(ma.Elore)) {
      const alkalom = ma.Alkalom ? ` (${ma.Alkalom})` : '';
      await ertesit(id, 'naplo', 'Ma erre készültél' + alkalom + ' – nézd meg a mai szetted!', '/', kulcs, true);
    }
  } else if (Number(ma.Osszes)) {
    // Mára még nincs bejegyzés: aki már használta a naplót, azt emlékeztetjük.
    await ertesit(id, 'naplo', 'Mit viselsz ma? Jegyezd fel a mai szetted!', '/', kulcs, true);
  }
}

// Kedvencek figyelése: az utoljára látott árhoz és készlethez hasonlítunk. Az első alkalommal csak
// megjegyezzük az állapotot; ha később olcsóbb lett vagy újra készleten van, értesítést küldünk.
async function kedvencFigyeles(id) {
  const lista = await sorok(`SELECT t.TermekID, t.Cim, t.Meret, t.Keszleten, g.Ar AS RegiAr, g.Keszleten AS RegiKeszlet,
      COALESCE((SELECT MIN(a.Ar) FROM ww_ajanlat a WHERE a.TermekID = t.TermekID AND ${ELERHETO_AJANLAT}), t.AkciosAr, t.Ar) AS Ar
    FROM gardrob g JOIN termekek t ON t.TermekID = g.TermekID AND t.Aktiv = 1
    WHERE g.FelhasznaloID = ? AND g.Lista = 'kedvenc'`, [id]);
  for (const t of lista) {
    const ar = Number(t.Ar);
    const regiAr = t.RegiAr === null ? null : Number(t.RegiAr);
    const ismert = t.RegiKeszlet !== null;
    if (ismert && regiAr !== null && ar < regiAr) {
      await ertesit(id, 'kedvenc', `Akcióban a kedvenced: ${t.Cim} (${t.Meret}) most ${ft(ar)} – ${ft(regiAr)} helyett!`, '/termek.html?id=' + t.TermekID, 'kedvenc-ar:' + t.TermekID);
    }
    if (ismert && t.RegiKeszlet <= 0 && t.Keszleten > 0) {
      await ertesit(id, 'kedvenc', `Újra készleten a kedvenced: ${t.Cim} (${t.Meret}).`, '/termek.html?id=' + t.TermekID, 'kedvenc-keszlet:' + t.TermekID);
    }
    if (!ismert || regiAr !== ar || t.RegiKeszlet !== t.Keszleten) {
      await sorok("UPDATE gardrob SET Ar = ?, Keszleten = ? WHERE FelhasznaloID = ? AND Lista = 'kedvenc' AND TermekID = ?", [ar, t.Keszleten, id, t.TermekID]);
    }
  }
}

// Árajánlatok (licitek): ha egy változat már annyiért vagy olcsóbban kapható (és van készleten), amennyit
// ajánlottál, értesítünk, az ajánlatod pedig teljesül (töröljük), hogy ne jöjjön újra ugyanaz az értesítés.
async function licitFigyeles(id) {
  const lista = await sorok(`SELECT l.TermekID, l.Ar AS Licit, t.Cim, t.Meret,
      (SELECT MIN(a.Ar) FROM ww_ajanlat a WHERE a.TermekID = t.TermekID AND ${ELERHETO_AJANLAT}) AS Ar
    FROM ww_licit l JOIN termekek t ON t.TermekID = l.TermekID AND t.Aktiv = 1 AND t.Keszleten > 0
    WHERE l.FelhasznaloID = ?`, [id]);
  for (const l of lista) {
    if (l.Ar === null || Number(l.Ar) > Number(l.Licit)) continue;
    await ertesit(id, 'licit', `Teljesült az ajánlatod: ${l.Cim} (${l.Meret}) most ${ft(l.Ar)}, te ${ft(l.Licit)}-ot ajánlottál.`, '/termek.html?id=' + l.TermekID, 'licit:' + l.TermekID);
    await sorok('DELETE FROM ww_licit WHERE FelhasznaloID = ? AND TermekID = ?', [id, l.TermekID]);
  }
}

router.get('/api/ertesitesek', belepve, async (req, res) => {
  const id = req.session.user.id;
  try {
    await kedvencFigyeles(id);
    await licitFigyeles(id);
    await erkezesek(id);
    await napiSzett(id);
  } catch (err) {
    // A pótlólagos értesítések hibája ne akadályozza a lista betöltését.
    console.error('Értesítések pótlása:', err.code || err.message);
  }
  const lista = await sorok(`SELECT ID, Tipus, Szoveg, Link, Olvasva, Datum FROM ww_ertesites
    WHERE FelhasznaloID = ? AND Rejtett = 0 ORDER BY Datum DESC, ID DESC LIMIT 40`, [id]);
  const [{ n }] = await sorok('SELECT COUNT(*) AS n FROM ww_ertesites WHERE FelhasznaloID = ? AND Olvasva = 0 AND Rejtett = 0', [id]);
  res.json({ lista, olvasatlan: Number(n) });
});

// Egy értesítés (id) vagy mind olvasottnak jelölése.
router.post('/api/ertesitesek/olvasva', belepve, async (req, res) => {
  const id = req.body.id;
  if (id === undefined) {
    await sorok('UPDATE ww_ertesites SET Olvasva = 1 WHERE FelhasznaloID = ?', [req.session.user.id]);
  } else {
    if (!Number.isInteger(id)) hiba(400, 'Érvénytelen értesítés.');
    await sorok('UPDATE ww_ertesites SET Olvasva = 1 WHERE FelhasznaloID = ? AND ID = ?', [req.session.user.id, id]);
  }
  res.json({ ok: true });
});

// Olvasottak törlése. A lekéréskor pótolt értesítéseket (napi emlékeztető, érkezés) csak elrejtjük,
// különben a következő lekérés újra, olvasatlanként hozná létre őket.
router.delete('/api/ertesitesek', belepve, async (req, res) => {
  const id = req.session.user.id;
  await sorok("UPDATE ww_ertesites SET Rejtett = 1 WHERE FelhasznaloID = ? AND Olvasva = 1 AND Kulcs REGEXP '^(napi|erkezett|holnap):'", [id]);
  await sorok('DELETE FROM ww_ertesites WHERE FelhasznaloID = ? AND Olvasva = 1 AND Rejtett = 0', [id]);
  res.json({ ok: true });
});

module.exports = { router, ertesit };
