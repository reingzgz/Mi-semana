'use strict';
// =====================================================================
//  SHEETS
// =====================================================================
function openBlockSheet(wk,d,id){
  const w=S.weeks[wk];const b=dayBlocks(wk,d).find(x=>x.id===id);if(!b)return;const c=b.cell,st=blockStatus(wk,d,b);const total=w.plan[d].filter(x=>x&&x.id===id).reduce((a,x)=>a+x.m,0);
  window._blk={wk,d,id};
  sheet(`<div class="row"><span class="sw" style="background:${col(c.c)};width:14px;height:14px"></span><span class="small muted">${DAYS[d]} ${fDate(addDays(wk,d))} · ${slotLabel(b.start)}–${slotLabel(b.start+b.len)}</span></div>
    <h3 style="margin-top:6px">${esc(c.t)}${c.pin?' · fijado':''}</h3><div class="small muted">${subName(c.c,c.s)} · ${total} min planificados ${st.k!=='none'?`· <b>${({done:'hecho ✓',partial:'parcial ◐',other:'otra cosa ↔',skip:'no hecho ✗'})[st.k]}</b>`:''}</div>
    <h4>Registrar</h4>
    <button class="opt pri" data-a="logDone"><span class="e">✓</span>Hecho como estaba planeado</button>
    <button class="opt" data-a="showOther"><span class="e">↔</span>Hice otra cosa</button>
    <div id="otherBox" hidden><div class="catgrid">${Object.entries(CATS).flatMap(([cc,o])=>Object.entries(o.subs).filter(([s])=>s!=='suplementos').map(([s,n])=>`<button data-a="logOther" data-c="${cc}" data-s="${s}"><i class="sw" style="background:${col(cc)}"></i>${n}</button>`)).join('')}</div></div>
    <button class="opt" data-a="showPartial"><span class="e">◐</span>Solo una parte</button>
    <div id="partialBox" hidden style="padding:8px 4px"><input type="range" id="partialR" min="0" max="${total}" step="5" value="${Math.round(total/2/5)*5}" style="width:100%" oninput="document.getElementById('partialV').textContent=this.value"><div class="row"><span class="grow">Hice <b id="partialV">${Math.round(total/2/5)*5}</b> de ${total} min</span><button class="btn sm pri" data-a="logPartial">Guardar</button></div></div>
    <div class="grid2"><button class="opt" data-a="logSkip"><span class="e">✗</span>No lo hice</button><button class="opt" data-a="logClear"><span class="e">↺</span>Borrar registro</button></div>
    ${c.fx?`<p class="tiny dim" style="margin-top:12px">${c.c==='compromiso'?'Bloqueo: edítalo desde Bloqueos.':'Bloque fijo: se cambia en Ajustes → Horario fijo.'}</p>`:`<h4>Plan</h4><div class="grid2"><button class="opt" data-a="replaceTpl"><span class="e"></span>Cambiar por plantilla</button><button class="opt" data-a="editBlock"><span class="e">✎</span>Editar</button><button class="opt" data-a="moveSheet"><span class="e">⇄</span>Mover</button><button class="opt" data-a="pinBlock"><span class="e"></span>${c.pin?'Desfijar':'Fijar'}</button><button class="opt" data-a="delBlock"><span class="e"></span>Eliminar</button></div>`}`);
}
function openSlotSheet(wk,d,i){
  window._slot={wk,d,i};const w=W(wk);const r=w.real[d][i];
  sheet(`<div class="small muted">${DAYS[d]} ${fDate(addDays(wk,d))} · ${slotLabel(i)}–${slotLabel(i+1)}</div><h3 style="margin-top:4px">Hueco libre</h3>${r?`<p class="small">Registrado: <b>${subName(r.c,r.s)}</b></p>`:''}
    <h4>Registrar lo que hice (30 min)</h4><div class="catgrid">${Object.entries(CATS).flatMap(([cc,o])=>Object.entries(o.subs).filter(([s])=>s!=='suplementos').map(([s,n])=>`<button data-a="slotReal" data-c="${cc}" data-s="${s}"><i class="sw" style="background:${col(cc)}"></i>${n}</button>`)).join('')}</div>
    ${r?'<button class="opt" data-a="slotRealClear"><span class="e">↺</span>Borrar registro</button>':''}
    <h4>Planificar aquí</h4><select id="nbC">${catOptions('estudio|mecanica')}</select><div class="grid2" style="margin-top:8px"><input type="text" id="nbT" placeholder="Título (opcional)"><select id="nbL">${durOptions(2)}</select></div>
    <button class="btn pri block" data-a="slotPlan" style="margin-top:8px">Añadir al plan (fijado)</button>`);
}
function blocksSheet(){
  const wk=ui.wk;const list=[...S.blocks].sort((a,b)=>a.date<b.date?-1:1).filter(b=>(b.to||b.date)>=addDays(TODAY,-30));
  sheet(`<h3>Bloqueos</h3><p class="small muted">Compromisos que el plan nunca pisa. Al guardar, las tareas desplazadas se recolocan.</p>
    ${list.length?list.map(b=>`<div class="kv"><span><b>${esc(b.name)}</b><br><span class="small muted">${fDate(b.date)}${b.allDay?(b.to&&b.to!==b.date?' → '+fDate(b.to):'')+' · día completo':' · '+b.start+'–'+b.end}</span></span><button class="btn sm ghost" data-a="delBlk" data-id="${b.id}" aria-label="Eliminar">✕</button></div>`).join(''):'<p class="muted small">No hay bloqueos.</p>'}
    <h4>Nuevo bloqueo</h4><input type="text" id="bkN" placeholder="Nombre (p. ej. Médico)">
    <div class="grid2" style="margin-top:8px"><div><label class="f">Fecha</label><input type="date" id="bkD" value="${addDays(wk,ui.day)}"></div><div><label class="f">Hasta (día completo)</label><input type="date" id="bkTo"></div>
    <div><label class="f">Inicio</label><input type="time" id="bkS" value="18:00" step="1800"></div><div><label class="f">Fin</label><input type="time" id="bkE" value="20:00" step="1800"></div></div>
    <button class="chk" data-a="toggleChk" id="bkAll"><span class="box"></span><span>Día completo</span></button>
    <button class="btn pri block" data-a="addBlk" style="margin-top:8px">Guardar y recolocar el plan</button>`);
}
function moveSheet(){const{wk,d,id}=window._blk;const b=dayBlocks(wk,d).find(x=>x.id===id);
  sheet(`<h3>Mover «${esc(b.cell.t)}»</h3><div class="grid2"><div><label class="f">Día</label><select id="mvD">${DAYS.map((x,i)=>`<option value="${i}" ${i===d?'selected':''}>${x}</option>`).join('')}</select></div><div><label class="f">Inicio</label><select id="mvS">${slotOptions(b.start)}</select></div></div><button class="btn pri block" data-a="doMove" style="margin-top:12px">Mover y fijar</button>`)}
function editSheet(){const{wk,d,id}=window._blk;const b=dayBlocks(wk,d).find(x=>x.id===id);const c=b.cell;
  sheet(`<h3>Editar bloque</h3><label class="f">Categoría</label><select id="edC">${catOptions(c.c+'|'+c.s)}</select><label class="f">Título</label><input type="text" id="edT" value="${esc(c.t)}"><label class="f">Duración</label><select id="edL">${durOptions(b.len)}</select><button class="btn pri block" data-a="doEdit" style="margin-top:12px">Guardar (queda fijado)</button>`)}
function suppSheet(){sheet(`<h3>Añadir suplemento</h3><label class="f">Nombre</label><input type="text" id="spN" placeholder="p. ej. Creatina 5 g"><label class="f">Momento</label><select id="spM">${['Desayuno','Comida','Cena','Antes de dormir','Pre-entreno','Post-entreno'].map(x=>`<option>${x}</option>`).join('')}</select><button class="btn pri block" data-a="addSupp" style="margin-top:12px">Añadir</button>`)}
function bookSheet(){const bk=bookFor(ym(TODAY));sheet(`<h3>Libro de ${MES[pd(TODAY).getUTCMonth()]}</h3><label class="f">Título</label><input type="text" id="bkTi" value="${bk?esc(bk.title):''}"><label class="f">Número de páginas</label><input type="number" id="bkPg" inputmode="numeric" value="${bk?bk.pages:''}"><label class="f">Página actual</label><input type="number" id="bkCu" inputmode="numeric" value="${bk?bk.current:0}"><button class="btn pri block" data-a="saveBook" style="margin-top:12px">Guardar</button>`)}
function booksYear(){const y=TODAY.slice(0,4);const l=S.books.filter(b=>b.month.startsWith(y)).sort((a,b)=>a.month<b.month?-1:1);
  sheet(`<h3>Libros de ${y}</h3>${l.map(b=>`<div class="kv"><span><b>${esc(b.title)}</b><br><span class="small muted">${MES[+b.month.slice(5)-1]} · ${b.pages} págs.</span></span><span>${b.finished?'✓':Math.round(b.current/b.pages*100)+'%'}</span></div>`).join('')||'<p class="muted">Aún no hay libros.</p>'}<p class="small muted">${l.filter(b=>b.finished).length} terminados · objetivo: 12 al año.</p>`)}

