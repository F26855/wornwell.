// Felvétel: a kivágott termékfotót soronként ráhajlítjuk a próbababa testére.
// A törzs a vállak, derék és csípő szélességét követi, enyhe hengeres torzítással
// (középen nyújt, a széleken sűrít), az ujjakat levágjuk és a karok mentén elforgatjuk.
// Az eredmény a 200 × 400-as alak koordinátáiban elhelyezett, árnyékolt kép.
const VS=3; // képpont / alakegység
const TORZS='M87 64 Q100 79 113 64 L116 85 Q133 86 139 104 L130 139 Q117 160 128 181 Q139 208 131 237 L141 349 L142 362 Q143 375 128 375 Q113 375 114 362 L112 349 L99 233 L88 350 L86 362 Q87 375 72 375 Q57 375 58 362 L58 347 L67 234 Q60 209 71 181 Q82 158 70 139 L61 104 Q66 88 83 85Z';
const NYAK='M84 20 L85 70 Q85 83 91 88 Q100 93 109 88 Q115 83 115 70 L116 20Z';
// A kar tengelye a próbababa körvonalából mérve (a kar közepe a 139. és 186. sorban).
const KAROK={bal:{vall:[73,106],csuklo:[44,191]},jobb:{vall:[127,106],csuklo:[156,191]}};
// Ujjatlan darabok: ezeknél a törzsön kívüli képpont pánt vagy fodor, nem ujj.
const UJJATLAN=/vest|tank|strap|sleeveless|\bbra\b|bikini|waistcoat|gilet|camisole|\bcami\b|underwear top|bandeau|corset/;
const MELLTARTO=/\bbra\b|bikini top|bandeau/;
let testSorokCache=null;
function testSorok(){
  if(testSorokCache)return testSorokCache;
  const w=200*VS,h=400*VS,c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d',{willReadFrequently:true});x.scale(VS,VS);x.fill(new Path2D(TORZS));
  const d=x.getImageData(0,0,w,h).data,rows=new Array(h);
  for(let y=0;y<h;y++){
    const runs=[];let s=-1;
    for(let i=0;i<w;i++){const on=d[(y*w+i)*4+3]>127;if(on&&s<0)s=i;else if(!on&&s>=0){runs.push([s,i]);s=-1;}}
    if(s>=0)runs.push([s,w]);rows[y]=runs;
  }
  return testSorokCache=rows;
}
function egyesit(runs){return runs.length?[runs[0][0],runs[runs.length-1][1]]:null;}
function sorFutamok(a,w,y,x0,x1,gap){
  const runs=[];let s=-1;const row=y*w;
  for(let x=x0;x<x1;x++){const on=a[(row+x)*4+3]>24;if(on&&s<0)s=x;else if(!on&&s>=0){runs.push([s,x]);s=-1;}}
  if(s>=0)runs.push([s,x1]);
  for(let i=runs.length-1;i>0;i--)if(runs[i][0]-runs[i-1][1]<gap){runs[i-1][1]=runs[i][1];runs.splice(i,1);}
  return runs;
}
// Alfa szerint súlyozott bilineáris mintavétel, hogy a szélek ne legyenek fakók.
function mintaVetel(a,w,h,sx,sy,o,oi){
  if(sx<0||sy<0||sx>w-1||sy>h-1)return;
  const x0=sx|0,y0=sy|0,x1=Math.min(w-1,x0+1),y1=Math.min(h-1,y0+1),fx=sx-x0,fy=sy-y0;
  const ws=[(1-fx)*(1-fy),fx*(1-fy),(1-fx)*fy,fx*fy],is=[(y0*w+x0)*4,(y0*w+x1)*4,(y1*w+x0)*4,(y1*w+x1)*4];
  let r=0,g=0,b=0,al=0;
  for(let k=0;k<4;k++){const wa=ws[k]*a[is[k]+3];r+=a[is[k]]*wa;g+=a[is[k]+1]*wa;b+=a[is[k]+2]*wa;al+=wa;}
  if(al<=0)return;
  o[oi]=r/al;o[oi+1]=g/al;o[oi+2]=b/al;o[oi+3]=al;
}
// Egy forrásfutam [bc±bh] leképezése a célra [tc±th]; |u|≤1 között hengeres, azon kívül lineáris.
function futamRajz(a,w,h,sy,bc,bh,tc,th,srcMin,srcMax,cyl,o,ow,ty){
  const um=Math.min(-1,(srcMin-bc)/bh),uM=Math.max(1,(srcMax-bc)/bh);
  const from=Math.max(0,Math.floor(tc+um*th)),to=Math.min(ow-1,Math.ceil(tc+uM*th));
  for(let tx=from;tx<=to;tx++){
    const ut=(tx-tc)/th;
    const us=Math.abs(ut)<=1?(1-cyl)*ut+cyl*Math.asin(ut)/(Math.PI/2):ut;
    const sx=bc+us*bh;if(sx<srcMin-1||sx>srcMax+1)continue;
    mintaVetel(a,w,h,sx,sy,o,(ty*ow+tx)*4);
  }
}
function arnyekolas(canvas){
  const w=canvas.width,h=canvas.height,sh=document.createElement('canvas');sh.width=w;sh.height=h;
  const s=sh.getContext('2d');s.fillStyle='#000';s.fillRect(0,0,w,h);
  s.globalCompositeOperation='destination-out';s.filter='blur('+(5*VS)+'px)';s.drawImage(canvas,0,0);s.filter='none';
  const c=canvas.getContext('2d');
  c.globalCompositeOperation='source-atop';c.globalAlpha=.42;c.drawImage(sh,0,0);c.globalAlpha=1;
  // Fény balról felülről, árnyék jobbra és lefelé.
  const g=c.createLinearGradient(55*VS,0,145*VS,0);
  g.addColorStop(0,'rgba(0,0,0,.14)');g.addColorStop(.38,'rgba(255,255,255,.08)');g.addColorStop(.62,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.16)');
  c.fillStyle=g;c.fillRect(0,0,w,h);
  c.globalCompositeOperation='source-over';
}
async function kepbe(canvas){
  const w=canvas.width,h=canvas.height,a=canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
  let l=w,r=-1,t=h,b=-1;
  for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(a[(y*w+x)*4+3]>8){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;}
  if(r<0)return null;
  l=Math.max(0,l-2);t=Math.max(0,t-2);r=Math.min(w-1,r+2);b=Math.min(h-1,b+2);
  const c=document.createElement('canvas');c.width=r-l+1;c.height=b-t+1;c.getContext('2d').drawImage(canvas,l,t,c.width,c.height,0,0,c.width,c.height);
  const blob=await new Promise(res=>c.toBlob(res,'image/png'));if(!blob)return null;
  return {src:URL.createObjectURL(blob),x:l/VS,y:t/VS,w:c.width/VS,h:c.height/VS};
}
function kozepFutam(runs,cx){
  let best=null,dist=Infinity;
  for(const r of runs){const d=cx<r[0]?r[0]-cx:cx>r[1]?cx-r[1]:0;if(d<dist){dist=d;best=r;}}
  return best;
}
function percentilis(v,p){const s=[...v].sort((a,b)=>a-b);return s[Math.min(s.length-1,Math.floor(s.length*p))];}
function median(v){const s=[...v].sort((a,b)=>a-b);return s[s.length>>1];}

// A lapon fotózott kapucni, csuklya vagy gallér belseje a nyak elé kerülne: a nyakkivágásban
// ülő, a darabnál jóval sötétebb (árnyékos) részt átlátszóvá tesszük, ott a nyak és a mellkas látszik.
function belsoTorles(a,w,h,bandL,bandR,sTop,sBot){
  const lum=k=>.3*a[k]+.59*a[k+1]+.11*a[k+2],cx=(bandL+bandR)/2,half=(bandR-bandL)/2,H=sBot-sTop;
  const body=[];
  for(let y=Math.floor(sTop+H*.4);y<sTop+H*.8;y+=3)for(let x=Math.floor(cx-half*.6);x<cx+half*.6;x+=3){const k=(y*w+x)*4;if(a[k+3]>200)body.push(lum(k));}
  if(body.length<50)return;
  const thr=Math.min(percentilis(body,.1)*.85,percentilis(body,.5)*.7);
  if(thr<14)return;
  const depth=H*.34,inV=(x,y)=>y>=sTop&&y<sTop+depth&&Math.abs(x-cx)<=half*.45*(1-(y-sTop)/depth)+2;
  const seen=new Uint8Array(w*h),q=[];
  for(let y=Math.floor(sTop);y<sTop+depth*.3;y++)for(let x=Math.floor(cx-half*.15);x<cx+half*.15;x++){const k=(y*w+x)*4;if(a[k+3]>24&&lum(k)<thr&&!seen[y*w+x]){seen[y*w+x]=1;q.push(y*w+x);}}
  if(q.length<20)return;
  for(let i=0;i<q.length;i++){
    const p=q[i],x=p%w,y=(p-x)/w;
    for(const j of [x>0?p-1:-1,x<w-1?p+1:-1,p-w,p+w<w*h?p+w:-1]){
      if(j<0||seen[j])continue;const jx=j%w,jy=(j-jx)/w;if(!inV(jx,jy))continue;
      const k=j*4;if(a[k+3]>24&&lum(k)>=thr*1.12)continue;seen[j]=1;q.push(j);
    }
  }
  let vArea=0;for(let y=Math.floor(sTop);y<sTop+depth;y++)for(let x=0;x<w;x++)if(inV(x,y))vArea++;
  if(q.length>vArea*.85||q.length<vArea*.04)return;
  // Soronként a kitöltött rész teljes szélességét vesszük, függőlegesen simítva: tiszta, lágy szélű nyílás.
  const y0=Math.floor(sTop),n=Math.ceil(depth),lo=new Float32Array(n).fill(NaN),hi=new Float32Array(n).fill(NaN),cnt=new Int32Array(n);
  for(const p of q){const x=p%w,y=(p-x)/w-y0;if(y<0||y>=n)continue;cnt[y]++;if(!(x>=lo[y]))lo[y]=x;if(!(x<=hi[y]))hi[y]=x;}
  for(let y=0;y<n;y++)if(cnt[y]<Math.max(3,(hi[y]-lo[y])*.25)){lo[y]=NaN;hi[y]=NaN;}
  // Az alja V alakban szűküljön, ne vízszintes vágás legyen.
  let yf=-1,yl=-1;for(let y=0;y<n;y++)if(!isNaN(lo[y])){if(yf<0)yf=y;yl=y;}
  if(yf<0)return;
  const taper=Math.max(1,(yl-yf)*.35);
  for(let y=yf;y<=yl;y++)if(!isNaN(lo[y])&&yl-y<taper){const f=(yl-y)/taper,c=(lo[y]+hi[y])/2,hw=(hi[y]-lo[y])/2*Math.sqrt(f);lo[y]=c-hw;hi[y]=c+hw;}
  const win=Math.max(2,Math.round(n*.04));
  for(let y=0;y<n;y++){
    const v0=[],v1=[];for(let k=Math.max(0,y-win);k<=Math.min(n-1,y+win);k++)if(!isNaN(lo[k])){v0.push(lo[k]);v1.push(hi[k]);}
    if(v0.length<=win||isNaN(lo[y])&&v0.length<win*1.5)continue;
    const L=median(v0),R=median(v1),row=(y0+y)*w,soft=Math.max(2,w*.006);
    for(let x=Math.max(0,Math.floor(L-soft));x<=Math.min(w-1,Math.ceil(R+soft));x++){
      const d=Math.min(x-L,R-x),f=d>=0?0:Math.min(1,-d/soft),k=(row+x)*4;a[k+3]=Math.round(a[k+3]*f);
    }
  }
}

// Felső, kabát, ruha: törzs + két ujj.
function felsoFelvetel(cut,d){
  const w=cut.canvas.width,h=cut.canvas.height,a=cut.canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
  const type=(d.tipus||'').toLowerCase(),slot=d.hely,gap=Math.max(2,w*.02);
  // A törzssáv: a középső futam szélességének mediánja a darab alsó felében.
  const ls=[],rs=[];
  for(let y=Math.floor(h*.45);y<Math.floor(h*(slot==='dress'?.62:.85));y++){
    const run=kozepFutam(sorFutamok(a,w,y,0,w,1),w/2);if(run){ls.push(run[0]);rs.push(run[1]);}
  }
  if(ls.length<5)return null;
  // A vékony rések is elválasztják az ujjat a törzstől; a keskenyebb sorok felé húzunk.
  let bandL=percentilis(ls,.7),bandR=percentilis(rs,.3);const rawBand=(bandR-bandL)/w;
  const melltarto=MELLTARTO.test(type);
  if(melltarto){
    const el=[],er=[];
    for(let y=Math.floor(h*.35);y<h*.95;y++){const u=egyesit(sorFutamok(a,w,y,0,w,Math.max(2,w*.02)));if(u){el.push(u[0]);er.push(u[1]);}}
    if(el.length<5)return null;
    bandL=percentilis(el,.25);bandR=percentilis(er,.75);
  }
  // Az alj közelében az ujjak már leválnak a törzsről: ha ott keskenyebb, az a valódi törzs.
  let bottom=h-1;while(bottom>0&&!sorFutamok(a,w,bottom,0,w,1).length)bottom--;
  const hl=[],hr=[];
  for(let y=Math.floor(bottom-h*.12);y<=bottom-h*.03;y++){const run=kozepFutam(sorFutamok(a,w,y,0,w,1),w/2);if(run){hl.push(run[0]);hr.push(run[1]);}}
  if(hl.length>3&&!melltarto){const L=median(hl),R=median(hr);if(R-L<bandR-bandL&&R-L>w*(slot==='dress'?.4:.25)){bandL=L;bandR=R;}}const pad=w*.03;bandL=Math.max(0,bandL-pad);bandR=Math.min(w,bandR+pad);
  // Ha nincs rés a törzs és az ujj között (a darab mellett lelógó ujjak, pl. blézer, bomber),
  // a két szélső sáv az ujj.
  let fellBack=false;
  const sleevedType=slot==='kabat'||/sweat|hood|cardigan|jacket|coat|blazer|long|shirt|blouse|ing|pulóver|sweater|knit/.test(type);
  if(sleevedType&&!UJJATLAN.test(type)&&bandR-bandL>w*.88){bandL=w*.165;bandR=w*.835;fellBack=true;}
  if(bandR-bandL<w*.25)return null;
  let sTop=-1,sBot=-1;
  for(let y=0;y<h;y++)if(sorFutamok(a,w,y,bandL|0,bandR|0,gap).length){if(sTop<0)sTop=y;sBot=y;}
  if(sTop<0||sBot-sTop<h*.3)return null;
  // Lelógó ujjak: az ujj végénél a sor mindkét oldalon hirtelen keskenyedik, fölötte pedig
  // nincs rés az ujj és a törzs között (A-vonalú kabát). Ilyenkor soronként vágjuk szét.
  let lelogo=null;
  const sleeveless=UJJATLAN.test(type);
  if(!sleeveless&&!fellBack&&rawBand<.78){
    const ext=y=>egyesit(sorFutamok(a,w,y,0,w,gap)),k=Math.max(3,Math.round(h*.02));
    // Oldalanként: az ujj vége a két oldalon kicsit eltérő magasságban lehet.
    let yL=-1,yR=-1,swL=0,swR=0;
    for(let y=Math.floor(sTop+(sBot-sTop)*.35);y<sBot-k-h*.04&&(yL<0||yR<0);y++){
      const e0=ext(y),e1=ext(y+k);if(!e0||!e1)continue;
      if(yL<0&&e1[0]-e0[0]>w*.06){yL=y;swL=e1[0]-e0[0];}
      if(yR<0&&e0[1]-e1[1]>w*.06){yR=y;swR=e0[1]-e1[1];}
    }
    if(yL>0&&yR>0&&Math.abs(yL-yR)<h*.08){
      const y=Math.min(yL,yR);let single=0,tot=0;
      for(let yy=Math.floor(y-h*.12);yy<y;yy+=2){tot++;if(sorFutamok(a,w,yy,0,w,1).length===1)single++;}
      if(single>tot*.8)lelogo={yL:yL+k,yR:yR+k,swL,swR};
    }
  }
  if(lelogo){
    const yc=Math.round(sTop+(sBot-sTop)*.28),e=egyesit(sorFutamok(a,w,yc,0,w,gap));
    if(e&&e[1]-e[0]-lelogo.swL-lelogo.swR>w*.25){bandL=e[0]+lelogo.swL;bandR=e[1]-lelogo.swR;}else lelogo=null;
  }
  if(!UJJATLAN.test(type))belsoTorles(a,w,h,bandL,bandR,sTop,sBot);
  const rows=testSorok(),ow=200*VS,oh=400*VS;
  const chest=egyesit(rows[118*VS]),ease=slot==='kabat'?1.16:slot==='dress'?1.07:1.08;
  const scale=(chest[1]-chest[0])*ease/(bandR-bandL);
  const tTop=(melltarto?86:slot==='kabat'?73:76)*VS;
  const maxBot=(slot==='felso'?(/crop|bra|bikini/.test(type)?185:252):slot==='kabat'?(/coat|kabát|parka/.test(type)?335:262):(/swimsuit|bodysuit/.test(type)?236:345))*VS;
  // A lapon fotózott darab gyakran rövidebbnek látszik: a felső legalább csípőig, a kabát combközépig ér.
  const crop=/crop|bra|bikini/.test(type);
  const minBot=(slot==='felso'?(crop?150:204):slot==='kabat'?214:(/swimsuit|bodysuit/.test(type)?0:268))*VS;
  const tBot=Math.min(maxBot,Math.max(minBot,tTop+(sBot-sTop)*scale));
  const torso=document.createElement('canvas');torso.width=ow;torso.height=oh;
  const tc=torso.getContext('2d'),img=tc.createImageData(ow,oh),o=img.data;
  const bc=(bandL+bandR)/2,bh=(bandR-bandL)/2;
  for(let ty=Math.floor(tTop);ty<=Math.ceil(tBot);ty++){
    const sy=sTop+(ty-tTop)/(tBot-tTop)*(sBot-sTop);
    const syi=Math.min(h-1,Math.max(0,Math.round(sy)));
    let runs;
    if(lelogo){
      const e=egyesit(sorFutamok(a,w,syi,0,w,gap));if(!e)continue;
      const arms=ty>=KAROK.bal.vall[1]*VS;
      runs=[[e[0]+(arms&&syi<lelogo.yL?lelogo.swL:0),e[1]-(arms&&syi<lelogo.yR?lelogo.swR:0)]];
      if(runs[0][1]-runs[0][0]<4)continue;
    } else runs=sorFutamok(a,w,syi,bandL|0,Math.ceil(bandR),gap);
    if(!runs.length)continue;
    const body=egyesit(rows[ty]);if(!body)continue;
    // A nyaktól a váll csúcsáig a test lejtését követjük; lejjebb a bő szabás is érvényesülhet.
    const loose=(bandR-bandL)*scale*(slot==='kabat'?.97:.9),k=Math.min(1,Math.max(0,(ty-96*VS)/(14*VS)));
    const neckMin=34*VS;
    const th=Math.max(neckMin,(body[1]-body[0])*ease,loose*k)/2;
    if(lelogo){
      // Soronként a saját szélességét képezzük a testre, felső korláttal (ne legyen sátor vagy pelerin).
      const r0=runs[0][0],r1=runs[runs.length-1][1],bw=(body[1]-body[0])*ease;
      const tw=Math.max(ty<96*VS?neckMin:0,bw,Math.min((r1-r0)*scale*.95,bw*(slot==='kabat'?1.3:1.22)));
      futamRajz(a,w,h,sy,(r0+r1)/2,(r1-r0)/2,(body[0]+body[1])/2,tw/2,r0,r1,.55,o,ow,ty);
      continue;
    }
    futamRajz(a,w,h,sy,bc,bh,(body[0]+body[1])/2,th,runs[0][0],runs[runs.length-1][1],.55,o,ow,ty);
  }
  tc.putImageData(img,0,0);
  const out=document.createElement('canvas');out.width=ow;out.height=oh;const oc=out.getContext('2d');
  // Ujjak: a törzssávon kívüli képpontok, a váll pontja körül a kar irányába fordítva.
  if(lelogo){
    // A lelógó ujj sorai a vállaktól a csuklóig, a kar ferde vonala mentén.
    const armTop=KAROK.bal.vall[1]*VS,wrist=(KAROK.bal.csuklo[1]+4)*VS;
    const syA=sTop+(armTop-tTop)/(tBot-tTop)*(sBot-sTop),endY={bal:lelogo.yL,jobb:lelogo.yR};
    const sl=document.createElement('canvas');sl.width=ow;sl.height=oh;const slc=sl.getContext('2d'),simg=slc.createImageData(ow,oh),so=simg.data;
    for(let ty=Math.floor(armTop);ty<=wrist;ty++){
      const t=(ty-armTop)/(wrist-armTop),armW=(29-9*t)*VS;
      for(const side of ['bal','jobb']){
        const sy=syA+t*(endY[side]-syA),syi=Math.min(h-1,Math.round(sy));
        const e=egyesit(sorFutamok(a,w,syi,0,w,gap));if(!e)continue;
        const [s0,s1]=side==='bal'?[e[0],e[0]+lelogo.swL]:[e[1]-lelogo.swR,e[1]];
        const arm=KAROK[side],cx=(arm.vall[0]+(arm.csuklo[0]-arm.vall[0])*t)*VS;
        const tw=Math.max(armW*1.06,Math.min((s1-s0)*scale,armW*1.38))*1.04;
        futamRajz(a,w,h,sy,(s0+s1)/2,(s1-s0)/2,cx,tw/2,s0,s1,.5,so,ow,ty);
      }
    }
    slc.putImageData(simg,0,0);oc.drawImage(sl,0,0);
  }
  else if(!UJJATLAN.test(type)){
    for(const [side,inSide] of [['bal',x=>x<bandL],['jobb',x=>x>=bandR]]){
      let n=0,mx=0,my=0;const pts=[];
      for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2)if(inSide(x)&&a[(y*w+x)*4+3]>60){n++;mx+=x;my+=y;pts.push(x,y);}
      if(n<(w*h/4)*.012)continue;
      mx/=n;my/=n;
      const vallY=pts.reduce((m,v,i)=>i%2&&Math.abs(pts[i-1]-(side==='bal'?bandL:bandR))<w*.05&&v<m?v:m,h);
      if(my<=Math.min(vallY,sTop+(sBot-sTop)*.12))continue;
      const edge=side==='bal'?bandL:bandR;let py=h;
      for(let i=0;i<pts.length;i+=2)if(Math.abs(pts[i]-edge)<w*.05&&pts[i+1]<py)py=pts[i+1];
      if(py===h)py=sTop+(sBot-sTop)*.12;
      const sAng=Math.atan2(my-py,mx-edge);
      const arm=KAROK[side],tAng=Math.atan2(arm.csuklo[1]-arm.vall[1],arm.csuklo[0]-arm.vall[0]);
      const ux=Math.cos(sAng),uy=Math.sin(sAng);
      const along=[],perp=[];
      for(let i=0;i<pts.length;i+=2){const dx=pts[i]-edge,dy=pts[i+1]-py;along.push(dx*ux+dy*uy);perp.push(-dx*uy+dy*ux);}
      // A mandzsetta: a tengely mentén legtávolabbi képpontok átlagos magassága.
      let cuffY=0,cuffN=0;const far=along.reduce((m,v)=>v>m?v:m,-Infinity)*.9;
      for(let i=0;i<pts.length;i+=2)if(along[i/2]>=far){cuffY+=pts[i+1];cuffN++;}
      cuffY/=Math.max(1,cuffN);
      along.sort((p,q)=>p-q);perp.sort((p,q)=>p-q);
      const L=along[Math.floor(along.length*.98)],W=perp[Math.floor(perp.length*.95)]-perp[Math.floor(perp.length*.05)];
      const armLen=Math.hypot(arm.csuklo[0]-arm.vall[0],arm.csuklo[1]-arm.vall[1])*VS;
      // Hosszú ujj (a kar 70%-ánál hosszabb) a csuklóig ér, a rövid megtartja a hosszát.
      // Hosszú ujj: a mandzsetta a törzs felénél lejjebb van, vagy a típus eleve hosszú ujjú.
      const longSleeve=/sweat|hood|cardigan|jacket|coat|blazer|long|parka|knit/.test(type)||(cuffY-sTop)/(sBot-sTop)>(slot==='dress'?.3:.45)||L*scale>armLen*.7;
      const sAlong=longSleeve?armLen*1.02/Math.max(1,L):Math.min(scale,armLen*.55/Math.max(1,L));
      const sl=document.createElement('canvas');sl.width=w;sl.height=h;const sc=sl.getContext('2d');
      sc.beginPath();if(side==='bal')sc.rect(0,0,bandL+w*.01,h);else sc.rect(bandR-w*.01,0,w,h);sc.clip();sc.drawImage(cut.canvas,0,0);
      // 1. Kiegyenesítjük: az ujj tengelye függőlegesen lefelé mutat, a váll pontja felül középen.
      const pad=Math.ceil(Math.max(8,-along[0]+4)),Aw=Math.ceil(W*2.4+40),Ah=Math.ceil(L+pad+8);
      const A=document.createElement('canvas');A.width=Aw;A.height=Ah;const ac=A.getContext('2d',{willReadFrequently:true});
      ac.translate(Aw/2,pad);ac.rotate(Math.PI/2-sAng);ac.translate(-edge,-py);ac.drawImage(sl,0,0);
      const ad=ac.getImageData(0,0,Aw,Ah).data;
      // 2. Soronként a kar szélességére húzzuk: a vállnál bővebb, a csukló felé szűkül, mint egy cső.
      const Bw=70*VS,padT=pad*sAlong,Bh=Math.ceil(L*sAlong+padT+4);
      const B=document.createElement('canvas');B.width=Bw;B.height=Bh;const bc2=B.getContext('2d'),bimg=bc2.createImageData(Bw,Bh),bo=bimg.data;
      const sGap=Math.max(2,Aw*.02);
      // Soronkénti szélek, csúszó mediánnal simítva: a vékony szélső sorok nem húzódnak csíkká.
      const e0=new Float32Array(Ah).fill(NaN),e1=new Float32Array(Ah).fill(NaN);
      for(let y=0;y<Ah;y++){const runs=sorFutamok(ad,Aw,y,0,Aw,sGap);if(runs.length){e0[y]=runs[0][0];e1[y]=runs[runs.length-1][1];}}
      const win=Math.max(3,Math.round(Ah*.05)),s0=new Float32Array(Ah).fill(NaN),s1=new Float32Array(Ah).fill(NaN);
      for(let y=0;y<Ah;y++){if(isNaN(e0[y]))continue;const v0=[],v1=[];for(let k=Math.max(0,y-win);k<=Math.min(Ah-1,y+win);k++)if(!isNaN(e0[k])){v0.push(e0[k]);v1.push(e1[k]);}s0[y]=median(v0);s1[y]=median(v1);}
      for(let ty=0;ty<Bh;ty++){
        const sy=(ty-padT)/sAlong+pad;if(sy<0||sy>Ah-1)continue;
        const yi=Math.round(sy);if(isNaN(s0[yi])||s1[yi]-s0[yi]<2)continue;
        const r0=s0[yi],r1=s1[yi];
        const t=Math.min(1,Math.max(0,(ty-padT)/armLen)),armW=(29-9*t)*VS;
        const tw=Math.max(armW*1.06,Math.min((r1-r0)*scale,armW*1.38));
        futamRajz(ad,Aw,Ah,sy,(r0+r1)/2,(r1-r0)/2,Bw/2,tw/2,r0,r1,.5,bo,Bw,ty);
      }
      bc2.putImageData(bimg,0,0);
      // 3. A kar irányába fordítva a vállra illesztjük.
      oc.save();
      oc.translate(arm.vall[0]*VS,arm.vall[1]*VS);oc.rotate(tAng-Math.PI/2);oc.translate(-Bw/2,-padT);
      oc.drawImage(B,0,0);oc.restore();
    }
  }
  oc.drawImage(torso,0,0);
  arnyekolas(out);
  // A nyakkivágás: a lapon fotózott gallér/kapucni belsejét eltüntetjük, ott a nyak látszik.
  oc.save();oc.globalCompositeOperation='destination-out';oc.filter='blur('+VS+'px)';oc.scale(VS,VS);
  oc.fill(new Path2D(NYAK));oc.restore();
  return kepbe(out);
}

// Nadrág, rövidnadrág, szoknya: derék a csípőre, szárak a lábakra.
function alsoFelvetel(cut,d){
  const w=cut.canvas.width,h=cut.canvas.height,a=cut.canvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
  const type=(d.tipus||'').toLowerCase(),gap=Math.max(2,w*.02);
  let sTop=-1,sBot=-1;
  for(let y=0;y<h;y++)if(sorFutamok(a,w,y,0,w,gap).length){if(sTop<0)sTop=y;sBot=y;}
  if(sTop<0)return null;
  const wl=[],wr=[];
  for(let y=sTop;y<sTop+Math.max(3,(sBot-sTop)*.06);y++){const r=egyesit(sorFutamok(a,w,y,0,w,gap));if(r){wl.push(r[0]);wr.push(r[1]);}}
  const bandL=median(wl),bandR=median(wr);if(bandR-bandL<w*.2)return null;
  const rows=testSorok(),ow=200*VS,oh=400*VS;
  const hip=egyesit(rows[200*VS]),ease=1.1,scale=(hip[1]-hip[0])*ease/(bandR-bandL);
  const tTop=180*VS;
  const long=/trouser|jean|legging|tights|jogger|pant|nadrág|farmer/.test(type)&&!/short/.test(type);
  const tBot=long?357*VS:Math.min(357*VS,tTop+(sBot-sTop)*scale);
  const c=document.createElement('canvas');c.width=ow;c.height=oh;const cx=c.getContext('2d'),img=cx.createImageData(ow,oh),o=img.data;
  const bc=(bandL+bandR)/2,bh=(bandR-bandL)/2;
  for(let ty=tTop;ty<=Math.ceil(tBot);ty++){
    const sy=sTop+(ty-tTop)/(tBot-tTop)*(sBot-sTop),syi=Math.min(h-1,Math.max(0,Math.round(sy)));
    const runs=sorFutamok(a,w,syi,0,w,gap);if(!runs.length)continue;
    const body=rows[ty].filter(r=>r[1]-r[0]>4*VS);if(!body.length)continue;
    if(runs.length>=2&&body.length>=2){
      const two=[...runs].sort((p,q)=>(q[1]-q[0])-(p[1]-p[0])).slice(0,2).sort((p,q)=>p[0]-q[0]);
      const legs=[...body].sort((p,q)=>(q[1]-q[0])-(p[1]-p[0])).slice(0,2).sort((p,q)=>p[0]-q[0]);
      for(let i=0;i<2;i++){
        const [s0,s1]=two[i],[b0,b1]=legs[i];
        const th=Math.max((b1-b0)*1.14,(s1-s0)*scale*.95)/2;
        futamRajz(a,w,h,sy,(s0+s1)/2,(s1-s0)/2,(b0+b1)/2,th,s0,s1,.5,o,ow,ty);
      }
    } else {
      const u=egyesit(body),r0=runs[0][0],r1=runs[runs.length-1][1];
      // Szűk soroknál a darab a testre simul, bő (pl. harang) szabásnál megtartja a szélességét.
      const th=Math.max((u[1]-u[0])*ease,(r1-r0)*scale*.8)/2;
      futamRajz(a,w,h,sy,(r0+r1)/2,(r1-r0)/2,(u[0]+u[1])/2,th,r0,r1,.5,o,ow,ty);
    }
  }
  cx.putImageData(img,0,0);
  arnyekolas(c);
  return kepbe(c);
}

// Több darab egy fotón (2-es csomag, felső + nadrág szett): üres oszlopok, majd üres sorok
// mentén szétválasztjuk, és csak a legnagyobb részt hajlítjuk rá.
function legnagyobbSzakasz(profil,hossz){
  const parts=[];let s=-1,sum=0;
  for(let i=0;i<=hossz;i++){const on=i<hossz&&profil[i]>0;if(on){if(s<0){s=i;sum=0;}sum+=profil[i];}else if(s>=0){parts.push({s,e:i,sum});s=-1;}}
  const big=parts.filter(p=>p.e-p.s>hossz*.15);
  return big.length<2?null:big.reduce((m,p)=>p.sum>m.sum?p:m);
}
function legnagyobbResz(cut){
  let c=cut.canvas;
  for(const irany of ['oszlop','sor']){
    const w=c.width,h=c.height,a=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
    const n=irany==='oszlop'?w:h,profil=new Uint32Array(n);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>40)profil[irany==='oszlop'?x:y]++;
    const best=legnagyobbSzakasz(profil,n);if(!best)continue;
    // A kiválasztott sáv másik irányú kiterjedése.
    let lo=Infinity,hi=-1;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const i=irany==='oszlop'?x:y;if(i<best.s||i>=best.e||a[(y*w+x)*4+3]<=40)continue;
      const j=irany==='oszlop'?y:x;if(j<lo)lo=j;if(j>hi)hi=j;
    }
    if(hi<lo)continue;
    const [sx,sy,sw,sh]=irany==='oszlop'?[best.s,lo,best.e-best.s,hi-lo+1]:[lo,best.s,hi-lo+1,best.e-best.s];
    const o=document.createElement('canvas');o.width=sw;o.height=sh;
    o.getContext('2d').drawImage(c,sx,sy,sw,sh,0,0,sw,sh);c=o;
  }
  return c===cut.canvas?cut:{...cut,canvas:c,w:c.width,h:c.height};
}
const viseletek=new Map(),viseletKesz=new Map();
function viseletKulcs(d){return d.kep+'|'+d.hely+'|'+(d.tipus||'');}
function viseletAllapot(d){const k=viseletKulcs(d);return viseletKesz.has(k)?viseletKesz.get(k):undefined;}
function viselet(d){
  if(!d||!d.kep||!['felso','kabat','dress','also'].includes(d.hely))return Promise.resolve(null);
  const key=viseletKulcs(d);
  if(viseletek.has(key))return viseletek.get(key);
  const task=termekKivagas(d.kep,d.hely).then(cut=>{
    if(!cut||!cut.canvas)return null;
    cut=legnagyobbResz(cut);
    try{return d.hely==='also'?alsoFelvetel(cut,d):felsoFelvetel(cut,d);}catch(e){console.warn('felvétel',e);return null;}
  }).catch(()=>null).then(r=>{viseletKesz.set(key,r||null);return r||null;});
  if(viseletek.size>=40){const old=viseletek.keys().next().value;const v=viseletKesz.get(old);if(v?.src)URL.revokeObjectURL(v.src);viseletek.delete(old);viseletKesz.delete(old);}
  viseletek.set(key,task);return task;
}
