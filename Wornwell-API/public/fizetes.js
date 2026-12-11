// Szimulált fizetési oldal: a vásárlás valódi terhelés nélkül végigpróbálható.
oldal(() => {
  // A kosár a fizetés indításakor teszi ide a tételeket (lásd ui.js).
  const adat = JSON.parse(sessionStorage.getItem('ww-fizetes'));
  let kupon = null;
  const lista = elem('fizTetelek');
  const hibaSor = elem('fizHiba');
  const jovahagy = elem('fizJovahagy');
  const ures = !adat?.tetelek?.length;

  // A végösszeg a kuponnal együtt; a szerver ugyanígy számol (egész forintra kerekítve).
  function osszegRajz() {
    if (ures) return;
    const kedvezmeny = kupon ? Math.round(adat.total * kupon.szazalek / 100) : 0;
    elem('fizKedvezmeny').hidden = !kupon;
    if (kupon) {
      elem('fizKedvezmenyNev').textContent = tr('Kupon') + ' ' + kupon.kod + ' (−' + kupon.szazalek + '%)';
      elem('fizKedvezmenyOsszeg').textContent = '−' + forint(kedvezmeny);
    }
    elem('fizOsszeg').textContent = forint(adat.total - kedvezmeny);
  }

  if (ures) {
    lista.append(uj('li', 'Nincs fizetésre váró kosár. Nyisd meg a kosarat, és indítsd újra a fizetést.', 'ures'));
    jovahagy.disabled = true;
    elem('fizOsszeg').textContent = '–';
    elem('kuponForm').hidden = true;
  } else {
    // Tételenként: kép, név, méret, bolt, darabszám és a sor ára.
    for (const s of adat.osszesito) {
      const sor = uj('li');
      const kep = safeImage({ Kep: s.kep, Cim: s.nev });
      const info = uj('div');
      info.append(uj('strong', s.nev), uj('small', s.meret + ' · ' + s.bolt + ' · ' + s.db + ' ' + tr('db')));
      sor.append(kep, info, uj('span', forint(s.ar * s.db)));
      lista.append(sor);
    }
    osszegRajz();
  }

  // Kupon: beváltás után a gomb „Eltávolítás” lesz, és újra megnyomva leveszi a kupont.
  const kuponInfo = elem('kuponInfo');
  const kuponGomb = elem('kuponGomb');
  const kuponMezo = elem('kuponKod');
  elem('kuponForm').onsubmit = async e => {
    e.preventDefault();
    if (kupon) {
      kupon = null;
      kuponMezo.disabled = false;
      kuponGomb.textContent = tr('Beváltás');
      kuponInfo.textContent = '';
      kuponInfo.className = '';
      osszegRajz();
      return;
    }
    kuponGomb.disabled = true;
    kuponInfo.textContent = '';
    try {
      kupon = await api('kupon', 'POST', { kod: kuponMezo.value });
      kuponMezo.value = kupon.kod;
      kuponMezo.disabled = true;
      kuponGomb.textContent = tr('Eltávolítás');
      kuponInfo.textContent = '✓ ' + kupon.szazalek + '% ' + tr('kedvezmény beváltva.');
      kuponInfo.className = 'jo';
    } catch (err) {
      kuponInfo.textContent = err.message;
      kuponInfo.className = 'rossz';
    } finally {
      kuponGomb.disabled = false;
      osszegRajz();
    }
  };

  // Jóváhagyás: a szerver rögzíti a rendelést, a kifizetett tételek kikerülnek a kosárból.
  jovahagy.onclick = async () => {
    jovahagy.disabled = true;
    hibaSor.textContent = '';
    jovahagy.textContent = 'Feldolgozás…';
    try {
      const r = await api('fizetes/szimulalt', 'POST', { tetelek: adat.tetelek, ...(kupon ? { kupon: kupon.kod } : {}) });
      sessionStorage.removeItem('ww-fizetes');
      kosarbolKivesz(adat.tetelek);
      uzenet(tr('Sikeres fizetés!') + ' ' + tr('Rendelés') + ' #' + r.id);
      setTimeout(() => location.assign('/profil.html#rendelesek'), 900);
    } catch (e) {
      hibaSor.textContent = e.message;
      jovahagy.disabled = false;
      jovahagy.textContent = 'Fizetés jóváhagyása';
    }
  };

  // Mégse: a fizetés elvetése és vissza a főoldalra. A kosár tartalma megmarad.
  elem('fizMegse').onclick = () => {
    sessionStorage.removeItem('ww-fizetes');
    location.assign('/');
  };
});
