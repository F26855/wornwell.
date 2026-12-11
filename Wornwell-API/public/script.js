// Közös alapok minden oldalhoz: rövid segédfüggvények, API-hívás, üzenetsáv, kosár és az oldalak indítása.
const elem = id => document.getElementById(id);
const forint = ar => Number(ar).toLocaleString('hu-HU') + ' Ft';
const eladasiAr = t => Number(t.AkciosAr ?? t.Ar);
let termekek = [];
let fiok = null;

// Rövid üzenet az oldal tetején (8 mp után eltűnik); hibánál más a színe.
let uzenetId;
function uzenet(szoveg, hiba = false) {
  const p = elem('uzenet');
  p.textContent = szoveg;
  p.hidden = false;
  p.classList.toggle('hiba', hiba);
  clearTimeout(uzenetId);
  uzenetId = setTimeout(() => p.hidden = true, 8000);
}

// Hívás a szerver felé; hibánál a szerver üzenete kerül a kivételbe.
async function api(url, method = 'GET', adat) {
  const options = { method };
  if (adat) {
    options.headers = { 'Content-Type': 'application/json' };
    options.body = JSON.stringify(adat);
  }
  const valasz = await fetch('/api/' + url, options);
  const json = await valasz.json().catch(() => ({}));
  if (!valasz.ok) throw new Error(json.error || 'A művelet nem sikerült.');
  return json;
}

function uj(tag, szoveg, osztaly) {
  const node = document.createElement(tag);
  if (szoveg !== undefined) node.textContent = szoveg;
  if (osztaly) node.className = osztaly;
  return node;
}

function gomb(szoveg, muvelet) {
  const button = uj('button', szoveg);
  button.type = 'button';
  button.addEventListener('click', muvelet);
  return button;
}

// Űrlap beküldése: a mezők egy objektumba kerülnek; amíg fut, a gomb nem nyomható újra.
function urlap(id, muvelet) {
  const form = elem(id);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button[type=submit], button:not([type])');
    button.disabled = true;
    try {
      await muvelet(Object.fromEntries(new FormData(form)));
    } catch (err) {
      uzenet(err.message, true);
    } finally {
      button.disabled = false;
    }
  });
}

// ---- Jelszó ----
// Erős jelszó: legalább 8 karakter, kisbetű, nagybetű és szám (a szerver ugyanezt ellenőrzi).
const JELSZO_FELTETELEK = [
  ['Legalább 8 karakter', j => j.length >= 8],
  ['Kisbetű', j => /\p{Ll}/u.test(j)],
  ['Nagybetű', j => /\p{Lu}/u.test(j)],
  ['Szám', j => /\d/.test(j)]
];
// Négy szint: a vonal alapból piros, aztán sárga, narancs és zöld – zöld jelszóval lehet regisztrálni.
const JELSZO_SZINTEK = ['Gyenge jelszó', 'Gyenge jelszó', 'Közepes jelszó', 'Majdnem jó jelszó', 'Erős jelszó'];

// Jelszómérő a mező alá: a színes vonal, a szint neve és a feltételek pipálva.
function jelszoMero(input, mero) {
  mero.classList.add('jelszo-mero');
  mero.innerHTML = `
    <div class="mero-csik" aria-hidden="true"><i></i></div>
    <p class="mero-szint" aria-live="polite"></p>
    <ul class="mero-lista">${JELSZO_FELTETELEK.map(([nev]) => `<li>${tr(nev)}</li>`).join('')}</ul>`;
  const szint = mero.querySelector('.mero-szint');
  const pontok = mero.querySelectorAll('li');
  function frissit() {
    const teljesul = JELSZO_FELTETELEK.map(([, jo]) => jo(input.value));
    const pont = teljesul.filter(Boolean).length;
    mero.dataset.szint = Math.max(1, pont);
    szint.textContent = tr(JELSZO_SZINTEK[pont]);
    pontok.forEach((li, i) => li.classList.toggle('kesz', teljesul[i]));
    input.setCustomValidity(pont === 4 ? '' : tr('A jelszó legalább 8 karakter legyen, és legyen benne kisbetű, nagybetű és szám.'));
  }
  input.addEventListener('input', frissit);
  input.form.addEventListener('reset', () => setTimeout(frissit));
  frissit();
}

// Szem gomb a jelszómezők mellett: megmutatja vagy elrejti a beírt jelszót.
document.addEventListener('click', e => {
  const szem = e.target.closest('.szem');
  if (!szem) return;
  const input = szem.previousElementSibling;
  const mutat = input.type === 'password';
  input.type = mutat ? 'text' : 'password';
  szem.setAttribute('aria-pressed', String(mutat));
  szem.setAttribute('aria-label', tr(mutat ? 'Jelszó elrejtése' : 'Jelszó megjelenítése'));
});

// ---- Kosár ----
// A kosár a böngészőben marad (localStorage), így bezárás után is megvan: [{ id, db, bolt }].
const KOSAR_KULCS = 'wornwell-kosar';
function kosarBetoltes() {
  try {
    const mentett = JSON.parse(localStorage.getItem(KOSAR_KULCS));
    return Array.isArray(mentett) ? mentett : [];
  } catch {
    return [];
  }
}
let kosar = kosarBetoltes();

function kosarMentes() {
  localStorage.setItem(KOSAR_KULCS, JSON.stringify(kosar));
  kosarSzamlalo(true);
}

function kosarTorles() {
  localStorage.removeItem(KOSAR_KULCS);
}

// Fizetés után csak a kifizetett tételek kerülnek ki a kosárból (a közben, pl. másik lapon hozzáadottak maradnak);
// ha nem tudjuk, mi lett kifizetve, az egész kosár ürül.
function kosarbolKivesz(fizetett) {
  kosar = Array.isArray(fizetett)
    ? kosarBetoltes().filter(x => !fizetett.some(t => t.id === x.id && (!x.bolt || x.bolt === t.bolt)))
    : [];
  kosarMentes();
}

// ---- Oldalak indítása ----
// Minden belső oldal így indul: lekérjük a belépett fiókot, kitöltjük a fejlécet, majd jön az oldal saját része.
// A tartalom csak akkor úszik be, amikor már minden adat a helyén van (lásd tema.js).
async function oldal(indit) {
  try {
    fiok = await api('auth/me');
    if (!belepesKell()) return;
    fejlecFiok();
    await indit();
  } catch (err) {
    uzenet(err.message, true);
  } finally {
    requestAnimationFrame(() => document.documentElement.classList.remove('toltes'));
  }
}

// Ha lejárt a belépés, a belépő oldalra visz, és utána ide jön vissza.
function belepesKell() {
  if (fiok) return true;
  location.replace('/belepes.html?vissza=' + encodeURIComponent(location.pathname + location.search + location.hash));
  return false;
}
