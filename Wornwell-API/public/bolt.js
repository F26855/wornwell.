function kartya(t, mentett = false) {
  const card = uj('article', undefined, 'card');
  const kep = uj('img');
  if (t.Kep) kep.src = t.Kep;
  else kep.hidden = true;
  kep.onerror = () => { kep.hidden = true; };
  kep.alt = t.Cim + ' – ' + t.Szin;
  kep.loading = 'lazy';
  const ar = uj('p', undefined, 'price');
  if (t.AkciosAr !== null) ar.append(uj('del', forint(t.Ar)));
  ar.append(forint(eladasiAr(t)));
  const button = gomb(t.Keszleten ? 'Kosárba +' : 'Elfogyott', () => hozzaad(t));
  button.disabled = !t.Keszleten;
  card.append(kep, uj('h3',t.Cim), uj('small',t.Szin + ' · ' + t.Meret), ar);
  if (t.Leiras) {
    const details = uj('details');
    details.append(uj('summary','Részletek'), uj('p',t.Leiras + ' Készlet: ' + t.Keszleten + ' db.'));
    card.append(details);
  }
  card.append(button);
  if (fiok) {
    const nev = listanevek[lista];
    const van = gardrob.some(s => s.Lista === lista && s.TermekID === t.TermekID);
    const felirat = van ? 'Eltávolítás · ' + nev : 'Mentés · ' + nev;
    const mentes = gomb(felirat, async () => {
      mentes.disabled = true;
      try {
        await api('gardrob','POST',{ lista, id: t.TermekID, mentve: !van });
        await gardrobFrissites();
      } catch (err) { uzenet(err.message,true); mentes.disabled = false; }
    });
    mentes.className = 'secondary';
    if (mentett) button.hidden = true;
    card.append(mentes);
  }
  return card;
}

function kirakat() {
  const szo = elem('kereses').value.trim().toLocaleLowerCase('hu');
  const kat = elem('kategoria').value;
  const lista = termekek.filter(t => (!kat || String(t.KategoriaID) === kat) &&
    (t.Cim + ' ' + t.Szin).toLocaleLowerCase('hu').includes(szo));
  if (elem('sorrend').value === 'olcso') lista.sort((a,b) => eladasiAr(a) - eladasiAr(b));
  if (elem('sorrend').value === 'draga') lista.sort((a,b) => eladasiAr(b) - eladasiAr(a));
  elem('termekek').replaceChildren(...lista.map(t => kartya(t)));
  if (!lista.length) elem('termekek').append(uj('p','Nincs találat.'));
}


let lista = 'kedvenc';
let gardrob = [];
const listanevek = { kedvenc: 'Kedvenceim', sajat: 'Saját ruháim', varos: 'Városi szettem', hetvege: 'Hétvégi szettem' };

function gardrobNezet() {
  for (const button of elem('listak').children) {
    button.setAttribute('aria-pressed',String(button.dataset.lista === lista));
  }
  const ruhak = termekek.filter(t => gardrob.some(s => s.Lista === lista && s.TermekID === t.TermekID));
  const hely = elem('mentettTermekek');
  hely.replaceChildren(...ruhak.map(t => kartya(t,true)));
  if (!ruhak.length) hely.append(uj('p','Ez a lista üres. Adj hozzá egy darabot a kollekcióból.'));
  kirakat();
}

async function gardrobFrissites() {
  gardrob = await api('gardrob');
  gardrobNezet();
}

oldal(async () => {
  termekek = await api('termekek');
  for (const k of await api('kategoriak')) elem('kategoria').add(new Option(k.Nev,k.KategoriaID));
  elem('kereses').oninput = kirakat;
  elem('sorrend').onchange = kirakat;
  elem('kategoria').onchange = kirakat;
  if (fiok) {
    elem('hero').hidden = true;
    elem('gardrob').hidden = false;
    for (const button of elem('listak').children) {
      button.onclick = () => { lista = button.dataset.lista; gardrobNezet(); };
    }
    await gardrobFrissites();
  } else {
    const t = termekek.find(t => t.Cim === 'North kockás ing') || termekek.find(t => t.Kep);
    if (t && t.Kep) {
      const kep = uj('img');
      kep.alt = t.Cim;
      kep.src = t.Kep;
      elem('kiemelt').append(kep,uj('figcaption',t.Cim + ' · ' + t.Szin));
      elem('kiemelt').hidden = false;
    }
    kirakat();
  }
});
