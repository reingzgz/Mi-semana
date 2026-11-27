'use strict';
/* =====================================================================
   GUÍA · medidas corporales y explicación detallada de los ejercicios
   (contenido fijo de la app: no se guarda en los datos del usuario)
   ===================================================================== */

// ---------- medidas corporales ----------
// good: 1 = conviene que suba (músculo), -1 = conviene que baje, 0 = neutra
const MEASURES=[
  {k:'weight',n:'Peso',u:'kg',g:'General',good:-1,how:'En ayunas, después de ir al baño, con la misma báscula y la misma ropa (o sin ropa).'},
  {k:'cuello',n:'Cuello',u:'cm',g:'Torso',good:0,how:'Cinta horizontal justo por debajo de la nuez, sin apretar, mirando al frente.'},
  {k:'hombros',n:'Hombros',u:'cm',g:'Torso',good:1,how:'Contorno por la parte más ancha de los hombros (los deltoides), con los brazos relajados a los lados. Mejor con ayuda o frente a un espejo.'},
  {k:'pecho',n:'Pecho',u:'cm',g:'Torso',good:1,how:'A la altura de los pezones, cinta horizontal por la espalda, después de soltar el aire con normalidad y con los brazos relajados.'},
  {k:'espalda',n:'Espalda alta',u:'cm',g:'Torso',good:1,how:'Justo por debajo de las axilas, pasando por la parte más ancha de los dorsales. Brazos relajados; la cinta no debe bajar por detrás.'},
  {k:'brazoD',n:'Brazo dcho.',u:'cm',g:'Brazos',good:1,how:'Bíceps contraído: brazo a 90° y apretado, en la parte más gruesa. Mide siempre igual (contraído o relajado, no mezcles).'},
  {k:'brazoI',n:'Brazo izdo.',u:'cm',g:'Brazos',good:1,how:'Igual que el derecho: bíceps contraído a 90°, en la parte más gruesa.'},
  {k:'waist',n:'Cintura',u:'cm',g:'Cintura y cadera',good:-1,how:'En el punto más estrecho entre las costillas y la cadera (suele estar 2-3 cm por encima del ombligo). Abdomen relajado, al final de una espiración normal.'},
  {k:'abdomen',n:'Abdomen',u:'cm',g:'Cintura y cadera',good:-1,how:'A la altura del ombligo, cinta horizontal, abdomen relajado (sin meter tripa).'},
  {k:'hip',n:'Cadera',u:'cm',g:'Cintura y cadera',good:-1,how:'En la parte más ancha de los glúteos, con los pies juntos y la cinta horizontal (mírate de lado en el espejo).'},
  {k:'musloD',n:'Muslo dcho.',u:'cm',g:'Piernas',good:0,how:'De pie, peso repartido en las dos piernas, en la parte más gruesa del muslo (2-3 cm por debajo del pliegue del glúteo).'},
  {k:'musloI',n:'Muslo izdo.',u:'cm',g:'Piernas',good:0,how:'Igual que el derecho, a la misma altura.'},
  {k:'gemelo',n:'Gemelo',u:'cm',g:'Piernas',good:0,how:'De pie, en la parte más ancha de la pantorrilla.'}
];
const M_GROUPS=['General','Torso','Brazos','Cintura y cadera','Piernas'];
const mDef=k=>MEASURES.find(m=>m.k===k);
const MEASURE_TIPS='Mide siempre en las mismas condiciones: por la mañana, en ayunas, antes de entrenar, con la cinta ajustada pero sin hundir la piel. Haz cada medida 2 veces y apunta la media. Las medidas cambian despacio: fíjate en la tendencia de varias semanas, no en un día.';

// ---------- ejercicios ----------
// m: músculos · set: colocación · do: ejecución · cue: claves · err: errores típicos
const EX_GUIDE={
  remo1:{m:'Dorsal ancho, romboides, trapecio medio y bíceps.',
    set:['Rodilla y mano del mismo lado apoyadas en el banco; la otra pierna estirada atrás y algo abierta.','Espalda plana, casi paralela al suelo, cuello alineado (mira al suelo).','La mancuerna cuelga bajo el hombro con el brazo estirado.'],
    do:['Antes de tirar, lleva el hombro hacia atrás y abajo.','Tira del codo hacia la cadera, pegado al cuerpo, dibujando un arco.','Arriba, aprieta la escápula hacia la columna 1 s.','Baja en 2-3 s hasta estirar del todo el dorsal, sin girar el tronco.'],
    cue:['«El codo va al bolsillo trasero del pantalón».','La mano es solo un gancho: no aprietes de más ni dobles la muñeca.'],
    err:['Girar el tronco para subir más peso.','Tirar hacia el pecho (trabaja más el trapecio superior).','Encoger el hombro hacia la oreja.','Redondear la espalda.']},
  remoInc:{m:'Espalda media (romboides, trapecio medio), dorsal y deltoides posterior.',
    set:['Banco inclinado a 30-45°, pecho y abdomen apoyados, pies firmes en el suelo.','Una mancuerna en cada mano colgando, palmas enfrentadas.'],
    do:['Junta las escápulas como si quisieras sujetar un lápiz entre ellas.','Tira de los dos codos hacia atrás, a unos 45° del cuerpo.','Pausa 1 s arriba.','Baja en 2-3 s hasta estirar los brazos.'],
    cue:['El pecho no se despega del banco en ningún momento.','Mira hacia abajo, cuello largo.'],
    err:['Levantar el pecho para ayudarte.','Balancear las mancuernas.','Estirar el cuello hacia arriba.']},
  pressBanca:{m:'Pectoral, deltoides anterior y tríceps.',
    set:['Siéntate con las mancuernas apoyadas en los muslos y túmbate llevándolas al pecho.','Cinco apoyos: cabeza, espalda alta, glúteos y los dos pies.','Escápulas juntas y hacia abajo; deja la curva natural de la zona lumbar.'],
    do:['Empieza con las mancuernas sobre el pecho, brazos casi estirados.','Baja en 2-3 s con los codos a unos 45° del cuerpo, hasta que las mancuernas queden a la altura del pecho.','Empuja hacia arriba y ligeramente hacia dentro, sin chocar las mancuernas.'],
    cue:['Imagina que doblas el banco hacia fuera con las escápulas.','Muñecas rectas, encima de los codos.'],
    err:['Codos abiertos a 90° (carga mucho el hombro).','Rebotar abajo.','Despegar los glúteos del banco.','Perder la posición de las escápulas al subir.']},
  pajarosInc:{m:'Deltoides posterior, romboides y trapecio medio (clave para la postura).',
    set:['Banco inclinado a 30-45°, pecho apoyado.','Mancuernas ligeras colgando, palmas enfrentadas, codos un poco doblados y fijos.'],
    do:['Abre los brazos en arco hacia los lados hasta la altura de los hombros.','Pausa 1 s arriba.','Baja lento, en 2-3 s.'],
    cue:['Piensa en «empujar las manos hacia las paredes», no hacia el techo.','Los hombros lejos de las orejas.'],
    err:['Encoger los hombros (trabaja el trapecio superior).','Doblar los codos y convertirlo en un remo.','Usar impulso o demasiado peso.']},
  pullover:{m:'Dorsal, pectoral, serrato y abdomen.',
    set:['Tumbado a lo largo del banco, pies en el suelo.','Sujeta una mancuerna con las dos manos por debajo del disco superior, brazos casi rectos sobre el pecho.'],
    do:['Aprieta el abdomen y mantén las costillas abajo.','Baja la mancuerna en arco por detrás de la cabeza hasta notar estiramiento en los dorsales (brazos junto a las orejas).','Vuelve en arco hasta encima del pecho soltando el aire.'],
    cue:['Los codos casi no se doblan durante todo el recorrido.','Baja solo hasta donde tu hombro llegue cómodo.'],
    err:['Arquear la zona lumbar y abrir las costillas.','Doblar mucho los codos (se convierte en tríceps).']},
  ytw:{m:'Trapecio medio e inferior, romboides y manguito rotador: lo más directo contra la cifosis.',
    set:['Tumbado boca abajo en el suelo o en el banco inclinado, frente apoyada o mirada al suelo.','Sin peso o con 1-2 kg.'],
    do:['Y: brazos estirados a 45° por encima de la cabeza, pulgares hacia arriba. Sube los brazos, mantén 2 s y baja.','T: brazos en cruz, pulgares arriba. Sube, 2 s, baja.','W: codos doblados y pegados a las costillas; aprieta las escápulas hacia atrás y abajo. Sube, 2 s, baja.','8 repeticiones de cada letra = 1 serie.'],
    cue:['Se mueven los brazos, no el tronco.','Escápulas «al bolsillo de atrás».'],
    err:['Levantar el pecho y arquear la lumbar.','Encoger los hombros.','Hacerlo deprisa.']},
  goblet:{m:'Cuádriceps, glúteos, aductores y abdomen.',
    set:['Sujeta la kettlebell por los cuernos, pegada al pecho, codos hacia abajo.','Pies a la anchura de los hombros o algo más, puntas un poco hacia fuera.'],
    do:['Coge aire y aprieta el abdomen.','Baja sentándote entre los talones, con los codos por dentro de las rodillas, hasta que los muslos queden al menos paralelos al suelo.','Sube empujando el suelo con todo el pie.'],
    cue:['Las rodillas siguen la dirección de las puntas de los pies.','Pecho orgulloso, la kettlebell no se separa del cuerpo.'],
    err:['Rodillas hacia dentro.','Levantar los talones.','Redondear la espalda abajo.','Inclinarse mucho hacia delante.']},
  rdl:{m:'Isquiotibiales, glúteos y espalda baja.',
    set:['De pie, pies a la anchura de la cadera, mancuernas delante de los muslos.','Rodillas un poco flexionadas y fijas durante todo el ejercicio.'],
    do:['Lleva la cadera hacia atrás, como si cerraras una puerta con el culo.','Las mancuernas bajan rozando las piernas, espalda recta, hasta notar tensión en la parte de atrás del muslo (más o menos a media tibia).','Sube empujando la cadera hacia delante y aprieta el glúteo arriba.'],
    cue:['Es una bisagra de cadera, no una sentadilla.','Mirada al suelo, 1-2 m por delante.'],
    err:['Redondear la espalda.','Doblar demasiado las rodillas.','Separar las mancuernas de las piernas.','Echar el cuerpo hacia atrás arriba.']},
  zancada:{m:'Cuádriceps, glúteos y equilibrio.',
    set:['De pie, una mancuerna en cada mano a los lados.'],
    do:['Da un paso largo hacia atrás.','Baja en vertical hasta que la rodilla de atrás casi toque el suelo.','Vuelve empujando con el talón de la pierna de delante.','10 por pierna: alternando o todas seguidas de un lado.'],
    cue:['El peso va en la pierna de delante.','Tronco ligeramente inclinado hacia delante.'],
    err:['Rodilla de delante hacia dentro.','Paso demasiado corto.','Apoyar el peso en la pierna de atrás.']},
  hipthrust:{m:'Glúteo mayor (y algo de isquios).',
    set:['Espalda alta (el borde inferior de las escápulas) apoyada en el lateral del banco.','Pies a la anchura de la cadera; mancuerna sobre la cadera, con una toalla debajo.'],
    do:['Sube la cadera hasta que tronco y muslos formen una línea; arriba, las espinillas quedan verticales.','Mentón metido y costillas abajo.','Aprieta el glúteo 2 s arriba y baja controlado.'],
    cue:['Empuja con los talones.','Si notas la lumbar, has arqueado: mete las costillas.'],
    err:['Arquear la zona lumbar en lugar de extender la cadera.','Pies muy lejos (trabaja isquios) o muy cerca (cuádriceps).']},
  deadbug:{m:'Abdomen profundo (transverso) y control de la zona lumbar.',
    set:['Tumbado boca arriba, brazos estirados hacia el techo, caderas y rodillas a 90°.'],
    do:['Suelta el aire y pega la zona lumbar al suelo.','Estira despacio un brazo y la pierna contraria hasta casi tocar el suelo.','Vuelve y cambia de lado. 10 por lado.'],
    cue:['Si la lumbar se despega, acorta el recorrido.','Suelta el aire al estirar.'],
    err:['Lumbar despegada del suelo.','Ir deprisa.','Aguantar la respiración.']},
  militar:{m:'Deltoides anterior y medio, tríceps.',
    set:['Sentado en el banco con respaldo a 80-90°, pies firmes.','Mancuernas a la altura de los hombros, palmas al frente o algo enfrentadas, codos un poco por delante del cuerpo.'],
    do:['Aprieta abdomen y glúteos.','Empuja hacia arriba hasta casi estirar los codos, con las mancuernas sobre la cabeza.','Baja en 2-3 s hasta la altura de las orejas o la barbilla.'],
    cue:['La espalda no se despega del respaldo.','Las costillas abajo durante todo el ejercicio.'],
    err:['Arquear la zona lumbar.','Bajar poco.','Codos totalmente abiertos a los lados.']},
  gorilla:{m:'Dorsal, romboides y abdomen.',
    set:['Pies más anchos que los hombros, kettlebell en el suelo entre los pies.','Bisagra de cadera: torso casi paralelo al suelo, rodillas flexionadas, espalda recta.','Apoya la mano libre en el muslo.'],
    do:['Rema llevando el codo hacia la cadera, sin girar el tronco.','Pausa 1 s arriba.','Baja controlado hasta casi tocar el suelo. Todas las reps de un brazo y cambia.'],
    cue:['Caderas y hombros paralelos al suelo todo el tiempo.'],
    err:['Rotar el tronco.','Redondear la espalda.','Tirar con impulso.']},
  laterales:{m:'Deltoides medio (da anchura a los hombros).',
    set:['De pie, tronco ligeramente inclinado hacia delante, mancuernas a los lados, codos un poco doblados.'],
    do:['Sube los brazos hacia los lados hasta la altura de los hombros, guiando con los codos.','Baja en 2-3 s.'],
    cue:['Imagina que empujas las manos hacia las paredes.','Pulgares neutros o ligeramente hacia arriba (no «vaciar la jarra»).'],
    err:['Balancear el cuerpo.','Encoger el trapecio.','Subir por encima de los hombros con mucho peso.']},
  pressInc:{m:'Parte alta del pectoral, deltoides anterior y tríceps.',
    set:['Banco a 30°, escápulas atrás y abajo, pies firmes.','Mancuernas a la altura de la parte alta del pecho, codos a 45-60°.'],
    do:['Empuja hacia arriba y ligeramente hacia dentro.','Baja en 2-3 s notando el estiramiento del pecho.'],
    cue:['30° basta: más inclinación lo convierte en un press de hombro.'],
    err:['Banco demasiado inclinado.','Rebotar abajo.','Despegar las escápulas.']},
  pajarosPie:{m:'Deltoides posterior y espalda alta.',
    set:['De pie, bisagra de cadera con el tronco a 45-60° o casi paralelo, rodillas flexionadas, espalda recta.','Brazos colgando con los codos un poco doblados.'],
    do:['Abre los brazos hacia los lados hasta la línea de los hombros.','Pausa 1 s y baja lento.'],
    cue:['El tronco no se mueve: si te balanceas, baja el peso.'],
    err:['Balancear el tronco.','Encoger el trapecio.','Convertirlo en un remo.']},
  curlTri:{m:'Bíceps y tríceps (superserie).',
    set:['De pie, una mancuerna en cada mano para el curl; para el tríceps, una mancuerna sujeta con las dos manos.'],
    do:['Curl: codos pegados al cuerpo, sube girando la palma hacia arriba y baja en 2-3 s.','Sin descanso, extensión de tríceps: mancuerna por encima de la cabeza, codos apuntando al frente; bájala por detrás de la cabeza y estira los brazos.','Descansa 60-90 s después de hacer los dos ejercicios.'],
    cue:['En el curl solo se mueve el antebrazo.','En el tríceps, abdomen apretado y codos cerrados.'],
    err:['Mover los codos o balancear en el curl.','Arquear la zona lumbar en la extensión.']},
  swing:{m:'Glúteos, isquiotibiales, abdomen y potencia.',
    set:['Pies algo más anchos que los hombros, kettlebell unos 30 cm por delante.'],
    do:['Bisagra de cadera: agárrala con las dos manos, inclínala hacia ti y pásala entre las piernas (alta, cerca de la ingle).','Estira la cadera de golpe apretando los glúteos, como un salto horizontal: la kettlebell sube «flotando» hasta la altura del pecho.','Déjala caer y acompáñala llevando la cadera atrás. Suelta el aire fuerte arriba.'],
    cue:['Los brazos solo guían: la fuerza sale de la cadera.','Arriba, cuerpo recto como una tabla.'],
    err:['Hacer una sentadilla en vez de una bisagra.','Subir la kettlebell con los brazos y los hombros.','Arquear la lumbar arriba.','Que la kettlebell pase por las rodillas.']},
  bulgara:{m:'Cuádriceps y glúteos (trabajo de una pierna).',
    set:['Empeine del pie de atrás apoyado en el banco; pie de delante a un paso largo.','Una mancuerna en cada mano a los lados.'],
    do:['Baja en vertical hasta que el muslo de delante quede paralelo y la rodilla de atrás cerca del suelo.','Sube empujando con todo el pie de delante.','Haz todas las reps de una pierna y cambia.'],
    cue:['Tronco algo inclinado = más glúteo; recto = más cuádriceps.','Busca la distancia del pie en la primera serie y mantenla.'],
    err:['Pie de delante muy cerca del banco (se levanta el talón).','Rodilla hacia dentro.','Ir deprisa y perder el equilibrio.']},
  pmUna:{m:'Isquiotibiales, glúteo y equilibrio.',
    set:['De pie sobre una pierna, rodilla un poco flexionada, mancuerna en la mano contraria.'],
    do:['Inclina el tronco y lleva la pierna libre hacia atrás en línea recta, como un balancín.','Cadera nivelada (el ombligo mira al suelo) hasta notar estiramiento detrás del muslo.','Vuelve apretando el glúteo.'],
    cue:['Si pierdes el equilibrio al principio, toca una pared con un dedo.'],
    err:['Abrir o girar la cadera.','Redondear la espalda.','Hacerlo con prisa.']},
  suitcase:{m:'Abdomen lateral (oblicuos), agarre y postura.',
    set:['Coge la kettlebell con una mano, a un lado, como una maleta.'],
    do:['Camina 40 pasos normales, totalmente erguido.','Cambia de mano y repite.'],
    cue:['Hombros nivelados y abdomen firme.','Imagina que llevas un libro en la cabeza.'],
    err:['Inclinarte hacia el lado del peso.','Encoger el hombro del lado cargado.','Andar muy deprisa.']},
  planchaLat:{m:'Oblicuos y glúteo medio.',
    set:['De lado, antebrazo en el suelo con el codo justo debajo del hombro.','Piernas estiradas y pies uno encima del otro (o rodillas apoyadas si es demasiado duro).'],
    do:['Levanta la cadera hasta formar una línea recta de la cabeza a los pies.','Aprieta los glúteos y respira con normalidad.','Mantén 30 s y cambia de lado.'],
    cue:['Empuja el suelo con el antebrazo para que el hombro no se hunda.'],
    err:['Cadera caída o desplazada hacia atrás.','Hombro hundido hacia la oreja.']}
};
const POSTURE_GUIDE=[
  'Siéntate en el suelo con la espalda alta (a la altura de la mitad de las escápulas) apoyada en el borde del banco o en un rodillo, manos detrás de la cabeza y codos juntos. Extiende la espalda alta por encima del apoyo, mantén 2 s y vuelve. Los glúteos siguen en el suelo y las costillas abajo: el movimiento es arriba, no en la zona lumbar. En la segunda serie, apóyate un poco más arriba o más abajo.',
  'Sentado o de pie con la espalda en la pared, mirando al frente. Lleva la barbilla hacia atrás («haciendo papada») sin bajar la cabeza, como si te tiraran de la coronilla hacia el techo. Mantén 3 s y relaja. Corrige la cabeza adelantada y fortalece el cuello por dentro.',
  'Espalda, glúteos y cabeza contra la pared, pies a un palmo de ella y rodillas algo dobladas. Brazos en «W» con codos y dorsos de las manos tocando la pared. Desliza los brazos hacia arriba hasta formar una «Y» sin perder el contacto y baja apretando las escápulas hacia abajo. Lento. Si no llegas a tocar la pared, trabaja en el rango que puedas.',
  'Apoya el antebrazo en el marco de la puerta con el codo a la altura del hombro (a 90°). Da un paso adelante con la pierna del mismo lado y gira un poco el tronco hacia el lado contrario hasta notar el estiramiento en el pecho. Mantén 30 s respirando con calma. Sin dolor ni hormigueo en el brazo.',
  'A cuatro patas, manos bajo los hombros y rodillas bajo la cadera; una mano detrás de la cabeza. Lleva ese codo hacia el brazo de apoyo y luego ábrelo hacia el techo siguiendo el codo con la mirada. La cadera no se mueve. Para aislar mejor la espalda alta, siéntate sobre los talones.',
  'Boca abajo, frente apoyada en una toalla, brazos estirados por encima de la cabeza a 45° formando una «Y», pulgares hacia arriba. Lleva las escápulas atrás y abajo y despega los brazos unos centímetros del suelo. Mantén 2 s y baja. El pecho no se levanta.'
];
const CARDIO_GUIDE={
  natacion:['Ritmo suave: deberías poder hablar al terminar cada largo (esfuerzo 5-6 sobre 10).','Crol: mira al fondo, cuerpo horizontal y respira cada 3 brazadas, alternando lados.','Espalda: cadera alta, mirada al techo, brazos que entran junto a la oreja.','Si te cansas, descansa 20-30 s en el borde: lo importante es completar los 20 min centrales.'],
  viernes:['Trote suave: debes poder hablar en frases cortas.','Andando: paso rápido, braceo activo.','Alternativa en cuesta: pendiente del 6-10 % a paso vivo, sin agarrarte a nada.','Termina con 3-5 min andando suave.']
};
const RIR_HELP='RIR = repeticiones que te quedan en reserva al terminar la serie. RIR 2: podrías haber hecho 2 más con buena técnica. RIR 3 en las semanas de adaptación; después, RIR 1-2. Ritmo: baja en 2-3 s y sube en 1 s.';

function guideList(t,arr,ordered){if(!arr||!arr.length)return'';const tag=ordered?'ol':'ul';return`<div class="gd-t">${t}</div><${tag} class="gd-l">${arr.map(x=>`<li>${esc(x)}</li>`).join('')}</${tag}>`}
function exGuideHTML(ex){
  const g=EX_GUIDE[ex.id];
  if(!g)return`<p>${esc(ex.note||'')}</p>`;
  return`<p class="gd-m"><b>Músculos:</b> ${esc(g.m)}</p>${guideList('Colocación',g.set)}${guideList('Ejecución',g.do,true)}${guideList('Claves',g.cue)}${guideList('Errores típicos',g.err)}`;
}

// ---------- vista y formulario de medidas ----------
function measureSeries(k){return[...S.metrics].filter(m=>m[k]!=null).sort((a,b)=>a.date<b.date?-1:1)}
function lastMeasureDate(){const l=[...S.metrics].filter(m=>MEASURES.some(d=>m[d.k]!=null)).sort((a,b)=>a.date<b.date?-1:1).pop();return l?l.date:null}
function measureDue(){
  const s=S.settings,last=lastMeasureDate();
  if(s.measureFreq==='diaria')return last!==TODAY;
  return dow(TODAY)===(+s.measureDay)&&last!==TODAY;
}
function deltaCell(d,v){if(v==null)return'<span class="dim">–</span>';const good=d.good===0?0:Math.sign(v)*d.good;
  const c=Math.abs(v)<0.05?'var(--tx3)':good>0?'var(--ok)':good<0?'var(--bad)':'var(--tx2)';return`<span style="color:${c}">${v>0?'+':''}${fNum(v)}</span>`}
function measuresSection(){
  const keys=MEASURES.filter(d=>measureSeries(d.k).length);
  const sel=ui.measure&&mDef(ui.measure)?ui.measure:(keys.find(d=>d.k==='waist')||keys[0]||MEASURES[0]).k;ui.measure=sel;
  const d=mDef(sel),ser=measureSeries(sel);
  const freq=S.settings.measureFreq==='diaria'?'diaria':'semanal ('+DAYS[+S.settings.measureDay].toLowerCase()+')';
  let h=`<div class="sec-t">Medidas corporales</div><div class="card"><div class="card-h"><div><h3>Progresión</h3><span class="small muted">Frecuencia ${freq} · última ${lastMeasureDate()?fDate(lastMeasureDate()):'–'}</span></div><button class="btn sm pri" data-a="metricSheet">Registrar</button></div>`;
  if(!keys.length)return h+`<p class="muted small" style="margin:0">Aún no hay medidas. Pulsa «Registrar» y apunta las que quieras: todas son opcionales.</p></div>`;
  h+=`<div class="chips" style="margin-bottom:6px">${keys.map(x=>`<button class="${x.k===sel?'on':''}" data-a="pickMeasure" data-k="${x.k}">${x.n}</button>`).join('')}</div>`;
  h+=`<div class="small" style="margin:4px 0 6px"><b>${d.n}</b> <span class="dim">(${d.u}) · ${ser.length} registros</span></div>`+lineChart(ser.map(x=>fDate(x.date)),[{n:d.n,c:'var(--acc-s)',v:ser.map(x=>x[sel])}],{h:150,unit:'',dec:1});
  h+=`<table class="tbl" style="margin-top:12px"><tr><th>Medida</th><th>Actual</th><th>vs anterior</th><th>vs inicio</th></tr>`;
  for(const x of keys){const s=measureSeries(x.k),now=s[s.length-1],prev=s[s.length-2],first=s[0];
    h+=`<tr data-a="pickMeasure" data-k="${x.k}" style="cursor:pointer"><td>${x.n}</td><td class="num"><b>${fNum(now[x.k])}</b> <span class="dim">${x.u}</span></td><td class="num">${deltaCell(x,prev?now[x.k]-prev[x.k]:null)}</td><td class="num">${deltaCell(x,s.length>1?now[x.k]-first[x.k]:null)}</td></tr>`}
  h+=`</table><p class="tiny dim" style="margin:8px 0 0">Verde = en la dirección de tu objetivo (bajar cintura, cadera, abdomen y peso; subir brazos, hombros, pecho y espalda). Gris = medida neutra.</p>`;
  const ms=[...S.metrics].sort((a,b)=>a.date<b.date?-1:1),j=[...ms].reverse().find(x=>x.jeans!=null);
  h+=`<p class="small" style="margin:12px 0 0">¿Ya me caben los jeans? <b>${j?(j.jeans?'Sí ('+fDate(j.date)+')':'Todavía no ('+fDate(j.date)+')'):'sin responder'}</b></p>`;
  const ph=ms.filter(x=>x.photo);
  h+=`<h4>Fotos de perfil (postura)</h4>${ph.length?`<div class="photos">${ph.map(x=>`<figure><img src="${x.photo}" alt="Perfil ${fDate(x.date)}">${fDate(x.date)}</figure>`).join('')}</div>`:'<p class="muted small" style="margin:0">Opcional: añade una foto de perfil al registrar las medidas para ver cómo cambia la postura.</p>'}`;
  return h+'</div>';
}
function measureCard(){
  const last=lastMeasureDate(),w=measureSeries('weight'),wa=measureSeries('waist'),b=measureSeries('brazoD');
  const chip=(ser,k)=>{if(!ser.length)return'';const d=mDef(k),n=ser[ser.length-1][k],f=ser[0][k];return`<div class="mchip"><span>${d.n}</span><b class="num">${fNum(n)} <small>${d.u}</small></b>${ser.length>1?deltaCell(d,n-f):''}</div>`};
  return`<div class="card"><div class="card-h"><h3>Medidas</h3><button class="btn sm" data-a="metricSheet">Registrar</button></div>
    ${last?`<div class="mchips">${chip(w,'weight')}${chip(wa,'waist')}${chip(b,'brazoD')}</div><p class="tiny dim" style="margin:8px 0 0">Última: ${fDate(last)} · cambio desde el inicio · gráficos en Balance</p>`:'<p class="small muted" style="margin:0">Apunta peso y perímetros (brazos, pecho, espalda, cintura, cadera, piernas) para ver tu progresión.</p>'}</div>`;
}
function metricSheet(){
  const ms=[...S.metrics].sort((a,b)=>a.date<b.date?-1:1);const lastOf=k=>{const s=ms.filter(m=>m[k]!=null);return s.length?s[s.length-1][k]:''};
  const today=S.metrics.find(m=>m.date===TODAY)||{};
  const monthHas=S.metrics.some(m=>m.date.slice(0,7)===ym(TODAY)&&m.jeans!=null);
  window._photo=null;window._jeans=undefined;
  sheet(`<h3>Registrar medidas</h3><p class="small muted" style="margin:4px 0 0">Todas son opcionales: apunta solo las que midas. El gris es tu último valor.</p>
    <label class="f">Fecha</label><input type="date" id="mtD" value="${TODAY}">
    <button class="btn sm ghost" data-a="toggleHow" style="margin-top:10px;padding:0">Ver cómo medir cada zona</button>
    <p class="mhow tiny muted" style="margin:6px 0 0">${MEASURE_TIPS}</p>
    <div id="mForm">${M_GROUPS.map(gr=>`<h4>${gr}</h4><div class="grid2">${MEASURES.filter(d=>d.g===gr).map(d=>`<div><label class="f" for="ms-${d.k}">${d.n} (${d.u})</label><input type="number" step="0.1" inputmode="decimal" id="ms-${d.k}" value="${today[d.k]??''}" placeholder="${lastOf(d.k)}"><p class="mhow tiny dim" style="margin:4px 0 0">${d.how}</p></div>`).join('')}</div>`).join('')}</div>
    <button class="opt" data-a="pickPhoto" style="margin-top:14px"><span id="phLbl">Foto de perfil (opcional)</span></button>
    ${monthHas?'':`<label class="f">Revisión mensual · ¿Ya te caben los jeans?</label><div class="seg" id="jeansSeg"><button data-a="jeans" data-v="1">Sí</button><button data-a="jeans" data-v="0">Todavía no</button></div>`}
    <button class="btn pri block" data-a="saveMetric" style="margin-top:14px">Guardar medidas</button>`);
}
Object.assign(A,{
  metricSheet,
  pickMeasure(el){ui.measure=el.dataset.k;render()},
  toggleHow(){const f=$('.sh');f&&f.classList.toggle('showhow')},
  saveMetric(){
    const date=$('#mtD').value||TODAY;const m={date};let n=0;
    for(const d of MEASURES){const el=$('#ms-'+d.k);if(!el)continue;const x=parseFloat(String(el.value).replace(',','.'));if(!isNaN(x)&&x>0){m[d.k]=x;n++}}
    if(window._photo){m.photo=window._photo;n++}
    if(window._jeans!==undefined){m.jeans=window._jeans;n++}
    if(!n){toast('Introduce al menos una medida');return}
    const ex=S.metrics.find(x=>x.date===date);if(ex)Object.assign(ex,m);else S.metrics.push(m);
    window._jeans=undefined;window._photo=null;save();closeSheet();toast(`Medidas guardadas (${n})`);render();
  }
});
A.setMeasureFreq=el=>{S.settings.measureFreq=el.dataset.v;save();render()};
