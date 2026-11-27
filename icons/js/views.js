'use strict';
// =====================================================================
//  VISTA · HOY
// =====================================================================
function vHoy(){
  const wk=weekStart(TODAY),d=dow(TODAY);ensureWeek(wk);
  const bl=dayBlocks(wk,d),sl=nowSlot(),dd=S.daily[TODAY]||{};
  const cur=bl.find(b=>sl>=b.start&&sl<b.start+b.len);
  const nxt=bl.filter(b=>b.start>sl&&b.cell.c!=='sueno').slice(0,((S.daily[TODAY]||{}).checkin||{}).arrive?6:3);
  const rd=readiness(TODAY),adv=recoveryAdvice(TODAY),days=diffDays(TODAY,S.settings.goals.examDate);
  const ws=weekScore(wk);
  let h='';
  if(S.demo)h+=`<div class="demo"><span></span><span class="grow">Estás viendo <b>datos de ejemplo</b> (3 semanas de historial).</span><button class="btn sm" data-a="wipeDemo">Empezar de cero</button></div>`;
  h+=`<section class="hero"><div class="hero-d">${DAYS[d]}<b>${pd(TODAY).getUTCDate()} de ${MES[pd(TODAY).getUTCMonth()]}</b></div><div class="clock" id="clock">${hm(NOW.min)}</div></section>`;
  h+=dayCard();
  // ahora
  if(!cur){const sleeping=sl<0||sl>=NS;
    h+=`<div class="now" style="--c:${col(sleeping?'sueno':'libre')}"><div class="now-k">Ahora</div><div class="now-t">${sleeping?'A dormir ':'Hueco libre'}</div><div class="now-s">${sleeping?'Mañana a las '+S.settings.schedule.wake+', a la misma hora de siempre.':'Nada planificado en esta franja.'}</div>${!sleeping?`<div class="acts"><button class="btn" data-a="openSlot" data-wk="${wk}" data-d="${d}" data-i="${sl}">Registrar lo que hago</button></div>`:''}</div>`}
  else{const c=cur.cell,end=cur.start+cur.len,remain=SLOT0+end*30-NOW.min,stt=blockStatus(wk,d,cur),pct=Math.round((NOW.min-(SLOT0+cur.start*30))/(cur.len*30)*100);
    h+=`<div class="now" style="--c:${col(c.c)}"><div class="now-k">Ahora · ${slotLabel(cur.start)}–${slotLabel(end)} · quedan ${remain} min</div>
      <div class="now-t">${esc(c.t)}</div><div class="now-s">${subName(c.c,c.s)}${c.m<cur.len*30&&cur.len===1?` · ${c.m} min`:''} ${stt.k!=='none'?`<span class="pill ${stt.k==='done'?'ok':'warn'}">${ST_ICON[stt.k]} registrado</span>`:''}</div>
      <div class="prog"><i style="width:${pct}%"></i></div>
      <div class="acts">${['sueno'].includes(c.c)?'':`<button class="btn pri grow" data-a="quickDone" data-wk="${wk}" data-d="${d}" data-id="${cur.id}">✓ Hecho</button>`}<button class="btn grow" data-a="openBlock" data-wk="${wk}" data-d="${d}" data-id="${cur.id}">↔ Otra cosa…</button></div></div>`}
  if(nxt.length)h+=`<div class="sec-t" style="margin-top:14px">Después</div><div class="nextl">${nxt.map(b=>`<div class="nx" data-a="openBlock" data-wk="${wk}" data-d="${d}" data-id="${b.id}"><span class="t">${slotLabel(b.start)}</span><span class="sw" style="background:${col(b.cell.c)}"></span><span class="l">${esc(b.cell.t)}</span><span class="dim small">${fNum(b.len/2)} h</span></div>`).join('')}</div>`;
  // stats
  h+=`<div class="stats">
    <div class="stat" data-a="scrollTo" data-id="sleepCard">${ring(rd,62)}<span class="lb">Preparación</span></div>
    <div class="stat" data-a="tab" data-t="balance"><span class="big num">${days>0?days:'¡Hoy!'}</span><span class="lb">${days>0?'días para<br>el examen':'examen'}</span><span class="tiny dim">${fDate(S.settings.goals.examDate)}</span></div>
    <div class="stat" data-a="tab" data-t="balance">${ring(ws,62)}<span class="lb">Semana<br><span class="dim">en curso</span></span></div></div>`;
  // alertas
  const al=[];
  if(adv)al.push({k:'warn',i:'',t:`Hoy mejor: ${adv.level.toLowerCase()}`,p:`Motivo: ${adv.reasons.join(', ')}. Baja a la mitad de series o cambia la sesión por paseo + postura.`});
  allAlarms().forEach(ex=>al.push({k:'bad',i:'',t:`Material insuficiente · ${ex.n}`,p:`Haces >25 reps con RIR 2 al peso máximo. Compra por prioridad: ${buyList().join(' → ')}.`}));
  if(isDeload(wk))al.push({k:'info',i:'',t:'Semana de descarga',p:'Mitad de series en todas las sesiones. Mantén los pesos.'});
  else if(isDeload(addDays(wk,7)))al.push({k:'info',i:'',t:'La semana que viene toca descarga',p:'Esta semana puedes apretar: es la última antes de bajar volumen.'});
  const lb=S.settings.lastBackup;if(S.settings.backupReminder&&(!lb||diffDays(lb,TODAY)>=7))al.push({k:'warn',i:'',t:'Copia de seguridad semanal',p:`${lb?'Última: hace '+diffDays(lb,TODAY)+' días.':'Aún no has hecho ninguna.'} <button class="btn sm" data-a="export" style="margin-top:6px">Exportar ahora</button>`});
  if(measureDue())al.push({k:'info',i:'',t:'Toca registrar tus medidas',p:`Frecuencia ${S.settings.measureFreq==='diaria'?'diaria':'semanal'}. Solo las que quieras: peso, brazos, pecho, espalda, cintura… <span class="row" style="margin-top:6px"><button class="btn sm" data-a="metricSheet">Registrar medidas</button></span>`});
  if(d===6)al.push({k:'info',i:'',t:'Es domingo: tu balance semanal está listo',p:`<span class="row" style="margin-top:6px"><button class="btn sm" data-a="tab" data-t="balance">Ver balance</button></span>`});
  (S.weeks[wk].notes||[]).filter(n=>n.startsWith('No cupo')).forEach(n=>al.push({k:'warn',i:'',t:n,p:'El plan de esta semana no ha podido colocarlo todo.'}));
  if(al.length)h+=`<div class="sec-t">Avisos</div>`+al.map(a=>`<div class="alert ${a.k}"><div class="ic">${a.i}</div><div class="grow"><b>${a.t}</b><p>${a.p}</p></div></div>`).join('');
  // entreno de hoy
  const tb=bl.filter(b=>b.cell.c==='cuerpo'&&['fuerza','natacion','cardio'].includes(b.cell.s));
  h+=`<div class="sec-t">Entreno de hoy</div>`;
  if(tb.length)h+=tb.map(b=>{const done=b.cell.k&&S.workouts.some(w=>w.date===TODAY&&w.session===b.cell.k);const stt=blockStatus(wk,d,b);
    return`<div class="card row" style="--c:${col('cuerpo')}"><span class="sw" style="background:${col('cuerpo')};width:3px;height:36px;border-radius:2px"></span><div class="grow"><h3>${esc(b.cell.t)}</h3><span class="small muted">${slotLabel(b.start)} · ${b.cell.k?S.routine[b.cell.k].f+' · '+rirTarget(wk):b.cell.s==='natacion'?'Crol/espalda':'Trote/cuesta'}</span></div>
    ${done||stt.k==='done'?'<span class="pill ok">✓ Hecho</span>':`<button class="btn sm pri" data-a="goTrain" data-k="${b.cell.k||'cardio'}">Empezar</button>`}</div>`}).join('');
  else h+=`<div class="card muted small">${d===6?'Domingo: descanso total. Solo postura y paseo.':'Hoy no hay sesión de fuerza. Postura y pasos sí cuentan.'}</div>`;
  // checklists
  h+=`<div class="sec-t">Checklists del día</div>`;
  h+=sleepCard(dd);
  const pp=(dd.posture||[]).filter(Boolean).length;
  h+=`<div class="card"><div class="card-h"><h3>Postura · 15 min</h3><span class="pill ${pp===6?'ok':''}">${pp}/6</span></div>${POSTURE.map((t,i)=>`<button class="chk ${(dd.posture||[])[i]?'on':''}" data-a="posture" data-i="${i}"><span class="box"></span><span class="lbl">${t}</span></button>`).join('')}</div>`;
  const sup=S.settings.supplements;
  h+=`<div class="card"><div class="card-h"><h3>Suplementos</h3><button class="btn sm ghost" data-a="suppSheet">Añadir</button></div>${sup.length?sup.map(s=>`<button class="chk ${(dd.supps||{})[s.id]?'on':''}" data-a="supp" data-id="${s.id}"><span class="box"></span><span class="lbl">${esc(s.name)}</span><span class="sub">${esc(s.moment||'')}</span></button>`).join(''):'<p class="muted small" style="margin:0">Lista vacía. Añade tus suplementos y el momento de tomarlos.</p>'}</div>`;
  const stp=+dd.steps||0,[s1,s2]=S.settings.goals.steps;
  h+=`<div class="card"><div class="card-h"><h3>Pasos</h3><span class="pill ${stp>=s1?'ok':''}">${stp?fNum(stp,0):'–'} / ${fNum(s1,0)}-${fNum(s2,0)}</span></div>
    <div class="bar" style="margin-bottom:10px"><i style="width:${Math.min(100,stp/s2*100)}%;background:${stp>=s1?'var(--ok)':'var(--acc-s)'}"></i><b style="left:${s1/s2*100}%"></b></div>
    <div class="row"><input type="number" inputmode="numeric" min="0" step="100" placeholder="Pasos de hoy" value="${stp||''}" id="stepsIn"><button class="btn" data-a="saveSteps">Guardar</button></div></div>`;
  h+=readingCard(dd);
  h+=measureCard();
  return h;
}
function sleepCard(dd){
  const s=dd.sleep||{};const segs=(k,lab,lo,hi)=>`<label class="f">${lab} <span class="dim">(${lo} → ${hi})</span></label><div class="seg acc">${[1,2,3,4,5].map(v=>`<button class="${s[k]===v?'on':''}" data-a="sleepSeg" data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div>`;
  const rd=readiness(TODAY);
  return`<div class="card" id="sleepCard"><div class="card-h"><h3>Sueño y recuperación</h3>${rd!=null?`<span class="pill ${rd>=75?'ok':rd>=50?'warn':'bad'}">Preparación ${rd}</span>`:'<span class="pill warn">Pendiente</span>'}</div>
    <label class="f">Horas dormidas</label><div class="row"><input type="number" inputmode="decimal" step="0.25" min="0" max="14" id="sleepH" value="${s.h??''}" placeholder="7,5"><button class="btn" data-a="saveSleepH">OK</button></div>
    ${segs('q','Calidad','mala','genial')}${segs('e','Energía','agotado','a tope')}${segs('so','Agujetas','ninguna','muchas')}</div>`;
}
function readingCard(dd){
  const bk=bookFor(ym(TODAY));
  if(!bk)return`<div class="card"><div class="card-h"><h3>Lectura</h3></div><p class="muted small">Sin libro este mes. Objetivo: 1 libro al mes.</p><button class="btn block" data-a="bookSheet">Libro de ${MES[pd(TODAY).getUTCMonth()]}</button></div>`;
  const left=Math.max(0,bk.pages-bk.current),dl=dim(TODAY)-pd(TODAY).getUTCDate()+1,ppd=Math.ceil(left/dl),pct=Math.round(bk.current/bk.pages*100);
  const today=+dd.pages||0;
  return`<div class="card"><div class="card-h"><h3>Lectura</h3><span class="pill ${bk.finished?'ok':''}">${bk.finished?'✓ Terminado':`${ppd} pág/día`}</span></div>
    <div style="font-weight:750;font-size:16px">«${esc(bk.title)}»</div><div class="small muted" style="margin-bottom:8px">Página ${bk.current} de ${bk.pages} · ${pct}% · quedan ${dl} días del mes${today?` · hoy ${today} pág.`:''}</div>
    <div class="bar" style="margin-bottom:10px"><i style="width:${pct}%;background:${col('lectura')}"></i></div>
    ${bk.finished?'':`<div class="row"><input type="number" inputmode="numeric" min="0" max="${bk.pages}" id="pageIn" placeholder="Voy por la página…"><button class="btn" data-a="savePage">Guardar</button></div><p class="tiny dim" style="margin:6px 0 0">Hoy toca hasta la página ${Math.min(bk.pages,bk.current-today+ppd+ (today?0:0))}.</p>`}
    <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-a="bookSheet">Cambiar libro</button><button class="btn sm ghost" data-a="booksYear">Libros de ${TODAY.slice(0,4)} (${S.books.filter(b=>b.finished&&b.finished.startsWith(TODAY.slice(0,4))).length})</button></div></div>`;
}

// =====================================================================
//  VISTA · SEMANA
// =====================================================================
const DVH=42,WGH=15;
function vSemana(){
  const wk=ui.wk,w=S.weeks[wk],has=w&&w.gen;
  let h=`<div class="wknav"><button class="ib" data-a="wkNav" data-n="-1" aria-label="Semana anterior">‹</button><div class="wkl"><b>${weekLabel(wk)}</b><small>${weekRel(wk)}${isDeload(wk)?' · descarga':''}</small></div><button class="ib" data-a="wkNav" data-n="1" aria-label="Semana siguiente">›</button></div>
  <div class="tool"><div class="seg" style="flex:1"><button class="${ui.mode==='dia'?'on':''}" data-a="mode" data-m="dia">Día</button><button class="${ui.mode==='semana'?'on':''}" data-a="mode" data-m="semana">Semana</button></div>
  <button class="btn sm" data-a="goNow">Ahora</button><button class="btn sm" data-a="blocksSheet" title="Bloqueos">Bloqueos</button><button class="btn sm pri" data-a="genPlan">Generar</button></div>`;
  if(!has){h+=`<div class="card empty"><div class="ico"></div><h3>Semana sin plan</h3><p class="muted small">Genera el plan con tus objetivos. Respeta sueño, trabajo y bloqueos.</p><button class="btn pri" data-a="genPlan">Generar plan automático</button></div>`;return h}
  if(w.notes&&w.notes.length)h+=`<div class="alert warn"><div class="ic"></div><div class="grow"><b>Notas del generador</b><p>${w.notes.map(esc).join(' · ')}</p></div></div>`;
  if(ui.mode==='dia'){
    h+=`<div class="daychips">${DS.map((x,d)=>{const k=addDays(wk,d);return`<button class="${d===ui.day?'on':''} ${k===TODAY?'today':''}" data-a="pickDay" data-d="${d}">${x}<b>${pd(k).getUTCDate()}</b></button>`}).join('')}</div>`;
    h+=`<div class="small muted" style="margin:0 2px 8px">${DAYS[ui.day]} ${fDate(addDays(wk,ui.day))} · desliza ← → para cambiar de día · mantén pulsado un bloque para arrastrarlo</div>`;
    h+=`<button class="btn block" data-a="planNew" style="margin:0 0 12px">＋ Añadir plan · ${DAYS[ui.day]} ${fDate(addDays(wk,ui.day))}</button>`;
    h+=dayView(wk,ui.day);
  }else h+=weekGrid(wk);
  h+=`<div class="legend">${Object.keys(CATS).map(c=>`<span><i class="sw" style="background:${col(c)}"></i>${CATS[c].n}</span>`).join('')}</div>
  <p class="tiny dim" style="margin:0 2px">Relleno = plan · barra lateral = lo que hiciste · gris = bloque fijo · punto = fijado por ti.</p>`;
  return h;
}
function dayView(wk,d){
  const w=S.weeks[wk],bl=dayBlocks(wk,d),isT=addDays(wk,d)===TODAY;
  let h=`<div class="dv" id="dv" data-wk="${wk}" data-d="${d}" style="height:${NS*DVH}px">`;
  for(let i=0;i<NS;i++){h+=`<div class="dv-ln ${i%2?'half':''}" style="top:${i*DVH}px"></div>`;if(i%2===0)h+=`<div class="dv-h" style="top:${i*DVH}px">${slotLabel(i)}</div>`;
    if(!w.plan[d][i]){h+=`<div class="dv-e" data-a="openSlot" data-wk="${wk}" data-d="${d}" data-i="${i}" style="top:${i*DVH}px;height:${DVH}px"></div>`;
      const r=w.real[d][i];if(r)h+=`<div class="dv-real" style="top:${i*DVH+4}px;height:${DVH-8}px;background:${col(r.c)};left:8px;width:auto;right:8px;opacity:.35;border-radius:10px;pointer-events:none"></div><div style="position:absolute;top:${i*DVH+12}px;left:20px;font-size:12px;font-weight:700;pointer-events:none">Hecho: ${subName(r.c,r.s)}</div>`}}
  for(const b of bl){const c=b.cell,st=blockStatus(wk,d,b);
    let rb='';for(let k=0;k<b.len;k++){const r=w.real[d][b.start+k];if(r){const hh=(DVH*(r.c===c.c?Math.min(1,r.m/Math.max(1,c.m)):1))-2;rb+=`<i class="rb" style="top:${k*DVH+1}px;height:${Math.max(6,hh-4)}px;background:${r.c==='libre'?'var(--tx3)':col(r.c)}"></i>`}}
    h+=`<div class="dv-b ${c.fx?'fx':''} ${b.len===1?'one':''}" data-a="openBlock" data-wk="${wk}" data-d="${d}" data-id="${b.id}" style="--c:${col(c.c)};top:${b.start*DVH+2}px;height:${b.len*DVH-4}px">${rb}
      <span class="l">${esc(c.t)}${c.pin?'<span class="pin" title="Fijado"></span>':''}</span>${b.len>1||DVH>36?`<span class="tm">${slotLabel(b.start)}–${slotLabel(b.start+b.len)}${b.len===1?'':st.k==='other'?' · hiciste otra cosa':st.k==='partial'?` · ${st.min} min`:''}</span>`:''}<span class="st">${ST_ICON[st.k]}</span></div>`}
  if(isT&&NOW.min>=SLOT0)h+=`<div class="nowline" id="nowline" style="top:${(NOW.min-SLOT0)/30*DVH}px"></div>`;
  return h+'</div>';
}
function weekGrid(wk){
  const w=S.weeks[wk];
  let h=`<div class="wg"><div></div>${DS.map((x,d)=>{const k=addDays(wk,d);return`<div class="wg-hd ${k===TODAY?'today':''}" data-a="pickDay" data-d="${d}" data-sw="1">${x}<b>${pd(k).getUTCDate()}</b></div>`}).join('')}`;
  h+=`<div class="wg-t" style="height:${NS*WGH}px">${Array.from({length:NS},(_,i)=>i%4===0?`<span style="top:${i*WGH}px">${slotLabel(i).slice(0,2)}</span>`:'').join('')}</div>`;
  for(let d=0;d<7;d++){h+=`<div class="wg-c" data-a="wgCol" data-wk="${wk}" data-d="${d}" style="height:${NS*WGH}px">`;
    for(const b of dayBlocks(wk,d)){const c=b.cell;h+=`<div class="wg-b ${c.fx?'fx':''}" data-a="openBlock" data-wk="${wk}" data-d="${d}" data-id="${b.id}" style="--c:${col(c.c)};top:${b.start*WGH}px;height:${b.len*WGH-1}px">${b.len>=3?esc(c.t.replace('Fuerza · ','')).slice(0,14):''}</div>`}
    for(let i=0;i<NS;i++){const r=w.real[d][i],p=w.plan[d][i];if(r&&p&&p.fx&&r.c===p.c)continue;if(r)h+=`<i class="wg-r" style="top:${i*WGH}px;height:${Math.max(3,WGH*(Math.min(30,r.m)/30))}px;background:${r.c==='libre'?'var(--tx3)':col(r.c)}"></i>`}
    if(addDays(wk,d)===TODAY&&NOW.min>=SLOT0)h+=`<div class="nowline" style="top:${(NOW.min-SLOT0)/30*WGH}px;left:0"></div>`;
    h+='</div>'}
  return h+'</div>';
}

// =====================================================================
//  VISTA · ENTRENO
// =====================================================================
function todaySession(){const wk=weekStart(TODAY),w=S.weeks[wk];if(!w)return null;const c=w.plan[dow(TODAY)].find(c=>c&&c.s==='fuerza'&&c.k);return c?c.k:null}
function getDraft(key){
  let dr=S.drafts[key];
  if(!dr||dr.date!==TODAY){dr={date:TODAY,sets:{}};const dl=isDeload(weekStart(TODAY));
    S.routine[key].ex.forEach(ex=>{const last=lastLog(ex.id),st=exSt(ex.id),n=dl?Math.ceil(ex.s/2):ex.s;
      dr.sets[ex.id]=Array.from({length:n},(_,i)=>{const p=last?(last[i]||last[last.length-1]):null;return{reps:p?p.reps:'',kg:ex.t==='bw'?0:st.kg,rir:p?p.rir:'',done:false}})});
    S.drafts[key]=dr}
  return dr;
}
function vEntreno(){
  const key=ui.session||todaySession()||'torsoA';ui.session=key;const wk=weekStart(TODAY);
  let h=`<h2>Entreno</h2><div class="chips">${Object.keys(S.routine).map(k=>`<button class="${k===key?'on':''}" data-a="pickSession" data-k="${k}">${esc(S.routine[k].n)}${k===todaySession()?' · hoy':''}</button>`).join('')}<button class="${key==='postura'?'on':''}" data-a="pickSession" data-k="postura">Postura</button><button class="${key==='cardio'?'on':''}" data-a="pickSession" data-k="cardio">Cardio</button></div>`;
  const adv=recoveryAdvice(TODAY),rd=readiness(TODAY);
  if(key==='postura'){const dd=S.daily[TODAY]||{};
    h+=`<div class="card"><div class="card-h"><h3>Postura diaria · 15 min</h3><span class="pill">${(dd.posture||[]).filter(Boolean).length}/6</span></div><p class="small muted" style="margin-top:0">Mejor por la tarde o antes de dormir. Corrige la cifosis: extensión torácica, retracción escapular y cuello.</p>${POSTURE.map((t,i)=>`<button class="chk ${(dd.posture||[])[i]?'on':''}" data-a="posture" data-i="${i}"><span class="box"></span><span class="lbl">${t}</span></button><details class="pg"><summary>Cómo se hace</summary><p>${esc(POSTURE_GUIDE[i]||'')}</p></details>`).join('')}</div>`;
    return h+materialPanel();}
  if(key==='cardio'){
    h+=`<div class="card"><h3>Natación · miércoles · ${S.settings.goals.swimMin}′</h3><p class="small muted">${CARDIO_TXT.natacion}</p>${guideList('Cómo hacerlo',CARDIO_GUIDE.natacion)}<button class="btn sm" data-a="cardioDone" data-s="natacion">Marcar hecho hoy</button></div>
    <div class="card"><h3>Cardio · viernes · ${S.settings.goals.cardioMin}′</h3><p class="small muted">${CARDIO_TXT.viernes}</p>${guideList('Cómo hacerlo',CARDIO_GUIDE.viernes)}<p class="small muted">Alternativa: descanso + 8.000-10.000 pasos (actívalo en Ajustes).</p><button class="btn sm" data-a="cardioDone" data-s="cardio">Marcar hecho hoy</button></div>`;
    return h+materialPanel();}
  const R=S.routine[key],dr=getDraft(key),dl=isDeload(wk);
  const done=S.workouts.find(w=>w.date===TODAY&&w.session===key);
  h+=`<div class="card"><div class="card-h"><div><h3>${esc(R.n)} · ${esc(R.f)}</h3><span class="small muted">Semana ${Math.max(1,weekIdx(wk)+1)} del programa · ${rirTarget(wk)}</span></div>${ring(rd,52)}</div>
    <div class="row wrap" style="gap:6px">${dl?'<span class="pill acc">Descarga: mitad de series</span>':''}${done?'<span class="pill ok">✓ Guardado hoy</span>':''}<span class="pill">Peso máx. ${S.settings.equipment.dbMax} kg · KB ${S.settings.equipment.kbMin}-${S.settings.equipment.kbMax} kg</span></div>
    <p class="tiny dim" style="margin:8px 0 0">${RULES}</p><p class="tiny dim" style="margin:6px 0 0">${RIR_HELP} Toca «Cómo se hace» en cada ejercicio para ver la técnica paso a paso.</p></div>`;
  if(adv)h+=`<div class="alert warn"><div class="ic"></div><div class="grow"><b>Recomendado: ${adv.level.toLowerCase()}</b><p>${adv.reasons.join(', ')}. Haz la mitad de series con RIR 3, o cambia a paseo + postura.</p></div></div>`;
  R.ex.forEach((ex,ei)=>{const st=exSt(ex.id),pr=progressFor(ex.id),cap=capacity(ex.id),sets=dr.sets[ex.id]||[];
    h+=`<div class="card ex ${ui.openEx[ex.id]?'open':''}" id="ex-${ex.id}"><button class="ex-n" data-a="toggleEx" data-id="${ex.id}"><span class="ix">${ei+1}</span><span class="grow">${esc(ex.n)}</span><span class="ex-how">${ui.openEx[ex.id]?'Ocultar':'Cómo se hace'}</span></button>
      <div class="small muted" style="margin-top:2px">${sets.length}×${repsTxt(ex)} · ${kgTxt(ex,st.kg)} · descanso ${ei<2?'2 min':'60-90 s'}</div>
      <div class="ex-note">${exGuideHTML(ex)}${st.stage>=3&&ex.hard?`<p class="gd-m"><b>Variante actual:</b> ${esc(ex.hard)}</p>`:''}</div>
      <div class="row wrap" style="gap:6px;margin-top:8px">${st.stage>0?`<span class="pill warn">Fase ${st.stage}: ${STAGES[st.stage]}</span>`:''}${cap!=null?`<span class="pill">Material ${cap}%</span>`:''}</div>
      <div class="sets"><span></span><span class="hd">Reps</span><span class="hd">Kg</span><span class="hd">RIR</span><span></span>
      ${sets.map((s,i)=>`<span class="si">${i+1}</span><input type="number" inputmode="numeric" data-ch="set" data-k="${key}" data-ex="${ex.id}" data-i="${i}" data-f="reps" value="${s.reps}" aria-label="Reps serie ${i+1}"><input type="number" inputmode="decimal" step="0.5" data-ch="set" data-k="${key}" data-ex="${ex.id}" data-i="${i}" data-f="kg" value="${s.kg}" aria-label="Kg serie ${i+1}"><input type="number" inputmode="numeric" min="0" max="5" data-ch="set" data-k="${key}" data-ex="${ex.id}" data-i="${i}" data-f="rir" value="${s.rir}" aria-label="RIR serie ${i+1}"><button class="sdone ${s.done?'on':''}" data-a="setDone" data-k="${key}" data-ex="${ex.id}" data-i="${i}" data-rest="${ei<2?120:90}" aria-label="Serie hecha">✓</button>`).join('')}</div>
      ${pr&&pr.type!=='hold'?`<div class="sug ${pr.type==='alarm'?'alarm':''}"><span>${pr.type==='alarm'?'':''}</span><span class="grow">${pr.msg}</span>${pr.type==='up'||pr.type==='stage'?`<button class="btn sm" data-a="applyProg" data-id="${ex.id}">Aplicar</button>`:''}</div>`:pr?`<p class="tiny dim" style="margin:8px 0 0">${pr.msg}</p>`:''}
    </div>`});
  h+=`<button class="btn pri block" data-a="saveWorkout" style="min-height:54px;font-size:16px;margin-bottom:8px">Guardar sesión</button><p class="tiny dim" style="text-align:center;margin:0 0 6px">Se precargan las reps, el peso y el RIR de la sesión anterior.</p>`;
  h+=materialPanel();
  const recent=[...S.workouts].sort((a,b)=>a.date<b.date?1:-1).slice(0,6);
  h+=`<div class="sec-t">Últimas sesiones</div><div class="card">${recent.length?recent.map(w=>`<div class="kv"><span>${fDate(w.date)} · ${esc(S.routine[w.session]?S.routine[w.session].n:w.session)}</span><span>${Object.values(w.ex).reduce((a,s)=>a+s.length,0)} series · ${fNum(volume(w)/1000)} t</span></div>`).join(''):'<p class="muted small">Aún no hay sesiones.</p>'}</div>`;
  return h;
}
function materialPanel(){
  const al=allAlarms();let h=`<div class="sec-t">Margen del material</div>`;
  if(al.length)h+=al.map(ex=>`<div class="alert bad"><div class="ic"></div><div class="grow"><b>Material insuficiente · ${esc(ex.n)}</b><p>Con el peso máximo y la variante más difícil haces >25 reps con RIR 2 en 2 sesiones seguidas.<br>Compra por prioridad: <b style="display:inline">${buyList().join(' → ')}</b>.</p></div></div>`).join('');
  h+=`<div class="card">`;
  for(const k in S.routine){h+=`<h4 style="margin-top:6px">${esc(S.routine[k].n)}</h4>`;
    for(const ex of S.routine[k].ex){const c=capacity(ex.id);if(c==null)continue;const st=exSt(ex.id);
      h+=`<div class="cap"><span>${esc(ex.n)}<br><span class="tiny dim">${kgTxt(ex,st.kg)} / máx ${maxFor(ex)} kg${st.stage?' · fase '+st.stage:''}</span></span><div class="bar"><i style="width:${c}%;background:${c>=90?'var(--bad)':c>=70?'var(--warn)':'var(--ok)'}"></i></div><b class="num" style="text-align:right">${c}%</b></div>`}}
  return h+`<p class="tiny dim" style="margin:8px 0 0">% = carga respecto al máximo del material (60 %) + fases de progresión agotadas (10 % cada una).</p></div>`;
}

// =====================================================================
//  VISTA · BALANCE (+ historial y métricas)
// =====================================================================
function vBalance(){
  const wk=ui.balWk,st=weekStats(wk);const sugg=suggestions(st);
  let h=`<div class="wknav"><button class="ib" data-a="balNav" data-n="-1" aria-label="Semana anterior">‹</button><div class="wkl"><b>Balance · ${weekLabel(wk)}</b><small>${weekRel(wk)}${st.cur?' · en curso':''}</small></div><button class="ib" data-a="balNav" data-n="1" aria-label="Semana siguiente">›</button></div>`;
  if(!S.weeks[wk]||!S.weeks[wk].gen)return h+`<div class="card empty"><div class="ico"></div><h3>Sin datos para esta semana</h3><p class="muted small">Genera el plan y registra bloques para ver el balance.</p></div>`+historySection();
  const tr=st.trend;
  h+=`<div class="card"><div class="score">${ring(st.score,96)}<div class="grow"><div class="small muted">Puntuación global</div><div class="big num">${st.score??'–'}<span style="font-size:20px;color:var(--tx3)">/100</span></div>
    <div class="small">${tr==null?'<span class="dim">Sin semanas previas para comparar</span>':`<span class="pill ${tr>=0?'ok':'bad'}">${tr>=0?'▲':'▼'} ${fNum(Math.abs(tr),0)} pts</span> <span class="dim">vs. media de ${st.prevN} sem.</span>`}</div></div></div>
    ${st.cur?'<p class="tiny dim" style="margin:10px 0 0">Semana en curso: los objetivos se prorratean a lo que llevas de semana.</p>':''}</div>`;
  // plan vs real
  h+=`<div class="sec-t">Plan frente a real</div><div class="card">`;
  for(const c of GOAL_CATS){const p=st.plan[c]||0,r=st.real[c]||0,g=st.goal[c],mx=Math.max(p,r,g,1),pct=st.comp[c]!=null?Math.round(st.comp[c]*100):null,dif=r-p;
    h+=`<div class="cmp"><span class="nm"><i class="sw" style="background:${col(c)}"></i>${CATS[c].n}<span class="tiny dim">${st.wts[c]}%</span></span>
      <span class="bars"><div title="Plan"><i style="width:${p/mx*100}%;background:${col(c)};opacity:.35"></i></div><div title="Real"><i style="width:${r/mx*100}%;background:${col(c)}"></i></div></span>
      <span class="v">${fH(r)} / ${fH(p)}<br><b style="color:${dif>=0?'var(--ok)':'var(--bad)'}">${dif>=0?'+':''}${fNum(dif/60)} h</b> · ${pct??'–'}%</span></div>`}
  h+=`<p class="tiny dim" style="margin:6px 0 0">Barra clara = plan · barra sólida = real · % = cumplimiento del objetivo semanal (con la ponderación indicada).</p></div>`;
  // sustituciones
  h+=`<div class="sec-t">Sustituciones</div><div class="card">${st.subs.length?st.subs.slice(0,8).map(s=>`<div class="kv"><span>${esc(s.from)} → ${esc(s.to)}</span><span>${fH(s.min)}</span></div>`).join(''):'<p class="muted small" style="margin:0">Ninguna: hiciste lo que tocaba. </p>'}</div>`;
  // cuerpo
  const b=st.body;
  h+=`<div class="sec-t">Cuerpo</div><div class="card">
    <div class="kv"><span>Sesiones de fuerza</span><span>${b.sessions}/${b.target}${b.deload?' · descarga':''}</span></div>
    <div class="kv"><span>Progresiones logradas</span><span>${b.progs}</span></div>
    <div class="kv"><span>Alertas de material</span><span style="color:${b.alarms.length?'var(--bad)':'inherit'}">${b.alarms.length?b.alarms.map(e=>esc(e.n)).join(', '):'0'}</span></div>
    <div class="kv"><span>Días de postura</span><span>${b.pDays}/7</span></div>
    <div class="kv"><span>Sueño medio</span><span>${b.sleepAvg!=null?fNum(b.sleepAvg)+' h':'–'} · ${b.under7} días &lt; 7 h</span></div>
    <div class="kv"><span>Pasos medios</span><span>${b.stepsAvg!=null?fNum(b.stepsAvg,0):'–'}</span></div></div>`;
  // mecánica
  const sp=st.study,dExam=diffDays(TODAY,S.settings.goals.examDate);
  h+=`<div class="sec-t">Mecánica · examen ${fDate(S.settings.goals.examDate)}</div><div class="card">
    <div class="row" style="align-items:flex-end;margin-bottom:8px"><div class="grow"><div class="big num" style="font-size:30px;font-weight:600;letter-spacing:-.04em;color:${sp.diff>=0?'var(--ok)':'var(--bad)'}">${sp.diff>=0?'+':'−'}${fH(Math.abs(sp.diff))}</div><div class="small muted">vas ${fH(Math.abs(sp.diff))} por ${sp.diff>=0?'delante':'detrás'} del plan base</div></div><span class="pill">${dExam>0?dExam+' días':'Examen pasado'}</span></div>
    <div class="kv"><span>Acumuladas</span><span>${fH(sp.done)} de ${fH(sp.req)}</span></div><div class="kv"><span>Pendientes hasta el examen</span><span>${fH(sp.rem)}</span></div><div class="kv"><span>Objetivo de esta semana</span><span>${fH(st.goal.estudio)}</span></div></div>`;
  // lectura
  h+=`<div class="sec-t">Lectura</div><div class="card"><div class="kv"><span>Páginas leídas</span><span>${st.reading.pages}</span></div><div class="kv"><span>Ritmo necesario</span><span>${st.reading.need} págs.</span></div><div class="bar" style="margin-top:8px"><i style="width:${st.reading.need?Math.min(100,st.reading.pages/st.reading.need*100):0}%;background:${col('lectura')}"></i></div></div>`;
  // métricas
  h+=measuresSection();
  // sugerencias
  h+=`<div class="sec-t">3 sugerencias para la semana que viene</div><div class="card">${sugg.map((t,i)=>`<div class="sugg"><b>${i+1}</b><span>${t}</span></div>`).join('')}</div>`;
  h+=historySection();
  return h;
}
function historySection(){
  const wks=Object.keys(S.weeks).filter(k=>S.weeks[k].gen&&k<=TODAY).sort();
  let h=`<div class="sec-t">Historial</div><div class="card"><h3 style="margin-bottom:6px">Cumplimiento por categoría</h3>`;
  const comps=wks.map(weekComp);
  h+=lineChart(wks.map(k=>fDate(k)),GOAL_CATS.map(c=>({n:CATS[c].n,c:col(c),v:comps.map(x=>x[c])})),{min:0,max:100,unit:'%',dec:0,h:170});
  h+=`<h3 style="margin:14px 0 6px">Puntuación</h3>`+lineChart(wks.map(k=>fDate(k)),[{n:'Puntuación',c:'var(--acc-s)',v:wks.map(weekScore)}],{min:0,max:100,dec:0,h:120});
  h+=`<div style="margin-top:8px">${[...wks].reverse().map(k=>{const s=weekScore(k);const c=s==null?'var(--card2)':s>=75?'var(--ok)':s>=50?'var(--warn)':'var(--bad)';
    return`<div class="hist" data-a="openWeekBal" data-wk="${k}"><span class="sc" style="background:color-mix(in srgb,${c} 22%,transparent);color:${c}">${s??'–'}</span><span class="grow"><b>${weekLabel(k)}</b><br><span class="small muted">${weekRel(k)}${isDeload(k)?' · descarga':''}</span></span><span class="dim">›</span></div>`}).join('')}</div></div>`;
  return h;
}

// =====================================================================
//  VISTA · AJUSTES
// =====================================================================
function vAjustes(){
  const s=S.settings,g=s.goals,e=s.equipment,sc=s.schedule,t=s.training;
  const num=(path,val,step=1,extra='')=>`<input type="number" inputmode="decimal" step="${step}" data-bind="${path}" data-type="num" value="${val}" ${extra}>`;
  const chk=(path,val,lab)=>`<button class="chk ${val?'on':''}" data-a="toggleBind" data-path="${path}"><span class="box"></span><span>${lab}</span></button>`;
  const wsum=Object.values(s.weights).reduce((a,b)=>a+(+b),0);
  let h=`<h2>Ajustes</h2>`;
  if(S.demo)h+=`<div class="demo"><span></span><span class="grow">Datos de ejemplo activos.</span><button class="btn sm pri" data-a="wipeDemo">Borrar y empezar</button></div>`;
  h+=`<details class="card" open><summary>Apariencia</summary><div class="seg"><button class="${s.theme==='dark'?'on':''}" data-a="setTheme" data-v="dark">Oscuro</button><button class="${s.theme==='light'?'on':''}" data-a="setTheme" data-v="light">Claro</button></div>
    <label class="f">Colores de las categorías</label><div class="grid2">${Object.keys(CATS).map(c=>`<label class="row small" style="gap:8px"><input type="color" data-bind="settings.colors.${c}" value="${s.colors[c]||DEF_COLORS[c]}">${CATS[c].n}</label>`).join('')}</div></details>`;
  h+=`<details class="card"><summary>Horario fijo</summary>
    <label class="f">Días de trabajo</label><div class="row" style="gap:4px">${DS.map((x,d)=>`<button class="btn sm ${sc.workDays.includes(d)?'pri':''}" style="flex:1;padding:0" data-a="toggleWorkDay" data-d="${d}">${x}</button>`).join('')}</div>
    <div class="grid2"><div><label class="f">Trabajo desde</label><input type="time" step="1800" data-bind="settings.schedule.workStart" value="${sc.workStart}"></div><div><label class="f">hasta</label><input type="time" step="1800" data-bind="settings.schedule.workEnd" value="${sc.workEnd}"></div>
    <div><label class="f">A dormir</label><input type="time" step="1800" data-bind="settings.schedule.sleep" value="${sc.sleep}"></div><div><label class="f">Levantarse</label><input type="time" step="1800" data-bind="settings.schedule.wake" value="${sc.wake}"></div></div>
    <p class="tiny dim">La app trabaja en franjas de 30 min de 6:00 a 24:00. Postura + 30 min sin pantallas antes de dormir y sin fuerza en las 2 h previas.</p></details>`;
  h+=`<details class="card"><summary>Objetivos</summary>
    <div class="grid2"><div><label class="f">Fuerza (min/sesión)</label>${num('settings.goals.strengthMin',g.strengthMin,5)}</div><div><label class="f">Postura (min/día)</label>${num('settings.goals.postureMin',g.postureMin,5)}</div>
    <div><label class="f">Natación (min)</label>${num('settings.goals.swimMin',g.swimMin,5)}</div><div><label class="f">Cardio viernes (min)</label>${num('settings.goals.cardioMin',g.cardioMin,5)}</div>
    <div><label class="f">Pasos mín.</label>${num('settings.goals.steps.0',g.steps[0],500)}</div><div><label class="f">Pasos máx.</label>${num('settings.goals.steps.1',g.steps[1],500)}</div>
    <div><label class="f">Cocinar (h/sesión)</label>${num('settings.goals.cookH',g.cookH,.5)}</div><div><label class="f">Compra (h)</label>${num('settings.goals.shopH',g.shopH,.5)}</div>
    <div><label class="f">Limpieza diaria (min)</label>${num('settings.goals.cleanDailyMin',g.cleanDailyMin,5)}</div><div><label class="f">Limpieza a fondo (h)</label>${num('settings.goals.deepCleanH',g.deepCleanH,.5)}</div>
    <div><label class="f">Lectura (min/día)</label>${num('settings.goals.readingMin',g.readingMin,5)}</div><div><label class="f">Investigación (h/sem)</label>${num('settings.goals.researchH',g.researchH,.5)}</div>
    <div><label class="f">Bloques de investigación</label>${num('settings.goals.researchBlocks',g.researchBlocks,1)}</div><div><label class="f">Examen de Mecánica</label><input type="date" data-bind="settings.goals.examDate" value="${g.examDate}"></div></div>
    <label class="f">Tema de investigación</label><input type="text" data-bind="settings.researchTopic" value="${esc(s.researchTopic)}" placeholder="p. ej. Ergonomía del puesto de trabajo">
    ${chk('settings.goals.cardioAsRest',g.cardioAsRest,'Convertir el cardio del viernes en descanso + 8.000-10.000 pasos')}
    <label class="f">Mecánica · horas por semana (plan base, con fechas límite)</label>
    <table class="tbl"><tr><th>Desde</th><th>Hasta</th><th>h/sem</th><th></th></tr>${g.studyTargets.map((x,i)=>`<tr><td><input type="date" data-bind="settings.goals.studyTargets.${i}.from" value="${x.from||''}"></td><td><input type="date" data-bind="settings.goals.studyTargets.${i}.to" value="${x.to||''}"></td><td><input type="number" step="0.5" data-bind="settings.goals.studyTargets.${i}.h" data-type="num" value="${x.h}" style="width:64px"></td><td><button class="btn sm ghost" data-a="delTarget" data-i="${i}" aria-label="Quitar tramo">✕</button></td></tr>`).join('')}</table>
    <button class="btn sm" data-a="addTarget" style="margin-top:6px">Tramo</button>
    <label class="f">Cuenta de horas desde</label><input type="date" data-bind="settings.goals.studyStart" value="${g.studyStart||''}">
    <button class="btn block" data-a="regenWeek" style="margin-top:12px">Regenerar el plan de esta semana</button></details>`;
  h+=`<details class="card"><summary>Ponderación del balance</summary><div class="grid2">${GOAL_CATS.map(c=>`<div><label class="f">${CATS[c].n} (%)</label>${num('settings.weights.'+c,s.weights[c],1)}</div>`).join('')}</div>
    <p class="small ${wsum===100?'muted':''}" style="color:${wsum===100?'':'var(--warn)'}">Suma: ${wsum}%${wsum===100?'':' (se normaliza igualmente)'}. En las 2 semanas previas al examen, Estudio sube al 45 % restando a Investigación y Lectura.</p></details>`;
  const dy=s.daily||{};
  h+=rulesCard();
  h+=`<details class="card"><summary>Día a día (reajuste)</summary><p class="small muted" style="margin-top:0">Valores por defecto del formulario «Ajustar mi día». Cada día puedes cambiarlos.</p>
    <label class="f">Texto del recado de la tarde</label><input type="text" data-bind="settings.daily.pickupLabel" value="${esc(dy.pickupLabel||'')}">
    <div class="grid2"><div><label class="f">Salgo normalmente a las</label><input type="time" data-bind="settings.daily.pickupStart" value="${dy.pickupStart||'19:30'}"></div><div><label class="f">Vuelvo a las</label><input type="time" data-bind="settings.daily.pickupEnd" value="${dy.pickupEnd||'20:30'}"></div></div>
    ${chk('settings.daily.eatOnArrival',dy.eatOnArrival,'Reservar 30 min para comer y descansar al llegar (no se entrena justo después)')}</details>`;
  h+=`<details class="card"><summary>Medidas corporales</summary><label class="f">Frecuencia del recordatorio</label><div class="seg"><button class="${s.measureFreq!=="diaria"?"on":""}" data-a="setMeasureFreq" data-v="semanal">Semanal</button><button class="${s.measureFreq==="diaria"?"on":""}" data-a="setMeasureFreq" data-v="diaria">Diaria</button></div>${s.measureFreq!=="diaria"?`<label class="f">Día de medir</label><select data-bind="settings.measureDay" data-type="num">${DAYS.map((x,i)=>`<option value="${i}" ${+s.measureDay===i?"selected":""}>${x}</option>`).join("")}</select>`:""}<p class="tiny dim" style="margin:10px 0 0">Puedes registrar medidas cualquier día; la frecuencia solo decide cuándo te lo recuerda la pantalla Hoy. Todas las medidas son opcionales.</p></details>`;
  h+=`<details class="card"><summary>Suplementos</summary>${s.supplements.length?s.supplements.map(x=>`<div class="kv"><span>${esc(x.name)} <span class="dim small">· ${esc(x.moment||'')}</span></span><button class="btn sm ghost" data-a="delSupp" data-id="${x.id}" aria-label="Quitar">✕</button></div>`).join(''):'<p class="muted small">Lista vacía.</p>'}<button class="btn sm" data-a="suppSheet" style="margin-top:8px">Añadir suplemento</button></details>`;
  h+=`<details class="card"><summary>Material y entrenamiento</summary><div class="grid2">
    <div><label class="f">Mancuernas máx. (kg c/u)</label>${num('settings.equipment.dbMax',e.dbMax,1)}</div><div><label class="f">Salto mancuernas (kg)</label>${num('settings.equipment.dbStep',e.dbStep,.5)}</div>
    <div><label class="f">Kettlebell mín. (kg)</label>${num('settings.equipment.kbMin',e.kbMin,1)}</div><div><label class="f">Kettlebell máx. (kg)</label>${num('settings.equipment.kbMax',e.kbMax,1)}</div>
    <div><label class="f">Salto kettlebell (kg)</label>${num('settings.equipment.kbStep',e.kbStep,1)}</div><div><label class="f">Inicio del programa</label><input type="date" data-bind="settings.training.programStart" value="${t.programStart}"></div>
    <div><label class="f">Descarga cada (semanas)</label>${num('settings.training.deloadEvery',t.deloadEvery,1)}</div><div><label class="f">Semanas de adaptación</label>${num('settings.training.adaptWeeks',t.adaptWeeks,1)}</div></div>
    ${chk('settings.training.alignExam',t.alignExam,'Hacer coincidir la descarga con la semana del examen')}
    ${chk('settings.equipment.pullup',e.pullup,'Tengo barra de dominadas')}${chk('settings.equipment.bands',e.bands,'Tengo bandas elásticas')}${chk('settings.equipment.dbHeavy',e.dbHeavy,'Tengo mancuernas de más de 30 kg')}</details>`;
  h+=`<details class="card"><summary>Importar plan (Mecánica o rutina)</summary>
    <p class="small muted" style="margin-top:0">Pega texto o JSON. Cada línea de texto: <code>fecha|día inicio-fin título</code>. Ejemplos:</p>
    <pre class="tiny" style="white-space:pre-wrap;background:var(--bg2);padding:10px;border-radius:10px;margin:0 0 8px">2026-12-01 17:00-19:00 Tema 3 · Cinemática
sábado 09:00 2h Problemas de dinámica
05/12 10:00-11:30 Repaso tema 1-2
{"tipo":"estudio","bloques":[{"fecha":"2026-12-02","inicio":"17:00","fin":"19:00","titulo":"Tema 4"}]}
{"tipo":"rutina","sesion":"torsoA","nombre":"Torso A","ejercicios":[{"nombre":"Remo","series":4,"reps":"8-12","peso":16,"tipo":"db1","nota":"..."}]}</pre>
    <p class="tiny dim">Los días de la semana se aplican a la semana que estás viendo en «Semana». Los bloques importados quedan fijados y el resto del plan se recoloca.</p>
    <textarea id="importTxt" placeholder="Pega aquí tu plan…"></textarea><button class="btn pri block" data-a="doImport" style="margin-top:8px">Convertir en bloques</button><div id="importRes" class="small" style="margin-top:8px"></div></details>`;
  const lb=s.lastBackup;
  h+=`<details class="card" open><summary>Datos y copia de seguridad</summary>
    <p class="small muted" style="margin-top:0">Todo se guarda en este dispositivo (IndexedDB, esquema v${S.schemaVersion}). Última copia exportada: <b>${lb?fDate(lb)+' (hace '+diffDays(lb,TODAY)+' días)':'nunca'}</b>.</p>
    <div class="grid2"><button class="btn" data-a="export">Exportar JSON</button><button class="btn" data-a="importFile">Importar JSON</button></div>
    ${chk('settings.backupReminder',s.backupReminder,'Recordatorio semanal para hacer la copia')}
    <div class="grid2" style="margin-top:10px">${S.demo?'<button class="btn pri" data-a="wipeDemo">Borrar ejemplo y empezar</button>':'<button class="btn" data-a="loadDemo">Cargar datos de ejemplo</button>'}<button class="btn danger" data-a="wipeAll">Borrar todo</button></div></details>
    ${appCard()}
    <p class="tiny dim" style="text-align:center">Mi Semana v${APP_VERSION} · zona horaria Europe/Madrid</p>`;
  return h;
}

