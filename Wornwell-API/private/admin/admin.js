const allapotok = ['Feldolgozás alatt','Szállítás alatt','Kézbesítve','Átvehető','Átvéve'];

function allapotValaszto(sor) {
  // Lemondott (régi) rendelés állapota nem módosítható.
  if (!allapotok.includes(sor.Statusz)) return uj('p',sor.Statusz);
  const label = uj('label','Rendelés állapota');
  const select = uj('select');
  for (const statusz of allapotok) select.add(new Option(statusz,statusz));
  select.value = sor.Statusz;
  select.onchange = async () => {
    select.disabled = true;
    try {
      await api('admin/rendelesek/' + sor.RendelesID,'PATCH',{ statusz: select.value });
      sor.Statusz = select.value;
      uzenet('Állapot mentve.');
    } catch (err) { select.value = sor.Statusz; uzenet(err.message,true); }
    finally { select.disabled = false; }
  };
  label.append(select);
  return label;
}

async function adminRendelesek() {
  const hely = elem('adminRendelesek');
  hely.replaceChildren();
  const sorok = await api('admin/rendelesek');
  if (!sorok.length) hely.append(uj('p','Még nincs beérkezett rendelés.'));
  let id;
  let card;
  for (const sor of sorok) {
    if (id !== sor.RendelesID) {
      id = sor.RendelesID;
      card = uj('article',undefined,'order');
      card.append(uj('h3','#' + id + ' · ' + sor.Felhasznalonev), uj('p',sor.Telefonszam + ' · ' + forint(sor.Vegosszeg)), allapotValaszto(sor));
      hely.append(card);
    }
    card.append(uj('p',tr(sor.Cim) + ' · ' + sor.Meret + ' · ' + sor.Mennyiseg + ' ' + tr('db')));
  }
}

function adminMezok() {
  const t = termekek.find(t => t.TermekID === Number(elem('adminTermek').value));
  elem('modosit').elements.ar.value = t ? eladasiAr(t) : '';
  elem('modosit').elements.keszlet.value = t ? t.Keszleten : '';
}
elem('adminTermek').onchange = adminMezok;
urlap('ujTermek', async data => {
  for (const nev of ['ar','keszlet','kategoria']) data[nev] = Number(data[nev]);
  await api('termekek','POST',data);
  elem('ujTermek').reset();
  await termekFrissites();
  uzenet('A termék bekerült a kollekcióba.');
});
urlap('modosit', async data => {
  await api('termekek/' + elem('adminTermek').value,'PATCH',{ ar: Number(data.ar), keszlet: Number(data.keszlet) });
  await termekFrissites();
  uzenet('Termék mentve.');
});
elem('levetel').onclick = vedett(async () => {
  const id = elem('adminTermek').value;
  if (!id || !confirm('Leveszed a kiválasztott terméket a kínálatból?')) return;
  await api('termekek/' + id,'DELETE');
  await termekFrissites();
  uzenet('Termék levéve.');
});

// Frissítés után a kiválasztott termék marad kijelölve (egy levett termék helyén üres lesz a választó,
// így a következő gomb nem egy másik, véletlenül kijelölt terméken fut le).
async function termekFrissites() {
  const valasztott = elem('adminTermek').value;
  termekek = await api('termekek');
  elem('adminTermek').replaceChildren(...termekek.map(t => new Option(t.Cim + ' · ' + t.Meret,t.TermekID)));
  elem('offerProduct').replaceChildren(...termekek.map(t=>new Option(t.Cim+' · '+t.Szin+' · '+t.Meret,t.TermekID)));
  if (valasztott) elem('adminTermek').value = valasztott;
  adminMezok();
}

async function felhasznalok(q) {
  const hely = elem('userek');
  const rows = await api('admin/felhasznalok?q=' + encodeURIComponent(q));
  hely.replaceChildren();
  for (const f of rows) {
    const sor = uj('div', undefined, 'row');
    sor.append(uj('strong',f.Felhasznalonev),uj('span',f.Emailcim),uj('small',f.Admin ? 'Admin' : 'Vásárló'));
    hely.append(sor);
  }
  if (!rows.length) hely.append(uj('p','Nincs találat.'));
}
urlap('kereso', data => felhasznalok(data.q));
oldal(async () => {
  for (const k of await api('kategoriak')) elem('adminKategoria').add(new Option(k.Nev,k.KategoriaID));
  await termekFrissites();
  await felhasznalok('');
  await adminRendelesek();
});

urlap('offerForm',async d=>{await api('admin/ajanlat','POST',{...d,id:Number(d.id),ar:Number(d.ar)});uzenet('Webshopajánlat mentve.');});
