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

// ---- Apró mozgások ----
// Mind a Web Animations API-val megy (elem.animate), így nem kell osztályokat ki-be kapcsolgatni.
// Ha a rendszerben a „kevesebb mozgás” be van kapcsolva, egyik sem fut (a kevesMozgas a tema.js-ben van).

// Hibánál a mező (vagy gomb) megrázkódik; minden kilengés kisebb az előzőnél, az utolsó a legkisebb.
function razkod(el) {
  if (kevesMozgas.matches) return;
  el.animate({ translate: ['0', '-9px', '8px', '-6px', '4px', '-2px', '0'] }, { duration: 420, easing: 'ease-out' });
}

// Szövegcsere lágy elmosással: az új felirat elmosódva, kicsit kisebben érkezik, és kiélesedik.
// A felirat egy <span>-be kerül; az osztály ezt kapja (pl. 'csillamlo' a „Feldolgozás…” csillogásához).
function szovegCsere(el, szoveg, osztaly) {
  const span = uj('span', undefined, osztaly);
  // Szöveg helyett tömb is jöhet, ha ikon is kell a felirat elé: [ikon('pipa'), ' Kész'].
  if (Array.isArray(szoveg)) span.append(...szoveg);
  else span.textContent = szoveg;
  span.style.display = 'inline-block';
  el.replaceChildren(span);
  if (kevesMozgas.matches) return;
  span.animate({ opacity: [0, 1], filter: ['blur(6px)', 'blur(0)'], scale: [0.85, 1] }, { duration: 320, easing: 'ease-out' });
}

// Számváltás: csak a megváltozott karakterek ugranak be alulról, egymás után (lépcsőzetesen).
// A régi és az új szöveget jobbról igazítva hasonlítjuk össze, ahogy a számok helyiértékei állnak egymás alatt,
// így a végén álló szó („termék”, „Ft”) és a változatlan számjegyek a helyükön maradnak.
function szamCsere(el, szoveg) {
  const regi = el.textContent;
  if (regi === szoveg) return;
  const eltolas = regi.length - szoveg.length;
  el.replaceChildren();
  [...szoveg].forEach((jel, i) => {
    const span = uj('span', jel, 'szamjegy');
    el.append(span);
    if (kevesMozgas.matches || !regi || jel === regi[i + eltolas]) return;
    span.animate({ translate: ['0 0.5em', '0 0'], opacity: [0, 1], filter: ['blur(3px)', 'blur(0)'] }, { duration: 380, delay: i * 35, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' });
  });
}

// Részecskék egy gomb közepéből (kedvelés, kedvenc, sikeres fizetés): szétrepülnek, lehullanak és elhalványulnak.
// Sok részecske (konfetti) messzebbre repül, kevés (kedvelés) csak a gomb köré.
const KONFETTI = ['#5b3df5', '#ff5fa2', '#2fb4ff', '#ffb340', '#30d158'];
function reszecskek(el, szinek, db = 12) {
  if (kevesMozgas.matches) return;
  const r = el.getBoundingClientRect();
  const tav = db > 20 ? 110 : 40;
  for (let i = 0; i < db; i++) {
    const p = uj('i', undefined, 'reszecske');
    p.style.left = r.left + r.width / 2 + 'px';
    p.style.top = r.top + r.height / 2 + 'px';
    p.style.background = szinek[i % szinek.length];
    document.body.append(p);
    // Véletlen irány és távolság; a végén lejjebb esik, mint ahová repült (gravitáció).
    const szog = Math.random() * 2 * Math.PI;
    const x = Math.cos(szog) * tav * (0.6 + Math.random() * 0.8);
    const y = Math.sin(szog) * tav * (0.6 + Math.random() * 0.8);
    const anim = p.animate({
      translate: ['0 0', x + 'px ' + y + 'px', x + 'px ' + (y + 30) + 'px'],
      rotate: ['0deg', x * 5 + 'deg'],
      opacity: [1, 1, 0]
    }, { duration: 900, easing: 'cubic-bezier(.2,.8,.4,1)' });
    anim.onfinish = () => p.remove();
  }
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

// Ikon: üres <span>, a rajzát a style.css .ikon-<név> szabálya adja. A képernyőolvasó átugorja.
function ikon(nev) {
  const span = uj('span', undefined, 'ikon ikon-' + nev);
  span.setAttribute('aria-hidden', 'true');
  return span;
}

// Ikonos gomb: csak az ikon látszik; a felirat (aria-label) a gomb neve, ezt mondja fel a képernyőolvasó.
function ikonGomb(nev, felirat, muvelet) {
  const button = gomb('', muvelet);
  button.className = 'icon-btn';
  button.setAttribute('aria-label', felirat);
  button.append(ikon(nev));
  return button;
}

// Űrlap beküldése: a mezők egy objektumba kerülnek; amíg fut, a gomb nem nyomható újra. Hibánál az űrlap megrázkódik.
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
      razkod(form);
    } finally {
      button.disabled = false;
    }
  });
}
// A böngésző saját ellenőrzése (üres kötelező mező, hibás e-mail-cím) is megrázza a hibás mezőt.
document.addEventListener('invalid', e => razkod(e.target), true);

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
// A kosár a böngészőben marad (localStorage), így bezárás után is megvan: [{ id, db }], termékenként egy sor.
const KOSAR_KULCS = 'wornwell-kosar';
function kosarBetoltes() {
  try {
    const mentett = JSON.parse(localStorage.getItem(KOSAR_KULCS));
    if (!Array.isArray(mentett)) return [];
    // A régi kosarakban egy termék boltonként külön sorban is lehetett: ezeket egy sorba vonjuk össze.
    const osszevont = [];
    for (const x of mentett) {
      const meglevo = osszevont.find(s => s.id === x.id);
      if (meglevo) meglevo.db += x.db;
      else osszevont.push({ id: x.id, db: x.db });
    }
    return osszevont;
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
    ? kosarBetoltes().filter(x => !fizetett.some(t => t.id === x.id))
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
