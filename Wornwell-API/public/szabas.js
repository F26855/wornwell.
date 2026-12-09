// A szabásminták közös, 200 × 400-as alakrajzra illeszkednek.
function ruhareteg(type='') {
  const x=type.toLowerCase();
  if(/necklace|scarf|nyak/.test(x))return 'necklace';
  if(/bracelet|watch|óra|karköt|glove/.test(x))return 'wrist';
  if(/earring/.test(x))return 'ears';
  if(/ring$/.test(x) && !/string/.test(x))return 'ring';
  if(/bag|táska/.test(x))return 'bag';
  if(/glasses/.test(x))return 'eyes';
  if(/hat|beanie|cap|hair/.test(x))return 'head';
  if(/belt/.test(x))return 'belt';
  if(/boot|ballerina|sneaker|cipő|socks/.test(x))return 'cipo';
  if(/dress|night gown|jumpsuit|swimsuit|garment set|bodysuit|pyjama set/.test(x))return 'dress';
  if(/trouser|skirt|short|legging|tights|bottom|nadrág|farmer/.test(x))return 'also';
  if(/jacket|coat|blazer|cardigan|kabát/.test(x))return 'kabat';
  return 'felso';
}
const testKorvonal='M87 64 Q100 79 113 64 L116 85 Q133 86 140 102 L164 186 Q173 202 165 213 Q153 210 150 197 L126 139 Q117 160 128 181 Q139 208 131 237 L141 349 L142 362 Q143 375 128 375 Q113 375 114 362 L112 349 L99 233 L88 350 L86 362 Q87 375 72 375 Q57 375 58 362 L58 347 L67 234 Q60 209 71 181 Q82 158 72 139 L49 197 Q45 211 36 212 Q28 204 35 186 L59 102 Q66 88 83 85Z';
// Próbababa alkata: magasság és testalkat (a böngészőben tárolva, mint a bőrtónus).
// Az alkathoz tartozik egy „ideális” méret; ehhez képest lesz egy ruha szűk, passzos vagy bő.
const TEST_MAGASSAG={alacsony:.94,atlag:1,magas:1.06};
const TEST_ALKAT={vekony:{x:.9,idealis:-1},atlag:{x:1,idealis:0},eros:{x:1.12,idealis:1.5}};
const MERET_LEPES={XXS:-3,XS:-2,S:-1,M:0,L:1,XL:2,XXL:3,'3XL':4};
function testBeallitas(){
  try{const t=JSON.parse(localStorage.getItem('ww-test')||'{}');return {magassag:TEST_MAGASSAG[t.magassag]?t.magassag:'atlag',alkat:TEST_ALKAT[t.alkat]?t.alkat:'atlag'};}
  catch{return {magassag:'atlag',alkat:'atlag'};}
}
function testMentes(t){try{localStorage.setItem('ww-test',JSON.stringify(t));}catch{}}
// Méreteltérés az alkat ideális méretéhez képest, lépésekben (negatív: kisebb, pozitív: nagyobb). Számos méretnél null.
function meretElteres(meret,alkat){
  const i=MERET_LEPES[String(meret||'').toUpperCase()];
  return i===undefined?null:i-TEST_ALKAT[alkat||testBeallitas().alkat].idealis;
}
function illeszkedes(meret,alkat){
  const e=meretElteres(meret,alkat);if(e===null)return null;
  return e<=-1?{szoveg:'Szűk',osztaly:'szuk'}:e>=1.5?{szoveg:'Bő',osztaly:'bo'}:{szoveg:'Passzos',osztaly:'passzos'};
}
const retegSorrend=['cipo','also','felso','dress','kabat','belt','necklace','bag','head','eyes','ears','wrist','ring'];
function szabasminta(d){
  const type=(d.tipus||'').toLowerCase();
  const long=/hood|sweater|cardigan|kabát|jacket|blazer|blouse/.test(type)||d.hely==='kabat';
  const sleeveless=/vest|tank|bra|bikini/.test(type);
  const x=long?'M82 84 Q68 85 61 95 L34 188 Q40 193 48 191 L68 139 L65 199 Q100 206 135 199 L132 139 L152 191 Q160 193 166 188 L139 95 Q132 85 118 84 Q100 104 82 84Z':
    sleeveless?'M81 85 L88 82 Q99 110 112 82 L120 85 Q118 104 133 119 L132 196 Q100 203 68 196 L67 119 Q82 104 81 85Z':
    'M82 84 Q67 86 59 99 L46 127 L61 137 L69 121 L66 192 Q100 199 134 192 L131 121 L139 137 L154 127 L141 99 Q133 86 118 84 Q100 103 82 84Z';
  switch(d.hely){
    case 'felso':case 'kabat':return [x,'M82 87 Q100 107 118 87 M71 189 Q100 194 129 189 M73 131 Q79 150 75 174 M126 130 Q120 149 125 169'+(d.hely==='kabat'?' M100 98 V196 M73 154 H90 V170 H74 Z M111 154 H127 V170 H112 Z':'')];
    case 'also':
      if(/skirt/.test(type))return ['M69 183 Q99 178 131 183 L149 277 Q99 289 51 277Z','M69 193 Q100 199 131 193 M80 199 L69 275 M113 200 L127 276'];
      if(/short|underwear bottom|swimwear bottom/.test(type))return ['M69 181 L131 181 L137 239 L104 244 L100 221 L96 244 L62 239Z','M69 190 H131 M100 189 V219 M72 195 Q80 208 87 197'];
      return ['M69 181 Q99 186 131 181 Q137 203 133 237 L142 353 L112 355 L100 233 L87 355 L58 353 L66 236 Q62 204 69 181Z','M68 192 Q100 198 132 192 M99 193 V223 M70 200 Q77 210 86 197 M130 200 Q121 210 114 197 M74 226 L66 343 M124 229 L133 343'];
    case 'dress':return ['M82 84 Q74 84 68 92 L57 111 L67 123 L73 115 Q84 151 76 170 L48 286 Q99 300 152 286 L124 170 Q117 151 127 115 L133 123 L143 111 L132 92 Q124 85 118 84 Q99 105 82 84Z','M77 164 Q99 172 123 164 M83 177 L65 282 M112 177 L132 283'];
    case 'cipo':return ['M57 352 Q58 343 72 343 Q87 343 88 352 L90 369 Q90 379 72 379 Q54 379 55 369Z M112 352 Q113 343 128 343 Q142 343 143 352 L145 369 Q146 379 128 379 Q110 379 110 369Z','M55 371 H90 M110 371 H145 M66 349 Q72 353 79 349 M121 349 Q128 353 134 349'];
    case 'head':return ['M76 45 Q74 15 99 15 Q126 15 125 45 L132 49 Q104 47 76 50Z','M78 40 Q101 34 124 40 M98 18 Q106 27 104 36'];
    case 'necklace':return ['M80 86 Q99 132 120 86 Q104 127 101 132 L98 132 Q86 116 80 86Z','M96 128 Q100 122 104 128 L100 137Z'];
    case 'wrist':return ['M150 188 L165 184 L167 194 L153 198Z','M153 190 L164 187 M157 188 L162 187 L164 193 L158 195Z'];
    case 'ring':return ['M161 204 L167 202 L168 205 L162 208Z','M163 203 L164 200 L166 201'];
    case 'eyes':return ['M79 49 Q87 44 97 48 L102 48 Q112 44 121 49 L117 58 Q107 64 102 53 L97 53 Q92 63 81 57Z','M82 51 L91 49 M107 51 L115 49'];
    case 'ears':return ['M76 54 Q82 55 78 66 Q72 62 76 54Z M124 54 Q129 61 124 66 Q119 59 124 54Z',''];
    case 'belt':return ['M68 184 Q100 190 132 184 L132 193 Q100 198 68 193Z','M95 187 H106 V194 H95Z'];
    default:return ['M124 90 L128 92 L69 194 L85 199 L81 231 L49 225 L54 192 L62 193Z','M53 206 L82 213 M60 193 L81 199'];
  }
}
// Termékfotó kivágása: a háttér színét a kép széléről mérjük, és csak a széltől
// összefüggő, ahhoz hasonló képpontokat tesszük átlátszóvá. A szomszédos képpontok
// közötti lépést is korlátozzuk, így a fehér ruhák belseje nem „folyik ki”.
const kivagasok=new Map(), kivagasKesz=new Map();
const lyukasReteg=new Set(['necklace','bag','wrist','ring','ears','belt']);
function kivagasKulcs(url,slot){return lyukasReteg.has(slot)?url+'#lyuk':url;}
function kivagasAllapot(url,slot){const key=kivagasKulcs(url,slot);return kivagasKesz.has(key)?kivagasKesz.get(key):undefined;}
function termekKivagas(url,slot){
  if(!url)return Promise.resolve(null);
  const key=kivagasKulcs(url,slot),holes=key!==url;
  if(kivagasok.has(key))return kivagasok.get(key);
  const task=new Promise(resolve=>{
    const img=new Image();img.crossOrigin='anonymous';img.decoding='async';
    img.onerror=()=>resolve(null);
    img.onload=()=>{try{resolve(kivag(img,holes));}catch{resolve(null);}};
    img.src=url;
  }).then(result=>{kivagasKesz.set(key,result);return result;});
  if(kivagasok.size>=60){const old=kivagasok.keys().next().value;kivagasok.delete(old);kivagasKesz.delete(old);}
  kivagasok.set(key,task);return task;
}
function kivag(img,holes){
  const scale=Math.min(1,820/Math.max(img.width,img.height));
  const w=Math.max(1,Math.round(img.width*scale)),h=Math.max(1,Math.round(img.height*scale));
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,w,h);
  const data=ctx.getImageData(0,0,w,h),px=data.data,n=w*h;
  // A háttérszín a keret képpontjainak mediánja.
  const border=[];
  for(let x=0;x<w;x+=2)border.push(x,(h-1)*w+x);
  for(let y=0;y<h;y+=2)border.push(y*w,y*w+w-1);
  const median=c=>{const v=border.map(i=>px[i*4+c]).sort((a,b)=>a-b);return v[v.length>>1];};
  const bg=[median(0),median(1),median(2)];
  const diff=i=>Math.max(Math.abs(px[i*4]-bg[0]),Math.abs(px[i*4+1]-bg[1]),Math.abs(px[i*4+2]-bg[2]));
  if(border.filter(i=>diff(i)<=32||px[i*4+3]<16).length<border.length*.55)return null; // nem egyszínű háttér
  const step=(a,b)=>Math.max(Math.abs(px[a*4]-px[b*4]),Math.abs(px[a*4+1]-px[b*4+1]),Math.abs(px[a*4+2]-px[b*4+2]));
  const queue=new Int32Array(n);
  const flood=(tol,stepMax)=>{
    const clear=new Uint8Array(n);let start=0,end=0;
    const take=(i,from)=>{
      if(clear[i])return;
      if(px[i*4+3]>16 && (diff(i)>tol || (from>=0 && step(i,from)>stepMax)))return;
      clear[i]=1;queue[end++]=i;
    };
    for(let x=0;x<w;x++){take(x,-1);take((h-1)*w+x,-1);}
    for(let y=0;y<h;y++){take(y*w,-1);take(y*w+w-1,-1);}
    while(start<end){
      const i=queue[start++],x=i%w;
      if(x>0)take(i-1,i);if(x<w-1)take(i+1,i);if(i>=w)take(i-w,i);if(i+w<n)take(i+w,i);
    }
    return clear;
  };
  // A megmaradt rész mennyire tölti ki a befoglaló téglalapját: a fehér háttéren fotózott
  // világos daraboknál (fehér blúz, csíkos ruha) a laza tűrés a szövetet is elviszi.
  const fill=clear=>{let l=w,r=-1,t=h,b=-1,k=0;for(let i=0;i<n;i++)if(!clear[i]){const x=i%w,y=(i-x)/w;k++;if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;}return r<l?0:k/((r-l+1)*(b-t+1));};
  let clear=flood(32,14),tol=32;
  const f1=fill(clear);
  if(f1<.5){const strict=flood(10,6),f2=fill(strict);if(f2>f1*1.25&&f2>.4){clear=strict;tol=10;}}
  // A termékfotók lágy, szürke vetett árnyéka: semleges, a háttérnél sötétebb, egyenletes átmenet.
  {
    const bgL=(bg[0]+bg[1]+bg[2])/3,q=[];
    const shadow=i=>{const r=px[i*4],g=px[i*4+1],b=px[i*4+2],l=(r+g+b)/3;return Math.max(r,g,b)-Math.min(r,g,b)<12&&l<bgL&&diff(i)<=64;};
    for(let i=0;i<n;i++){if(!clear[i])continue;const x=i%w;for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,i-w,i+w<n?i+w:-1])if(j>=0&&!clear[j]&&shadow(j)&&step(i,j)<=6){clear[j]=1;q.push(j);}}
    for(let k=0;k<q.length;k++){const i=q[k],x=i%w;for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,i-w,i+w<n?i+w:-1])if(j>=0&&!clear[j]&&shadow(j)&&step(i,j)<=5){clear[j]=1;q.push(j);}}
  }
  // Kiegészítőknél (nyaklánc, táskafül) a zárt, háttérszínű belső részeket is kivágjuk.
  if(holes){
    const comp=new Int32Array(n);
    for(let s=0;s<n;s++){
      if(clear[s]||diff(s)>18)continue;
      let a=0,b=0;comp[b++]=s;clear[s]=2;
      while(a<b){const i=comp[a++],x=i%w;for(const j of [x>0?i-1:-1,x<w-1?i+1:-1,i-w,i+w<n?i+w:-1])if(j>=0&&!clear[j]&&diff(j)<=18&&step(i,j)<=10){clear[j]=2;comp[b++]=j;}}
      const keep=b<n*.002;
      for(let k=0;k<b;k++)clear[comp[k]]=keep?3:1;
    }
    for(let i=0;i<n;i++)if(clear[i]===3)clear[i]=0;
  }
  let left=w,right=-1,top=h,bottom=-1,kept=0;
  for(let i=0;i<n;i++){
    if(clear[i]){px[i*4+3]=0;continue;}
    const x=i%w,y=(i-x)/w;
    // Lágy szél: a háttérhez közeli szélső képpontok részben átlátszók lesznek.
    if((x>0&&clear[i-1])||(x<w-1&&clear[i+1])||(i>=w&&clear[i-w])||(i+w<n&&clear[i+w]))px[i*4+3]=Math.min(px[i*4+3],Math.round(70+185*Math.min(1,diff(i)/(tol*1.9))));
    if(px[i*4+3]<40)continue;
    kept++;if(x<left)left=x;if(x>right)right=x;if(y<top)top=y;if(y>bottom)bottom=y;
  }
  if(right-left<4||bottom-top<4||kept<n*.02)return null;
  ctx.putImageData(data,0,0);
  const cw=right-left+1,ch=bottom-top+1;
  const part=(sx,sw)=>{
    const c=document.createElement('canvas');c.width=sw;c.height=ch;
    c.getContext('2d').drawImage(canvas,left+sx,top,sw,ch,0,0,sw,ch);
    return {src:c.toDataURL('image/png'),w:sw,h:ch,canvas:c};
  };
  const result=part(0,cw);result.fill=kept/(cw*ch);
  // Cipőpár felismerése: a kép középső sávjában üres oszlop választja el a két darabot.
  const cols=new Uint16Array(cw);
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++)if(px[(y*w+x)*4+3]>=40)cols[x-left]++;
  let gapFrom=-1,best=null;
  for(let x=Math.floor(cw*.25);x<=Math.ceil(cw*.75);x++){
    if(cols[x]<=ch*.01){if(gapFrom<0)gapFrom=x;}
    else if(gapFrom>=0){if(!best||x-gapFrom>best[1]-best[0])best=[gapFrom,x];gapFrom=-1;}
  }
  if(best&&best[1]-best[0]>=2){const mid=Math.round((best[0]+best[1])/2);result.pair=[part(0,mid),part(mid,cw-mid)];}
  return result;
}
// Hol ül egy-egy réteg a 200 × 400-as alakon: középpont, felső/alsó/közép rögzítés, legnagyobb méret.
function illesztes(d){
  const type=(d.tipus||'').toLowerCase();
  switch(d.hely){
    case 'felso':return {cx:100,top:76,w:120,h:124};
    case 'kabat':return {cx:100,top:74,w:128,h:/coat|kabát/.test(type)?190:150};
    case 'dress':return {cx:100,top:77,w:116,h:/swimsuit|bodysuit/.test(type)?118:220};
    case 'also':return {cx:100,top:179,w:92,h:/skirt/.test(type)?108:/short|bottom/.test(type)?68:178};
    case 'head':return {cx:100,bottom:45,w:62,h:42};
    case 'eyes':return {cx:100,cy:52,w:46,h:18};
    case 'necklace':return {cx:100,top:82,w:40,h:48};
    case 'belt':return {cx:100,cy:187,w:70,h:13};
    case 'bag':return {cx:36,top:197,w:58,h:72};
    case 'wrist':return {cx:157,cy:191,w:15,h:20};
    case 'ring':return {cx:164,cy:205,w:7,h:7};
    default:return null;
  }
}
const BOR_TONUSOK=[
  ['#c7b5a2','#f5ede4','#e7dacd','#bba996','#b29e8a'],
  ['#b8906d','#ecc9a6','#d9b18c','#a98260','#9c7656'],
  ['#8d6446','#c99a72','#b2835d','#7d5639','#734f35'],
  ['#4f3424','#8a6046','#6f4b35','#43291b','#3d271a']
];
function illustracio(pieces, withBody, remove, opts={}){
  const svgNS='http://www.w3.org/2000/svg';
  function node(tag,attrs={},parent){
    const e=document.createElementNS(svgNS,tag);
    for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
    if(parent)parent.append(e);return e;
  }
  const svg=node('svg',{viewBox:'0 0 200 400',class:'tailor','aria-label':tr('Próbababa')});
  const test={...testBeallitas(),...(opts.test||{})};
  const uid='m'+(++illustracio.count);
  const defs=node('defs',{},svg);
  const bodyGrad=node('linearGradient',{id:uid},defs);
  const tonus=BOR_TONUSOK[opts.skin]||BOR_TONUSOK[0];
  for(const [offset,color] of [['0%',tonus[0]],['32%',tonus[1]],['62%',tonus[2]],['100%',tonus[3]]])node('stop',{offset,'stop-color':color},bodyGrad);
  if(withBody){
    const floor=node('radialGradient',{id:uid+'floor'},defs);
    node('stop',{offset:'0%','stop-color':'#000','stop-opacity':'.28'},floor);node('stop',{offset:'100%','stop-color':'#000','stop-opacity':'0'},floor);
    node('ellipse',{cx:100,cy:376,rx:74,ry:9,fill:'url(#'+uid+'floor)'},svg);
    const skin='url(#'+uid+')';
    for(const d of [
      testKorvonal,
      'M77 43 Q76 18 98 18 Q123 17 123 43 L119 58 Q111 75 100 76 Q89 74 81 59Z'
    ])node('path',{d,fill:skin,stroke:tonus[4],'stroke-width':'.6'},svg);
    node('path',{d:'M92 73 Q100 81 108 73 M84 88 Q99 93 116 88 M73 186 Q100 195 127 186 M72 270 Q79 274 83 270 M117 270 Q124 274 131 270',fill:'none',stroke:'#9d8670',opacity:'.4'},svg);
    node('ellipse',{cx:93,cy:36,rx:8,ry:12,fill:'#fff',opacity:'.25'},svg);
    node('ellipse',{cx:100,cy:80,rx:11,ry:3,fill:'#8c7660',opacity:'.18'},svg);
  }
  // Ruha esetén a felső és alsó réteg nem látszik egyszerre vele.
  const hasDress=pieces.some(p=>p.hely==='dress');
  const callouts=node('g',{class:'callouts'});
  if(withBody&&opts.callouts)svg.setAttribute('viewBox','-34 0 268 400');
  const sorrend=withBody&&opts.tuck?['cipo','felso','also',...retegSorrend.filter(x=>!['cipo','felso','also'].includes(x))]:retegSorrend;
  if(withBody&&opts.tuck){const tc=node('clipPath',{id:uid+'tuck'},defs);node('rect',{x:-60,y:-10,width:320,height:204},tc);}
  for(const slot of sorrend){
    const d=pieces.find(p=>p.hely===slot);if(!d)continue;
    if(hasDress&&withBody&&(slot==='felso'||slot==='also'))continue;
    const g=node('g',{'data-slot':slot,class:'layer-'+slot+(opts.fresh===slot?' fresh':'')},svg);
    // A méret az alkathoz képest: kisebb méret szűkebb és rövidebb, nagyobb méret bővebb.
    const elteres=withBody?meretElteres(d.meret,test.alkat):null;
    const factor=elteres===null?({XS:.95,S:.975,M:1,L:1.025,XL:1.05,XXL:1.075})[d.meret]||1:Math.min(1.15,Math.max(.88,1+.03*elteres));
    if(withBody&&opts.tuck&&slot==='felso'&&pieces.some(p=>p.hely==='also'))g.setAttribute('clip-path','url(#'+uid+'tuck)');
    const cim=()=>{if(remove)node('title',{},g).textContent=tr('Levétel')+' · '+d.nev;};
    const draw=cut=>{
      g.replaceChildren();g.classList.remove('loading');
      if(!(cut&&withBody&&photoLayer(g,d,slot,cut,factor,()=>{if(g.isConnected)draw(cut);})))vectorLayer(g,d,slot,factor);
      cim();
    };
    const state=withBody&&d.kep?kivagasAllapot(d.kep,slot):null;
    if(state===undefined){
      vectorLayer(g,d,slot,factor);g.classList.add('loading');
      termekKivagas(d.kep,slot).then(draw);
    } else draw(state);
    if(remove){
      g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',tr('Levétel')+' · '+d.nev);
      g.onkeydown=e=>{if(['Enter',' ','Delete','Backspace'].includes(e.key)){e.preventDefault();remove(slot);}};
      g.onpointerdown=e=>{
        if(e.button>0)return;
        e.preventDefault();g.setPointerCapture(e.pointerId);
        const startX=e.clientX,startY=e.clientY;
        g.onpointermove=ev=>{const far=Math.hypot(ev.clientX-startX,ev.clientY-startY)>8;g.classList.toggle('dragging',far);if(far)g.style.transform='translate('+(ev.clientX-startX)/svg.getBoundingClientRect().width*200+'px,'+(ev.clientY-startY)/svg.getBoundingClientRect().height*400+'px)';};
        const end=ev=>{
          const rect=svg.getBoundingClientRect(),moved=Math.hypot(ev.clientX-startX,ev.clientY-startY);
          g.classList.remove('dragging');g.style.transform='';g.onpointermove=null;g.onpointerup=null;g.onpointercancel=null;
          if(ev.type==='pointerup'&&(moved<8||ev.clientX<rect.left||ev.clientX>rect.right||ev.clientY<rect.top||ev.clientY>rect.bottom))remove(slot);
        };
        g.onpointerup=end;g.onpointercancel=end;
      };
    }
  }
  svg.append(callouts);
  // Magasság és testalkat: az egész alakot (a ruhákkal együtt) a talppont körül nyújtjuk.
  if(withBody){
    const m=TEST_MAGASSAG[test.magassag],a=TEST_ALKAT[test.alkat].x;
    if(m!==1||a!==1){
      const alak=node('g',{class:'test-alkat',transform:'translate(100 380) scale('+a+' '+m+') translate(-100 -380)'});
      for(const c of [...svg.childNodes])if(c!==defs)alak.append(c);
      svg.append(alak);
      if(m>1){const [vx,vy,vw,vh]=svg.getAttribute('viewBox').split(' ').map(Number);svg.setAttribute('viewBox',[vx,vy-8,vw,vh].join(' '));}
    }
  }
  return svg;

  // Kis kiegészítők nagyított kivágása körbetétben, vonallal a viselési helyükhöz.
  function inset(slot,cut){
    if(!withBody||!opts.callouts)return;
    const spot={ears:[[124,63],62],necklace:[[100,96],118],wrist:[[156,187],178],ring:[[163,207],242],eyes:[[118,52],30]}[slot];
    if(!spot)return;
    callouts.querySelector('[data-inset="'+slot+'"]')?.remove();
    const [[ax,ay],cy]=spot,cx=208,r=21;
    const box=node('g',{'data-inset':slot,class:'inset'},callouts);
    const dx=cx-ax,dy=cy-ay,len=Math.hypot(dx,dy);
    node('path',{d:'M'+ax+' '+ay+' L'+(cx-dx/len*r)+' '+(cy-dy/len*r),class:'inset-line',fill:'none',stroke:'#8d8173','stroke-width':.6,'stroke-dasharray':'2 1.6'},box);
    node('circle',{cx:ax,cy:ay,r:1.6,class:'inset-dot',fill:'#fff',stroke:'#8d8173','stroke-width':.7},box);
    node('circle',{cx,cy,r,class:'inset-ring',fill:'#fbf9f5',stroke:'#d8cfc3','stroke-width':.8},box);
    const clipId=uid+'in'+slot,clip=node('clipPath',{id:clipId},defs);node('circle',{cx,cy,r:r-1.2},clip);
    const k=Math.min(r*1.5/cut.w,r*1.5/cut.h),w=cut.w*k,h=cut.h*k;
    node('image',{href:cut.src,x:cx-w/2,y:cy-h/2,width:w,height:h,'clip-path':'url(#'+clipId+')'},box);
  }
  function photoLayer(g,d,slot,cut,factor,redraw){
    if(typeof viselet==='function'&&['felso','kabat','dress','also'].includes(slot)){
      const v=viseletAllapot(d);
      if(v){
        // A testre hajlított darab nem lehet keskenyebb a testnél, különben kilátszik a kar.
        // A szűk darab inkább rövidebb lesz (felcsúszik), a bő szélesebb és kicsit hosszabb.
        const f=Math.max(1,factor),fy=factor<1?factor:Math.min(1.03,1+(factor-1)*.3),top=illesztes(d)?.top||0;
        const holder=node('g',{transform:'translate('+100*(1-f)+' '+top*(1-fy)+') scale('+f+' '+fy+')',class:'worn'},g);
        node('image',{href:v.src,x:v.x,y:v.y,width:v.w,height:v.h,preserveAspectRatio:'none'},holder);
        return true;
      }
      if(v===undefined)viselet(d).then(r=>{if(r&&redraw)redraw();});
      // Ha a fotót nem sikerült ráhajlítani, a lapos fotó helyett a rajzolt változat jelenik meg.
      if(v===null)return false;
    }
    if(slot==='cipo'){
      // Bal és jobb láb: cipőpárnál a két fél, egy darabnál tükrözve.
      const [a,b]=cut.pair||[cut,cut];
      for(const [part,cx,mirror] of [[a,72,false],[b,128,!cut.pair]]){
        const s=Math.min(42/part.w,40/part.h),ph=part.h*s,pw=Math.max(part.w*s,Math.min(34,part.w*s*1.5)),x=cx-pw/2,y=380-ph;
        const attrs={href:part.src,x,y,width:pw,height:ph,preserveAspectRatio:'none'};
        if(mirror)attrs.transform='translate('+(2*x+pw)+' 0) scale(-1 1)';
        node('image',attrs,g);
      }
      return true;
    }
    if(slot==='ears'){
      const s=Math.min(9/cut.w,13/cut.h),pw=cut.w*s,ph=cut.h*s;
      for(const cx of [77,123])node('image',{href:cut.src,x:cx-pw/2,y:58,width:pw,height:ph,preserveAspectRatio:'none'},g);
      inset(slot,cut);return true;
    }
    if(slot==='wrist'||slot==='ring'){
      // Az óra szíja merőleges az alkarra, és a kar körvonalánál ér véget, mintha körbeölelné.
      const arm='M140 102 L164 186 Q173 202 165 213 Q153 210 150 197 L126 139Z';
      const clipId=uid+'arm'+slot,clip=node('clipPath',{id:clipId},defs);node('path',{d:arm},clip);
      const [cx,cy,L]=slot==='wrist'?[156.5,186,44]:[163,207,10];
      const k=L/Math.max(cut.w,cut.h),pw=cut.w*k,ph=cut.h*k,angle=cut.h>=cut.w?71:-19;
      const holder=node('g',{'clip-path':'url(#'+clipId+')'},g);
      node('image',{href:cut.src,x:cx-pw/2,y:cy-ph/2,width:pw,height:ph,preserveAspectRatio:'none',transform:'rotate('+angle+' '+cx+' '+cy+')'},holder);
      inset(slot,cut);return true;
    }
    const box=illesztes(d);if(!box)return false;
    const s=Math.min(box.w/cut.w,box.h/cut.h),ph=cut.h*s;
    // Keskeny fotónál a ruhát legfeljebb 30%-kal szélesítjük, hogy eltakarja az alakot.
    const fill={also:.96,felso:.9,kabat:.9,dress:.85}[slot]||0;
    const pw=Math.max(cut.w*s,Math.min(box.w*fill,cut.w*s*1.3))*factor;
    const y=box.top!==undefined?box.top:box.bottom!==undefined?box.bottom-ph:box.cy-ph/2;
    node('image',{href:cut.src,x:box.cx-pw/2,y,width:pw,height:ph,preserveAspectRatio:'none'},g);
    if(slot==='necklace'||slot==='eyes')inset(slot,cut);
    return true;
  }
  function vectorLayer(g,d,slot,factor){
    const [outline,seams]=szabasminta(d);
    const colour=colourHex(d.szin), gid=uid+slot;
    defs.querySelector('#'+gid)?.remove();
    const gradient=node('linearGradient',{id:gid},defs);
    for(const [offset,light] of [['0%','.65'],['18%','1'],['50%','.9'],['73%','1'],['100%','.65']])node('stop',{offset,'stop-color':colour,'stop-opacity':light},gradient);
    const inner=node('g',{transform:'translate('+100*(1-factor)+' 0) scale('+factor+' 1)'},g);
    node('path',{d:outline,fill:'#353337'},inner);
    node('path',{d:outline,fill:'url(#'+gid+')',stroke:'#302e32','stroke-width':'.8'},inner);
    if(/stripe|check|melange|dot|pattern|kock/i.test((d.minta||'')+' '+(d.nev||''))){
      defs.querySelector('#'+gid+'p')?.remove();
      const pattern=node('pattern',{id:gid+'p',width:8,height:8,patternUnits:'userSpaceOnUse'},defs);
      node('path',{d:/check|kock/i.test((d.minta||'')+(d.nev||''))?'M0 0H8 M0 0V8':'M0 0H8',stroke:'white','stroke-width':2,opacity:.35},pattern);
      node('path',{d:outline,fill:'url(#'+gid+'p)'},inner);
    }
    if(seams)node('path',{d:seams,fill:'none',stroke:'#292329',opacity:'.55','stroke-width':'1.1'},inner);
  }
}
// A felöltendő darabok kivágásait előre betöltjük, hogy a próbababa egyszerre, villanás nélkül rajzolódjon újra.
function kivagasokBetoltese(pieces){return Promise.all(pieces.filter(p=>p.kep).map(p=>termekKivagas(p.kep,p.hely).then(()=>typeof viselet==='function'?viselet(p):null)));}
illustracio.count=0;
function garmentPreview(t){
  const slot=hely(t);
  const svg=illustracio([{hely:slot,szin:t.Szin,tipus:t.Tipus,minta:t.MintaTipus,nev:t.Cim}],false);
  const crops={felso:'26 72 148 140',kabat:'26 72 148 140',also:'38 171 122 196',cipo:'32 335 136 50',head:'62 6 80 60',necklace:'65 75 70 72',wrist:'140 176 40 33',ring:'154 195 22 17',eyes:'70 35 58 34',ears:'66 44 70 36',belt:'58 173 84 34',bag:'42 77 94 166',dress:'33 71 134 236'};
  svg.setAttribute('viewBox',crops[slot]);return svg;
}
