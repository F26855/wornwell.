async function rendeleseim() {
  const lista = elem('rendelesLista');
  lista.replaceChildren();
  const rows = await api('rendelesek');
  if (!rows.length) lista.append(uj('p','Még nincs rendelésed.'));
  let id;
  let kartya;
  for (const sor of rows) {
    if (sor.RendelesID !== id) {
      id = sor.RendelesID;
      kartya = uj('article',undefined,'order');
      kartya.append(uj('h3','#' + id + ' · ' + forint(sor.Vegosszeg)), uj('small',new Date(sor.Datum).toLocaleDateString(document.documentElement.lang) + ' · ' + sor.Statusz));
      lista.append(kartya);
    }
    kartya.append(uj('p',sor.Cim + ' (' + sor.Meret + ') · ' + sor.Mennyiseg + ' × ' + forint(sor.Egysegar) + (sor.Bolt ? ' · ' + sor.Bolt : '') + (sor.Erkezes ? ' · '+tr('Várható szállítás')+' '+new Date(sor.Erkezes).toLocaleDateString(document.documentElement.lang) : '')));
  }
}

oldal(async () => {
  if (!belepesKell()) return;
  elem('profilOldal').hidden = false;
  elem('nev').textContent = fiok.nev;
  elem('adminLink').hidden = !fiok.admin;
  elem('kilepes').onclick = async () => {
    try {
      await api('auth/logout','POST');
      sessionStorage.removeItem('wornwell-kosar');
      location.replace('/');
    } catch (err) { uzenet(err.message,true); }
  };
  await rendeleseim();
  const id = new URLSearchParams(location.search).get('rendeles');
  if (id) uzenet('Rendelés rögzítve: #' + id);
});

const fizetesiKulcs=new URLSearchParams(location.search).get('fizetes');
if(fizetesiKulcs) vedett(async()=>{
  const r=await api('fizetes/'+encodeURIComponent(fizetesiKulcs));
  if(r.allapot==='paid'){kosar=[];kosarMentes();uzenet('Sikeres fizetés. A rendelésedet rögzítettük.');await rendeleseim();}
  else uzenet('Fizetési állapot: '+r.allapot);
})();
