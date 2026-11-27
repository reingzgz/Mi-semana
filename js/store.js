'use strict';
/* =====================================================================
   ALMACENAMIENTO · IndexedDB (principal) con respaldo en localStorage
   - Base de datos "mi-semana" (versión 1)
     · store "state"     → clave "main": el documento completo de la app
     · store "snapshots" → clave "YYYY-MM-DD": copia automática diaria (se guardan 7)
   - Migración: si IndexedDB está vacío y existe la clave de la Fase 1 en
     localStorage ("miSemana.data"), se importa y se guarda como "miSemana.legacy".
   - Guardado con debounce (250 ms) y volcado inmediato al ocultar la página.
   ===================================================================== */
const Store=(()=>{
  const DB_NAME='mi-semana',DB_VER=1,LS_KEY='miSemana.data',LS_LEGACY='miSemana.legacy',KEEP_SNAPSHOTS=7;
  let db=null,mode='idb',timer=null,pending=null,lastSnap=null,failed=false;
  const reqP=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
  const txDone=t=>new Promise((res,rej)=>{t.oncomplete=()=>res();t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||new Error('abort'))});
  function openDB(){
    return new Promise((res,rej)=>{
      if(!('indexedDB' in window)||!indexedDB)return rej(new Error('IndexedDB no disponible'));
      const r=indexedDB.open(DB_NAME,DB_VER);
      r.onupgradeneeded=()=>{const d=r.result;
        if(!d.objectStoreNames.contains('state'))d.createObjectStore('state');
        if(!d.objectStoreNames.contains('snapshots'))d.createObjectStore('snapshots')};
      r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>d.close();res(d)};
      r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('IndexedDB bloqueado por otra pestaña'));
    });
  }
  const get=(store,key)=>reqP(db.transaction(store,'readonly').objectStore(store).get(key));
  const put=(store,key,val)=>{const t=db.transaction(store,'readwrite');t.objectStore(store).put(val,key);return txDone(t)};
  const lsRead=()=>{try{const raw=localStorage.getItem(LS_KEY);return raw?JSON.parse(raw):null}catch(e){return null}};

  async function init(){
    let migrated=false,data=null;
    try{
      db=await openDB();mode='idb';
      data=await get('state','main');
      if(!data){
        const legacy=lsRead();
        if(legacy){data=legacy;await put('state','main',legacy);migrated=true;
          try{localStorage.setItem(LS_LEGACY,localStorage.getItem(LS_KEY));localStorage.removeItem(LS_KEY)}catch(e){}}
      }
      const keys=await reqP(db.transaction('snapshots','readonly').objectStore('snapshots').getAllKeys());
      lastSnap=keys.sort().pop()||null;
    }catch(e){
      console.warn('IndexedDB no disponible, se usa localStorage:',e);
      mode='ls';db=null;data=lsRead();
    }
    return{data,migrated,mode};
  }
  async function flush(){
    clearTimeout(timer);timer=null;if(!pending)return;
    const state=pending;pending=null;
    if(mode==='idb'&&db){
      try{
        await put('state','main',state);
        const today=state.__today||null;
        if(today&&today!==lastSnap){await put('snapshots',today,state);lastSnap=today;await prune()}
        failed=false;return;
      }catch(e){console.warn('Fallo al guardar en IndexedDB',e);if(!failed){failed=true;typeof toast==='function'&&toast('No se pudo guardar en IndexedDB: se usa localStorage')}mode='ls'}
    }
    try{localStorage.setItem(LS_KEY,JSON.stringify(state))}catch(e){console.warn(e);typeof toast==='function'&&toast('No se pudo guardar (¿almacenamiento lleno?)')}
  }
  async function prune(){
    const keys=(await reqP(db.transaction('snapshots','readonly').objectStore('snapshots').getAllKeys())).sort();
    if(keys.length<=KEEP_SNAPSHOTS)return;
    const t=db.transaction('snapshots','readwrite');const st=t.objectStore('snapshots');
    keys.slice(0,keys.length-KEEP_SNAPSHOTS).forEach(k=>st.delete(k));await txDone(t);
  }
  function save(state,today){
    // structuredClone desacopla la copia del estado vivo mientras espera el debounce
    try{pending=structuredClone(state)}catch(e){pending=JSON.parse(JSON.stringify(state))}
    pending.__today=today;delete state.__today;
    clearTimeout(timer);timer=setTimeout(flush,250);
  }
  async function snapshots(){if(mode!=='idb'||!db)return[];return(await reqP(db.transaction('snapshots','readonly').objectStore('snapshots').getAllKeys())).sort().reverse()}
  async function getSnapshot(k){if(!db)return null;const s=await get('snapshots',k);if(s)delete s.__today;return s}
  async function info(){
    const o={mode,persisted:null,usage:null,quota:null};
    try{if(navigator.storage&&navigator.storage.persisted)o.persisted=await navigator.storage.persisted()}catch(e){}
    try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();o.usage=e.usage;o.quota=e.quota}}catch(e){}
    return o;
  }
  async function persist(){try{if(navigator.storage&&navigator.storage.persist)return await navigator.storage.persist()}catch(e){}return false}
  async function wipe(){pending=null;clearTimeout(timer);if(db){const t=db.transaction(['state','snapshots'],'readwrite');t.objectStore('state').clear();t.objectStore('snapshots').clear();await txDone(t);lastSnap=null}try{localStorage.removeItem(LS_KEY)}catch(e){}}
  // vuelca lo pendiente si la app pasa a segundo plano o se cierra
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
  window.addEventListener('pagehide',()=>{flush()});
  return{init,save,flush,snapshots,getSnapshot,info,persist,wipe,get mode(){return mode}};
})();
