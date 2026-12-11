// Fizetés: kuponok és szimulált fizetés. Valódi terhelés nincs: a rendelés a jóváhagyáskor jön létre,
// és magától halad végig az állapotokon (lásd rendelesek.js).
const router = require('express').Router();
const { db, tranzakcio } = require('./adatbazis');
const { hiba, belepve, BOLTOK, ELERHETO_AJANLAT } = require('./seged');
const { ertesit } = require('./ertesites');
const { listaTorles } = require('./termekek');

// A kosár tételei: termék, darabszám és bolt; egy termék egy boltból csak egyszer szerepelhet.
function tetelek(lista) {
  if (!Array.isArray(lista) || !lista.length || lista.length > 50) hiba(400, 'Érvénytelen kosár.');
  const latott = new Set();
  for (const t of lista) {
    if (!t || !Number.isInteger(t.id) || !Number.isInteger(t.db) || t.db < 1 || t.db > 99 ||
        typeof t.bolt !== 'string' || latott.has(t.id + '|' + t.bolt)) {
      hiba(400, 'Érvénytelen tétel.');
    }
    latott.add(t.id + '|' + t.bolt);
  }
  return lista;
}

// A rendelés felvétele egy nyitott tranzakcióban: tételek a bolttal és az érkezéssel, készletcsökkentés.
// A kosárban látott árnak egyeznie kell a mostani ajánlattal.
async function rendelesFelvetel(conn, felhasznaloId, lista) {
  const [uj] = await conn.execute('INSERT INTO rendelesek (FelhasznaloID, Vegosszeg) VALUES (?, 0)', [felhasznaloId]);
  let osszesFiller = 0;
  // Termékazonosító szerint zárolunk, így két egyszerre futó rendelés nem akad össze.
  for (const t of [...lista].sort((a, b) => a.id - b.id)) {
    const [[termek]] = await conn.execute('SELECT * FROM termekek WHERE TermekID = ? AND Aktiv = 1 FOR UPDATE', [t.id]);
    if (!termek || termek.Keszleten < t.db) hiba(409, 'Megváltozott a készlet.');
    const [[ajanlat]] = await conn.execute(`SELECT * FROM ww_ajanlat a WHERE a.TermekID = ? AND a.Bolt = ? AND ${ELERHETO_AJANLAT}`, [t.id, t.bolt]);
    if (!ajanlat) hiba(409, 'Az ajánlat már nem elérhető.');
    const ar = Number(ajanlat.Ar);
    if (ar !== t.ar) hiba(409, 'Az ajánlat változott. Nyisd meg újra a kosarat.');
    osszesFiller += Math.round(ar * 100) * t.db;
    await conn.execute(`INSERT INTO rendelestetelek (RendelesID, TermekID, Mennyiseg, Egysegar, Bolt, Szin, Erkezes)
      VALUES (?, ?, ?, ?, ?, ?, CURRENT_DATE + INTERVAL ? DAY)`, [uj.insertId, t.id, t.db, ar, ajanlat.Bolt, termek.Szin, BOLTOK[ajanlat.Bolt]?.Nap ?? null]);
    await conn.execute('UPDATE termekek SET Keszleten = Keszleten - ? WHERE TermekID = ?', [t.db, t.id]);
  }
  await conn.execute('UPDATE rendelesek SET Vegosszeg = ? WHERE RendelesID = ?', [osszesFiller / 100, uj.insertId]);
  return { id: uj.insertId, osszeg: osszesFiller / 100 };
}

// Kupon: létező, aktív, le nem járt, és ez a felhasználó még nem váltotta be.
async function kuponKell(conn, felhasznaloId, kod) {
  if (typeof kod !== 'string' || !kod.trim() || kod.length > 30) hiba(400, 'Adj meg egy kuponkódot.');
  const [[k]] = await conn.execute('SELECT KuponID, Kod, Kedvezmeny FROM kuponok WHERE Kod = ? AND Aktiv = 1 AND Lejarat >= CURRENT_DATE', [kod.trim().toUpperCase()]);
  if (!k) hiba(404, 'Ismeretlen vagy lejárt kuponkód.');
  const [[hasznalt]] = await conn.execute('SELECT 1 AS van FROM rendelesek WHERE FelhasznaloID = ? AND KuponID = ?', [felhasznaloId, k.KuponID]);
  if (hasznalt) hiba(409, 'Ezt a kupont már beváltottad.');
  return { id: k.KuponID, kod: k.Kod, szazalek: Number(k.Kedvezmeny) };
}

router.post('/api/kupon', belepve, async (req, res) => {
  const k = await kuponKell(db, req.session.user.id, req.body.kod);
  res.json({ kod: k.kod, szazalek: k.szazalek });
});

// A kosár ellenőrzése a fizetési oldal előtt: a rendelést próbaként felvesszük, majd visszavonjuk,
// így a kosárban azonnal kiderül, ha közben változott az ár vagy a készlet.
router.post('/api/fizetes', belepve, async (req, res) => {
  const lista = tetelek(req.body.tetelek);
  await tranzakcio(conn => rendelesFelvetel(conn, req.session.user.id, lista), false);
  res.json({ url: '/fizetes.html' });
});

// A fizetés jóváhagyása: a rendelés feldolgozás alá kerül, a beváltott kupon levonódik.
router.post('/api/fizetes/szimulalt', belepve, async (req, res) => {
  const lista = tetelek(req.body.tetelek);
  const en = req.session.user.id;
  const { rendeles, kedvezmeny } = await tranzakcio(async conn => {
    const kupon = req.body.kupon ? await kuponKell(conn, en, req.body.kupon) : null;
    const rendeles = await rendelesFelvetel(conn, en, lista);
    const kedvezmeny = kupon ? Math.round(rendeles.osszeg * kupon.szazalek / 100) : 0;
    // A felhasználó + kupon egyedi kulcsa miatt egy kupon párhuzamos kérésekkel sem váltható be kétszer.
    await conn.execute('UPDATE rendelesek SET Vegosszeg = Vegosszeg - ?, KuponID = ?, Kedvezmeny = ?, Idovonal = ? WHERE RendelesID = ?',
      [kedvezmeny, kupon ? kupon.id : null, kupon ? kedvezmeny : null, JSON.stringify([{ statusz: 'Feldolgozás alatt', datum: Date.now() }]), rendeles.id]);
    return { rendeles, kedvezmeny };
  }).catch(err => {
    if (err.code === 'ER_DUP_ENTRY') hiba(409, 'Ezt a kupont már beváltottad.');
    throw err;
  });
  listaTorles(); // a készlet változott
  await ertesit(en, 'rendeles', 'Sikeres fizetés (szimuláció)! A #' + rendeles.id + ' rendelésed feldolgozás alatt van.', '/profil.html#rendelesek', 'rendeles:' + rendeles.id);
  res.json({ id: rendeles.id, osszeg: rendeles.osszeg - kedvezmeny, kedvezmeny });
});

module.exports = router;
