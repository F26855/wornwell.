// Bolt és Kedvencek: szűrősáv felül, a kártyákon azonnali színváltás.
const kedvencek = location.pathname.endsWith('/kedvencek.html');
const szuro = { csoport:'', markak:new Set(), szinek:new Set(), kollekcio:'', sajatMeret:false };
let limit = 24;

function talal(t, kerdes) {
  if (!kerdes) return true;
  return [t.Cim, t.Marka, t.Tipus, tr(t.Tipus), t.Szin, tr(t.Szin)].some(v => v && v.toLowerCase().includes(kerdes));
}

// Egy termékcsalád kártyája; a színpöttyök helyben, újratöltés nélkül váltják a változatot.
// Színváltáskor a méret lehetőleg marad, és a készleten lévő változat az előnyös.
function kartya(csalad, fav, shop) {
  const c = uj('article',undefined,'item');
  const szinek = [...new Set(csalad.map(v => v.Szin))];
  const valtozat = szin => csalad.find(v => v.Szin===szin && v.Meret===most.Meret && v.Keszleten > 0)
    || csalad.find(v => v.Szin===szin && v.Keszleten > 0) || csalad.find(v => v.Szin===szin);
  let most = csalad.find(v => fav.has(v.TermekID)) || csalad.find(v => v.Keszleten > 0) || csalad[0];
  const a = link('',''), kep = uj('div',undefined,'kartya-kep'), ar = uj('p'), dots = uj('div',undefined,'dots');
  const csillagHely = uj('span');
  function mutat() {
    a.href = '/termek.html?id='+most.TermekID+(shop ? '&shop='+encodeURIComponent(shop) : '');
    kep.replaceChildren(safeImage(most));
    ar.textContent = forint(offerFor(most,shop).Ar);
    const jel = keszletJel(most);
    if (jel) kep.append(jel);
    c.classList.toggle('elfogyott', most.Keszleten < 1);
    for (const b of dots.children) b.setAttribute('aria-pressed',String(b.dataset.szin===most.Szin));
    csillagHely.replaceChildren(listaGomb(most,'kedvenc'));
  }
  for (const szin of szinek.slice(0,8)) {
    // Színváltáskor a kártya képe simán vált át az új színre.
    const b = gomb('',() => {
      if (most.Szin===szin) return;
      kep.style.viewTransitionName = 'kartya-kep';
      simaValtas(() => {
        most = valtozat(szin);
        mutat();
      }).finally(() => kep.style.viewTransitionName = '');
    });
    b.className = 'dot-button';
    b.dataset.szin = szin;
    b.title = tr(szin);
    b.setAttribute('aria-label',tr(szin));
    b.append(swatch(szin));
    dots.append(b);
  }
  if (szinek.length>8) dots.append(uj('small','+'+(szinek.length-8)));
  a.append(kep, uj('small',most.Marka || tr(most.Kategoria)), uj('h3',most.Cim));
  c.append(a, dots, ar, csillagHely);
  mutat();
  return c;
}

function kirajzol() {
  const cards = elem('cards'); cards.replaceChildren();
  const fav = new Set(listaim.filter(x => x.Lista==='kedvenc').map(x => x.TermekID));
  const kerdes = elem('search').value.trim().toLowerCase(), shop = shopPage(), max = Number(elem('max').value);
  const models = new Map();
  for (const t of termekek) {
    const a = offerFor(t,shop);
    if (!a || (kedvencek ? !fav.has(t.TermekID) : !ajanlhato(t))) continue;
    if (szuro.sajatMeret && !matchesSize(t)) continue;
    if (szuro.csoport && ruhaCsoport(t)!==szuro.csoport) continue;
    if (szuro.kollekcio && t.StilusCsoport!==szuro.kollekcio) continue;
    if ((szuro.markak.size && !szuro.markak.has(t.Marka)) || (szuro.szinek.size && !szuro.szinek.has(szinCsalad(t.Szin)))) continue;
    if (!talal(t,kerdes) || (max && Number(a.Ar)>max)) continue;
    const k = modelKey(t); if (!models.has(k)) models.set(k,[]); models.get(k).push(t);
  }
  const groups = [...models.values()];
  for (const g of groups) g.sort((a,b) => offerFor(a,shop).Ar-offerFor(b,shop).Ar);
  rendez(groups,elem('sort').value,shop);
  // A teljesen elfogyott termékek a lista végére kerülnek (a rendezés egyébként megmarad).
  const kifogyott = g => g.every(v => v.Keszleten < 1);
  groups.sort((a,b) => kifogyott(a) - kifogyott(b));
  for (const g of groups.slice(0,limit)) cards.append(kartya(g,fav,shop));
  // A „nincs kedvenced” csak akkor igaz, ha tényleg nincs; ha csak a szűrők rejtik el őket, akkor „nincs találat”.
  const nincsKedvenc = kedvencek && !termekek.some(t => fav.has(t.TermekID) && offerFor(t,shop));
  if (!groups.length) cards.append(uj('p',tr(nincsKedvenc ? 'Még nincs kedvenced – a csillaggal jelölheted meg őket.' : 'Nincs találat.'),'ures'));
  // Egyszerre 24 termék látszik, a gomb a következő 24-et is kirajzolja.
  if (groups.length>limit) {
    const tobb = gomb(tr('További termékek'),() => {
      limit+=24;
      kirajzol();
    });
    tobb.className='secondary tobb';
    cards.append(tobb);
  }
  aktivRajz(groups.length);
}

// Rendezés a lista másolatán (az eredeti sorrend érintetlen marad): kiemelt, ár vagy név szerint.
function rendez(groups,mod,shop) {
  const ar = g => Number(offerFor(g[0],shop).Ar), nev = g => g[0].Cim || '';
  const abc = (a,b) => nev(a).localeCompare(nev(b),document.documentElement.lang || 'hu',{sensitivity:'base',numeric:true});
  switch (mod) {
    case 'up': return groups.sort((a,b) => ar(a)-ar(b) || abc(a,b));
    case 'down': return groups.sort((a,b) => ar(b)-ar(a) || abc(a,b));
    case 'nev-az': return groups.sort(abc);
    case 'nev-za': return groups.sort((a,b) => abc(b,a));
    default: return groups.sort((a,b) => Math.min(5,new Set(b.map(v=>v.Szin)).size)-Math.min(5,new Set(a.map(v=>v.Szin)).size));
  }
}

// Aktív szűrők pirulákként, egyenként vagy egyszerre törölhetők.
function aktivRajz(db) {
  const box = elem('aktiv'); box.replaceChildren(uj('small',db+' '+tr('termék')));
  const pirula = (szoveg,torol) => { const b = gomb(szoveg+' ×',() => { torol(); frissit(); }); b.className='chip on'; box.append(b); };
  if (elem('search').value) pirula('„'+elem('search').value+'”',() => elem('search').value='');
  if (szuro.csoport) pirula(tr(CSOPORT_NEVEK[szuro.csoport]),() => szuro.csoport='');
  if (szuro.kollekcio) pirula(tr(szuro.kollekcio),() => szuro.kollekcio='');
  for (const m of szuro.markak) pirula(m,() => szuro.markak.delete(m));
  for (const s of szuro.szinek) pirula(tr(s),() => szuro.szinek.delete(s));
  if (elem('max').value) pirula('≤ '+forint(elem('max').value),() => elem('max').value='');
  // A „Szűrők törlése” mindent alaphelyzetbe állít: keresés, ár, rendezés, csoport, kollekció, márkák és színek.
  if (box.children.length>2 || elem('sort').value!=='id') {
    const b = gomb(tr('Szűrők törlése'),() => {
      elem('search').value='';
      elem('max').value='';
      elem('sort').value='id';
      Object.assign(szuro,{csoport:'',kollekcio:''});
      szuro.markak.clear();
      szuro.szinek.clear();
      frissit();
    });
    b.className='link-gomb';
    box.append(b);
  }
}

// A gombok állapota a szűrőkből, utána új lista.
function frissit() {
  limit = 24;
  for (const b of elem('csoportok').children) b.setAttribute('aria-pressed',String(b.dataset.ertek===szuro.csoport));
  for (const b of elem('kollekciok').children) b.setAttribute('aria-pressed',String(b.dataset.ertek===szuro.kollekcio));
  for (const b of elem('szinek').children) b.setAttribute('aria-pressed',String(szuro.szinek.has(b.dataset.ertek)));
  for (const i of elem('markak').querySelectorAll('input')) i.checked = szuro.markak.has(i.value);
  elem('sajatMeret').setAttribute('aria-pressed',String(szuro.sajatMeret));
  simaValtas(kirajzol);
}

// Amíg a termékek töltődnek, a szűrők nem használhatók (így nem fut a szűrés üres listán).
function szurokTiltasa(tilt) {
  for (const e of document.querySelectorAll('#search, #sort, #max, .szurosav button, .szurosav input, .szurosav summary')) {
    if ('disabled' in e && e.tagName!=='SUMMARY') e.disabled = tilt; else e.toggleAttribute('inert',tilt);
  }
}

oldal(async () => {
  szurokTiltasa(true);
  try { await adatok(); } finally { szurokTiltasa(false); }
  // A szűrők (csoport, kollekció, szín, márka) abból épülnek, ami ezen az oldalon látszhat: a kedvenceknél csak a kedvencekből.
  const fav = new Set(listaim.filter(x => x.Lista==='kedvenc').map(x => x.TermekID));
  const shop = shopPage(), kinalat = termekek.filter(t => offerFor(t,shop) && (kedvencek ? fav.has(t.TermekID) : ajanlhato(t)));
  if (shop) elem('cim').textContent = shop;
  const chip = (dob,ertek,szoveg,kulcs) => {
    const b = gomb(szoveg,() => { szuro[kulcs] = szuro[kulcs]===ertek ? '' : ertek; frissit(); });
    b.className='chip'; b.dataset.ertek=ertek; dob.append(b);
  };
  const csoportok = new Set(kinalat.map(ruhaCsoport));
  for (const [k,nev] of Object.entries(CSOPORT_NEVEK)) if (csoportok.has(k)) chip(elem('csoportok'),k,tr(nev),'csoport');
  for (const k of [...new Set(kinalat.map(t => t.StilusCsoport).filter(Boolean))].sort()) chip(elem('kollekciok'),k,tr(k),'kollekcio');
  for (const c of new Set(kinalat.map(t => szinCsalad(t.Szin)))) {
    const b = gomb('',() => {
      if (szuro.szinek.has(c)) szuro.szinek.delete(c);
      else szuro.szinek.add(c);
      frissit();
    });
    b.className='dot-button';
    b.dataset.ertek=c;
    b.title=tr(c);
    b.setAttribute('aria-label',tr(c));
    b.append(swatch(c));
    elem('szinek').append(b);
  }
  for (const m of [...new Set(kinalat.map(t => t.Marka).filter(Boolean))].sort()) {
    const l = uj('label');
    const i = uj('input');
    i.type='checkbox';
    i.value=m;
    i.onchange = () => {
      if (i.checked) szuro.markak.add(m);
      else szuro.markak.delete(m);
      frissit();
    };
    l.append(i,uj('span',m));
    elem('markak').append(l);
  }
  // Márkakereső: csak azok a márkák látszanak, amelyek nevében benne van a beírt szöveg.
  elem('markaKereso').oninput = () => {
    const q = elem('markaKereso').value.toLowerCase();
    for (const l of elem('markak').children) l.hidden = !l.textContent.toLowerCase().includes(q);
  };
  // Az „én méreteim” a boltban alapból be van kapcsolva, ha már megadtál méreteket. A kedvenceknél nem: ott
  // minden megjelölt darab látszódjon, akkor is, ha más méretben jelölted meg.
  szuro.sajatMeret = !kedvencek && vanMeretem();
  elem('sajatMeret').onclick = () => { szuro.sajatMeret = !szuro.sajatMeret; frissit(); };
  sizePanel(elem('meretek'),() => { szuro.sajatMeret = vanMeretem(); frissit(); });
  // Egyszerre csak egy lenyíló szűrő legyen nyitva; kívülre kattintva bezárul.
  const lenyilok = document.querySelectorAll('.szuro');
  for (const d of lenyilok) d.ontoggle = () => { if (d.open) for (const x of lenyilok) if (x!==d) x.open=false; };
  document.addEventListener('pointerdown',e => { if (!e.target.closest('.szuro')) for (const x of lenyilok) x.open=false; });
  let varakozas;
  elem('search').oninput = () => { clearTimeout(varakozas); varakozas = setTimeout(frissit,150); };
  elem('max').oninput = elem('search').oninput;
  elem('sort').onchange = frissit;
  // Indítás a címből: ?q= keresés, ?csoport= ruhacsoport, ?marka= márka, ?kollekcio= kollekció (a kereső és a termékoldal linkjei).
  const cim = new URLSearchParams(location.search);
  if (cim.get('q')) elem('search').value = cim.get('q');
  if (Object.hasOwn(CSOPORT_NEVEK, cim.get('csoport'))) szuro.csoport = cim.get('csoport');
  if (cim.get('marka')) szuro.markak.add(cim.get('marka'));
  if (cim.get('kollekcio')) szuro.kollekcio = cim.get('kollekcio');
  frissit();
});
