const elem = id => document.getElementById(id);
const forint = ar => Number(ar).toLocaleString('hu-HU') + ' Ft';
const eladasiAr = t => Number(t.AkciosAr ?? t.Ar);
let termekek = [];
let fiok = null;
let kosar = [];
let uzenetId;


try {
  const mentett = JSON.parse(sessionStorage.getItem('wornwell-kosar') || '[]');
  if (Array.isArray(mentett)) kosar = mentett.filter(t => t && Number.isInteger(t.id) && t.db > 0 && t.db <= 99 && Number.isInteger(t.db));
} catch { kosar = []; }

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
  const json = await valasz.json();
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
  sessionStorage.setItem('wornwell-kosar', JSON.stringify(kosar));
  elem('darab').textContent = kosar.reduce((db,t) => db + t.db, 0);
}

function hozzaad(termek) {
  const sor = kosar.find(t => t.id === termek.TermekID);
  if (sor && sor.db >= Math.min(termek.Keszleten,99)) return uzenet('Ebből a termékből nem adhatsz hozzá többet.', true);
  if (sor) sor.db++;
  else kosar.push({ id: termek.TermekID, db: 1 });
  kosarMentes();
  uzenet(termek.Cim + ' a kosárba került.');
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
}

function belepesKell() {
  if (fiok) return true;
  location.replace('/belepes.html');
  return false;
}


