// Havi naptár: saját szettek bélyegképpel, barátok kis avatarral; egy napra kattintva tervezhetsz.
oldal(async () => {
  if (!belepesKell()) return;
  elem('naptarOldal').hidden = false;
  await adatok();
  const lang = document.documentElement.lang;
  const honap = napDatum(MA); honap.setDate(1);
  for (let i=0; i<7; i++) elem('hetNapok').append(uj('span',new Date(2024,0,1+i).toLocaleDateString(lang,{weekday:'short'})));

  async function rajz() {
    // A rács hétfővel kezdődik, mindig 6 hét.
    const kezd = new Date(honap); kezd.setDate(1-(honap.getDay()+6)%7);
    const tol = napKulcs(kezd), ig = napPlusz(tol,41);
    const { sajat, baratok } = await naploLetolt(tol,ig);
    elem('honap').textContent = honap.toLocaleDateString(lang,{year:'numeric',month:'long'});
    const racs = elem('naptar'); racs.replaceChildren();
    for (let i=0; i<42; i++) {
      const nap = napPlusz(tol,i), b = sajat.get(nap), napBaratai = baratok.filter(x=>x.Nap===nap);
      const g = gomb('',vedett(() => napDialog(nap,{bejegyzes:b,baratok:napBaratai,kesz:rajz})));
      g.className = 'nap';
      g.classList.toggle('mas-honap',napDatum(nap).getMonth()!==honap.getMonth());
      g.classList.toggle('ma',nap===MA); g.classList.toggle('mult',nap<MA);
      g.append(uj('span',String(napDatum(nap).getDate()),'nap-szam'));
      if (b) { g.append(miniSzett(darabjai(b),3)); if (b.Alkalom) g.append(uj('small',tr(b.Alkalom),'cimke')); }
      if (napBaratai.length) {
        const arcok = uj('span',undefined,'barat-arcok');
        for (const x of napBaratai.slice(0,3)) arcok.append(avatarKep(x.Ki,x.Nev));
        g.append(arcok);
      }
      g.setAttribute('aria-label',napFelirat(nap)+(b ? ' · '+tr('van szett') : '')+(napBaratai.length ? ' · '+napBaratai.map(x=>x.Nev).join(', ') : ''));
      racs.append(g);
    }
    return { sajat, baratok };
  }
  const lapoz = n => vedett(() => { honap.setMonth(honap.getMonth()+n); return simaValtas(rajz); });
  elem('elozo').onclick = lapoz(-1); elem('kovetkezo').onclick = lapoz(1);
  elem('maGomb').onclick = vedett(() => { const m = napDatum(MA); honap.setFullYear(m.getFullYear(),m.getMonth(),1); return simaValtas(rajz); });
  // ?nap=ÉÉÉÉ-HH-NN: a Set Deckből visszatérve az adott hónap és nap nyílik meg.
  const kert = new URLSearchParams(location.search).get('nap');
  if (kert && /^\d{4}-\d{2}-\d{2}$/.test(kert)) { const d = napDatum(kert); honap.setFullYear(d.getFullYear(),d.getMonth(),1); }
  const { sajat } = await rajz();
  if (kert && sajat.has(kert)) uzenet(tr('Elmentve a naptáradba.')+' · '+napFelirat(kert));
});
