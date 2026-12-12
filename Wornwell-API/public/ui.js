// Közös felület a belső oldalakhoz: termékadatok, kis rajzoló segédek és a fejléc (fiók, kosár, keresés, értesítések).
const link = (nev, href) => { const a = uj('a', nev); a.href = href; return a; };
// Napok helyi idő szerint, ÉÉÉÉ-HH-NN alakban (ez a naptár és a napló kulcsa).
const napKulcs = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const MA = napKulcs(new Date());
const urlId = () => new URLSearchParams(location.search).get('id');
let ajanlatok = [];
let listaim = [];

// Termékek, bolti ajánlatok, a saját listáid és méreteid egyszerre.
async function adatok() {
  [termekek, ajanlatok, listaim] = await Promise.all([api('termekek'), api('ajanlatok'), api('gardrob'), loadSizes()]);
  offersById = new Map();
  for (const offer of ajanlatok) {
    for (const id of offer.ids) {
      if (!offersById.has(id)) offersById.set(id, []);
      offersById.get(id).push(offer);
    }
  }
}
function ajanlat(t) {
  return offersFor(t)[0] || { Ar: eladasiAr(t), Bolt: 'Wornwell', Minta: 1 };
}
function hely(t) { return ruhareteg(t.Tipus || t.Kategoria); }
// Egy termékből a próbababán viselhető darab.
function darab(t) { return { id: t.TermekID, hely: hely(t), tipus: t.Tipus, meret: t.Meret, minta: t.MintaTipus, stilus: t.Stilus, nev: t.Cim, kep: t.Kep, szin: t.Szin }; }
function sajatRuhak() { return termekek.filter(t => listaim.some(s => s.Lista === 'sajat' && s.TermekID === t.TermekID)); }
function foto(src, alt) { const img = uj('img'); img.alt = alt; if (src) img.src = src; return img; }
// Kerek profilkép a név kezdőbetűjével (ha nincs feltöltött kép, a betű marad); a cím a buboréksúgó.
function avatarKep(id, nev, cim = nev) {
  const span = uj('span', nev.slice(0, 1).toUpperCase(), 'chat-avatar');
  if (cim) span.title = cim;
  const kep = foto('/api/profilkep/' + id, '');
  kep.onerror = () => kep.remove();
  span.append(kep);
  return span;
}
function baba(darabok, levesz, opts) { return illustracio(darabok, true, levesz, opts); }
// Hibakezelés gombokhoz: a hiba az üzenetsávba kerül.
function vedett(fn) { return async (...args) => { try { await fn(...args); } catch (e) { uzenet(e.message, true); } }; }
// Relatív idő („5 perce”, „tegnap”) a felület nyelvén.
function mikor(d) {
  const mp = (Date.now() - new Date(d)) / 1000;
  if (mp < 60) return tr('most');
  const rtf = new Intl.RelativeTimeFormat(nyelv, { numeric: 'auto' });
  if (mp < 3600) return rtf.format(-Math.round(mp / 60), 'minute');
  if (mp < 86400) return rtf.format(-Math.round(mp / 3600), 'hour');
  return rtf.format(-Math.round(mp / 86400), 'day');
}
// Öt csillagos értékelés: az egér vagy a fókusz alatti csillagig világít, kattintásra menti a pontot.
function csillagok(aktualis, ertekel) {
  const sor = uj('div', undefined, 'rating'), gombok = [];
  const fest = n => gombok.forEach((b, i) => { b.classList.toggle('on', i < n); b.textContent = i < n ? '★' : '☆'; });
  const jelol = () => gombok.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === aktualis)));
  for (let i = 1; i <= 5; i++) {
    const b = gomb('☆', vedett(async () => { await ertekel(i); aktualis = i; jelol(); fest(i); }));
    b.setAttribute('aria-label', i + ' / 5');
    b.onmouseenter = b.onfocus = () => fest(i);
    gombok.push(b);
    sor.append(b);
  }
  sor.onmouseleave = sor.onfocusout = () => fest(aktualis);
  jelol();
  fest(aktualis);
  return sor;
}
// „Ez megvan nekem” és a kedvenc csillag a termékeken.
function listaGomb(t, lista) {
  const fav = lista === 'kedvenc';
  const van = () => listaim.some(s => s.Lista === lista && s.TermekID === t.TermekID);
  const b = gomb('', vedett(async () => {
    const mentve = !van();
    b.disabled = true;
    try {
      await api('gardrob', 'POST', { id: t.TermekID, lista, mentve });
      listaim = listaim.filter(s => s.Lista !== lista || s.TermekID !== t.TermekID);
      if (mentve) listaim.push({ Lista: lista, TermekID: t.TermekID });
      rajz();
      if (location.pathname === '/kedvencek.html') kirajzol();
    } finally {
      b.disabled = false;
    }
  }));
  function rajz() {
    b.className = fav ? 'star' : 'secondary';
    b.textContent = fav ? (van() ? '★' : '☆') : (van() ? '✓ ' + tr('Saját ruhám') : tr('Ez megvan nekem'));
    b.setAttribute('aria-pressed', String(van()));
    b.setAttribute('aria-label', fav ? tr('Kedvenc') + ': ' + tr(t.Cim) : b.textContent);
  }
  rajz();
  return b;
}

// ---- Fejléc: menü ----
// Mobilon a menü vízszintesen görgethető: a kijelölt pont már az első képen középen látszik.
const aktivMenu = document.querySelector('.menu [aria-current=page]');
if (aktivMenu) {
  const menu = aktivMenu.parentElement;
  menu.scrollLeft += aktivMenu.getBoundingClientRect().left - menu.getBoundingClientRect().left - (menu.clientWidth - aktivMenu.offsetWidth) / 2;
}

// ---- Fejléc: lenyíló panelek ----
// A fiókmenü, a kosár és az értesítések panelje: egyszerre egy van nyitva; kívülre kattintva vagy Esc-re bezárul.
const PANELEK = [['fiokLink', 'accountMenu'], ['cartOpen', 'kosarPanel'], ['ertesitesNyit', 'ertesitesPanel']];
function panelZar() {
  for (const [gombId, panelId] of PANELEK) {
    elem(panelId).hidden = true;
    elem(gombId).setAttribute('aria-expanded', 'false');
  }
}
function panelNyit(gombId, panelId) {
  panelZar();
  elem(panelId).hidden = false;
  elem(gombId).setAttribute('aria-expanded', 'true');
}
document.addEventListener('pointerdown', e => {
  if (!e.target.closest('.account, .cart-wrap, .ertesites-wrap')) panelZar();
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const nyitott = PANELEK.find(([, panelId]) => !elem(panelId).hidden);
  if (nyitott) { panelZar(); elem(nyitott[0]).focus(); }
});

// ---- Fejléc: fiók ----
// A fiókgomb a név kezdőbetűje és a profilkép. Az előző oldalon látott fiók azonnal kirajzolódik (így
// oldalváltáskor nem villan fel üres kör), a szerver válasza után pedig frissül, ha változott.
let rajzoltFiok = '';
function fiokGomb(f) {
  const kulcs = JSON.stringify(f);
  if (kulcs === rajzoltFiok) return;
  rajzoltFiok = kulcs;
  localStorage.setItem('ww-fiok', kulcs);
  const a = elem('fiokLink');
  a.textContent = f.nev.slice(0, 1).toUpperCase();
  const kep = foto('/api/profilkep/' + f.id, '');
  kep.onerror = () => kep.remove();
  a.append(kep);
  elem('adminNav').hidden = !f.admin;
}
// Az oldal() hívja a belépés ellenőrzése után.
function fejlecFiok() {
  fiokGomb({ id: fiok.id, nev: fiok.nev, admin: fiok.admin });
  ertesitesekIndit();
}
async function kijelentkezes() {
  await api('auth/logout', 'POST');
  kosarTorles();
  localStorage.removeItem('ww-fiok');
  localStorage.removeItem(KERESES_KULCS);
  location.href = '/belepes.html';
}
try { fiokGomb(JSON.parse(localStorage.getItem('ww-fiok'))); } catch {}
elem('fiokLink').addEventListener('click', e => {
  e.preventDefault();
  if (elem('accountMenu').hidden) panelNyit('fiokLink', 'accountMenu'); else panelZar();
});
elem('kilepNav').addEventListener('click', vedett(kijelentkezes));

// ---- Fejléc: kosár ----
// Lenyíló panel; a tételek boltonként csoportosítva, mert minden bolt külön szállít.
const kosarPanel = elem('kosarPanel');
// A számláló betöltéskor csak beíródik, változáskor egy kicsit meg is ugrik.
function kosarSzamlalo(animal) {
  const szamlalo = elem('darab');
  const db = String(kosar.reduce((n, t) => n + t.db, 0));
  if (szamlalo.textContent === db) return;
  szamlalo.textContent = db;
  if (!animal) return;
  szamlalo.classList.remove('bump');
  void szamlalo.offsetWidth;
  szamlalo.classList.add('bump');
}
kosarSzamlalo(false);

async function kosarNyit() {
  if (!offersById.size) await adatok();
  kosarRajz();
  panelNyit('cartOpen', 'kosarPanel');
}
function kosarRajz() {
  const fej = uj('div', undefined, 'heading');
  fej.append(uj('h2', tr('Kosár')), gomb(tr('Bezárás') + ' ×', panelZar));
  kosarPanel.replaceChildren(fej);
  if (!kosar.length) { kosarPanel.append(uj('p', tr('A kosarad üres.'))); return; }
  let total = 0, ervenyes = true, utolsoBolt = null;
  const tetelek = [], osszesito = [];
  for (const sor of [...kosar].sort((a, b) => (a.bolt || '').localeCompare(b.bolt || ''))) {
    const t = termekek.find(t => t.TermekID === sor.id);
    const offer = t && offerFor(t, sor.bolt);
    const row = uj('article', undefined, 'cartrow');
    const remove = gomb(tr('Törlés'), () => {
      kosar = kosar.filter(x => x !== sor);
      kosarMentes();
      kosarRajz();
      uzenet(tr('Törölve a kosárból') + (t ? ': ' + t.Cim : '.'));
    });
    if (!offer) { row.append(tr('Már nem elérhető'), remove); ervenyes = false; kosarPanel.append(row); continue; }
    // Új bolt: szállítmányfejléc a bolt nevével és a várható szállítással.
    if (offer.Bolt !== utolsoBolt) {
      utolsoBolt = offer.Bolt;
      const group = uj('h4', undefined, 'shipment');
      group.append(sellerLink(offer), uj('small', delivery(offer)));
      kosarPanel.append(group);
    }
    const ar = Number(offer.Ar);
    total += ar * sor.db;
    tetelek.push({ id: t.TermekID, db: sor.db, ar, bolt: offer.Bolt });
    osszesito.push({ nev: t.Cim, meret: t.Meret, bolt: offer.Bolt, db: sor.db, ar, kep: t.Kep });
    const info = uj('div');
    info.append(uj('strong', t.Cim), uj('p', t.Meret + ' · ' + offer.Bolt), swatch(t.Szin), uj('small', forint(ar) + ' / ' + tr('db')));
    const qty = uj('input');
    qty.type = 'number'; qty.min = 1; qty.max = Math.min(99, t.Keszleten); qty.value = sor.db;
    qty.setAttribute('aria-label', t.Cim + ' · ' + tr('Mennyiség'));
    // A készletnél többet beírva a legtöbb elérhető darab marad a kosárban (nem vész el csendben a módosítás).
    qty.addEventListener('change', () => {
      const n = Math.round(Number(qty.value)), max = Number(qty.max);
      if (n >= 1 && max >= 1) {
        sor.db = Math.min(n, max);
        if (n > max) uzenet(tr('Elérhető') + ': ' + max + ' ' + tr('db'), true);
      }
      kosarMentes();
      kosarRajz();
    });
    if (kosar.filter(x => x.id === t.TermekID).reduce((n, x) => n + x.db, 0) > t.Keszleten) {
      ervenyes = false;
      info.append(uj('p', tr('Elérhető') + ': ' + t.Keszleten + ' ' + tr('db')));
    }
    row.append(safeImage(t), info, qty, remove);
    kosarPanel.append(row);
  }
  const err = uj('p');
  err.setAttribute('role', 'status');
  const pay = gomb(tr('Tovább a fizetéshez'), async () => {
    pay.disabled = true;
    try {
      const r = await api('fizetes', 'POST', { tetelek });
      // A fizetési oldal innen tudja, mely tételek kerültek fizetésre.
      sessionStorage.setItem('ww-fizetes', JSON.stringify({ tetelek, osszesito, total }));
      location.assign(r.url);
    } catch (e) {
      err.textContent = e.message;
      pay.disabled = false;
    }
  });
  pay.disabled = !ervenyes;
  const urit = gomb(tr('Kosár ürítése'), () => {
    if (!confirm(tr('Biztosan üríted a kosarat?'))) return;
    kosar = [];
    kosarMentes();
    kosarRajz();
    uzenet(tr('Kosár ürítve.'));
  });
  urit.className = 'secondary';
  kosarPanel.append(uj('h3', tr('Összesen') + ' ' + forint(total)), pay, urit, err);
}
elem('cartOpen').addEventListener('click', vedett(async () => {
  if (kosarPanel.hidden) await kosarNyit(); else panelZar();
}));
// Másik lapon módosított kosár: itt is frissül.
addEventListener('storage', e => {
  if (e.key !== KOSAR_KULCS) return;
  kosar = kosarBetoltes();
  kosarSzamlalo(true);
  if (!kosarPanel.hidden) kosarRajz();
});

// ---- Fejléc: keresés ----
// Oldalak, szettek, barátok és termékek egy helyen (Ctrl+K vagy /). Üres mezőnél javaslatok (teljes kínálat,
// ruhacsoportok, márkák) és a legutóbbi kereséseid látszanak, gépeléskor a találatok csoportonként.
const kereso = uj('dialog', undefined, 'kereso');
const keresoBelso = uj('div', undefined, 'kereso-belso');
const keresoFej = uj('div', undefined, 'kereso-fej');
const keresoMezo = uj('input');
const keresoZar = gomb('×', () => kereso.close());
const keresoUres = uj('div', undefined, 'kereso-ures');
const keresoLista = uj('ul', undefined, 'kereso-lista');
keresoMezo.type = 'search';
keresoMezo.autocomplete = 'off';
keresoMezo.placeholder = 'Oldal, szett, barát vagy termék…';
keresoMezo.setAttribute('aria-label', 'Keresés');
keresoZar.className = 'icon-btn';
keresoZar.setAttribute('aria-label', 'Bezárás');
keresoLista.setAttribute('role', 'listbox');
keresoFej.append(keresoMezo, keresoZar);
keresoBelso.append(keresoFej, keresoUres, keresoLista, uj('p', '↑ ↓ · Enter · Esc', 'kereso-tipp'));
kereso.append(keresoBelso);
document.body.append(kereso);
const OLDALAK = [['Ma', '/'], ['Naptár', '/naptar.html'], ['Szettjeim', '/szettek.html'], ['Set Deck', '/deck.html'], ['Barátok', '/baratok.html'], ['Hírfolyam', '/hirfolyam.html'], ['Bolt', '/bolt.html'], ['Kedvencek', '/kedvencek.html'], ['Profilom', '/profil.html'], ['Rendeléseim', '/profil.html#rendelesek']];
let keresoAdat = null, talalatok = [], kijelolt = 0;

// A legutóbbi keresések a böngészőben (legfeljebb 6, a legújabb elöl); kijelentkezéskor törlődnek.
const KERESES_KULCS = 'ww-keresesek';
function korabbiKeresesek() {
  try {
    const lista = JSON.parse(localStorage.getItem(KERESES_KULCS));
    return Array.isArray(lista) ? lista.filter(x => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
function keresesMentes(szoveg) {
  if (szoveg.length < 2) return;
  const tobbi = korabbiKeresesek().filter(x => x.toLowerCase() !== szoveg.toLowerCase());
  localStorage.setItem(KERESES_KULCS, JSON.stringify([szoveg, ...tobbi].slice(0, 6)));
}
function keresesTorles(szoveg) {
  localStorage.setItem(KERESES_KULCS, JSON.stringify(korabbiKeresesek().filter(x => x !== szoveg)));
}

// Üres mező: javaslatok chipekben (a boltba visznek), alattuk a legutóbbi kereséseid, mindegyik törölhető.
function keresoJavaslatok() {
  const javaslatok = uj('div', undefined, 'chipek');
  javaslatok.append(link(tr('Teljes kínálat'), '/bolt.html'));
  for (const [kulcs, nev] of Object.entries(CSOPORT_NEVEK)) javaslatok.append(link(tr(nev), '/bolt.html?csoport=' + kulcs));
  const elemek = [uj('h3', tr('Javaslatok')), javaslatok];
  // A márkák a modelljeik száma szerint, amint a termékek betöltődtek.
  const modellek = new Map();
  for (const t of termekek) {
    if (!t.Marka || !ajanlhato(t)) continue;
    if (!modellek.has(t.Marka)) modellek.set(t.Marka, new Set());
    modellek.get(t.Marka).add(modelKey(t));
  }
  if (modellek.size) {
    const markak = uj('div', undefined, 'chipek');
    const sorrend = [...modellek].sort((a, b) => b[1].size - a[1].size).slice(0, 8);
    for (const [marka] of sorrend) markak.append(link(marka, '/bolt.html?marka=' + encodeURIComponent(marka)));
    elemek.push(uj('h3', tr('Márkák')), markak);
  }
  const korabbiak = korabbiKeresesek();
  if (korabbiak.length) {
    const lista = uj('ul', undefined, 'kereso-elozmenyek');
    for (const szoveg of korabbiak) {
      // A keresésre kattintva újra lefut, a × törli a listából.
      const ujra = gomb(szoveg, () => {
        keresoMezo.value = szoveg;
        kijelolt = 0;
        keresoRajz();
        keresoMezo.focus();
      });
      ujra.className = 'kereso-elozmeny';
      const torol = gomb('×', () => {
        keresesTorles(szoveg);
        keresoRajz();
        keresoMezo.focus();
      });
      torol.className = 'icon-btn';
      torol.setAttribute('aria-label', tr('Törlés') + ': ' + szoveg);
      const li = uj('li');
      li.append(ujra, torol);
      lista.append(li);
    }
    elemek.push(uj('h3', tr('Legutóbbi kereséseid')), lista);
  }
  return elemek;
}

function keresoRajz() {
  const szoveg = keresoMezo.value.trim();
  const q = szoveg.toLowerCase();
  // Üres mezőnél a javaslatok, gépeléskor a találatok látszanak.
  keresoUres.hidden = Boolean(q);
  keresoLista.hidden = !q;
  talalatok = [];
  keresoLista.replaceChildren();
  if (!q) {
    keresoUres.replaceChildren(...keresoJavaslatok());
    return;
  }
  const egyezik = (...mezok) => mezok.some(v => v && (String(v).toLowerCase().includes(q) || String(tr(v)).toLowerCase().includes(q)));
  talalatok = OLDALAK.filter(([nev]) => egyezik(nev)).map(([nev, href]) => ({ csoport: 'Oldalak', nev: tr(nev), href }));
  if (keresoAdat) {
    for (const s of keresoAdat.szettek) if (egyezik(s.Nev)) talalatok.push({ csoport: 'Szettjeim', nev: s.Nev, href: '/szettek.html?id=' + s.Kulcs });
    for (const b of keresoAdat.baratok) if (egyezik(b.nev)) talalatok.push({ csoport: 'Barátok', nev: b.nev, href: '/baratok.html?barat=' + b.id });
  }
  // Termékek: modellenként egy, legfeljebb 8; utánuk egy sor a bolt összes találatához.
  const latott = new Set();
  for (const t of termekek) {
    if (latott.size >= 8) break;
    if (latott.has(modelKey(t)) || !ajanlhato(t) || !offersFor(t).length || !egyezik(t.Cim, t.Marka, t.Tipus)) continue;
    latott.add(modelKey(t));
    talalatok.push({ csoport: 'Bolt', nev: t.Cim, info: [t.Marka, tr(t.Tipus)].filter(Boolean).join(' · '), href: '/termek.html?id=' + t.TermekID, kep: t.Kep });
  }
  if (latott.size) talalatok.push({ csoport: 'Bolt', nev: tr('Összes találat a boltban') + ' →', href: '/bolt.html?q=' + encodeURIComponent(szoveg) });
  kijelolt = Math.min(kijelolt, Math.max(0, talalatok.length - 1));
  let csoport;
  talalatok.forEach((x, i) => {
    if (x.csoport !== csoport) {
      csoport = x.csoport;
      keresoLista.append(uj('li', tr(csoport), 'kereso-csoport'));
    }
    const a = link('', x.href);
    a.id = 'talalat' + i;
    a.setAttribute('role', 'option');
    if (x.kep) {
      const img = foto(x.kep, '');
      img.loading = 'lazy';
      img.onerror = () => img.remove();
      a.append(img);
    }
    a.append(uj('span', x.nev));
    if (x.info) a.append(uj('small', x.info));
    a.onmousemove = () => {
      if (kijelolt !== i) {
        kijelolt = i;
        keresoJelol();
      }
    };
    // A találatra kattintva a keresés a legutóbbiak közé kerül.
    a.onclick = () => {
      keresesMentes(szoveg);
      kereso.close();
    };
    const li = uj('li');
    li.append(a);
    keresoLista.append(li);
  });
  if (!talalatok.length) keresoLista.append(uj('li', tr('Nincs találat.'), 'kereso-csoport'));
  keresoJelol();
}
function keresoJelol() {
  for (const a of keresoLista.querySelectorAll('[role=option]')) a.setAttribute('aria-selected', String(a.id === 'talalat' + kijelolt));
  keresoLista.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
}
async function keresoNyit() {
  if (kereso.open) return;
  keresoMezo.value = '';
  kijelolt = 0;
  keresoRajz();
  kereso.showModal();
  if (keresoAdat) return;
  try {
    if (!offersById.size) await adatok();
    const [szettek, baratok] = await Promise.all([api('szettek'), api('baratok')]);
    keresoAdat = { szettek, baratok: baratok.filter(b => b.Elfogadva) };
  } catch {
    keresoAdat = { szettek: [], baratok: [] };
  }
  if (kereso.open) keresoRajz();
}
keresoMezo.addEventListener('input', () => {
  kijelolt = 0;
  keresoRajz();
});
keresoMezo.addEventListener('keydown', e => {
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && talalatok.length) {
    e.preventDefault();
    kijelolt = (kijelolt + (e.key === 'ArrowDown' ? 1 : -1) + talalatok.length) % talalatok.length;
    keresoJelol();
  }
  if (e.key === 'Enter' && talalatok[kijelolt]) {
    e.preventDefault();
    keresesMentes(keresoMezo.value.trim());
    kereso.close();
    location.href = talalatok[kijelolt].href;
  }
});
kereso.addEventListener('click', e => {
  if (e.target === kereso) kereso.close();
});
elem('keresoNyit').addEventListener('click', keresoNyit);
document.addEventListener('keydown', e => {
  if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !e.target.closest('input,textarea,select,[contenteditable]'))) {
    e.preventDefault();
    keresoNyit();
  }
});

// ---- Fejléc: értesítések ----
// Harang a fejlécben, olvasatlan-számláló és lenyíló lista. Félpercenként frissül.
const ERTESITES_IKON = { barat: '👋', uzenet: '💬', ertekeles: '★', rendeles: '📦', naplo: '📅', udv: '✨', kedvenc: '🏷️', licit: '🤝', kedveles: '♥', komment: '💬' };
const harang = elem('ertesitesNyit'), ertesitesPanel = elem('ertesitesPanel');
let ertesitesek = { lista: [], olvasatlan: Number(sessionStorage.getItem('ww-olvasatlan')) || 0 };
// Az olvasatlanok száma az előző oldalról azonnal látszik; a friss adat félpercenként jön.
function ertesitesSzamlalo() {
  const n = ertesitesek.olvasatlan, szam = elem('ertesitesSzam');
  sessionStorage.setItem('ww-olvasatlan', n);
  szam.hidden = !n;
  szam.textContent = n > 9 ? '9+' : String(n);
  harang.classList.toggle('van-uj', n > 0);
  harang.setAttribute('aria-label', tr('Értesítések') + (n ? ' (' + n + ')' : ''));
}
ertesitesSzamlalo();
function ertesitesRajz() {
  const fej = uj('div', undefined, 'ertesites-fej');
  fej.append(uj('h2', tr('Értesítések')));
  const mind = gomb(tr('Mind olvasott'), vedett(async () => {
    await api('ertesitesek/olvasva', 'POST', {});
    ertesitesek.lista.forEach(x => x.Olvasva = 1);
    ertesitesek.olvasatlan = 0;
    ertesitesSzamlalo();
    ertesitesRajz();
  }));
  mind.className = 'link-gomb';
  mind.disabled = !ertesitesek.olvasatlan;
  fej.append(mind);
  const ul = uj('ul');
  for (const x of ertesitesek.lista) {
    const li = uj('li');
    const a = link('', x.Link || '#');
    a.className = 'ertesites' + (x.Olvasva ? '' : ' uj');
    a.append(uj('span', ERTESITES_IKON[x.Tipus] || '•', 'ertesites-ikon'));
    const t = uj('span', undefined, 'ertesites-szoveg');
    t.append(uj('span', tr(x.Szoveg)), uj('small', mikor(x.Datum)));
    a.append(t);
    // Olvasottnak jelöl, majd a linkre visz. Az ugyanazon az oldalon lévő horgony (pl. #rendelesek) nem tölti újra
    // az oldalt, ezért a számláló és a lista itt frissül, a panel pedig bezárul.
    a.addEventListener('click', async e => {
      if (!x.Olvasva) {
        e.preventDefault();
        await api('ertesitesek/olvasva', 'POST', { id: x.ID }).catch(() => {});
        x.Olvasva = 1;
        ertesitesek.olvasatlan = Math.max(0, ertesitesek.olvasatlan - 1);
        ertesitesSzamlalo();
        ertesitesRajz();
        if (x.Link) location.href = x.Link;
      }
      if (x.Link) panelZar();
    });
    li.append(a);
    ul.append(li);
  }
  if (!ertesitesek.lista.length) ul.append(uj('li', tr('Nincs értesítésed.'), 'ures'));
  ertesitesPanel.replaceChildren(fej, ul);
  if (ertesitesek.lista.some(x => x.Olvasva)) {
    const torol = gomb(tr('Olvasottak törlése'), vedett(async () => {
      await api('ertesitesek', 'DELETE');
      ertesitesek.lista = ertesitesek.lista.filter(x => !x.Olvasva);
      ertesitesRajz();
    }));
    torol.className = 'link-gomb ertesites-torol';
    ertesitesPanel.append(torol);
  }
}
async function ertesitesFrissit() {
  if (document.hidden) return;
  try {
    const friss = await api('ertesitesek');
    // Új értesítésnél a harang megrezzen.
    if (friss.olvasatlan > ertesitesek.olvasatlan && ertesitesek.lista.length) {
      harang.classList.remove('rezeg');
      void harang.offsetWidth;
      harang.classList.add('rezeg');
    }
    ertesitesek = friss;
    ertesitesSzamlalo();
    if (!ertesitesPanel.hidden) ertesitesRajz();
  } catch {}
}
function ertesitesekIndit() {
  harang.addEventListener('click', async () => {
    if (!ertesitesPanel.hidden) return panelZar();
    ertesitesRajz();
    panelNyit('ertesitesNyit', 'ertesitesPanel');
    await ertesitesFrissit();
    ertesitesRajz();
  });
  document.addEventListener('visibilitychange', ertesitesFrissit);
  ertesitesFrissit();
  setInterval(ertesitesFrissit, 30000);
}

// A stáblistának és a 404-es oldalnak nincs saját oldalszkriptje, csak a közös fejléc kell nekik.
if (document.body.hasAttribute('data-statikus')) oldal(() => {});
