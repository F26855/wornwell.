// Kezdőlap: vendégnek bemutató, belépve a mai szett, a heted és a barátaid.
function vendegOldal() {
  elem('eredeti').hidden = false;
  // Egy ing, egy nadrág és egy cipő a bemutató tábláján.
  const set = [['Ingek','Shirt'],['Trousers'],['Cipők','Sneakers']]
    .map(tipusok => termekek.find(t => t.Kep && tipusok.includes(t.Tipus))).filter(Boolean);
  document.querySelectorAll('.pins li').forEach((li,i) => {
    const t = set[i];
    if (!t) { li.hidden = true; return; }
    const img = li.querySelector('img'); img.src = t.Kep; img.alt = t.Cim;
    li.querySelector('p').textContent = '0'+(i+1)+' · '+tr(t.Tipus);
  });
  elem('heroBaba').append(baba(set.map(darab)));
}

function udvozles() {
  const ora = new Date().getHours();
  return tr(ora<10 ? 'Jó reggelt' : ora<18 ? 'Szia' : 'Jó estét')+', '+fiok.nev+'!';
}

// Hány egymást követő napon jegyezted fel a szetted (ma még ráérsz, ezért tegnaptól is számít).
function sorozat(sajat) {
  let nap = sajat.has(MA) ? MA : napPlusz(MA,-1), db = 0;
  while (sajat.has(nap)) { db++; nap = napPlusz(nap,-1); }
  return db;
}

function maKartya(sajat,baratok,frissit) {
  const box = elem('maKartya'); box.replaceChildren();
  const ma = sajat.get(MA);
  const nyit = elore => vedett(() => napDialog(MA,{bejegyzes:ma,baratok:baratok.filter(b=>b.Nap===MA),kesz:frissit,elore}));
  if (!ma) {
    const kerdes = uj('div',undefined,'ma-ures');
    const valaszt = gomb(tr('Kiválasztom a mai szettem'),nyit());
    const dob = gomb('🎲 '+tr('Dobj egy szettet'),() => {
      const r = veletlenSzett();
      if (!r.length) uzenet(tr('Jelölj meg néhány saját ruhát a boltban!'),true); else nyit(r)();
    });
    dob.className = 'secondary';
    const gombok = uj('div',undefined,'gombsor'); gombok.append(valaszt,dob);
    kerdes.append(uj('p',tr('Ma'),'kicker'),uj('h2',tr('Mit viselsz ma?')),uj('p',tr('Jegyezd fel, hogy később lásd, mit mikor hordtál – a barátaid pedig értékelhetik.')),gombok);
    box.append(kerdes); return;
  }
  const ds = darabjai(ma);
  const info = uj('div',undefined,'ma-info');
  info.append(uj('p',tr('Ma ezt viselem'),'kicker'),uj('h2',ma.Alkalom ? tr(ma.Alkalom) : tr('Mai szett')));
  if (ma.Megjegyzes) info.append(uj('p','„'+ma.Megjegyzes+'”','megjegyzes'));
  const lista = uj('ul',undefined,'darablista');
  for (const d of ds) { const li = uj('li'); li.append(swatch(d.szin||''),uj('span',d.nev)); lista.append(li); }
  info.append(lista);
  info.append(uj('p',ma.Szavazat ? '★ '+Number(ma.Atlag).toFixed(1)+' · '+ma.Szavazat+' '+tr('értékelés a barátaidtól') : tr('A barátaid még nem értékelték.'),'ertekeles'));
  // Ismétlésfigyelő: ugyanez a szett az elmúlt 30 napban.
  const kulcs = szettKulcs(ds);
  const korabbi = [...sajat.values()].filter(b => b.Nap<MA && b.Nap>=napPlusz(MA,-30) && szettKulcs(darabjai(b))===kulcs);
  if (korabbi.length) info.append(uj('p','↺ '+tr('Ezt a szettet már viselted:')+' '+korabbi.map(b=>napFelirat(b.Nap,{month:'short',day:'numeric'})).join(', '),'figyelmeztetes'));
  const modosit = gomb(tr('Módosítás'),nyit()); modosit.className = 'secondary';
  info.append(modosit);
  const kep = uj('div',undefined,'ma-baba'); kep.append(baba(ds));
  box.append(kep,info);
}

function het(sajat,baratok,frissit) {
  const sor = elem('het'); sor.replaceChildren();
  for (let i=0; i<7; i++) {
    const nap = napPlusz(MA,i), b = sajat.get(nap);
    const napBaratai = baratok.filter(x=>x.Nap===nap);
    const g = gomb('',vedett(() => napDialog(nap,{bejegyzes:b,baratok:napBaratai,kesz:frissit})));
    g.className = 'het-nap'; g.classList.toggle('ma',i===0);
    g.append(uj('small',i===0 ? tr('Ma') : napFelirat(nap,{weekday:'short'})),uj('strong',String(napDatum(nap).getDate())));
    g.append(b ? miniSzett(darabjai(b),2) : uj('span','+','het-plusz'));
    if (b?.Alkalom) g.append(uj('small',tr(b.Alkalom)));
    if (napBaratai.length) g.append(uj('span',String(napBaratai.length),'barat-szam'));
    g.setAttribute('aria-label',napFelirat(nap)+(b ? '' : ' · '+tr('Tervezés')));
    sor.append(g);
  }
}

function baratokRajz(baratok) {
  const ma = elem('baratokMa'); ma.replaceChildren();
  for (const b of baratok.filter(b=>b.Nap===MA)) ma.append(baratSzett(b));
  if (!ma.children.length) ma.append(uj('p',tr('Ma még egyik barátod sem jegyezte fel a szettjét.'),'ures'));
  const tervek = elem('baratTervek'); tervek.replaceChildren();
  for (const b of baratok.filter(b=>b.Nap>MA && b.Nap<=napPlusz(MA,7))) {
    const sor = uj('div',undefined,'terv');
    sor.append(avatarKep(b.Ki,b.Nev),uj('span',b.Nev+' · '+napFelirat(b.Nap,{weekday:'long'})+(b.Alkalom ? ' · '+tr(b.Alkalom) : '')),miniSzett(darabjai(b),4));
    tervek.append(sor);
  }
  if (!tervek.children.length) tervek.append(uj('p',tr('A héten még senki nem tervezett előre.'),'ures'));
}

function szettSor(szettek,frissit) {
  const sor = elem('szettSor'); sor.replaceChildren();
  for (const s of szettek) {
    const c = uj('article',undefined,'szett-kartya');
    const viselem = gomb(tr('Ma ezt viselem'),vedett(async() => {
      await api('naplo/'+MA,'PUT',{darabok:darabjai(s).map(d=>({id:d.id,hely:d.hely}))});
      await frissit(); uzenet(tr('Elmentve a naptáradba.')); scrollTo({top:0});
    }));
    viselem.className = 'secondary';
    c.append(link('','/szettek.html?id='+s.Kulcs),viselem);
    c.firstChild.append(miniSzett(darabjai(s),4),uj('strong',s.Nev));
    sor.append(c);
  }
  if (!szettek.length) sor.append(link(tr('Első szettem összeállítása')+' →','/deck.html'));
}

// Ötletek: rég nem hordott saját ruhák és a leggyakrabban hordott darabok.
function otletek(sajat) {
  const hordott = new Map();
  for (const b of sajat.values()) if (b.Nap<=MA) for (const d of darabjai(b)) hordott.set(d.id,[...(hordott.get(d.id)||[]),b.Nap]);
  const reg = elem('regNem'); reg.replaceChildren();
  for (const t of sajatRuhak().filter(t => !(hordott.get(t.TermekID)||[]).some(n=>n>=napPlusz(MA,-30))).slice(0,8)) {
    const a = link('','/termek.html?id='+t.TermekID); a.title = t.Cim; a.append(safeImage(t)); reg.append(a);
  }
  if (!reg.children.length) reg.append(uj('p',sajatRuhak().length ? tr('Mindent hordtál az elmúlt hónapban. Szép!') : tr('Jelöld meg a boltban, mi van meg neked, és itt ötleteket kapsz.'),'ures'));
  const top = elem('kedvencDarabok'); top.replaceChildren();
  for (const [id,napok] of [...hordott].sort((a,b)=>b[1].length-a[1].length).slice(0,5)) {
    const t = termekek.find(x=>x.TermekID===id); if (!t) continue;
    const li = uj('li'); li.append(link(t.Cim,'/termek.html?id='+id),uj('small',napok.length+'×'));
    top.append(li);
  }
  if (!top.children.length) top.append(uj('li',tr('Még nincs elég adat.'),'ures'));
}

oldal(async () => {
  await adatok();
  if (!fiok) { vendegOldal(); return; }
  elem('ma').hidden = false;
  elem('udv').textContent = udvozles();
  elem('maiNap').textContent = napFelirat(MA);
  async function frissit() {
    const [{sajat,baratok},szettek] = await Promise.all([naploLetolt(napPlusz(MA,-60),napPlusz(MA,14)),api('szettek')]);
    mentettSzettek = szettek;
    const n = sorozat(sajat);
    elem('sorozat').hidden = n<2; elem('sorozat').textContent = '🔥 '+n+' '+tr('napos sorozat');
    simaValtas(() => { maKartya(sajat,baratok,frissit); het(sajat,baratok,frissit); });
    baratokRajz(baratok); szettSor(szettek,frissit); otletek(sajat);
  }
  await frissit();
});
