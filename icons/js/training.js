'use strict';
// =====================================================================
//  ENTRENAMIENTO · PROGRESIÓN
// =====================================================================
const maxFor=ex=>ex.t==='kb'?+S.settings.equipment.kbMax:(ex.t==='db'||ex.t==='db1')?+S.settings.equipment.dbMax:null;
const stepFor=ex=>ex.t==='kb'?+S.settings.equipment.kbStep:+S.settings.equipment.dbStep;
const kgTxt=(ex,kg)=>ex.t==='bw'?'peso corporal':ex.t==='db'?`2×${fNum(kg)} kg`:`${fNum(kg)} kg`;
const repsTxt=ex=>ex.r[0]===ex.r[1]?`${ex.r[0]}${ex.unit?' '+ex.unit:''}`:`${ex.r[0]}-${ex.r[1]}`;
function exLogs(id){return S.workouts.filter(w=>w.ex[id]&&w.ex[id].length).sort((a,b)=>a.date<b.date?-1:1).map(w=>({date:w.date,sets:w.ex[id]}))}
function lastLog(id){const l=exLogs(id);return l.length?l[l.length-1].sets:null}
function materialAlarm(id){
  const ex=findEx(id);if(!ex)return false;const max=maxFor(ex);if(!max)return false;const st=exSt(id);
  const logs=exLogs(id).slice(-2);
  return st.kg>=max&&st.stage>=3&&logs.length===2&&logs.every(l=>l.sets.every(s=>s.reps>25&&s.rir>=2));
}
function allAlarms(){const out=[];for(const k in S.routine)for(const ex of S.routine[k].ex)if(materialAlarm(ex.id))out.push(ex);return out}
function buyList(){const e=S.settings.equipment,l=[];if(!e.pullup)l.push('Barra de dominadas para la puerta');if(!e.bands)l.push('Bandas elásticas');if(!e.dbHeavy)l.push('Mancuernas ajustables de más de 30 kg');return l.length?l:['Material ya completo: valora un chaleco lastrado']}
function progressFor(id){
  const ex=findEx(id);if(!ex)return null;const st=exSt(id);const last=lastLog(id);if(!last)return null;
  if(materialAlarm(id))return{type:'alarm',msg:`Material insuficiente: >25 reps con RIR 2 en 2 sesiones al peso máximo. Compra: ${buyList()[0]}.`};
  if(ex.t==='bw')return last.every(s=>s.reps>=ex.r[1]&&s.rir<=2)?{type:'info',msg:'Rango completado: añade 1-2 reps (o 5 s) o ralentiza el tempo.'}:null;
  const cap=st.stage>=1?25:ex.r[1];
  const top=last.length&&last.every(s=>s.reps>=cap&&s.rir<=2);
  if(!top)return{type:'hold',msg:`Mantén ${kgTxt(ex,st.kg)} hasta hacer ${cap} reps en todas las series con RIR ≤2.`};
  const max=maxFor(ex);
  if(st.stage===0){const inc=stepFor(ex);if(st.kg+inc<=max)return{type:'up',to:st.kg+inc,msg:`Rango alto completado. Sube a ${kgTxt(ex,st.kg+inc)}.`};
    if(st.kg<max)return{type:'up',to:max,msg:`Sube a ${kgTxt(ex,max)} (máximo del material).`};
    return{type:'stage',to:1,msg:`Peso máximo del material alcanzado: pasa a "${STAGES[1]}".`}}
  if(st.stage<4)return{type:'stage',to:st.stage+1,msg:`Fase superada: pasa a "${STAGES[st.stage+1]}"${st.stage+1===3&&ex.hard?' ('+ex.hard+')':''}.`};
  return{type:'hold',msg:'Última fase de progresión del material actual.'};
}
function capacity(id){const ex=findEx(id);const max=ex&&maxFor(ex);if(!max)return null;const st=exSt(id);return Math.min(100,Math.round(st.kg/max*60+st.stage*10))}
function volume(w){let v=0;for(const id in w.ex)for(const s of w.ex[id])v+=(s.reps||0)*Math.max(1,s.kg||0);return v}
function perfDrop(){
  const ws=S.workouts.filter(w=>S.routine[w.session]).sort((a,b)=>a.date<b.date?-1:1);const ratios=[];
  ws.forEach((w,i)=>{const prev=ws.slice(0,i).reverse().find(p=>p.session===w.session);if(prev)ratios.push(volume(w)/Math.max(1,volume(prev)))});
  return ratios.length>=2&&ratios.slice(-2).every(r=>r<0.97);
}
function readiness(k){const s=(S.daily[k]||{}).sleep;if(!s||s.h==null||!s.q||!s.e||!s.so)return null;
  return Math.round(Math.min(1,s.h/8)*40+(s.q/5)*20+(s.e/5)*25+((6-s.so)/5)*15)}
function recoveryAdvice(k){
  const r=[];const h=x=>((S.daily[x]||{}).sleep||{}).h;
  if(h(k)!=null&&h(k)<6&&h(addDays(k,-1))!=null&&h(addDays(k,-1))<6)r.push('menos de 6 h de sueño dos noches seguidas');
  const s=(S.daily[k]||{}).sleep;if(s&&s.e&&s.e<=2)r.push('energía ≤ 2');
  if(perfDrop())r.push('rendimiento a la baja en 2 sesiones seguidas');
  if(!r.length)return null;return{level:r.length>1?'Descanso':'Sesión ligera',reasons:r};
}

