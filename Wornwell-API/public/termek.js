oldal(async()=>{
  await adatok();
  const t=termekek.find(v=>v.TermekID===Number(urlId()));
  if(!t)throw new Error(tr('Ez a termék már nem elérhető.'));
  const shop=shopPage(),variants=variantsOf(t);
  const gallery=uj('div',undefined,'gallery');gallery.append(safeImage(t));
  const info=uj('section',undefined,'buy');info.append(link('← '+tr('Kollekció'),shop?'/?shop='+encodeURIComponent(shop):'/#kollekcio'),uj('small',t.Marka),uj('h1',t.Cim),uj('p',tr(t.Tipus)));
  const colors=uj('div',undefined,'choices dots'),sizes=uj('div',undefined,'choices');
  let chosen=offerFor(t,shop);
  function variantLink(v){return '?id='+v.TermekID+(chosen&&offerFor(v,chosen.Bolt)?'&shop='+encodeURIComponent(chosen.Bolt):'');}
  for(const color of new Set(variants.map(v=>v.Szin))){
    const matches=variants.filter(v=>v.Szin===color);
    const v=matches.find(v=>v.Meret===t.Meret)||matches.find(matchesSize)||matches[0];
    const a=link('',variantLink(v));a.className='dot-button';a.dataset.variant=v.TermekID;a.setAttribute('aria-pressed',String(color===t.Szin));a.title=tr(color);a.append(swatch(color));colors.append(a);
  }
  const sameColor=variants.filter(v=>v.Szin===t.Szin);
  for(const size of [...new Set(sameColor.map(v=>v.Meret))].sort(sizeOrder)){
    const v=t.Meret===size?t:sameColor.find(v=>v.Meret===size);
    const a=link(v.Meret,variantLink(v));a.dataset.variant=v.TermekID;a.classList.toggle('active',v===t);sizes.append(a);
  }
  info.append(uj('h3',tr('Szín')),colors,uj('h3',tr('Méret')),sizes,uj('h3',tr('Bolti ajánlatok')));
  const price=uj('h2',chosen?forint(chosen.Ar):'—');info.append(price);
  for(const a of offersFor(t)){
    const row=uj('div',undefined,'offer-row'),r=uj('input');r.type='radio';r.name='seller';r.checked=a===chosen;r.setAttribute('aria-label',a.Bolt+' '+forint(a.Ar));
    r.onchange=()=>{chosen=a;price.textContent=forint(a.Ar);for(const l of info.querySelectorAll('[data-variant]'))l.href=variantLink(variants.find(v=>String(v.TermekID)===l.dataset.variant));};
    const details=uj('div');details.append(sellerLink(a),uj('small',(a.Pont?'★ '+a.Pont+' / 5 · ':'')+delivery(a)+(a.Minta?' · '+tr('Mintaajánlat'):'')));
    if(a.Url)details.append(link(tr('Webshop')+' ↗',a.Url));
    row.append(r,details,uj('strong',forint(a.Ar)));info.append(row);
  }
  const add=gomb(tr('Kosárba'),vedett(async()=>{addLine(t,chosen);kosarMentes();await kosarNyit();}));add.disabled=!chosen||t.Keszleten<1;
  info.append(add,listaGomb(t,'sajat'),listaGomb(t,'kedvenc'));elem('reszlet').append(gallery,info);
});
