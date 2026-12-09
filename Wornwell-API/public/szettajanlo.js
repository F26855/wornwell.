// „Teljes szett”: egy termékhez illő darabok színek és stílus alapján, próbababán megmutatva.
const SZIN_CSALADOK=[['Black',/black|fekete/],['White',/white|fehér|cream|off white/],['Grey',/grey|gray|grafit|silver|ezüst/],['Blue',/blue|navy|kék|indig|denim/],['Green',/green|khaki|zöld|olíva|turquoise/],['Pink',/pink|rózsa/],['Red',/red|piros|bordó/],['Yellow',/yellow|gold|sárga/],['Orange',/orange|narancs/],['Purple',/purple|lila/],['Brown',/brown|beige|barna|homok|copper|camel/]];
// A semleges színek szinte bármivel mennek; a kék itt a farmer miatt alsóknál semleges.
const SEMLEGES=new Set(['Black','White','Grey','Brown']);
function szinCsalad(nev){const n=String(nev||'').toLowerCase();return (SZIN_CSALADOK.find(([,re])=>re.test(n))||['Multi'])[0];}
// Hálóruhát, fehérneműt és fürdőruhát nem ajánlunk utcai szetthez.
const NEM_UTCAI=/pyjama|night|robe|underwear|\bbra\b|bikini|swim|sock|tights|bodysuit/i;
function gyerek(t){return /Children|Baby|Kids/i.test((t.StilusCsoport||'')+' '+(t.Tipus||''));}
// Melyik termékhez mit ajánlunk.
const KIEGESZITES={felso:['also','cipo'],kabat:['felso','also','cipo'],also:['felso','cipo'],dress:['cipo','kabat'],cipo:['felso','also']};

function szinPont(alap,jelolt,slot){
  const a=szinCsalad(alap.Szin),j=szinCsalad(jelolt.Szin);
  const semlegesJ=SEMLEGES.has(j)||(slot==='also'&&j==='Blue'),semlegesA=SEMLEGES.has(a);
  if(slot==='cipo')return semlegesJ?2:j===a?2:-1;
  if(!semlegesA)return semlegesJ?3:j===a?-3:-1;          // színes alaphoz semleges pár
  if(j===a&&j!=='Black')return -1;                         // két egyforma világos/szürke darab unalmas
  return semlegesJ?2:1.5;                                  // semleges alaphoz jöhet egy színes darab is
}
function ajanlottDarabok(t,slot){
  const nem=termekNeme(t),gy=gyerek(t),latott=new Map();
  for(const c of termekek){
    if(hely(c)!==slot||c.Keszleten<1||!offersFor(c).length||!ajanlhato(c)||gyerek(c)!==gy||NEM_UTCAI.test(c.Tipus||''))continue;
    const cn=termekNeme(c);if(nem&&cn&&nem!==cn)continue;
    let pont=szinPont(t,c,slot);
    if(t.StilusCsoport&&c.StilusCsoport===t.StilusCsoport)pont+=2;
    if(t.Marka&&c.Marka===t.Marka)pont+=1;
    if(vanMeretem()&&matchesSize(c))pont+=1.5;
    // Megadott méret nélkül a próbababa alkatához illő méret az előnyös.
    const e=meretElteres(c.Meret);if(e!==null)pont+=Math.abs(e)<=.5?1:Math.abs(e)>=2?-1:0;
    // Egy modellből egy változat: a te méreted, egyébként az első készleten lévő.
    const k=modelKey(c),eddig=latott.get(k);
    if(!eddig||pont>eddig.pont)latott.set(k,{t:c,pont});
  }
  // Azonos pontszámnál a termék azonosítójából képzett sorrend: oldalanként változatos, de nem ugrál.
  const kever=x=>(x.t.TermekID*2654435761+t.TermekID)%1000;
  return [...latott.values()].sort((a,b)=>b.pont-a.pont||kever(a)-kever(b)).slice(0,8).map(x=>x.t);
}

function teljesSzett(t,doboz){
  const slotok=KIEGESZITES[hely(t)];
  if(!slotok){doboz.hidden=true;return;}
  const javaslatok=slotok.map(s=>ajanlottDarabok(t,s)).filter(l=>l.length);
  if(!javaslatok.length){doboz.hidden=true;return;}
  let index=0,rajzolas=0;
  doboz.hidden=false;
  async function rajz(){
    const token=++rajzolas;
    const valasztott=javaslatok.map(l=>l[index%l.length]);
    const darabok=[t,...valasztott];
    doboz.replaceChildren();
    const fej=uj('div',undefined,'teljes-szett-fej');
    fej.append(uj('h2',tr('Teljes szett')),uj('p',tr('Ehhez illik – színek és stílus alapján válogatva.'),'halvany'));
    const baba_=uj('div',undefined,'teljes-szett-baba');
    const lista=uj('ul',undefined,'teljes-szett-lista');
    for(const v of valasztott){
      const li=uj('li'),a=link('','/termek.html?id='+v.TermekID);
      const info=uj('span');info.append(uj('strong',v.Cim),uj('small',tr(v.Tipus)+' · '+tr(v.Szin)+' · '+v.Meret));
      a.append(safeImage(v),info,uj('b',forint(ajanlat(v).Ar)));li.append(a);lista.append(li);
    }
    const osszes=darabok.reduce((n,x)=>n+Number(ajanlat(x).Ar),0);
    const gombok=uj('div',undefined,'gombsor');
    const masik=gomb(tr('Másik javaslat')+' ↻',()=>{index++;simaValtas(rajz);});masik.className='secondary';
    masik.disabled=javaslatok.every(l=>l.length<2);
    const kosarba=gomb(tr('Teljes szett a kosárba')+' · '+forint(osszes),vedett(async()=>{
      const kovetkezo=kosar.map(x=>({...x}));
      for(const x of darabok)if(x.Keszleten>0)addLine(x,ajanlat(x),kovetkezo);
      kosar=kovetkezo;kosarMentes();await kosarNyit();uzenet(tr('A szett a kosárba került.'));
    }));
    gombok.append(kosarba,masik);
    const jobb=uj('div',undefined,'teljes-szett-info');jobb.append(fej,lista,gombok);
    doboz.append(baba_,jobb);
    const viselt=darabok.map(darab);
    await kivagasokBetoltese(viselt).catch(()=>{});
    if(token!==rajzolas)return;
    baba_.append(baba(viselt));
  }
  rajz();
}
