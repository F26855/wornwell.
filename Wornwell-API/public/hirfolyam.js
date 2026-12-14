// Hírfolyam: a barátok és a saját szettjeid, kedveléssel és hozzászólásokkal.
oldal(async () => {
  const feed = elem('feed'), tobb = elem('tobbFeed');
  let elotte = null;
  // A próbababák csak akkor rajzolódnak ki, amikor a bejegyzés a képernyőre ér (a ráhajlítás drága).
  const figyelo = new IntersectionObserver(bejegyzesek => {
    for (const b of bejegyzesek) {
      if (!b.isIntersecting) continue;
      figyelo.unobserve(b.target);
      const ds = b.target._darabok;
      kivagasokBetoltese(ds).catch(() => {}).then(() => b.target.replaceChildren(baba(ds)));
    }
  }, { rootMargin: '300px' });

  function komment(c, s, ul, szamlalo) {
    const li = uj('li', undefined, 'komment');
    const szoveg = uj('div');
    szoveg.append(uj('strong', c.Felhasznalonev), uj('span', c.Szoveg), uj('small', mikor(c.Datum)));
    li.append(avatarKep(c.Ki, c.Felhasznalonev), szoveg);
    if (c.Ki === fiok.id || s.Tulaj === fiok.id) {
      const torol = ikonGomb('zar', tr('Hozzászólás törlése'), vedett(async () => {
        await api('kommentek/' + c.ID, 'DELETE');
        s.kommentek = s.kommentek.filter(x => x !== c);
        li.remove(); szamlalo();
      }));
      torol.className = 'icon-btn komment-torol';
      li.append(torol);
    }
    ul.append(li);
  }

  function bejegyzes(s) {
    const ds = JSON.parse(s.Darabok);
    const c = uj('article', undefined, 'feed-post');
    c.id = 'szett-' + s.Kulcs;
    const fej = uj('header', undefined, 'feed-fej');
    const kiNeve = s.Tulaj === fiok.id ? s.Felhasznalonev + ' (' + tr('te') + ')' : s.Felhasznalonev;
    const ki = uj('div');
    ki.append(uj('strong', kiNeve), uj('small', mikor(s.Letrehozva)));
    const nyit = link(tr('Megnyitás') + ' →', '/szettek.html?id=' + s.Kulcs);
    nyit.classList.add('feed-nyit');
    fej.append(avatarKep(s.Tulaj, s.Felhasznalonev), ki, nyit);
    // A babát a figyelő csak akkor rajzolja ki, amikor a bejegyzés a képernyőre ér.
    const babaHely = uj('div', undefined, 'feed-baba');
    babaHely._darabok = ds;
    figyelo.observe(babaHely);
    const info = uj('div', undefined, 'feed-info');
    info.append(uj('h2', s.Nev), uj('p', ds.map(d => tr(d.nev)).join(' · '), 'halvany'));
    const szinek = uj('div', undefined, 'choices');
    for (const sz of new Set(ds.map(d => d.szin))) szinek.append(swatch(sz));
    info.append(szinek);

    const muvelet = uj('div', undefined, 'feed-muvelet');
    const like = gomb('', vedett(async () => {
      like.disabled = true;
      try {
        const r = await api('szettek/' + s.Kulcs + '/kedveles', 'POST', { kedvelem: !s.Kedvelem });
        s.Kedvelem = r.kedvelem;
        s.Kedveles = r.kedveles;
        likeRajz(true);
        // Kedveléskor a szív kitelik, és kis szívszínű részecskék pattannak ki a gombból.
        if (r.kedvelem) reszecskek(like, ['var(--sziv)']);
      } finally {
        like.disabled = false;
      }
    }));
    like.className = 'like-gomb';
    const likeRajz = animal => {
      const tartalom = [ikon(s.Kedvelem ? 'sziv-tele' : 'sziv'), ' ' + s.Kedveles];
      if (animal) szovegCsere(like, tartalom);
      else like.replaceChildren(...tartalom);
      like.setAttribute('aria-pressed', String(s.Kedvelem));
      like.setAttribute('aria-label', tr('Kedvelés') + ' (' + s.Kedveles + ')');
    };
    likeRajz(false);
    const kommentSzam = uj('span', '', 'halvany');
    const szamlalo = () => kommentSzam.replaceChildren(ikon('uzenet'), ' ' + s.kommentek.length);
    szamlalo();
    muvelet.append(like, kommentSzam);

    const ul = uj('ul', undefined, 'kommentek');
    for (const k of s.kommentek) komment(k, s, ul, szamlalo);
    const urlap = uj('form', undefined, 'komment-urlap');
    const mezo = uj('input');
    mezo.name = 'szoveg';
    mezo.maxLength = 500;
    mezo.required = true;
    mezo.placeholder = tr('Írj hozzászólást…');
    mezo.setAttribute('aria-label', tr('Hozzászólás'));
    const kuld = uj('button', tr('Küldés'));
    urlap.append(mezo, kuld);
    urlap.onsubmit = vedett(async e => {
      e.preventDefault(); kuld.disabled = true;
      try {
        const k = await api('szettek/' + s.Kulcs + '/kommentek', 'POST', { szoveg: mezo.value });
        s.kommentek.push(k); komment(k, s, ul, szamlalo); szamlalo(); mezo.value = '';
      } finally { kuld.disabled = false; }
    });
    info.append(muvelet, ul, urlap);
    c.append(fej, babaHely, info);
    return c;
  }

  async function betolt() {
    tobb.disabled = true;
    try {
      const lista = await api('hirfolyam' + (elotte ? '?elotte=' + elotte : ''));
      for (const s of lista) feed.append(bejegyzes(s));
      if (lista.length) elotte = lista.at(-1).ID;
      tobb.hidden = lista.length < 12;
      if (!feed.children.length) {
        const ures = uj('div', undefined, 'ures feed-ures');
        ures.append(uj('p', tr('Még nincs mit mutatni.')), link(tr('Barát jelölése') + ' →', '/baratok.html'), link(tr('Első szettem összeállítása') + ' →', '/deck.html'));
        feed.append(ures);
      }
    } finally { tobb.disabled = false; }
  }
  tobb.onclick = vedett(betolt);
  await betolt();
  // Értesítésből (#szett-…) érkezve a szett régebbi is lehet: addig töltünk, amíg elő nem kerül (legfeljebb 10 oldalt).
  async function ugras() {
    if (!location.hash.startsWith('#szett-')) return;
    const cel = location.hash.slice(1);
    for (let i = 0; i < 10 && !document.getElementById(cel) && !tobb.hidden; i++) await betolt();
    document.getElementById(cel)?.scrollIntoView({ block: 'start' });
  }
  addEventListener('hashchange', vedett(ugras));
  await ugras();
});
