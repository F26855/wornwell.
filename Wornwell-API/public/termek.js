// Termékoldal: középen a nagy kép (a bal felső sarokban a színváltozatok), alatta a név, az útvonal és a méretek
// az árukkal, jobbra a fülekkel váltható panel (részletek, illeszkedés, értékelések, mentés).
// Egy méretre kattintva felugrik a méretlap: Vásárlás (ár és Kosárba gomb) és Ajánlatot teszek (az előző eladással).
// A szín és a méret helyben vált, újratöltés nélkül (az URL is követi).
oldal(async () => {
  await adatok();
  let t = termekek.find(v => v.TermekID === Number(urlId()));
  if (!t) throw new Error(tr('Ez a termék már nem elérhető.'));
  const variants = variantsOf(t);
  const ertekeles = reviewsSection(() => t);
  let ful = 'reszletek';     // a panel látható füle
  let panelNyitva = true;    // a panelt a nyíl gomb becsukja és kinyitja
  let lapFul = 'vasarlas';   // a méretlap füle: 'vasarlas' vagy 'licit' (árajánlat)
  let lapUzenet = '';        // visszajelzés a méretlap alján

  // A változatok kiegészítő adatai (leírás, cikkszám, előző eladás, árajánlatok, érkezés) változatonként.
  const reszletek = new Map();
  async function reszletBetoltes(v) {
    reszletek.set(v.TermekID, await api('termekek/' + v.TermekID + '/reszletek'));
  }
  await reszletBetoltes(t);

  // A jobb oldali panel: a fülek a tartalmát cserélik.
  const panel = uj('aside', undefined, 'termek-panel');
  panel.id = 'termekPanel';
  panel.setAttribute('role', 'tabpanel');

  // A méretlap egy felugró ablak; a háttérre kattintva is bezárul.
  const lap = uj('dialog', undefined, 'meret-lap');
  lap.setAttribute('aria-label', tr('Méretek és ajánlatok'));
  lap.addEventListener('click', e => {
    if (e.target === lap) lap.close();
  });
  document.body.append(lap);

  // Az aktuális szín változatai méret szerint sorban (méretenként egy).
  function szinMeretei() {
    const azonosSzin = variants.filter(v => v.Szin === t.Szin);
    const meretNevek = [...new Set(azonosSzin.map(v => v.Meret))].sort(sizeOrder);
    return meretNevek.map(m => (t.Meret === m ? t : azonosSzin.find(v => v.Meret === m)));
  }

  function rajz() {
    document.title = tr(t.Cim) + ' | Wornwell';
    // A színpad: fehér alapon a nagy kép, a sarokban a színek.
    const kep = uj('div', undefined, 'szinpad-kep');
    const foKep = safeImage(t);
    foKep.loading = 'eager';
    kep.append(foKep);
    const jel = keszletJel(t);
    if (jel) kep.append(jel);
    const szinek = szinKepek();
    if (szinek) kep.append(szinek);
    // Alatta egy sávban: a név és az útvonal, a méretek, a panel fülei.
    const sav = uj('div', undefined, 'szinpad-sav');
    sav.append(nevResz(), meretResz(), fulSor());
    const szinpad = uj('section', undefined, 'szinpad');
    szinpad.append(kep, sav);
    elem('reszlet').replaceChildren(szinpad, panel);
    panelValtas();
    teljesSzett(t, elem('teljesSzett'));
  }

  // Színenként egy kis kép. Az új színben ugyanaz a méret jön, ha nincs, a hozzád illő, különben az első.
  function szinKepek() {
    const szinek = [...new Set(variants.map(v => v.Szin))];
    if (szinek.length < 2) return null;
    const doboz = uj('div', undefined, 'szin-kepek');
    doboz.setAttribute('role', 'group');
    doboz.setAttribute('aria-label', tr('Szín'));
    for (const szin of szinek) {
      const valtozatok = variants.filter(v => v.Szin === szin);
      const v = valtozatok.find(x => x.Meret === t.Meret) || valtozatok.find(matchesSize) || valtozatok[0];
      const b = gomb('', () => valt(v));
      b.className = 'szin-kep';
      b.title = tr(szin);
      b.setAttribute('aria-label', tr(szin));
      b.setAttribute('aria-pressed', String(szin === t.Szin));
      b.append(safeImage(v));
      doboz.append(b);
    }
    return doboz;
  }

  // Bal oldalt: a név és alatta az útvonal (bolt / kollekció / márka / ruhacsoport / típus és szín).
  function nevResz() {
    const doboz = uj('div', undefined, 'termek-nev');
    doboz.append(uj('h1', t.Cim));
    const utvonal = uj('nav', undefined, 'utvonal');
    utvonal.setAttribute('aria-label', tr('Útvonal'));
    utvonal.append(link(tr('Bolt'), '/bolt.html'));
    if (t.StilusCsoport) utvonal.append(link(tr(t.StilusCsoport), '/bolt.html?kollekcio=' + encodeURIComponent(t.StilusCsoport)));
    if (t.Marka) utvonal.append(link(t.Marka, '/bolt.html?marka=' + encodeURIComponent(t.Marka)));
    utvonal.append(link(tr(CSOPORT_NEVEK[ruhaCsoport(t)]), '/bolt.html?csoport=' + ruhaCsoport(t)));
    utvonal.append(uj('span', tr(t.Tipus) + ' · ' + tr(t.Szin)));
    doboz.append(utvonal);
    return doboz;
  }

  // Középen a méretek; egy méretre kattintva a méretlap nyílik meg.
  function meretResz() {
    const doboz = uj('div', undefined, 'meret-valaszto');
    doboz.append(uj('small', tr('Válassz méretet')), meretGombok(lapNyit));
    return doboz;
  }
  // Méretenként egy gomb, alatta az ár (vagy hogy elfogyott). A te méreted egy pöttyöt kap.
  function meretGombok(kattintas) {
    const sor = uj('div', undefined, 'meret-gombok');
    for (const v of szinMeretei()) {
      const ar = v.Keszleten < 1 ? tr('Elfogyott') : forint(eladasiAr(v));
      const b = gomb('', () => kattintas(v));
      b.className = 'meret-gomb';
      b.append(uj('strong', v.Meret), uj('small', ar));
      b.setAttribute('aria-pressed', String(v === t));
      b.setAttribute('aria-label', v.Meret + ', ' + ar);
      if (v.Keszleten < 1) b.classList.add('elfogyott');
      if (vanMeretem() && matchesSize(v)) {
        b.classList.add('sajat-meret');
        b.title = tr('A te méreted');
      }
      sor.append(b);
    }
    return sor;
  }

  // Jobbra a panel fülei és a panelt becsukó nyíl.
  const FULEK = [['reszletek', 'Részletek'], ['illeszkedes', 'Illeszkedés'], ['ertekelesek', 'Értékelések'], ['mentes', 'Mentés']];
  function fulSor() {
    const sor = uj('div', undefined, 'termek-fulek');
    const fulek = uj('div', undefined, 'fulek');
    fulek.setAttribute('role', 'tablist');
    fulek.setAttribute('aria-label', tr('Termékadatok'));
    for (const [kulcs, nev] of FULEK) {
      const b = gomb(tr(nev), () => {
        ful = kulcs;
        panelNyitva = true;
        simaValtas(panelValtas);
      });
      b.dataset.ful = kulcs;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-controls', 'termekPanel');
      fulek.append(b);
    }
    const nyil = gomb('', () => {
      panelNyitva = !panelNyitva;
      simaValtas(panelValtas);
    });
    nyil.className = 'icon-btn panel-nyil';
    nyil.setAttribute('aria-controls', 'termekPanel');
    nyil.append(uj('span', undefined, 'nyil-jel'));
    sor.append(fulek, nyil);
    return sor;
  }

  // Fülváltáskor csak ez fut: a fülek jelölése, a nyíl állapota és a panel tartalma.
  function panelValtas() {
    for (const b of document.querySelectorAll('.termek-fulek [role=tab]')) {
      b.setAttribute('aria-selected', String(panelNyitva && b.dataset.ful === ful));
    }
    const nyil = document.querySelector('.panel-nyil');
    nyil.setAttribute('aria-expanded', String(panelNyitva));
    nyil.setAttribute('aria-label', tr(panelNyitva ? 'Panel elrejtése' : 'Panel megjelenítése'));
    elem('reszlet').classList.toggle('panel-zarva', !panelNyitva);
    panel.hidden = !panelNyitva;
    panel.setAttribute('aria-label', tr(FULEK.find(f => f[0] === ful)[1]));
    if (ful === 'reszletek') panel.replaceChildren(...reszletekFul());
    if (ful === 'illeszkedes') panel.replaceChildren(...illeszkedesFul());
    if (ful === 'ertekelesek') panel.replaceChildren(ertekeles);
    if (ful === 'mentes') panel.replaceChildren(...mentesFul());
  }

  // Részletek: a leírás (ha van), a termék adatai és két sor más termék.
  function reszletekFul() {
    const adat = reszletek.get(t.TermekID) || {};
    const elemek = [uj('h2', tr('Részletek'))];
    if (adat.leiras) elemek.push(uj('p', adat.leiras, 'termek-leiras'));
    const lista = uj('dl', undefined, 'termek-adatok');
    const sor = (nev, ertek, osztaly) => {
      if (ertek) lista.append(uj('dt', tr(nev)), uj('dd', ertek, osztaly));
    };
    sor('Márka', t.Marka);
    sor('Típus', tr(t.Tipus));
    sor('Szín', tr(t.Szin));
    sor('Minta', tr(t.MintaTipus));
    sor('Kollekció', tr(t.StilusCsoport));
    sor('Méret', t.Meret);
    sor('Cikkszám', adat.sku, 'kod');
    elemek.push(lista);
    const markaja = t.Marka ? hasonlok(v => v.Marka === t.Marka && v.StilusCsoport === t.StilusCsoport) : [];
    if (markaja.length) elemek.push(korhinta(tr('Ugyanettől a márkától') + ': ' + t.Marka, markaja));
    const tipusa = hasonlok(v => v.Tipus === t.Tipus, markaja);
    if (tipusa.length) elemek.push(korhinta(tr('Hasonló darabok'), tipusa));
    return elemek;
  }
  // Más modellek a feltétellel: modellenként egy készleten lévő darab, legfeljebb 12.
  // A keresés a termék helyéről indul körbe, így minden termékoldalon más darabok jönnek.
  function hasonlok(feltetel, kihagyott = []) {
    const latott = new Set([modelKey(t), ...kihagyott.map(modelKey)]);
    const nem = termekNeme(t);
    const lista = [];
    const kezdet = termekek.indexOf(t);
    for (let i = 1; i < termekek.length && lista.length < 12; i++) {
      const v = termekek[(kezdet + i) % termekek.length];
      if (latott.has(modelKey(v)) || v.Keszleten < 1 || !ajanlhato(v)) continue;
      if (gyerek(v) !== gyerek(t) || (nem && termekNeme(v) && termekNeme(v) !== nem) || !feltetel(v)) continue;
      latott.add(modelKey(v));
      lista.push(v);
    }
    return lista;
  }
  // Vízszintesen görgethető kis termékkártyák.
  function korhinta(cim, lista) {
    const doboz = uj('section', undefined, 'korhinta');
    const sor = uj('div', undefined, 'korhinta-sor');
    for (const v of lista) {
      const a = link('', '/termek.html?id=' + v.TermekID);
      a.append(safeImage(v), uj('span', v.Cim), uj('b', forint(eladasiAr(v))));
      sor.append(a);
    }
    doboz.append(uj('h3', cim), sor);
    return doboz;
  }

  // Illeszkedés: a megadott méreteid ebben a ruhacsoportban, és hogy az egyes méretek hogyan állnak a próbababádon.
  function illeszkedesFul() {
    const elemek = [uj('h2', tr('Illeszkedés'))];
    const csoport = meretCsoport(t.Tipus);
    const sajat = meretek[csoport] || [];
    if (csoport) {
      const p = uj('p', undefined, 'halvany');
      if (sajat.length) p.textContent = tr('A méreteid') + ' (' + tr(MERET_CSOPORTOK[csoport].nev) + '): ' + sajat.join(', ');
      else p.textContent = tr('Ebben a ruhacsoportban még nem adtad meg a méreteidet.');
      elemek.push(p, link(tr('Méreteim megadása') + ' →', '/profil.html#meretPanel'));
    }
    const lista = uj('ul', undefined, 'illeszkedes-lista');
    for (const v of szinMeretei()) {
      const fit = illeszkedes(v.Meret);
      if (!fit) continue;
      const li = uj('li');
      li.append(uj('strong', v.Meret), uj('span', tr(fit.szoveg), 'illeszkedes ' + fit.osztaly));
      if (sajat.includes(v.Meret)) li.append(uj('small', tr('A te méreted')));
      lista.append(li);
    }
    if (lista.children.length) {
      elemek.push(uj('h3', tr('A próbababádon')), lista);
      elemek.push(uj('p', tr('A próbababád alkatához mérve. Az alkatot a profilodban vagy a Set Deck oldalon állíthatod.'), 'halvany'));
    } else {
      elemek.push(uj('p', tr('Ennél a méretezésnél nincs illeszkedési becslés.'), 'halvany'));
    }
    return elemek;
  }

  // Mentés: kedvencnek jelölés (ár- és készletfigyelés) és a saját ruhák közé tétel (Set Deck).
  function mentesFul() {
    const kedvenc = uj('div', undefined, 'mentes-sor');
    const kedvencSzoveg = uj('div');
    kedvencSzoveg.append(uj('strong', tr('Kedvenc')), uj('p', tr('Figyeljük az árát és a készletét: szólunk, ha olcsóbb lesz, vagy ha újra kapható.'), 'halvany'));
    kedvenc.append(kedvencSzoveg, listaGomb(t, 'kedvenc'));
    const sajat = uj('div', undefined, 'mentes-sor');
    const sajatSzoveg = uj('div');
    sajatSzoveg.append(uj('strong', tr('Saját ruháim')), uj('p', tr('Ha már megvan, a Set Deck próbababáján is felpróbálhatod a többi ruháddal.'), 'halvany'));
    sajat.append(sajatSzoveg, listaGomb(t, 'sajat'));
    return [uj('h2', tr('Mentés')), kedvenc, sajat];
  }

  // ---- Méretlap ----
  // Megnyitás egy méretre: az oldal erre a változatra vált, a lap a Vásárlás füllel nyílik.
  async function lapNyit(v) {
    lapFul = 'vasarlas';
    lapUzenet = '';
    await valt(v, false);
    lapRajz();
    if (!lap.open) lap.showModal();
    lap.querySelector('.meret-gombok [aria-pressed=true]')?.focus();
  }
  // Méretváltás a lapon: a mögötte lévő oldal is erre a változatra vált (átmenet nélkül, mert a lap takarja).
  async function lapMeret(v, fokusz) {
    if (!v) return;
    lapUzenet = '';
    await valt(v, false);
    lapRajz(fokusz);
  }

  function lapRajz(fokusz) {
    // Fejléc: a termék neve, alatta a ruhacsoport és a szín, mellette a bezáró gomb.
    const fej = uj('div', undefined, 'meret-lap-fej');
    const cim = uj('div');
    cim.append(uj('h2', t.Cim), uj('small', tr(CSOPORT_NEVEK[ruhaCsoport(t)]) + ' · ' + tr(t.Szin)));
    const zar = ikonGomb('zar', tr('Bezárás'), () => lap.close());
    fej.append(cim, zar);
    // A méretek a két nyíllal: az előző és a következő méretre lépnek.
    const meretLista = szinMeretei();
    const hol = meretLista.indexOf(t);
    const elozo = ikonGomb('balra', tr('Előző méret'), () => lapMeret(meretLista[hol - 1], '.lap-elozo'));
    elozo.className = 'icon-btn lap-elozo';
    elozo.disabled = hol <= 0;
    const kovetkezo = ikonGomb('jobbra', tr('Következő méret'), () => lapMeret(meretLista[hol + 1], '.lap-kovetkezo'));
    kovetkezo.className = 'icon-btn lap-kovetkezo';
    kovetkezo.disabled = hol >= meretLista.length - 1;
    const sor = uj('div', undefined, 'meret-lap-sor');
    sor.append(elozo, meretGombok(v => lapMeret(v, '.meret-gombok [aria-pressed=true]')), kovetkezo);
    // Fülek: Vásárlás és Ajánlatot teszek (árajánlat).
    const fulek = uj('div', undefined, 'fulek');
    fulek.setAttribute('role', 'tablist');
    for (const [kulcs, nev] of [['vasarlas', 'Vásárlás'], ['licit', 'Ajánlatot teszek']]) {
      const b = gomb(tr(nev), () => {
        lapFul = kulcs;
        lapUzenet = '';
        lapRajz('[role=tab][aria-selected=true]');
      });
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(lapFul === kulcs));
      fulek.append(b);
    }
    const allapot = uj('p', lapUzenet, 'lap-allapot');
    allapot.setAttribute('role', 'status');
    const belso = uj('div', undefined, 'meret-lap-belso');
    belso.append(fej, sor, fulek, lapFul === 'vasarlas' ? vasarlasResz() : licitResz(), allapot);
    lap.replaceChildren(belso);
    // Újrarajzolás után a fókusz visszakerül (a letiltott nyíl helyett a kijelölt méretre).
    if (fokusz) {
      const cel = lap.querySelector(fokusz + ':not(:disabled)') || lap.querySelector('.meret-gombok [aria-pressed=true]');
      cel?.focus();
    }
  }
  // Visszajelzés a lap alján; a következő újrarajzoláskor is megmarad.
  function lapJelzes(szoveg) {
    lapUzenet = szoveg;
    lap.querySelector('.lap-allapot').textContent = szoveg;
  }

  // „Vásárlás”: balra az ár és hogy melyik nap érkezne meg, jobbra a Kosárba gomb.
  function vasarlasResz() {
    const doboz = uj('div', undefined, 'lap-tartalom');
    if (t.Keszleten < 1) {
      const elfogyott = uj('div', undefined, 'keszlet-figyelmeztetes elfogyott');
      elfogyott.append(uj('span', tr('Ebből a méretből elfogyott. Jelöld kedvencnek, és szólunk, ha újra kapható.')), listaGomb(t, 'kedvenc'));
      doboz.append(elfogyott);
      return doboz;
    }
    if (t.Keszleten <= KEVES_KESZLET) {
      doboz.append(uj('p', tr('Siess! Ebből a méretből csak ' + t.Keszleten + ' darab maradt.'), 'keszlet-figyelmeztetes keves'));
    }
    const ar = uj('div');
    ar.append(uj('strong', forint(eladasiAr(t))));
    const adat = reszletek.get(t.TermekID);
    if (adat) {
      const nap = datumSzoveg(adat.erkezes, { month: 'long', day: 'numeric', weekday: 'long' });
      ar.append(uj('small', tr('Várható szállítás') + ': ' + nap));
    }
    const kosarba = gomb(tr('Kosárba'), vedett(async () => {
      try {
        addLine(t);
      } catch (e) {
        lapJelzes(e.message);
        return;
      }
      kosarMentes();
      lap.close();
      await kosarNyit();
      uzenet(t.Cim + ' ' + tr('a kosárba került.'));
    }));
    const vasarlas = uj('div', undefined, 'vasarlas');
    vasarlas.append(ar, kosarba);
    doboz.append(vasarlas);
    return doboz;
  }

  // „Ajánlatot teszek”: balra nagyban az előző eladás, jobbra a mostani ár és a legmagasabb ajánlat,
  // alattuk a saját árajánlatod.
  function licitResz() {
    const doboz = uj('div', undefined, 'lap-tartalom');
    const adat = reszletek.get(t.TermekID);
    if (!adat) return doboz;
    // Az előző eladás ára és napja. Ha a modell másik mérete vagy színe kelt el utoljára, azt is kiírjuk.
    const e = adat.elozoEladas;
    const elozo = uj('div', undefined, 'elozo-eladas');
    elozo.append(uj('small', tr('Előző eladás')), uj('strong', e ? forint(e.ar) : '–'));
    if (e) {
      const masik = e.meret !== t.Meret || e.szin !== t.Szin;
      elozo.append(uj('span', (masik ? e.meret + ' · ' + tr(e.szin) + ' · ' : '') + datumSzoveg(e.datum)));
    } else {
      elozo.append(uj('span', tr('Még nem volt eladás.')));
    }
    const statok = uj('div', undefined, 'licit-statok');
    statok.append(elozo);
    const stat = (nev, ertek) => {
      const d = uj('div');
      d.append(uj('small', nev), uj('strong', ertek));
      statok.append(d);
    };
    stat(tr('Mostani ár'), t.Keszleten > 0 ? forint(eladasiAr(t)) : tr('Elfogyott'));
    stat(tr('Legmagasabb ajánlat'), adat.legmagasabbLicit === null ? '–' : forint(adat.legmagasabbLicit));
    // Az árajánlat egész forintban; ha már van ajánlatod, az a kezdőérték.
    const licitUrlap = uj('form', undefined, 'licit-urlap');
    const mezo = uj('input');
    mezo.type = 'number';
    mezo.min = '1';
    mezo.step = '1';
    mezo.required = true;
    mezo.inputMode = 'numeric';
    if (adat.sajatLicit) mezo.value = String(adat.sajatLicit);
    const cimke = uj('label', tr('Mennyit adnál érte? (Ft)'));
    cimke.append(mezo);
    const kuld = uj('button', tr(adat.sajatLicit ? 'Ajánlat módosítása' : 'Ajánlat'));
    kuld.type = 'submit';
    licitUrlap.append(cimke, kuld);
    licitUrlap.addEventListener('submit', async e => {
      e.preventDefault();
      kuld.disabled = true;
      try {
        const valasz = await api('termekek/' + t.TermekID + '/licit', 'PUT', { ar: Number(mezo.value) });
        await reszletBetoltes(t);
        lapUzenet = valasz.message;
        lapRajz();
      } catch (err) {
        lapJelzes(err.message);
        kuld.disabled = false;
      }
    });
    doboz.append(statok, licitUrlap, uj('p', tr('Szólunk, ha ennyiért vagy olcsóbban megveheted.'), 'halvany'));
    // A már leadott ajánlat visszavonható.
    if (adat.sajatLicit) {
      const vissza = gomb(tr('Visszavonás'), async () => {
        vissza.disabled = true;
        try {
          const valasz = await api('termekek/' + t.TermekID + '/licit', 'DELETE');
          await reszletBetoltes(t);
          lapUzenet = valasz.message;
          lapRajz();
        } catch (err) {
          lapJelzes(err.message);
          vissza.disabled = false;
        }
      });
      vissza.className = 'secondary';
      const sajat = uj('div', undefined, 'licit-sajat');
      sajat.append(uj('span', tr('Az ajánlatod') + ': ' + forint(adat.sajatLicit)), vissza);
      doboz.append(sajat);
    }
    return doboz;
  }

  // Másik szín vagy méret: előbb betöltjük a kiegészítő adatait, aztán az URL frissül, és az oldal újrarajzolódik
  // (a méretlap mögött átmenet nélkül).
  async function valt(v, atmenettel = true) {
    if (v === t) return;
    if (!reszletek.has(v.TermekID)) await reszletBetoltes(v).catch(() => {});
    t = v;
    history.replaceState(null, '', '?id=' + v.TermekID);
    if (atmenettel) await simaValtas(rajz);
    else rajz();
  }

  rajz();
});

// Dátum a felület nyelvén, alapból röviden (pl. 2026. dec. 12.); a mezok mást is kérhet (pl. a hét napját).
function datumSzoveg(d, mezok = { year: 'numeric', month: 'short', day: 'numeric' }) {
  return new Date(d).toLocaleDateString(nyelv === 'hu' ? 'hu-HU' : nyelv, mezok);
}

// Értékelések: átlag, saját értékelés (csak aki nálunk vásárolta a terméket) és a vélemények listája.
// A getT() mindig az éppen látható változatot adja vissza.
function reviewsSection(getT) {
  const box = uj('section', undefined, 'reviews');
  box.setAttribute('aria-labelledby', 'reviewsTitle');
  const title = uj('h2', tr('Értékelések'));
  title.id = 'reviewsTitle';
  const summary = uj('div', undefined, 'reviews-summary');
  summary.setAttribute('aria-live', 'polite');
  const formBox = uj('div', undefined, 'reviews-form');
  const list = uj('div', undefined, 'reviews-list');
  box.append(title, summary, formBox, list);
  const url = () => 'termekek/' + getT().TermekID + '/ertekelesek';
  // n teli és 5 − n üres csillag (ikonok); a pontszámot a képernyőolvasónak az aria-label mondja meg.
  const stars = n => [1, 2, 3, 4, 5].map(i => ikon(i <= n ? 'csillag-tele' : 'csillag'));

  // Az értékelő űrlap: 1–5 csillag és nem kötelező szöveg.
  function drawForm(own, vasarolt) {
    formBox.replaceChildren();
    if (!vasarolt) {
      formBox.append(uj('p', tr('Csak a mi üzletünkben vásárolt termékről írhatsz véleményt.'), 'reviews-note'));
      return;
    }
    let pont = own ? own.pont : 0;
    const picker = uj('div', undefined, 'rating');
    picker.setAttribute('role', 'radiogroup');
    picker.setAttribute('aria-label', tr('Értékelések'));
    const buttons = [];
    const paint = () => buttons.forEach((b, i) => {
      b.classList.toggle('on', i < pont);
      b.setAttribute('aria-checked', String(i + 1 === pont));
      b.replaceChildren(ikon(i < pont ? 'csillag-tele' : 'csillag'));
    });
    for (let i = 1; i <= 5; i++) {
      const b = gomb('', () => {
        pont = i;
        paint();
      });
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-label', i + ' / 5');
      buttons.push(b);
      picker.append(b);
    }
    paint();

    const text = uj('textarea');
    text.maxLength = 1000;
    text.rows = 3;
    text.value = own && own.szoveg ? own.szoveg : '';
    text.placeholder = tr('Írd le a véleményed (nem kötelező)');
    text.setAttribute('aria-label', text.placeholder);
    const msg = uj('small');
    msg.setAttribute('role', 'status');

    const save = gomb(tr(own ? 'Értékelés frissítése' : 'Értékelés mentése'), async () => {
      if (!pont) {
        msg.textContent = tr('Válassz csillagot.');
        return;
      }
      save.disabled = true;
      try {
        await api(url(), 'POST', { pont, szoveg: text.value });
        uzenet(tr('Az értékelés mentve.'));
        await load();
      } catch (e) {
        msg.textContent = e.message;
        save.disabled = false;
      }
    });
    const actions = uj('div', undefined, 'reviews-actions');
    actions.append(save);
    if (own) {
      actions.append(gomb(tr('Értékelés törlése'), async () => {
        try {
          await api(url(), 'DELETE');
          uzenet(tr('Az értékelés törölve.'));
          await load();
        } catch (e) {
          msg.textContent = e.message;
        }
      }));
    }
    actions.append(msg);
    formBox.append(picker, text, actions);
  }

  // Az átlag, az űrlap és a lista kirajzolása a szerver válaszából.
  function draw(d) {
    summary.replaceChildren();
    if (!d.db) {
      summary.append(uj('span', tr('Még nincs értékelés.'), 'reviews-empty'));
    } else {
      const sum = uj('span', String(d.atlag).replace('.', nyelv === 'hu' ? ',' : '.'), 'reviews-avg');
      const st = uj('span', undefined, 'reviews-stars');
      st.append(...stars(Math.round(d.atlag)));
      st.setAttribute('aria-hidden', 'true');
      summary.append(sum, st, uj('small', '(' + d.db + ' ' + tr('értékelés') + ')'));
      summary.setAttribute('aria-label', d.atlag + ' / 5, ' + d.db);
    }
    drawForm(d.ertekelesek.find(r => r.sajat), d.vasarolt);
    list.replaceChildren(...d.ertekelesek.map(r => {
      const a = uj('article');
      const head = uj('div', undefined, 'reviews-head');
      head.append(uj('strong', r.nev + (r.sajat ? ' (' + tr('Te') + ')' : '')), uj('small', datumSzoveg(r.datum)));
      const st = uj('div', undefined, 'reviews-stars');
      st.append(...stars(r.pont));
      st.setAttribute('role', 'img');
      st.setAttribute('aria-label', r.pont + ' / 5');
      a.append(head, st);
      if (r.szoveg) a.append(uj('p', r.szoveg));
      return a;
    }));
  }

  async function load() {
    draw(await api(url()));
  }
  load().catch(e => { summary.textContent = e.message; });
  return box;
}
