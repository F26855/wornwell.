const link = (nev, href) => { const a=uj('a',nev); a.href=href; return a; };
const urlId = () => new URLSearchParams(location.search).get('id');
let ajanlatok=[];
let listaim=[];

async function adatok() {
  [termekek,ajanlatok,listaim]=await Promise.all([api('termekek'),api('ajanlatok?compact=1'),fiok?api('gardrob'):Promise.resolve([]),loadSizes()]);
  offersById=new Map();
  for(const offer of ajanlatok){
    for(const id of offer.ids){
      if(!offersById.has(id))offersById.set(id,[]);
      offersById.get(id).push(offer);
    }
  }
}
function ajanlat(t) {
  return offersFor(t)[0] || {Ar:eladasiAr(t),Bolt:'Wornwell',Minta:1};
}
function hely(t){return ruhareteg(t.Tipus||t.Kategoria);}
function foto(src,alt) {const img=uj('img');img.alt=alt;if(src)img.src=src;return img;}
function paletta(szin='') {
  if (/kék|indig/i.test(szin)) return 'blue';
  if (/piros|vörös/i.test(szin)) return 'red';
  if (/zöld|olíva/i.test(szin)) return 'green';
  if (/fehér|világos/i.test(szin)) return 'cream';
  if (/homok|barna/i.test(szin)) return 'sand';
  return 'graphite';
}
function baba(darabok,levesz,opts){return illustracio(darabok,true,levesz,opts);}
function vedett(fn) {return async (...args)=>{try {await fn(...args);} catch(e){uzenet(e.message,true);}};}
function accountMenuFrissit() {
  if (!fiok) return;
  const a=elem('fiokLink');
  a.className='avatar';a.textContent=fiok.nev.slice(0,1).toUpperCase();
  a.setAttribute('aria-label','Fiókmenü');a.setAttribute('aria-expanded','false');
  const kep=foto('/api/profilkep/'+fiok.id,'');
  kep.onerror=()=>kep.remove();a.append(kep);
  const menu=elem('accountMenu');

  function zar(){menu.hidden=true;a.setAttribute('aria-expanded','false');}
  a.onclick=e=>{e.preventDefault();menu.hidden=!menu.hidden;a.setAttribute('aria-expanded',String(!menu.hidden));};
  document.addEventListener('click',e=>{if(!e.target.closest('.account'))zar();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')zar();});
  elem('adminNav').hidden=!fiok.admin;
  elem('kilepNav').onclick=vedett(async()=>{await api('auth/logout','POST');sessionStorage.removeItem('wornwell-kosar');location.href='/';});
}

function listaGomb(t,lista) {
  const fav=lista==='kedvenc';
  const van=()=>listaim.some(s=>s.Lista===lista && s.TermekID===t.TermekID);
  const b=gomb('',vedett(async()=>{
    if(!fiok){location.href='/belepes.html';return;}
    const mentve=!van();b.disabled=true;
    try {
      await api('gardrob','POST',{id:t.TermekID,lista,mentve});
      listaim=listaim.filter(s=>s.Lista!==lista || s.TermekID!==t.TermekID);
      if(mentve)listaim.push({Lista:lista,TermekID:t.TermekID});
      rajz();
      if(location.pathname==='/kedvencek.html')kirajzol();
    } finally {b.disabled=false;}
  }));
  function rajz(){b.className=fav?'star':'secondary';b.textContent=fav?(van()?'★':'☆'):(van()?'✓ Saját ruhám':'Ez megvan nekem');b.setAttribute('aria-pressed',String(van()));b.setAttribute('aria-label',fav?'Kedvenc: '+t.Cim:b.textContent);}
  rajz();return b;
}

const wrap=uj('div',undefined,'cart-wrap');const trigger=elem('cartOpen');trigger.before(wrap);wrap.append(trigger);const dialog=uj('section',undefined,'cartDrop');dialog.hidden=true;trigger.setAttribute('aria-expanded','false');dialog.close=()=>{dialog.hidden=true;trigger.setAttribute('aria-expanded','false');};
dialog.setAttribute('aria-label','Kosár');wrap.append(dialog);
async function kosarNyit() {
  if(!offersById.size)await adatok();kosarRajz();
  dialog.hidden=false;trigger.setAttribute('aria-expanded','true');
}
function kosarRajz(){
  dialog.replaceChildren();const top=uj('div',undefined,'heading');
  top.append(uj('h2','Kosár'),gomb('Bezárás ×',()=>dialog.close()));dialog.append(top);
  let total=0,ervenyes=true;
  const tetelek=[];
  for(const sor of [...kosar].sort((a,b)=>(a.bolt||'').localeCompare(b.bolt||''))){
    const t=termekek.find(t=>t.TermekID===sor.id);
    const row=uj('article',undefined,'cartrow');
    const remove=gomb('Törlés',()=>{kosar=kosar.filter(x=>x!==sor);kosarMentes();kosarRajz();});
    if(!t||!offerFor(t,sor.bolt)){row.append('Már nem elérhető',remove);ervenyes=false;}
    else {
      const offer=offerFor(t,sor.bolt),ar=Number(offer.Ar);if(!dialog.querySelectorAll('.shipment').length || [...dialog.querySelectorAll('.shipment')].at(-1).dataset.shop!==offer.Bolt){const group=uj('h4',undefined,'shipment');group.dataset.shop=offer.Bolt;group.append(sellerLink(offer),uj('small',delivery(offer)));dialog.append(group);}
      total+=ar*sor.db;tetelek.push({id:t.TermekID,db:sor.db,ar,bolt:offer.Bolt});
      const info=uj('div');info.append(uj('strong',t.Cim),uj('p',t.Meret+' · '+offer.Bolt),swatch(t.Szin),uj('small',forint(ar)+' / db'));
      const qty=uj('input');qty.type='number';qty.min=1;qty.max=Math.min(99,t.Keszleten);qty.value=sor.db;qty.setAttribute('aria-label',t.Cim+' mennyisége');
      qty.onchange=()=>{const n=Number(qty.value);if(Number.isInteger(n)&&n>=1&&n<=Number(qty.max))sor.db=n;kosarMentes();kosarRajz();};
      if(kosar.filter(x=>x.id===t.TermekID).reduce((n,x)=>n+x.db,0)>t.Keszleten){ervenyes=false;info.append(uj('p','Elérhető: '+t.Keszleten+' db'));}
      row.append(safeImage(t),info,qty,remove);
    }
    dialog.append(row);
  }
  if(!kosar.length){dialog.append(uj('p','A kosarad üres.'));return;}
  const err=uj('p');err.setAttribute('role','status');
  const pay=gomb(fiok?'Tovább a kártyás fizetéshez':'Belépés a fizetéshez',async()=>{
    if(!fiok){location.href='/belepes.html?kosar=1';return;}
    pay.disabled=true;
    try{const r=await api('fizetes','POST',{tetelek});location.assign(r.url);}
    catch(e){err.textContent=e.message;pay.disabled=false;}
  });pay.disabled=!ervenyes;
  dialog.append(uj('h3',tr('Összesen')+' '+forint(total)),pay,err);
}
trigger.onclick=vedett(async()=>{if(dialog.hidden)await kosarNyit();else dialog.close();});document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(wrap))dialog.close();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.hidden){dialog.close();trigger.focus();}});
if(location.pathname==='/stab.html')oldal(()=>{});


