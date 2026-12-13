// Bolt és Kedvencek: felül a nem választó (Nő / Férfi / Mind), balra a szűrősáv (telefonon kihúzható fiók),
// jobbra a termékrács. A szűrők együtt működnek, mindegyik mellett ott a találatok száma, és minden változás
// azonnal, újratöltés nélkül frissíti a listát. A kártyákon a színpöttyök helyben váltják a változatot.
const kedvencek = location.pathname.endsWith('/kedvencek.html');
const szuro = {
  nem: 'mind', q: '', csoport: '', min: '', max: '', sajatMeret: false,
  kategoriak: new Set(), meretek: new Set(), szinek: new Set(), markak: new Set(), tipusok: new Set(), kollekciok: new Set()
};
// A szűrősáv lapjai: kulcs, cím, a termék értéke, és a szűrő halmaza.
const LAPOK = [
  ['kategoria', 'Kategóriák', t => boltKategoria(t), 'kategoriak'],
  ['meret', 'Méret', t => t.Meret, 'meretek'],
  ['szin', 'Szín', t => szinCsalad(t.Szin), 'szinek'],
  ['ar', 'Ár', null, null],
  ['marka', 'Márka', t => t.Marka, 'markak'],
  ['tipus', 'Ruhatípus', t => t.Tipus, 'tipusok'],
  ['kollekcio', 'Kollekció', t => t.StilusCsoport, 'kollekciok']
];
const BETUMERETEK = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
let limit = 24, alapTermekek = [], fav = new Set(), shop = '', szamlalok = new Map(), nemSzamok = {};

// Egy változat melyik szűrőn akad fenn (a kihagyott lap nélkül). Az üres lista azt jelenti: minden szűrőnek megfelel.
function fennakad(t) {
  const hibak = [];
  if (szuro.kategoriak.size && !szuro.kategoriak.has(boltKategoria(t))) hibak.push('kategoria');
  if (szuro.meretek.size && !szuro.meretek.has(t.Meret)) hibak.push('meret');
  if (szuro.szinek.size && !szuro.szinek.has(szinCsalad(t.Szin))) hibak.push('szin');
  if (szuro.markak.size && !szuro.markak.has(t.Marka)) hibak.push('marka');
  if (szuro.tipusok.size && !szuro.tipusok.has(t.Tipus)) hibak.push('tipus');
  if (szuro.kollekciok.size && !szuro.kollekciok.has(t.StilusCsoport)) hibak.push('kollekcio');
  const ar = Number(offerFor(t, shop).Ar);
  if ((szuro.min && ar < Number(szuro.min)) || (szuro.max && ar > Number(szuro.max))) hibak.push('ar');
  // Ezek nem lapok, hanem mindig érvényes feltételek.
  if (szuro.sajatMeret && !matchesSize(t)) hibak.push('*');
  if (szuro.csoport && ruhaCsoport(t) !== szuro.csoport) hibak.push('*');
  if (szuro.q && !szuro.q.toLowerCase().split(/\s+/).every(sz => keresesiSzoveg(t).includes(sz))) hibak.push('*');
  return hibak;
}

// Egy termékcsalád kártyája; a színpöttyök helyben, újratöltés nélkül váltják a változatot.
// Színváltáskor a méret lehetőleg marad, és a készleten lévő változat az előnyös.
function kartya(csalad, elso) {
  const c = uj('article', undefined, 'item');
  const szinek = [...new Set(csalad.map(v => v.Szin))];
  const valtozat = szin => csalad.find(v => v.Szin === szin && v.Meret === most.Meret && v.Keszleten > 0)
    || csalad.find(v => v.Szin === szin && v.Keszleten > 0) || csalad.find(v => v.Szin === szin);
  let most = elso;
  const a = link('', ''), kep = uj('div', undefined, 'kartya-kep'), ar = uj('p'), dots = uj('div', undefined, 'dots');
  const csillagHely = uj('span');
  function mutat() {
    a.href = '/termek.html?id=' + most.TermekID + (shop ? '&shop=' + encodeURIComponent(shop) : '');
    kep.replaceChildren(safeImage(most));
    ar.textContent = forint(offerFor(most, shop).Ar);
    const jel = keszletJel(most);
    if (jel) kep.append(jel);
    c.classList.toggle('elfogyott', most.Keszleten < 1);
    for (const b of dots.children) b.setAttribute('aria-pressed', String(b.dataset.szin === most.Szin));
    csillagHely.replaceChildren(listaGomb(most, 'kedvenc'));
  }
  for (const szin of szinek.slice(0, 8)) {
    // Színváltáskor a kártya képe simán vált át az új színre.
    const b = gomb('', () => {
      if (most.Szin === szin) return;
      kep.style.viewTransitionName = 'kartya-kep';
      simaValtas(() => {
        most = valtozat(szin);
        mutat();
      }).finally(() => kep.style.viewTransitionName = '');
    });
    b.className = 'dot-button';
    b.dataset.szin = szin;
    b.title = tr(szin);
    b.setAttribute('aria-label', tr(szin));
    b.append(swatch(szin));
    dots.append(b);
  }
  if (szinek.length > 8) dots.append(uj('small', '+' + (szinek.length - 8)));
  a.append(kep, uj('small', most.Marka || tr(most.Kategoria)), uj('h3', most.Cim));
  c.append(a, dots, ar, csillagHely);
  mutat();
  return c;
}

// Szűrés és számolás egy menetben: a találatok, és lapokként az egyes értékek modellszáma
// (a lap saját szűrője nélkül, így látszik, hány termék lesz, ha még egy értéket bejelölsz).
function szamol() {
  szamlalok = new Map(LAPOK.map(([k]) => [k, new Map()]));
  const talalt = new Map(), csaladok = new Map();
  const hozzaad = (lap, ertek, kulcs) => {
    if (ertek == null || ertek === '') return;
    const m = szamlalok.get(lap);
    if (!m.has(ertek)) m.set(ertek, new Set());
    m.get(ertek).add(kulcs);
  };
  for (const t of alapTermekek) {
    const k = modelKey(t);
    if (!csaladok.has(k)) csaladok.set(k, []);
    csaladok.get(k).push(t);
    const hibak = fennakad(t);
    if (hibak.length > 1 || hibak[0] === '*') continue;
    for (const [lap, , ertek] of LAPOK) if (ertek && (!hibak.length || hibak[0] === lap)) hozzaad(lap, ertek(t), k);
    if (!hibak.length) {
      if (!talalt.has(k)) talalt.set(k, []);
      talalt.get(k).push(t);
    }
  }
  return [...talalt].map(([k, egyezo]) => ({ csalad: csaladok.get(k), egyezo }));
}

// A nem választó számai: hány modell látszana Nő, Férfi és Mind állásban (a többi szűrővel együtt).
function nemSzamolas() {
  const mentett = szuro.nem, eredmeny = {};
  const osszes = termekek.filter(t => offerFor(t, shop));
  for (const [nem] of BOLT_NEMEK) {
    const latott = new Set();
    for (const t of osszes) if (nemhezIllik(t, nem) && !fennakad(t).length) latott.add(modelKey(t));
    eredmeny[nem] = latott.size;
  }
  szuro.nem = mentett;
  return eredmeny;
}

function kirajzol() {
  const cards = elem('cards');
  cards.replaceChildren();
  const groups = szamol();
  for (const g of groups) {
    g.egyezo.sort((a, b) => (b.Keszleten > 0) - (a.Keszleten > 0) || offerFor(a, shop).Ar - offerFor(b, shop).Ar);
    g.elso = g.egyezo.find(v => fav.has(v.TermekID)) || g.egyezo[0];
  }
  rendez(groups, elem('sort').value);
  // A teljesen elfogyott termékek a lista végére kerülnek (a rendezés egyébként megmarad).
  const kifogyott = g => g.egyezo.every(v => v.Keszleten < 1);
  groups.sort((a, b) => kifogyott(a) - kifogyott(b));
  for (const g of groups.slice(0, limit)) cards.append(kartya(g.csalad, g.elso));
  // A „nincs kedvenced” csak akkor igaz, ha tényleg nincs; ha csak a szűrők rejtik el őket, akkor „nincs találat”.
  const nincsKedvenc = kedvencek && !alapTermekek.length;
  if (!groups.length) {
    const ures = uj('div', undefined, 'ures bolt-ures');
    ures.append(uj('p', tr(nincsKedvenc ? 'Még nincs kedvenced – a csillaggal jelölheted meg őket.' : 'Nincs a szűrőknek megfelelő termék.')));
    if (!nincsKedvenc && aktivDb()) {
      const b = gomb(tr('Összes szűrő törlése'), () => { mindenTorlese(); frissit(); });
      b.className = 'secondary';
      ures.append(b);
    }
    cards.append(ures);
  }
  // Egyszerre 24 termék látszik, a gomb a következő 24-et is kirajzolja.
  if (groups.length > limit) {
    const tobb = gomb(tr('További termékek'), () => {
      limit += 24;
      kirajzol();
    });
    tobb.className = 'secondary tobb';
    cards.append(tobb);
  }
  const szam = groups.length + ' ' + tr('termék');
  elem('talalatSzam').textContent = szam;
  elem('szuroMutat').textContent = tr('Mutasd') + ': ' + szam;
  nemSzamok = kedvencek ? {} : nemSzamolas();
  nemValtoRajz();
  szurosavRajz();
  aktivRajz();
}

// Rendezés: kiemelt (a sokszínű modellek elöl), ár vagy név szerint.
function rendez(groups, mod) {
  const ar = g => Number(offerFor(g.elso, shop).Ar), nev = g => g.elso.Cim || '';
  const abc = (a, b) => nev(a).localeCompare(nev(b), document.documentElement.lang || 'hu', { sensitivity: 'base', numeric: true });
  const szinSzam = g => Math.min(5, new Set(g.csalad.map(v => v.Szin)).size);
  switch (mod) {
    case 'up': return groups.sort((a, b) => ar(a) - ar(b) || abc(a, b));
    case 'down': return groups.sort((a, b) => ar(b) - ar(a) || abc(a, b));
    case 'nev-az': return groups.sort(abc);
    case 'nev-za': return groups.sort((a, b) => abc(b, a));
    default: return groups.sort((a, b) => szinSzam(b) - szinSzam(a));
  }
}

// ---- Nem választó ----
function nemValtoRajz() {
  const doboz = elem('nemValto');
  doboz.hidden = kedvencek;
  if (kedvencek) return;
  doboz.replaceChildren();
  for (const [kulcs, nev] of BOLT_NEMEK) {
    const b = gomb('', () => {
      if (szuro.nem === kulcs) return;
      szuro.nem = kulcs;
      boltNemeBeallit(kulcs);
      alapLista();
      // A másik nemnél nem létező kategóriák, típusok és méretek kikerülnek a szűrőkből.
      for (const [lap, , ertek, halmaz] of LAPOK) {
        if (!halmaz) continue;
        const van = new Set(alapTermekek.map(ertek));
        for (const x of [...szuro[halmaz]]) if (!van.has(x)) szuro[halmaz].delete(x);
      }
      frissit();
    });
    b.append(uj('span', tr(nev)));
    if (nemSzamok[kulcs] != null) b.append(uj('small', String(nemSzamok[kulcs])));
    b.setAttribute('aria-pressed', String(szuro.nem === kulcs));
    doboz.append(b);
  }
}

// ---- Szűrősáv ----
// A lapok (details) megmaradnak, csak a tartalmuk rajzolódik újra; a fókusz a frissítés után visszakerül.
const lapElemek = new Map();
let markaSzoveg = '', tipusMind = false;
function szamOf(lap, ertek) { return szamlalok.get(lap)?.get(ertek)?.size || 0; }
function valtoSor(lap, halmaz, ertek, felirat, elotag) {
  const db = szamOf(lap, ertek), be = szuro[halmaz].has(ertek);
  const l = uj('label', undefined, 'szuro-opcio');
  const i = uj('input');
  i.type = 'checkbox';
  i.checked = be;
  i.disabled = !db && !be;
  i.dataset.fokusz = lap + ':' + ertek;
  i.onchange = () => {
    if (i.checked) szuro[halmaz].add(ertek); else szuro[halmaz].delete(ertek);
    frissit();
  };
  l.append(i);
  if (elotag) l.append(elotag);
  l.append(uj('span', felirat), uj('small', String(db)));
  return l;
}
function szurosavRajz() {
  const fokusz = document.activeElement?.dataset?.fokusz;
  const tartalom = elem('szuroTartalom');
  for (const [lap, cim] of LAPOK) {
    let d = lapElemek.get(lap);
    if (!d) {
      d = uj('details', undefined, 'szuro-lap');
      d.open = ['kategoria', 'meret', 'szin', 'ar'].includes(lap);
      const s = uj('summary');
      s.append(uj('span', tr(cim)), uj('b', '', 'szuro-lap-db'));
      d.append(s, uj('div', undefined, 'szuro-lap-tartalom'));
      lapElemek.set(lap, d);
      tartalom.append(d);
    }
    const halmaz = LAPOK.find(x => x[0] === lap)[3];
    const db = halmaz ? szuro[halmaz].size : (szuro.min || szuro.max ? 1 : 0);
    d.querySelector('.szuro-lap-db').textContent = db ? String(db) : '';
    const doboz = d.querySelector('.szuro-lap-tartalom');
    doboz.replaceChildren(...lapTartalom(lap));
    d.hidden = !doboz.children.length;
  }
  elem('szuroTorles').disabled = !aktivDb();
  const ossz = aktivDb();
  elem('szuroSzam').hidden = !ossz;
  elem('szuroSzam').textContent = String(ossz);
  if (fokusz) document.querySelector('[data-fokusz="' + CSS.escape(fokusz) + '"]')?.focus();
}
function lapTartalom(lap) {
  const ertekek = halmaz => {
    const lista = [...(szamlalok.get(lap)?.keys() || [])];
    for (const x of szuro[halmaz]) if (!lista.includes(x)) lista.push(x);
    return lista;
  };
  switch (lap) {
    case 'kategoria': {
      const lista = ertekek('kategoriak');
      return BOLT_KATEGORIAK.filter(([k]) => lista.includes(k)).map(([k, nev]) => valtoSor(lap, 'kategoriak', k, tr(nev)));
    }
    case 'meret': {
      const elemek = [];
      // Ruhaméretek mindig XS–XXL sorrendben; ami most nem kapható, az halvány.
      const pillek = (lista, cim) => {
        if (!lista.length) return;
        const sor = uj('div', undefined, 'meret-pillek');
        sor.setAttribute('aria-label', tr(cim));
        for (const m of lista) {
          const db = szamOf(lap, m), be = szuro.meretek.has(m);
          const b = gomb('', () => {
            if (be) szuro.meretek.delete(m); else szuro.meretek.add(m);
            frissit();
          });
          b.className = 'pill';
          b.dataset.fokusz = lap + ':' + m;
          b.disabled = !db && !be;
          b.title = m + ' · ' + db + ' ' + tr('termék');
          b.setAttribute('aria-pressed', String(be));
          b.append(uj('span', m), uj('small', String(db)));
          sor.append(b);
        }
        if (cim !== 'Ruhaméret') elemek.push(uj('p', tr(cim), 'szuro-alcim'));
        elemek.push(sor);
      };
      pillek(BETUMERETEK, 'Ruhaméret');
      const tobbi = ertekek('meretek').filter(m => !BETUMERETEK.includes(m));
      pillek(tobbi.filter(m => /^\d{2}(\.5)?$/.test(m)).sort(sizeOrder), 'Cipőméret');
      // Az „én méreteim” kapcsoló és a mentett méretek szerkesztése (a profilban is ezek látszanak).
      const sajat = uj('label', undefined, 'szuro-kapcsolo');
      const k = uj('input');
      k.type = 'checkbox';
      k.setAttribute('role', 'switch');
      k.checked = szuro.sajatMeret;
      k.dataset.fokusz = 'sajatMeret';
      k.onchange = () => { szuro.sajatMeret = k.checked; frissit(); };
      sajat.append(uj('span', tr('Csak az én méreteim')), k);
      const szerk = uj('details', undefined, 'meret-szerk');
      szerk.append(uj('summary', tr('Méreteim beállítása')));
      const panel = uj('div');
      szerk.append(panel);
      szerk.ontoggle = () => { if (szerk.open && !panel.children.length) sizePanel(panel, () => { szuro.sajatMeret = vanMeretem(); frissit(); }); };
      if (!kedvencek || vanMeretem()) elemek.push(sajat, szerk);
      return elemek;
    }
    case 'szin': {
      const lista = ertekek('szinek').sort((a, b) => szamOf(lap, b) - szamOf(lap, a));
      const racs = uj('div', undefined, 'szin-lista');
      for (const c of lista) racs.append(valtoSor(lap, 'szinek', c, tr(c), swatch(c)));
      return lista.length ? [racs] : [];
    }
    case 'ar': {
      const arak = alapTermekek.map(t => Number(offerFor(t, shop).Ar)).filter(Boolean);
      const sor = uj('div', undefined, 'ar-sor');
      const mezo = (kulcs, cimke, hely) => {
        const l = uj('label');
        const i = uj('input');
        i.type = 'number';
        i.min = '0';
        i.step = '1000';
        i.inputMode = 'numeric';
        i.placeholder = hely;
        i.value = szuro[kulcs];
        i.dataset.fokusz = 'ar:' + kulcs;
        let v;
        i.oninput = () => { clearTimeout(v); v = setTimeout(() => { szuro[kulcs] = i.value; frissit(); }, 300); };
        l.append(uj('span', tr(cimke)), i);
        return l;
      };
      const legkisebb = arak.length ? Math.min(...arak) : 0, legnagyobb = arak.length ? Math.max(...arak) : 0;
      sor.append(mezo('min', 'Minimum (Ft)', String(Math.floor(legkisebb / 1000) * 1000)), mezo('max', 'Maximum (Ft)', String(Math.ceil(legnagyobb / 1000) * 1000)));
      return arak.length ? [sor, uj('small', forint(legkisebb) + ' – ' + forint(legnagyobb), 'ar-tartomany')] : [];
    }
    case 'marka': {
      const lista = ertekek('markak').sort((a, b) => a.localeCompare(b));
      const elemek = [];
      if (lista.length > 8) {
        const k = uj('input');
        k.type = 'search';
        k.placeholder = tr('Márka keresése');
        k.value = markaSzoveg;
        k.dataset.fokusz = 'markaKereso';
        k.oninput = () => { markaSzoveg = k.value; szurosavRajz(); };
        elemek.push(k);
      }
      for (const m of lista) if (m.toLowerCase().includes(markaSzoveg.toLowerCase())) elemek.push(valtoSor(lap, 'markak', m, m));
      return lista.length ? elemek : [];
    }
    case 'tipus': {
      const lista = ertekek('tipusok').sort((a, b) => szamOf(lap, b) - szamOf(lap, a) || tr(a).localeCompare(tr(b)));
      const sorok = lista.map(x => valtoSor(lap, 'tipusok', x, tr(x)));
      // Hosszú lista: az első 8 látszik, a többi egy gombbal nyílik.
      if (sorok.length > 9 && !tipusMind) {
        const tobb = gomb(tr('Továbbiak') + ' (' + (sorok.length - 8) + ')', () => { tipusMind = true; szurosavRajz(); });
        tobb.className = 'link-gomb';
        return [...sorok.slice(0, 8), tobb];
      }
      return sorok;
    }
    case 'kollekcio': {
      const lista = ertekek('kollekciok').sort();
      return lista.length > 1 || szuro.kollekciok.size ? lista.map(x => valtoSor(lap, 'kollekciok', x, tr(x))) : [];
    }
  }
  return [];
}

// ---- Aktív szűrők ----
function aktivDb() {
  return ['kategoriak', 'meretek', 'szinek', 'markak', 'tipusok', 'kollekciok'].reduce((n, k) => n + szuro[k].size, 0)
    + (szuro.min ? 1 : 0) + (szuro.max ? 1 : 0) + (szuro.q ? 1 : 0) + (szuro.csoport ? 1 : 0);
}
function mindenTorlese() {
  for (const k of ['kategoriak', 'meretek', 'szinek', 'markak', 'tipusok', 'kollekciok']) szuro[k].clear();
  Object.assign(szuro, { min: '', max: '', q: '', csoport: '' });
  for (const i of document.querySelectorAll('.ar-sor input')) i.value = '';
}
function aktivRajz() {
  const box = elem('aktiv');
  box.replaceChildren();
  const pirula = (szoveg, torol) => {
    const b = gomb(szoveg + ' ×', () => { torol(); frissit(); });
    b.className = 'chip on';
    b.setAttribute('aria-label', tr('Szűrő törlése') + ': ' + szoveg);
    box.append(b);
  };
  if (szuro.q) pirula('„' + szuro.q + '”', () => szuro.q = '');
  if (szuro.csoport) pirula(tr(CSOPORT_NEVEK[szuro.csoport]), () => szuro.csoport = '');
  for (const k of szuro.kategoriak) pirula(tr(BOLT_KATEGORIA_NEVEK[k]), () => szuro.kategoriak.delete(k));
  for (const m of szuro.meretek) pirula(tr('Méret') + ': ' + m, () => szuro.meretek.delete(m));
  for (const s of szuro.szinek) pirula(tr(s), () => szuro.szinek.delete(s));
  if (szuro.min) pirula('≥ ' + forint(szuro.min), () => szuro.min = '');
  if (szuro.max) pirula('≤ ' + forint(szuro.max), () => szuro.max = '');
  for (const m of szuro.markak) pirula(m, () => szuro.markak.delete(m));
  for (const x of szuro.tipusok) pirula(tr(x), () => szuro.tipusok.delete(x));
  for (const x of szuro.kollekciok) pirula(tr(x), () => szuro.kollekciok.delete(x));
  if (box.children.length > 1) {
    const b = gomb(tr('Összes törlése'), () => { mindenTorlese(); frissit(); });
    b.className = 'link-gomb';
    box.append(b);
  }
  box.hidden = !box.children.length;
}

// A címsor a szűrőket is tárolja, így a nézet megosztható, és a visszalépés is ugyanide hoz.
function cimFrissites() {
  const p = new URLSearchParams();
  if (shop) p.set('shop', shop);
  if (!kedvencek) p.set('nem', szuro.nem);
  const lista = (kulcs, halmaz) => { if (szuro[halmaz].size) p.set(kulcs, [...szuro[halmaz]].join(',')); };
  if (szuro.q) p.set('q', szuro.q);
  if (szuro.csoport) p.set('csoport', szuro.csoport);
  lista('kategoria', 'kategoriak'); lista('meret', 'meretek'); lista('szin', 'szinek'); lista('marka', 'markak');
  lista('tipus', 'tipusok'); lista('kollekcio', 'kollekciok');
  if (szuro.min) p.set('min', szuro.min);
  if (szuro.max) p.set('max', szuro.max);
  history.replaceState(null, '', location.pathname + (p.size ? '?' + p : '') + location.hash);
}

// Ami az oldalon egyáltalán látszhat: a boltban a választott nem kínálata, a kedvenceknél a kedvencek.
function alapLista() {
  alapTermekek = termekek.filter(t => offerFor(t, shop) && (kedvencek ? fav.has(t.TermekID) : nemhezIllik(t, szuro.nem)));
}

function frissit() {
  limit = 24;
  cimFrissites();
  simaValtas(kirajzol);
}

// ---- Telefonos szűrőfiók ----
function fiokNyit(nyit) {
  const panel = elem('szuroPanel');
  panel.classList.toggle('nyitva', nyit);
  elem('szuroHatter').hidden = !nyit;
  elem('szuroNyit').setAttribute('aria-expanded', String(nyit));
  document.documentElement.classList.toggle('szuro-nyitva', nyit);
  if (nyit) elem('szuroZar').focus(); else elem('szuroNyit').focus();
}

oldal(async () => {
  elem('sort').disabled = true;
  try { await adatok(); } finally { elem('sort').disabled = false; }
  fav = new Set(listaim.filter(x => x.Lista === 'kedvenc').map(x => x.TermekID));
  shop = shopPage();
  if (shop) elem('cim').textContent = shop;
  // Indítás a címből: nem, keresés, ruhacsoport, kategória, méret, szín, márka, típus, kollekció, ár.
  const cim = new URLSearchParams(location.search);
  szuro.nem = BOLT_NEMEK.some(([k]) => k === cim.get('nem')) ? cim.get('nem') : boltNeme();
  if (!kedvencek) boltNemeBeallit(szuro.nem);
  szuro.q = cim.get('q') || '';
  if (Object.hasOwn(CSOPORT_NEVEK, cim.get('csoport'))) szuro.csoport = cim.get('csoport');
  const betolt = (kulcs, halmaz) => { for (const x of (cim.get(kulcs) || '').split(',')) if (x) szuro[halmaz].add(x); };
  betolt('kategoria', 'kategoriak'); betolt('meret', 'meretek'); betolt('szin', 'szinek'); betolt('marka', 'markak');
  betolt('tipus', 'tipusok'); betolt('kollekcio', 'kollekciok');
  szuro.min = cim.get('min') || '';
  szuro.max = cim.get('max') || '';
  // Az „én méreteim” a boltban alapból be van kapcsolva, ha már megadtál méreteket. A kedvenceknél nem: ott
  // minden megjelölt darab látszódjon, akkor is, ha más méretben jelölted meg.
  szuro.sajatMeret = !kedvencek && vanMeretem();
  alapLista();
  elem('sort').onchange = frissit;
  elem('szuroTorles').onclick = () => { mindenTorlese(); frissit(); };
  elem('szuroNyit').onclick = () => fiokNyit(true);
  elem('szuroZar').onclick = elem('szuroMutat').onclick = elem('szuroHatter').onclick = () => fiokNyit(false);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && elem('szuroPanel').classList.contains('nyitva')) fiokNyit(false);
  });
  // Ha a képernyő kiszélesedik, a fiók bezárul (asztali nézetben a sáv mindig látszik).
  matchMedia('(min-width:901px)').addEventListener('change', e => { if (e.matches && elem('szuroPanel').classList.contains('nyitva')) fiokNyit(false); });
  frissit();
});
