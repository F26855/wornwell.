// Szimulált fizetési oldal: Stripe-kulcs nélkül a vásárlás végigpróbálható, valódi terhelés nélkül.
oldal(()=>{
  let adat=null;
  try{adat=JSON.parse(sessionStorage.getItem('ww-fizetes'));}catch{}
  const lista=elem('fizTetelek'),hibaSor=elem('fizHiba'),jovahagy=elem('fizJovahagy');
  if(!adat||!Array.isArray(adat.tetelek)||!adat.tetelek.length){
    lista.append(uj('li','Nincs fizetésre váró kosár. Nyisd meg a kosarat, és indítsd újra a fizetést.'));
    jovahagy.disabled=true;elem('fizOsszeg').textContent='–';
  } else {
    for(const s of adat.osszesito||[]){
      const sor=uj('li');const kep=safeImage({Kep:s.kep,Cim:s.nev});
      const info=uj('div');info.append(uj('strong',s.nev),uj('small',s.meret+' · '+s.bolt+' · '+s.db+' db'));
      sor.append(kep,info,uj('span',forint(s.ar*s.db)));lista.append(sor);
    }
    elem('fizOsszeg').textContent=forint(adat.total);
  }
  jovahagy.onclick=async()=>{
    jovahagy.disabled=true;hibaSor.textContent='';jovahagy.textContent='Feldolgozás…';
    try{
      const r=await api('fizetes/szimulalt','POST',{tetelek:adat.tetelek});
      sessionStorage.removeItem('ww-fizetes');kosar=[];kosarMentes();
      uzenet('Sikeres fizetés! #'+r.id+' rendelés');
      setTimeout(()=>location.assign('/profil.html#rendelesek'),900);
    }catch(e){hibaSor.textContent=e.message;jovahagy.disabled=false;jovahagy.textContent='Fizetés jóváhagyása';}
  };
  elem('fizMegse').onclick=()=>{sessionStorage.removeItem('ww-fizetes');location.assign('/');};
});
