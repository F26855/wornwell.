const link = (nev, href) => { const a=uj('a',nev); a.href=href; return a; };
// Napok helyi idő szerint, ÉÉÉÉ-HH-NN alakban (ez a naptár és a napló kulcsa).
const napKulcs = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const MA = napKulcs(new Date());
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
// Egy termékből a próbababán viselhető darab.
function darab(t){return {id:t.TermekID,hely:hely(t),tipus:t.Tipus,meret:t.Meret,minta:t.MintaTipus,stilus:t.Stilus,nev:t.Cim,kep:t.Kep,szin:t.Szin};}
function sajatRuhak(){return termekek.filter(t=>listaim.some(s=>s.Lista==='sajat' && s.TermekID===t.TermekID));}
function avatarKep(id,nev){
  const span=uj('span',nev.slice(0,1).toUpperCase(),'chat-avatar');span.title=nev;
  const kep=foto('/api/profilkep/'+id,'');kep.onerror=()=>kep.remove();span.append(kep);return span;
}
function foto(src,alt) {const img=uj('img');img.alt=alt;if(src)img.src=src;return img;}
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

// Globális keresés: oldalak, szettek, barátok és termékek egy helyen (Ctrl+K vagy /).
const kereso=uj('dialog',undefined,'kereso');
const keresoMezo=uj('input'),keresoLista=uj('ul');
keresoMezo.type='search';keresoMezo.autocomplete='off';keresoMezo.placeholder='Oldal, szett, barát vagy termék…';keresoMezo.setAttribute('aria-label','Keresés');
keresoLista.setAttribute('role','listbox');
kereso.append(keresoMezo,keresoLista,uj('p','↑ ↓ · Enter · Esc','kereso-tipp'));document.body.append(kereso);
const OLDALAK=[['Ma','/'],['Naptár','/naptar.html'],['Szettjeim','/szettek.html'],['Set Deck','/deck.html'],['Barátok','/baratok.html'],['Bolt','/bolt.html'],['Kedvencek','/kedvencek.html'],['Profilom','/profil.html'],['Rendeléseim','/profil.html#rendelesek']];
let keresoAdat=null,talalatok=[],kijelolt=0;
function keresoRajz(){
  const q=keresoMezo.value.trim().toLowerCase();
  const egyezik=(...mezok)=>mezok.some(v=>v&&(String(v).toLowerCase().includes(q)||String(tr(v)).toLowerCase().includes(q)));
  talalatok=OLDALAK.filter(([nev])=>!q||egyezik(nev)).map(([nev,href])=>({csoport:'Oldalak',nev:tr(nev),href}));
  if(q&&keresoAdat){
    for(const s of keresoAdat.szettek)if(egyezik(s.Nev))talalatok.push({csoport:'Szettjeim',nev:s.Nev,href:'/szettek.html?id='+s.Kulcs});
    for(const b of keresoAdat.baratok)if(egyezik(b.nev))talalatok.push({csoport:'Barátok',nev:b.nev,href:'/baratok.html'});
    const latott=new Set();
    for(const t of termekek){
      if(latott.size>=8)break;
      if(latott.has(modelKey(t))||!ajanlhato(t)||!offersFor(t).length||!egyezik(t.Cim,t.Marka,t.Tipus))continue;
      latott.add(modelKey(t));talalatok.push({csoport:'Bolt',nev:t.Cim,info:[t.Marka,tr(t.Tipus)].filter(Boolean).join(' · '),href:'/termek.html?id='+t.TermekID,kep:t.Kep});
    }
  }
  kijelolt=Math.min(kijelolt,Math.max(0,talalatok.length-1));
  keresoLista.replaceChildren();let csoport;
  talalatok.forEach((x,i)=>{
    if(x.csoport!==csoport){csoport=x.csoport;keresoLista.append(uj('li',tr(csoport),'kereso-csoport'));}
    const a=link('',x.href);a.id='talalat'+i;a.setAttribute('role','option');
    if(x.kep){const img=foto(x.kep,'');img.loading='lazy';img.onerror=()=>img.remove();a.append(img);}
    a.append(uj('span',x.nev));if(x.info)a.append(uj('small',x.info));
    a.onmousemove=()=>{if(kijelolt!==i){kijelolt=i;jelol();}};
    const li=uj('li');li.append(a);keresoLista.append(li);
  });
  if(!talalatok.length)keresoLista.append(uj('li',tr('Nincs találat.'),'kereso-csoport'));
  jelol();
}
function jelol(){
  for(const a of keresoLista.querySelectorAll('[role=option]'))a.setAttribute('aria-selected',String(a.id==='talalat'+kijelolt));
  keresoLista.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'});
}
async function keresoNyit(){
  if(kereso.open)return;
  keresoMezo.value='';kijelolt=0;keresoRajz();kereso.showModal();
  if(keresoAdat)return;
  try {
    if(!offersById.size)await adatok();
    const [szettek,baratok]=fiok?await Promise.all([api('szettek'),api('baratok')]):[[],[]];
    keresoAdat={szettek,baratok:baratok.filter(b=>b.Elfogadva)};
  } catch { keresoAdat={szettek:[],baratok:[]}; }
  if(kereso.open)keresoRajz();
}
keresoMezo.oninput=()=>{kijelolt=0;keresoRajz();};
keresoMezo.onkeydown=e=>{
  if((e.key==='ArrowDown'||e.key==='ArrowUp')&&talalatok.length){e.preventDefault();kijelolt=(kijelolt+(e.key==='ArrowDown'?1:-1)+talalatok.length)%talalatok.length;jelol();}
  if(e.key==='Enter'&&talalatok[kijelolt]){e.preventDefault();kereso.close();location.href=talalatok[kijelolt].href;}
};
kereso.onclick=e=>{if(e.target===kereso)kereso.close();};
elem('keresoNyit').onclick=keresoNyit;
document.addEventListener('keydown',e=>{
  if((e.key==='k'&&(e.ctrlKey||e.metaKey))||(e.key==='/'&&!e.target.closest('input,textarea,select,[contenteditable]'))){e.preventDefault();keresoNyit();}
});


