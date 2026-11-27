'use strict';
/* =====================================================================
   PLANIFICAR A MANO · plantillas, franjas «desde–hasta» y planes fijos
   - Plantillas predefinidas (sesiones, Mecánica, casa…) + plantillas tuyas.
   - Cualquier día, también sábado y domingo, en la franja que elijas.
   - «Repetir cada semana»: regla fija que el generador respeta siempre.
   Lo que añades a mano queda fijado (no se mueve al regenerar) y, si es
   una tarea del plan automático (p. ej. Torso A), el generador no la duplica.
   ===================================================================== */
function builtinTemplates(){
  const r=Object.entries(S.routine).map(([k,x])=>({id:'t-'+k,grp:'Cuerpo',t:'Fuerza · '+x.n,c:'cuerpo',s:'fuerza',k,g:'str'+k,len:2,m:S.settings.goals.strengthMin}));
  const g=S.settings.goals;
  return[...r,
    {id:'t-swim',grp:'Cuerpo',t:`Natación ${g.swimMin}′`,c:'cuerpo',s:'natacion',g:'swim',len:2,m:g.swimMin},
    {id:'t-cardio',grp:'Cuerpo',t:`Cardio ${g.cardioMin}′`,c:'cuerpo',s:'cardio',g:'cardio',len:2,m:g.cardioMin},
    {id:'t-walk',grp:'Cuerpo',t:'Paseo / pasos',c:'cuerpo',s:'cardio',len:1},
    {id:'t-post',grp:'Cuerpo',t:'Postura + desconexión',c:'cuerpo',s:'postura',g:'post',gd:1,len:1,m:g.postureMin},
    {id:'t-mec1',grp:'Estudio',t:'Mecánica',c:'estudio',s:'mecanica',len:2},
    {id:'t-mec15',grp:'Estudio',t:'Mecánica',c:'estudio',s:'mecanica',len:3},
    {id:'t-mec2',grp:'Estudio',t:'Mecánica',c:'estudio',s:'mecanica',len:4},
    {id:'t-cook',grp:'Casa',t:'Cocinar para varios días',c:'casa',s:'cocinar',g:'cook0',len:4},
    {id:'t-shop',grp:'Casa',t:'Compra semanal',c:'casa',s:'compras',g:'shop',len:2},
    {id:'t-clean',grp:'Casa',t:'Limpieza diaria',c:'casa',s:'limpieza',g:'clean',gd:1,len:1,m:g.cleanDailyMin},
    {id:'t-deep',grp:'Casa',t:'Limpieza a fondo',c:'casa',s:'limpieza',g:'deep',len:3},
    {id:'t-read',grp:'Lectura e investigación',t:'Lectura (papel)',c:'lectura',s:'lectura',g:'read',gd:1,len:1,m:g.readingMin},
    {id:'t-inv',grp:'Lectura e investigación',t:'Investigación'+(S.settings.researchTopic?': '+S.settings.researchTopic:''),c:'investigacion',s:'investigacion',g:'inv0',len:3},
    {id:'t-meal',grp:'Otros',t:'Comida',c:'comidas',s:'comidas',len:2},
    {id:'t-novia',grp:'Otros',t:'Plan con mi novia',c:'libre',s:'libre',len:4},
    {id:'t-ocio',grp:'Otros',t:'Ocio / tiempo libre',c:'libre',s:'libre',len:2},
    {id:'t-errand',grp:'Otros',t:'Recados',c:'comidas',s:'comidas',len:2}];
}
const allTemplates=()=>[...builtinTemplates(),...(S.templates||[]).map(t=>({...t,grp:'Mis plantillas'}))];
const tplById=id=>allTemplates().find(t=>t.id===id);
const endLabel=i=>i>=NS?'24:00':slotLabel(i);
const endOptions=(sel,from=1)=>{let h='';for(let i=from;i<=NS;i++)h+=`<option value="${i}" ${i===sel?'selected':''}>${endLabel(i)}</option>`;return h};

// coloca un plan en la franja [a,z) del día d; sustituye lo que no sea fijo
function placePlan(wk,d,a,z,o){
  const w=W(wk);if(!w.gen)generatePlan(wk);const P=w.plan[d];
  for(let i=a;i<z;i++){const c=P[i];if(c&&c.fx)return{err:`Choca con «${c.t}» a las ${slotLabel(i)}. Cambia la franja${c.c==='compromiso'?' o quita el bloqueo':''}.`}}
  const rep=new Set();
  for(let i=a;i<z;i++){const c=P[i];if(!c)continue;rep.add(c.t);const id=c.id;for(let j=0;j<NS;j++)if(P[j]&&P[j].id===id)P[j]=null}
  const id=uid();let rem=o.m&&(z-a)===o.len?o.m:(z-a)*30;
  for(let i=a;i<z;i++){const m=Math.min(30,Math.max(rem,0));rem-=30;P[i]={c:o.c,s:o.s||o.c,t:o.t,k:o.k||null,g:o.g?(o.gd?o.g+d:o.g):null,pin:true,id,m:m||30}}
  return{rep:[...rep]};
}
// reglas semanales: se aplican dentro de generatePlan (después del sueño y los bloqueos)
function applyRecurring(P,wk,notes){
  const sc=S.settings.schedule,ws=t2s(sc.workStart),we=t2s(sc.workEnd);
  for(const r of S.recurring||[])for(const d of r.days){
    const a=clamp(t2s(r.start),0,NS),z=clamp(r.end==='24:00'?NS:t2s(r.end),0,NS);if(z<=a)continue;
    let clash=null;for(let i=a;i<z;i++){const c=P[d][i];if(c&&(c.fx||c.pin)){clash=c.t;break}if(sc.workDays.includes(d)&&i>=ws&&i<we){clash='Trabajo';break}}
    if(clash){notes.push(`Plan fijo «${r.t}» no cabe el ${DAYS[d].toLowerCase()} (choca con ${clash})`);continue}
    const id='rec-'+r.id+'-'+d;let rem=r.m&&(z-a)===r.len?r.m:(z-a)*30;
    for(let i=a;i<z;i++){const m=Math.min(30,Math.max(rem,0));rem-=30;P[d][i]={c:r.c,s:r.s,t:r.t,k:r.k||null,g:r.g?(r.gd?r.g+d:r.g):null,pin:true,rec:r.id,id,m:m||30}}
  }
}
function firstFreeSlot(wk,d){
  const P=W(wk).plan[d],isT=addDays(wk,d)===TODAY;const from=isT?Math.max(0,nowSlot()+1):t2s('09:00');
  for(let i=from;i<NS-1;i++)if(!P[i]&&!P[i+1])return i;
  for(let i=0;i<NS;i++)if(!P[i])return i;return t2s('09:00');
}

// ---------- hoja «Planificar» ----------
function planSheet(wk,d,a,z){
  if(!(S.weeks[wk]&&S.weeks[wk].gen))generatePlan(wk);
  z=z??Math.min(NS,a+2);
  window._pl={wk,d,tpl:null,days:[d],repeat:false,save:false};
  const groups=[];for(const t of allTemplates()){let g=groups.find(x=>x.n===t.grp);if(!g){g={n:t.grp,l:[]};groups.push(g)}g.l.push(t)}
  sheet(`<h3>Planificar</h3><p class="small muted" style="margin:4px 0 0">Elige la franja y una plantilla, o crea un plan nuevo. Queda fijado: no se mueve al regenerar.</p>
    <div class="grid3"><div><label class="f">Día</label><select id="plD">${DAYS.map((x,k)=>`<option value="${k}" ${k===d?'selected':''}>${x.slice(0,3)} ${pd(addDays(wk,k)).getUTCDate()}</option>`).join('')}</select></div>
      <div><label class="f">Desde</label><select id="plA" data-ch="plA">${slotOptions(a)}</select></div>
      <div><label class="f">Hasta</label><select id="plZ">${endOptions(z)}</select></div></div>
    ${groups.map(g=>`<h4>${esc(g.n)}</h4><div class="tplgrid">${g.l.map(t=>`<button data-a="pickTpl" data-id="${t.id}"><i class="sw" style="background:${col(t.c)}"></i><span>${esc(t.t)}</span><small>${fNum(t.len/2)} h</small>${g.n==='Mis plantillas'?`<b class="tpl-del" data-a="delTpl" data-id="${t.id}" title="Borrar plantilla">✕</b>`:''}</button>`).join('')}</div>`).join('')}
    <h4>O un plan nuevo</h4>
    <div class="grid2"><input type="text" id="plT" placeholder="Nombre (p. ej. Cena con amigos)"><select id="plC">${catOptions('libre|libre')}</select></div>
    <button class="chk" data-a="plToggle" data-k="save" id="plSave"><span class="box"></span><span>Guardar como plantilla</span></button>
    <button class="chk" data-a="plToggle" data-k="repeat" id="plRep"><span class="box"></span><span>Repetir cada semana</span></button>
    <div id="plDays" hidden><label class="f">Qué días</label><div class="daypick">${DS.map((x,k)=>`<button class="${k===d?'on':''}" data-a="plDay" data-d="${k}">${x}</button>`).join('')}</div></div>
    <button class="btn pri block" data-a="planAdd" style="margin-top:14px;min-height:50px">Añadir al plan</button>
    <button class="btn ghost block" data-a="planRegister" style="margin-top:6px">Registrar lo que hice en esta franja</button>`);
}
const isPastSlot=(wk,d,i)=>{const k=addDays(wk,d);return k<TODAY||(k===TODAY&&i<nowSlot())};
Object.assign(A,{
  // hueco vacío: si ya pasó, registrar; si no, planificar
  openSlot(el){const i=+el.dataset.i,wk=el.dataset.wk,d=+el.dataset.d;if(i<0||i>=NS)return;isPastSlot(wk,d,i)?openSlotSheet(wk,d,i):planSheet(wk,d,i)},
  wgCol(el,ev){const r=el.getBoundingClientRect();const i=clamp(Math.floor((ev.clientY-r.top)/WGH),0,NS-1);const wk=el.dataset.wk,d=+el.dataset.d;
    const c=S.weeks[wk].plan[d][i];if(c)openBlockSheet(wk,d,c.id);else isPastSlot(wk,d,i)?openSlotSheet(wk,d,i):planSheet(wk,d,i)},
  planNew(){const a=firstFreeSlot(ui.wk,ui.day);planSheet(ui.wk,ui.day,a)},
  replaceTpl(){const{wk,d,id}=window._blk;const idx=[];S.weeks[wk].plan[d].forEach((c,i)=>{if(c&&c.id===id)idx.push(i)});planSheet(wk,d,idx[0],idx[idx.length-1]+1)},
  pickTpl(el,ev){if(ev&&ev.target.closest('.tpl-del'))return;const t=tplById(el.dataset.id);if(!t)return;window._pl.tpl=t.id;
    document.querySelectorAll('.tplgrid button').forEach(b=>b.classList.toggle('on',b===el));
    const a=+$('#plA').value;$('#plZ').value=String(Math.min(NS,a+t.len));$('#plT').value='';$('#plT').placeholder=t.t;$('#plC').value=t.c+'|'+t.s},
  delTpl(el){S.templates=(S.templates||[]).filter(t=>t.id!==el.dataset.id);save();el.closest('button').remove();toast('Plantilla borrada')},
  plToggle(el){const k=el.dataset.k;window._pl[k]=!window._pl[k];el.classList.toggle('on',window._pl[k]);if(k==='repeat')$('#plDays').hidden=!window._pl.repeat},
  plDay(el){const d=+el.dataset.d,a=window._pl.days,i=a.indexOf(d);if(i>=0)a.splice(i,1);else a.push(d);el.classList.toggle('on',a.includes(d))},
  planRegister(){const p=window._pl;openSlotSheet(p.wk,+$('#plD').value,+$('#plA').value)},
  planAdd(){
    const p=window._pl,d=+$('#plD').value,a=+$('#plA').value,z=+$('#plZ').value;
    if(z<=a){toast('La hora de fin debe ser posterior a la de inicio');return}
    const name=$('#plT').value.trim(),tpl=p.tpl?tplById(p.tpl):null;const[c,s]=$('#plC').value.split('|');
    const o=tpl&&!name?{...tpl}:{t:name||(tpl?tpl.t:subName(c,s)),c,s,k:tpl&&tpl.c===c?tpl.k:null,g:tpl&&tpl.c===c&&!name?tpl.g:null,gd:tpl&&tpl.gd,len:z-a};
    if(p.save&&!tpl||p.save&&name){S.templates=S.templates||[];S.templates.push({id:'u-'+uid(),t:o.t,c:o.c,s:o.s,len:z-a})}
    if(p.repeat){
      if(!p.days.length){toast('Elige al menos un día');return}
      S.recurring=S.recurring||[];S.recurring.push({id:uid(),days:[...p.days].sort(),start:slotLabel(a),end:endLabel(z),t:o.t,c:o.c,s:o.s,k:o.k||null,g:o.g||null,gd:o.gd?1:0,m:o.m||null,len:o.len||z-a});
      const cw=weekStart(TODAY);for(const wk of new Set([p.wk,cw]))if(S.weeks[wk]&&S.weeks[wk].gen)generatePlan(wk);
      const n=(S.weeks[p.wk].notes||[]).filter(x=>x.includes('«'+o.t+'»'));
      save();closeSheet();ui.day=d;render();toast(n.length?n[0]:`Plan fijo añadido: ${p.days.map(x=>DS[x]).join(' ')} · ${slotLabel(a)}–${endLabel(z)}`);return}
    const r=placePlan(p.wk,d,a,z,o);if(r.err){toast(r.err);return}
    generatePlan(p.wk); // recoloca lo sustituido y evita duplicar la misma sesión otro día
    save();closeSheet();ui.day=d;render();toast(r.rep.length?`Añadido. Sustituye a ${r.rep.join(', ')}; lo demás se ha recolocado.`:`Añadido: ${o.t} · ${slotLabel(a)}–${endLabel(z)}`)},
  delRule(el){S.recurring=(S.recurring||[]).filter(r=>r.id!==el.dataset.id);const cw=weekStart(TODAY);for(let k=cw;k<=addDays(cw,7);k=addDays(k,7))if(S.weeks[k]&&S.weeks[k].gen)generatePlan(k);save();render();toast('Plan fijo eliminado')}
});
// al cambiar «Desde», «Hasta» se mueve con la duración de la plantilla elegida (o se corrige si queda antes)
document.addEventListener('change',e=>{if(e.target.id!=='plA'||!window._pl)return;const a=+$('#plA').value,z=+$('#plZ').value,t=window._pl.tpl?tplById(window._pl.tpl):null;
  if(z<=a||t)$('#plZ').value=String(Math.min(NS,a+(t?t.len:2)))});

function rulesCard(){
  const rs=S.recurring||[],ts=S.templates||[];
  return`<details class="card"><summary>Planes fijos y plantillas</summary>
    <p class="small muted" style="margin-top:0">Se crean desde Semana: toca un hueco o «Añadir plan» y marca «Repetir cada semana» o «Guardar como plantilla».</p>
    <h4>Planes fijos cada semana</h4>${rs.length?rs.map(r=>`<div class="kv"><span><span class="sw" style="background:${col(r.c)};margin-right:6px"></span>${esc(r.t)}<br><span class="tiny dim">${r.days.map(x=>DS[x]).join(' ')} · ${r.start}–${r.end}</span></span><button class="btn sm ghost" data-a="delRule" data-id="${r.id}" aria-label="Eliminar">✕</button></div>`).join(''):'<p class="small muted" style="margin:0">Ninguno todavía.</p>'}
    <h4>Mis plantillas</h4>${ts.length?ts.map(t=>`<div class="kv"><span><span class="sw" style="background:${col(t.c)};margin-right:6px"></span>${esc(t.t)} <span class="tiny dim">· ${fNum(t.len/2)} h</span></span><button class="btn sm ghost" data-a="delTplS" data-id="${t.id}" aria-label="Eliminar">✕</button></div>`).join(''):'<p class="small muted" style="margin:0">Ninguna todavía.</p>'}</details>`;
}
A.delTplS=el=>{S.templates=(S.templates||[]).filter(t=>t.id!==el.dataset.id);save();render()};
