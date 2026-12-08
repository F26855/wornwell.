const crypto = require('crypto');

module.exports = function studio(app, db, env, belepve, hiba, admin) {
  async function rows(sql, args = []) {
    const [result] = await db.execute(sql,args);
    return result;
  }

  app.get('/api/ajanlatok', async (req,res) => {
    const offers=await rows('SELECT a.TermekID,a.Bolt,a.Ar,a.Minta,a.Url,shop.Jel,shop.Pont,shop.Nap FROM ww_ajanlat a LEFT JOIN ww_bolt shop ON a.Bolt=shop.Bolt WHERE Minta=0 OR NOT EXISTS (SELECT 1 FROM ww_ajanlat b WHERE b.TermekID=a.TermekID AND b.Minta=0) ORDER BY a.Ar,a.Bolt');
    if(req.query.compact!=='1')return res.json(offers);
    const groups=new Map();
    for(const {TermekID,...offer} of offers){
      const key=JSON.stringify(offer);
      if(!groups.has(key))groups.set(key,{...offer,ids:[]});
      groups.get(key).ids.push(TermekID);
    }
    res.json([...groups.values()]);
  });

  app.get('/api/meretek',belepve,async(req,res)=>{
    const entries=await rows('SELECT Tipus,Meretek FROM ww_meretek WHERE FelhasznaloID=?',[req.session.user.id]);
    res.json(Object.fromEntries(entries.map(e=>[e.Tipus,JSON.parse(e.Meretek)])));
  });
  app.put('/api/meretek',belepve,async(req,res)=>{
    const {tipus,meretek}=req.body;
    if(typeof tipus!=='string' || !tipus || tipus.length>50 || !Array.isArray(meretek) || meretek.length>100 ||
       meretek.some(m=>typeof m!=='string' || m.length>10)) hiba(400,'Érvénytelen méret.');
    await rows('INSERT INTO ww_meretek (FelhasznaloID,Tipus,Meretek) VALUES (?,?,?) ON DUPLICATE KEY UPDATE Meretek=VALUES(Meretek)',
      [req.session.user.id,tipus,JSON.stringify([...new Set(meretek)])]);
    res.json({ok:true});
  });
  app.post('/api/admin/ajanlat', admin, async (req,res) => {
    const {id,bolt,ar,url}=req.body;
    if (!Number.isInteger(id) || typeof bolt!=='string' || !bolt.trim() || bolt.length>80 ||
        !Number.isInteger(ar) || ar<1 || ar>99999999 || typeof url!=='string' ||
        !/^https:\/\//i.test(url) || url.length>500) hiba(400,'Adj meg terméket, boltnevet, árat és HTTPS terméklinket.');
    await rows(`INSERT INTO ww_ajanlat (TermekID,Bolt,Ar,Url,Minta) VALUES (?,?,?,?,0)
      ON DUPLICATE KEY UPDATE Ar=VALUES(Ar),Url=VALUES(Url),Minta=0`,[id,bolt.trim(),ar,url]);
    res.json({ok:true});
  });

  app.put('/api/profilkep', belepve, async (req,res) => {
    const raw = Buffer.from(String(req.body.adat || ''),'base64');
    if (!raw.length || raw.length > 70000 || raw[0] !== 255 || raw[1] !== 216 || raw[2] !== 255) hiba(400,'Válassz kisebb JPEG-képet.');
    await rows(`INSERT INTO ww_profil (FelhasznaloID,Foto,Tipus) VALUES (?,?,'image/jpeg')
      ON DUPLICATE KEY UPDATE Foto=VALUES(Foto),Tipus=VALUES(Tipus)`,[req.session.user.id,raw]);
    res.json({ok:true});
  });
  app.get('/api/profilkep/:id', async (req,res) => {
    const [p] = await rows('SELECT Foto,Tipus FROM ww_profil WHERE FelhasznaloID=?',[req.params.id]);
    res.set('Cache-Control','private, no-store');
    if (!p || !p.Foto) return res.sendStatus(404);
    res.type(p.Tipus).send(p.Foto);
  });

  async function sajat(id) {
    return rows(`SELECT t.* FROM termekek t LEFT JOIN gardrob g ON g.TermekID=t.TermekID AND g.FelhasznaloID=? AND g.Lista='sajat'
      LEFT JOIN gardrob_mintak m ON m.TermekID=t.TermekID AND m.Lista='sajat'
      WHERE t.Aktiv=1 AND COALESCE(g.Mentve,m.TermekID IS NOT NULL)=1`,[id]);
  }
  app.post('/api/szettek', belepve, async (req,res) => {
    const { nev, darabok } = req.body;
    if (typeof nev !== 'string' || !nev.trim() || nev.length>70 || !Array.isArray(darabok) || !darabok.length || darabok.length>13) hiba(400,'Adj nevet a szettnek, és válassz ruhát.');
    const ruhak = await sajat(req.session.user.id);
    const mentett = [];
    for (const d of darabok) {
      const t = ruhak.find(t => t.TermekID === d.id);
      if (!t || !['felso','also','cipo','kabat','dress','head','necklace','wrist','ring','bag','eyes','belt','ears'].includes(d.hely) || mentett.some(m => m.hely===d.hely)) hiba(400,'Érvénytelen ruhadarab.');
      const [ajanlat] = await rows('SELECT Ar AS ar FROM ww_ajanlat WHERE TermekID=? ORDER BY Minta,Ar,Bolt LIMIT 1',[t.TermekID]);
      mentett.push({id:t.TermekID,hely:d.hely,tipus:t.Tipus,meret:t.Meret,minta:t.MintaTipus,stilus:t.Stilus,nev:t.Cim,kep:t.Kep,szin:t.Szin,ar:Number(ajanlat?.ar ?? t.AkciosAr ?? t.Ar)});
    }
    const kulcs = crypto.randomBytes(16).toString('hex');
    await rows('INSERT INTO ww_szettek (Tulaj,Nev,Kulcs,Darabok) VALUES (?,?,?,?)',[req.session.user.id,nev.trim(),kulcs,JSON.stringify(mentett)]);
    res.status(201).json({kulcs});
  });

  const szettSql = `SELECT s.Nev,s.Kulcs,s.Darabok,s.Tulaj,f.Felhasznalonev,
    (SELECT AVG(Pont) FROM ww_szavazat WHERE Szett=s.ID) AS Atlag,
    (SELECT COUNT(*) FROM ww_szavazat WHERE Szett=s.ID) AS Szavazat
    FROM ww_szettek s JOIN felhasznalok f ON f.FelhasznaloID=s.Tulaj`;
  app.get('/api/szettek', belepve, async (req,res) => res.json(await rows(szettSql+' WHERE s.Tulaj=? ORDER BY s.ID DESC',[req.session.user.id])));
  app.get('/api/szettek/:kulcs', async (req,res) => {
    const [s] = await rows(szettSql+' WHERE s.Kulcs=?',[req.params.kulcs]);
    if (!s) hiba(404,'A szett nem található.');
    const [vote]=await rows('SELECT Pont FROM ww_szavazat WHERE Szett=(SELECT ID FROM ww_szettek WHERE Kulcs=?) AND Ki=?',[req.params.kulcs,req.session.user?.id || 0]);
    res.json({...s,SajatPont:vote?.Pont || 0});
  });
  app.post('/api/szettek/:kulcs/pont', belepve, async (req,res) => {
    const pont = req.body.pont;
    if (!Number.isInteger(pont) || pont<1 || pont>5) hiba(400,'Válassz 1–5 csillagot.');
    const [s] = await rows('SELECT ID,Tulaj,Nev,Kulcs FROM ww_szettek WHERE Kulcs=?',[req.params.kulcs]);
    if (!s || s.Tulaj===req.session.user.id) hiba(400,'Más felhasználó szettjét értékelheted.');
    await rows('INSERT INTO ww_szavazat VALUES (?,?,?) ON DUPLICATE KEY UPDATE Pont=VALUES(Pont)',[s.ID,req.session.user.id,pont]);
    await app.locals.ertesit(s.Tulaj,'ertekeles',req.session.user.nev+' '+'★'.repeat(pont)+' értékelést adott a(z) „'+s.Nev+'” szettedre.','/szettek.html?id='+s.Kulcs,'szavazat:'+s.ID+':'+req.session.user.id);
    res.json({ok:true});
  });

  async function baratok(a,b) {
    const [kapcsolat] = await rows('SELECT * FROM ww_barat WHERE Elso=? AND Masodik=?',[Math.min(a,b),Math.max(a,b)]);
    return kapcsolat;
  }
  app.get('/api/baratok', belepve, async (req,res) => {
    const id=req.session.user.id;
    res.json(await rows(`SELECT f.FelhasznaloID AS id,f.Felhasznalonev AS nev,b.Kero,b.Elfogadva,
      (SELECT u.Szoveg FROM ww_uzenet u WHERE (u.Kitol=b.Elso AND u.Kinek=b.Masodik) OR (u.Kitol=b.Masodik AND u.Kinek=b.Elso) ORDER BY u.ID DESC LIMIT 1) AS Elozetes,
      (SELECT MAX(u.ID) FROM ww_uzenet u WHERE (u.Kitol=b.Elso AND u.Kinek=b.Masodik) OR (u.Kitol=b.Masodik AND u.Kinek=b.Elso)) AS Utolso
      FROM ww_barat b JOIN felhasznalok f ON f.FelhasznaloID=IF(b.Elso=?,b.Masodik,b.Elso)
      WHERE b.Elso=? OR b.Masodik=? ORDER BY Utolso DESC,f.Felhasznalonev`,[id,id,id]));
  });
  app.post('/api/baratok', belepve, async (req,res) => {
    const id=req.session.user.id;
    const [f]=await rows('SELECT FelhasznaloID AS id FROM felhasznalok WHERE Felhasznalonev=?',[String(req.body.nev || '')]);
    if (!f || f.id===id) hiba(400,'Adj meg egy másik, regisztrált felhasználónevet.');
    const b=await baratok(id,f.id);
    const nev=req.session.user.nev;
    if (!b) {
      await rows('INSERT INTO ww_barat (Elso,Masodik,Kero) VALUES (?,?,?)',[Math.min(id,f.id),Math.max(id,f.id),id]);
      await app.locals.ertesit(f.id,'barat',nev+' barátnak jelölt.','/baratok.html?kerelmek=1','jeloles:'+id);
    }
    else if (b.Kero!==id && !b.Elfogadva) {
      await rows('UPDATE ww_barat SET Elfogadva=1 WHERE Elso=? AND Masodik=?',[b.Elso,b.Masodik]);
      await app.locals.ertesit(f.id,'barat',nev+' elfogadta a barátjelölésedet.','/baratok.html?barat='+id,'elfogadta:'+id);
    }
    res.json({ok:true});
  });
  async function baratKell(req) {
    const masik=Number(req.params.id);
    if (!Number.isInteger(masik)) hiba(400,'Érvénytelen felhasználó.');
    const b=await baratok(req.session.user.id,masik);
    if (!b || !b.Elfogadva) hiba(403,'Előbb fogadjátok el a barátjelölést.');
    return masik;
  }
  app.get('/api/chat/:id', belepve, async (req,res) => {
    const b=await baratKell(req), a=req.session.user.id;
    const messages=await rows(`SELECT ID,Kitol,Szoveg,Datum FROM ww_uzenet WHERE (Kitol=? AND Kinek=?) OR (Kitol=? AND Kinek=?) ORDER BY ID DESC LIMIT 100`,[a,b,b,a]);
    res.json(messages.reverse());
  });
  app.post('/api/chat/:id', belepve, async (req,res) => {
    const b=await baratKell(req);
    let szoveg=String(req.body.szoveg || '').trim();
    if (!szoveg || szoveg.length>5000) hiba(400,'Az üzenet 1–5000 karakter lehet.');
    await rows('INSERT INTO ww_uzenet (Kitol,Kinek,Szoveg) VALUES (?,?,?)',[req.session.user.id,b,szoveg]);
    const elonezet=szoveg.length>60?szoveg.slice(0,60)+'…':szoveg;
    await app.locals.ertesit(b,'uzenet',req.session.user.nev+': '+elonezet,'/baratok.html?barat='+req.session.user.id,'uzenet:'+req.session.user.id);
    res.status(201).json({ok:true});
  });
  require('./fizetes')(app,db,env,belepve,hiba);
};
