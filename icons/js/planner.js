'use strict';
// =====================================================================
//  GENERADOR DE PLAN
// =====================================================================
function findRun(P,d,len,o={}){
  const from=o.from??0,to=o.to??NS,pref=o.pref??from;let best=-1,bd=1e9;
  for(let i=Math.max(0,from);i+len<=Math.min(NS,to);i++){
    let ok=true;for(let k=0;k<len;k++)if(P[d][i+k]){ok=false;break}
    if(!ok)continue;
    if(o.avoidMeal&&i>0&&P[d][i-1]&&P[d][i-1].c==='comidas')continue;
    if(o.noAdj&&((i>0&&P[d][i-1]&&P[d][i-1].c===o.noAdj)||(P[d][i+len]&&P[d][i+len].c===o.noAdj)))continue;
    const dd=Math.abs(i-pref)+(i<pref?.4:0);if(dd<bd){bd=dd;best=i}
  }
  return best;
}
function generatePlan(wk){
  const w=W(wk),old=w.plan,g=S.settings.goals,sc=S.settings.schedule;
  const P=grid(),notes=[];
  const wake=clamp(t2s(sc.wake),0,NS),slp=clamp(t2s(sc.sleep),0,NS);
  const ws=t2s(sc.workStart),we=t2s(sc.workEnd);
  const put=(d,i,len,o,total)=>{const id=o.id||uid();let rem=total??len*30;for(let k=0;k<len;k++){const m=Math.min(30,Math.max(rem,0));rem-=30;P[d][i+k]={c:o.c,s:o.s||o.c,t:o.t,g:o.g||null,k:o.k||null,fx:!!o.fx,pin:!!o.pin,id,m:m||30}}return id};
  const free=(d,i,len)=>{if(i<0||i+len>NS)return false;for(let k=0;k<len;k++)if(P[d][i+k])return false;return true};
  const tryPut=(d,i,len,o,total)=>free(d,i,len)?(put(d,i,len,o,total),i):-1;
  const placeOn=(days,len,o,total,opts)=>{for(const d of days){const i=findRun(P,d,len,opts(d));if(i>=0){put(d,i,len,o,total);return d}}return -1};
  // 0 · bloques fijados por el usuario
  if(old)for(let d=0;d<7;d++)for(let i=0;i<NS;i++){const c=old[d][i];if(c&&c.pin&&!c.fx&&!c.rec)P[d][i]={...c}}
  // 1 · sueño (nunca se recorta)
  for(let d=0;d<7;d++){const a=uid(),b=uid();for(let i=0;i<NS;i++)if(i<wake||i>=slp)P[d][i]={c:'sueno',s:'sueno',t:'Sueño',fx:true,id:i<wake?a:b,m:30}}
  // 2 · bloqueos / compromisos
  for(const b of S.blocks){for(let d=0;d<7;d++){const k=addDays(wk,d);
    const inR=b.allDay?(k>=b.date&&k<=(b.to||b.date)):k===b.date;if(!inR)continue;
    const a=b.allDay?wake:clamp(t2s(b.start),0,NS),z=b.allDay?slp:clamp(t2s(b.end),0,NS);
    for(let i=a;i<z;i++){const p=P[d][i];if(p&&p.pin&&!p.fx)notes.push(`Bloque fijado desplazado por "${b.name}": ${p.t}`);P[d][i]={c:'compromiso',s:'compromiso',t:b.name,fx:true,bid:b.id,id:b.id+'_'+d,m:30}}
  }}
  // planes fijos semanales (Ajustes → Planes fijos)
  if(typeof applyRecurring==="function")applyRecurring(P,wk,notes);
  const pinnedG=new Set();let pinStudy=0;
  for(let d=0;d<7;d++)for(let i=0;i<NS;i++){const c=P[d][i];if(c&&c.pin){if(c.g)pinnedG.add(c.g);if(c.c==='estudio')pinStudy+=c.m||30}}
  // 3 · trabajo
  const workDay=Array(7).fill(false);
  for(const d of sc.workDays){const id=uid();for(let i=ws;i<we;i++)if(i>=0&&i<NS&&!P[d][i]){P[d][i]={c:'trabajo',s:'trabajo',t:'Trabajo',fx:true,id,m:30};workDay[d]=true}}
  // 4 · comidas y traslados
  for(let d=0;d<7;d++){const M={c:'comidas',s:'comidas'};
    tryPut(d,wake,1,{...M,t:'Desayuno'});
    if(workDay[d]){if(ws-1>wake)tryPut(d,ws-1,1,{...M,t:'Traslado'});tryPut(d,we,1,{...M,t:'Comida + traslado'})}
    else tryPut(d,t2s('14:00'),2,{...M,t:'Comida'});
    tryPut(d,t2s('21:00'),1,{...M,t:'Cena'});
  }
  // 5 · postura diaria (nunca se recorta): 15 min antes de dormir + desconexión
  for(let d=0;d<7;d++){if(pinnedG.has('post'+d))continue;const o={c:'cuerpo',s:'postura',t:'Postura + desconexión',g:'post'+d};
    let i=findRun(P,d,1,{from:wake,to:slp,pref:slp-1});
    if(i<0){i=slp-1;notes.push(`Postura del ${DAYS[d].toLowerCase()} forzada a las ${slotLabel(i)}`)}
    put(d,i,1,o,g.postureMin)}
  // 6 · fuerza (sin entrenar fuerte 2 h antes de dormir ni justo tras comer; nunca el mismo grupo dos días seguidos)
  const dl=isDeload(wk),R=S.routine,grp=Array(8).fill(null),failed=[];
  for(let d=0;d<7;d++)for(let i=0;i<NS;i++){const c=P[d][i];if(c&&c.s==='fuerza'&&c.k&&R[c.k])grp[d]=R[c.k].g}
  const strO=d=>({from:wake+1,to:slp-4,avoidMeal:true,pref:workDay[d]?we+2:t2s('10:00')});
  const strCell=key=>({c:'cuerpo',s:'fuerza',t:`Fuerza · ${R[key].n}${dl?' (descarga)':''}`,k:key,g:'str'+key});
  for(const[ds,key]of Object.entries(g.strengthDays)){const d=+ds;if(!R[key]||pinnedG.has('str'+key))continue;
    const i=findRun(P,d,2,strO(d));if(i>=0){put(d,i,2,strCell(key),g.strengthMin);grp[d]=R[key].g}else failed.push(key)}
  for(const key of failed){let ok=false;
    for(const d of[0,1,2,3,4,5]){if(grp[d]||(d>0&&grp[d-1]===R[key].g)||grp[d+1]===R[key].g)continue;
      const i=findRun(P,d,2,strO(d));if(i>=0){put(d,i,2,strCell(key),g.strengthMin);grp[d]=R[key].g;notes.push(`${R[key].n} recolocado al ${DAYS[d].toLowerCase()}`);ok=true;break}}
    if(!ok)notes.push(`No cupo: Fuerza ${R[key].n}`)}
  // 7 · natación
  if(!pinnedG.has('swim')){const days=[2,4,3,1,0,5].filter(d=>!grp[d]||d===2);
    if(placeOn(days,2,{c:'cuerpo',s:'natacion',t:`Natación ${g.swimMin}′`,g:'swim'},g.swimMin,strO)<0)notes.push('No cupo: Natación')}
  // 8 · casa
  g.cookDays.forEach((cd,ix)=>{if(pinnedG.has('cook'+ix))return;const len=Math.ceil(g.cookH*2);
    const days=[cd,...[6,5,2,3,1,0,4].filter(x=>x!==cd)];
    if(placeOn(days,len,{c:'casa',s:'cocinar',t:'Cocinar para varios días',g:'cook'+ix},g.cookH*60,d=>({from:wake+1,to:t2s('21:00'),pref:workDay[d]?we+4:t2s('10:30')}))<0)notes.push('No cupo: Cocinar')});
  if(!pinnedG.has('shop')&&placeOn([g.shopDay,6,4],Math.ceil(g.shopH*2),{c:'casa',s:'compras',t:'Compra semanal',g:'shop'},g.shopH*60,d=>({from:wake+1,to:t2s('21:00'),pref:workDay[d]?we+2:t2s('11:30')}))<0)notes.push('No cupo: Compra');
  if(!pinnedG.has('deep')&&placeOn([5,6,4],Math.ceil(g.deepCleanH*2),{c:'casa',s:'limpieza',t:'Limpieza a fondo',g:'deep'},g.deepCleanH*60,d=>({from:wake+1,to:t2s('21:00'),pref:t2s('17:00')}))<0)notes.push('No cupo: Limpieza a fondo');
  for(let d=0;d<7;d++){if(pinnedG.has('clean'+d))continue;const i=findRun(P,d,1,{from:wake+1,to:slp-1,pref:t2s('21:30')});if(i>=0)put(d,i,1,{c:'casa',s:'limpieza',t:'Limpieza diaria',g:'clean'+d},g.cleanDailyMin)}
  // 9 · estudio en bloques de 1,5-2 h (sin pantallas: termina antes de las 22:00)
  let need=Math.max(0,studyTargetMin(wk)-pinStudy);const cnt=Array(7).fill(0),order=[5,6,0,1,3,4,2];
  const sO=d=>({from:wake+1,to:Math.min(slp-2,t2s('22:00')),noAdj:'estudio',pref:workDay[d]?we+2:t2s('09:00')});
  while(need>=30){
    const ds=[...order].sort((a,b)=>cnt[a]-cnt[b]||order.indexOf(a)-order.indexOf(b));
    let len=need>=120?4:3;let d=placeOn(ds,len,{c:'estudio',s:'mecanica',t:'Mecánica'},len*30,sO);
    if(d<0&&len===4){len=3;d=placeOn(ds,3,{c:'estudio',s:'mecanica',t:'Mecánica'},90,sO)}
    if(d<0){notes.push(`No cupo: Mecánica ${fH(need)}`);break}
    need-=len*30;cnt[d]++;
  }
  // 10 · lectura (antes que cardio e investigación en prioridad)
  for(let d=0;d<7;d++){if(pinnedG.has('read'+d))continue;const i=findRun(P,d,1,{from:wake,to:slp,pref:slp-2});
    if(i>=0)put(d,i,1,{c:'lectura',s:'lectura',t:'Lectura (papel)',g:'read'+d},g.readingMin);else notes.push(`Recortado: Lectura del ${DAYS[d].toLowerCase()}`)}
  // 11 · cardio
  if(!g.cardioAsRest&&!pinnedG.has('cardio')){const days=[4,3,1,0,2,5].filter(d=>!grp[d]);
    if(placeOn(days,2,{c:'cuerpo',s:'cardio',t:`Cardio ${g.cardioMin}′`,g:'cardio'},g.cardioMin,strO)<0)notes.push('Recortado: Cardio')}
  // 12 · investigación (lo primero que se recorta)
  const nb=Math.max(1,+g.researchBlocks||1),bl=Math.max(1,Math.ceil(g.researchH*60/nb/30));const used=[];
  for(let b=0;b<nb;b++){if(pinnedG.has('inv'+b))continue;const days=[6,5,4,3,1,0,2].filter(d=>!used.includes(d));
    const d=placeOn(days,bl,{c:'investigacion',s:'investigacion',t:'Investigación'+(S.settings.researchTopic?': '+S.settings.researchTopic:''),g:'inv'+b},g.researchH*60/nb,d=>({from:wake+1,to:Math.min(slp-2,t2s('22:00')),pref:workDay[d]?we+2:t2s('16:30')}));
    if(d<0)notes.push(`Recortado: Investigación ${fH(g.researchH*60/nb)}`);else used.push(d)}
  w.plan=P;w.notes=[...new Set(notes)];w.gen=Date.now();
  // si hoy ya ajustaste tu día, se vuelve a aplicar sobre el plan nuevo
  const ciT=(S.daily[TODAY]||{}).checkin;
  if(typeof replanDay==='function'&&TODAY>=wk&&TODAY<addDays(wk,7)&&ciT&&ciT.arrive){ciT.base=null;replanDay(TODAY)}
  return w.notes;
}
function ensureWeek(wk){if(!(S.weeks[wk]&&S.weeks[wk].gen)&&wk===weekStart(TODAY)){generatePlan(wk);save()}}
function dayBlocks(wk,d){
  const w=S.weeks[wk];if(!w)return[];const P=w.plan[d],out=[];let i=0;
  while(i<NS){const c=P[i];if(!c){i++;continue}let j=i+1;while(j<NS&&P[j]&&P[j].id===c.id)j++;out.push({d,start:i,len:j-i,cell:c,id:c.id});i=j}
  return out;
}
function blockStatus(wk,d,b){
  const w=S.weeks[wk];let same=0,other=0,libre=0,min=0,planned=0;
  for(let i=b.start;i<b.start+b.len;i++){const p=w.plan[d][i],r=w.real[d][i];planned+=p.m;if(!r)continue;
    if(r.c===p.c&&r.s===p.s){same++;min+=r.m}else if(r.c==='libre')libre++;else other++}
  if(!same&&!other&&!libre)return{k:'none'};
  if(same===b.len&&min>=planned)return{k:'done',min};
  if(same)return{k:'partial',min};
  if(other)return{k:'other'};
  return{k:'skip'};
}
const ST_ICON={done:'✓',partial:'◐',other:'↔',skip:'✗',none:''};
function logBlock(wk,d,id,mode,arg){
  const w=W(wk),idx=[];w.plan[d].forEach((c,i)=>{if(c&&c.id===id)idx.push(i)});
  if(mode==='done')idx.forEach(i=>{const p=w.plan[d][i];w.real[d][i]={c:p.c,s:p.s,m:p.m}});
  if(mode==='other')idx.forEach(i=>{w.real[d][i]={c:arg.c,s:arg.s,m:30}});
  if(mode==='skip')idx.forEach(i=>{w.real[d][i]={c:'libre',s:'libre',m:30}});
  if(mode==='clear')idx.forEach(i=>{w.real[d][i]=null});
  if(mode==='partial'){let rem=+arg;idx.forEach(i=>{const p=w.plan[d][i];const m=Math.min(p.m,rem);rem-=m;w.real[d][i]=m>0?{c:p.c,s:p.s,m}:{c:'libre',s:'libre',m:30}})}
}
function moveBlock(wk,d,id,nd,ns){
  const w=W(wk),cells=[];w.plan[d].forEach((c,i)=>{if(c&&c.id===id)cells.push(c)});
  const len=cells.length;if(!len||ns<0||ns+len>NS)return false;
  for(let k=0;k<len;k++){const c=w.plan[nd][ns+k];if(c&&c.id!==id)return false}
  w.plan[d]=w.plan[d].map(c=>c&&c.id===id?null:c);
  cells.forEach((c,k)=>{w.plan[nd][ns+k]={...c,pin:true}});return true;
}

