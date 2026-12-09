module.exports = function fizetes(app, db, env, belepve, hiba) {
  const key = env.STRIPE_SECRET_KEY;
  const base = (env.PUBLIC_URL || ('http://localhost:' + (env.PORT || 3000))).replace(/\/$/,'');
  async function stripe(path, params) {
    const options = {headers:{Authorization:'Bearer '+key},signal:AbortSignal.timeout(15000)};
    if (params) { options.method='POST'; options.body=new URLSearchParams(params); }
    const response=await fetch('https://api.stripe.com/v1/checkout/sessions'+path,options);
    if (!response.ok) hiba(502,'A fizetési szolgáltató jelenleg nem elérhető.');
    return response.json();
  }

  // A visszatérés és az időzített ellenőrzés ugyanazt a tranzakciót használja.
  async function frissit(kulcs) {
    const session=await stripe('/'+encodeURIComponent(kulcs));
    const paid=session.payment_status==='paid';
    if (!paid && session.status!=='expired') return 'pending';
    const conn=await db.getConnection();
    try {
      await conn.beginTransaction();
      const [[p]]=await conn.execute('SELECT p.*,r.Vegosszeg FROM ww_fizetes p JOIN rendelesek r USING(RendelesID) WHERE Kulcs=? FOR UPDATE',[kulcs]);
      if (!p) hiba(404,'Ismeretlen fizetés.');
      if (p.Allapot==='pending') {
        if (paid && (session.currency!=='huf' || session.amount_total!==Math.round(Number(p.Vegosszeg)*100))) hiba(409,'Eltérő fizetési összeg.');
        if (!paid) await conn.execute(`UPDATE termekek t JOIN (SELECT TermekID,SUM(Mennyiseg) AS db FROM rendelestetelek WHERE RendelesID=? GROUP BY TermekID) r ON r.TermekID=t.TermekID
          SET t.Keszleten=t.Keszleten+r.db`,[p.RendelesID]);
        await conn.execute('UPDATE ww_fizetes SET Allapot=? WHERE RendelesID=?',[paid?'paid':'expired',p.RendelesID]);
        await conn.execute('UPDATE rendelesek SET Statusz=? WHERE RendelesID=?',[paid?'Feldolgozás alatt':'Fizetés lejárt',p.RendelesID]);
      }
      await conn.commit();
      if (p.Allapot==='pending') {
        const [[r]]=await db.execute('SELECT FelhasznaloID FROM rendelesek WHERE RendelesID=?',[p.RendelesID]);
        await app.locals.ertesit(r.FelhasznaloID,'rendeles',paid?'Sikeres fizetés! A #'+p.RendelesID+' rendelésed feldolgozás alatt van.':'A #'+p.RendelesID+' rendelés fizetése lejárt.','/profil.html#rendelesek','rendeles:'+p.RendelesID);
      }
      return paid?'paid':'expired';
    } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  }

  function tetelek(lista) {
    if (!Array.isArray(lista) || !lista.length || lista.length>50) hiba(400,'Érvénytelen kosár.');
    const seen=new Set();
    for (const t of lista) {
      if (!t || !Number.isInteger(t.id) || !Number.isInteger(t.db) || t.db<1 || t.db>99 || typeof t.bolt!=='string' || t.bolt.length>80 || seen.has(t.id+'|'+t.bolt)) hiba(400,'Érvénytelen tétel.');
      seen.add(t.id+'|'+t.bolt);
    }
    return lista;
  }
  // A rendelés felvétele egy nyitott tranzakcióban: tételek, bolt, készletcsökkentés.
  async function rendelesFelvetel(conn,userId,lista,statusz) {
    const [r]=await conn.execute('INSERT INTO rendelesek (FelhasznaloID,Vegosszeg,Statusz) VALUES (?,0,?)',[userId,statusz]);
    let total=0;const sorok=[];
    for (const t of [...lista].sort((a,b)=>a.id-b.id)) {
      const [[p]]=await conn.execute('SELECT * FROM termekek WHERE TermekID=? AND Aktiv=1 FOR UPDATE',[t.id]);
      if (!p || p.Keszleten<t.db) hiba(409,'Megváltozott a készlet.');
      const [[offer]]=await conn.execute('SELECT a.*,b.Nap FROM ww_ajanlat a LEFT JOIN ww_bolt b USING(Bolt) WHERE a.TermekID=? AND a.Bolt=? AND (a.Minta=0 OR NOT EXISTS (SELECT 1 FROM ww_ajanlat r WHERE r.TermekID=a.TermekID AND r.Minta=0))',[t.id,t.bolt]);
      if(!offer) hiba(409,'Az ajánlat már nem elérhető.');
      const price=Number(offer.Ar ?? p.AkciosAr ?? p.Ar), shop=offer.Bolt || 'Wornwell';
      if (price!==t.ar || shop!==t.bolt) hiba(409,'Az ajánlat változott. Nyisd meg újra a kosarat.');
      if (key && key.startsWith('sk_live_') && offer.Minta) hiba(409,'Mintaajánlat csak tesztfizetéssel használható.');
      total+=Math.round(price*100)*t.db;
      sorok.push({nev:p.Cim+' · '+p.Szin+' · '+p.Meret+' · '+shop,ar:price,db:t.db});
      const [item]=await conn.execute('INSERT INTO rendelestetelek (RendelesID,TermekID,Mennyiseg,Egysegar) VALUES (?,?,?,?)',[r.insertId,t.id,t.db,price]);
      await conn.execute('INSERT INTO ww_vetel (TetelID,Bolt,Szin,Erkezes) VALUES (?,?,?,DATE_ADD(CURRENT_DATE, INTERVAL ? DAY))',[item.insertId,shop,p.Szin,offer.Nap ?? null]);
      await conn.execute('UPDATE termekek SET Keszleten=Keszleten-? WHERE TermekID=?',[t.db,t.id]);
    }
    await conn.execute('UPDATE rendelesek SET Vegosszeg=? WHERE RendelesID=?',[total/100,r.insertId]);
    return {id:r.insertId,total,sorok};
  }

  // Kupon: létező, aktív, le nem járt, és ez a felhasználó még nem váltotta be.
  async function kuponKell(conn,userId,kod) {
    if (typeof kod!=='string' || !kod.trim() || kod.length>30) hiba(400,'Adj meg egy kuponkódot.');
    const [[k]]=await conn.execute('SELECT KuponID,Kod,Kedvezmeny FROM kuponok WHERE Kod=? AND Aktiv=1 AND Lejarat>=CURRENT_DATE',[kod.trim().toUpperCase()]);
    if (!k) hiba(404,'Ismeretlen vagy lejárt kuponkód.');
    const [[hasznalt]]=await conn.execute('SELECT 1 AS van FROM ww_kupon_hasznalat WHERE FelhasznaloID=? AND KuponID=?',[userId,k.KuponID]);
    if (hasznalt) hiba(409,'Ezt a kupont már beváltottad.');
    return {id:k.KuponID,kod:k.Kod,szazalek:Number(k.Kedvezmeny)};
  }
  app.post('/api/kupon',belepve,async(req,res)=>{
    const k=await kuponKell(db,req.session.user.id,req.body.kod);
    res.json({kod:k.kod,szazalek:k.szazalek});
  });

  app.post('/api/fizetes',belepve,async(req,res)=>{
    const lista=tetelek(req.body.tetelek);
    const conn=await db.getConnection();
    // Stripe-kulcs nélkül szimulált fizetés: itt csak ellenőrzünk (a tranzakciót visszagörgetjük),
    // a rendelés a szimulált fizetési oldalon, a jóváhagyáskor jön létre.
    if (!key) {
      try { await conn.beginTransaction(); await rendelesFelvetel(conn,req.session.user.id,lista,'Feldolgozás alatt'); }
      finally { await conn.rollback().catch(()=>{}); conn.release(); }
      return res.json({url:'/fizetes.html',szimulalt:true});
    }
    let session;
    try {
      await conn.beginTransaction();
      const rendeles=await rendelesFelvetel(conn,req.session.user.id,lista,'Fizetésre vár');
      const params={mode:'payment','payment_method_types[0]':'card',client_reference_id:String(rendeles.id),
        success_url:base+'/profil.html?fizetes={CHECKOUT_SESSION_ID}',cancel_url:base+'/kosar.html',
        expires_at:String(Math.floor(Date.now()/1000)+1860)};
      rendeles.sorok.forEach((s,i)=>{
        const prefix='line_items['+i+']';
        params[prefix+'[price_data][currency]']='huf';
        params[prefix+'[price_data][unit_amount]']=String(Math.round(s.ar*100));
        params[prefix+'[price_data][product_data][name]']=s.nev;
        params[prefix+'[quantity]']=String(s.db);
      });
      session=await stripe('',params);
      await conn.execute("INSERT INTO ww_fizetes VALUES (?,?,'pending')",[rendeles.id,session.id]);
      await conn.commit();
      res.json({url:session.url});
    } catch (e) {
      await conn.rollback();
      if (session) await stripe('/'+session.id+'/expire',{}).catch(()=>{});
      throw e;
    } finally {conn.release();}
  });

  // Szimulált fizetés jóváhagyása: valódi terhelés nincs, a rendelés azonnal feldolgozás alá kerül.
  app.post('/api/fizetes/szimulalt',belepve,async(req,res)=>{
    if (key) hiba(404,'A szimulált fizetés csak Stripe-kulcs nélkül érhető el.');
    const lista=tetelek(req.body.tetelek),userId=req.session.user.id;
    const conn=await db.getConnection();
    let rendeles,kedvezmeny=0,kupon=null;
    try {
      await conn.beginTransaction();
      if (req.body.kupon) kupon=await kuponKell(conn,userId,req.body.kupon);
      rendeles=await rendelesFelvetel(conn,userId,lista,'Feldolgozás alatt');
      if (kupon) {
        kedvezmeny=Math.round(rendeles.total/100*kupon.szazalek/100);
        await conn.execute('UPDATE rendelesek SET Vegosszeg=Vegosszeg-? WHERE RendelesID=?',[kedvezmeny,rendeles.id]);
        // Az egyedi kulcs miatt egy kupon párhuzamos kérésekkel sem váltható be kétszer.
        await conn.execute('INSERT INTO ww_kupon_hasznalat (RendelesID,FelhasznaloID,KuponID,Kedvezmeny) VALUES (?,?,?,?)',[rendeles.id,userId,kupon.id,kedvezmeny]);
      }
      // A szimulált rendelés magától halad végig az állapotokon (lásd rendelesek.js).
      await conn.execute('UPDATE rendelesek SET Szimulalt=1 WHERE RendelesID=?',[rendeles.id]);
      await conn.execute("INSERT INTO ww_rendeles_allapot (RendelesID,Statusz) VALUES (?,'Feldolgozás alatt')",[rendeles.id]);
      await conn.commit();
    } catch (e) {
      await conn.rollback();
      if (e.code==='ER_DUP_ENTRY') hiba(409,'Ezt a kupont már beváltottad.');
      throw e;
    } finally { conn.release(); }
    await app.locals.ertesit(userId,'rendeles','Sikeres fizetés (szimuláció)! A #'+rendeles.id+' rendelésed feldolgozás alatt van.','/profil.html#rendelesek','rendeles:'+rendeles.id).catch(()=>{});
    res.json({id:rendeles.id,osszeg:rendeles.total/100-kedvezmeny,kedvezmeny});
  });
  app.get('/api/fizetes/:kulcs',belepve,async(req,res)=>{
    const [[p]]=await db.execute('SELECT Kulcs FROM ww_fizetes JOIN rendelesek USING(RendelesID) WHERE Kulcs=? AND FelhasznaloID=?',[req.params.kulcs,req.session.user.id]);
    if (!p) hiba(404,'Ismeretlen fizetés.');
    res.json({allapot:await frissit(p.Kulcs)});
  });

  if (key) {
    let fut=false;
    setInterval(async()=>{
      if (fut) return;
      fut=true;
      try {
        const [lista]=await db.query("SELECT Kulcs FROM ww_fizetes WHERE Allapot='pending' ORDER BY RendelesID");
        for (const p of lista) await frissit(p.Kulcs).catch(()=>{});
      } catch (e) { console.error('Fizetések ellenőrzése:',e.code); }
      finally {fut=false;}
    },60000).unref();
  }
};
