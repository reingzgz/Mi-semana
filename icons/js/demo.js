'use strict';
// =====================================================================
//  DATOS DE EJEMPLO
// =====================================================================
function buildDemo(){
  S=defaultState();S.demo=true;
  const cw=weekStart(TODAY),w0=addDays(cw,-21);
  S.settings.training.programStart=addDays(w0,-14); // 2 semanas de adaptación ya hechas antes del historial
  S.settings.goals.studyStart=w0;
  S.settings.supplements=[{id:'creat',name:'Creatina 5 g',moment:'Desayuno'},{id:'vitd',name:'Vitamina D',moment:'Comida'},{id:'omega',name:'Omega-3',moment:'Cena'}];
  S.settings.researchTopic='Ergonomía del puesto de trabajo';
  S.blocks=[{id:'bdemo1',name:'Cena de empresa',date:addDays(w0,10),allDay:false,start:'19:00',end:'22:30'},
            {id:'bdemo2',name:'Boda de unos amigos',date:addDays(cw,5),allDay:true,to:addDays(cw,5)}];
  const rng=mulberry32(20261126);
  const prof=[.74,.88,.62,.84];
  for(const k in S.routine)for(const ex of S.routine[k].ex)S.exState[ex.id]={kg:ex.kg,stage:0};
  S.exState.remo1={kg:20,stage:3};
  // historial semanal
  for(let wi=0;wi<4;wi++){
    const wk=addDays(w0,wi*7);generatePlan(wk);const w=S.weeks[wk];
    for(let d=0;d<7;d++){const date=addDays(wk,d);if(date>TODAY)break;const last=date===TODAY?nowSlot():NS;
      for(const b of dayBlocks(wk,d)){if(b.start+b.len>last)continue;const c=b.cell;
        if(['sueno','trabajo','compromiso','comidas'].includes(c.c)){logBlock(wk,d,b.id,'done');continue}
        if(c.s==='cardio'&&(wi===0||wi===2)){logBlock(wk,d,b.id,'other',{c:'estudio',s:'mecanica'});continue}
        if(c.s==='fuerza'&&(c.k==='torsoA'||wi!==2||rng()<.5)){logBlock(wk,d,b.id,'done');continue}
        const r=rng(),pr=c.c==='estudio'?(wi===2?.75:.95):prof[wi];
        if(r<pr){if(b.len>2&&rng()<.18)logBlock(wk,d,b.id,'partial',Math.round(b.len*30*.5));else logBlock(wk,d,b.id,'done')}
        else{let alt={c:'libre',s:'libre'};
          if(c.c==='estudio'&&rng()<.5)alt={c:'trabajo',s:'trabajo'};
          if(c.c==='investigacion'&&rng()<.5)alt={c:'estudio',s:'mecanica'};
          if(c.c==='lectura'&&rng()<.3)alt={c:'libre',s:'libre'};
          logBlock(wk,d,b.id,'other',alt)}
      }
      // un sábado de horas extra
      if(wi===2&&d===5){for(let i=t2s('17:30');i<t2s('19:30');i++)if(!w.plan[d][i])w.real[d][i]={c:'trabajo',s:'trabajo',m:30}}
    }
    // entrenamientos de los bloques de fuerza hechos
    for(let d=0;d<7;d++){const date=addDays(wk,d);if(date>TODAY)break;
      for(const b of dayBlocks(wk,d)){if(b.cell.s!=='fuerza'||blockStatus(wk,d,b).k!=='done')continue;
        const key=b.cell.k,R=S.routine[key];const ex={};
        R.ex.forEach((e,ei)=>{
          let kg=e.kg,reps=[],rir=2;
          if(e.id==='remo1'){kg=20;const base=[20,23,26,27][wi];reps=[base,base,base-(wi>=2?0:1),base];rir=2}
          else{const max=maxFor(e)||0;const step=e.t==='kb'?2:(e.t==='bw'?0:2);
            kg=e.t==='bw'?0:Math.min(max||999,e.kg+(wi>=2?step:0));
            const top=e.r[1],lo=e.r[0];
            if(wi<2)reps=Array(e.s).fill(0).map((_,i)=>Math.max(lo,top-1-Math.floor(i/2)));
            else if(wi===2)reps=Array(e.s).fill(0).map((_,i)=>Math.max(lo,lo+1+(i===0?1:0)));
            else reps=Array(e.s).fill(0).map((_,i)=>ei%2===0?top:Math.max(lo,top-1-(i%2)));
            rir=wi<2?2:(ei%2===0?2:1)}
          ex[e.id]=reps.map(r=>({reps:r,kg,rir}));
        });
        S.workouts.push({id:uid(),date,session:key,deload:false,ex});
      }}
  }
  // estado de ejercicios = último peso usado
  for(const wo of S.workouts)for(const id in wo.ex){const kg=Math.max(...wo.ex[id].map(s=>s.kg));if(S.exState[id]&&id!=='remo1')S.exState[id].kg=kg}
  // diario: sueño, pasos, postura, suplementos y páginas
  const curBook={id:uid(),title:'El problema de los tres cuerpos',pages:408,current:0,month:ym(TODAY),started:ym(TODAY)+'-01',finished:null};
  const prevMonth=ym(addDays(ym(TODAY)+'-01',-1));
  const prevBook={id:uid(),title:'Hábitos atómicos',pages:336,current:336,month:prevMonth,started:prevMonth+'-01',finished:addDays(ym(TODAY)+'-01',-1)};
  const yr=TODAY.slice(0,4);
  S.books=[{id:uid(),title:'Meditaciones',pages:254,current:254,month:yr+'-03',started:yr+'-03-01',finished:yr+'-03-29'},
           {id:uid(),title:'El infinito en un junco',pages:452,current:452,month:yr+'-06',started:yr+'-06-01',finished:yr+'-06-30'}];
  if(prevMonth.startsWith(yr))S.books.push(prevBook);
  S.books.push(curBook);
  const badNights=[addDays(w0,15),addDays(w0,16)];
  for(let k=w0;k<=TODAY;k=addDays(k,1)){
    const isT=k===TODAY;let h=+(6.6+rng()*1.5).toFixed(2);if(badNights.includes(k))h=k===badNights[0]?5.6:5.4;
    const q=badNights.includes(k)?2:Math.round(3+rng()*2),e=badNights.includes(k)?2:Math.round(3+rng()*2),so=Math.round(1+rng()*2);
    const dd=S.daily[k]={sleep:isT?{h:7.4,q:4,e:4,so:2}:{h:Math.round(h*4)/4,q,e,so}};
    if(isT)continue;
    dd.steps=Math.round((6200+rng()*5600)/10)*10;
    const wk=weekStart(k),w=S.weeks[wk];
    const pd_=w&&w.real[dow(k)].some((r,i)=>r&&r.s==='postura'&&w.plan[dow(k)][i]&&w.plan[dow(k)][i].s==='postura');
    dd.posture=POSTURE.map(()=>!!pd_);
    dd.supps={};S.settings.supplements.forEach(s=>{dd.supps[s.id]=rng()<.8});
    const readDone=w&&w.real[dow(k)].some(r=>r&&r.c==='lectura');
    if(readDone){dd.pages=Math.round(9+rng()*9);if(ym(k)===curBook.month)curBook.current+=dd.pages}
  }
  // métricas (domingos)
  const sundays=[addDays(w0,-1),addDays(w0,6),addDays(w0,13),addDays(w0,20)].filter(k=>k<=TODAY);
  const wt=[79.4,79.0,78.9,78.4],wa=[93.5,93.0,92.8,92.1],hi=[105.0,104.6,104.5,104.0];
  const ex_={brazoD:[32.6,32.8,32.9,33.2],brazoI:[32.2,32.3,32.5,32.7],pecho:[97.5,97.8,98.0,98.4],espalda:[101.0,101.3,101.6,102.0],hombros:[111.0,111.4,111.6,112.1],abdomen:[96.0,95.6,95.3,94.6],musloD:[57.0,56.8,56.9,56.6],musloI:[56.6,56.5,56.4,56.2],gemelo:[37.5,37.5,37.6,37.6],cuello:[37.0,37.0,36.9,36.9]};
  S.metrics=sundays.map((k,i)=>{const m={date:k,weight:wt[i],waist:wa[i],hip:hi[i],photo:null,jeans:i===0?false:null};for(const q in ex_)m[q]=ex_[q][i];return m});
  S.settings.lastBackup=addDays(TODAY,-9);
  generatePlan(addDays(cw,7)); // la semana siguiente también, para poder navegar
  return S;
}

