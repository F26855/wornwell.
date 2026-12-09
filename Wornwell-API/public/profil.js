// Profil: kattintható profilkép, statisztika, méretek, beállítások, adatok és rendelések egy helyen.
// Idővonal: Feldolgozás alatt → Szállítás alatt → Kézbesítve, a lépések idejével.
const IDOVONAL = ['Feldolgozás alatt','Szállítás alatt','Kézbesítve'];
function idovonal(a) {
  const ol = uj('ol',undefined,'idovonal');
  const most = IDOVONAL.indexOf(a.Statusz);
  IDOVONAL.forEach((nev,i) => {
    const lepes = a.lepesek.find(l => l.statusz === nev);
    const li = uj('li',undefined,i < most ? 'kesz' : i === most ? 'kesz aktualis' : '');
    li.append(uj('span',undefined,'idovonal-pont'),uj('strong',tr(nev)));
    if (lepes && i <= most) li.append(uj('small',new Date(lepes.datum).toLocaleString(document.documentElement.lang,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})));
    ol.append(li);
  });
  return ol;
}
async function rendeleseim() {
  const lista = elem('rendelesLista');
  const [rows, allapotok] = await Promise.all([api('rendelesek'), api('rendelesek/allapot')]);
  lista.replaceChildren();
  if (!rows.length) lista.append(uj('p',tr('Még nincs rendelésed.'),'ures'));
  let id, kartya;
  for (const sor of rows) {
    if (sor.RendelesID !== id) {
      id = sor.RendelesID;
      const a = allapotok.find(x => x.RendelesID === id);
      kartya = uj('article',undefined,'order');
      kartya.append(uj('h3','#'+id+' · '+forint(sor.Vegosszeg)), uj('small',new Date(sor.Datum).toLocaleDateString(document.documentElement.lang)+' · '+tr(sor.Statusz)));
      if (a && IDOVONAL.includes(a.Statusz)) {
        kartya.append(idovonal(a));
        if (a.kovetkezoPerc) kartya.append(uj('p',tr('Szimuláció: a következő lépés kb.')+' '+a.kovetkezoPerc+' '+tr('perc múlva jön.'),'halvany idovonal-tipp'));
      }
      if (a?.Kod) kartya.append(uj('p',tr('Kupon')+' '+a.Kod+' · −'+forint(a.Kedvezmeny),'kupon-sor'));
      lista.append(kartya);
    }
    // A várható szállítás csak a még úton lévő rendelésnél érdekes (a kézbesítettnél vagy lejártnál félrevezető lenne).
    const varhato = sor.Erkezes && !['Kézbesítve','Átvehető','Átvéve','Fizetés lejárt'].includes(sor.Statusz);
    kartya.append(uj('p',sor.Cim+' ('+sor.Meret+') · '+sor.Mennyiseg+' × '+forint(sor.Egysegar)+(sor.Bolt ? ' · '+sor.Bolt : '')+(varhato ? ' · '+tr('Várható szállítás')+' '+new Date(sor.Erkezes).toLocaleDateString(document.documentElement.lang) : '')));
  }
  return rows;
}

function profilKep(frissites) {
  const img = elem('profilKep');
  img.onload = () => { img.hidden = false; elem('monogram').hidden = true; };
  img.onerror = () => { img.hidden = true; elem('monogram').hidden = false; };
  img.src = '/api/profilkep/'+fiok.id+(frissites ? '?v='+Date.now() : '');
}

// A kiválasztott képet 160×160-as JPEG-re vágjuk, és rögtön feltöltjük.
async function kepFeltoltes(file) {
  if (!file || !['image/jpeg','image/png','image/webp'].includes(file.type)) throw new Error(tr('Válassz JPG, PNG vagy WebP képet.'));
  const bitmap = await createImageBitmap(file);
  const c = document.createElement('canvas'); c.width = c.height = 160;
  const side = Math.min(bitmap.width,bitmap.height);
  c.getContext('2d').drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,160,160); bitmap.close();
  await api('profilkep','PUT',{adat:c.toDataURL('image/jpeg',0.85).split(',')[1]});
  profilKep(true);
  const fejlec = elem('fiokLink');
  fejlec.querySelector('img')?.remove();
  const kicsi = foto('/api/profilkep/'+fiok.id+'?v='+Date.now(),''); kicsi.onerror = () => kicsi.remove(); fejlec.append(kicsi);
  uzenet(tr('Profilkép mentve.'));
}

urlap('profil', async data => {
  fiok = await api('auth/profile','PATCH',data);
  elem('nev').textContent = fiok.nev;
  uzenet(tr('Adataidat mentettük.'));
});
urlap('jelszocsere', async data => {
  const valasz = await api('auth/password','PATCH',data);
  elem('jelszocsere').reset();
  uzenet(valasz.message);
});

oldal(async () => {
  if (!belepesKell()) return;
  elem('profilOldal').hidden = false;
  elem('nev').textContent = fiok.nev;
  elem('monogram').textContent = fiok.nev.slice(0,1).toUpperCase();
  elem('adminLink').hidden = !fiok.admin;
  profilKep();
  elem('foto').onchange = vedett(async () => { try { await kepFeltoltes(elem('foto').files[0]); } finally { elem('foto').value = ''; } });
  for (const nev of ['nev','email','telefon','nem']) elem('profil').elements[nev].value = fiok[nev] || '';
  elem('kilepes').onclick = vedett(async () => { await api('auth/logout','POST'); kosarTorles(); location.replace('/'); });

  const nyelvValaszto = elem('nyelvValaszto');
  ['Magyar','English','Deutsch','Français','Español'].forEach((name,i) => nyelvValaszto.add(new Option(name,nyelvek[i])));
  nyelvValaszto.value = nyelv;
  nyelvValaszto.onchange = () => { localStorage.setItem('ww-lang',nyelvValaszto.value); location.reload(); };
  const temaValaszto = elem('temaValaszto');
  // A fejléc témagombja vagy egy másik lap is válthat témát: a választó ilyenkor is a mentett beállítást mutatja.
  const temaJelol = () => { temaValaszto.value = localStorage.getItem('ww-theme') || ''; };
  temaJelol();
  elem('themeToggle')?.addEventListener('click', temaJelol);
  addEventListener('storage', e => { if (e.key === 'ww-theme') temaJelol(); });
  const test = testBeallitas();
  for (const [id,k] of [['profilMagassag','magassag'],['profilAlkat','alkat']]) {
    elem(id).value = test[k];
    elem(id).onchange = () => { test[k] = elem(id).value; testMentes(test); uzenet(tr('Próbababa mentve.')); };
  }
  temaValaszto.onchange = () => { temaValaszto.value ? localStorage.setItem('ww-theme',temaValaszto.value) : localStorage.removeItem('ww-theme'); simaValtas(temaBetolt); };

  // A #rendelesek horgony (fiókmenü) kinyitja a rendeléseket.
  const nyit = () => { if (location.hash === '#rendelesek') { elem('rendelesek').open = true; elem('rendelesek').scrollIntoView(); } };
  addEventListener('hashchange',nyit);

  await adatok();
  sizePanel(elem('meretPanel'));
  const honapElso = MA.slice(0,8)+'01';
  const [rendelesek,szettek,naplo,baratok] = await Promise.all([rendeleseim(),api('szettek'),api('naplo?tol='+honapElso+'&ig='+MA),api('baratok')]);
  const statok = elem('statok');
  for (const [szam,nev] of [[sajatRuhak().length,'saját ruha'],[szettek.length,'mentett szett'],[naplo.length,'nap feljegyezve a hónapban'],[baratok.filter(b=>b.Elfogadva).length,'barát'],[new Set(rendelesek.map(r=>r.RendelesID)).size,'rendelés']]) {
    const s = uj('div'); s.append(uj('strong',String(szam)),uj('span',tr(nev))); statok.append(s);
  }
  nyit();
  // Nyitott rendeléslistánál félpercenként frissül, így látszik, ahogy a szimulált rendelés halad.
  setInterval(() => { if (elem('rendelesek').open && !document.hidden) rendeleseim().catch(() => {}); }, 20000);
  const ujRendeles = new URLSearchParams(location.search).get('rendeles');
  if (ujRendeles) { elem('rendelesek').open = true; uzenet(tr('A rendelésedet rögzítettük.')+' #'+ujRendeles); }
  // Kártyás (Stripe) fizetésből visszatérve: a fizetés állapota; sikeres fizetésnél a kifizetett tételek kikerülnek
  // a kosárból. A paramétert utána levesszük, így újratöltéskor nem fut le még egyszer.
  const fizetesiKulcs = new URLSearchParams(location.search).get('fizetes');
  if (fizetesiKulcs) await vedett(async () => {
    history.replaceState(null, '', location.pathname + location.hash);
    const { allapot } = await api('fizetes/' + encodeURIComponent(fizetesiKulcs));
    if (allapot !== 'paid') return uzenet(tr(allapot === 'pending' ? 'Fizetésre vár' : 'Fizetés lejárt'), allapot !== 'pending');
    kosarbolKivesz(JSON.parse(sessionStorage.getItem('ww-fizetes'))?.tetelek);
    sessionStorage.removeItem('ww-fizetes');
    elem('rendelesek').open = true; await rendeleseim();
    uzenet(tr('Sikeres fizetés. A rendelésedet rögzítettük.'));
  })();
});
