/* Ejercicios de «Ahora en tu instrumento» para cada lección (comun/practica.js).
   Cada función recibe el instrumento ('guitarra' | 'bajo' | 'teclado') y
   devuelve la lista de ejercicios. Afinación estándar; teclado con el Do
   central = Do4 (midi 60). Pensado para quien nunca tocó. */
(function(){
  const NOM = ['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'];
  const N = (m, t, extra)=> Object.assign({m, nombre: NOM[((m % 12) + 12) % 12], t}, extra || {});
  const P = (nombre, t, extra)=> Object.assign({nombre, t}, extra || {});        // palmada
  const D = Practica.DATOS;

  /* Datos de cada instrumento que se repiten en varias lecciones. */
  function cuerdas(inst){
    if(inst === 'guitarra') return {
      grave:'la 6.ª cuerda, Mi grave (la más gruesa)', aguda:'la 1.ª cuerda, Mi aguda (la más delgada)',
      gMidi:40, aMidi:64, la:'la 5.ª cuerda, La', laMidi:45,
      pulsar:'Pulsa con la púa hacia abajo, o con el pulgar.',
      apagar:'apoya suave la palma de la mano derecha sobre las cuerdas',
    };
    return {
      grave:'la 4.ª cuerda, Mi (la más gruesa)', aguda:'la 1.ª cuerda, Sol (la más delgada)',
      gMidi:28, aMidi:43, la:'la 3.ª cuerda, La', laMidi:33,
      pulsar:'Pulsa con los dedos índice y medio de la mano derecha, alternándolos.',
      apagar:'apoya suave los dedos de la mano derecha sobre la cuerda',
    };
  }
  const DO_CENTRAL = 'Busca el <b>Do central</b>: la tecla blanca justo a la izquierda del grupo de <b>dos teclas negras</b> que queda más al medio del teclado.';

  /* ---------- R13 · El sonido ---------- */
  D.R13 = inst=>{
    if(inst === 'teclado') return [
      {titulo:'Grave y agudo', bpm:50, golpes:2,
       pasos:['Toca una tecla blanca bien a la <b>izquierda</b> del teclado y déjala sonar.', 'Ahora una bien a la <b>derecha</b>.', 'A la izquierda está lo grave (sonido «grueso»); a la derecha, lo agudo (sonido «delgado»). Eso es la <b>altura</b>.'],
       notas:[N(48,'izquierda'), N(72,'derecha')], consejo:'Escucha con los ojos cerrados: ¿cuál sonó más «arriba»?'},
      {titulo:'Suave y fuerte', bpm:60,
       pasos:[DO_CENTRAL, 'Tócalo cuatro veces, una por golpe del metrónomo: las dos primeras <b>suave</b> (casi acariciando la tecla), las dos últimas <b>fuerte</b>.', 'Cambia el volumen, no la nota: eso es la <b>intensidad</b>.'],
       notas:[N(60,'suave',{v:.18}), N(60,'suave',{v:.18}), N(60,'fuerte',{v:.75}), N(60,'fuerte',{v:.75})],
       consejo:'En un teclado electrónico, revisa que la opción de «sensibilidad» (touch) esté encendida; si no tiene, este ejercicio solo se escucha en la app.'},
      {titulo:'Corto y largo', bpm:60, golpes:2,
       pasos:['Toca el Do central y <b>suelta la tecla enseguida</b>: sonido corto.', 'Tócalo otra vez y <b>mantén la tecla abajo</b> dos golpes: sonido largo.', 'Eso es la <b>duración</b>: cuánto dura cada sonido.'],
       notas:[N(60,'corto',{dur:.25}), N(60,'largo',{dur:1.9})], consejo:'Mira el metrónomo: el largo dura dos golpes completos.'},
    ];
    const c = cuerdas(inst);
    return [
      {titulo:'Grave y agudo', bpm:50, golpes:2,
       pasos:[`Toca ${c.grave} al aire (sin pisar ningún traste). ${c.pulsar}`, `Ahora toca ${c.aguda}, también al aire.`, 'La gruesa suena grave; la delgada, aguda. Eso es la <b>altura</b>.'],
       notas:[N(c.gMidi,'la más gruesa'), N(c.aMidi,'la más delgada')], consejo:'Si te cuesta encontrar las cuerdas, la más gruesa es la que queda más cerca de tu cara.'},
      {titulo:'Suave y fuerte', bpm:60,
       pasos:[`Toca ${c.la} al aire cuatro veces, una por golpe del metrónomo.`, 'Las dos primeras <b>suave</b>, las dos últimas <b>fuerte</b>.', 'Cambia el volumen, no la nota: eso es la <b>intensidad</b>.'],
       notas:[N(c.laMidi,'suave',{v:.18}), N(c.laMidi,'suave',{v:.18}), N(c.laMidi,'fuerte',{v:.75}), N(c.laMidi,'fuerte',{v:.75})],
       consejo:'Para tocar fuerte no hace falta apretar: mueve un poco más la mano al pulsar.'},
      {titulo:'Corto y largo', bpm:60, golpes:2,
       pasos:[`Toca ${c.la} al aire y, enseguida, ${c.apagar} para callarla: sonido corto.`, 'Tócala otra vez y déjala sonar dos golpes: sonido largo.', 'Eso es la <b>duración</b>.'],
       notas:[N(c.laMidi,'corto',{dur:.25}), N(c.laMidi,'largo',{dur:1.9})], consejo:'Para apagar, solo apoya: si aprietas la cuerda contra el mástil, sonará otra nota.'},
    ];
  };

  /* Do, Re, Mi, Fa, Sol con su lugar en cada instrumento. */
  function cinco(inst){
    if(inst === 'teclado') return {
      notas:[N(60,'dedo 1'), N(62,'dedo 2'), N(64,'dedo 3'), N(65,'dedo 4'), N(67,'dedo 5')],
      pasos:[DO_CENTRAL, 'Pon la mano derecha con un dedo en cada tecla blanca: <b>pulgar (1)</b> en Do, después 2, 3, 4 y el <b>meñique (5)</b> en Sol.', 'Toca una nota por golpe: Do, Re, Mi, Fa, Sol.'],
    };
    if(inst === 'guitarra') return {
      notas:[N(48,'5.ª · traste 3'), N(50,'4.ª · al aire'), N(52,'4.ª · traste 2'), N(53,'4.ª · traste 3'), N(55,'3.ª · al aire')],
      pasos:['<b>Do:</b> 5.ª cuerda (La), traste 3, con el dedo 3 de la mano izquierda.', '<b>Re:</b> 4.ª cuerda (Re) al aire. <b>Mi:</b> 4.ª cuerda, traste 2, dedo 2. <b>Fa:</b> 4.ª cuerda, traste 3, dedo 3.', '<b>Sol:</b> 3.ª cuerda (Sol) al aire. Una nota por golpe.'],
    };
    return {
      notas:[N(36,'3.ª · traste 3'), N(38,'2.ª · al aire'), N(40,'2.ª · traste 2'), N(41,'2.ª · traste 3'), N(43,'1.ª · al aire')],
      pasos:['<b>Do:</b> 3.ª cuerda (La), traste 3, con el dedo 3 de la mano izquierda.', '<b>Re:</b> 2.ª cuerda (Re) al aire. <b>Mi:</b> 2.ª cuerda, traste 2, dedo 2. <b>Fa:</b> 2.ª cuerda, traste 3, dedo 3.', '<b>Sol:</b> 1.ª cuerda (Sol) al aire. Una nota por golpe.'],
    };
  }

  /* ---------- R7 · El pentagrama y las claves ---------- */
  D.R7 = inst=>{
    const c = cinco(inst);
    const clave = inst === 'bajo' ? 'clave de Fa' : 'clave de Sol';
    return [
      {titulo:'Do, Re, Mi, Fa, Sol: subiendo', bpm:60, pasos:c.pasos.concat([`En el pentagrama (${clave}) cada nota sube un paso: de línea a espacio, de espacio a línea.`]),
       notas:c.notas, consejo:'Dilo en voz alta mientras tocas: «Do, Re, Mi, Fa, Sol». Así juntas el nombre, el lugar y el sonido.'},
      {titulo:'Y bajando', bpm:60, pasos:['Las mismas cinco notas, ahora de Sol a Do.', 'En el pentagrama, cada nota baja un paso.'],
       notas:c.notas.slice().reverse(), consejo:'Si te pierdes, vuelve a subir y baja otra vez.'},
    ];
  };

  /* Nota cómoda para los ejercicios de ritmo. */
  function notaRitmo(inst){
    if(inst === 'teclado') return {m:60, donde:'el <b>Do central</b>, con el dedo 2 de la mano derecha', apagar:'suelta la tecla'};
    const c = cuerdas(inst);
    return {m:c.laMidi, donde:`${c.la}, al aire`, apagar:`${c.apagar} para callarla`};
  }

  /* ---------- R8 · Figuras y compás ---------- */
  D.R8 = inst=>{
    const n = notaRitmo(inst);
    const ritmo = [['negra',1],['negra',1],['blanca',2],['negra',1],['negra',1],['blanca',2]];
    const cuenta = ['1','2','3 (4)','1','2','3 (4)'];
    return [
      {titulo:'Con palmas: negra, negra, blanca', bpm:70, conPulso:true,
       pasos:['Escucha primero: el metrónomo cuenta un compás de entrada (1, 2, 3, 4) y después empiezan las palmas.', 'Da una palmada en el 1 y otra en el 2. En el 3 da otra y <b>no aplaudas en el 4</b>: la blanca dura dos tiempos.', 'Cuenta en voz alta «1, 2, 3, 4» mientras aplaudes.'],
       notas:ritmo.map(([f,d],i)=> P(cuenta[i], f, {d})), consejo:'Dos compases seguidos. Si te adelantas en la blanca, di «3-4» alargando la palabra.'},
      {titulo:'El mismo ritmo, tocando', bpm:70, conPulso:true,
       pasos:[`El mismo ritmo, tocando ${n.donde}.`, 'En la blanca, deja sonar la nota durante dos tiempos completos.'],
       notas:ritmo.map(([f,d],i)=> Object.assign(N(n.m, f, {d}), {nombre:cuenta[i]})), consejo:'Primero aplaude, después toca. Si sale con palmas, sale en el instrumento.'},
    ];
  };

  /* ---------- R12a · Silencios, puntillo y ligadura ---------- */
  D.R12a = inst=>{
    const n = notaRitmo(inst);
    return [
      {titulo:'Toca y calla', bpm:70, conPulso:true,
       pasos:[`Toca ${n.donde} en el 1, y en el 2 ${n.apagar}: es un <b>silencio</b>.`, 'Lo mismo en el 3 y el 4: suena, calla.', 'El silencio también se cuenta: di «2» y «4» en voz baja mientras callas.'],
       notas:[N(n.m,'negra',{nombre:'1'}), P('(2)','silencio',{sil:true}), N(n.m,'negra',{nombre:'3'}), P('(4)','silencio',{sil:true}),
              N(n.m,'negra',{nombre:'1'}), P('(2)','silencio',{sil:true}), N(n.m,'negra',{nombre:'3'}), P('(4)','silencio',{sil:true})].map(x=> Object.assign(x, {d:1, dur:.5})),
       consejo:'Lo difícil es callar a tiempo. Exagera el gesto de apagar al principio.'},
      {titulo:'Negra con puntillo', bpm:60, conPulso:true,
       pasos:['Primero con palmas: una palmada que dura <b>un tiempo y medio</b> (negra con puntillo), otra corta en el «y» del 2 (corchea) y una larga de dos tiempos (blanca).', 'Cuenta: «<b>1</b>, 2, <b>y</b>, <b>3</b>, 4». Aplaude solo en las sílabas marcadas.', `Después hazlo tocando ${n.donde}.`],
       notas:[N(n.m,'negra con puntillo',{nombre:'1 (2)', d:1.5}), N(n.m,'corchea',{nombre:'y', d:.5}), N(n.m,'blanca',{nombre:'3 (4)', d:2})],
       consejo:'Escucha varias veces el ejemplo y cuenta encima antes de tocar.'},
    ];
  };

  /* ---------- R12b · Corcheas, síncopa, tresillo ---------- */
  D.R12b = inst=>{
    const n = notaRitmo(inst);
    const alterna = inst === 'guitarra' ? 'alternando la púa: <b>abajo</b> en el número, <b>arriba</b> en la «y»'
                  : inst === 'bajo' ? 'alternando los dedos índice y medio'
                  : 'alternando los dedos 2 y 3 sobre la misma tecla';
    const sil = ['1','y','2','y','3','y','4','y'];
    return [
      {titulo:'Corcheas: dos por tiempo', bpm:70, conPulso:true,
       pasos:['Cuenta en voz alta «1 y 2 y 3 y 4 y» con el metrónomo.', `Toca ${n.donde} en cada sílaba, ${alterna}.`, 'Dos notas por cada golpe del metrónomo, parejas.'],
       notas:sil.map(s=> N(n.m,'corchea',{nombre:s, d:.5})), consejo:'Si se disparejan, baja la velocidad: que el número caiga justo con el golpe del metrónomo.'},
      {titulo:'Síncopa: el acento a destiempo', bpm:60, conPulso:true,
       pasos:['Primero con palmas: corchea en el 1, una negra que empieza en la «y» y cruza el 2, otra corchea en la «y» del 2, y una blanca en el 3.', 'Cuenta: «<b>1 y</b> (2) <b>y 3</b> (4)». La palmada de la «y» cae entre dos golpes del metrónomo.', `Después tócalo en ${n.donde}.`],
       notas:[N(n.m,'corchea',{nombre:'1', d:.5}), N(n.m,'negra',{nombre:'y (2)', d:1, v:.65}), N(n.m,'corchea',{nombre:'y', d:.5}), N(n.m,'blanca',{nombre:'3 (4)', d:2})],
       consejo:'La negra que empieza en la «y» se sostiene mientras el metrónomo marca el 2: no la toques de nuevo.'},
    ];
  };

  /* ---------- R2 · La escala mayor ---------- */
  D.R2 = inst=>{
    let notas, pasos;
    if(inst === 'teclado'){
      notas = [N(60,'dedo 1'),N(62,'dedo 2'),N(64,'dedo 3'),N(65,'dedo 1'),N(67,'dedo 2'),N(69,'dedo 3'),N(71,'dedo 4'),N(72,'dedo 5')];
      pasos = [DO_CENTRAL, 'Toca las teclas blancas de Do a Do con la mano derecha: <b>1, 2, 3</b> (Do, Re, Mi), pasa el <b>pulgar por debajo</b> hasta el Fa y sigue <b>1, 2, 3, 4, 5</b>.', 'Una nota por golpe. Es la escala de Do mayor: T T S T T T S.'];
    }else if(inst === 'guitarra'){
      notas = [N(48,'5.ª · 3'),N(50,'4.ª · 0'),N(52,'4.ª · 2'),N(53,'4.ª · 3'),N(55,'3.ª · 0'),N(57,'3.ª · 2'),N(59,'2.ª · 0'),N(60,'2.ª · 1')];
      pasos = ['Las notas debajo dicen <b>cuerda · traste</b> (0 = al aire). Usa el dedo con el mismo número que el traste: traste 1 dedo 1, traste 2 dedo 2, traste 3 dedo 3.', 'Empieza en <b>Do</b>: 5.ª cuerda, traste 3. Termina en Do: 2.ª cuerda, traste 1.', 'Una nota por golpe. Es la escala de Do mayor: T T S T T T S.'];
    }else{
      notas = [N(36,'3.ª · 3'),N(38,'2.ª · 0'),N(40,'2.ª · 2'),N(41,'2.ª · 3'),N(43,'1.ª · 0'),N(45,'1.ª · 2'),N(47,'1.ª · 4'),N(48,'1.ª · 5')];
      pasos = ['Las notas debajo dicen <b>cuerda · traste</b> (0 = al aire). Usa el dedo con el mismo número que el traste: traste 2 dedo 2, traste 3 dedo 3, traste 4 dedo 4.', 'Empieza en <b>Do</b>: 3.ª cuerda (La), traste 3. Para el último Do (traste 5) estira el meñique o corre un poco la mano.', 'Una nota por golpe. Es la escala de Do mayor: T T S T T T S.'];
    }
    return [
      {titulo:'Do mayor, subiendo', bpm:60, pasos, notas, consejo:'Toca solo las cuatro primeras notas hasta que salgan sin mirar, y después agrega las otras cuatro.'},
      {titulo:'Y bajando', bpm:60, pasos:['La misma escala, de Do agudo a Do grave.', inst === 'teclado' ? 'Bajando, cuando llegues al Fa con el pulgar, pasa el <b>dedo 3 por encima</b> hasta el Mi.' : 'Mismos dedos y trastes, en orden inverso.'],
       notas:notas.slice().reverse().map((n,i)=> inst === 'teclado' ? Object.assign({}, n, {t:'dedo ' + [5,4,3,2,1,3,2,1][i]}) : n),
       consejo:'Canta los nombres mientras bajas: Do, Si, La, Sol, Fa, Mi, Re, Do.'},
    ];
  };

  /* ---------- R3 · Los intervalos ---------- */
  D.R3 = inst=>{
    if(inst === 'teclado') return [
      {titulo:'Tercera mayor y quinta justa', bpm:60, golpes:2,
       pasos:[DO_CENTRAL, 'Con la mano derecha toca <b>Do</b> (dedo 1) y <b>Mi</b> (dedo 3): una tercera mayor, 4 semitonos.', 'Después <b>Do</b> (dedo 1) y <b>Sol</b> (dedo 5): una quinta justa, 7 semitonos. Primero una nota y luego la otra; después las dos juntas.'],
       notas:[N(60,'dedo 1'),N(64,'dedo 3'),N(60,'dedo 1'),N(67,'dedo 5')], consejo:'Escucha cómo la tercera suena «dulce» y la quinta «hueca».'},
      {titulo:'La quinta con la mano izquierda', bpm:60, golpes:2,
       pasos:['Busca el Do que está a la izquierda del Do central.', 'Con la mano izquierda: <b>meñique (5)</b> en ese Do y <b>pulgar (1)</b> en el Sol. Tócalos juntos.', 'Es el acompañamiento más simple que existe: la base de muchas canciones.'],
       notas:[N(48,'dedo 5'),N(55,'dedo 1')], consejo:'Mantén la mano suelta y redonda, como si sostuvieras una pelota.'},
    ];
    const g = inst === 'guitarra';
    const cDo = g ? '5.ª' : '3.ª', cRe = g ? '4.ª' : '2.ª', cSol = g ? '3.ª' : '1.ª';
    const DO = g ? 48 : 36;
    return [
      {titulo:'Tercera mayor y quinta justa', bpm:60, golpes:2,
       pasos:[`Pisa <b>Do</b>: ${cDo} cuerda, traste 3, dedo 2.`, `<b>Mi</b> (tercera mayor, 4 semitonos): ${cRe} cuerda, traste 2, dedo 1. Toca Do y después Mi.`, `<b>Sol</b> (quinta justa, 7 semitonos): ${cRe} cuerda, traste 5, dedo 4. Toca Do y después Sol. Esa forma, «cuerda siguiente, dos trastes más», sirve desde cualquier nota.`],
       notas:[N(DO,cDo+' · 3'),N(DO+4,cRe+' · 2'),N(DO,cDo+' · 3'),N(DO+7,cRe+' · 5')], consejo:'Escucha cómo la tercera suena «dulce» y la quinta «hueca».'},
      {titulo:'La forma de la octava', bpm:60, golpes:2,
       pasos:[`Do grave: ${cDo} cuerda, traste 3, dedo 1.`, `Do agudo: ${cSol} cuerda, traste 5, dedo 3 o 4: <b>dos cuerdas más arriba y dos trastes más</b>.`, 'Es la misma nota, una octava más aguda. Esta forma te ayuda a encontrar cualquier nota en el mástil.'],
       notas:[N(DO,cDo+' · 3'),N(DO+12,cSol+' · 5')], consejo:'Si suenan otras cuerdas, apágalas apoyando suave los dedos que no usas.'},
    ];
  };

  /* ---------- R14 · Repeticiones, dinámica y tempo ---------- */
  D.R14 = inst=>{
    const c = cinco(inst);
    const sub = c.notas.slice(0, 4), sol = c.notas[4];
    const dos = (v)=> sub.map(x=> Object.assign({}, x, {v})).concat([Object.assign({}, sol, {d:2, v})]);
    return [
      {titulo:'Con barra de repetición', bpm:72, conPulso:true,
       pasos:c.pasos.slice(0, 2).concat(['Toca Do, Re, Mi, Fa (negras) y Sol (blanca, dos tiempos). La frase tiene barra de repetición: <b>tócala dos veces seguidas</b>, sin parar entre una y otra.']),
       notas:dos(.45).concat(dos(.45)), consejo:'Cuando llegues al Sol, ya ten el dedo listo para volver al Do.'},
      {titulo:'p la primera vez, f la segunda', bpm:72, conPulso:true,
       pasos:['La misma frase con repetición.', 'La primera vez en <b>p</b> (suave); la repetición en <b>f</b> (fuerte).', 'Cambia solo el volumen: la velocidad sigue igual.'],
       notas:dos(.18).concat(dos(.7)), consejo:'Lo difícil es no acelerar al tocar fuerte. Mantén el metrónomo encendido.'},
      {titulo:'Con calderón al final', bpm:72,
       pasos:['Do, Re, Mi, Fa y un Sol con <b>calderón</b>: sostenlo mucho más de lo que vale, como si respiraras.', 'Después, sube el tempo: prueba la frase en <b>Andante</b> (84) con el metrónomo, cuando te salga lento.'],
       notas:sub.concat([Object.assign({}, sol, {d:5, t:sol.t + ' · calderón'})]), consejo:'Al calderón no hay que contarlo: decides tú cuándo soltar.'},
    ];
  };

  /* ---------- R9 · Armaduras y círculo de quintas ---------- */
  D.R9 = inst=>{
    const Q = (m, nombre, t)=> ({m, nombre, t});
    let sol, fa, pSol, pFa;
    if(inst === 'teclado'){
      sol = [Q(55,'Sol','dedo 1'),Q(57,'La','dedo 2'),Q(59,'Si','dedo 3'),Q(60,'Do','dedo 1'),Q(62,'Re','dedo 2'),Q(64,'Mi','dedo 3'),Q(66,'Fa♯','dedo 4 · negra'),Q(67,'Sol','dedo 5')];
      fa  = [Q(53,'Fa','dedo 1'),Q(55,'Sol','dedo 2'),Q(57,'La','dedo 3'),Q(58,'Si♭','dedo 4 · negra'),Q(60,'Do','dedo 1'),Q(62,'Re','dedo 2'),Q(64,'Mi','dedo 3'),Q(65,'Fa','dedo 4')];
      pSol = ['Empieza en el <b>Sol</b> que está a la izquierda del Do central (la tecla blanca entre la 1.ª y la 2.ª negra del grupo de tres).', 'Mano derecha: <b>1 2 3</b> (Sol, La, Si), pasa el pulgar al Do y sigue <b>1 2 3 4 5</b>.', 'El <b>Fa♯</b> es la tecla negra justo a la derecha del Fa: la armadura de Sol mayor.'];
      pFa  = ['Empieza en el <b>Fa</b> a la izquierda del Do central (la blanca a la izquierda del grupo de tres negras).', 'Mano derecha: <b>1 2 3 4</b> (Fa, Sol, La, Si♭), pasa el pulgar al Do y sigue <b>1 2 3 4</b>.', 'El <b>Si♭</b> es la tecla negra justo a la izquierda del Si: la armadura de Fa mayor.'];
    }else if(inst === 'guitarra'){
      sol = [Q(43,'Sol','6.ª · 3'),Q(45,'La','5.ª · 0'),Q(47,'Si','5.ª · 2'),Q(48,'Do','5.ª · 3'),Q(50,'Re','4.ª · 0'),Q(52,'Mi','4.ª · 2'),Q(54,'Fa♯','4.ª · 4'),Q(55,'Sol','3.ª · 0')];
      fa  = [Q(41,'Fa','6.ª · 1'),Q(43,'Sol','6.ª · 3'),Q(45,'La','5.ª · 0'),Q(46,'Si♭','5.ª · 1'),Q(48,'Do','5.ª · 3'),Q(50,'Re','4.ª · 0'),Q(52,'Mi','4.ª · 2'),Q(53,'Fa','4.ª · 3')];
      pSol = ['Las notas dicen <b>cuerda · traste</b> (0 = al aire). Un dedo por traste: traste 2 dedo 2, traste 3 dedo 3, traste 4 dedo 4.', 'Empieza en <b>Sol</b>: 6.ª cuerda, traste 3.', 'El <b>Fa♯</b> está en la 4.ª cuerda, traste 4: un traste más arriba que el Fa natural.'];
      pFa  = ['Mismo sistema: cuerda · traste. Traste 1 dedo 1, traste 2 dedo 2, traste 3 dedo 3.', 'Empieza en <b>Fa</b>: 6.ª cuerda, traste 1.', 'El <b>Si♭</b> está en la 5.ª cuerda, traste 1: un traste más abajo que el Si natural.'];
    }else{
      sol = [Q(31,'Sol','4.ª · 3'),Q(33,'La','3.ª · 0'),Q(35,'Si','3.ª · 2'),Q(36,'Do','3.ª · 3'),Q(38,'Re','2.ª · 0'),Q(40,'Mi','2.ª · 2'),Q(42,'Fa♯','2.ª · 4'),Q(43,'Sol','1.ª · 0')];
      fa  = [Q(29,'Fa','4.ª · 1'),Q(31,'Sol','4.ª · 3'),Q(33,'La','3.ª · 0'),Q(34,'Si♭','3.ª · 1'),Q(36,'Do','3.ª · 3'),Q(38,'Re','2.ª · 0'),Q(40,'Mi','2.ª · 2'),Q(41,'Fa','2.ª · 3')];
      pSol = ['Las notas dicen <b>cuerda · traste</b> (0 = al aire). Un dedo por traste: traste 2 dedo 2, traste 3 dedo 3, traste 4 dedo 4.', 'Empieza en <b>Sol</b>: 4.ª cuerda (Mi), traste 3.', 'El <b>Fa♯</b> está en la 2.ª cuerda (Re), traste 4: un traste más arriba que el Fa natural.'];
      pFa  = ['Mismo sistema: cuerda · traste. Traste 1 dedo 1, traste 2 dedo 2, traste 3 dedo 3.', 'Empieza en <b>Fa</b>: 4.ª cuerda (Mi), traste 1.', 'El <b>Si♭</b> está en la 3.ª cuerda (La), traste 1: un traste más abajo que el Si natural.'];
    }
    return [
      {titulo:'Sol mayor: un sostenido', bpm:60, pasos:pSol, notas:sol, consejo:'Toca la escala de Do mayor y después esta: escucha cómo el Fa♯ cambia el final.'},
      {titulo:'Fa mayor: un bemol', bpm:60, pasos:pFa, notas:fa, consejo:'Sube despacio. Si el Si♭ te suena raro, compáralo con el Si natural: el bemol es el que cumple la receta.'},
    ];
  };

  /* ---------- R5 · Las escalas menores ---------- */
  D.R5 = inst=>{
    const Q = (m, nombre, t)=> ({m, nombre, t});
    let nat, sensible, pasos;
    if(inst === 'teclado'){
      nat = [Q(57,'La','dedo 1'),Q(59,'Si','dedo 2'),Q(60,'Do','dedo 3'),Q(62,'Re','dedo 1'),Q(64,'Mi','dedo 2'),Q(65,'Fa','dedo 3'),Q(67,'Sol','dedo 4'),Q(69,'La','dedo 5')];
      sensible = Q(68,'Sol♯','dedo 4 · negra');
      pasos = ['Empieza en el <b>La</b> a la izquierda del Do central (dos teclas blancas más abajo).', 'Mano derecha: <b>1 2 3</b> (La, Si, Do), pasa el pulgar al Re y sigue <b>1 2 3 4 5</b>.', 'Son solo teclas blancas: las mismas de Do mayor, empezando en La.'];
    }else if(inst === 'guitarra'){
      nat = [Q(45,'La','5.ª · 0'),Q(47,'Si','5.ª · 2'),Q(48,'Do','5.ª · 3'),Q(50,'Re','4.ª · 0'),Q(52,'Mi','4.ª · 2'),Q(53,'Fa','4.ª · 3'),Q(55,'Sol','3.ª · 0'),Q(57,'La','3.ª · 2')];
      sensible = Q(56,'Sol♯','3.ª · 1');
      pasos = ['Las notas dicen <b>cuerda · traste</b> (0 = al aire). Un dedo por traste: traste 1 dedo 1, traste 2 dedo 2, traste 3 dedo 3.', 'Empieza en <b>La</b>: 5.ª cuerda al aire.', 'Son las mismas notas de Do mayor, empezando en La.'];
    }else{
      nat = [Q(33,'La','3.ª · 0'),Q(35,'Si','3.ª · 2'),Q(36,'Do','3.ª · 3'),Q(38,'Re','2.ª · 0'),Q(40,'Mi','2.ª · 2'),Q(41,'Fa','2.ª · 3'),Q(43,'Sol','1.ª · 0'),Q(45,'La','1.ª · 2')];
      sensible = Q(44,'Sol♯','1.ª · 1');
      pasos = ['Las notas dicen <b>cuerda · traste</b> (0 = al aire). Un dedo por traste: traste 1 dedo 1, traste 2 dedo 2, traste 3 dedo 3.', 'Empieza en <b>La</b>: 3.ª cuerda (La) al aire.', 'Son las mismas notas de Do mayor, empezando en La.'];
    }
    const arm = nat.slice(0, 6).concat([sensible, nat[7]]);
    return [
      {titulo:'La menor natural', bpm:60, pasos, notas:nat, consejo:'Toca después Do mayor: mismas notas, otro carácter. Escucha cómo cambia.'},
      {titulo:'La menor armónica: Sol♯', bpm:60,
       pasos:['La misma escala, cambiando una sola nota: el <b>Sol</b> pasa a <b>Sol♯</b>.', inst === 'teclado' ? 'El Sol♯ es la tecla negra entre Sol y La: tócala con el dedo 4.' : 'El Sol♯ está un traste más arriba que el Sol: ' + sensible.t.replace(' · ', ', traste ') + '.', 'Fíjate en el salto entre Fa y Sol♯: es más grande que los demás.'],
       notas:arm, consejo:'Toca solo Fa, Sol♯, La varias veces hasta que el salto te salga parejo.'},
    ];
  };
  D.R6 = inst=>{
    const Q = (m, nombre, t, d)=> (d ? {m, nombre, t, d} : {m, nombre, t});
    let caja, pasos;
    if(inst === 'teclado'){
      caja = [Q(57,'La','dedo 1'),Q(60,'Do','dedo 2'),Q(62,'Re','dedo 3'),Q(64,'Mi','dedo 1'),Q(67,'Sol','dedo 2'),Q(69,'La','dedo 3')];
      pasos = ['Empieza en el <b>La</b> a la izquierda del Do central.', 'Mano derecha: <b>1 2 3</b> (La, Do, Re), pasa el pulgar al Mi y sigue <b>1 2 3</b> (Mi, Sol, La).', 'Son solo teclas blancas. Fíjate que te saltas el Si y el Fa.'];
    }else{
      const g = inst === 'guitarra', o = g ? 12 : 0, c = g ? ['6.ª','5.ª','4.ª'] : ['4.ª','3.ª','2.ª'];
      caja = [Q(33+o,'La',c[0]+' · 5'),Q(36+o,'Do',c[0]+' · 8'),Q(38+o,'Re',c[1]+' · 5'),Q(40+o,'Mi',c[1]+' · 7'),Q(43+o,'Sol',c[2]+' · 5'),Q(45+o,'La',c[2]+' · 7')];
      pasos = ['Las notas dicen <b>cuerda · traste</b>. Pon la mano en el <b>traste 5</b>: dedo 1 en el traste 5, dedo 3 en el 7 y dedo 4 en el 8.', 'Dos notas por cuerda, empezando en la ' + c[0] + ' cuerda.', 'Esta «caja» es la forma más usada del mundo para improvisar: memorízala con la mano, sin mirar.'];
    }
    const [la, doo, re, mi, sol, la2] = caja;
    const D2 = (x, d)=> Object.assign({}, x, {d});
    const frase = [D2(la2,1), D2(sol,1), D2(mi,2), D2(re,1), D2(doo,1), D2(la,2)];
    return [
      {titulo:'La caja de La menor pentatónica', bpm:66, pasos, notas:caja.concat(caja.slice(0, 5).reverse()), consejo:'Sube y baja sin parar. Cuando salga sin mirar, ya tienes la escala de improvisar.'},
      {titulo:'Tu primera frase', bpm:72, conPulso:true,
       pasos:['Una frase corta de dos compases con las notas de la caja, bajando. Las dos notas largas duran <b>dos tiempos</b>.', 'Después de tocarla igual, cámbiale el orden: con estas cinco notas casi nada suena mal.'],
       notas:frase, consejo:'Termina siempre en La: así la frase suena «cerrada».'},
    ];
  };
  D.R4 = inst=>{
    const Q = (m, nombre, t, d)=> (d ? {m, nombre, t, d} : {m, nombre, t});
    let A, pasos;
    if(inst === 'teclado'){
      A = {
        Do:[Q(60,'Do','dedo 1'),Q(64,'Mi','dedo 2'),Q(67,'Sol','dedo 3'),Q(72,'Do','dedo 5')],
        Lam:[Q(57,'La','dedo 1'),Q(60,'Do','dedo 2'),Q(64,'Mi','dedo 3'),Q(69,'La','dedo 5')],
        Fa:[Q(53,'Fa','dedo 1'),Q(57,'La','dedo 2'),Q(60,'Do','dedo 3'),Q(65,'Fa','dedo 5')],
        Sol:[Q(55,'Sol','dedo 1'),Q(59,'Si','dedo 2'),Q(62,'Re','dedo 3'),Q(67,'Sol','dedo 5')],
      };
      pasos = ['Mano derecha sobre el <b>Do central</b>: pulgar (1) en Do, dedo 2 en Mi, dedo 3 en Sol y meñique (5) en el Do de arriba.', 'Sube y baja sin levantar la mano: cada dedo se queda sobre su tecla.', 'Después prueba tocar Do, Mi y Sol a la vez: es el mismo acorde.'];
    }else if(inst === 'guitarra'){
      A = {
        Do:[Q(48,'Do','5.ª · 3'),Q(52,'Mi','4.ª · 2'),Q(55,'Sol','3.ª · 0'),Q(60,'Do','2.ª · 1')],
        Lam:[Q(45,'La','5.ª · 0'),Q(48,'Do','5.ª · 3'),Q(52,'Mi','4.ª · 2'),Q(57,'La','3.ª · 2')],
        Fa:[Q(53,'Fa','4.ª · 3'),Q(57,'La','3.ª · 2'),Q(60,'Do','2.ª · 1'),Q(65,'Fa','1.ª · 1')],
        Sol:[Q(43,'Sol','6.ª · 3'),Q(47,'Si','5.ª · 2'),Q(50,'Re','4.ª · 0'),Q(55,'Sol','3.ª · 0')],
      };
      pasos = ['Las notas dicen <b>cuerda · traste</b> (0 = al aire).', 'Do mayor: dedo 3 en la 5.ª cuerda traste 3, dedo 2 en la 4.ª traste 2 y dedo 1 en la 2.ª traste 1. Es la posición del acorde de Do.', 'Toca una cuerda a la vez, dejando sonar cada nota.'];
    }else{
      A = {
        Do:[Q(36,'Do','3.ª · 3'),Q(40,'Mi','2.ª · 2'),Q(43,'Sol','1.ª · 0'),Q(48,'Do','1.ª · 5')],
        Lam:[Q(33,'La','3.ª · 0'),Q(36,'Do','3.ª · 3'),Q(40,'Mi','2.ª · 2'),Q(45,'La','1.ª · 2')],
        Fa:[Q(29,'Fa','4.ª · 1'),Q(33,'La','3.ª · 0'),Q(36,'Do','3.ª · 3'),Q(41,'Fa','2.ª · 3')],
        Sol:[Q(31,'Sol','4.ª · 3'),Q(35,'Si','3.ª · 2'),Q(38,'Re','2.ª · 0'),Q(43,'Sol','1.ª · 0')],
      };
      pasos = ['Las notas dicen <b>cuerda · traste</b> (0 = al aire).', 'Do mayor: dedo 3 en la 3.ª cuerda (La) traste 3, dedo 2 en la 2.ª traste 2, la 1.ª al aire y el meñique en la 1.ª traste 5.', 'Así arman su línea muchos bajistas: fundamental, tercera, quinta, octava.'];
    }
    const ida = a => a.concat([a[2], a[1]]).map(x=> Object.assign({}, x));
    const prog = [A.Do, A.Lam, A.Fa, A.Sol].flatMap(a=> a.map(x=> Object.assign({}, x, {d:1})));
    return [
      {titulo:'Arpegio de Do mayor', bpm:60, pasos, notas:ida(A.Do).concat([Object.assign({}, A.Do[0])]), consejo:'Di en voz alta «uno, tres, cinco, ocho» mientras tocas.'},
      {titulo:'Arpegio de La menor', bpm:60, pasos:['Misma idea con La menor: La, Do, Mi y La de arriba.', 'Compara con Do mayor: dos notas en común (Do y Mi). Escucha cómo cambia el color.'], notas:ida(A.Lam).concat([Object.assign({}, A.Lam[0])]), consejo:'Toca Do mayor y La menor uno tras otro: luminoso, oscuro.'},
      {titulo:'Do – La m – Fa – Sol', bpm:72, conPulso:true,
       pasos:['Cuatro arpegios seguidos, una nota por golpe del metrónomo: un compás por acorde.', 'Es una de las progresiones más usadas del pop. Si te cuesta el cambio, ve más lento.'],
       notas:prog, consejo:'Cuando te salga, repítela en bucle: ya estás acompañando una canción.'},
    ];
  };
  D.R18 = inst=>{
    const Q = (m, nombre, t, d)=> (d ? {m, nombre, t, d} : {m, nombre, t});
    let C, G, linea, pasos;
    if(inst === 'teclado'){
      C = [Q(60,'Do','dedo 1'),Q(64,'Mi','dedo 2'),Q(67,'Sol','dedo 3'),Q(71,'Si','dedo 5')];
      G = [Q(55,'Sol','dedo 1'),Q(59,'Si','dedo 2'),Q(62,'Re','dedo 3'),Q(65,'Fa','dedo 5')];
      linea = [Q(48,'Do','m. izq. · 5',2),Q(47,'Si','m. izq. · 5',2),Q(45,'La','m. izq. · 5',2),Q(41,'Fa','m. izq. · 5',2)];
      pasos = ['Mano derecha: pulgar en el Do central, y dedos 2, 3 y 5 en Mi, Sol y Si.', 'Es el arpegio de Do mayor con el Si encima: el meñique se estira una tecla menos que para el Do.'];
    }else if(inst === 'guitarra'){
      C = [Q(48,'Do','5.ª · 3'),Q(52,'Mi','4.ª · 2'),Q(55,'Sol','3.ª · 0'),Q(59,'Si','2.ª · 0')];
      G = [Q(43,'Sol','6.ª · 3'),Q(47,'Si','5.ª · 2'),Q(50,'Re','4.ª · 0'),Q(53,'Fa','4.ª · 3')];
      linea = [Q(48,'Do','5.ª · 3',2),Q(47,'Si','5.ª · 2',2),Q(45,'La','5.ª · 0',2),Q(41,'Fa','6.ª · 1',2)];
      pasos = ['Las notas dicen <b>cuerda · traste</b> (0 = al aire).', 'Cmaj7 es como el acorde de Do, pero con la 2.ª cuerda al aire (Si) en vez del Do: quita el dedo 1.'];
    }else{
      C = [Q(36,'Do','3.ª · 3'),Q(40,'Mi','2.ª · 2'),Q(43,'Sol','1.ª · 0'),Q(47,'Si','1.ª · 4')];
      G = [Q(31,'Sol','4.ª · 3'),Q(35,'Si','3.ª · 2'),Q(38,'Re','2.ª · 0'),Q(41,'Fa','2.ª · 3')];
      linea = [Q(36,'Do','3.ª · 3',2),Q(35,'Si','3.ª · 2',2),Q(33,'La','3.ª · 0',2),Q(29,'Fa','4.ª · 1',2)];
      pasos = ['Las notas dicen <b>cuerda · traste</b> (0 = al aire).', 'Es el arpegio de Do de la lección anterior, cambiando el Do de arriba por el Si (1.ª cuerda, traste 4).'];
    }
    const ida = a => a.concat([a[2], a[1], a[0]]).map(x=> Object.assign({}, x));
    return [
      {titulo:'Arpegio de Cmaj7', bpm:60, pasos, notas:ida(C), consejo:'Escucha cómo el Si le da un color suave al Do mayor.'},
      {titulo:'Arpegio de G7', bpm:60, pasos:['Sol, Si, Re y Fa: el acorde de séptima que «empuja» a volver a Do.', 'Al terminar, toca un Do: vas a sentir que la tensión se resuelve.'], notas:ida(G).concat([Object.assign({}, C[0], {d:2})]), consejo:'G7 → C es el movimiento más importante de la armonía. Lo verás mucho en la Unidad 6.'},
      {titulo:'Un bajo que baja: C – G/B – Am – F', bpm:72, conPulso:true,
       pasos:['Solo las notas del bajo, dos tiempos cada una: Do, Si, La, Fa.', 'El segundo acorde es G/B: Sol con Si en el bajo. Gracias a esa inversión el bajo baja de a poco en vez de saltar.'],
       notas:linea, consejo:inst === 'bajo' ? 'Esta línea aparece en muchísimas canciones. Repítela en bucle.' : 'Cuando la tengas, prueba tocar arriba el acorde de cada compás.'},
    ];
  };
  D.R10 = inst=>{
    const Q = (m, nombre, t, d)=> ({m, nombre, t, d});
    const A = (ms, nombre, t, d)=> ({ms, m: ms[0], nombre, t, d});
    if(inst === 'teclado'){
      const ac = [A([48,60,64,67],'C','izq. Do · der. Do-Mi-Sol',4), A([43,59,62,67],'G','izq. Sol · der. Si-Re-Sol',4), A([45,60,64,69],'Am','izq. La · der. Do-Mi-La',4), A([41,60,65,69],'F','izq. Fa · der. Do-Fa-La',4)];
      return [
        {titulo:'I – V – vi – IV en Do: C – G – Am – F', bpm:72, conPulso:true,
         pasos:['Mano izquierda: la fundamental sola (Do, Sol, La, Fa), con el dedo 5.', 'Mano derecha: el acorde en la posición más cercana, casi sin moverte: Do-Mi-Sol, Si-Re-Sol, Do-Mi-La, Do-Fa-La.', 'Cada acorde dura un compás (4 tiempos). Cuenta en voz alta.'],
         notas:ac, consejo:'Fíjate que la mano derecha casi no se mueve: siempre queda una tecla en común entre un acorde y el siguiente.'},
        {titulo:'Ahora con negras', bpm:80, conPulso:true,
         pasos:['El mismo cambio, pero repite el acorde en cada tiempo: 4 golpes por acorde.'],
         notas:ac.flatMap(a=> [0,1,2,3].map(()=> Object.assign({}, a, {d:1}))), consejo:'Con esto ya acompañas «Let It Be», «Someone Like You» y muchas más.'},
      ];
    }
    if(inst === 'guitarra'){
      const ac = [A([48,52,55,60,64],'C','x32010',4), A([43,47,50,55,59,67],'G','320003',4), A([45,52,57,60,64],'Am','x02210',4), A([53,57,60,65],'F','xx3211',4)];
      return [
        {titulo:'I – V – vi – IV en Do: C – G – Am – F', bpm:72, conPulso:true,
         pasos:['Las cifras dicen el traste de cada cuerda, de la 6.ª (grave) a la 1.ª: x = no se toca, 0 = al aire.', 'Un rasgueo hacia abajo al empezar cada compás, y deja sonar los 4 tiempos.', 'El Fa va en versión fácil, sin cejilla: solo las 4 cuerdas agudas.'],
         notas:ac, consejo:'Si un cambio te cuesta, practica solo ese par (por ejemplo Am → F) diez veces seguidas.'},
        {titulo:'Ahora con negras', bpm:80, conPulso:true,
         pasos:['Mismo cambio, un rasgueo hacia abajo en cada tiempo: 4 por acorde.'],
         notas:ac.flatMap(a=> [0,1,2,3].map(()=> Object.assign({}, a, {d:1}))), consejo:'Con esto ya acompañas cientos de canciones de pop.'},
      ];
    }
    return [
      {titulo:'I – V – vi – IV en Do: fundamentales', bpm:72, conPulso:true,
       pasos:['El cantante y la guitarra tocan C – G – Am – F; tú tocas la fundamental de cada acorde, 4 tiempos cada una.', 'Do: 3.ª cuerda traste 3 · Sol: 4.ª traste 3 · La: 3.ª al aire · Fa: 4.ª traste 1.'],
       notas:[Q(36,'Do','3.ª · 3',4),Q(31,'Sol','4.ª · 3',4),Q(33,'La','3.ª · 0',4),Q(29,'Fa','4.ª · 1',4)], consejo:'Escucha cómo con solo cuatro notas ya «suena» la canción.'},
      {titulo:'Fundamental y quinta', bpm:80, conPulso:true,
       pasos:['Ahora dos notas por acorde, dos tiempos cada una: la fundamental y la quinta.', 'La quinta está una cuerda más aguda y dos trastes más arriba (o al aire si cae en el traste 0).'],
       notas:[Q(36,'Do','3.ª · 3',2),Q(43,'Sol','2.ª · 5',2),Q(31,'Sol','4.ª · 3',2),Q(38,'Re','3.ª · 5',2),Q(33,'La','3.ª · 0',2),Q(40,'Mi','2.ª · 2',2),Q(29,'Fa','4.ª · 1',2),Q(36,'Do','3.ª · 3',2)],
       consejo:'Fundamental y quinta es el patrón más usado por los bajistas. Funciona en cualquier acorde mayor o menor.'},
    ];
  };
  D.R15 = inst=>{
    const Q = (m, nombre, t, d)=> ({m, nombre, t, d});
    const A = (ms, nombre, t, d)=> ({ms, m: ms[0], nombre, t, d});
    let F, G, C, Am, pasos;
    if(inst === 'teclado'){
      F = A([41,60,65,69],'F','izq. Fa · der. Do-Fa-La',4); G = A([43,59,62,67],'G','izq. Sol · der. Si-Re-Sol',4);
      C = A([48,60,64,67],'C','izq. Do · der. Do-Mi-Sol',4); Am = A([45,60,64,69],'Am','izq. La · der. Do-Mi-La',4);
      pasos = ['Mano izquierda: la fundamental. Mano derecha: el acorde en la posición más cercana, como en la lección anterior.', 'Fíjate en la mano derecha en G → C: el Si sube a Do. Ese pasito es lo que «resuelve» la tensión.'];
    }else if(inst === 'guitarra'){
      F = A([53,57,60,65],'F','xx3211',4); G = A([43,47,50,55,59,67],'G','320003',4);
      C = A([48,52,55,60,64],'C','x32010',4); Am = A([45,52,57,60,64],'Am','x02210',4);
      pasos = ['Las formas de la lección anterior: el número es el traste de cada cuerda, de la 6.ª a la 1.ª.', 'Un rasgueo al empezar cada compás y deja sonar los cuatro tiempos.'];
    }else{
      F = Q(29,'Fa','4.ª · 1',4); G = Q(31,'Sol','4.ª · 3',4); C = Q(36,'Do','3.ª · 3',4); Am = Q(33,'La','3.ª · 0',4);
      pasos = ['Tú tocas la fundamental de cada acorde, cuatro tiempos cada una.', 'Escucha la diferencia: Sol → Do «llega»; Sol → La «se escapa».'];
    }
    return [
      {titulo:'Cadencia perfecta: F – G – C', bpm:72, conPulso:true, pasos, notas:[F, G, C].map(x=> Object.assign({}, x)), consejo:'Toca el último acorde y déjalo sonar hasta que se apague: ese es el «punto final».'},
      {titulo:'Cadencia rota: F – G – Am', bpm:72, conPulso:true,
       pasos:['El mismo camino, pero en vez de llegar a Do vas a La menor.', 'Tócalas una tras otra: perfecta, rota, perfecta. Sentirás la sorpresa.'],
       notas:[F, G, Am].map(x=> Object.assign({}, x)), consejo:'Muchas canciones usan la rota para alargar el final antes de cerrar de verdad.'},
    ];
  };
  D.R10m = inst=>{
    const Q = (m, nombre, t, d)=> ({m, nombre, t, d});
    const A = (ms, nombre, t, d)=> ({ms, m: ms[0], nombre, t, d});
    let Am, Dm, E, G, F, pasos;
    if(inst === 'teclado'){
      Am = A([45,60,64,69],'Am','izq. La · der. Do-Mi-La',4); Dm = A([50,62,65,69],'Dm','izq. Re · der. Re-Fa-La',4);
      E = A([40,59,64,68],'E','izq. Mi · der. Si-Mi-Sol♯',4); G = A([43,59,62,67],'G','izq. Sol · der. Si-Re-Sol',4); F = A([41,60,65,69],'F','izq. Fa · der. Do-Fa-La',4);
      pasos = ['Mano izquierda: la fundamental. Mano derecha: el acorde en la posición más cercana.', 'En E, el Sol♯ es la tecla negra entre Sol y La: es la nota que «empuja» de vuelta a La.'];
    }else if(inst === 'guitarra'){
      Am = A([45,52,57,60,64],'Am','x02210',4); Dm = A([50,57,62,65],'Dm','xx0231',4); E = A([40,47,52,56,59,64],'E','022100',4);
      G = A([43,47,50,55,59,67],'G','320003',4); F = A([53,57,60,65],'F','xx3211',4);
      pasos = ['El número es el traste de cada cuerda, de la 6.ª a la 1.ª (x = no se toca, 0 = al aire).', 'Am y E tienen la misma forma, una cuerda más abajo: pasar de una a otra es fácil.'];
    }else{
      Am = Q(33,'La','3.ª · 0',4); Dm = Q(38,'Re','2.ª · 0',4); E = Q(28,'Mi','4.ª · 0',4); G = Q(31,'Sol','4.ª · 3',4); F = Q(29,'Fa','4.ª · 1',4);
      pasos = ['Tú tocas la fundamental de cada acorde, cuatro tiempos cada una. Casi todas son cuerdas al aire.', 'Después prueba agregar la quinta, como en la Unidad 6.'];
    }
    const c = x=> Object.assign({}, x);
    return [
      {titulo:'i – iv – V – i: Am – Dm – E – Am', bpm:72, conPulso:true, pasos, notas:[Am, Dm, E, Am].map(c), consejo:'Escucha cómo el E «pide» volver a Am.'},
      {titulo:'La cadencia andaluza: Am – G – F – E', bpm:76, conPulso:true,
       pasos:['Cuatro acordes que bajan: La, Sol, Fa, Mi. Un compás cada uno.', 'Termina en E y vuelve a empezar: es un bucle que no se cierra nunca.'],
       notas:[Am, G, F, E].map(c), consejo:'Repítela muchas veces: suena a flamenco y a rock al mismo tiempo.'},
    ];
  };
  D.R15m = inst=>{
    const base = D.R10m(inst), c = x=> Object.assign({}, x);
    const [Am, Dm, E] = base[0].notas, [, , F] = base[1].notas;
    return [
      {titulo:'Cadencia perfecta en menor: Dm – E – Am', bpm:72, conPulso:true, pasos:base[0].pasos.concat(['Deja sonar el Am del final hasta que se apague: es el punto final.']), notas:[Dm, E, Am].map(c), consejo:'Escucha el paso del E al Am: el Sol♯ sube a La.'},
      {titulo:'Una frase que pregunta: Am – F – Dm – E', bpm:72, conPulso:true,
       pasos:['Cuatro acordes, un compás cada uno, y termina en E: una semicadencia.', 'Repítela y la segunda vez termina en Am: pregunta y respuesta.'],
       notas:[Am, F, Dm, E, Am].map(c), consejo:'Así se arman muchas estrofas: la primera mitad pregunta (termina en V) y la segunda responde (termina en i).'},
    ];
  };
  D.T1 = inst=>{
    const M = inst === 'teclado' ? {Do:[60,'dedo 1'],Re:[62,'dedo 2'],Mi:[64,'dedo 3'],Fa:[65,'dedo 4'],Sol:[67,'dedo 5']}
      : inst === 'guitarra' ? {Do:[48,'5.ª · 3'],Re:[50,'4.ª · 0'],Mi:[52,'4.ª · 2'],Fa:[53,'4.ª · 3'],Sol:[55,'3.ª · 0']}
      : {Do:[36,'3.ª · 3'],Re:[38,'2.ª · 0'],Mi:[40,'2.ª · 2'],Fa:[41,'2.ª · 3'],Sol:[43,'1.ª · 0']};
    const n = (x, d)=> ({m:M[x][0], nombre:x, t:M[x][1], d});
    const A = [['Mi',1],['Mi',1],['Fa',1],['Sol',1],['Sol',1],['Fa',1],['Mi',1],['Re',1],['Do',1],['Do',1],['Re',1],['Mi',1]];
    return [
      {titulo:'Oda a la alegría · primera frase', bpm:70, conPulso:true,
       pasos:[inst === 'teclado' ? 'Mano derecha en posición de cinco dedos: pulgar en el Do central, un dedo por tecla hasta el Sol.' : 'Las notas dicen <b>cuerda · traste</b>. Es la posición de la escala de Do de este taller.', 'El Mi largo dura un tiempo y medio; el Re corto, medio; y el último Re, dos tiempos.'],
       notas:A.map(([x, d])=> n(x, d)).concat([n('Mi',1.5), n('Re',.5), n('Re',2)]), consejo:'Cántala mientras la tocas: si la puedes cantar, la puedes tocar.'},
      {titulo:'Oda a la alegría · segunda frase', bpm:70, conPulso:true,
       pasos:['Casi igual a la primera: solo cambia el final, que ahora baja a Do.', 'Cuando te salgan las dos, tócalas seguidas.'],
       notas:A.map(([x, d])=> n(x, d)).concat([n('Re',1.5), n('Do',.5), n('Do',2)]), consejo:'La primera frase pregunta (termina en Re) y la segunda responde (termina en Do). ¿Te suena a algo del Nivel 2?'},
    ];
  };
  D.T2 = inst=>{
    const base = D.R10(inst), c = (x, d)=> Object.assign({}, x, {d});
    const ac = base[0].notas;          // C, G, Am, F (redondas)
    const C = ac[0], G = ac[1];
    const patron = inst === 'bajo'
      ? [[36,'Do','3.ª · 3'],[43,'Sol','2.ª · 5'],[31,'Sol','4.ª · 3'],[38,'Re','3.ª · 5'],[33,'La','3.ª · 0'],[40,'Mi','2.ª · 2'],[29,'Fa','4.ª · 1'],[36,'Do','3.ª · 3']].map(([m, nombre, t])=> ({m, nombre, t, d:2}))
      : ac.flatMap(a=> [0,1,2,3].map(()=> c(a, 1)));
    return [
      {titulo:'C – G – Am – F con patrón', bpm:76, conPulso:true,
       pasos:[inst === 'bajo' ? 'Fundamental y quinta, dos tiempos cada una.' : inst === 'guitarra' ? 'Un rasgueo hacia abajo en cada tiempo, cuatro por acorde.' : 'Mano derecha: el acorde en cada tiempo. Mano izquierda: la fundamental en el 1.', 'Cambia de acorde sin parar el pulso, aunque al principio el cambio salga sucio.'],
       notas:patron, consejo:'El pulso manda: mejor un acorde a medias a tiempo que uno perfecto tarde.'},
      {titulo:'Acompaña la Oda: C – G – C – G', bpm:80, conPulso:true,
       pasos:['Un acorde por compás: C, G, C, G. Así se acompaña la primera frase de la Oda a la alegría.', 'Canta la melodía mientras tocas, aunque sea en voz baja.'],
       notas:[C, G, C, G].map(x=> c(x, 4)), consejo:'Cuando salga, pídele a alguien que cante o toque la melodía mientras tú acompañas.'},
    ];
  };
  D.R16 = inst=>{
    const Q = (m, nombre, t, d)=> ({m, nombre, t, d});
    const A = (ms, nombre, t, d)=> ({ms, m: ms[0], nombre, t, d});
    let C, A7, Dm, G7, Cs, pasos1, pasos2;
    if(inst === 'teclado'){
      C = A([48,60,64,67],'C','izq. Do · der. Do-Mi-Sol',4); A7 = A([45,61,64,67],'A7','izq. La · der. Do♯-Mi-Sol',4);
      Dm = A([50,62,65,69],'Dm','izq. Re · der. Re-Fa-La',4); G7 = A([43,59,62,65],'G7','izq. Sol · der. Si-Re-Fa',4);
      Cs = A([49,61,64,67],'C♯°','izq. Do♯ · der. Do♯-Mi-Sol',4);
      pasos1 = ['Mano izquierda: la fundamental. Mano derecha: el acorde en la posición más cercana.', 'De C a A7 la mano derecha solo cambia el Do por Do♯ (la tecla negra de al lado): esa es la nota de afuera.'];
      pasos2 = ['La mano derecha hace lo mismo que en el ejercicio anterior; ahora la izquierda sube Do → Do♯ → Re.', 'Fíjate: C♯° y A7 tienen casi las mismas teclas en la mano derecha.'];
    }else if(inst === 'guitarra'){
      C = A([48,52,55,60,64],'C','x32010',4); A7 = A([45,52,55,61,64],'A7','x02020',4);
      Dm = A([50,57,62,65],'Dm','xx0231',4); G7 = A([43,47,50,55,59,65],'G7','320001',4);
      Cs = A([49,55,58,64],'C♯°','x4535x',4);
      pasos1 = ['El número es el traste de cada cuerda, de la 6.ª a la 1.ª (x = no se toca, 0 = al aire).', 'A7 es como el Am pero levantando un dedo: la 3.ª cuerda queda al aire.', 'Un rasgueo al empezar cada compás y deja sonar.'];
      pasos2 = ['C♯° se toca en los trastes 4 y 5, sin cuerdas al aire: apaga la 6.ª y la 1.ª.', 'Lleva una nota más (Si♭) que lo hace sonar más lleno; cumple la misma función de puente.'];
    }else{
      C = Q(36,'Do','3.ª · 3',4); A7 = Q(33,'La','3.ª · 0',4); Dm = Q(38,'Re','2.ª · 0',4); G7 = Q(31,'Sol','4.ª · 3',4); Cs = Q(37,'Do♯','3.ª · 4',4);
      pasos1 = ['Tú tocas la fundamental de cada acorde, cuatro tiempos cada una.', 'Escucha a la guitarra: en el La, ella toca A7 y su Do♯ empuja hacia tu Re.'];
      pasos2 = ['Ahora el bajo camina: Do (3.ª · 3), Do♯ (3.ª · 4), Re (2.ª · 0). Un dedo por traste.', 'Esa subida de semitono en semitono es lo que hace el disminuido de paso.'];
    }
    const c = x=> Object.assign({}, x);
    return [
      {titulo:'Con empujón: C – A7 – Dm – G7 – C', bpm:72, conPulso:true, pasos:pasos1, notas:[C, A7, Dm, G7, C].map(c), consejo:'Toca también la versión sin empujón (C – Am – Dm – G7 – C) y compara.'},
      {titulo:'Con puente: C – C♯° – Dm – G7 – C', bpm:72, conPulso:true, pasos:pasos2, notas:[C, Cs, Dm, G7, C].map(c), consejo:'Cuando te salga, toca el C♯° solo dos tiempos: como es un pasillo, suena mejor corto.'},
    ];
  };
  D.R11 = inst=>{
    const mk = (L)=> L.map(([m, nombre, t])=> ({m, nombre, t, d:1}));
    const ida = a => a.concat(a.slice(0, -1).reverse().map(x=> Object.assign({}, x))).concat([Object.assign({}, a[0], {d:2})]);
    let RE, SOL, b1, b2;
    if(inst === 'teclado'){
      RE = mk([[62,'Re','dedo 1'],[64,'Mi','dedo 2'],[65,'Fa','dedo 3'],[67,'Sol','dedo 1'],[69,'La','dedo 2'],[71,'Si','dedo 3'],[72,'Do','dedo 4'],[74,'Re','dedo 5']]);
      SOL = mk([[55,'Sol','dedo 1'],[57,'La','dedo 2'],[59,'Si','dedo 3'],[60,'Do','dedo 1'],[62,'Re','dedo 2'],[64,'Mi','dedo 3'],[65,'Fa','dedo 4'],[67,'Sol','dedo 5']]);
      b1 = 'Con la mano izquierda mantén apretado un Re grave (o Re y La) mientras la derecha toca la escala: ese es tu bordón.';
      b2 = 'La izquierda sostiene un Sol grave. Es la escala de Sol mayor con Fa en vez de Fa♯: solo teclas blancas.';
    }else if(inst === 'guitarra'){
      RE = mk([[50,'Re','4.ª · 0'],[52,'Mi','4.ª · 2'],[53,'Fa','4.ª · 3'],[55,'Sol','3.ª · 0'],[57,'La','3.ª · 2'],[59,'Si','2.ª · 0'],[60,'Do','2.ª · 1'],[62,'Re','2.ª · 3']]);
      SOL = mk([[43,'Sol','6.ª · 3'],[45,'La','5.ª · 0'],[47,'Si','5.ª · 2'],[48,'Do','5.ª · 3'],[50,'Re','4.ª · 0'],[52,'Mi','4.ª · 2'],[53,'Fa','4.ª · 3'],[55,'Sol','3.ª · 0']]);
      b1 = 'Antes de empezar, toca la 4.ª cuerda al aire (Re) y déjala sonar: es tu bordón. Vuelve a tocarla cuando se apague.';
      b2 = 'El bordón es el Sol de la 6.ª cuerda, traste 3. Es la escala de Sol mayor con Fa en vez de Fa♯.';
    }else{
      RE = mk([[38,'Re','2.ª · 0'],[40,'Mi','2.ª · 2'],[41,'Fa','2.ª · 3'],[43,'Sol','1.ª · 0'],[45,'La','1.ª · 2'],[47,'Si','1.ª · 4'],[48,'Do','1.ª · 5'],[50,'Re','1.ª · 7']]);
      SOL = mk([[31,'Sol','4.ª · 3'],[33,'La','3.ª · 0'],[35,'Si','3.ª · 2'],[36,'Do','3.ª · 3'],[38,'Re','2.ª · 0'],[40,'Mi','2.ª · 2'],[41,'Fa','2.ª · 3'],[43,'Sol','1.ª · 0']]);
      b1 = 'Antes de empezar, toca la 2.ª cuerda al aire (Re) y déjala sonar: es tu bordón.';
      b2 = 'Empieza en el Sol de la 4.ª cuerda, traste 3. Es la escala de Sol mayor con Fa en vez de Fa♯.';
    }
    return [
      {titulo:'Re dórico', bpm:66, pasos:[b1, 'Son las notas de Do mayor (teclas blancas) pero la casa es Re. Termina siempre en Re y quédate ahí.', 'La nota característica es el Si: la 6.ª. Detente en ella un momento y escucha el color.'], notas:ida(RE), consejo:'Prueba improvisar con estas notas sobre el Re al aire, volviendo siempre a Re: eso es tocar en dórico.'},
      {titulo:'Sol mixolidio', bpm:66, pasos:[b2, 'La nota característica es el Fa (la ♭7): dale peso y vuelve a Sol.'], notas:ida(SOL), consejo:'Suena a rock y a blues: toca Sol – Fa – Sol varias veces y lo vas a reconocer.'},
    ];
  };
  D.R17 = inst=>{
    const Q = (m, nombre, t, d)=> ({m, nombre, t, d});
    const A = (ms, nombre, t, d)=> ({ms, m: ms[0], nombre, t, d});
    let tr, ped, p1, p2;
    if(inst === 'teclado'){
      tr = [A([43,59,62,67],'G','izq. Sol · der. Si-Re-Sol',4), A([50,57,62,66],'D','izq. Re · der. La-Re-Fa♯',4), A([52,59,64,67],'Em','izq. Mi · der. Si-Mi-Sol',4), A([48,60,64,67],'C','izq. Do · der. Do-Mi-Sol',4)];
      ped = [A([48,60,64,67],'C','izq. Do · der. Do-Mi-Sol',4), A([48,60,65,69],'F/C','izq. Do · der. Do-Fa-La',4), A([48,59,62,67],'G/C','izq. Do · der. Si-Re-Sol',4), A([48,60,64,67],'C','izq. Do · der. Do-Mi-Sol',4)];
      p1 = ['Es C – G – Am – F de la Unidad 6, transportado a Sol mayor: I – V – vi – IV.', 'Mano izquierda: la fundamental. Mano derecha: el acorde en la posición más cercana.'];
      p2 = ['La mano izquierda se queda en Do todo el ejercicio: es la nota pedal.', 'La derecha cambia: Do-Mi-Sol, Do-Fa-La, Si-Re-Sol y vuelve.'];
    }else if(inst === 'guitarra'){
      tr = [A([43,47,50,55,59,67],'G','320003',4), A([50,57,62,66],'D','xx0232',4), A([40,47,52,55,59,64],'Em','022000',4), A([48,52,55,60,64],'C','x32010',4)];
      ped = [A([48,52,55,60,64],'C','x32010',4), A([48,53,57,60,65],'F/C','x33211',4), A([48,50,55,59,67],'G/C','x30003',4), A([48,52,55,60,64],'C','x32010',4)];
      p1 = ['Es C – G – Am – F de la Unidad 6, transportado a Sol mayor: I – V – vi – IV.', 'Las cifras dicen el traste de cada cuerda, de la 6.ª a la 1.ª (x = no se toca).', 'Atajo: con capotraste en el traste 7, las formas de C – G – Am – F suenan en Sol.'];
      p2 = ['El dedo 3 se queda en la 5.ª cuerda, traste 3 (Do) en los cuatro acordes: es la nota pedal.', 'Un rasgueo por compás y deja sonar.'];
    }else{
      tr = [Q(31,'Sol','4.ª · 3',4), Q(38,'Re','2.ª · 0',4), Q(28,'Mi','4.ª · 0',4), Q(36,'Do','3.ª · 3',4)];
      ped = [0,1,2,3].flatMap(()=> [0,1,2,3].map(()=> Q(36,'Do','3.ª · 3',1)));
      p1 = ['Es C – G – Am – F de la Unidad 6, transportado a Sol mayor: G – D – Em – C. Toca la fundamental de cada uno.', 'Sol: 4.ª cuerda traste 3 · Re: 2.ª al aire · Mi: 4.ª al aire · Do: 3.ª traste 3.'];
      p2 = ['Ahora tú haces la nota pedal: Do en negras durante cuatro compases, sin cambiar.', 'Imagina (o pide a alguien que toque) C – F – G – C arriba. El bajo no se mueve.'];
    }
    const c = x=> Object.assign({}, x);
    return [
      {titulo:'Transporta: G – D – Em – C', bpm:76, conPulso:true, pasos:p1, notas:tr.map(c), consejo:'Prueba también en Re mayor (D – A – Bm – G): es el mismo I – V – vi – IV.'},
      {titulo:'Nota pedal: C – F/C – G/C – C', bpm:72, conPulso:true, pasos:p2, notas:ped.map(c), consejo:'Úsalo como introducción de una canción en Do: crea expectativa antes de entrar.'},
    ];
  };
  D.T3 = inst=>{
    const r11 = D.R11(inst), r17 = D.R17(inst), c = x=> Object.assign({}, x);
    return [
      {titulo:'Tu arreglo, en tu instrumento', bpm:76, conPulso:true,
       pasos:['Toca los cuatro compases de intro con nota pedal: es la entrada de tu arreglo.', 'Después, si quieres, sigue con los acordes de la Oda que elegiste arriba.'],
       notas:r17[1].notas.map(c), consejo:'Grábate tocando el arreglo completo con el celular: escucharte es la mejor manera de mejorar.'},
      {titulo:'Improvisa en Re dórico', bpm:66,
       pasos:[r11[0].pasos[0], 'Toca la escala una vez para ubicarte. Después inventa frases cortas de 3 o 4 notas y termina siempre en Re.'],
       notas:r11[0].notas.map(c), consejo:'Repite una frase que te guste y cámbiale solo una nota: así nace una melodía.'},
    ];
  };
  D.opcional = inst=>{
    const Q = (m, nombre, t, d)=> ({m, nombre, t, d});
    if(inst === 'teclado'){
      return [
        {titulo:'La serie armónica en el teclado', bpm:60,
         pasos:['Toca de a una, de grave a agudo: Do2, Do3, Sol3, Do4, Mi4, Sol4.', 'Son las teclas más cercanas a los armónicos 1 a 6 de Do2. Escucha cómo cada salto es más corto que el anterior.'],
         notas:[Q(36,'Do','Do2 · armónico 1',1),Q(48,'Do','Do3 · 2',1),Q(55,'Sol','Sol3 · 3',1),Q(60,'Do','Do4 · 4',1),Q(64,'Mi','Mi4 · 5',1),Q(67,'Sol','Sol4 · 6',2)], consejo:'Mantén el pedal (si tienes) y oirás un Do mayor muy abierto.'},
        {titulo:'4 : 5 : 6 = Do mayor', bpm:60,
         pasos:['Ahora solo Do4, Mi4 y Sol4: los armónicos 4, 5 y 6.', 'Primero de a una y al final las tres juntas.'],
         notas:[Q(60,'Do','Do4 · 4',1),Q(64,'Mi','Mi4 · 5',1),Q(67,'Sol','Sol4 · 6',1),{ms:[60,64,67], m:60, nombre:'C', t:'las tres juntas', d:3}], consejo:'Ese acorde ya estaba escondido en una sola cuerda.'},
      ];
    }
    const o = inst === 'bajo' ? 28 : 40, cu = inst === 'bajo' ? '4.ª' : '6.ª', n = inst === 'bajo' ? ['Mi','Mi','Si','Mi','Sol♯','Si'] : ['Mi','Mi','Si','Mi','Sol♯','Si'];
    const H = (k, f, d)=> Q(o + [0,0,12,19,24,28,31][k], n[k - 1], f ? `${cu} · armónico en traste ${f}` : `${cu} al aire`, d);
    return [
      {titulo:'Armónicos naturales en la ' + cu + ' cuerda', bpm:56,
       pasos:['Apoya el dedo suave justo encima del traste 12, sin apretar contra el mástil, y pulsa. Levanta el dedo apenas pulsas.', 'Luego lo mismo en los trastes 7 y 5. Si suena apagado, mueve el dedo un poquito hasta que «brille».'],
       notas:[H(1, 0, 1), H(2, 12, 2), H(3, 7, 2), H(4, 5, 2)], consejo:'El traste 7 en armónico suena una octava más agudo que el traste 7 pisado.'},
      {titulo:'4 : 5 : 6 en armónicos: Mi mayor', bpm:56,
       pasos:['Armónicos en los trastes 5, 4 y 3 de la misma cuerda: son los armónicos 4, 5 y 6.', 'Los trastes 4 y 3 son aproximados: busca el punto justo un poco hacia el traste 5.'],
       notas:[H(4, 5, 2), H(5, 4, 2), H(6, 3, 3)], consejo:'Mi, Sol♯ y Si: una tríada mayor sacada de una sola cuerda.'},
    ];
  };
})();
