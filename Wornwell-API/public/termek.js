// Termékoldal: a szín és a méret helyben vált, újratöltés nélkül (az URL is követi).
oldal(async () => {
  await adatok();
  let t = termekek.find(v => v.TermekID === Number(urlId()));
  if (!t) throw new Error(tr('Ez a termék már nem elérhető.'));
  const shop = shopPage();
  const variants = variantsOf(t);
  let chosen = offerFor(t, shop);
  const ertekeles = reviewsSection(() => t);

  function rajz() {
    // Másik változatra váltva ugyanannak a boltnak az ajánlata marad kiválasztva, ha van ilyen.
    if (chosen && !offersFor(t).includes(chosen)) chosen = offerFor(t, chosen.Bolt) || offerFor(t);
    document.title = tr(t.Cim) + ' | Wornwell';
    const gallery = uj('div', undefined, 'gallery');
    gallery.append(safeImage(t));

    const info = uj('section', undefined, 'buy');
    const vissza = link('← ' + tr('Bolt'), shop ? '/bolt.html?shop=' + encodeURIComponent(shop) : '/bolt.html');
    info.append(vissza, uj('small', t.Marka), uj('h1', t.Cim), uj('p', tr(t.Tipus) + ' · ' + tr(t.Szin)));
    info.append(uj('h3', tr('Szín')), szinGombok(), uj('h3', tr('Méret')), meretGombok());

    // Bolti ajánlatok: ár szerint sorban, kiemelve a legolcsóbb, a leggyorsabb és a legjobbra értékelt.
    const ajanlatok = [...offersFor(t)].sort((a, b) => a.Ar - b.Ar);
    const legolcsobb = ajanlatok[0];
    const leggyorsabb = ajanlatok.filter(a => a.Nap).sort((a, b) => a.Nap - b.Nap || a.Ar - b.Ar)[0];
    const legjobb = ajanlatok.filter(a => a.Pont).sort((a, b) => b.Pont - a.Pont || a.Ar - b.Ar)[0];
    const fej = uj('div', undefined, 'ajanlat-fej');
    const hanyBolt = ajanlatok.length ? ajanlatok.length + ' ' + tr('bolt kínálja') : tr('Jelenleg nincs ajánlat.');
    fej.append(uj('h3', tr('Bolti ajánlatok')), uj('small', hanyBolt));
    const lista = uj('div', undefined, 'ajanlatok');
    lista.setAttribute('role', 'radiogroup');
    lista.setAttribute('aria-label', tr('Bolti ajánlatok'));

    // A kosár gomb a kiválasztott bolt árát mutatja. Elfogyott méretnél le van tiltva.
    const add = gomb('', vedett(async () => {
      addLine(t, chosen);
      kosarMentes();
      await kosarNyit();
      uzenet(t.Cim + ' ' + tr('a kosárba került.'));
    }));
    const gombFelirat = () => {
      if (t.Keszleten < 1) add.textContent = tr('Elfogyott');
      else if (chosen) add.textContent = tr('Kosárba') + ' · ' + forint(chosen.Ar);
      else add.textContent = tr('Kosárba');
      add.disabled = !chosen || t.Keszleten < 1;
      add.classList.toggle('elfogyott', t.Keszleten < 1);
    };

    // Boltonként egy választható sor: logó, név, értékelés, szállítás, ár és címkék.
    const tobbBolt = ajanlatok.length > 1;
    for (const a of ajanlatok) {
      const row = uj('label', undefined, 'ajanlat');
      const r = uj('input');
      r.type = 'radio';
      r.name = 'seller';
      r.checked = a === chosen;
      r.onchange = () => {
        chosen = a;
        for (const x of lista.children) x.classList.toggle('valasztott', x === row);
        gombFelirat();
      };
      row.classList.toggle('valasztott', a === chosen);

      const bolt = uj('div', undefined, 'ajanlat-bolt');
      bolt.append(badge(a));
      const nev = uj('div');
      nev.append(uj('strong', a.Bolt), uj('small', (a.Pont ? '★ ' + a.Pont + ' · ' : '') + delivery(a)));
      bolt.append(nev);

      // A „Leggyorsabb” és a „Legjobb értékelés” címkének csak több bolt között van értelme.
      const cimkek = uj('div', undefined, 'chipek');
      if (a === legolcsobb) cimkek.append(uj('span', tr('Legolcsóbb'), 'cimke olcso'));
      if (a === leggyorsabb && tobbBolt) cimkek.append(uj('span', tr('Leggyorsabb'), 'cimke gyors'));
      if (a === legjobb && tobbBolt) cimkek.append(uj('span', tr('Legjobb értékelés'), 'cimke pont'));
      if (a.Minta && !ajanlatok.every(x => x.Minta)) cimkek.append(uj('span', tr('Mintaajánlat'), 'cimke minta'));

      // Az ár, és ha ez nem a legolcsóbb, mennyivel drágább annál.
      const ar = uj('div', undefined, 'ajanlat-ar');
      ar.append(uj('strong', forint(a.Ar)));
      if (a.Ar - legolcsobb.Ar > 0) ar.append(uj('small', '+' + forint(a.Ar - legolcsobb.Ar)));
      row.append(r, bolt, ar, cimkek);
      if (a.Url) {
        const w = link(tr('Webshop') + ' ↗', a.Url);
        w.className = 'ajanlat-link';
        w.target = '_blank';
        w.rel = 'noopener';
        row.append(w);
      }
      lista.append(row);
    }
    gombFelirat();
    info.append(fej, lista);

    // Készletjelzés: elfogyott, vagy már csak néhány darab van.
    if (t.Keszleten < 1) {
      info.append(uj('p', tr('Ebből a méretből elfogyott. Jelöld kedvencnek ☆, és szólunk, ha újra kapható.'), 'keszlet-figyelmeztetes elfogyott'));
    } else if (t.Keszleten <= KEVES_KESZLET) {
      info.append(uj('p', tr('Siess! Ebből a méretből csak ' + t.Keszleten + ' darab maradt.'), 'keszlet-figyelmeztetes keves'));
    }
    const gombok = uj('div', undefined, 'gombsor');
    gombok.append(add, listaGomb(t, 'sajat'), listaGomb(t, 'kedvenc'));
    info.append(gombok);
    elem('reszlet').replaceChildren(gallery, info, ertekeles);
    teljesSzett(t, elem('teljesSzett'));
  }

  // Színenként egy pötty. Az új színben ugyanaz a méret jön, ha nincs, a hozzád illő, különben az első.
  function szinGombok() {
    const colors = uj('div', undefined, 'choices dots');
    for (const color of new Set(variants.map(v => v.Szin))) {
      const matches = variants.filter(v => v.Szin === color);
      const v = matches.find(x => x.Meret === t.Meret) || matches.find(matchesSize) || matches[0];
      const b = gomb('', () => valt(v));
      b.className = 'dot-button';
      b.title = tr(color);
      b.setAttribute('aria-label', tr(color));
      b.setAttribute('aria-pressed', String(color === t.Szin));
      b.append(swatch(color));
      colors.append(b);
    }
    return colors;
  }

  // Az aktuális szín méretei sorban. A nem hozzád illő és az elfogyott méret súgót kap.
  function meretGombok() {
    const sizes = uj('div', undefined, 'choices');
    const sameColor = variants.filter(v => v.Szin === t.Szin);
    for (const size of [...new Set(sameColor.map(v => v.Meret))].sort(sizeOrder)) {
      const v = t.Meret === size ? t : sameColor.find(x => x.Meret === size);
      const b = gomb(v.Meret, () => valt(v));
      b.className = 'meret-gomb';
      b.setAttribute('aria-pressed', String(v === t));
      if (!matchesSize(v)) b.title = tr('Nem a te méreted');
      if (v.Keszleten < 1) {
        b.classList.add('elfogyott');
        b.title = tr('Elfogyott');
        b.setAttribute('aria-label', v.Meret + ' · ' + tr('Elfogyott'));
      }
      sizes.append(b);
    }
    return sizes;
  }

  // Másik szín vagy méret: az URL frissül, az oldal simán újrarajzolódik.
  function valt(v) {
    if (v === t) return;
    t = v;
    history.replaceState(null, '', '?id=' + v.TermekID + (shop ? '&shop=' + encodeURIComponent(shop) : ''));
    simaValtas(rajz);
  }

  rajz();
});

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
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const date = v => new Date(v).toLocaleDateString(nyelv === 'hu' ? 'hu-HU' : nyelv, { year: 'numeric', month: 'short', day: 'numeric' });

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
    });
    for (let i = 1; i <= 5; i++) {
      const b = gomb('★', () => {
        pont = i;
        paint();
      });
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-label', i + ' ★');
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
      const st = uj('span', stars(Math.round(d.atlag)), 'reviews-stars');
      st.setAttribute('aria-hidden', 'true');
      summary.append(sum, st, uj('small', '(' + d.db + ' ' + tr('értékelés') + ')'));
      summary.setAttribute('aria-label', d.atlag + ' / 5, ' + d.db);
    }
    drawForm(d.ertekelesek.find(r => r.sajat), d.vasarolt);
    list.replaceChildren(...d.ertekelesek.map(r => {
      const a = uj('article');
      const head = uj('div', undefined, 'reviews-head');
      head.append(uj('strong', r.nev + (r.sajat ? ' (' + tr('Te') + ')' : '')), uj('small', date(r.datum)));
      const st = uj('div', stars(r.pont), 'reviews-stars');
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
