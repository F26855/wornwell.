const link = (nev, href) => { const a=uj('a',nev); a.href=href; return a; };
// Napok helyi idő szerint, ÉÉÉÉ-HH-NN alakban (ez a naptár és a napló kulcsa).
const napKulcs = d => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const MA = napKulcs(new Date());
const urlId = () => new URLSearchParams(location.search).get('id');
let ajanlatok=[];
let listaim=[];

async function adatok() {
  [termekek,ajanlatok,listaim]=await Promise.all([api('termekek'),api('ajanlatok?compact=1'),fiok?api('gardrob'):[],loadSizes()]);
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
// Kerek profilkép a név kezdőbetűjével (ha nincs feltöltött kép, a betű marad); a cím a buboréksúgó.
function avatarKep(id,nev,cim=nev){
  const span=uj('span',nev.slice(0,1).toUpperCase(),'chat-avatar');if(cim)span.title=cim;
  const kep=foto('/api/profilkep/'+id,'');kep.onerror=()=>kep.remove();span.append(kep);return span;
}
function foto(src,alt) {const img=uj('img');img.alt=alt;if(src)img.src=src;return img;}
function baba(darabok,levesz,opts){return illustracio(darabok,true,levesz,opts);}
function vedett(fn) {return async (...args)=>{try {await fn(...args);} catch(e){uzenet(e.message,true);}};}
// Relatív idő („5 perce”, „tegnap”) a felület nyelvén.
function mikor(d){
  const mp=(Date.now()-new Date(d))/1000;
  if(mp<60)return tr('most');
  const rtf=new Intl.RelativeTimeFormat(document.documentElement.lang,{numeric:'auto'});
  if(mp<3600)return rtf.format(-Math.round(mp/60),'minute');
  if(mp<86400)return rtf.format(-Math.round(mp/3600),'hour');
  return rtf.format(-Math.round(mp/86400),'day');
}
// Öt csillagos értékelés: az egér vagy a fókusz alatti csillagig világít, kattintásra menti a pontot.
function csillagok(aktualis,ertekel){
  const sor=uj('div',undefined,'rating'),gombok=[];
  const fest=n=>gombok.forEach((b,i)=>{b.classList.toggle('on',i<n);b.textContent=i<n?'★':'☆';});
  const jelol=()=>gombok.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===aktualis)));
  for(let i=1;i<=5;i++){
    const b=gomb('☆',vedett(async()=>{await ertekel(i);aktualis=i;jelol();fest(i);}));
    b.setAttribute('aria-label',i+' / 5');b.onmouseenter=b.onfocus=()=>fest(i);
    gombok.push(b);sor.append(b);
  }
  sor.onmouseleave=sor.onfocusout=()=>fest(aktualis);
  jelol();fest(aktualis);return sor;
}
function accountMenuFrissit() {
  if (!fiok) return;
  const a=elem('fiokLink');
  a.className='avatar';a.textContent=fiok.nev.slice(0,1).toUpperCase();
  a.setAttribute('aria-label',tr('Fiókmenü'));a.setAttribute('aria-expanded','false');
  const kep=foto('/api/profilkep/'+fiok.id,'');
  kep.onerror=()=>kep.remove();a.append(kep);
  const menu=elem('accountMenu');

  function zar(){menu.hidden=true;a.setAttribute('aria-expanded','false');}
  a.onclick=e=>{e.preventDefault();menu.hidden=!menu.hidden;a.setAttribute('aria-expanded',String(!menu.hidden));};
  document.addEventListener('click',e=>{if(!e.target.closest('.account'))zar();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')zar();});
  elem('adminNav').hidden=!fiok.admin;
  ertesitesekIndit();
  elem('kilepNav').onclick=vedett(async()=>{await api('auth/logout','POST');kosarTorles();location.href='/';});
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

// Kosár: lenyíló panel a fejlécben; a tételek boltonként csoportosítva, mert minden bolt külön szállít.
const trigger=elem('cartOpen');
const wrap=uj('div',undefined,'cart-wrap');
trigger.before(wrap);
const dialog=uj('section',undefined,'cartDrop');
dialog.hidden=true;
dialog.close=()=>{dialog.hidden=true;trigger.setAttribute('aria-expanded','false');};
dialog.setAttribute('aria-label','Kosár');
trigger.setAttribute('aria-expanded','false');
wrap.append(trigger,dialog);
async function kosarNyit() {
  if(!offersById.size)await adatok();
  kosarRajz();
  dialog.hidden=false;trigger.setAttribute('aria-expanded','true');
}
function kosarRajz(){
  const fej=uj('div',undefined,'heading');
  fej.append(uj('h2','Kosár'),gomb('Bezárás ×',()=>dialog.close()));
  dialog.replaceChildren(fej);
  let total=0,ervenyes=true,utolsoBolt=null;
  const tetelek=[],osszesito=[];
  for(const sor of [...kosar].sort((a,b)=>(a.bolt||'').localeCompare(b.bolt||''))){
    const t=termekek.find(t=>t.TermekID===sor.id);
    const offer=t&&offerFor(t,sor.bolt);
    const row=uj('article',undefined,'cartrow');
    const remove=gomb('Törlés',()=>{kosar=kosar.filter(x=>x!==sor);kosarMentes();kosarRajz();uzenet(tr('Törölve a kosárból')+(t?': '+t.Cim:'.'));});
    if(!offer){row.append('Már nem elérhető',remove);ervenyes=false;dialog.append(row);continue;}
    // Új bolt: szállítmányfejléc a bolt nevével és a várható szállítással.
    if(offer.Bolt!==utolsoBolt){
      utolsoBolt=offer.Bolt;
      const group=uj('h4',undefined,'shipment');group.dataset.shop=offer.Bolt;
      group.append(sellerLink(offer),uj('small',delivery(offer)));dialog.append(group);
    }
    const ar=Number(offer.Ar);
    total+=ar*sor.db;
    tetelek.push({id:t.TermekID,db:sor.db,ar,bolt:offer.Bolt});
    osszesito.push({nev:t.Cim,meret:t.Meret,bolt:offer.Bolt,db:sor.db,ar,kep:t.Kep});
    const info=uj('div');info.append(uj('strong',t.Cim),uj('p',t.Meret+' · '+offer.Bolt),swatch(t.Szin),uj('small',forint(ar)+' / '+tr('db')));
    const qty=uj('input');qty.type='number';qty.min=1;qty.max=Math.min(99,t.Keszleten);qty.value=sor.db;qty.setAttribute('aria-label',t.Cim+' mennyisége');
    // A készletnél többet beírva a legtöbb elérhető darab marad a kosárban (nem vész el csendben a módosítás).
    qty.onchange=()=>{
      const n=Math.round(Number(qty.value)),max=Number(qty.max);
      if(n>=1&&max>=1){sor.db=Math.min(n,max);if(n>max)uzenet(tr('Elérhető')+': '+max+' '+tr('db'),true);}
      kosarMentes();kosarRajz();
    };
    if(kosar.filter(x=>x.id===t.TermekID).reduce((n,x)=>n+x.db,0)>t.Keszleten){ervenyes=false;info.append(uj('p',tr('Elérhető')+': '+t.Keszleten+' '+tr('db')));}
    row.append(safeImage(t),info,qty,remove);
    dialog.append(row);
  }
  if(!kosar.length){dialog.append(uj('p','A kosarad üres.'));return;}
  const err=uj('p');err.setAttribute('role','status');
  const pay=gomb(fiok?'Tovább a fizetéshez':'Belépés a fizetéshez',async()=>{
    if(!fiok){location.href='/belepes.html?kosar=1';return;}
    pay.disabled=true;
    try{
      const r=await api('fizetes','POST',{tetelek});
      // A fizetési oldal és a kártyás fizetésből visszatérő profil is innen tudja, mely tételek kerültek fizetésre.
      sessionStorage.setItem('ww-fizetes',JSON.stringify({tetelek,osszesito,total}));
      location.assign(r.url);
    }catch(e){err.textContent=e.message;pay.disabled=false;}
  });
  pay.disabled=!ervenyes;
  const urit=gomb(tr('Kosár ürítése'),()=>{
    if(!confirm(tr('Biztosan üríted a kosarat?')))return;
    kosar=[];kosarMentes();kosarRajz();uzenet(tr('Kosár ürítve.'));
  });
  urit.className='secondary';
  dialog.append(uj('h3',tr('Összesen')+' '+forint(total)),pay,urit,err);
}
// Másik lapon módosított kosár: itt is frissül.
window.addEventListener('storage',e=>{if(e.key!==KOSAR_KULCS)return;kosar=kosarBetoltes();kosarMentes();if(!dialog.hidden)kosarRajz();});
trigger.onclick=vedett(async()=>{if(dialog.hidden)await kosarNyit();else dialog.close();});
document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(wrap))dialog.close();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.hidden){dialog.close();trigger.focus();}});
// A stáblistának és a 404-es oldalnak nincs saját oldalszkriptje, csak a közös fejléc kell nekik.
if(document.body.hasAttribute('data-statikus'))oldal(()=>{});

// Globális keresés: oldalak, szettek, barátok és termékek egy helyen (Ctrl+K vagy /).
const kereso=uj('dialog',undefined,'kereso');
const keresoMezo=uj('input'),keresoLista=uj('ul');
keresoMezo.type='search';keresoMezo.autocomplete='off';keresoMezo.placeholder='Oldal, szett, barát vagy termék…';keresoMezo.setAttribute('aria-label','Keresés');
keresoLista.setAttribute('role','listbox');
kereso.append(keresoMezo,keresoLista,uj('p','↑ ↓ · Enter · Esc','kereso-tipp'));document.body.append(kereso);
const OLDALAK=[['Ma','/'],['Naptár','/naptar.html'],['Szettjeim','/szettek.html'],['Set Deck','/deck.html'],['Barátok','/baratok.html'],['Hírfolyam','/hirfolyam.html'],['Bolt','/bolt.html'],['Kedvencek','/kedvencek.html'],['Profilom','/profil.html'],['Rendeléseim','/profil.html#rendelesek']];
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

// Értesítések: harang a fejlécben, olvasatlan-számláló és lenyíló lista. Félpercenként frissül.
function ertesitesekIndit(){
  const IKON={barat:'👋',uzenet:'💬',ertekeles:'★',rendeles:'📦',naplo:'📅',udv:'✨',kedvenc:'🏷️',kedveles:'♥',komment:'💬'};
  const tarto=uj('div',undefined,'ertesites-wrap');
  const harang=uj('button',undefined,'icon-btn ertesites-gomb');harang.type='button';harang.id='ertesitesNyit';
  harang.setAttribute('aria-label',tr('Értesítések'));harang.title=tr('Értesítések');harang.setAttribute('aria-expanded','false');
  harang.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.6 2H4.4L6 16Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const szam=uj('b','','ertesites-szam');szam.hidden=true;harang.append(szam);
  const panel=uj('section',undefined,'ertesites-drop');panel.hidden=true;panel.setAttribute('aria-label',tr('Értesítések'));
  tarto.append(harang,panel);elem('cartOpen').closest('.cart-wrap').before(tarto);
  let adat={lista:[],olvasatlan:0},fut=false;
  function szamlalo(){
    const n=adat.olvasatlan;szam.hidden=!n;szam.textContent=n>9?'9+':String(n);
    harang.classList.toggle('van-uj',n>0);
    harang.setAttribute('aria-label',tr('Értesítések')+(n?' ('+n+')':''));
  }
  function rajz(){
    panel.replaceChildren();
    const fej=uj('div',undefined,'ertesites-fej');fej.append(uj('h2',tr('Értesítések')));
    const mind=gomb(tr('Mind olvasott'),vedett(async()=>{await api('ertesitesek/olvasva','POST',{});adat.lista.forEach(x=>x.Olvasva=1);adat.olvasatlan=0;szamlalo();rajz();}));
    mind.className='link-gomb';mind.disabled=!adat.olvasatlan;fej.append(mind);panel.append(fej);
    const ul=uj('ul');
    for(const x of adat.lista){
      const li=uj('li');const a=link('',x.Link||'#');a.className='ertesites'+(x.Olvasva?'':' uj');
      a.append(uj('span',IKON[x.Tipus]||'•','ertesites-ikon'));
      const t=uj('span',undefined,'ertesites-szoveg');t.append(uj('span',x.Szoveg),uj('small',mikor(x.Datum)));a.append(t);
      // Olvasottnak jelöl, majd a linkre visz. Az ugyanazon az oldalon lévő horgony (pl. #rendelesek) nem tölti újra
      // az oldalt, ezért a számláló és a lista itt frissül, a panel pedig bezárul.
      a.onclick=async e=>{
        if(!x.Olvasva){
          e.preventDefault();
          await api('ertesitesek/olvasva','POST',{id:x.ID}).catch(()=>{});
          x.Olvasva=1;adat.olvasatlan=Math.max(0,adat.olvasatlan-1);szamlalo();rajz();
          if(x.Link)location.href=x.Link;
        }
        if(x.Link)zar();
      };
      li.append(a);ul.append(li);
    }
    if(!adat.lista.length)ul.append(uj('li',tr('Nincs értesítésed.'),'ures'));
    panel.append(ul);
    if(adat.lista.some(x=>x.Olvasva)){
      const torol=gomb(tr('Olvasottak törlése'),vedett(async()=>{await api('ertesitesek','DELETE');adat.lista=adat.lista.filter(x=>!x.Olvasva);rajz();}));
      torol.className='link-gomb ertesites-torol';panel.append(torol);
    }
  }
  async function frissit(){
    if(fut||document.hidden)return;fut=true;
    try{
      const friss=await api('ertesitesek');
      // Új értesítésnél a harang megrezzen.
      if(friss.olvasatlan>adat.olvasatlan&&adat.lista.length){harang.classList.remove('rezeg');void harang.offsetWidth;harang.classList.add('rezeg');}
      adat=friss;szamlalo();if(!panel.hidden)rajz();
    }catch{}finally{fut=false;}
  }
  function zar(){panel.hidden=true;harang.setAttribute('aria-expanded','false');}
  harang.onclick=async()=>{
    if(!panel.hidden)return zar();
    dialog.close();elem('accountMenu').hidden=true;
    rajz();panel.hidden=false;harang.setAttribute('aria-expanded','true');
    await frissit();rajz();
  };
  document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(tarto))zar();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){zar();harang.focus();}});
  document.addEventListener('visibilitychange',frissit);
  frissit();
  const idozito=setInterval(frissit,30000);
  window.addEventListener('pagehide',()=>clearInterval(idozito),{once:true});
}
