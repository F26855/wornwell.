let meretek = {};
let offersById = new Map();
const modelKey = t => t.Stilus || (t.Marka || '') + '|' + t.Cim;
function offersFor(t) { return offersById.get(t.TermekID) || []; }
function variantsOf(t) { return termekek.filter(v=>modelKey(v)===modelKey(t)); }

// Méretek ruhacsoportonként: elég egyszer megadni, pl. „Nadrágok és szoknyák: M, L”.
const MERET_CSOPORTOK = {
  felso: { nev:'Felsők', tipusok:['T-shirt','Top','Vest top','Shirt','Blouse','Polo shirt','Sweater','Hoodie','Cardigan','Ingek','Pólók','Tailored Waistcoat','Kids Underwear top'] },
  also: { nev:'Nadrágok és szoknyák', tipusok:['Trousers','Shorts','Skirt','Leggings/Tights','Pyjama bottom'] },
  ruha: { nev:'Ruhák és overálok', tipusok:['Dress','Jumpsuit/Playsuit','Pyjama jumpsuit/playsuit','Garment Set','Pyjama set','Night gown','Robe','Bodysuit'] },
  kabat: { nev:'Kabátok és zakók', tipusok:['Jacket','Coat','Blazer'] },
  cipo: { nev:'Cipők', tipusok:['Sneakers','Boots','Bootie','Ballerinas','Cipők'] },
  fehernemu: { nev:'Fehérnemű és fürdőruha', tipusok:['Bra','Underwear bottom','Underwear Tights','Bikini top','Swimwear bottom','Swimsuit','Socks'] }
};
function meretCsoport(tipus) { return Object.keys(MERET_CSOPORTOK).find(k=>MERET_CSOPORTOK[k].tipusok.includes(tipus)) || ''; }
// Egyszerű ruhacsoportok a bolt chipjeihez, a termékoldalhoz és a keresőhöz (a méretcsoportok mellé a kiegészítők).
function ruhaCsoport(t) { return meretCsoport(t.Tipus) || 'kieg'; }
const CSOPORT_NEVEK = { felso:'Felsők', also:'Nadrágok és szoknyák', ruha:'Ruhák és overálok', kabat:'Kabátok és zakók', cipo:'Cipők', fehernemu:'Fehérnemű és fürdőruha', kieg:'Kiegészítők' };
function matchesSize(t) {
  const valasztott = meretek[meretCsoport(t.Tipus)];
  return !valasztott || !valasztott.length || valasztott.includes(t.Meret);
}
function vanMeretem() { return Object.values(meretek).some(m=>m?.length); }
function sizeOrder(a,b) {
  const scale=['XXS','XS','S','M','L','XL','XXL','3XL'];
  if(scale.includes(a) && scale.includes(b))return scale.indexOf(a)-scale.indexOf(b);
  if(scale.includes(a)!==scale.includes(b))return scale.includes(a)?-1:1;
  return a.localeCompare(b,document.documentElement.lang,{numeric:true});
}
async function loadSizes(){meretek=await api('meretek');}
async function saveSizes(csoport,values){
  await api('meretek','PUT',{tipus:csoport,meretek:values});
  meretek[csoport]=values;
}
// Csoportonként egy sor méretgomb; ha semmi nincs kiválasztva, minden méret látszik.
function sizePanel(container,onChange){
  container.replaceChildren();
  container.classList.add('meret-panel');
  for(const [kulcs,csoport] of Object.entries(MERET_CSOPORTOK)){
    const meretLista=[...new Set(termekek.filter(t=>csoport.tipusok.includes(t.Tipus) && ajanlhato(t) && !/Children|Baby/.test(t.StilusCsoport||'')).map(t=>t.Meret))].sort(sizeOrder);
    if(!meretLista.length)continue;
    const sor=uj('fieldset',undefined,'meret-sor');
    sor.append(uj('legend',tr(csoport.nev)));
    const pillek=uj('div',undefined,'pillek');
    for(const meret of meretLista){
      const b=gomb(meret,vedett(async()=>{
        const regi=meretek[kulcs]||[];
        const uj_=regi.includes(meret)?regi.filter(m=>m!==meret):[...regi,meret];
        b.setAttribute('aria-pressed',String(uj_.includes(meret)));
        await saveSizes(kulcs,uj_);
        if(onChange)onChange();
      }));
      b.className='pill';b.setAttribute('aria-pressed',String((meretek[kulcs]||[]).includes(meret)));
      pillek.append(b);
    }
    sor.append(pillek);container.append(sor);
  }
}

// Nem szerinti ajánlás: férfinak nem dobunk fel női darabot, nőnek férfit.
function termekNeme(t) {
  if (t.Nem==='ferfi' || t.Nem==='noi') return t.Nem; // az adatbázis Nem oszlopa (a sportruháknál is pontos)
  if (t.StilusCsoport==='Menswear' || /\/mens-/.test(t.Kep||'')) return 'ferfi';
  if (/Ladies|Lingeries|Divided/.test(t.StilusCsoport||'')) return 'noi';
  return '';
}

// ---- Bolt: választott nem (Nő / Férfi / Mind) ----
// A bolt és a kereső ezt használja. A választás a böngészőben megmarad, így oldalváltás után is él;
// ha még nincs, a profilban megadott nemből indul (nő → Nő, férfi → Férfi, egyébként Nő).
const BOLT_NEMEK = [['noi','Nők'],['ferfi','Férfiak'],['mind','Mind']];
const BOLT_NEM_KULCS = 'ww-bolt-nem';
function boltNeme() {
  try {
    const mentett = localStorage.getItem(BOLT_NEM_KULCS);
    if (BOLT_NEMEK.some(([k]) => k===mentett)) return mentett;
  } catch {}
  return fiok?.nem==='2' ? 'ferfi' : 'noi';
}
function boltNemeBeallit(nem) {
  try { localStorage.setItem(BOLT_NEM_KULCS, nem); } catch {}
}
// Nem választó gombjai (Nők / Férfiak / Mind) a bolt tetején és a keresőben; a számok (ha vannak) a gombokra kerülnek.
function nemValto(doboz, aktualis, valaszt, szamok = {}) {
  doboz.replaceChildren();
  for (const [kulcs, nev] of BOLT_NEMEK) {
    const b = gomb('', () => valaszt(kulcs));
    b.append(uj('span', tr(nev)));
    if (szamok[kulcs] != null) b.append(uj('small', String(szamok[kulcs])));
    b.setAttribute('aria-pressed', String(kulcs === aktualis));
    doboz.append(b);
  }
}
// A nem nélküli (uniszex) termékek mindkét oldalon látszanak.
function nemhezIllik(t, nem) {
  if (nem==='mind') return true;
  const n = termekNeme(t);
  return !n || n===nem;
}

// ---- Bolt: kategóriák ----
// A bal oldali sáv kategóriái a típusból és a névből. A kért fő kategóriák vannak elöl, utánuk a többi.
const BOLT_KATEGORIAK = [
  ['polok','Pólók'], ['kapucnis','Kapucnis pulóverek'], ['melegitofelsok','Melegítőfelsők'], ['farmerek','Farmerek'],
  ['nadragok','Nadrágok'], ['melegitonadragok','Melegítőnadrágok'], ['dzsekik','Dzsekik'], ['kabatok','Kabátok'], ['cipok','Cipők'],
  ['ingek','Ingek és blúzok'], ['felsok','Topok és felsők'], ['puloverek','Pulóverek és kardigánok'], ['zakok','Zakók és mellények'],
  ['ruhak','Ruhák'], ['szoknyak','Szoknyák'], ['rovidnadragok','Rövidnadrágok'], ['leggingsek','Leggingsek'],
  ['fehernemu','Fehérnemű és zokni'], ['furdoruhak','Fürdőruhák'], ['haloruhak','Hálóruhák'], ['kiegeszitok','Kiegészítők']
];
const BOLT_KATEGORIA_NEVEK = Object.fromEntries(BOLT_KATEGORIAK);
function boltKategoria(t) {
  const tipus = t.Tipus || '', nev = (t.Cim || '').toLowerCase();
  if (meretCsoport(tipus)==='cipo') return 'cipok';
  if (/\bcoat\b|overcoat|parka|trench/.test(nev) || tipus==='Coat') return 'kabatok';
  if (/jacket/.test(nev) || tipus==='Jacket') return 'dzsekik';
  if (tipus==='Blazer' || tipus==='Tailored Waistcoat') return 'zakok';
  if (tipus==='Hoodie') return 'kapucnis';
  if (/sweatshirt/.test(nev)) return 'melegitofelsok';
  if (tipus==='T-shirt' || tipus==='Polo shirt' || tipus==='Pólók') return 'polok';
  if (tipus==='Sweater' || tipus==='Cardigan') return 'puloverek';
  if (tipus==='Shirt' || tipus==='Blouse' || tipus==='Ingek') return 'ingek';
  if (tipus==='Top' || tipus==='Vest top') return 'felsok';
  if (tipus==='Trousers' || tipus==='Leggings/Tights') {
    if (/jeans|denim|treggings/.test(nev)) return 'farmerek';
    if (/sweatpants|tech jogger/.test(nev)) return 'melegitonadragok';
    return tipus==='Trousers' ? 'nadragok' : 'leggingsek';
  }
  if (tipus==='Shorts') return 'rovidnadragok';
  if (tipus==='Skirt') return 'szoknyak';
  if (/^Pyjama|Night gown|Robe/.test(tipus)) return 'haloruhak';
  if (/Bikini|Swim/.test(tipus)) return 'furdoruhak';
  if (/Bra|Underwear|Socks/.test(tipus)) return 'fehernemu';
  if (meretCsoport(tipus)==='ruha') return 'ruhak';
  return 'kiegeszitok';
}
function ajanlhato(t) {
  const nem = fiok?.nem;
  if (nem==='1') return termekNeme(t)!=='ferfi';
  if (nem==='2') return termekNeme(t)!=='noi';
  return true;
}

const colourValues={
  black:'#222329',white:'#fcfbf7',grey:'#93959b',gray:'#93959b',blue:'#3c609b',navy:'#273449',
  pink:'#e79bb1',red:'#b83d4b',orange:'#e88b4b',yellow:'#e2bc47',green:'#478167',
  purple:'#8d659f',turquoise:'#45aaa7',beige:'#d6c3a8',brown:'#926e50',khaki:'#83895d',
  gold:'#c7a547',silver:'#b3bbc4','bronze/copper':'#b37a55',transparent:'#ebeef0',
  kék:'#42618f',grafit:'#45464a',zöld:'#647a52',homok:'#ccb895',piros:'#ba3543',indigó:'#374764'
};
function colourHex(name) {
  const s=String(name||'').toLowerCase();
  if(/többszín|mintás|grafikus|other$/.test(s))return '#aa899f';
  let base=Object.entries(colourValues).find(([key])=>s.endsWith(key)) || Object.entries(colourValues).find(([key])=>s.includes(key));
  if(!base)return '#898780';
  const rgb=base[1].slice(1).match(/../g).map(x=>parseInt(x,16));
  const blend=/dark|sötét/.test(s)?-.33:/light|világos|off white/.test(s)?.32:0;
  return '#'+rgb.map(v=>Math.round(blend<0?v*(1+blend):v+(252-v)*blend).toString(16).padStart(2,'0')).join('');
}
// Színcsalád a szín nevéből: a bolt színszűrője és a szettajánló is ezt használja.
const SZIN_CSALADOK=[['Black',/black|fekete/],['White',/white|fehér|cream|off white/],['Grey',/grey|gray|grafit|silver|ezüst/],['Blue',/blue|navy|kék|indig|denim/],['Green',/green|khaki|zöld|olíva|turquoise/],['Pink',/pink|rózsa/],['Red',/red|piros|bordó/],['Yellow',/yellow|gold|sárga/],['Orange',/orange|narancs/],['Purple',/purple|lila/],['Brown',/brown|beige|barna|homok|copper|camel/]];
function szinCsalad(nev){const n=String(nev||'').toLowerCase();return (SZIN_CSALADOK.find(([,re])=>re.test(n))||['Multicolor'])[0];}
function swatch(name) {
  const dot=uj('span',undefined,'swatch');dot.style.setProperty('--swatch',colourHex(name));
  if(/multicolor|többszín/i.test(name))dot.classList.add('tobbszinu'); // szivárványos pötty, a nyelvtől függetlenül
  dot.title=tr(name);dot.setAttribute('aria-label',tr(name));return dot;
}
function badge(a) {
  const b=uj('span',a.Jel || a.Bolt.slice(0,2).toUpperCase(),'seller-badge');
  const hue=[...a.Bolt].reduce((n,c)=>n+c.charCodeAt(0),0)%360;
  b.style.setProperty('--badge-hue',String(hue));return b;
}
function sellerLink(a) {
  const x=link('', '/bolt.html?shop='+encodeURIComponent(a.Bolt));
  x.className='seller-link';x.append(badge(a),uj('strong',a.Bolt));return x;
}
function delivery(a){return a.Nap?tr('Várható szállítás')+' · '+a.Nap+' '+tr('nap'):tr('Egyeztetés a bolttal');}
// Termékkép. Amíg töltődik, a helyén csillogó váz látszik (a „toltodik” osztály, style.css: Apró mozgások),
// utána a kép elmosódva érkezik és kiélesedik. A gyorsítótárból jövő kép rögtön, mozgás nélkül jelenik meg.
function safeImage(t) {
  const img=foto(t.Kep,t.Cim);img.loading='lazy';img.decoding='async';
  if(!img.complete){
    img.classList.add('toltodik');
    img.addEventListener('load',()=>{
      img.classList.remove('toltodik');
      if(!kevesMozgas.matches)img.animate({opacity:[0,1],filter:['blur(12px)','blur(0)']},{duration:500,easing:'ease-out'});
    });
  }
  let retry=0;
  img.onerror=()=>{
    if(!retry++ && img.src.includes('/einrafh/')){img.src=img.src.replace('/einrafh/','/yodaiscool/');return;}
    const drawing=garmentPreview(t);drawing.setAttribute('aria-label',t.Cim+' · '+tr('Illusztráció'));img.replaceWith(drawing);
  };
  return img;
}
// Készletjelzés: elfogyott, vagy ha már csak néhány darab maradt.
const KEVES_KESZLET = 3;
function keszletJel(t) {
  if (t.Keszleten < 1) return uj('span', tr('Elfogyott'), 'keszlet-jel elfogyott');
  if (t.Keszleten <= KEVES_KESZLET) return uj('span', tr('Csak '+t.Keszleten+' maradt'), 'keszlet-jel keves');
  return null;
}
function offerFor(t,shop) { const offers=offersFor(t);return shop?offers.find(a=>a.Bolt===shop):offers[0]; }
function addLine(t,offer,cart=kosar){
  if(!offer)throw new Error(tr('Az ajánlat már nem elérhető.'));
  const count=cart.filter(x=>x.id===t.TermekID).reduce((n,x)=>n+x.db,0);
  if(count>=Math.min(t.Keszleten,99))throw new Error(tr('Nincs több készleten.'));
  const existing=cart.find(x=>x.id===t.TermekID && (x.bolt||ajanlat(t).Bolt)===offer.Bolt);
  if(existing){existing.bolt=offer.Bolt;existing.db++;}
  else cart.push({id:t.TermekID,db:1,bolt:offer.Bolt});
}
function shopPage(){return new URLSearchParams(location.search).get('shop')||'';}

