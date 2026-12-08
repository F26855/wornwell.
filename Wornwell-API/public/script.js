const elem = id => document.getElementById(id);
const forint = ar => Number(ar).toLocaleString('hu-HU') + ' Ft';
const eladasiAr = t => Number(t.AkciosAr ?? t.Ar);
let termekek = [];
let fiok = null;
let kosar = [];
let uzenetId;


// A kosár a böngészőben marad (localStorage), így bezárás után is megvan. Betöltéskor csak az ép tételek maradnak meg.
const KOSAR_KULCS = 'wornwell-kosar';
function kosarBetoltes() {
  try {
    const mentett = JSON.parse(localStorage.getItem(KOSAR_KULCS) ?? sessionStorage.getItem(KOSAR_KULCS) ?? '[]');
    if (!Array.isArray(mentett)) return [];
    return mentett.filter(t => t && Number.isInteger(t.id) && Number.isInteger(t.db) && t.db > 0 && t.db <= 99 && (t.bolt === undefined || typeof t.bolt === 'string'));
  } catch { return []; }
}
kosar = kosarBetoltes();
function kosarTorles() { try { localStorage.removeItem(KOSAR_KULCS); sessionStorage.removeItem(KOSAR_KULCS); } catch {} }

function uzenet(szoveg, hiba = false) {
  const p = elem('uzenet');
  p.textContent = szoveg;
  p.hidden = false;
  p.classList.toggle('hiba', hiba);
  clearTimeout(uzenetId);
  uzenetId = setTimeout(() => p.hidden = true, 8000);
}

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
  button.onclick = muvelet;
  return button;
}

function kosarMentes() {
  try { localStorage.setItem(KOSAR_KULCS, JSON.stringify(kosar)); sessionStorage.removeItem(KOSAR_KULCS); } catch {}
  const szamlalo = elem('darab');
  const db = String(kosar.reduce((n,t) => n + t.db, 0));
  if (szamlalo.textContent !== db) {
    szamlalo.textContent = db;
    // Az animáció újraindítása: osztály le, újrarajzolás, osztály vissza.
    szamlalo.classList.remove('bump');
    void szamlalo.offsetWidth;
    szamlalo.classList.add('bump');
  }
}

// Az aktuális oldal menüpontja kiemelve (a Set Deck a szettekhez, a termék és a kedvencek a bolthoz tartozik).
{
  const csoport = { '/index.html':'/', '/deck.html':'/szettek.html', '/termek.html':'/bolt.html', '/kedvencek.html':'/bolt.html' };
  const most = csoport[location.pathname] || location.pathname;
  for (const a of document.querySelectorAll('nav .menu a')) if (a.pathname === most) a.setAttribute('aria-current', 'page');
}

function urlap(id, muvelet) {
  const form = elem(id);
  form.onsubmit = async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      await muvelet(Object.fromEntries(new FormData(form)));
    } catch (err) { uzenet(err.message,true); }
    finally { button.disabled = false; }
  };
}


async function oldal(indit) {
  try {
    kosarMentes();
    fiok = await api('auth/me');
    elem('fiokLink').href = fiok ? '/profil.html' : '/belepes.html';
    elem('fiokLink').textContent = fiok ? 'Profilom' : 'Belépés';
    accountMenuFrissit();
    await indit();
  } catch (err) { uzenet(err.message, true); }
  finally {
    // Az oldal tartalma csak akkor úszik be, amikor már minden adat a helyén van (lásd tema.js).
    requestAnimationFrame(() => document.documentElement.classList.remove('toltes'));
  }
}

function belepesKell() {
  if (fiok) return true;
  location.replace('/belepes.html');
  return false;
}


