'use strict';
/* =====================================================================
   MI SEMANA · núcleo: utilidades, catálogo, estado y objetivos
   Modelo de datos versionado (schemaVersion). Persistencia en js/store.js.
   ===================================================================== */

// ---------- utilidades ----------
const $=(s,r=document)=>r.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dk=d=>`${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`;
const pd=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(Date.UTC(y,m-1,d,12))};
const addDays=(k,n)=>{const d=pd(k);d.setUTCDate(d.getUTCDate()+n);return dk(d)};
const dow=k=>(pd(k).getUTCDay()+6)%7;           // 0 = lunes
const weekStart=k=>addDays(k,-dow(k));
const diffDays=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const ym=k=>k.slice(0,7);
const dim=k=>{const d=pd(k);return new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()};
const DAYS=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const DS=['L','M','X','J','V','S','D'];
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const MS=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const fDate=k=>{const d=pd(k);return `${d.getUTCDate()} ${MS[d.getUTCMonth()]}`};
const fNum=(v,dec=1)=>Number(v).toLocaleString('es-ES',{maximumFractionDigits:dec});
const fH=m=>fNum((m||0)/60)+' h';
const hm=min=>`${pad(Math.floor(min/60)%24)}:${pad(min%60)}`;
function madridNow(){
  try{
    const f=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
    const p=Object.fromEntries(f.formatToParts(new Date()).map(x=>[x.type,x.value]));
    const h=(+p.hour)%24;return{key:`${p.year}-${p.month}-${p.day}`,min:h*60+(+p.minute)};
  }catch(e){const d=new Date();return{key:`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,min:d.getHours()*60+d.getMinutes()}}
}
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ---------- franjas de 30 min (6:00 → 24:00) ----------
const NS=36,SLOT0=360;
const slotLabel=i=>hm(SLOT0+i*30);
const t2s=t=>{const[h,m]=String(t).split(':').map(Number);const mins=(h===0&&m===0?24*60:h*60+m);return Math.round((mins-SLOT0)/30)};
let NOW=madridNow(),TODAY=NOW.key;
const nowSlot=()=>NOW.min<SLOT0?-1:Math.floor((NOW.min-SLOT0)/30);

// ---------- categorías ----------
const CATS={
  cuerpo:{n:'Cuerpo',subs:{fuerza:'Fuerza',postura:'Postura',cardio:'Cardio',natacion:'Natación',suplementos:'Suplementos'}},
  estudio:{n:'Estudio',subs:{mecanica:'Mecánica'}},
  casa:{n:'Casa',subs:{cocinar:'Cocinar',compras:'Compras',limpieza:'Limpieza'}},
  lectura:{n:'Lectura',subs:{lectura:'Lectura'}},
  investigacion:{n:'Investigación',subs:{investigacion:'Investigación'}},
  trabajo:{n:'Trabajo',subs:{trabajo:'Trabajo'}},
  compromiso:{n:'Compromiso',subs:{compromiso:'Compromiso'}},
  sueno:{n:'Sueño',subs:{sueno:'Sueño'}},
  libre:{n:'Libre',subs:{libre:'Libre'}},
  comidas:{n:'Comidas/Traslados',subs:{comidas:'Comidas/Traslados'}}
};
const GOAL_CATS=['cuerpo','estudio','casa','lectura','investigacion'];
const OLD_COLORS={cuerpo:'#ff7a59',estudio:'#6f8cff',casa:'#3fcf8e',lectura:'#f5c04a',investigacion:'#b583ff',trabajo:'#7d889b',compromiso:'#ff5c8a',sueno:'#4a5578',libre:'#9aa3b2',comidas:'#c9a074'};
const DEF_COLORS={cuerpo:'#d9785b',estudio:'#5f7fe0',casa:'#3f9e7a',lectura:'#c9a03c',investigacion:'#8a6fcf',trabajo:'#6f7683',compromiso:'#c25a7c',sueno:'#4b5266',libre:'#9a9ea7',comidas:'#a98a6c'};
const subName=(c,s)=>(CATS[c]&&CATS[c].subs[s])||(CATS[c]?CATS[c].n:c);
const col=c=>(S&&S.settings.colors[c])||DEF_COLORS[c]||'#888';

// ---------- rutina precargada ----------
const ROUTINE={
  torsoA:{n:'Torso A',f:'Espalda',g:'torso',ex:[
    {id:'remo1',n:'Remo a una mano en banco',s:4,r:[8,12],kg:15,t:'db1',note:'Tirar hacia la cadera, sin girar el tronco.',hard:'Pausa de 2 s arriba + rango con déficit'},
    {id:'remoInc',n:'Remo con pecho apoyado en banco inclinado',s:3,r:[10,15],kg:9,t:'db',note:'No despegar el pecho del banco.'},
    {id:'pressBanca',n:'Press de banca con mancuernas',s:3,r:[8,12],kg:14,t:'db',note:'Omóplatos atrás y codos a 45°.'},
    {id:'pajarosInc',n:'Pájaros en banco inclinado',s:3,r:[12,20],kg:5,t:'db',note:'Abrir los brazos hasta la altura de los hombros.'},
    {id:'pullover',n:'Pullover con mancuerna',s:3,r:[10,15],kg:14,t:'db1',note:'Sin arquear la zona lumbar.'},
    {id:'ytw',n:'Y-T-W tumbado boca abajo',s:2,r:[8,8],kg:1,t:'db',note:'8 repeticiones de cada letra. Mantener 2 s arriba.'}]},
  piernaA:{n:'Pierna A',f:'Pierna',g:'pierna',ex:[
    {id:'goblet',n:'Sentadilla goblet',s:4,r:[8,12],kg:16,t:'kb',note:'Rodillas sin ir hacia dentro.'},
    {id:'rdl',n:'Peso muerto rumano',s:3,r:[8,12],kg:16,t:'db',note:'Cadera atrás y espalda recta.'},
    {id:'zancada',n:'Zancada hacia atrás',s:3,r:[10,10],kg:10,t:'db',note:'10 por pierna. Tronco erguido.'},
    {id:'hipthrust',n:'Hip thrust en banco',s:3,r:[10,15],kg:20,t:'db1',note:'Apretar el glúteo 2 s arriba.'},
    {id:'deadbug',n:'Dead bug',s:3,r:[10,10],kg:0,t:'bw',note:'10 por lado. Lumbar pegada al suelo.'}]},
  torsoB:{n:'Torso B',f:'Hombros',g:'torso',ex:[
    {id:'militar',n:'Press militar sentado',s:4,r:[8,12],kg:12,t:'db',note:'Abdomen apretado, sin arquear la espalda.'},
    {id:'gorilla',n:'Gorilla row con kettlebell',s:3,r:[8,12],kg:20,t:'kb',note:'Por brazo. Espalda neutra, tirar con el codo.'},
    {id:'laterales',n:'Elevaciones laterales',s:4,r:[12,20],kg:6,t:'db',note:'Sin balanceo.'},
    {id:'pressInc',n:'Press inclinado con mancuernas',s:3,r:[8,12],kg:12,t:'db',note:'Banco a 30°.'},
    {id:'pajarosPie',n:'Pájaros de pie inclinado',s:3,r:[15,20],kg:5,t:'db',note:'Espalda neutra y cuello largo.'},
    {id:'curlTri',n:'Curl + extensión de tríceps alternados',s:3,r:[10,15],kg:10,t:'db',note:'Sin descanso entre ambos ejercicios.'}]},
  piernaB:{n:'Pierna B + KB',f:'Pierna y kettlebell',g:'pierna',ex:[
    {id:'swing',n:'Swing con kettlebell',s:5,r:[15,15],kg:16,t:'kb',note:'Bisagra de cadera, no sentadilla.'},
    {id:'bulgara',n:'Sentadilla búlgara',s:3,r:[8,12],kg:10,t:'db',note:'Por pierna. Rodilla alineada con el pie.'},
    {id:'pmUna',n:'Peso muerto a una pierna',s:3,r:[10,10],kg:14,t:'db1',note:'10 por pierna. Cadera nivelada.'},
    {id:'suitcase',n:'Suitcase carry',s:3,r:[40,40],kg:24,t:'kb',unit:'pasos',note:'40 pasos por lado. Caminar totalmente recto.'},
    {id:'planchaLat',n:'Plancha lateral',s:3,r:[30,30],kg:0,t:'bw',unit:'s',note:'30 s por lado.'}]}
};
const POSTURE=['Extensión torácica en banco · 2×10','Chin tucks · 15 (3 s)','Wall angels · 2×10','Estiramiento de pecho en la puerta · 2×30 s/lado','Rotación torácica en cuadrupedia · 10/lado','Y en el suelo · 2×10'];
const CARDIO_TXT={natacion:'5 min suaves + 20 min alternando un largo de crol y uno de espalda + 5 min suaves.',viernes:'8 × (2 min de trote + 2 min andando), o caminar rápido en cuesta 35 min.'};
const STAGES=['Carga (doble progresión)','Más reps (hasta 25)','Tempo lento: bajar en 3-4 s','Variante unilateral / más difícil','Reps y media / drop sets'];
const RULES='Calentamiento de 5 min · Descanso 2 min en los 2 primeros ejercicios y 60-90 s en el resto · Ritmo: bajar en 2-3 s, subir en 1 s.';

// ---------- estado ----------
const SCHEMA=2;          // v1: localStorage (Fase 1) · v2: IndexedDB (Fase 2), misma forma de datos
const APP_VERSION='2.4.0';
let S=null;
function defaultState(){
  return{
    schemaVersion:SCHEMA,demo:false,createdAt:TODAY,
    settings:{
      theme:'dark',colors:{...DEF_COLORS},
      schedule:{workDays:[0,1,2,3,4],workStart:'08:00',workEnd:'16:00',sleep:'23:00',wake:'07:00'},
      weights:{cuerpo:35,estudio:35,casa:15,lectura:10,investigacion:5},
      researchTopic:'',supplements:[],
      equipment:{dbMax:20,dbStep:2,kbMin:12,kbMax:24,kbStep:2,bench:true,pullup:false,bands:false,dbHeavy:false},
      goals:{strengthDays:{0:'torsoA',1:'piernaA',3:'torsoB',5:'piernaB'},strengthMin:60,postureMin:15,swimMin:40,cardioMin:35,cardioAsRest:false,
        steps:[8000,10000],cookDays:[6,2],cookH:2,shopDay:5,shopH:1,cleanDailyMin:20,deepCleanH:1.5,readingMin:30,researchH:3,researchBlocks:2,
        studyTargets:[{from:'',to:'2026-12-20',h:12},{from:'2026-12-21',to:'2026-12-31',h:15},{from:'2027-01-01',to:'2027-01-10',h:20}],
        examDate:'2027-01-11',studyStart:TODAY},
      training:{programStart:weekStart(TODAY),deloadEvery:6,alignExam:true,adaptWeeks:2},
      lastBackup:null,backupReminder:true,measureFreq:'semanal',measureDay:6,
      daily:{pickupLabel:'Ir a buscar a mi novia',pickupStart:'19:30',pickupEnd:'20:30',eatOnArrival:true}
    },
    routine:JSON.parse(JSON.stringify(ROUTINE)),
    exState:{},weeks:{},blocks:[],daily:{},workouts:[],metrics:[],books:[],drafts:{},imports:[],templates:[],recurring:[]
  };
}
function migrate(s){
  if(!s||typeof s!=='object')return null;
  if(!s.schemaVersion)s.schemaVersion=1;
  if(s.schemaVersion<2){s.schemaVersion=2} // paso a IndexedDB: sin cambios de forma
  // futuras migraciones: if(s.schemaVersion<3){...; s.schemaVersion=3}
  delete s.__today;
  // paleta nueva: sustituye los colores que siguen siendo los de fábrica anteriores
  if(s.settings&&s.settings.colors)for(const k in OLD_COLORS)if((s.settings.colors[k]||'').toLowerCase()===OLD_COLORS[k])s.settings.colors[k]=DEF_COLORS[k];
  const d=defaultState();
  for(const k of Object.keys(d))if(s[k]===undefined)s[k]=d[k];
  for(const k of Object.keys(d.settings))if(s.settings[k]===undefined)s.settings[k]=d.settings[k];
  for(const k of Object.keys(d.settings.goals))if(s.settings.goals[k]===undefined)s.settings.goals[k]=d.settings.goals[k];
  return s;
}
function save(){if(S)Store.save(S,TODAY)}
const grid=()=>Array.from({length:7},()=>Array(NS).fill(null));
function W(wk){if(!S.weeks[wk])S.weeks[wk]={plan:grid(),real:grid(),notes:[],gen:0};return S.weeks[wk]}
function exSt(id){const ex=findEx(id);if(!S.exState[id])S.exState[id]={kg:ex?ex.kg:0,stage:0};return S.exState[id]}
function findEx(id){for(const k in S.routine){const e=S.routine[k].ex.find(x=>x.id===id);if(e)return e}return null}
function sessionOfEx(id){for(const k in S.routine)if(S.routine[k].ex.some(x=>x.id===id))return k;return null}

// ---------- objetivos ----------
function dayRate(k){ // horas/día de Mecánica requeridas ese día
  const g=S.settings.goals;if(k>=g.examDate)return 0;
  for(const t of g.studyTargets){if((!t.from||k>=t.from)&&(!t.to||k<=t.to))return(+t.h||0)/7}
  return 0;
}
function studyTargetMin(wk){let m=0;for(let d=0;d<7;d++)m+=dayRate(addDays(wk,d))*60;return Math.round(m/30)*30}
function goalMin(wk){
  const g=S.settings.goals;
  return{
    cuerpo:Object.keys(g.strengthDays).length*g.strengthMin+7*g.postureMin+g.swimMin+(g.cardioAsRest?0:g.cardioMin),
    estudio:studyTargetMin(wk),
    casa:g.cookDays.length*g.cookH*60+g.shopH*60+7*g.cleanDailyMin+g.deepCleanH*60,
    lectura:7*g.readingMin,
    investigacion:g.researchH*60
  };
}
function weightsFor(wk){
  const w={...S.settings.weights};
  const k=diffDays(wk,weekStart(S.settings.goals.examDate))/7;
  if(k>=1&&k<=2&&w.estudio<45){let add=45-w.estudio;w.estudio=45;const a=Math.min(w.investigacion,Math.ceil(add/2));w.investigacion-=a;add-=a;const b=Math.min(w.lectura,add);w.lectura-=b}
  return w;
}
function weekIdx(wk){return Math.floor(diffDays(S.settings.training.programStart,wk)/7)}
function isDeload(wk){
  const t=S.settings.training,e=+t.deloadEvery;if(!e)return false;
  const i=weekIdx(wk);if(i<t.adaptWeeks)return false;
  if(t.alignExam){const k=diffDays(wk,weekStart(S.settings.goals.examDate))/7;return Math.abs(k)%e===0}
  return(i+1)%e===0;
}
const rirTarget=wk=>weekIdx(wk)<S.settings.training.adaptWeeks?'RIR 3 (adaptación)':'RIR 1-2';

