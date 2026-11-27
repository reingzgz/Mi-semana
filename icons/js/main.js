'use strict';
// ---------- render ----------
const VIEWS={hoy:vHoy,semana:vSemana,entreno:vEntreno,balance:vBalance,ajustes:vAjustes};
function render(top){
  NOW=madridNow();TODAY=NOW.key;
  document.documentElement.dataset.theme=S.settings.theme;
  $('meta[name=theme-color]').content=S.settings.theme==='dark'?'#0e0f11':'#f7f7f8';
  const y=window.scrollY,v=$('#view');
  // conserva <details> abiertos en Ajustes
  const open=[...v.querySelectorAll('details')].map(d=>d.open);
  v.innerHTML=VIEWS[ui.tab]();
  if(ui.tab==='ajustes'&&open.length){[...v.querySelectorAll('details')].forEach((d,i)=>{if(open[i]!==undefined)d.open=open[i]})}
  document.querySelectorAll('nav.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===ui.tab));
  if(top){v.classList.remove('view');void v.offsetWidth;v.classList.add('view');window.scrollTo(0,0)}else window.scrollTo(0,y);
  if(ui.tab==='semana'&&ui.scrollNow){ui.scrollNow=false;requestAnimationFrame(()=>{const n=$('#nowline')||$('#dv');if(n){const r=n.getBoundingClientRect();window.scrollTo({top:window.scrollY+r.top-220})}})}
}
// reloj: refresca la pantalla al cambiar de franja (sin interrumpir si escribes)
let lastSlot=nowSlot(),lastDay=TODAY;
setInterval(()=>{if(!S)return;NOW=madridNow();const c=$('#clock');if(c)c.textContent=hm(NOW.min);
  const busy=$('#sheet').classList.contains('open')||['INPUT','TEXTAREA','SELECT'].includes((document.activeElement||{}).tagName)||DRAG;
  if((nowSlot()!==lastSlot||NOW.key!==lastDay)&&!busy){lastSlot=nowSlot();lastDay=NOW.key;render()}},20000);

// ---------- arranque ----------
(async function boot(){
  let res={data:null,migrated:false};
  try{res=await Store.init()}catch(e){console.warn(e)}
  S=res.data?migrate(res.data):null;
  if(!S)buildDemo();
  S.schemaVersion=SCHEMA;
  TODAY=NOW.key;ensureWeek(weekStart(TODAY));save();
  ui.wk=weekStart(TODAY);ui.day=dow(TODAY);ui.balWk=weekStart(TODAY);
  const qt=new URLSearchParams(location.search).get('tab');if(qt&&VIEWS[qt])ui.tab=qt;
  render(true);
  if(res.migrated)toast('✓ Datos de la versión anterior migrados a IndexedDB');
  registerSW();
  if(isStandalone())Store.persist();
  refreshStorageInfo();
})();
