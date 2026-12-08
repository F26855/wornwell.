const kedvencek=location.pathname.endsWith('/kedvencek.html');
const brands=new Set(), colors=new Set();
let limit=24;
function colorFamily(name){
  const n=name.toLowerCase();
  const groups=[['Black',/black|fekete/],['White',/white|fehér/],['Grey',/grey|gray|grafit|silver|ezüst/],['Blue',/blue|navy|kék|indig/],['Green',/green|khaki|zöld|olíva|turquoise/],['Pink',/pink|rózsa/],['Red',/red|piros|bordó/],['Yellow',/yellow|gold|sárga/],['Orange',/orange|narancs/],['Purple',/purple|lila/],['Brown',/brown|beige|barna|homok|copper/]];
  return groups.find(([,re])=>re.test(n))?.[0]||'Multicolor';
}
function kirajzol(){
  const cards=elem('cards');cards.replaceChildren();
  const fav=new Set(listaim.filter(x=>x.Lista==='kedvenc').map(x=>x.TermekID));
  const models=new Map();
  const query=elem('search').value.trim().toLowerCase(), shop=shopPage();
  for(const t of termekek){
    const a=offerFor(t,shop);
    if(!a || !matchesSize(t) || !t.Keszleten || (kedvencek&&!fav.has(t.TermekID)))continue;
    if(elem('genre').value && t.StilusCsoport!==elem('genre').value)continue;
    if((brands.size&&!brands.has(t.Marka))||(colors.size&&!colors.has(colorFamily(t.Szin))))continue;
    if((elem('cat').value&&t.Kategoria!==elem('cat').value)||!t.Cim.toLowerCase().includes(query))continue;
    if(elem('max').value && Number(a.Ar)>Number(elem('max').value))continue;
    const k=modelKey(t);if(!models.has(k))models.set(k,[]);models.get(k).push(t);
  }
  const groups=[...models.values()];
  const colorCounts=new Map(groups.map(g=>[modelKey(g[0]),new Set(g.map(v=>v.Szin)).size]));
  for(const group of groups)group.sort((a,b)=>offerFor(a,shop).Ar-offerFor(b,shop).Ar);
  const sort=elem('sort').value;
  if(sort==='id')groups.sort((a,b)=>Math.min(5,colorCounts.get(modelKey(b[0])))-Math.min(5,colorCounts.get(modelKey(a[0]))));
  if(sort!=='id')groups.sort((a,b)=>(offerFor(a[0],shop).Ar-offerFor(b[0],shop).Ar)*(sort==='up'?1:-1));
  for(const group of groups.slice(0,limit)){
    const t=group[0],c=uj('article',undefined,'item');
    const a=link('','/termek.html?id='+t.TermekID+(shop?'&shop='+encodeURIComponent(shop):''));
    const dots=uj('div',undefined,'dots');
    for(const v of new Set(group.map(x=>x.Szin)))dots.append(swatch(v));
    a.append(safeImage(t),uj('small',t.Marka||t.Kategoria),uj('h3',t.Cim),dots,uj('p',forint(offerFor(t,shop).Ar)));
    c.append(a,listaGomb(group.find(x=>fav.has(x.TermekID))||t,'kedvenc'));cards.append(c);
  }
  if(!groups.length)cards.append(uj('p',tr('Nincs találat.')));
  if(groups.length>limit)cards.append(gomb(tr('További termékek'),()=>{limit+=24;kirajzol();}));
}
oldal(async()=>{
  if(kedvencek&&!belepesKell())return;
  await adatok();elem('cim').textContent=shopPage()||tr(kedvencek?'Kedvenceim':'Kollekció');
  const refresh=()=>{limit=24;kirajzol();};
  elem('cat').add(new Option(tr('Mindegyik'),''));
  for(const c of new Set(termekek.map(t=>t.Kategoria)))elem('cat').add(new Option(tr(c),c));
  const side=document.querySelector('.filters-side');
  elem('color').parentElement.remove();elem('search').placeholder=tr('Terméknév');
  const genre=uj('select');genre.id='genre';genre.add(new Option(tr('Mindegyik'),''));
  for(const name of [...new Set(termekek.map(t=>t.StilusCsoport).filter(Boolean))].sort())genre.add(new Option(tr(name),name));
  const genreLabel=uj('label',tr('Kollekció'));genreLabel.append(genre);side.append(genreLabel);genre.onchange=refresh;
  const brandFilter=uj('div'),bs=uj('input');bs.type='search';bs.placeholder=tr('Márka keresése');bs.setAttribute('aria-label',bs.placeholder);brandFilter.className='brand-picker';brandFilter.append(uj('h3',tr('Márka')),bs);
  const boxes=uj('div',undefined,'brand-checks');brandFilter.append(boxes);boxes.hidden=true;boxes.id='brand-options';
  bs.setAttribute('aria-controls',boxes.id);
  function openBrands(open){boxes.hidden=!open;bs.setAttribute('aria-expanded',String(open));}
  openBrands(false);bs.onfocus=bs.onclick=()=>openBrands(true);
  brandFilter.onfocusout=e=>{if(!brandFilter.contains(e.relatedTarget))openBrands(false);};
  brandFilter.onkeydown=e=>{if(e.key==='Escape'){bs.focus();openBrands(false);}if(e.key==='ArrowDown'&&e.target===bs){e.preventDefault();openBrands(true);boxes.querySelector('label:not([hidden]) input')?.focus();}};
  document.addEventListener('pointerdown',e=>{if(!brandFilter.contains(e.target))openBrands(false);});
  const shop=shopPage();const shopscope=termekek.filter(t=>offerFor(t,shop));
  for(const b of [...new Set(shopscope.map(t=>t.Marka).filter(Boolean))].sort()){
    const l=uj('label');const i=uj('input');i.type='checkbox';i.onchange=()=>{i.checked?brands.add(b):brands.delete(b);refresh();};l.append(i,uj('span',b));boxes.append(l);
  }
  bs.oninput=()=>{openBrands(true);for(const l of boxes.children)l.hidden=!l.textContent.toLowerCase().includes(bs.value.toLowerCase());};
  const dots=uj('div',undefined,'dots');
  for(const c of new Set(shopscope.map(t=>colorFamily(t.Szin)))){
    const b=gomb('',()=>{colors.has(c)?colors.delete(c):colors.add(c);b.setAttribute('aria-pressed',String(colors.has(c)));refresh();});
    b.className='dot-button';b.title=tr(c);b.setAttribute('aria-label',tr(c));b.setAttribute('aria-pressed','false');b.append(swatch(c));dots.append(b);
  }
  const sizes=uj('div');side.append(brandFilter,uj('h3',tr('Szín')),dots,uj('h3',tr('Méret')),sizes);sizePanel(sizes,refresh);
  for(const id of ['cat','max','search','sort'])elem(id).oninput=refresh;
  if(!kedvencek&&!fiok&&!shopPage()){
    elem('eredeti').hidden=false;
    const set=['felso','also','cipo'].map(h=>termekek.find(t=>hely(t)===h)).filter(Boolean);
    const pins=document.querySelectorAll('.pin-photo');
    set.forEach((t,i)=>{pins[i].src=t.Kep;pins[i].alt=t.Cim;});
    elem('heroBaba').append(baba(set.map(t=>({hely:hely(t),nev:t.Cim,tipus:t.Tipus,szin:t.Szin,kep:t.Kep}))));
  }
  kirajzol();
});
