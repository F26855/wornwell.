let valasztott=[];
let sajat=[];
let friss='';
let rajzolas=0;
const beall={skin:Number(localStorage.getItem('ww-skin'))||0,tuck:localStorage.getItem('ww-tuck')==='1'};
const tonusNevek=['Világos bőr','Közepes bőr','Barna bőr','Sötét bőr'];
const retegNevek={felso:'Felső',also:'Nadrág',cipo:'Cipő',kabat:'Kabát',dress:'Ruha',head:'Fejfedő',necklace:'Nyaklánc',wrist:'Karóra / karkötő',ring:'Gyűrű',bag:'Táska',eyes:'Szemüveg',belt:'Öv',ears:'Fülbevaló'};
// A ruha a felsőt és a nadrágot helyettesíti, és fordítva.
const utkozik={dress:['felso','also'],felso:['dress'],also:['dress']};

function darab(t){return {id:t.TermekID,hely:hely(t),tipus:t.Tipus,meret:t.Meret,minta:t.MintaTipus,stilus:t.Stilus,nev:t.Cim,kep:t.Kep,szin:t.Szin};}
function rajtaVan(t){return valasztott.some(d=>d.id===t.TermekID);}
function felprobal(t){
  const d=darab(t),tiltott=[d.hely,...(utkozik[d.hely]||[])];
  valasztott=valasztott.filter(x=>!tiltott.includes(x.hely));
  valasztott.push(d);friss=d.hely;frissit();
}
function levesz(h){valasztott=valasztott.filter(d=>d.hely!==h);friss='';frissit();}
function valt(t){if(rajtaVan(t))levesz(hely(t));else felprobal(t);}

async function proba(){
  const token=++rajzolas,board=elem('proba');
  board.classList.add('busy');
  await kivagasokBetoltese(valasztott);
  if(token!==rajzolas)return;
  board.classList.remove('busy');
  const svg=baba(valasztott,levesz,{callouts:true,skin:beall.skin,tuck:beall.tuck});
  if(friss)svg.querySelector('[data-slot="'+friss+'"]')?.classList.add('fresh');
  board.querySelector('svg')?.remove();
  board.prepend(svg);
  elem('stageHint').hidden=valasztott.length>0;
}
function viselt(){
  const ul=elem('wearing');ul.replaceChildren();
  const rend=[...valasztott].sort((a,b)=>retegSorrend.indexOf(a.hely)-retegSorrend.indexOf(b.hely));
  for(const d of rend){
    const li=uj('li');const t=sajat.find(x=>x.TermekID===d.id);
    if(t){const i=safeImage(t);i.alt='';li.append(i);}
    const txt=uj('span');txt.append(uj('strong',d.nev),uj('small',tr(retegNevek[d.hely]||d.hely)+(d.meret?' · '+d.meret:'')));
    // Hogy áll a választott alkaton: szűk, passzos vagy bő.
    const fit=['felso','also','kabat','dress'].includes(d.hely)?illeszkedes(d.meret):null;
    if(fit)txt.append(uj('span',tr(fit.szoveg),'illeszkedes '+fit.osztaly));
    const x=gomb('×',()=>levesz(d.hely));x.className='chip-remove';x.setAttribute('aria-label',tr('Levétel')+' · '+d.nev);
    li.append(txt,x);ul.append(li);
  }
  if(!rend.length)ul.append(uj('li',tr('Még nincs rajtad semmi.'),'empty'));
  elem('undress').disabled=!valasztott.length;elem('saveLook').disabled=!valasztott.length;
}
function kartyak(){
  for(const b of document.querySelectorAll('#pieces .piece')){
    const on=valasztott.some(d=>d.id===Number(b.dataset.id));
    b.classList.toggle('worn',on);b.setAttribute('aria-pressed',String(on));
  }
}
function frissit(){
  try{sessionStorage.setItem('ww-deck',JSON.stringify(valasztott.map(d=>d.id)));}catch{}
  proba();viselt();kartyak();
}

oldal(async()=>{
  if(!belepesKell())return;
  await adatok();
  sajat=termekek.filter(t=>listaim.some(s=>s.Lista==='sajat' && s.TermekID===t.TermekID));
  for(const [slot,n] of Object.entries({dress:'Ruha',head:'Fejfedő',necklace:'Nyaklánc',wrist:'Karóra / karkötő',ring:'Gyűrű',bag:'Táska',eyes:'Szemüveg',belt:'Öv',ears:'Fülbevaló'}))
    if(sajat.some(t=>hely(t)===slot))elem('slot').add(new Option(tr(n),slot));
  try{
    const ids=JSON.parse(sessionStorage.getItem('ww-deck')||'[]');
    for(const id of ids){const t=sajat.find(x=>x.TermekID===id);if(t)valasztott=[...valasztott.filter(d=>d.hely!==hely(t)),darab(t)];}
  }catch{}
  // A ruhatár képeit a háttérben előre kivágjuk, így felpróbáláskor azonnal megjelennek.
  const elore=sajat.slice(0,40);let k=0;
  const kovetkezo=()=>{if(k<elore.length){const t=elore[k++];termekKivagas(t.Kep,hely(t)).then(()=>setTimeout(kovetkezo,30));}};
  kovetkezo();

  function rajz(){
    const q=elem('search').value.trim().toLowerCase();
    const lista=sajat.filter(t=>(!elem('slot').value || hely(t)===elem('slot').value) && t.Cim.toLowerCase().includes(q));
    const p=elem('pieces');p.replaceChildren();
    elem('pieceCount').textContent=lista.length+' / '+sajat.length;
    for(const t of lista){
      const b=gomb('',()=>valt(t));b.className='piece';b.draggable=true;b.dataset.id=t.TermekID;
      const i=safeImage(t);i.draggable=false;
      b.append(i,uj('span',t.Cim,'piece-name'),uj('small',tr(retegNevek[hely(t)]||'')+(t.Meret?' · '+t.Meret:''),'piece-meta'),uj('span','✓','piece-check'));
      b.ondragstart=e=>{e.dataTransfer.setData('text/plain',String(t.TermekID));e.dataTransfer.effectAllowed='copy';b.classList.add('lifting');};
      b.ondragend=()=>b.classList.remove('lifting');
      p.append(b);
    }
    if(!lista.length)p.append(sajat.length?uj('p',tr('Nincs találat.'),'empty'):link('A boltban jelölheted meg a saját ruháidat →','/bolt.html'));
    kartyak();
  }
  const board=elem('proba');let melyseg=0;
  board.ondragenter=e=>{e.preventDefault();melyseg++;board.classList.add('drop');};
  board.ondragleave=()=>{if(--melyseg<=0){melyseg=0;board.classList.remove('drop');}};
  board.ondragover=e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';};
  board.ondrop=e=>{e.preventDefault();melyseg=0;board.classList.remove('drop');const t=sajat.find(t=>t.TermekID===Number(e.dataTransfer.getData('text/plain')));if(t)felprobal(t);};
  elem('undress').onclick=()=>{valasztott=[];friss='';frissit();};
  elem('shuffle').onclick=()=>{
    const pick=slots=>{const v=sajat.filter(t=>slots.includes(hely(t)));return v[Math.floor(Math.random()*v.length)];};
    const useDress=sajat.some(t=>hely(t)==='dress')&&Math.random()<.3;
    const next=(useDress?[['dress']]:[['felso'],['also']]).concat([['cipo'],['kabat']]).map(pick).filter(Boolean);
    if(!next.length)return;
    valasztott=[];friss='';for(const t of next)if(!(hely(t)==='kabat'&&Math.random()<.5))valasztott.push(darab(t));
    frissit();
  };
  elem('shuffle').disabled=!sajat.length;
  // Bőrtónus, betűrés és kép mentése.
  const skins=elem('skins');
  BOR_TONUSOK.forEach((t,i)=>{
    const b=gomb('',()=>{beall.skin=i;localStorage.setItem('ww-skin',String(i));for(const x of skins.children)x.setAttribute('aria-checked',String(x===b));proba();});
    b.className='skin-dot';b.style.setProperty('--tone',t[1]);b.setAttribute('role','radio');b.setAttribute('aria-checked',String(i===beall.skin));
    b.setAttribute('aria-label',tr(tonusNevek[i]));b.title=tr(tonusNevek[i]);skins.append(b);
  });
  // Magasság és testalkat: minden próbababán ezt használjuk az oldalon.
  const test=testBeallitas();
  for(const k of ['magassag','alkat']){
    elem(k).value=test[k];
    elem(k).onchange=()=>{test[k]=elem(k).value;testMentes(test);friss='';proba();viselt();};
  }
  elem('tuck').checked=beall.tuck;
  elem('tuck').onchange=()=>{beall.tuck=elem('tuck').checked;localStorage.setItem('ww-tuck',beall.tuck?'1':'0');friss='';proba();};
  elem('snapshot').onclick=vedett(async()=>{
    const svg=elem('proba').querySelector('svg');if(!svg||!valasztott.length)throw new Error(tr('Előbb vegyél fel legalább egy ruhát.'));
    elem('snapshot').disabled=true;
    try{await szettKep(svg);}finally{elem('snapshot').disabled=false;}
  });
  elem('slot').onchange=rajz;elem('search').oninput=rajz;
  rajz();frissit();
  urlap('mentes',async d=>{
    if(!valasztott.length)throw new Error(tr('Előbb vegyél fel legalább egy ruhát.'));
    await api('szettek','POST',{nev:d.nev,darabok:valasztott});
    sessionStorage.removeItem('ww-deck');location.href='/szettek.html';
  });
});

// A próbababa képként: a beágyazott képeket adat-URL-lé alakítjuk, majd vászonra rajzoljuk.
async function szettKep(svg){
  const clone=svg.cloneNode(true);
  clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
  clone.querySelectorAll('title').forEach(t=>t.remove());
  await Promise.all([...clone.querySelectorAll('image')].map(async img=>{
    const href=img.getAttribute('href');if(!href||href.startsWith('data:'))return;
    try{
      const blob=await (await fetch(href)).blob();
      img.setAttribute('href',await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(blob);}));
    }catch{img.remove();}
  }));
  const [vx,vy,vw,vh]=clone.getAttribute('viewBox').split(' ').map(Number);
  const W=1080,H=Math.round(W*vh/vw*1.08);
  clone.setAttribute('width',W);clone.setAttribute('height',Math.round(W*vh/vw));
  const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone));
  const img=new Image();await new Promise((ok,err)=>{img.onload=ok;img.onerror=err;img.src=url;});
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const dark=document.documentElement.dataset.theme==='dark';
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,dark?'#26231f':'#f4f1eb');g.addColorStop(1,dark?'#141311':'#ddd7cc');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  // A felirat betűi csak akkor töltődnek be, ha kellenek: megvárjuk őket, hogy a kép mindig ugyanúgy nézzen ki.
  await Promise.all([document.fonts.load('italic 64px "Instrument Serif"'),document.fonts.load('24px "DM Mono"')]);
  x.drawImage(img,0,0,W,Math.round(W*vh/vw));
  x.fillStyle=dark?'#f1ece4':'#1d1b18';x.font='italic 64px "Instrument Serif", Georgia, serif';x.textAlign='left';x.fillText('wornwell.',48,H-52);
  const logoW=x.measureText('wornwell.').width;
  x.font='24px "DM Mono", monospace';x.textAlign='right';
  let cap=valasztott.map(d=>tr(d.nev)).join(' · ');const room=W-48-48-logoW-40;
  while(cap.length>3&&x.measureText(cap).width>room)cap=cap.slice(0,-2).trimEnd()+'…';
  x.fillText(cap,W-48,H-60);
  const a=document.createElement('a');a.download='wornwell-szett.png';a.href=c.toDataURL('image/png');a.click();
}
