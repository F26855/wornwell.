const rendszerTema=window.matchMedia('(prefers-color-scheme: dark)');
function temaAlkalmaz(dark){
  document.documentElement.dataset.theme=dark?'dark':'light';
  document.getElementById('themeToggle')?.setAttribute('aria-pressed',String(dark));
}
function temaBetolt(){
  let saved;
  try {saved=localStorage.getItem('ww-theme');} catch {}
  temaAlkalmaz(saved==='dark'||(saved!=='light'&&rendszerTema.matches));
}
temaBetolt();
rendszerTema.addEventListener('change',temaBetolt);
window.addEventListener('pageshow',temaBetolt);
window.addEventListener('storage',e=>{if(e.key==='ww-theme')temaBetolt();});
