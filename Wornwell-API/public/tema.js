const rendszerTema=window.matchMedia('(prefers-color-scheme: dark)');
function temaAlkalmaz(dark){
  document.documentElement.dataset.theme=dark?'dark':'light';
  document.getElementById('themeToggle')?.setAttribute('aria-pressed',String(dark));
}
function temaBetolt(){
  const saved=localStorage.getItem('ww-theme');
  temaAlkalmaz(saved==='dark'||(saved!=='light'&&rendszerTema.matches));
}
temaBetolt();
// Amíg az oldal adatai töltődnek, a tartalom rejtve marad, így nem ugrálnak be darabonként az elemek.
// A script.js oldal() függvénye veszi le; biztonsági okból legkésőbb 2,5 mp után magától is eltűnik.
document.documentElement.classList.add('toltes');
const toltesVege = setTimeout(() => document.documentElement.classList.remove('toltes'), 2500);
// Ha közben elnavigálunk, ne változzon a stílus a régi oldalon: az megszakítaná az oldalváltás animációját.
window.addEventListener('pageswap', () => clearTimeout(toltesVege));
rendszerTema.addEventListener('change',temaBetolt);
window.addEventListener('pageshow',temaBetolt);
window.addEventListener('storage',e=>{if(e.key==='ww-theme')temaBetolt();});

// Az aktuális oldal menüpontja kiemelve (a Set Deck a szettekhez, a termék és a kedvencek a bolthoz tartozik).
const MENU_CSOPORT={'/index.html':'/','/deck.html':'/szettek.html','/termek.html':'/bolt.html','/kedvencek.html':'/bolt.html'};
const menuPont=utvonal=>MENU_CSOPORT[utvonal]||utvonal;
function menuJelol(){
  const most=menuPont(location.pathname);
  for(const a of document.querySelectorAll('nav .menu a'))if(a.pathname===most){
    a.setAttribute('aria-current','page');
    // Keskeny kijelzőn a menü vízszintesen görgethető: az aktuális pont kerüljön középre, hogy látszódjon.
    const menu=a.parentElement;
    if(menu.scrollWidth>menu.clientWidth)menu.scrollLeft+=a.getBoundingClientRect().left-menu.getBoundingClientRect().left-(menu.clientWidth-a.offsetWidth)/2;
  }
}

// Oldalváltás a menüben: sima, egyirányú átúszás (a stílusa a style.css „Oldalváltás” részében).
// A menü sorrendje adja az irányt: jobbra lépve balra úszik ki a régi oldal, visszalépve fordítva.
{
  const SORREND=['/','/naptar.html','/szettek.html','/baratok.html','/bolt.html'];
  const hely=url=>SORREND.indexOf(menuPont(new URL(url,location.href).pathname));
  const tipusok=(honnan,hova)=>{const a=hely(honnan),b=hely(hova);return b>=0&&a>=0&&b<a?['oldal','vissza']:['oldal'];};
  window.addEventListener('pageswap',e=>{
    if(!e.viewTransition||!e.activation?.entry)return;
    for(const t of tipusok(location.href,e.activation.entry.url))e.viewTransition.types.add(t);
  });
  window.addEventListener('pagereveal',e=>{
    if(!e.viewTransition)return;
    const elozo=window.navigation?.activation?.from?.url;
    if(!elozo)return;
    menuJelol();
    const t=tipusok(elozo,location.href);
    for(const x of t)e.viewTransition.types.add(x);
    // Az új tartalom a menü irányából úszik be (a :root.toltes stílus használja).
    document.documentElement.style.setProperty('--be-irany',t.includes('vissza')?-1:1);
  });
}
