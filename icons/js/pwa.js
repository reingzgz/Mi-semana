'use strict';
/* =====================================================================
   PWA · service worker, instalación, actualizaciones y copias automáticas
   ===================================================================== */
const PWA={deferred:null,waiting:null,swActive:false,info:null,snaps:[]};
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const fBytes=b=>b==null?'–':b<1024*1024?fNum(b/1024,0)+' KB':fNum(b/1048576,1)+' MB';

window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();PWA.deferred=e;if(S&&ui.tab==='ajustes')render()});
window.addEventListener('appinstalled',()=>{PWA.deferred=null;toast('App instalada');if(S&&ui.tab==='ajustes')render()});

function registerSW(){
  if(!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol))return; // con doble clic (file://) no hay SW
  navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(reg=>{
    PWA.swActive=!!navigator.serviceWorker.controller;
    const track=w=>{if(!w)return;w.addEventListener('statechange',()=>{
      if(w.state==='installed'){if(navigator.serviceWorker.controller){PWA.waiting=w;showUpdate()}else toast('✓ Lista para usar sin conexión')}
      if(w.state==='activated')PWA.swActive=true})};
    if(reg.waiting&&navigator.serviceWorker.controller){PWA.waiting=reg.waiting;showUpdate()}
    reg.addEventListener('updatefound',()=>track(reg.installing));
    // busca actualizaciones al volver a la app y cada hora
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{})});
    setInterval(()=>reg.update().catch(()=>{}),3600e3);
  }).catch(e=>console.warn('Service worker no registrado:',e));
  const hadController=!!navigator.serviceWorker.controller;let reloading=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading||!hadController)return;reloading=true;Store.flush().finally(()=>location.reload())});
}
function showUpdate(){
  let b=$('#update');if(!b){b=document.createElement('div');b.id='update';document.body.appendChild(b)}
  b.innerHTML=`<span>Nueva versión disponible</span><button class="btn sm pri" data-a="applyUpdate">Actualizar</button><button class="ib" data-a="dismissUpdate" aria-label="Más tarde" style="min-width:36px;min-height:36px">✕</button>`;
}
async function refreshStorageInfo(){
  try{PWA.info=await Store.info();PWA.snaps=await Store.snapshots()}catch(e){}
  if(S&&ui.tab==='ajustes')render();
}
function appCard(){
  const inf=PWA.info||{},st=isStandalone();
  let inst;
  if(st)inst='<span class="pill ok">✓ Instalada</span>';
  else if(PWA.deferred)inst='<button class="btn sm pri" data-a="install">Instalar</button>';
  else inst='<span class="pill">En el navegador</span>';
  const how=st?'':isIOS()
    ?'<p class="small muted">En iPhone: abre esta página en <b>Safari</b> → botón <b>Compartir</b> (□↑) → <b>Añadir a pantalla de inicio</b>.</p>'
    :PWA.deferred?'':'<p class="small muted">En Android (Chrome): menú <b>⋮</b> → <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.</p>';
  const offline=location.protocol==='file:'?'<span class="pill warn">Abierta como archivo: sin modo offline</span>':PWA.swActive||navigator.serviceWorker&&navigator.serviceWorker.controller?'<span class="pill ok">✓ Funciona sin conexión</span>':'<span class="pill">Preparando modo offline…</span>';
  return`<details class="card" open><summary>App</summary>
    <div class="kv"><span>Instalación</span><span>${inst}</span></div>${how}
    <div class="kv"><span>Modo offline</span><span>${offline}</span></div>
    <div class="kv"><span>Almacenamiento</span><span>${inf.mode==='ls'||Store.mode==='ls'?'localStorage (respaldo)':'IndexedDB'}${inf.usage!=null?' · '+fBytes(inf.usage):''}</span></div>
    <div class="kv"><span>Persistente</span><span>${inf.persisted==null?'–':inf.persisted?'Sí':'No (el navegador podría borrarlo si falta espacio)'}</span></div>
    ${inf.persisted===false?'<button class="btn sm" data-a="askPersist" style="margin-top:6px">Pedir almacenamiento persistente</button>':''}
    <h4>Copias automáticas (una al día, últimos 7 días)</h4>
    ${PWA.snaps.length?PWA.snaps.map(k=>`<div class="kv"><span>${fDate(k)}${k===TODAY?' · hoy':''}</span><button class="btn sm ghost" data-a="restoreSnap" data-k="${k}">Restaurar</button></div>`).join(''):'<p class="small muted" style="margin:0">Aún no hay copias automáticas.</p>'}
    <p class="tiny dim" style="margin:8px 0 0">Las copias automáticas viven en este dispositivo. Exporta el JSON de vez en cuando para tener una copia fuera.</p></details>`;
}
Object.assign(A,{
  install:async()=>{if(!PWA.deferred)return;PWA.deferred.prompt();try{await PWA.deferred.userChoice}catch(e){}PWA.deferred=null;render()},
  applyUpdate:()=>{if(PWA.waiting)PWA.waiting.postMessage({type:'SKIP_WAITING'});else location.reload()},
  dismissUpdate:()=>{const b=$('#update');b&&b.remove()},
  askPersist:async()=>{const ok=await Store.persist();toast(ok?'✓ Almacenamiento persistente':'El navegador no lo ha concedido (suele hacerlo al instalar la app)');refreshStorageInfo()},
  restoreSnap:el=>{const k=el.dataset.k;confirmSheet(`Se sustituyen tus datos actuales por la copia automática del ${fDate(k)}.`,'Restaurar',async()=>{
    const d=await Store.getSnapshot(k);if(!d){toast('No se encontró la copia');return}S=migrate(d);save();ui.wk=weekStart(TODAY);ui.balWk=weekStart(TODAY);render(true);toast('↺ Copia restaurada')})}
});
