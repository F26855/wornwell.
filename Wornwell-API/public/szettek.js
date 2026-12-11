// Szettjeim oldal: a saját mentett szettek listája, vagy ?id=… esetén egyetlen megosztott szett.
// Minden szettnél látszik a próbababa és az összár, méretválasztás után pedig az egész szett a kosárba tehető.
oldal(async () => {
  const kulcs = urlId();
  await adatok();
  // A kézzel választott méretek újrarajzolás után is megmaradnak (kulcs: szett kulcsa + darab azonosítója).
  const valasztottMeretek = new Map();

  async function rajz() {
    const lista = kulcs ? [await api('szettek/' + encodeURIComponent(kulcs))] : await api('szettek');
    elem('title').textContent = tr(kulcs ? 'Megosztott szett' : 'Szettjeim');
    // Megosztott szettnél a lap címe a szett neve (nem a „Szettjeim”).
    if (kulcs) document.title = lista[0].Nev + ' | Wornwell';
    const hely = elem('looks');
    hely.replaceChildren();
    for (const s of lista) hely.append(szettKartya(s));
    if (!lista.length) hely.append(link('Első szettem összeállítása →', '/deck.html'));
  }

  // Egy szett kártyája: balra a baba, jobbra az adatok, a gombok és a méretválasztók.
  function szettKartya(s) {
    const darabok = JSON.parse(s.Darabok);
    const kartya = uj('article', undefined, 'look');
    const babaHely = uj('div', undefined, 'set-preview');
    const info = uj('section');

    // Ki mentette, a szett neve, a mentéskori összár, a színek, a darabok és az értékelés.
    const mentettAr = darabok.reduce((sum, d) => sum + d.ar, 0);
    info.append(uj('small', s.Felhasznalonev), uj('h2', s.Nev), uj('h3', forint(mentettAr)), uj('p', 'Mentéskori összár'));
    const szinek = uj('div', undefined, 'choices');
    for (const szin of new Set(darabok.map(d => d.szin))) szinek.append(swatch(szin));
    const nevek = darabok.map(d => tr(d.nev)).join(' · ');
    const ertekeles = s.Szavazat
      ? '★ ' + Number(s.Atlag).toFixed(1) + ' / 5 · ' + s.Szavazat + ' ' + tr('értékelés')
      : 'Még nincs értékelés.';
    info.append(szinek, uj('p', nevek), uj('p', ertekeles));

    // Gombok: a saját szettnél „Ma ezt viselem” és naptár, mindenkinél linkmásolás.
    const muveletek = uj('div', undefined, 'look-actions');
    if (fiok.id === s.Tulaj) {
      const viselem = gomb(tr('Ma ezt viselem'), vedett(async () => {
        await api('naplo/' + MA, 'PUT', { darabok: darabok.map(d => ({ id: d.id, hely: d.hely })) });
        uzenet(tr('Elmentve a naptáradba.'));
      }));
      const tervez = link(tr('Betervezem a naptárba') + ' →', '/naptar.html');
      tervez.classList.add('look-plan');
      muveletek.append(viselem, tervez);
    }
    const url = location.origin + '/szettek.html?id=' + s.Kulcs;
    const masol = gomb('Link másolása', async () => {
      try {
        await navigator.clipboard.writeText(url);
        uzenet('Link másolva.');
      } catch {
        // Ha a vágólap nem érhető el, a link egy kijelölt mezőbe kerül, onnan kézzel másolható.
        const mezo = info.querySelector('.link-mezo') ?? info.appendChild(uj('input', undefined, 'link-mezo'));
        mezo.readOnly = true;
        mezo.value = url;
        mezo.select();
      }
    });
    masol.className = 'secondary';
    muveletek.append(masol);
    info.append(muveletek);

    // Más szettjét csillagokkal lehet értékelni.
    if (fiok.id !== s.Tulaj) {
      info.append(csillagok(Number(s.SajatPont) || 0, async pont => {
        await api('szettek/' + s.Kulcs + '/pont', 'POST', { pont });
        await rajz();
      }));
    }

    // Darabonként egy méretválasztó. Ami már nem kapható, annál csak egy felirat jelenik meg.
    const valasztok = [];
    let hianyos = false;
    for (const d of darabok) {
      const cimke = uj('label', d.nev);
      // A darab kapható változatai ugyanabban a színben. Ha a termék megszűnt, a hasonló stílusúak közül.
      const eredeti = termekek.find(t => t.TermekID === d.id);
      const jeloltek = eredeti ? variantsOf(eredeti) : termekek.filter(t => d.stilus && t.Stilus === d.stilus);
      const valtozatok = jeloltek.filter(t => t.Szin === d.szin && t.Keszleten > 0 && offersFor(t).length);
      if (!valtozatok.length) {
        hianyos = true;
        cimke.append(uj('small', tr('Már nem elérhető')));
        info.append(cimke);
        continue;
      }

      const valaszto = uj('select');
      valaszto.add(new Option(tr('Méret kiválasztása'), ''));
      // Méretenként egy sor (az első ilyen változat), méret szerint sorba rendezve.
      const meretenkent = valtozatok
        .filter((v, i) => valtozatok.findIndex(x => x.Meret === v.Meret) === i)
        .sort((a, b) => sizeOrder(a.Meret, b.Meret));
      for (const v of meretenkent) valaszto.add(new Option(v.Meret + ' · ' + forint(ajanlat(v).Ar), v.TermekID));

      // Előre kijelölve: a mentett méret, ha belefér a profilban megadott méreteidbe, különben az első, ami belefér.
      const illo = valtozatok.find(t => matchesSize(t) && t.Meret === d.meret) || valtozatok.find(matchesSize);
      if (illo) valaszto.value = String(valtozatok.find(v => v.Meret === illo.Meret).TermekID);
      // A korábban kézzel választott méret elsőbbséget kap.
      const meretKulcs = s.Kulcs + '-' + d.id;
      if (valtozatok.some(t => String(t.TermekID) === valasztottMeretek.get(meretKulcs))) {
        valaszto.value = valasztottMeretek.get(meretKulcs);
      }
      valaszto.onchange = () => {
        valasztottMeretek.set(meretKulcs, valaszto.value);
        osszegFrissites();
      };
      valaszto.dataset.piece = d.id;
      valasztok.push(valaszto);
      cimke.append(valaszto);
      info.append(cimke);
    }

    // Az összár és a kosár gomb a kiválasztott méretek szerint frissül.
    const osszeg = uj('p', undefined, 'set-total');
    osszeg.setAttribute('aria-live', 'polite');
    const kosarGomb = gomb(tr(hianyos ? 'Elérhető darabok a kosárba' : 'Teljes szett a kosárba'), vedett(async () => {
      // Előbb egy másolatba gyűjtjük a darabokat, így hiba esetén a kosár változatlan marad.
      const ujKosar = kosar.map(x => ({ ...x }));
      for (const valaszto of valasztok) {
        const t = termekek.find(x => x.TermekID === Number(valaszto.value));
        if (!t) {
          valaszto.focus();
          throw new Error(tr('Méret kiválasztása'));
        }
        addLine(t, ajanlat(t), ujKosar);
      }
      kosar = ujKosar;
      kosarMentes();
      await kosarNyit();
    }));

    function osszegFrissites() {
      const kivalasztott = valasztok.map(v => termekek.find(t => String(t.TermekID) === v.value));
      // A babán a kiválasztott méretű változat látszik, a többi darab a mentett formájában.
      const viselt = darabok.map(d => {
        const t = kivalasztott.find((v, i) => v && valasztok[i].dataset.piece === String(d.id));
        return t ? { ...d, meret: t.Meret, kep: t.Kep, tipus: t.Tipus } : d;
      });
      babaHely.replaceChildren(baba(viselt));
      kosarGomb.disabled = !kivalasztott.length || kivalasztott.some(t => !t);
      const ar = kivalasztott.reduce((sum, t) => sum + (t ? Number(ajanlat(t).Ar) : 0), 0);
      osszeg.textContent = tr('Jelenlegi összár') + ' · ' + forint(ar);
    }

    info.append(osszeg, kosarGomb);
    osszegFrissites();
    kartya.append(babaHely, info);
    return kartya;
  }

  await rajz();
});
