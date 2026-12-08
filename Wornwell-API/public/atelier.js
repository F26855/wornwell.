let meretek = {};
let offersById = new Map();
const modelKey = t => t.Stilus || (t.Marka || '') + '|' + t.Cim;
function offersFor(t) { return offersById.get(t.TermekID) || []; }
function matchesSize(t) { return !Object.hasOwn(meretek,t.Tipus) || meretek[t.Tipus].includes(t.Meret); }
function variantsOf(t) { return termekek.filter(v=>modelKey(v)===modelKey(t)); }
function sizesOf(type) {
  return [...new Set(termekek.filter(t=>t.Tipus===type).map(t=>t.Meret))].sort(sizeOrder);
}
function sizeOrder(a,b) {
  const scale=['XXS','XS','S','M','L','XL','XXL','3XL'];
  if(scale.includes(a) && scale.includes(b))return scale.indexOf(a)-scale.indexOf(b);
  return a.localeCompare(b,document.documentElement.lang,{numeric:true});
}
async function loadSizes(){
  if(fiok)meretek=await api('meretek');
  else {try {meretek=JSON.parse(localStorage.getItem('ww-guest-sizes')||'{}');}catch{meretek={};}}
}
async function saveSizes(type,values){
  if(fiok)await api('meretek','PUT',{tipus:type,meretek:values});
  meretek[type]=values;
  if(!fiok)localStorage.setItem('ww-guest-sizes',JSON.stringify(meretek));
}
function sizePanel(container,onChange,typeHint=''){
  container.replaceChildren();
  const select=uj('select');
  const label=uj('label',tr('Ruhatípus'));label.append(select);
  const checks=uj('div',undefined,'checks');
  const types=[...new Set(termekek.map(t=>t.Tipus))].sort();
  for(const type of types)select.add(new Option(tr(type),type));
  if(types.includes(typeHint))select.value=typeHint;
  function paint(){
    const type=select.value;
    const all=sizesOf(type);
    const chosen=meretek[type] || all;
    checks.replaceChildren();
    for(const size of all){
      const item=uj('label',undefined,'check-pill');
      const box=uj('input');box.type='checkbox';box.value=size;box.checked=chosen.includes(size);
      box.onchange=vedett(async()=>{
        const values=[...checks.querySelectorAll('input:checked')].map(b=>b.value);
        const inputs=[select,...checks.querySelectorAll('input')];inputs.forEach(i=>i.disabled=true);
        try{await saveSizes(type,values);if(onChange)onChange();}
        finally{inputs.forEach(i=>i.disabled=false);paint();}
      });
      item.append(box,uj('span',size));checks.append(item);
    }
  }
  select.onchange=paint;container.append(label,checks);paint();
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
  const x=link('', '/?shop='+encodeURIComponent(a.Bolt)+'#kollekcio');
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

