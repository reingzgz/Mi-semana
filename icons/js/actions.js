'use strict';
// =====================================================================
//  ACCIONES
// =====================================================================
const A={
  tab(el){ui.tab=el.dataset.t;if(ui.tab==='semana')ui.scrollNow=true;render(true);if(ui.tab==='ajustes')refreshStorageInfo()},
  theme(){S.settings.theme=S.settings.theme==='dark'?'light':'dark';save();render()},
  setTheme(el){S.settings.theme=el.dataset.v;save();render()},
  closeSheet,
  confirmYes(){const f=window._confirmFn;closeSheet();f&&f()},
  scrollTo(el){const t=document.getElementById(el.dataset.id);t&&t.scrollIntoView({behavior:'smooth',block:'center'})},
  quickDone(el){const{wk,d,id}=el.dataset;logBlock(wk,+d,id,'done');save();toast('✓ Registrado');render()},
  openBlock(el){if(Date.now()-(ui.dragEnd||0)<400)return;openBlockSheet(el.dataset.wk,+el.dataset.d,el.dataset.id)},
  openSlot(el){const i=+el.dataset.i;if(i<0||i>=NS)return;openSlotSheet(el.dataset.wk,+el.dataset.d,i)},
  wgCol(el,ev){const r=el.getBoundingClientRect();const i=clamp(Math.floor((ev.clientY-r.top)/WGH),0,NS-1);const wk=el.dataset.wk,d=+el.dataset.d;
    const c=S.weeks[wk].plan[d][i];if(c)openBlockSheet(wk,d,c.id);else openSlotSheet(wk,d,i)},
  logDone(){const{wk,d,id}=window._blk;logBlock(wk,d,id,'done');save();closeSheet();toast('✓ Hecho como estaba planeado');render()},
  showOther(){$('#otherBox').hidden=!$('#otherBox').hidden},
  showPartial(){$('#partialBox').hidden=!$('#partialBox').hidden},
  logOther(el){const{wk,d,id}=window._blk;logBlock(wk,d,id,'other',{c:el.dataset.c,s:el.dataset.s});save();closeSheet();toast('↔ Registrado: '+subName(el.dataset.c,el.dataset.s));render()},
  logPartial(){const{wk,d,id}=window._blk;logBlock(wk,d,id,'partial',+$('#partialR').value);save();closeSheet();toast('◐ Registro parcial guardado');render()},
  logSkip(){const{wk,d,id}=window._blk;logBlock(wk,d,id,'skip');save();closeSheet();toast('Marcado como no hecho');render()},
  logClear(){const{wk,d,id}=window._blk;logBlock(wk,d,id,'clear');save();closeSheet();render()},
  pinBlock(){const{wk,d,id}=window._blk;const w=S.weeks[wk];const pin=!w.plan[d].find(c=>c&&c.id===id).pin;w.plan[d].forEach(c=>{if(c&&c.id===id)c.pin=pin});save();closeSheet();toast(pin?'Fijado: no se moverá al regenerar':'Desfijado');render()},
  delBlock(){const{wk,d,id}=window._blk;const w=S.weeks[wk];w.plan[d]=w.plan[d].map(c=>c&&c.id===id?null:c);save();closeSheet();toast('Bloque eliminado');render()},
  moveSheet,editSheet,
  doMove(){const{wk,d,id}=window._blk;if(moveBlock(wk,d,id,+$('#mvD').value,+$('#mvS').value)){save();closeSheet();toast('Movido y fijado ');ui.day=+$('#mvD').value||ui.day;render()}else toast('No cabe ahí: hay otro bloque')},
  doEdit(){const{wk,d,id}=window._blk;const w=S.weeks[wk];const idx=[];w.plan[d].forEach((c,i)=>{if(c&&c.id===id)idx.push(i)});const st=idx[0];const len=+$('#edL').value;const[c,s]=$('#edC').value.split('|');const t=$('#edT').value.trim()||subName(c,s);
    for(let i=st;i<st+len;i++){if(i>=NS){toast('No cabe: pasa de medianoche');return}const x=w.plan[d][i];if(x&&x.id!==id){toast('No cabe: choca con otro bloque');return}}
    idx.forEach(i=>w.plan[d][i]=null);for(let i=st;i<st+len;i++)w.plan[d][i]={c,s,t,pin:true,id,m:30};save();closeSheet();toast('Guardado y fijado ');render()},
  slotReal(el){const{wk,d,i}=window._slot;W(wk).real[d][i]={c:el.dataset.c,s:el.dataset.s,m:30};save();closeSheet();toast('Registrado');render()},
  slotRealClear(){const{wk,d,i}=window._slot;W(wk).real[d][i]=null;save();closeSheet();render()},
  slotPlan(){const{wk,d,i}=window._slot;const w=W(wk);const[c,s]=$('#nbC').value.split('|');const len=+$('#nbL').value;const t=$('#nbT').value.trim()||subName(c,s);
    for(let k=i;k<i+len;k++)if(k>=NS||w.plan[d][k]){toast('No cabe: reduce la duración');return}
    const id=uid();for(let k=i;k<i+len;k++)w.plan[d][k]={c,s,t,pin:true,id,m:30};if(!w.gen)w.gen=Date.now();save();closeSheet();toast('Añadido al plan ');render()},
  wkNav(el){ui.wk=addDays(ui.wk,7*+el.dataset.n);render()},
  balNav(el){ui.balWk=addDays(ui.balWk,7*+el.dataset.n);render()},
  mode(el){ui.mode=el.dataset.m;ui.scrollNow=ui.mode==='dia';render()},
  pickDay(el){ui.day=+el.dataset.d;if(el.dataset.sw)ui.mode='dia';render()},
  goNow(){ui.wk=weekStart(TODAY);ui.day=dow(TODAY);ui.scrollNow=true;render()},
  genPlan(){const w=S.weeks[ui.wk];const go=()=>{const n=generatePlan(ui.wk);save();render();toast(n.length?`Plan generado · ${n.length} aviso(s)`:'Generar generado: todo cabe')};
    if(w&&w.gen)confirmSheet('Se regenera la semana con tus objetivos. Se conservan los bloques fijados y todo lo registrado.','Regenerar',go);else go()},
  regenWeek(){ui.wk=ui.wk||weekStart(TODAY);generatePlan(weekStart(TODAY));save();toast('Plan de esta semana regenerado')},
  blocksSheet,
  toggleChk(el){el.classList.toggle('on')},
  addBlk(){const name=$('#bkN').value.trim()||'Compromiso',date=$('#bkD').value,all=$('#bkAll').classList.contains('on');if(!date){toast('Pon una fecha');return}
    const b={id:'b'+uid(),name,date,allDay:all};if(all)b.to=$('#bkTo').value&&$('#bkTo').value>=date?$('#bkTo').value:date;else{b.start=$('#bkS').value||'18:00';b.end=$('#bkE').value||'20:00';if(b.end<=b.start){toast('La hora de fin debe ser posterior');return}}
    S.blocks.push(b);regenAffected(b);save();closeSheet();toast('Bloqueo guardado y plan recolocado');render()},
  delBlk(el){const b=S.blocks.find(x=>x.id===el.dataset.id);S.blocks=S.blocks.filter(x=>x.id!==el.dataset.id);if(b)regenAffected(b);save();blocksSheet();render()},
  posture(el){const dd=S.daily[TODAY]=S.daily[TODAY]||{};dd.posture=dd.posture||POSTURE.map(()=>false);const i=+el.dataset.i;dd.posture[i]=!dd.posture[i];
    if(dd.posture.every(Boolean)){const wk=weekStart(TODAY),d=dow(TODAY);const b=dayBlocks(wk,d).find(x=>x.cell.s==='postura');if(b&&blockStatus(wk,d,b).k==='none')logBlock(wk,d,b.id,'done');toast('Postura completada')}
    save();render()},
  supp(el){const dd=S.daily[TODAY]=S.daily[TODAY]||{};dd.supps=dd.supps||{};dd.supps[el.dataset.id]=!dd.supps[el.dataset.id];save();render()},
  suppSheet,
  addSupp(){const n=$('#spN').value.trim();if(!n){toast('Escribe un nombre');return}S.settings.supplements.push({id:uid(),name:n,moment:$('#spM').value});save();closeSheet();toast('Suplemento añadido');render()},
  delSupp(el){S.settings.supplements=S.settings.supplements.filter(x=>x.id!==el.dataset.id);save();render()},
  saveSteps(){const v=+$('#stepsIn').value;const dd=S.daily[TODAY]=S.daily[TODAY]||{};dd.steps=v>0?Math.round(v):null;save();toast('Pasos guardados');render()},
  saveSleepH(){const v=parseFloat(String($('#sleepH').value).replace(',','.'));if(isNaN(v)){toast('Introduce las horas');return}const dd=S.daily[TODAY]=S.daily[TODAY]||{};dd.sleep=dd.sleep||{};dd.sleep.h=v;save();render()},
  sleepSeg(el){const dd=S.daily[TODAY]=S.daily[TODAY]||{};dd.sleep=dd.sleep||{};const hv=$('#sleepH');if(hv&&hv.value&&dd.sleep.h==null)dd.sleep.h=parseFloat(hv.value.replace(',','.'));dd.sleep[el.dataset.k]=+el.dataset.v;save();render()},
  savePage(){const bk=bookFor(ym(TODAY));const v=+$('#pageIn').value;if(!bk||!v){toast('Introduce la página');return}const dd=S.daily[TODAY]=S.daily[TODAY]||{};const delta=Math.max(0,Math.min(bk.pages,v)-bk.current);
    dd.pages=(+dd.pages||0)+delta;bk.current=Math.min(bk.pages,v);if(bk.current>=bk.pages){bk.finished=TODAY;toast('¡Libro terminado!')}else toast(`+${delta} páginas`);save();render()},
  bookSheet,booksYear,
  saveBook(){const t=$('#bkTi').value.trim(),p=+$('#bkPg').value,c=+$('#bkCu').value||0;if(!t||!p){toast('Título y páginas');return}
    let bk=bookFor(ym(TODAY));if(!bk){bk={id:uid(),month:ym(TODAY),started:TODAY,finished:null};S.books.push(bk)}Object.assign(bk,{title:t,pages:p,current:Math.min(c,p),finished:c>=p?TODAY:null});save();closeSheet();render()},
  goTrain(el){const k=el.dataset.k;ui.session=S.routine[k]?k:'cardio';ui.tab='entreno';render(true)},
  pickSession(el){ui.session=el.dataset.k;render()},
  toggleEx(el){const id=el.dataset.id;ui.openEx[id]=!ui.openEx[id];const c=document.getElementById('ex-'+id);c.classList.toggle('open',!!ui.openEx[id]);const l=c.querySelector('.ex-how');if(l)l.textContent=ui.openEx[id]?'Ocultar':'Cómo se hace'},
  setDone(el){const{k,ex,i}=el.dataset;const s=getDraft(k).sets[ex][+i];s.done=!s.done;el.classList.toggle('on',s.done);save();if(s.done){if(s.reps==='')toast('Recuerda anotar las reps');startTimer(+el.dataset.rest)}},
  applyProg(el){const id=el.dataset.id,p=progressFor(id),st=exSt(id);if(!p)return;if(p.type==='up')st.kg=p.to;if(p.type==='stage')st.stage=p.to;
    Object.values(S.drafts).forEach(dr=>{if(dr.sets[id])dr.sets[id].forEach(s=>{if(!s.done)s.kg=st.kg})});save();toast('Progresión aplicada');render()},
  saveWorkout(){const key=ui.session,dr=getDraft(key),ex={};let n=0;const anyDone=Object.values(dr.sets).some(a=>a.some(s=>s.done));
    for(const[id,sets]of Object.entries(dr.sets)){const ok=sets.filter(s=>anyDone?s.done:+s.reps>0).map(s=>({reps:+s.reps||0,kg:+s.kg||0,rir:s.rir===''?2:+s.rir}));if(ok.length){ex[id]=ok;n+=ok.length}}
    if(!n){toast('Registra al menos una serie');return}
    S.workouts=S.workouts.filter(w=>!(w.date===TODAY&&w.session===key));S.workouts.push({id:uid(),date:TODAY,session:key,deload:isDeload(weekStart(TODAY)),ex});
    const wk=weekStart(TODAY),d=dow(TODAY);ensureWeek(wk);const b=dayBlocks(wk,d).find(x=>x.cell.k===key);if(b&&blockStatus(wk,d,b).k==='none')logBlock(wk,d,b.id,'done');
    delete S.drafts[key];save();stopTimer();toast(`Sesión guardada · ${n} series`);render()},
  cardioDone(el){const wk=weekStart(TODAY),d=dow(TODAY);ensureWeek(wk);const s=el.dataset.s;const b=dayBlocks(wk,d).find(x=>x.cell.s===s);
    if(b)logBlock(wk,d,b.id,'done');else{const i=clamp(nowSlot(),0,NS-2);const w=W(wk);w.real[d][i]={c:'cuerpo',s,m:30};w.real[d][i+1]={c:'cuerpo',s,m:s==='natacion'?10:5}}save();toast('✓ Cardio registrado');render()},
  timerAdd(){if(TM){TM.end+=15000;tickTimer()}},timerStop(){stopTimer()},
  openWeekBal(el){ui.balWk=el.dataset.wk;render(true)},
  pickPhoto(){$('#filePhoto').click()},
  jeans(el){window._jeans=el.dataset.v==='1';[...document.querySelectorAll('#jeansSeg button')].forEach(b=>b.classList.toggle('on',b===el))},
  toggleBind(el){const p=el.dataset.path;setPath(p,!getPath(p));save();el.classList.toggle('on');if(p.includes('goals')){toast('Guardado · regenera el plan para aplicarlo')}},
  toggleWorkDay(el){const d=+el.dataset.d,a=S.settings.schedule.workDays;const i=a.indexOf(d);if(i>=0)a.splice(i,1);else a.push(d);a.sort();save();render()},
  addTarget(){S.settings.goals.studyTargets.push({from:'',to:'',h:10});save();render()},
  delTarget(el){S.settings.goals.studyTargets.splice(+el.dataset.i,1);save();render()},
  doImport(){const txt=$('#importTxt').value;if(!txt.trim()){toast('Pega primero tu plan');return}const res=parseImport(txt);if(!res.blocks.length&&!res.routine){$('#importRes').innerHTML=res.errors.map(esc).join('<br>')||'Nada que importar.';return}
    const out=applyImport(res);$('#importRes').innerHTML=out.map(esc).join('<br>');toast('Importación completada')},
  export(){exportData()},
  importFile(){$('#fileImport').click()},
  wipeDemo(){confirmSheet('Se borran todos los datos de ejemplo y empiezas con tu configuración por defecto y el plan de esta semana generado.','Borrar y empezar',()=>{const theme=S.settings.theme;S=defaultState();S.settings.theme=theme;generatePlan(weekStart(TODAY));save();ui.balWk=weekStart(TODAY);ui.wk=weekStart(TODAY);ui.tab='hoy';render(true);toast('¡Listo! Empiezas de cero')})},
  wipeAll(){confirmSheet('Se borra TODO (plan, registros, entrenos, métricas). No se puede deshacer. Exporta antes una copia si la quieres.','Borrar todo',()=>{const theme=S.settings.theme;S=defaultState();S.settings.theme=theme;generatePlan(weekStart(TODAY));save();render(true);toast('Datos borrados')})},
  loadDemo(){confirmSheet('Se sustituyen tus datos por los de ejemplo.','Cargar ejemplo',()=>{buildDemo();save();ui.balWk=weekStart(TODAY);render(true)})}
};
function regenAffected(b){const a=weekStart(b.date),z=weekStart(b.to||b.date);for(let k=a;k<=z;k=addDays(k,7))if(S.weeks[k]&&S.weeks[k].gen)generatePlan(k)}
function getPath(p){return p.split('.').reduce((o,k)=>o==null?o:o[k],S)}
function setPath(p,v){const ks=p.split('.');let o=S;for(let i=0;i<ks.length-1;i++)o=o[ks[i]];o[ks[ks.length-1]]=v}
function exportData(){
  try{const data=JSON.stringify(S,null,1);const blob=new Blob([data],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`mi-semana-${TODAY}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
    S.settings.lastBackup=TODAY;save();toast('Copia exportada');render()}catch(e){toast('No se pudo exportar')}
}
// ---------- temporizador de descanso ----------
let TM=null,TMI=null;
function startTimer(sec){TM={end:Date.now()+sec*1000,total:sec,buzz:false};const t=$('#timer');t.hidden=false;t.classList.remove('done');
  t.innerHTML=`<span></span><span class="tt" id="tt"></span><button data-a="timerAdd" aria-label="Añadir 15 s">+15</button><button data-a="timerStop" aria-label="Parar">✕</button>`;tickTimer();clearInterval(TMI);TMI=setInterval(tickTimer,250)}
function tickTimer(){if(!TM)return;const left=Math.max(0,Math.round((TM.end-Date.now())/1000));const el=$('#tt');if(el)el.textContent=`${Math.floor(left/60)}:${pad(left%60)}`;
  if(left===0&&!TM.buzz){TM.buzz=true;$('#timer').classList.add('done');try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}if(el)el.textContent='¡Serie!';setTimeout(()=>{if(TM&&TM.buzz)stopTimer()},6000)}}
function stopTimer(){TM=null;clearInterval(TMI);const t=$('#timer');t.hidden=true;t.classList.remove('done')}

// ---------- eventos globales ----------
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||!S)return;const f=A[el.dataset.a];if(f){e.preventDefault();try{f(el,e)}catch(err){console.error(err);toast('Error: '+err.message)}}});
document.addEventListener('change',e=>{const el=e.target;
  if(el.dataset.bind){let v=el.value;if(el.dataset.type==='num'){v=parseFloat(String(v).replace(',','.'));if(isNaN(v))return}setPath(el.dataset.bind,v);save();
    if(el.dataset.bind.startsWith('settings.colors'))render();else toast('Guardado');return}
  if(el.dataset.ch==='set'){const s=getDraft(el.dataset.k).sets[el.dataset.ex][+el.dataset.i];s[el.dataset.f]=el.value===''?'':+el.value;save()}
});
$('#fileImport').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=migrate(JSON.parse(r.result));if(!d||!d.settings||!d.weeks)throw new Error('formato no reconocido');S=d;save();ui.wk=weekStart(TODAY);ui.balWk=weekStart(TODAY);render(true);toast('Datos importados')}catch(err){toast('Archivo no válido: '+err.message)}};r.readAsText(f);e.target.value=''});
$('#filePhoto').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const img=new Image();const url=URL.createObjectURL(f);img.onload=()=>{const sc=Math.min(1,360/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);window._photo=c.toDataURL('image/jpeg',.72);URL.revokeObjectURL(url);const l=$('#phLbl');if(l)l.textContent='Foto lista ✓'};img.src=url;e.target.value=''});
// deslizar entre días + arrastrar bloques (vista Día)
let SW=null,DRAG=null;
document.addEventListener('touchstart',e=>{const dv=e.target.closest('#dv');if(!dv||DRAG)return;SW={x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now()}},{passive:true});
document.addEventListener('touchend',e=>{if(!SW||DRAG){SW=null;return}const t=e.changedTouches[0],dx=t.clientX-SW.x,dy=t.clientY-SW.y;SW=null;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6){let d=ui.day+(dx<0?1:-1);if(d>6){d=0;ui.wk=addDays(ui.wk,7)}if(d<0){d=6;ui.wk=addDays(ui.wk,-7)}ui.day=d;render()}},{passive:true});
document.addEventListener('touchmove',e=>{if(DRAG&&DRAG.active)e.preventDefault()},{passive:false});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('.dv-b');if(!b||b.classList.contains('fx'))return;
  DRAG={b,y0:e.clientY,x0:e.clientX,active:false,top:parseFloat(b.style.top),tm:setTimeout(()=>{if(!DRAG)return;DRAG.active=true;b.classList.add('drag');try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}},330)}});
document.addEventListener('pointermove',e=>{if(!DRAG)return;const dy=e.clientY-DRAG.y0;if(!DRAG.active){if(Math.abs(dy)>8||Math.abs(e.clientX-DRAG.x0)>8){clearTimeout(DRAG.tm);DRAG=null}return}
  DRAG.b.style.transform=`translateY(${dy}px) scale(1.02)`});
const endDrag=e=>{if(!DRAG)return;clearTimeout(DRAG.tm);if(DRAG.active){const dy=e.clientY-DRAG.y0,delta=Math.round(dy/DVH),b=DRAG.b;ui.dragEnd=Date.now();
  const wk=b.dataset.wk,d=+b.dataset.d,id=b.dataset.id;const start=S.weeks[wk].plan[d].findIndex(c=>c&&c.id===id);
  if(delta&&moveBlock(wk,d,id,d,start+delta)){save();toast(`Movido a las ${slotLabel(start+delta)} `)}else if(delta)toast('No cabe ahí');DRAG=null;render();return}DRAG=null};
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',e=>{if(DRAG&&!DRAG.active){clearTimeout(DRAG.tm);DRAG=null}});

