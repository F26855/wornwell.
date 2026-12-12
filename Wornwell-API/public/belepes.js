// Belépő oldal: bemutatkozás, belépés, regisztráció és szabályzat (három fül egy kártyán).
const fulek = document.querySelectorAll('[role=tab]');
const panelek = document.querySelectorAll('[role=tabpanel]');
const ujJelszo = elem('ujJelszo');
const ujJelszo2 = elem('ujJelszo2');

// Belépés után ide jutsz vissza: a ?vissza= csak saját oldalra mutathat (pl. /bolt.html), más webhelyre nem.
const vissza = new URLSearchParams(location.search).get('vissza') || '';
const cel = /^\/(?![\/\\])/.test(vissza) ? vissza : '/';

// Aki ide jut, az nincs belépve: a fejléc előző fiókja, számlálója és a legutóbbi keresései törlődnek.
localStorage.removeItem('ww-fiok');
localStorage.removeItem('ww-keresesek');
sessionStorage.removeItem('ww-olvasatlan');
document.documentElement.classList.remove('toltes');
nyelvValaszto(elem('nyelvValaszto'));

function fulValtas(nev) {
  for (const ful of fulek) ful.setAttribute('aria-selected', String(ful.dataset.ful === nev));
  for (const panel of panelek) panel.hidden = panel.id !== nev;
  elem('uzenet').hidden = true;
  elem(nev).querySelector('input')?.focus({ preventScroll: true });
}

// Minden fülváltó gomb (a fülek és a szövegben lévő linkgombok) data-ful attribútummal jelzi, hova visz.
document.addEventListener('click', e => {
  const gomb = e.target.closest('[data-ful]');
  if (gomb) simaValtas(() => fulValtas(gomb.dataset.ful));
});

// A második jelszó csak akkor jó, ha egyezik az elsővel.
function egyezesEllenorzes() {
  ujJelszo2.setCustomValidity(ujJelszo2.value && ujJelszo2.value !== ujJelszo.value ? tr('A két jelszó nem egyezik.') : '');
}
ujJelszo.addEventListener('input', egyezesEllenorzes);
ujJelszo2.addEventListener('input', egyezesEllenorzes);
jelszoMero(ujJelszo, elem('jelszoMero'));

// Sikeres belépés: a fejléc rögtön a fiókot mutatja (ui.js), és megyünk tovább a kért oldalra.
function belepett(f) {
  localStorage.setItem('ww-fiok', JSON.stringify({ id: f.id, nev: f.nev, admin: f.admin }));
  location.href = cel;
}

urlap('belepes', async data => belepett(await api('auth/login', 'POST', data)));

// Regisztráció után rögtön be is lépünk.
urlap('regisztracio', async data => {
  await api('auth/register', 'POST', {
    nev: data.nev,
    email: data.email,
    telefon: data.telefon,
    nem: data.nem,
    jelszo: data.jelszo,
    elfogadom: Boolean(data.aszf && data.adatkezeles && data.kor)
  });
  belepett(await api('auth/login', 'POST', { email: data.email, jelszo: data.jelszo }));
});
