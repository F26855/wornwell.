// Termékoldal: a szín és a méret helyben vált, újratöltés nélkül (az URL is követi).
oldal(async()=>{
  await adatok();
  let t=termekek.find(v=>v.TermekID===Number(urlId()));
  if(!t)throw new Error(tr('Ez a termék már nem elérhető.'));
  const shop=shopPage(),variants=variantsOf(t);
  let chosen=offerFor(t,shop);

  function rajz(){
    if(chosen && !offersFor(t).includes(chosen))chosen=offerFor(t,chosen.Bolt)||offerFor(t);
    document.title=t.Cim+' | Wornwell';
    const gallery=uj('div',undefined,'gallery');gallery.append(safeImage(t));
    const info=uj('section',undefined,'buy');
    info.append(link('← '+tr('Bolt'),shop?'/bolt.html?shop='+encodeURIComponent(shop):'/bolt.html'),uj('small',t.Marka),uj('h1',t.Cim),uj('p',tr(t.Tipus)+' · '+tr(t.Szin)));
    const colors=uj('div',undefined,'choices dots'),sizes=uj('div',undefined,'choices');
    for(const color of new Set(variants.map(v=>v.Szin))){
      const matches=variants.filter(v=>v.Szin===color);
      const v=matches.find(v=>v.Meret===t.Meret)||matches.find(matchesSize)||matches[0];
      const b=gomb('',()=>valt(v));b.className='dot-button';b.title=tr(color);b.setAttribute('aria-label',tr(color));
      b.setAttribute('aria-pressed',String(color===t.Szin));b.append(swatch(color));colors.append(b);
    }
    const sameColor=variants.filter(v=>v.Szin===t.Szin);
    for(const size of [...new Set(sameColor.map(v=>v.Meret))].sort(sizeOrder)){
      const v=t.Meret===size?t:sameColor.find(v=>v.Meret===size);
      const b=gomb(v.Meret,()=>valt(v));b.className='meret-gomb';b.setAttribute('aria-pressed',String(v===t));
      if(!matchesSize(v))b.title=tr('Nem a te méreted');
      if(v.Keszleten<1){b.classList.add('elfogyott');b.title=tr('Elfogyott');b.setAttribute('aria-label',v.Meret+' · '+tr('Elfogyott'));}
      sizes.append(b);
    }
    info.append(uj('h3',tr('Szín')),colors,uj('h3',tr('Méret')),sizes);
    // Bolti ajánlatok: ár szerint sorban, kiemelve a legolcsóbb, a leggyorsabb és a legjobbra értékelt.
    const ajanlatok=[...offersFor(t)].sort((a,b)=>a.Ar-b.Ar);
    const legolcsobb=ajanlatok[0];
    const leggyorsabb=ajanlatok.filter(a=>a.Nap).sort((a,b)=>a.Nap-b.Nap||a.Ar-b.Ar)[0];
    const legjobb=ajanlatok.filter(a=>a.Pont).sort((a,b)=>b.Pont-a.Pont||a.Ar-b.Ar)[0];
    const fej=uj('div',undefined,'ajanlat-fej');
    fej.append(uj('h3',tr('Bolti ajánlatok')),uj('small',ajanlatok.length?ajanlatok.length+' '+tr('bolt kínálja'):tr('Jelenleg nincs ajánlat.')));
    const lista=uj('div',undefined,'ajanlatok');lista.setAttribute('role','radiogroup');lista.setAttribute('aria-label',tr('Bolti ajánlatok'));
    const add=gomb('',vedett(async()=>{addLine(t,chosen);kosarMentes();await kosarNyit();uzenet(t.Cim+' '+tr('a kosárba került.'));}));
    const gombFelirat=()=>{add.textContent=t.Keszleten<1?tr('Elfogyott'):chosen?tr('Kosárba')+' · '+forint(chosen.Ar):tr('Kosárba');add.disabled=!chosen||t.Keszleten<1;add.classList.toggle('elfogyott',t.Keszleten<1);};
    for(const a of ajanlatok){
      const row=uj('label',undefined,'ajanlat'),r=uj('input');r.type='radio';r.name='seller';r.checked=a===chosen;
      r.onchange=()=>{chosen=a;for(const x of lista.children)x.classList.toggle('valasztott',x===row);gombFelirat();};
      row.classList.toggle('valasztott',a===chosen);
      const bolt=uj('div',undefined,'ajanlat-bolt');bolt.append(badge(a));
      const nev=uj('div');nev.append(uj('strong',a.Bolt),uj('small',(a.Pont?'★ '+a.Pont+' · ':'')+delivery(a)));
      bolt.append(nev);
      const cimkek=uj('div',undefined,'chipek');
      for(const [feltetel,szoveg,osztaly] of [[a===legolcsobb,'Legolcsóbb','olcso'],[a===leggyorsabb&&ajanlatok.length>1,'Leggyorsabb','gyors'],[a===legjobb&&ajanlatok.length>1,'Legjobb értékelés','pont'],[a.Minta&&!ajanlatok.every(x=>x.Minta),'Mintaajánlat','minta']])
        if(feltetel)cimkek.append(uj('span',tr(szoveg),'cimke '+osztaly));
      const ar=uj('div',undefined,'ajanlat-ar');ar.append(uj('strong',forint(a.Ar)));
      if(a.Ar-legolcsobb.Ar>0)ar.append(uj('small','+'+forint(a.Ar-legolcsobb.Ar)));
      row.append(r,bolt,ar,cimkek);
      if(a.Url){const w=link(tr('Webshop')+' ↗',a.Url);w.className='ajanlat-link';w.target='_blank';w.rel='noopener';row.append(w);}
      lista.append(row);
    }
    gombFelirat();
    info.append(fej,lista);
    if(t.Keszleten<1)info.append(uj('p',tr('Ebből a méretből elfogyott. Jelöld kedvencnek ☆, és szólunk, ha újra kapható.'),'keszlet-figyelmeztetes elfogyott'));
    else if(t.Keszleten<=KEVES_KESZLET)info.append(uj('p',tr('Siess! Ebből a méretből csak')+' '+t.Keszleten+' '+tr('darab maradt.'),'keszlet-figyelmeztetes keves'));
    const gombok=uj('div',undefined,'gombsor');gombok.append(add,listaGomb(t,'sajat'),listaGomb(t,'kedvenc'));
    info.append(gombok);elem('reszlet').replaceChildren(gallery,info);
    teljesSzett(t,elem('teljesSzett'));
  }
  function valt(v){
    if(v===t)return;
    t=v;history.replaceState(null,'','?id='+v.TermekID+(shop?'&shop='+encodeURIComponent(shop):''));
    simaValtas(rajz);
  }
  rajz();
});
