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
async function loadSizes(){
  if(fiok)meretek=await api('meretek');
  else {try {meretek=JSON.parse(localStorage.getItem('ww-meretek')||'{}');}catch{meretek={};}}
}
async function saveSizes(csoport,values){
  if(fiok)await api('meretek','PUT',{tipus:csoport,meretek:values});
  meretek[csoport]=values;
  if(!fiok)localStorage.setItem('ww-meretek',JSON.stringify(meretek));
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
  if (t.StilusCsoport==='Menswear' || /\/mens-/.test(t.Kep||'')) return 'ferfi';
  if (/Ladies|Lingeries|Divided/.test(t.StilusCsoport||'')) return 'noi';
  return '';
}
function ajanlhato(t) {
  const nem = fiok?.nem;
  if (nem==='1') return termekNeme(t)!=='ferfi';
  if (nem==='2') return termekNeme(t)!=='noi';
  return true;
}

// Sima átmenet: ahol a böngésző tudja, View Transitions API-val, máshol azonnal.
function simaValtas(fn) {
  // Betöltés közben nem indítunk saját átmenetet: az megszakítaná a menüből érkező oldalváltás animációját.
  const betoltes = document.documentElement.classList.contains('toltes') || document.activeViewTransition;
  if (betoltes || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve().then(fn);
  const atmenet = document.startViewTransition(fn);
  atmenet.finished.catch(()=>{});
  return atmenet.updateCallbackDone;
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
function safeImage(t) {
  const img=foto(t.Kep,t.Cim);img.loading='lazy';img.decoding='async';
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
  if (t.Keszleten <= KEVES_KESZLET) return uj('span', tr('Csak')+' '+t.Keszleten+' '+tr('maradt'), 'keszlet-jel keves');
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

