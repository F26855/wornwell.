// Szettnapló: mit viseltél egy napon, mit tervezel előre, és mit hordanak a barátaid.
// A naplóbejegyzés egy szett a ww_szettek táblában, kitöltött Nap oszloppal; a barátok csillagai a ww_szavazat táblába kerülnek.
const router = require('express').Router();
const { sorok } = require('./adatbazis');
const { hiba, egesz, belepve, HELYEK, darab } = require('./seged');
const { ertesit } = require('./ertesites');

const ALKALMAK = ['', 'Suli', 'Munka', 'Lazulós', 'Buli', 'Sport', 'Randi', 'Utazás'];

// Valódi naptári nap kell (a február 30. nem): a dátum visszaalakítva is ugyanaz legyen.
function datum(value) {
  const nap = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value + 'T00:00:00Z') : null;
  if (!nap || isNaN(nap) || nap.toISOString().slice(0, 10) !== value || value < '1900') hiba(400, 'Érvénytelen dátum.');
  return value;
}

// Lekérdezett időszak: legfeljebb 400 nap.
function idoszak(query) {
  const tol = datum(query.tol);
  const ig = datum(query.ig);
  const napok = (Date.parse(ig) - Date.parse(tol)) / 86400000;
  if (napok < 0 || napok > 400) hiba(400, 'Érvénytelen időszak.');
  return [tol, ig];
}

// A darabokat mindig az adatbázisból építjük fel, a böngészőből csak a termék és a hely jön.
async function darabokEpitese(lista) {
  if (!Array.isArray(lista) || !lista.length || lista.length > HELYEK.length) hiba(400, 'Válassz legalább egy ruhát.');
  const kesz = [];
  for (const d of lista) {
    if (!d || !Number.isInteger(d.id) || !HELYEK.includes(d.hely) || kesz.some(k => k.hely === d.hely)) hiba(400, 'Érvénytelen ruhadarab.');
    const [t] = await sorok('SELECT * FROM termekek WHERE TermekID = ?', [d.id]);
    if (!t) hiba(400, 'Érvénytelen ruhadarab.');
    kesz.push(darab(t, d.hely));
  }
  return kesz;
}

// A barátok csillagos értékeléseinek átlaga és száma.
const PONT_SQL = `(SELECT AVG(Pont) FROM ww_szavazat p WHERE p.Szett = n.ID) AS Atlag,
  (SELECT COUNT(Pont) FROM ww_szavazat p WHERE p.Szett = n.ID) AS Szavazat`;

// Barátság feltétele (a barát a bejegyzés szerzője).
const BARAT_SQL = 'JOIN ww_barat b ON b.Elfogadva = 1 AND ((b.Elso = ? AND b.Masodik = n.Tulaj) OR (b.Masodik = ? AND b.Elso = n.Tulaj))';

router.get('/api/naplo', belepve, async (req, res) => {
  const [tol, ig] = idoszak(req.query);
  res.json(await sorok(`SELECT n.ID, DATE_FORMAT(n.Nap, '%Y-%m-%d') AS Nap, n.Darabok, n.Alkalom, n.Megjegyzes, ${PONT_SQL}
    FROM ww_szettek n WHERE n.Tulaj = ? AND n.Nap BETWEEN ? AND ? ORDER BY n.Nap`, [req.session.user.id, tol, ig]));
});

router.put('/api/naplo/:nap', belepve, async (req, res) => {
  const nap = datum(req.params.nap);
  const en = req.session.user;
  const { alkalom = '', megjegyzes = '' } = req.body;
  if (!ALKALMAK.includes(alkalom) || typeof megjegyzes !== 'string' || megjegyzes.length > 200) hiba(400, 'Érvénytelen alkalom vagy megjegyzés.');
  const darabok = await darabokEpitese(req.body.darabok);
  await sorok(`INSERT INTO ww_szettek (Tulaj, Nap, Darabok, Alkalom, Megjegyzes) VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE Darabok = VALUES(Darabok), Alkalom = VALUES(Alkalom), Megjegyzes = VALUES(Megjegyzes)`,
    [en.id, nap, JSON.stringify(darabok), alkalom, megjegyzes.trim()]);
  // A mai szettről a barátok is kapnak értesítést (naponta egyszer), hogy értékelhessék.
  const [ma] = await sorok("SELECT DATE_FORMAT(CURRENT_DATE, '%Y-%m-%d') AS Nap");
  if (nap === ma.Nap) {
    const baratok = await sorok('SELECT IF(Elso = ?, Masodik, Elso) AS Ki FROM ww_barat WHERE Elfogadva = 1 AND (Elso = ? OR Masodik = ?)', [en.id, en.id, en.id]);
    for (const b of baratok) {
      await ertesit(b.Ki, 'naplo', en.nev + ' feljegyezte a mai szettjét – nézd meg és értékeld!', '/', 'baratnap:' + en.id + ':' + nap, true);
    }
  }
  res.json({ ok: true });
});

router.delete('/api/naplo/:nap', belepve, async (req, res) => {
  await sorok('DELETE FROM ww_szettek WHERE Tulaj = ? AND Nap = ?', [req.session.user.id, datum(req.params.nap)]);
  res.json({ ok: true });
});

// Csak az elfogadott barátok bejegyzései látszanak.
router.get('/api/baratok/naplo', belepve, async (req, res) => {
  const [tol, ig] = idoszak(req.query);
  const id = req.session.user.id;
  res.json(await sorok(`SELECT n.ID, DATE_FORMAT(n.Nap, '%Y-%m-%d') AS Nap, n.Darabok, n.Alkalom, n.Megjegyzes,
      f.FelhasznaloID AS Ki, f.Felhasznalonev AS Nev, ${PONT_SQL},
      (SELECT Pont FROM ww_szavazat p WHERE p.Szett = n.ID AND p.Ki = ?) AS SajatPont
    FROM ww_szettek n JOIN felhasznalok f ON f.FelhasznaloID = n.Tulaj ${BARAT_SQL}
    WHERE n.Nap BETWEEN ? AND ? ORDER BY n.Nap, f.Felhasznalonev`, [id, id, id, tol, ig]));
});

// Egy barát aznapi (vagy korábbi) szettjét lehet 1–5 csillaggal értékelni.
router.post('/api/naplo/:id/pont', belepve, async (req, res) => {
  const pont = req.body.pont;
  const en = req.session.user;
  if (!egesz(pont, 1, 5)) hiba(400, 'Válassz 1–5 csillagot.');
  const [n] = await sorok(`SELECT n.ID, n.Tulaj, DATE_FORMAT(n.Nap, '%Y-%m-%d') AS Nap FROM ww_szettek n ${BARAT_SQL}
    WHERE n.ID = ? AND n.Nap <= CURRENT_DATE`, [en.id, en.id, Number(req.params.id)]);
  if (!n) hiba(403, 'Csak a barátaid mai vagy korábbi szettjét értékelheted.');
  await sorok('INSERT INTO ww_szavazat (Szett, Ki, Pont) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE Pont = VALUES(Pont)', [n.ID, en.id, pont]);
  await ertesit(n.Tulaj, 'ertekeles', en.nev + ' ' + '★'.repeat(pont) + ' értékelést adott a ' + n.Nap.replaceAll('-', '. ') + '. napi szettedre.',
    '/naptar.html', 'naplopont:' + n.ID + ':' + en.id);
  res.json({ ok: true });
});

module.exports = router;
