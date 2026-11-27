'use strict';
// =====================================================================
//  IMPORTACIÓN
// =====================================================================
const DAYMAP={lunes:0,lun:0,martes:1,mar:1,miercoles:2,'miércoles':2,mie:2,'mié':2,jueves:3,jue:3,viernes:4,vie:4,sabado:5,'sábado':5,sab:5,'sáb':5,domingo:6,dom:6};
function normDate(x){if(!x)return null;x=String(x).trim().toLowerCase().replace(/[:,]$/,'');
  if(/^\d{4}-\d{2}-\d{2}$/.test(x))return x;
  let m=x.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/);if(m){let y=m[3]?(m[3].length===2?'20'+m[3]:m[3]):TODAY.slice(0,4);let k=`${y}-${pad(m[2])}-${pad(m[1])}`;if(!m[3]&&diffDays(TODAY,k)<-60)k=`${+y+1}-${pad(m[2])}-${pad(m[1])}`;return k}
  if(x in DAYMAP)return addDays(ui.wk||weekStart(TODAY),DAYMAP[x]);return null}
const nt=t=>{const m=String(t||'').replace('.',':').match(/^(\d{1,2}):(\d{2})$/);return m?`${pad(m[1])}:${m[2]}`:null};
const addMinT=(t,min)=>{const[h,m]=t.split(':').map(Number);return hm(h*60+m+Math.round(min))};
function parseImport(txt){
  txt=txt.trim();const blocks=[],errors=[];let routine=null;
  if(/^[\[{]/.test(txt)){try{const j=JSON.parse(txt);
      if(j.tipo==='rutina'||j.ejercicios)routine=j;
      else{const arr=Array.isArray(j)?j:(j.bloques||j.blocks||[]);arr.forEach((b,i)=>{const date=normDate(b.fecha||b.date||b.dia),st=nt(b.inicio||b.start);if(!date||!st){errors.push(`Bloque ${i+1}: falta fecha o hora`);return}
        const en=nt(b.fin||b.end)||addMinT(st,(+(b.horas||b.h||2))*60);blocks.push({date,start:st,end:en,title:b.titulo||b.title||b.tema||'Mecánica'})})}
    }catch(e){errors.push('JSON no válido: '+e.message)}}
  else txt.split(/\n+/).forEach((ln,ix)=>{ln=ln.trim();if(!ln||ln.startsWith('#'))return;
    let m=ln.match(/^(\S+)\s+(\d{1,2}[:.]\d{2})\s*(?:-|–|a)\s*(\d{1,2}[:.]\d{2})\s*(.*)$/i);
    let date,st,en,title;
    if(m){date=normDate(m[1]);st=nt(m[2]);en=nt(m[3]);title=m[4]}
    else{m=ln.match(/^(\S+)\s+(\d{1,2}[:.]\d{2})\s+(\d+(?:[.,]\d+)?)\s*h\s*(.*)$/i);if(m){date=normDate(m[1]);st=nt(m[2]);en=st&&addMinT(st,parseFloat(m[3].replace(',','.'))*60);title=m[4]}}
    if(!date||!st||!en){errors.push(`Línea ${ix+1} no reconocida: «${ln.slice(0,40)}»`);return}
    blocks.push({date,start:st,end:en,title:(title||'Mecánica').replace(/^[-·:\s]+/,'')})});
  return{blocks,routine,errors};
}
function applyImport(res){
  const out=[];const touched=new Set();
  for(const b of res.blocks){const wk=weekStart(b.date),d=dow(b.date);if(!(S.weeks[wk]&&S.weeks[wk].gen))generatePlan(wk);const w=S.weeks[wk];
    const a=clamp(t2s(b.start),0,NS),z=clamp(t2s(b.end),0,NS);if(z<=a){out.push(`✗ ${b.title}: horario no válido`);continue}
    let clash=false;for(let i=a;i<z;i++){const c=w.plan[d][i];if(c&&c.fx){clash=true;break}}
    if(clash){out.push(`✗ ${fDate(b.date)} ${b.start} «${b.title}»: choca con sueño/trabajo/compromiso`);continue}
    const id=uid();for(let i=a;i<z;i++)w.plan[d][i]={c:'estudio',s:'mecanica',t:b.title,pin:true,id,m:30,imp:1};
    touched.add(wk);out.push(`✓ ${fDate(b.date)} ${b.start}-${b.end} «${b.title}»`)}
  touched.forEach(wk=>generatePlan(wk));
  if(res.routine){const r=res.routine,key=r.sesion||r.session||('rutina'+Object.keys(S.routine).length);
    const ex=(r.ejercicios||r.exercises||[]).map((e,i)=>{const rr=String(e.reps||e.r||'8-12').split(/[-–]/).map(Number);
      const id=(e.id||String(e.nombre||e.n||'ej'+i).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'').slice(0,16))||('ej'+i);
      return{id,n:e.nombre||e.n||'Ejercicio '+(i+1),s:+(e.series||e.s||3),r:[rr[0]||8,rr[1]||rr[0]||12],kg:+(e.peso||e.kg||0),t:e.tipo||e.t||'db',note:e.nota||e.note||''}});
    if(ex.length){S.routine[key]={n:r.nombre||r.name||key,f:r.foco||r.f||'',g:r.grupo||r.g||(S.routine[key]&&S.routine[key].g)||'torso',ex};ex.forEach(x=>{if(!S.exState[x.id])S.exState[x.id]={kg:x.kg,stage:0}});delete S.drafts[key];out.push(`✓ Rutina «${S.routine[key].n}» con ${ex.length} ejercicios`)}}
  S.imports.push({date:TODAY,n:res.blocks.length});save();
  return out.concat(res.errors.map(e=>''+e));
}

