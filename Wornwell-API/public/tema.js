// Ez a szkript a <head>-ben fut, még a rajzolás előtt: téma, nyelv és a betöltés jelzése, így nem villan semmi.

// ---- Téma ----
const THEME_KEY = 'ww-theme';
const rendszerSotet = matchMedia('(prefers-color-scheme: dark)');

function getPreferredTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === 'dark' || saved === 'light') return saved;
  return rendszerSotet.matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.getElementById('themeToggle')?.setAttribute('aria-pressed', String(theme === 'dark'));
  // A profil témaválasztója mindig a mentett beállítást mutatja (a fejléc gombja is válthat).
  const valaszto = document.getElementById('temaValaszto');
  if (valaszto) valaszto.value = localStorage.getItem(THEME_KEY) || '';
}

function initTheme() {
  applyTheme(getPreferredTheme());
}

initTheme();
rendszerSotet.addEventListener('change', initTheme);

// Ha a rendszerben a „kevesebb mozgás” be van kapcsolva, a JavaScriptből indított animációk is elmaradnak.
const kevesMozgas = matchMedia('(prefers-reduced-motion: reduce)');

// Sima átmenet (View Transitions API), ahol a böngésző tudja; máshol azonnali váltás.
function simaValtas(fn) {
  // Betöltés közben nem indítunk saját átmenetet: az megszakítaná az oldalváltás animációját.
  const betoltes = document.documentElement.classList.contains('toltes') || document.activeViewTransition;
  if (betoltes || !document.startViewTransition || kevesMozgas.matches) {
    return Promise.resolve().then(fn);
  }
  const atmenet = document.startViewTransition(fn);
  atmenet.finished.catch(() => {});
  return atmenet.updateCallbackDone;
}

// A témagomb (fejléc, belépő oldal): az új téma körben terül szét a gombtól.
document.addEventListener('click', e => {
  const gomb = e.target.closest('#themeToggle');
  if (!gomb) return;
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, theme);
  const r = gomb.getBoundingClientRect(), gyoker = document.documentElement;
  gyoker.style.setProperty('--vx', r.left + r.width / 2 + 'px');
  gyoker.style.setProperty('--vy', r.top + r.height / 2 + 'px');
  gyoker.classList.add('tema-valtas');
  simaValtas(() => applyTheme(theme)).finally(() => setTimeout(() => gyoker.classList.remove('tema-valtas'), 700));
});

// ---- Nyelv ----
const nyelvek = ['hu', 'en', 'de', 'fr', 'es'];
const NYELV_NEVEK = ['Magyar', 'English', 'Deutsch', 'Français', 'Español'];
const nyelv = nyelvek.includes(localStorage.getItem('ww-lang')) ? localStorage.getItem('ww-lang') : 'hu';
document.documentElement.lang = nyelv;

// Nyelvválasztó (profil, belépő oldal): váltáskor az oldal újratöltődik az új nyelven.
function nyelvValaszto(select) {
  nyelvek.forEach((kod, i) => select.add(new Option(NYELV_NEVEK[i], kod)));
  select.value = nyelv;
  select.addEventListener('change', () => {
    localStorage.setItem('ww-lang', select.value);
    location.reload();
  });
}

// Visszalépéskor a böngésző a korábbi oldalt a régi állapotában hozhatja vissza (bfcache): ha közben
// más nyelvet választottál, újratöltjük. Egy másik lapon váltott téma vagy nyelv itt is érvényes lesz.
addEventListener('pageshow', e => {
  initTheme();
  if (e.persisted && document.documentElement.lang !== (localStorage.getItem('ww-lang') || 'hu')) location.reload();
});
addEventListener('storage', e => {
  if (e.key === THEME_KEY) initTheme();
  if (e.key === 'ww-lang') location.reload();
});

// ---- Betöltés ----
// Amíg az oldal adatai töltődnek, a tartalom rejtve marad, így nem ugrálnak be darabonként az elemek.
// A script.js oldal() függvénye veszi le; ha valami elakadna, 2,5 mp után magától is eltűnik.
document.documentElement.classList.add('toltes');
const toltesVege = setTimeout(() => document.documentElement.classList.remove('toltes'), 2500);

// ---- Oldalváltás ----
// A menü sorrendje adja az irányt: jobbra lépve balra úszik ki a régi oldal, visszalépve fordítva
// (a stílusa a style.css „Oldalváltás” részében). Az aloldalak a menüpontjukhoz tartoznak.
const MENU_SORREND = ['/', '/naptar.html', '/szettek.html', '/baratok.html', '/hirfolyam.html', '/bolt.html'];
const MENU_CSOPORT = { '/index.html': '/', '/deck.html': '/szettek.html', '/termek.html': '/bolt.html', '/kedvencek.html': '/bolt.html' };
function menuHely(url) {
  const utvonal = new URL(url, location.href).pathname;
  return MENU_SORREND.indexOf(MENU_CSOPORT[utvonal] || utvonal);
}
function atmenetTipusok(honnan, hova) {
  const a = menuHely(honnan), b = menuHely(hova);
  return a >= 0 && b >= 0 && b < a ? ['oldal', 'vissza'] : ['oldal'];
}
addEventListener('pageswap', e => {
  // Elnavigáláskor a régi oldal már ne változzon: az megszakítaná az átmenetet.
  clearTimeout(toltesVege);
  if (!e.viewTransition || !e.activation?.entry) return;
  for (const t of atmenetTipusok(location.href, e.activation.entry.url)) e.viewTransition.types.add(t);
});
addEventListener('pagereveal', e => {
  const elozo = window.navigation?.activation?.from?.url;
  if (!e.viewTransition || !elozo) return;
  const tipusok = atmenetTipusok(elozo, location.href);
  for (const t of tipusok) e.viewTransition.types.add(t);
  // Az új tartalom a menü irányából úszik be (a :root.toltes stílus használja).
  document.documentElement.style.setProperty('--be-irany', tipusok.includes('vissza') ? -1 : 1);
});
