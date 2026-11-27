'use strict';
// =====================================================================
//  BALANCE
// =====================================================================
function studyProgress(upto){
  const g=S.settings.goals,start=g.studyStart||TODAY;let req=0,done=0,rem=0;
  for(let k=start;k<upto&&k<g.examDate;k=addDays(k,1))req+=dayRate(k)*60;
  for(let k=upto>start?upto:start;k<g.examDate;k=addDays(k,1))rem+=dayRate(k)*60;
  for(const[wk,w]of Object.entries(S.weeks))for(let d=0;d<7;d++){const k=addDays(wk,d);if(k<start||k>=upto)continue;
    for(const r of w.real[d])if(r&&r.c==='estudio')done+=r.m}
  return{req:Math.round(req),done,diff:Math.round(done-req),rem:Math.round(rem)};
}
function bookFor(month){return S.books.find(b=>b.month===month)}
function postureDone(k){const d=S.daily[k];if(d&&d.posture&&d.posture.filter(Boolean).length===POSTURE.length)return true;
  const wk=weekStart(k),w=S.weeks[wk];if(!w)return false;return w.real[dow(k)].some((r,i)=>r&&r.s==='postura'&&w.plan[dow(k)][i]&&w.plan[dow(k)][i].s==='postura')}
function weekStats(wk){
  const w=S.weeks[wk],end=addDays(wk,7),cur=TODAY>=wk&&TODAY<end;
  const frac=cur?Math.min(1,(dow(TODAY)+clamp((NOW.min-SLOT0)/(NS*30),0,1))/7):(TODAY<wk?0:1);
  const plan={},real={},subs={};
  if(w)for(let d=0;d<7;d++)for(let i=0;i<NS;i++){const p=w.plan[d][i],r=w.real[d][i];
    if(p)plan[p.c]=(plan[p.c]||0)+(p.m||30);
    if(r){real[r.c]=(real[r.c]||0)+(r.c==='libre'?30:r.m);
      if(!p&&r.c==='libre')continue;
      if(!p||p.c!==r.c||p.s!==r.s){const key=(p?subName(p.c,p.s):'Libre')+'→'+subName(r.c,r.s);subs[key]=(subs[key]||0)+30}}}
  const goal=goalMin(wk),wts=weightsFor(wk),comp={};let sc=0,sw=0;
  for(const c of GOAL_CATS){const gm=goal[c]*frac;comp[c]=gm>0?Math.min(1,(real[c]||0)/gm):null;if(comp[c]!=null){sc+=wts[c]*comp[c];sw+=wts[c]}}
  const score=frac>0&&sw?Math.round(sc/sw*100):null;
  const subList=Object.entries(subs).map(([k,m])=>{const[a,b]=k.split('→');return{from:a,to:b,min:m}}).sort((a,b)=>b.min-a.min);
  // cuerpo
  const wos=S.workouts.filter(x=>x.date>=wk&&x.date<end&&S.routine[x.session]);
  let progs=0;for(const wo of wos)for(const id in wo.ex){const prev=S.workouts.filter(p=>p.date<wo.date&&p.ex[id]).sort((a,b)=>a.date<b.date?-1:1).pop();
    if(!prev)continue;const kgN=Math.max(...wo.ex[id].map(s=>s.kg)),kgP=Math.max(...prev.ex[id].map(s=>s.kg));
    const rN=wo.ex[id].reduce((a,s)=>a+s.reps,0),rP=prev.ex[id].reduce((a,s)=>a+s.reps,0);if(kgN>kgP||(kgN===kgP&&rN>rP))progs++}
  let pDays=0,sl=[],under7=0,steps=[],pages=0,need=0;
  for(let d=0;d<7;d++){const k=addDays(wk,d);if(k>TODAY)break;if(postureDone(k))pDays++;const dd=S.daily[k]||{};
    if(dd.sleep&&dd.sleep.h!=null){sl.push(+dd.sleep.h);if(dd.sleep.h<7)under7++}
    if(dd.steps)steps.push(+dd.steps);pages+=+dd.pages||0;const bk=bookFor(ym(k));if(bk)need+=bk.pages/dim(k)}
  const study=studyProgress(cur?addDays(TODAY,1):end);
  // métricas
  const ms=[...S.metrics].sort((a,b)=>a.date<b.date?-1:1);const upto=ms.filter(m=>m.date<end);
  const mNow=upto[upto.length-1],mPrev=upto[upto.length-2],mFirst=ms[0];
  // tendencia
  const prevScores=[1,2,3,4].map(i=>addDays(wk,-7*i)).filter(k=>S.weeks[k]&&S.weeks[k].gen).map(k=>weekScore(k)).filter(x=>x!=null);
  const trend=prevScores.length&&score!=null?score-prevScores.reduce((a,b)=>a+b,0)/prevScores.length:null;
  return{wk,cur,frac,plan,real,goal,wts,comp,score,subs:subList,
    body:{sessions:wos.length,target:Object.keys(S.settings.goals.strengthDays).length,progs,alarms:allAlarms(),pDays,
      sleepAvg:sl.length?sl.reduce((a,b)=>a+b,0)/sl.length:null,under7,stepsAvg:steps.length?steps.reduce((a,b)=>a+b,0)/steps.length:null,deload:isDeload(wk)},
    study,reading:{pages,need:Math.round(need)},metrics:{now:mNow,prev:mPrev,first:mFirst},trend,prevN:prevScores.length};
}
const _scoreCache={};
function weekScore(wk){
  const w=S.weeks[wk];if(!w)return null;const end=addDays(wk,7);if(TODAY<wk)return null;
  const frac=TODAY<end?Math.min(1,(dow(TODAY)+clamp((NOW.min-SLOT0)/(NS*30),0,1))/7):1;
  const real={};for(let d=0;d<7;d++)for(const r of w.real[d])if(r)real[r.c]=(real[r.c]||0)+r.m;
  const goal=goalMin(wk),wts=weightsFor(wk);let sc=0,sw=0;
  for(const c of GOAL_CATS){const gm=goal[c]*frac;if(gm>0){sc+=wts[c]*Math.min(1,(real[c]||0)/gm);sw+=wts[c]}}
  return sw?Math.round(sc/sw*100):null;
}
function weekComp(wk){const w=S.weeks[wk];const real={};for(let d=0;d<7;d++)for(const r of w.real[d])if(r)real[r.c]=(real[r.c]||0)+r.m;
  const end=addDays(wk,7);const frac=TODAY<end?Math.min(1,(dow(TODAY)+.5)/7):1;const goal=goalMin(wk),o={};for(const c of GOAL_CATS)o[c]=goal[c]?Math.min(100,Math.round((real[c]||0)/(goal[c]*frac)*100)):null;return o}
function suggestions(st){
  const out=[],g=S.settings.goals;
  if(st.study.diff<-60)out.push({p:90,t:`Mecánica: vas ${fH(-st.study.diff)} por detrás. Fija un bloque extra de 2 h el sábado a primera hora para que el generador no lo mueva.`});
  if(st.body.sessions<st.body.target){const done=new Set(S.workouts.filter(x=>x.date>=st.wk&&x.date<addDays(st.wk,7)).map(x=>x.session));
    const miss=Object.values(g.strengthDays).filter(k=>!done.has(k)).map(k=>S.routine[k]?S.routine[k].n:k);
    out.push({p:85,t:`Fuerza: ${st.body.sessions}/${st.body.target} sesiones. ${miss.length?'Te faltó '+miss.join(' y ')+'. ':''}Entrena nada más salir del trabajo, antes de que el estudio se coma la tarde.`})}
  if(st.body.sleepAvg!=null&&st.body.sleepAvg<7)out.push({p:80,t:`Sueño: ${fNum(st.body.sleepAvg)} h de media y ${st.body.under7} noches por debajo de 7 h. Pon una alarma de desconexión a las 22:30 y deja el móvil fuera del dormitorio.`});
  const s0=st.subs.find(s=>s.from!=='Libre'&&s.to!=='Libre'&&s.min>=60);
  if(s0)out.push({p:70,t:`"${s0.from}" se sustituyó por "${s0.to}" (${fH(s0.min)}). Si se repite, mueve ${s0.from} a otra franja o fíjalo para protegerlo.`});
  const lost=st.subs.filter(s=>s.to==='Libre').sort((a,b)=>b.min-a.min)[0];
  if(lost&&lost.min>=90)out.push({p:66,t:`Se quedaron sin hacer ${fH(lost.min)} de ${lost.from}. Prueba a acortar esos bloques a 1 h y empezar por ahí.`});
  if(st.body.alarms.length)out.push({p:65,t:`${st.body.alarms[0].n}: el material se ha quedado corto. Siguiente compra recomendada: ${buyList()[0]}.`});
  if(st.body.pDays<6)out.push({p:60,t:`Postura: ${st.body.pDays}/7 días. Deja la esterilla preparada junto a la cama y hazla justo antes de leer.`});
  if(st.reading.need&&st.reading.pages<st.reading.need*.85){const bk=bookFor(ym(TODAY));const left=bk?Math.max(0,bk.pages-bk.current):0;const dl=dim(TODAY)-pd(TODAY).getUTCDate()+1;
    out.push({p:55,t:`Lectura: ${st.reading.pages} de ${st.reading.need} páginas. ${bk?`Para acabar «${bk.title}» necesitas ${Math.ceil(left/dl)} páginas/día.`:''}`})}
  if(isDeload(addDays(st.wk,7)))out.push({p:58,t:'La semana que viene es de descarga (mitad de series): aprovecha para dormir 30 min más y meter algo más de Mecánica.'});
  const m=st.metrics;if(m.now&&m.prev&&m.now.waist>=m.prev.waist)out.push({p:52,t:'Cintura estable esta semana: prioriza las dos sesiones de cocina (domingo y miércoles) y camina 10.000 pasos los días sin entreno.'});
  if(st.body.stepsAvg!=null&&st.body.stepsAvg<g.steps[0])out.push({p:50,t:`Pasos: media de ${fNum(st.body.stepsAvg,0)}. Añade un paseo de 20 min después de comer.`});
  out.push({p:10,t:'Revisa el plan del domingo por la noche y fija lo que no quieras que se mueva.'});
  out.push({p:9,t:'Registra el bloque en cuanto termine con «✓ Hecho»: cuanto más fiel el registro, mejor el balance.'});
  out.push({p:8,t:'Haz tu copia de seguridad semanal desde Ajustes.'});
  return out.sort((a,b)=>b.p-a.p).slice(0,3).map(x=>x.t);
}

