oldal(async()=>{
  const kulcs=urlId();
  if(!kulcs && !belepesKell())return;
  await adatok();
  const chosenSizes=new Map();
  async function rajz(){
    const lista=kulcs?[await api('szettek/'+encodeURIComponent(kulcs))]:await api('szettek');
    elem('title').textContent=tr(kulcs?'Megosztott szett':'Szettjeim');
    const p=elem('looks');p.replaceChildren();
    for(const s of lista){
      const ds=JSON.parse(s.Darabok),c=uj('article',undefined,'look');
      const info=uj('section');info.append(uj('small',s.Felhasznalonev),uj('h2',s.Nev),uj('h3',forint(ds.reduce((sum,d)=>sum+d.ar,0))),uj('p','Mentéskori összár'));
      const palette=uj('div',undefined,'choices');
      for(const color of new Set(ds.map(d=>d.szin))){const chip=swatch(color);palette.append(chip);}
      info.append(palette,uj('p',ds.map(d=>d.nev).join(' · ')),uj('p',s.Szavazat?'★ '+Number(s.Atlag).toFixed(1)+' / 5 · '+s.Szavazat+' értékelés':'Még nincs értékelés.'));
      const url=location.origin+'/szettek.html?id='+s.Kulcs;
      const muveletek=uj('div',undefined,'look-actions');
      const masol=gomb('Link másolása',async()=>{try{await navigator.clipboard.writeText(url);uzenet('Link másolva.');}catch{const input=uj('input');input.value=url;info.append(input);input.select();}});masol.className='secondary';
      if(fiok && fiok.id===s.Tulaj){
        const viselem=gomb(tr('Ma ezt viselem'),vedett(async()=>{await api('naplo/'+MA,'PUT',{darabok:ds.map(d=>({id:d.id,hely:d.hely}))});uzenet(tr('Elmentve a naptáradba.'));}));
        const tervez=link(tr('Betervezem a naptárba')+' →','/naptar.html');
        tervez.classList.add('look-plan');
        muveletek.append(viselem,tervez);
      }
      muveletek.append(masol);info.append(muveletek);
      if(fiok && fiok.id!==s.Tulaj){
        const r=uj('div',undefined,'rating');
        const buttons=[];const current=Number(s.SajatPont)||0;
        function paint(n){buttons.forEach((b,i)=>{b.classList.toggle('on',i<n);b.textContent=i<n?'★':'☆';});}
        for(let i=1;i<=5;i++){
          const b=gomb('☆',vedett(async()=>{await api('szettek/'+s.Kulcs+'/pont','POST',{pont:i});await rajz();}));
          b.setAttribute('aria-label',i+' / 5');b.setAttribute('aria-pressed',String(i===current));b.onmouseenter=b.onfocus=()=>paint(i);buttons.push(b);r.append(b);
        }
        r.onmouseleave=r.onfocusout=()=>paint(current);paint(current);info.append(r);
      }
      const selections=[];let unavailable=false;const preview=uj('div',undefined,'set-preview');
      for(const d of ds){
        const original=termekek.find(t=>t.TermekID===d.id);
        const options=(original?variantsOf(original):termekek.filter(t=>d.stilus&&t.Stilus===d.stilus)).filter(t=>t.Szin===d.szin&&t.Keszleten>0&&offersFor(t).length);
        const label=uj('label',d.nev),select=uj('select');
        if(!options.length){unavailable=true;label.append(uj('small',tr('Már nem elérhető')));info.append(label);continue;}
        select.add(new Option(tr('Méret kiválasztása'),''));
        for(const v of options.filter((v,i)=>options.findIndex(x=>x.Meret===v.Meret)===i).sort((a,b)=>sizeOrder(a.Meret,b.Meret)))select.add(new Option(v.Meret+' · '+forint(ajanlat(v).Ar),v.TermekID));
        const pref=options.find(t=>matchesSize(t)&&t.Meret===d.meret)||options.find(matchesSize);
        if(pref)select.value=String(options.find(v=>v.Meret===pref.Meret).TermekID);
        const key=s.Kulcs+'-'+d.id;
        if(options.some(t=>String(t.TermekID)===chosenSizes.get(key)))select.value=chosenSizes.get(key);
        select.onchange=()=>{chosenSizes.set(key,select.value);updateTotal();};
        select.dataset.piece=d.id;selections.push(select);label.append(select);info.append(label);
      }
      const total=uj('p',undefined,'set-total');total.setAttribute('aria-live','polite');
      const buy=gomb(tr(unavailable?'Elérhető darabok a kosárba':'Teljes szett a kosárba'),vedett(async()=>{
        const next=kosar.map(x=>({...x}));
        for(const field of selections){const t=termekek.find(x=>x.TermekID===Number(field.value));if(!t){field.focus();throw new Error(tr('Méret kiválasztása'));}addLine(t,ajanlat(t),next);}
        kosar=next;kosarMentes();await kosarNyit();
      }));
      function updateTotal(){
        const selected=selections.map(field=>termekek.find(t=>String(t.TermekID)===field.value));
        const worn=ds.map(d=>{const t=selected.find((v,i)=>v && selections[i].dataset.piece===String(d.id));return t?{...d,meret:t.Meret,kep:t.Kep,tipus:t.Tipus}:d;});
        preview.replaceChildren(baba(worn));
        buy.disabled=!selected.length||selected.some(t=>!t);
        total.textContent=tr('Jelenlegi összár')+' · '+forint(selected.reduce((sum,t)=>sum+(t?Number(ajanlat(t).Ar):0),0));
      }
      info.append(total,buy);updateTotal();
      c.append(preview,info);p.append(c);
    }
    if(!lista.length)p.append(link('Első szettem összeállítása →','/deck.html'));
  }await rajz();
});
