// Szettnapló: közös rész a kezdőlaphoz és a naptárhoz.
const ALKALMAK = ['Suli','Munka','Lazulós','Buli','Sport','Randi','Utazás'];
let mentettSzettek = null;

function napDatum(kulcs) { const [e,h,n] = kulcs.split('-').map(Number); return new Date(e,h-1,n); }
function napPlusz(kulcs,nap) { const d = napDatum(kulcs); d.setDate(d.getDate()+nap); return napKulcs(d); }
function napFelirat(kulcs,forma={weekday:'long',month:'long',day:'numeric'}) { return napDatum(kulcs).toLocaleDateString(document.documentElement.lang,forma); }
const darabjai = b => typeof b.Darabok === 'string' ? JSON.parse(b.Darabok) : b.Darabok;
const szettKulcs = ds => ds.map(d=>d.id).sort().join(',');

async function naploLetolt(tol,ig) {
  const [sajat,baratok] = await Promise.all([api('naplo?tol='+tol+'&ig='+ig), api('baratok/naplo?tol='+tol+'&ig='+ig)]);
  return { sajat: new Map(sajat.map(b=>[b.Nap,b])), baratok };
}

// Kis bélyegképek egy szett darabjairól.
function miniSzett(ds,max=4) {
  const box = uj('div',undefined,'mini-szett');
  for (const d of ds.slice(0,max)) {
    const img = foto(d.kep,d.nev); img.loading='lazy'; img.title=d.nev;
    img.onerror = () => img.replaceWith(uj('span',tr(d.tipus||''),'mini-hiany'));
    box.append(img);
  }
  if (ds.length>max) box.append(uj('span','+'+(ds.length-max),'mini-tobb'));
  return box;
}

function csillagok(aktualis,ertekel) {
  const sor = uj('div',undefined,'rating'), gombok = [];
  const fest = n => gombok.forEach((b,i)=>{ b.classList.toggle('on',i<n); b.textContent = i<n ? '★' : '☆'; });
  for (let i=1; i<=5; i++) {
    const b = gomb('☆',vedett(async()=>{ await ertekel(i); aktualis=i; fest(i); }));
    b.setAttribute('aria-label',i+' / 5'); b.onmouseenter = b.onfocus = () => fest(i);
    gombok.push(b); sor.append(b);
  }
  sor.onmouseleave = sor.onfocusout = () => fest(aktualis);
  fest(aktualis); return sor;
}

// Egy barát szettje: darabok, alkalom, átlag, és ha már viselte, értékelhető.
function baratSzett(b) {
  const c = uj('article',undefined,'barat-szett');
  const fej = uj('div',undefined,'barat-fej');
  fej.append(avatarKep(b.Ki,b.Nev),uj('strong',b.Nev));
  if (b.Alkalom) fej.append(uj('span',tr(b.Alkalom),'cimke'));
  c.append(fej,miniSzett(darabjai(b)));
  if (b.Megjegyzes) c.append(uj('p','„'+b.Megjegyzes+'”','megjegyzes'));
  const atlag = uj('small');
  const atlagIras = () => atlag.textContent = b.Szavazat ? '★ '+Number(b.Atlag).toFixed(1)+' · '+b.Szavazat+' '+tr('értékelés') : tr('Még nincs értékelés.');
  atlagIras(); c.append(atlag);
  if (b.Nap<=MA) c.append(csillagok(Number(b.SajatPont)||0, async pont => {
    await api('naplo/'+b.ID+'/pont','POST',{pont});
    // Az átlag helyben frissül: a régi saját pont helyére az új kerül.
    const osszeg = Number(b.Atlag||0)*b.Szavazat - (Number(b.SajatPont)||0) + pont;
    if (!b.SajatPont) b.Szavazat++;
    b.SajatPont = pont; b.Atlag = osszeg/b.Szavazat; atlagIras();
  }));
  return c;
}

// Véletlen szett a saját ruháidból: felső + alsó + cipő, néha ruha, néha kabát.
function veletlenSzett() {
  const sajat = sajatRuhak();
  const egy = h => { const l = sajat.filter(t=>hely(t)===h); return l[Math.floor(Math.random()*l.length)]; };
  const ruha = Math.random()<.3 && egy('dress');
  const lista = ruha ? [ruha,egy('cipo')] : [egy('felso'),egy('also'),egy('cipo')];
  if (Math.random()<.4) lista.push(egy('kabat'));
  return lista.filter(Boolean).map(darab);
}

// Egy nap szettjének kiválasztása: mentett szettből, dobással vagy a Set Deckben.
async function napDialog(nap,{bejegyzes,baratok=[],kesz,elore}) {
  if (!mentettSzettek) mentettSzettek = await api('szettek');
  let valasztas = elore || (bejegyzes ? darabjai(bejegyzes) : []);
  let alkalom = bejegyzes?.Alkalom || '';
  const d = uj('dialog',undefined,'nap-dialog');
  const fej = uj('div',undefined,'heading'), zar = gomb('×',()=>d.close());
  zar.className='icon-btn'; zar.setAttribute('aria-label',tr('Bezárás'));
  fej.append(uj('h2',napFelirat(nap)),zar);

  const elonezet = uj('div',undefined,'nap-baba');
  const mentes = gomb(tr(nap<MA ? 'Mentés' : nap===MA ? 'Ma ezt viselem' : 'Betervezem'),vedett(async()=>{
    await api('naplo/'+nap,'PUT',{darabok:valasztas.map(x=>({id:x.id,hely:x.hely})),alkalom,megjegyzes:megj.value});
    d.close(); await kesz(); uzenet(tr('Elmentve a naptáradba.'));
  }));
  function rajz() {
    elonezet.replaceChildren(valasztas.length ? baba(valasztas,h=>{ valasztas=valasztas.filter(x=>x.hely!==h); rajz(); }) : uj('p',tr('Válassz egy szettet, vagy dobj egyet!'),'ures'));
    mentes.disabled = !valasztas.length;
  }

  const jobb = uj('div',undefined,'nap-valaszto');
  const szettek = uj('div',undefined,'szett-valaszto');
  for (const s of mentettSzettek) {
    const b = gomb('',()=>simaValtas(()=>{ valasztas=darabjai(s); rajz(); }));
    b.append(miniSzett(darabjai(s),3),uj('span',s.Nev)); szettek.append(b);
  }
  if (!mentettSzettek.length) szettek.append(uj('p',tr('Még nincs mentett szetted.'),'ures'));
  const dob = gomb('🎲 '+tr('Dobj egy szettet'),()=>{
    const uj_ = veletlenSzett();
    if (!uj_.length) { uzenet(tr('Jelölj meg néhány saját ruhát a boltban!'),true); return; }
    simaValtas(()=>{ valasztas=uj_; rajz(); });
  });
  dob.className='secondary';
  const muveletek = uj('div',undefined,'gombsor');
  muveletek.append(dob,link(tr('Összerakom a Set Deckben')+' →','/deck.html?nap='+nap));

  const chipek = uj('div',undefined,'chipek');
  for (const a of ALKALMAK) {
    const b = gomb(tr(a),()=>{ alkalom = alkalom===a ? '' : a; for (const x of chipek.children) x.setAttribute('aria-pressed',String(x.dataset.a===alkalom)); });
    b.dataset.a=a; b.className='chip'; b.setAttribute('aria-pressed',String(a===alkalom)); chipek.append(b);
  }
  const megj = uj('input'); megj.maxLength=200; megj.value=bejegyzes?.Megjegyzes||'';
  megj.placeholder=tr('Megjegyzés (pl. hova mész)'); megj.setAttribute('aria-label',megj.placeholder);
  const gombok = uj('div',undefined,'gombsor'); gombok.append(mentes);
  if (bejegyzes) {
    const torles = gomb(tr('Törlés'),vedett(async()=>{ await api('naplo/'+nap,'DELETE'); d.close(); await kesz(); }));
    torles.className='secondary'; gombok.append(torles);
  }
  jobb.append(uj('h3',tr('Mentett szettjeid')),szettek,muveletek,uj('h3',tr('Alkalom')),chipek,megj,gombok);
  const torzs = uj('div',undefined,'nap-torzs'); torzs.append(elonezet,jobb);
  d.append(fej,torzs);
  if (baratok.length) {
    const lista = uj('div',undefined,'barat-racs');
    for (const b of baratok) lista.append(baratSzett(b));
    d.append(uj('h3',tr(nap>MA ? 'Ezt tervezik a barátaid' : 'A barátaid szettjei')),lista);
  }
  d.onclose = () => d.remove();
  document.body.append(d); rajz(); d.showModal();
}
