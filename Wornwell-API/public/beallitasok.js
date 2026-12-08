urlap('profil', async data => {
  fiok = await api('auth/profile','PATCH',data);
  uzenet('Adataidat mentettük.');
});
urlap('jelszocsere', async data => {
  const valasz = await api('auth/password','PATCH',data);
  elem('jelszocsere').reset();
  uzenet(valasz.message);
});

oldal(async () => {
  if (!belepesKell()) return;
  elem('beallitasOldal').hidden = false;
  const form=elem('fotoForm');form.hidden=true;
  const change=gomb('',()=>{form.hidden=!form.hidden;});change.className='photo-change';change.setAttribute('aria-label',tr('Profilkép módosítása'));
  const img=foto('/api/profilkep/'+fiok.id,'');img.onerror=()=>img.hidden=true;change.append(img,uj('span',tr('Profilkép módosítása')));form.before(change);
  const preferences=uj('label',tr('Nyelv:'),'profile-preferences');
  const language=uj('select');
  ['Magyar','English','Deutsch','Français','Español'].forEach((name,i)=>language.add(new Option(name,nyelvek[i])));
  language.value=nyelv;
  language.onchange=()=>{localStorage.setItem('ww-lang',language.value);location.reload();};
  preferences.append(language);form.after(preferences);
  await adatok();const sizes=uj('section');form.after(sizes);sizes.before(uj('h2',tr('Előnyben részesített méretek')));sizePanel(sizes);

  for (const nev of ['nev','email','telefon']) elem('profil').elements[nev].value = fiok[nev];
});

urlap('fotoForm', async()=>{
  const file=elem('foto').files[0];
  if(!file || !['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('Válassz JPG, PNG vagy WebP képet.');
  const bitmap=await createImageBitmap(file);
  const c=document.createElement('canvas');c.width=c.height=160;
  const ctx=c.getContext('2d');const side=Math.min(bitmap.width,bitmap.height);
  ctx.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,160,160);bitmap.close();
  await api('profilkep','PUT',{adat:c.toDataURL('image/jpeg',0.85).split(',')[1]});
  if(!elem('fiokLink').querySelector('img'))elem('fiokLink').append(foto('/api/profilkep/'+fiok.id,''));document.querySelectorAll('.photo-change img,.avatar img').forEach(img=>{img.hidden=false;img.src='/api/profilkep/'+fiok.id+'?v='+Date.now();});elem('fotoForm').hidden=true;uzenet('Profilkép mentve.');
});
