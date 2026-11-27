'use strict';
/* =====================================================================
   AJUSTE DIARIO
   Cada día rellenas: a qué hora te acostaste y te levantaste, cómo te
   encuentras, a qué hora llegas a casa y si vas a buscar a tu novia.
   Con eso se recoloca el resto del día:
     llegada (comer/descansar) → ir a buscarla (fijo) → postura y cena
     → ejercicio → estudio → casa → lectura → investigación
   respetando: no entrenar justo después de comer ni en las 2 h antes de
   dormir, estudio en bloques (2 h, 1,5 h o, si no cabe, 1 h) y el sueño.
   Si has dormido mal, la sesión se aligera o se cambia por descanso activo.
   ===================================================================== */
const toMin=t=>{if(!t)return null;const[h,m]=String(t).split(':').map(Number);return h*60+(m||0)};
const ceilSlot=t=>clamp(Math.ceil((toMin(t)-SLOT0)/30),0,NS);
const fMin=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h&&r?`${h} h ${r} min`:h?`${h} h`:`${r} min`};
function sleepFromTimes(bed,wake){const b=toMin(bed),w=toMin(wake);if(b==null||w==null)return null;return Math.round(((w-b+1440)%1440)/60*4)/4}
const isExercise=c=>c.c==='cuerpo'&&['fuerza','natacion','cardio'].includes(c.s);

// tareas del día que se pueden recolocar (se guardan la primera vez, para no perderlas al reajustar varias veces)
function collectDayTasks(wk,d,from,to){
  const P=S.weeks[wk].plan[d],R=S.weeks[wk].real[d],map=new Map();
  for(let i=from;i<to;i++){const c=P[i];if(!c||c.fx||c.pin||R[i])continue;
    if(c.c==='comidas'||c.s==='postura'||c.c==='libre')continue; // se vuelven a colocar aparte
    if(!map.has(c.id))map.set(c.id,{id:c.id,c:c.c,s:c.s,t:c.t,k:c.k||null,g:c.g||null,len:0,min:0});
    const t=map.get(c.id);t.len++;t.min+=c.m||30}
  return[...map.values()];
}
function upsertPickupBlock(k,ci){
  const id='pick-'+k;S.blocks=S.blocks.filter(b=>b.id!==id);
  if(ci.pickup&&ci.pickup.on){const p=ci.pickup;S.blocks.push({id,name:S.settings.daily.pickupLabel||'Ir a buscar a mi novia',date:k,allDay:false,start:p.start,end:p.end,auto:true})}
}

function replanDay(k){
  const dd=S.daily[k]||{},ci=dd.checkin;if(!ci||!ci.arrive)return null;
  const wk=weekStart(k),d=dow(k);if(!(S.weeks[wk]&&S.weeks[wk].gen))generatePlan(wk);
  const w=S.weeks[wk],P=w.plan,R=w.real[d],sc=S.settings.schedule,cfg=S.settings.daily;
  const slp=clamp(t2s(sc.sleep),0,NS),arr=ceilSlot(ci.arrive);
  const start=Math.max(arr,k===TODAY?Math.max(0,nowSlot()):0);
  // desde el final del trabajo: lo planificado entre la salida del trabajo y la llegada no se ha hecho y se recoloca
  let lastWork=-1;P[d].forEach((c,i)=>{if(c&&c.c==='trabajo'&&i<arr)lastWork=i});
  const from=Math.min(arr,lastWork>=0?lastWork+1:arr);
  if(!ci.base||ci.baseFrom>from){ci.base=collectDayTasks(wk,d,from,slp);ci.baseFrom=from}
  const notes=[],tips=[];
  // 1 · liberar el resto del día (lo registrado, lo fijado y el sueño no se tocan)
  for(let i=from;i<slp;i++){const c=P[d][i];if(R[i])continue;if(c&&c.pin)continue;
    if(c&&c.fx&&c.c!=='trabajo'&&!(c.c==='compromiso'&&String(c.id).startsWith('pick-')))continue;
    if(c&&c.c==='trabajo'&&i<arr)continue;
    P[d][i]=null}
  // de la salida del trabajo a la llegada: trayecto / fuera de casa
  {let id=null;for(let i=from;i<arr;i++)if(!P[d][i]&&!R[i]){id=id||uid();P[d][i]={c:'comidas',s:'comidas',t:'Trayecto / fuera de casa',id,m:30,day:1}}}
  const free=(i,len)=>{if(i<0||i+len>NS)return false;for(let q=0;q<len;q++)if(P[d][i+q])return false;return true};
  const put=(i,len,o,total)=>{const id=o.id||uid();let rem=total??len*30;for(let q=0;q<len;q++){const m=Math.min(30,Math.max(rem,0));rem-=30;P[d][i+q]={c:o.c,s:o.s||o.c,t:o.t,k:o.k||null,g:o.g||null,fx:!!o.fx,id,m:m||30,day:1}}return id};
  const find=(len,o={})=>findRun(P,d,len,{from:start,to:slp,...o});
  const valid=(i,len,o)=>findRun(P,d,len,{...o,from:i,to:i+len})===i;
  // puntuación de huecos: suma de cuadrados de los tramos libres (premia dejar tramos largos)
  const longestAfter=(i,len)=>{let s=0,c=0;for(let q=start;q<=slp;q++){if(q===slp||P[d][q]||(q>=i&&q<i+len)){s+=c*c;c=0}else c++}return s};
  const runLen=(i,len)=>{let a=i,z=i+len;while(a>start&&!P[d][a-1])a--;while(z<slp&&!P[d][z])z++;return z-a};
  // ejercicio: la posición que deja el hueco seguido más largo (para estudiar); a igualdad, la más temprana
  const findRoomy=(len,o)=>{let best=-1,sc=-1;for(let i=start;i+len<=(o.to??slp);i++){if(!valid(i,len,o))continue;const s=longestAfter(i,len);if(s>sc){sc=s;best=i}}return best};
  // tareas cortas: el hueco más ajustado, para no trocear los grandes
  const findTight=(len,o)=>{let best=-1,sc=1e9;for(let i=start;i+len<=(o.to??slp);i++){if(!valid(i,len,o))continue;const s=runLen(i,len);if(s<sc){sc=s;best=i}}return best};
  // 2 · ir a buscar a la novia (fijo)
  upsertPickupBlock(k,ci);
  if(ci.pickup&&ci.pickup.on){const a=clamp(t2s(ci.pickup.start),0,NS),z=clamp(t2s(ci.pickup.end),0,NS);
    for(let i=a;i<z;i++)if(!R[i])P[d][i]={c:'compromiso',s:'compromiso',t:cfg.pickupLabel||'Ir a buscar a mi novia',fx:true,id:'pick-'+k+'_'+d,m:30}}
  // 3 · llegada: comer y descansar 30 min
  if(cfg.eatOnArrival&&arr>=start&&free(arr,1))put(arr,1,{c:'comidas',s:'comidas',t:'Llegada: comer y descansar'});
  // 4 · postura + desconexión antes de dormir (nunca se recorta)
  {let i=free(slp-1,1)?slp-1:find(1,{pref:slp-1});if(i>=0)put(i,1,{c:'cuerpo',s:'postura',t:'Postura + desconexión',g:'post'+d},S.settings.goals.postureMin)}
  // 5 · cena
  {const has=P[d].some((c,i)=>i>=start&&c&&c.c==='comidas'&&/cena/i.test(c.t));
    if(!has&&slp>t2s('20:00')){const i=findRun(P,d,1,{from:Math.max(start,t2s('20:00')),to:slp-1,pref:t2s('21:00')});if(i>=0)put(i,1,{c:'comidas',s:'comidas',t:'Cena'})}}
  const base=(ci.base||[]).filter(t=>!R.some((r,i)=>r&&P[d][i]&&P[d][i].id===t.id));
  // lectura reservada primero (en papel, justo antes de la postura) para que no la ocupe otra cosa
  for(const t of base.filter(t=>t.c==='lectura')){let i=free(slp-2,1)?slp-2:find(1,{pref:slp-2});if(i>=0)put(i,1,t,t.min);else notes.push('Lectura: hoy no cabe; lee 10 min en la cama.')}
  // 6 · ejercicio (según cómo has dormido)
  const adv=recoveryAdvice(k),rd=readiness(k),h=(dd.sleep||{}).h;
  const light=!!adv||(rd!=null&&rd<55);
  for(const t of base.filter(isExercise)){
    if(adv&&adv.level==='Descanso'&&t.s==='fuerza'){
      const i=find(1,{to:slp-2,avoidMeal:true,pref:start});
      if(i>=0)put(i,1,{c:'cuerpo',s:'cardio',t:'Descanso activo: paseo 30′ + movilidad'});
      notes.push(`${t.t}: hoy mejor descanso (${adv.reasons.join(', ')}). La sesión pasa a otro día de la semana.`);continue}
    const lab=t.t+(light&&t.s==='fuerza'?' · ligera':'');
    let i=findRoomy(t.len,{to:slp-4,avoidMeal:true});
    if(i>=0){put(i,t.len,{...t,t:lab},t.min);if(light&&t.s==='fuerza')notes.push(`${t.t}: versión ligera (mitad de series, RIR 3) porque ${adv?adv.reasons.join(', '):'tu preparación es baja ('+rd+')'}.`);continue}
    i=find(1,{to:slp-4,avoidMeal:true,pref:start});
    if(i>=0&&t.s==='fuerza'){put(i,1,{...t,t:t.t+' · exprés 30′'},30);notes.push(`${t.t}: solo cabe una versión exprés de 30 min (los 3 primeros ejercicios).`);continue}
    notes.push(`No cabe hoy: ${t.t}. Pásalo a mañana o al fin de semana.`);
  }
  // 7 · estudio en bloques (2 h → 1,5 h → 1 h)
  const studiedToday=R.reduce((a,r)=>a+(r&&r.c==='estudio'?r.m:0),0);
  let need=Math.max(0,(ci.base||[]).filter(t=>t.c==='estudio').reduce((a,t)=>a+t.min,0)-studiedToday);const wanted=need;
  const sTo=Math.min(slp-2,t2s('22:00'));
  let placed=0;
  const studyBlock=(lab)=>{for(const len of[4,3,2]){if(len*30>need+30&&len>2)continue;const i=find(len,{to:sTo,noAdj:'estudio',pref:start});
      if(i>=0){put(i,len,{c:'estudio',s:'mecanica',t:lab},len*30);need-=len*30;placed+=len*30;return true}}return false};
  while(need>=60&&studyBlock('Mecánica'));
  if(wanted&&placed<wanted)notes.push(`Mecánica: hoy caben ${fH(placed)} de ${fH(wanted)}. Recupera ${fH(wanted-placed)} mañana o el fin de semana.`);
  // 8 · casa (rellena los huecos pequeños)
  for(const t of base.filter(t=>t.c==='casa')){
    let i=findTight(t.len,{to:slp-1});
    if(i>=0){put(i,t.len,t,t.min);continue}
    if(t.len>2){i=findTight(2,{to:slp-1});if(i>=0){put(i,2,{...t,t:t.t+' (versión 1 h)'},60);notes.push(`${t.t}: versión corta de 1 h.`);continue}}
    notes.push(`No cabe hoy: ${t.t}.`)}
  // estudio extra si vas por detrás y queda un hueco de 1 h
  const sp=studyProgress(addDays(k,1));
  if(sp.diff<-60&&!light&&placed>=wanted){need=60;if(studyBlock('Mecánica (extra)'))tips.push(`Vas ${fH(-sp.diff)} por detrás en Mecánica: he añadido 1 h extra en un hueco libre.`)}
  // 10 · investigación (lo primero que se recorta)
  for(const t of base.filter(t=>t.c==='investigacion')){const i=find(t.len,{to:Math.min(slp-2,t2s('22:00')),pref:start});if(i>=0)put(i,t.len,t,t.min);else notes.push(`Recortado hoy: ${t.t}.`)}
  // 11 · resumen y consejos de sueño
  const freeSlots=P[d].slice(start,slp).filter(c=>!c).length;
  const pick=ci.pickup&&ci.pickup.on?toMin(ci.pickup.end)-toMin(ci.pickup.start):0;
  const useful=Math.max(0,(slp-start)*30-pick);
  const head=`Llegas a las ${ci.arrive}. Hasta dormir (${sc.sleep}) tienes ${fMin(useful)} útiles${pick?`, sin contar el rato de ir a buscar a tu novia (${fMin(pick)})`:''}${freeSlots?`; quedan ${fMin(freeSlots*30)} libres`:''}.`;
  if(h!=null&&h<6.5)tips.push(`Has dormido ${fNum(h)} h: hoy intenta acostarte 30 min antes (a las ${hm(toMin(sc.sleep)-30)}) y deja el móvil fuera del dormitorio.`);
  else if(h!=null&&h>=7.5&&P[d].some((c,i)=>i>=start&&c&&c.day&&isExercise(c)))tips.push(`Has dormido ${fNum(h)} h: buen día para apretar en el entreno.`);
  if(ci.wake&&Math.abs(toMin(ci.wake)-toMin(sc.wake))>=45)tips.push(`Te has levantado a las ${ci.wake}: mantener las ${sc.wake} todos los días (también el fin de semana) regula mejor el sueño.`);
  if(ci.pickup&&ci.pickup.on)tips.push('Aprovecha el trayecto para escuchar un audio de Mecánica o un podcast.');
  ci.notes=[head,...notes,...tips];ci.at=Date.now();
  return ci.notes;
}

// ---------- UI ----------
function dayCard(){
  const ci=(S.daily[TODAY]||{}).checkin,s=(S.daily[TODAY]||{}).sleep||{},sc=S.settings.schedule;
  const afterWork=NOW.min>=toMin(sc.workEnd);
  if(!ci||!ci.arrive){
    const sleepOk=s.h!=null;
    return`<div class="card daycard"><div class="card-h"><div><h3>Ajusta tu día</h3><span class="small muted">${afterWork?'¿Ya has llegado a casa? Te recoloco la tarde.':'Dime cómo has dormido y, al llegar a casa, a qué hora llegas.'}</span></div></div>
      <div class="steps"><span class="${sleepOk?'ok':''}">${sleepOk?'✓':'1'} Sueño</span><span>2 Llegada a casa</span><span>3 ¿Ir a buscarla?</span></div>
      <button class="btn pri block" data-a="checkinSheet" style="margin-top:12px">${afterWork||sleepOk?'Ajustar mi día':'Empezar'}</button></div>`}
  const p=ci.pickup&&ci.pickup.on?`${ci.pickup.start}–${ci.pickup.end}`:'No';
  return`<div class="card daycard"><div class="card-h"><h3>Tu día, reajustado</h3><button class="btn sm" data-a="checkinSheet">Cambiar</button></div>
    <div class="mchips"><div class="mchip"><span>Sueño</span><b class="num">${s.h!=null?fNum(s.h)+' <small>h</small>':'–'}</b></div><div class="mchip"><span>Llegada</span><b class="num">${ci.arrive}</b></div><div class="mchip"><span>Novia</span><b class="num" style="font-size:${p==='No'?17:14}px">${p}</b></div></div>
    ${(ci.notes||[]).length?`<ul class="gd-l" style="margin-top:12px">${ci.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:''}</div>`;
}
function checkinSheet(){
  const dd=S.daily[TODAY]||{},ci=dd.checkin||{},s=dd.sleep||{},sc=S.settings.schedule,cfg=S.settings.daily;
  const nowT=hm(Math.round(NOW.min/5)*5),defArr=ci.arrive||(NOW.min>=toMin(sc.workEnd)?nowT:hm(toMin(sc.workEnd)+30));
  const pk=ci.pickup||{on:null,start:cfg.pickupStart,end:cfg.pickupEnd};
  window._ci={pickup:pk.on,q:s.q,e:s.e};
  const seg=(k,v)=>`<div class="seg acc" data-ci="${k}">${[1,2,3,4,5].map(x=>`<button class="${v===x?'on':''}" data-a="ciSeg" data-k="${k}" data-v="${x}">${x}</button>`).join('')}</div>`;
  sheet(`<h3>Ajustar mi día</h3><p class="small muted" style="margin:4px 0 0">Con esto recoloco lo que queda de hoy: ejercicio, estudio, casa y lectura.</p>
    <h4>1 · Sueño</h4><div class="grid2"><div><label class="f">Me acosté a las</label><input type="time" id="ciBed" value="${ci.bed||sc.sleep}"></div><div><label class="f">Me levanté a las</label><input type="time" id="ciWake" value="${ci.wake||sc.wake}"></div></div>
    <label class="f">Calidad del sueño <span class="dim">(1 mala → 5 genial)</span></label>${seg('q',s.q)}
    <label class="f">Energía ahora <span class="dim">(1 agotado → 5 a tope)</span></label>${seg('e',s.e)}
    <h4>2 · Llegada a casa</h4><div class="row"><input type="time" id="ciArr" value="${defArr}"><button class="btn" data-a="ciNow">Acabo de llegar</button></div>
    <h4>3 · ¿${esc(cfg.pickupLabel||'Ir a buscar a mi novia')} hoy?</h4>
    <div class="seg" id="ciPick"><button class="${pk.on===true?'on':''}" data-a="ciPick" data-v="1">Sí</button><button class="${pk.on===false?'on':''}" data-a="ciPick" data-v="0">No</button></div>
    <div class="grid2" id="ciPickT" ${pk.on===true?'':'hidden'}><div><label class="f">Salgo a las</label><input type="time" id="ciPs" value="${pk.start||cfg.pickupStart}"></div><div><label class="f">Vuelvo a las</label><input type="time" id="ciPe" value="${pk.end||cfg.pickupEnd}"></div></div>
    <button class="btn pri block" data-a="saveCheckin" style="margin-top:16px;min-height:50px">Reajustar mi día</button>
    <button class="btn ghost block" data-a="saveSleepOnly" style="margin-top:6px">Solo guardar el sueño (aún no he llegado)</button>`);
}
function saveSleepPart(){
  const dd=S.daily[TODAY]=S.daily[TODAY]||{};dd.checkin=dd.checkin||{};const ci=dd.checkin;
  ci.bed=$('#ciBed').value||null;ci.wake=$('#ciWake').value||null;
  dd.sleep=dd.sleep||{};const h=sleepFromTimes(ci.bed,ci.wake);if(h!=null)dd.sleep.h=h;
  if(window._ci.q)dd.sleep.q=window._ci.q;if(window._ci.e)dd.sleep.e=window._ci.e;if(!dd.sleep.so)dd.sleep.so=2;
  return dd;
}
Object.assign(A,{
  checkinSheet,
  ciSeg(el){window._ci[el.dataset.k]=+el.dataset.v;el.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===el))},
  ciNow(){$('#ciArr').value=hm(NOW.min)},
  ciPick(el){window._ci.pickup=el.dataset.v==='1';$('#ciPick').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===el));$('#ciPickT').hidden=!window._ci.pickup},
  saveSleepOnly(){saveSleepPart();save();closeSheet();toast('Sueño guardado. Al llegar a casa, completa la llegada.');render()},
  saveCheckin(){
    const arr=$('#ciArr').value;if(!arr){toast('Indica a qué hora llegas a casa');return}
    if(window._ci.pickup==null){toast('Dime si hoy vas a buscar a tu novia');return}
    const dd=saveSleepPart(),ci=dd.checkin;ci.arrive=arr;
    ci.pickup={on:!!window._ci.pickup,start:$('#ciPs').value||S.settings.daily.pickupStart,end:$('#ciPe').value||S.settings.daily.pickupEnd};
    if(ci.pickup.on&&toMin(ci.pickup.end)<=toMin(ci.pickup.start)){toast('La vuelta debe ser después de la salida');return}
    replanDay(TODAY);save();closeSheet();toast('Día reajustado');render();
  }
});
