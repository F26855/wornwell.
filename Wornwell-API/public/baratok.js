oldal(async () => {
  let kapcsolatok = [];
  let partner = null;
  let keresek = false;
  let utolsoUzenet = -1;
  elem('me').textContent = fiok.nev;

  // A név mindenhol ott van a kép mellett, ezért itt nem kell buboréksúgó.
  const avatar = (id, nev) => avatarKep(id, nev, '');
  function szettLink(szoveg) {
    return /^\/szettek\.html\?id=[a-f0-9]{32}$/.test(szoveg);
  }
  function listaRajz() {
    const p = elem('friends');
    const q = elem('friendSearch').value.trim().toLowerCase();
    p.replaceChildren();
    elem('tabInbox').setAttribute('aria-pressed',String(!keresek));
    elem('tabRequests').setAttribute('aria-pressed',String(keresek));
    for (const f of kapcsolatok.filter(f => Boolean(f.Elfogadva) !== keresek && f.nev.toLowerCase().includes(q))) {
      const row = gomb('', vedett(async () => {
        if (f.Elfogadva) return megnyit(f);
        if (f.Kero === fiok.id) return;
        uzenet(tr((await api('baratok','POST',{nev:f.nev})).message));
        keresek = false;
        await baratLista();
        await megnyit(f);
      }));
      row.className = 'thread-row';
      row.setAttribute('aria-current',String(partner?.id === f.id));
      const info = uj('span', undefined, 'thread-text');
      const preview = f.Elfogadva
        ? (szettLink(f.Elozetes || '') ? tr('Megosztott szett') : f.Elozetes || tr('Új beszélgetés'))
        : tr(f.Kero === fiok.id ? 'Elküldött jelölés' : 'Jelölés elfogadása');
      info.append(uj('strong',f.nev),uj('small',preview));
      row.append(avatar(f.id,f.nev),info); p.append(row);
    }
    if (!p.children.length) p.append(uj('p',tr(keresek?'Nincs kérés.':'Nincs beszélgetés.'),'thread-empty'));
  }
  async function baratLista() {
    kapcsolatok = await api('baratok');
    listaRajz();
  }
  async function uzenetek() {
    if (!partner) return;
    const id = partner.id;
    const lista = await api('chat/' + id);
    if (partner.id !== id) return;
    const last = lista.length ? lista[lista.length - 1].ID : 0;
    if (last === utolsoUzenet) return;
    const p = elem('messages');
    const scroll = utolsoUzenet < 0 || p.scrollHeight - p.clientHeight - p.scrollTop < 80;
    utolsoUzenet = last;
    p.replaceChildren();
    for (const m of lista) {
      const mine = m.Kitol === fiok.id;
      const line = uj('div', undefined, 'message-line ' + (mine ? 'outgoing' : 'incoming'));
      if (!mine) line.append(avatar(id,partner.nev));
      const bubble = uj('div', undefined,'bubble');
      if (szettLink(m.Szoveg)) bubble.append(link(tr('Megosztott szett') + ' ↗',m.Szoveg));
      else bubble.textContent = m.Szoveg;
      bubble.title = new Date(m.Datum).toLocaleString(document.documentElement.lang);
      line.append(bubble); p.append(line);
    }
    if (!lista.length) p.append(uj('p',tr('Kezdj beszélgetést.'),'thread-empty'));
    if (scroll) p.scrollTop = p.scrollHeight;
  }
  async function megnyit(f) {
    partner = f; utolsoUzenet = -1;
    elem('messages').replaceChildren(); elem('partner').textContent = f.nev;
    elem('peerAvatar').replaceChildren(avatar(f.id,f.nev));
    elem('chatTools').hidden = false; elem('inbox').classList.add('reading');
    listaRajz(); await uzenetek();
  }
  elem('compose').onclick = () => { elem('invite').hidden = !elem('invite').hidden; if(!elem('invite').hidden)elem('invite').elements.nev.focus(); };
  elem('tabInbox').onclick = () => { keresek=false; listaRajz(); };
  elem('tabRequests').onclick = () => { keresek=true; listaRajz(); };
  elem('friendSearch').oninput = listaRajz;
  elem('backList').onclick = () => elem('inbox').classList.remove('reading');
  // Új jelölés után a Kérések, elfogadott (kölcsönös) jelölés után az Üzenetek fül látszik, a kiírt üzenettel.
  urlap('invite',async d => {
    const r = await api('baratok','POST',d);
    elem('invite').reset(); elem('invite').hidden=true; keresek=!r.barat;
    await baratLista(); uzenet(tr(r.message));
  });
  async function kuld(szoveg) {
    if (!partner) return;
    await api('chat/'+partner.id,'POST',{szoveg});
    await uzenetek(); elem('messages').scrollTop=elem('messages').scrollHeight; await baratLista();
  }
  urlap('send',async d => {await kuld(d.szoveg); elem('send').reset();});
  elem('attach').onclick = () => { elem('attachPanel').hidden=!elem('attachPanel').hidden; };
  const sets = await api('szettek');
  for(const s of sets) elem('shared').add(new Option(s.Nev,s.Kulcs));
  elem('sharelook').disabled=!sets.length;
  elem('sharelook').onclick=vedett(async()=>{await kuld('/szettek.html?id='+elem('shared').value);elem('attachPanel').hidden=true;});
  // Értesítésből érkezve: ?kerelmek=1 a kéréseket, ?barat=ID az adott beszélgetést nyitja meg.
  const cel=new URLSearchParams(location.search);
  if(cel.has('kerelmek'))keresek=true;
  await baratLista();
  const kert=kapcsolatok.find(f=>f.Elfogadva && String(f.id)===cel.get('barat'));
  const first=kapcsolatok.find(f=>f.Elfogadva);
  if(kert)await megnyit(kert);
  else if(first && !keresek && window.innerWidth>700)await megnyit(first);
  // Ötmásodpercenként frissül a lista és a nyitott beszélgetés; a lista csak akkor rajzolódik újra, ha változott
  // (így nem vész el a fókusz, és a profilképek sem töltődnek újra feleslegesen).
  setInterval(vedett(async()=>{
    if(document.hidden)return;
    const friss=await api('baratok');
    if(JSON.stringify(friss)!==JSON.stringify(kapcsolatok)){kapcsolatok=friss;listaRajz();}
    await uzenetek();
  }),5000);
});
