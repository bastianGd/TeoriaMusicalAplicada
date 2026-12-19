/* Ejercicios de digitación (herramienta aparte del curso, prototipos/digitacion.html).
   Cuatro niveles, del más fácil al más difícil, para cada instrumento. Cada
   ejercicio tiene el formato de comun/practica.js, con estos campos extra:
     mano: 'Mano izquierda' | 'Mano derecha' | 'Las dos manos'
     ajustable: {min, max, meta}   botones para subir o bajar la velocidad
     notas[].dedo   dedo de la mano izquierda (se dibuja en el mástil)
     notas[].sub    texto corto bajo la nota (↓ ↑ de la púa, i m del bajo…)
     notas[].izq    {m, dedo}: en el teclado, la nota de la mano izquierda a la vez
   Digitaciones de referencia: un dedo por traste en guitarra y bajo, y las
   digitaciones de escala habituales del piano (Do mayor 1 2 3 1 2 3 4 5). */
(function(){
  const NOM = ['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'];
  const nom = m => NOM[((m % 12) + 12) % 12];
  const AIRE = {guitarra:{6:40, 5:45, 4:50, 3:55, 2:59, 1:64}, bajo:{4:28, 3:33, 2:38, 1:43}};

  /* Nota en guitarra o bajo: cuerda, traste, dedo de la mano izquierda. */
  const C = inst => (cuerda, traste, dedo, sub)=>{
    const m = AIRE[inst][cuerda] + traste;
    const n = {m, nombre:nom(m), t:`${cuerda}.ª · ${traste ? traste : 'al aire'}`, dedo: traste ? dedo : 0};
    if(sub) n.sub = sub;
    return n;
  };
  /* Nota en el teclado: dedo de la mano derecha (o izquierda). */
  const D = (m, dedo)=> ({m, nombre:nom(m), t:'dedo ' + dedo});
  const I = (m, dedo)=> ({m, nombre:nom(m), t:'izq. · dedo ' + dedo});
  /* Las dos manos a la vez: suena y se marca también la de la izquierda. */
  const J = (md, dd, mi, di)=> ({m:md, nombre:nom(md), t:'dedo ' + dd, izq:{m:mi, dedo:di}});

  const vuelta = a => a.concat(a.slice(0, -1).reverse());              // ida y vuelta sin repetir la del medio
  const alternar = (ns, a, b)=> ns.map((n, i)=> Object.assign({}, n, {sub: i % 2 ? b : a}));

  const NIVELES = [
    {n:1, titulo:'Despertar los dedos', para:'Movimientos básicos, despacio. Cada mano por separado y después juntas.'},
    {n:2, titulo:'Movilidad', para:'Dedos independientes, estirarse y moverse por el instrumento.'},
    {n:3, titulo:'Escalas', para:'Las escalas que más vas a usar, con su digitación.'},
    {n:4, titulo:'Velocidad', para:'Lo mismo, cada vez más rápido. Tú subes la velocidad cuando te sale limpio.'},
  ];

  /* ---------------- Guitarra ---------------- */
  function guitarra(){
    const g = C('guitarra');
    const arana = []; [6,5,4,3,2,1].forEach(c=> [1,2,3,4].forEach(f=> arana.push(g(c, f, f))));
    const combina = []; [6,5,4,3,2,1].forEach(c=> [1,3,2,4].forEach(f=> combina.push(g(c, f, f))));
    const doMayor = [g(5,3,3), g(4,0), g(4,2,2), g(4,3,3), g(3,0), g(3,2,2), g(2,0), g(2,1,1)];
    const penta = [g(6,5,1), g(6,8,4), g(5,5,1), g(5,7,3), g(4,5,1), g(4,7,3), g(3,5,1), g(3,7,3), g(2,5,1), g(2,8,4), g(1,5,1), g(1,8,4)];
    const solMayor = [g(6,3,2), g(6,5,4), g(5,2,1), g(5,3,2), g(5,5,4), g(4,2,1), g(4,4,3), g(4,5,4), g(3,2,1), g(3,4,3), g(3,5,4), g(2,3,2), g(2,5,4), g(1,2,1), g(1,3,2)];
    const pua = ns => alternar(ns, '↓', '↑');
    return {
      1:[
        {titulo:'Púa abajo y arriba', mano:'Mano derecha', bpm:60, golpes:.5,
          notas:pua([0,1,2,3,4,5,6,7].map(()=> g(6,0))),
          pasos:['Toma la púa entre el pulgar y el costado del índice, sin apretar fuerte.', 'Toca la 6.ª cuerda (Mi, la más gruesa) al aire: <b>una hacia abajo (↓) y una hacia arriba (↑)</b>, sin parar.', 'Dos toques por cada golpe del metrónomo. Mueve solo la muñeca, no todo el brazo.'],
          consejo:'Si la púa se engancha, tócala con menos punta: que asome poco entre los dedos.'},
        {titulo:'Un dedo para cada traste', mano:'Mano izquierda', bpm:60,
          notas:vuelta([g(1,1,1), g(1,2,2), g(1,3,3), g(1,4,4)]),
          pasos:['En la 1.ª cuerda (Mi aguda), pon el <b>dedo 1 (índice) en el traste 1</b>, el 2 en el traste 2, el 3 en el 3 y el 4 (meñique) en el 4.', 'Sube 1-2-3-4 y baja 4-3-2-1, una nota por golpe.', 'Aprieta con la punta del dedo, pegado al metal del traste (sin pisarlo encima).'],
          consejo:'Si una nota suena apagada, acerca más el dedo al traste y aprieta con la punta, no con la yema plana.'},
        {titulo:'Las dos manos juntas', mano:'Las dos manos', bpm:60, golpes:.5,
          notas:pua([g(6,1,1), g(6,2,2), g(6,3,3), g(6,4,4), g(5,1,1), g(5,2,2), g(5,3,3), g(5,4,4)]),
          pasos:['Lo mismo del ejercicio anterior, ahora en la <b>6.ª cuerda</b> y después en la <b>5.ª</b>.', 'Con la púa alternando: abajo, arriba, abajo, arriba.', 'La púa y el dedo tienen que llegar <b>al mismo tiempo</b>. Dos notas por golpe.'],
          consejo:'Si las manos se descoordinan, vuelve a una nota por golpe hasta que las dos lleguen juntas.'},
        {titulo:'Cambiar de cuerda', mano:'Mano derecha', bpm:60,
          notas:vuelta([6,5,4,3,2,1].map(c=> g(c,0))),
          pasos:['Todas las cuerdas al aire, de la 6.ª a la 1.ª y de vuelta.', 'Una nota por golpe, con la púa hacia abajo.', 'Mira la cuerda antes de tocarla al principio. Después intenta hacerlo sin mirar.'],
          consejo:'Haz el movimiento de la púa chico: apenas pasar la cuerda, sin irte lejos.'},
      ],
      2:[
        {titulo:'La araña', mano:'Mano izquierda', bpm:60, golpes:.5,
          notas:pua(arana),
          pasos:['1-2-3-4 en la 6.ª cuerda (trastes 1 a 4), y sin mover la mano, 1-2-3-4 en la 5.ª, en la 4.ª… hasta la 1.ª.', 'Deja los dedos <b>cerca de las cuerdas</b> aunque no los uses: que no se levanten mucho.', 'Dos notas por golpe, púa alternada.'],
          consejo:'Si el meñique no llega al traste 4, no te preocupes: con días de práctica se estira. Puedes hacerlo en los trastes 5 a 8, que están más juntos.'},
        {titulo:'Dedos saltados', mano:'Mano izquierda', bpm:56, golpes:.5,
          notas:pua(combina),
          pasos:['Como la araña, pero en orden <b>1-3-2-4</b> en cada cuerda.', 'Este orden obliga a cada dedo a moverse solo, sin arrastrar al vecino.', 'Despacio: dos notas por golpe.'],
          consejo:'Cuando un dedo se mueve, los otros se quedan quietos. Si arrastra a otro, baja la velocidad.'},
        {titulo:'Ligados: martillo y tirón', mano:'Mano izquierda', bpm:60,
          notas:[g(3,5,1,'púa'), g(3,7,3,'martillo'), g(3,7,3,'púa'), g(3,5,1,'tirón'), g(3,5,1,'púa'), g(3,7,3,'martillo'), g(3,7,3,'púa'), g(3,5,1,'tirón')],
          pasos:['En la 3.ª cuerda: dedo 1 en el traste 5 y toca con la púa.', '<b>Martillo:</b> sin volver a tocar, deja caer el dedo 3 en el traste 7 con fuerza. Tiene que sonar solo.', '<b>Tirón:</b> toca el traste 7 y saca el dedo 3 hacia abajo, como pellizcando la cuerda: suena el traste 5.'],
          consejo:'El martillo suena si cae rápido y en la punta. El tirón suena si el dedo «tira» un poco de la cuerda al salir, no si solo se levanta.'},
        {titulo:'Moverse por el mástil', mano:'Mano izquierda', bpm:60, golpes:.5,
          notas:pua([g(1,1,1), g(1,2,2), g(1,3,3), g(1,4,4), g(1,5,1), g(1,6,2), g(1,7,3), g(1,8,4)]),
          pasos:['1-2-3-4 en la 1.ª cuerda, trastes 1 a 4.', 'Después <b>desliza toda la mano</b> cuatro trastes más arriba y repite 1-2-3-4 en los trastes 5 a 8.', 'El pulgar viaja detrás del mástil junto con la mano.'],
          consejo:'Mira el traste 5 (tiene un punto en la madera) antes de saltar. Ese punto es tu guía.'},
      ],
      3:[
        {titulo:'Do mayor', mano:'Las dos manos', bpm:60,
          notas:vuelta(doMayor),
          pasos:['La escala de Do mayor cerca de la cejuela, con cuerdas al aire.', 'Empieza en la 5.ª cuerda, traste 3, con el <b>dedo 3</b>.', 'Sube hasta el Do de la 2.ª cuerda y baja. Una nota por golpe.'],
          consejo:'Las notas al aire (0) son un descanso para la mano: aprovéchalas para preparar el dedo de la siguiente.'},
        {titulo:'Pentatónica de La menor', mano:'Las dos manos', bpm:60,
          notas:vuelta(penta),
          pasos:['La escala más usada en rock y blues. Pon la mano en el <b>traste 5</b>: el dedo 1 queda en ese traste en todas las cuerdas.', 'Dos notas por cuerda, de la 6.ª a la 1.ª, y de vuelta.', 'Las notas con el dedo 4 están en el traste 8; las del dedo 3, en el traste 7.'],
          consejo:'Si te pierdes, piensa que es siempre «dedo 1 y otro dedo» en cada cuerda. Solo cambia si el otro es el 3 o el 4.'},
        {titulo:'Sol mayor en dos octavas', mano:'Las dos manos', bpm:56,
          notas:vuelta(solMayor),
          pasos:['La mano queda quieta desde el traste 2: un dedo por traste (dedo 1 en el traste 2, dedo 4 en el traste 5).', 'Empieza en la 6.ª cuerda, traste 3, con el <b>dedo 2</b>.', 'Sube 15 notas hasta el Sol de la 1.ª cuerda y baja.'],
          consejo:'Hazla por partes: primero solo hasta el Sol de la 4.ª cuerda (traste 5), y cuando salga, la escala completa.'},
        {titulo:'Escala de a tres', mano:'Las dos manos', bpm:60, golpes:.5,
          notas:[0,1,2,3,4,5].flatMap(i=> doMayor.slice(i, i + 3)),
          pasos:['La escala de Do mayor, pero en grupos de tres: Do-Re-Mi, Re-Mi-Fa, Mi-Fa-Sol…', 'Así los dedos no la tocan «de memoria» y la cabeza tiene que estar atenta.', 'Dos notas por golpe.'],
          consejo:'Di en voz alta la primera nota de cada grupo: Do, Re, Mi, Fa… ayuda a no perderse.'},
      ],
      4:[
        {titulo:'Ráfaga y descanso', mano:'Las dos manos', bpm:60, golpes:.25, ajustable:{min:40, max:140, meta:100},
          notas:[g(1,5,1,'↓'), g(1,6,2,'↑'), g(1,7,3,'↓'), g(1,8,4,'↑'), Object.assign(g(1,5,1,'↓'), {d:1}), g(1,5,1,'↓'), g(1,6,2,'↑'), g(1,7,3,'↓'), g(1,8,4,'↑'), Object.assign(g(1,5,1,'↓'), {d:1})],
          pasos:['Cuatro notas rápidas (1-2-3-4 en los trastes 5 a 8 de la 1.ª cuerda) y una larga para descansar.', 'Las cuatro rápidas caben en un solo golpe del metrónomo.', 'Cuando te salga limpio tres veces, sube la velocidad.'],
          consejo:'La velocidad sale de estar relajado. Si sientes la mano tensa, baja la velocidad y suelta los hombros.'},
        {titulo:'La araña rápida', mano:'Las dos manos', bpm:70, golpes:.5, ajustable:{min:50, max:160, meta:120},
          notas:pua(arana),
          pasos:['La araña del nivel 2, ahora para ganar velocidad.', 'Dos notas por golpe. Empieza cómodo y sube de a poco.', 'Las dos manos tienen que llegar juntas en cada nota.'],
          consejo:'Si una nota se pierde, no sigas subiendo: quédate en esa velocidad unos días.'},
        {titulo:'Pentatónica a velocidad', mano:'Las dos manos', bpm:60, golpes:.5, ajustable:{min:40, max:150, meta:110},
          notas:pua(vuelta(penta)),
          pasos:['La pentatónica de La menor del nivel 3, con púa alternada.', 'Dos notas por golpe.', 'Este es el ejercicio que más se usa para soltar la mano en los solos.'],
          consejo:'El cambio de cuerda es donde más se tropieza: practica solo ese par de notas un rato.'},
        {titulo:'Sol mayor a velocidad', mano:'Las dos manos', bpm:56, golpes:.5, ajustable:{min:40, max:140, meta:100},
          notas:pua(vuelta(solMayor)),
          pasos:['Sol mayor en dos octavas, con púa alternada.', 'Dos notas por golpe. La mano no se mueve: un dedo por traste.', 'Sube la velocidad solo cuando subas y bajes sin errores.'],
          consejo:'Si se te traba en un lugar, aísla esas tres o cuatro notas y repítelas solas.'},
      ],
    };
  }

  /* ---------------- Bajo ---------------- */
  function bajo(){
    const b = C('bajo');
    const im = ns => alternar(ns, 'i', 'm');
    const arana = []; [4,3,2,1].forEach(c=> [5,6,7,8].forEach((f, k)=> arana.push(b(c, f, k + 1))));
    const combina = []; [4,3,2,1].forEach(c=> [5,7,6,8].forEach(f=> combina.push(b(c, f, f - 4))));
    const octavas = [b(4,3,1), b(2,5,4), b(4,5,1), b(2,7,4), b(3,3,1), b(1,5,4), b(3,5,1), b(1,7,4)];
    const doMayor = [b(3,3,2), b(3,5,4), b(2,2,1), b(2,3,2), b(2,5,4), b(1,2,1), b(1,4,3), b(1,5,4)];
    const penta = [b(4,5,1), b(4,8,4), b(3,5,1), b(3,7,3), b(2,5,1), b(2,7,3), b(1,5,1)];
    const solMayor = [b(4,3,2), b(4,5,4), b(3,2,1), b(3,3,2), b(3,5,4), b(2,2,1), b(2,4,3), b(2,5,4)];
    return {
      1:[
        {titulo:'Índice y medio', mano:'Mano derecha', bpm:60, golpes:.5,
          notas:im([0,1,2,3,4,5,6,7].map(()=> b(4,0))),
          pasos:['Apoya el pulgar de la mano derecha en la pastilla (la pieza bajo las cuerdas).', 'Toca la 4.ª cuerda (Mi, la más gruesa) al aire, alternando <b>índice (i)</b> y <b>medio (m)</b>.', 'Dos toques por golpe. Que los dos dedos suenen igual de fuerte.'],
          consejo:'El dedo pulsa la cuerda y queda apoyado en la cuerda de al lado, como si caminara.'},
        {titulo:'Un dedo para cada traste', mano:'Mano izquierda', bpm:60,
          notas:vuelta([b(4,5,1), b(4,6,2), b(4,7,3), b(4,8,4)]),
          pasos:['En la 4.ª cuerda, pon el <b>dedo 1 (índice) en el traste 5</b>, el 2 en el 6, el 3 en el 7 y el 4 (meñique) en el 8.', 'Sube 1-2-3-4 y baja 4-3-2-1, una nota por golpe.', 'Aquí los trastes están más juntos que cerca de la cejuela: más cómodo para empezar.'],
          consejo:'En el bajo los trastes están lejos: si no llegas, apoya bien el pulgar detrás del mástil, a la altura del dedo 2.'},
        {titulo:'Las dos manos juntas', mano:'Las dos manos', bpm:60, golpes:.5,
          notas:im([b(4,5,1), b(4,6,2), b(4,7,3), b(4,8,4), b(3,5,1), b(3,6,2), b(3,7,3), b(3,8,4)]),
          pasos:['1-2-3-4 en la 4.ª cuerda y después en la 3.ª (La), trastes 5 a 8.', 'La mano derecha alterna i-m todo el tiempo.', 'Dos notas por golpe. Las dos manos llegan juntas.'],
          consejo:'Si se descoordinan, prueba una nota por golpe y di «i, m, i, m» en voz alta.'},
        {titulo:'Cambiar de cuerda', mano:'Mano derecha', bpm:60,
          notas:im(vuelta([4,3,2,1].map(c=> b(c,0)))),
          pasos:['Las cuatro cuerdas al aire, de la 4.ª a la 1.ª y de vuelta.', 'Sigue alternando i-m aunque cambies de cuerda.', 'Una nota por golpe.'],
          consejo:'Al bajar a una cuerda más gruesa, el dedo que toca puede apagar la que dejaste.'},
      ],
      2:[
        {titulo:'La araña', mano:'Mano izquierda', bpm:60, golpes:.5,
          notas:im(arana),
          pasos:['1-2-3-4 en la 4.ª cuerda (trastes 5 a 8) y, sin mover la mano, en la 3.ª, la 2.ª y la 1.ª.', 'Deja los dedos cerca de las cuerdas aunque no los uses.', 'Dos notas por golpe, alternando i-m.'],
          consejo:'Si te cansas, para y sacude la mano. En el bajo la mano izquierda trabaja más fuerte: el descanso es parte del ejercicio.'},
        {titulo:'Dedos saltados', mano:'Mano izquierda', bpm:56, golpes:.5,
          notas:im(combina),
          pasos:['Como la araña, pero en orden <b>1-3-2-4</b> en cada cuerda.', 'Cada dedo se mueve solo, sin arrastrar al vecino.', 'Dos notas por golpe.'],
          consejo:'Si el dedo 3 arrastra al 4, baja la velocidad hasta que se suelten.'},
        {titulo:'Octavas', mano:'Las dos manos', bpm:60,
          notas:im(octavas),
          pasos:['El salto más usado en el bajo: una nota y la misma nota más aguda, <b>saltando una cuerda hacia las agudas y dos trastes más allá</b>.', 'Dedo 1 en la nota grave y dedo 4 en la aguda. La cuerda del medio no suena.', 'Sol, La, Do y Re, una nota por golpe.'],
          consejo:'Para que la cuerda del medio no suene, apóyale suave la parte de abajo del dedo 1.'},
        {titulo:'Moverse por el mástil', mano:'Mano izquierda', bpm:60, golpes:.5,
          notas:im([b(3,5,1), b(3,6,2), b(3,7,3), b(3,8,4), b(3,9,1), b(3,10,2), b(3,11,3), b(3,12,4)]),
          pasos:['1-2-3-4 en la 3.ª cuerda, trastes 5 a 8.', 'Después <b>desliza toda la mano</b> cuatro trastes y repite en los trastes 9 a 12.', 'El pulgar viaja junto con la mano.'],
          consejo:'El traste 12 tiene dos puntos en la madera: es tu guía para saber dónde terminar.'},
      ],
      3:[
        {titulo:'Do mayor', mano:'Las dos manos', bpm:60,
          notas:im(vuelta(doMayor)),
          pasos:['La escala de Do mayor sin cuerdas al aire. Empieza en la 3.ª cuerda, traste 3, con el <b>dedo 2</b>.', 'La mano queda quieta: un dedo por traste desde el traste 2.', 'Sube y baja, una nota por golpe.'],
          consejo:'Esta forma sirve para cualquier escala mayor: si empiezas un traste más arriba, es Do♯ mayor; dos más arriba, Re mayor.'},
        {titulo:'Pentatónica de La menor', mano:'Las dos manos', bpm:60,
          notas:im(vuelta(penta)),
          pasos:['La mano en el <b>traste 5</b>: el dedo 1 queda ahí en todas las cuerdas.', 'Dos notas por cuerda: en la 4.ª, trastes 5 y 8; en la 3.ª y la 2.ª, trastes 5 y 7.', 'Sube hasta el Do de la 1.ª cuerda y baja.'],
          consejo:'Las líneas de bajo de rock y funk salen casi todas de aquí. Prueba tocarla en otro orden y ya estás inventando una.'},
        {titulo:'Sol mayor', mano:'Las dos manos', bpm:60,
          notas:im(vuelta(solMayor)),
          pasos:['La misma forma de Do mayor, pero empezando en la 4.ª cuerda, traste 3, con el <b>dedo 2</b>.', 'Mira: es exactamente el mismo dibujo, una cuerda más abajo.', 'Sube y baja, una nota por golpe.'],
          consejo:'Si comparas este dibujo con el de Do mayor, verás que es igual. Así funcionan las formas en el bajo.'},
        {titulo:'Escala de a tres', mano:'Las dos manos', bpm:60, golpes:.5,
          notas:im([0,1,2,3,4,5].flatMap(i=> doMayor.slice(i, i + 3))),
          pasos:['La escala de Do mayor en grupos de tres: Do-Re-Mi, Re-Mi-Fa, Mi-Fa-Sol…', 'Así la cabeza tiene que estar atenta y no tocas de memoria.', 'Dos notas por golpe.'],
          consejo:'Di en voz alta la primera nota de cada grupo: ayuda a no perderse.'},
      ],
      4:[
        {titulo:'Galope de la mano derecha', mano:'Mano derecha', bpm:60, golpes:.25, ajustable:{min:40, max:130, meta:90},
          notas:im([0,1,2,3,4,5,6,7].map(()=> b(4,0))),
          pasos:['La 4.ª cuerda al aire, alternando i-m, <b>cuatro notas por golpe</b>.', 'Que todas suenen iguales: ni más fuertes ni más suaves.', 'Sube la velocidad cuando te salga parejo.'],
          consejo:'Si un dedo suena más fuerte, tócalo a propósito más suave hasta que se igualen.'},
        {titulo:'La araña rápida', mano:'Las dos manos', bpm:70, golpes:.5, ajustable:{min:50, max:150, meta:110},
          notas:im(arana),
          pasos:['La araña del nivel 2, ahora para ganar velocidad.', 'Dos notas por golpe. Empieza cómodo y sube de a poco.', 'Las dos manos tienen que llegar juntas.'],
          consejo:'Si una nota se pierde, no sigas subiendo: quédate en esa velocidad unos días.'},
        {titulo:'Octavas bailables', mano:'Las dos manos', bpm:70, golpes:.5, ajustable:{min:50, max:140, meta:110},
          notas:im(octavas.flatMap(n=> [n, n])),
          pasos:['Las octavas del nivel 2, con cada nota dos veces: grave, grave, aguda, aguda…', 'Dos notas por golpe. Este ritmo es el bajo del disco y del funk.', 'Sube la velocidad cuando salga parejo.'],
          consejo:'El salto es más fácil si el dedo 4 ya está en el aire, listo sobre su traste, antes de tocar.'},
        {titulo:'Do mayor a velocidad', mano:'Las dos manos', bpm:60, golpes:.5, ajustable:{min:40, max:140, meta:100},
          notas:im(vuelta(doMayor)),
          pasos:['La escala de Do mayor del nivel 3, alternando i-m.', 'Dos notas por golpe. La mano no se mueve.', 'Sube la velocidad solo cuando subas y bajes sin errores.'],
          consejo:'Si se traba al cambiar de cuerda, practica solo esas dos notas un rato.'},
      ],
    };
  }

  /* ---------------- Teclado ---------------- */
  function teclado(){
    const cinco = vuelta([D(60,1), D(62,2), D(64,3), D(65,4), D(67,5)]);
    const cincoIzq = vuelta([I(48,5), I(50,4), I(52,3), I(53,2), I(55,1)]);
    const hanon = [[60,64,65,67,69,67,65,64], [62,65,67,69,71,69,67,65]].flat().map((m, i)=> D(m, [1,2,3,4,5,4,3,2][i % 8])).concat([D(64,1)]);
    const doDer = [60,62,64,65,67,69,71,72], dedDer = [1,2,3,1,2,3,4,5], dedDerBaja = [5,4,3,2,1,3,2,1];
    const doIzq = [48,50,52,53,55,57,59,60], dedIzq = [5,4,3,2,1,3,2,1], dedIzqBaja = [1,2,3,1,2,3,4,5];
    const escala = (ms, sube, baja, f)=> ms.map((m, i)=> f(m, sube[i])).concat(ms.slice(0, -1).reverse().map((m, i)=> f(m, baja[i + 1])));
    const doDosOct = [60,62,64,65,67,69,71,72,74,76,77,79,81,83,84];
    const dedDos = [1,2,3,1,2,3,4,1,2,3,1,2,3,4,5];
    return {
      1:[
        {titulo:'Cinco dedos', mano:'Mano derecha', bpm:60,
          notas:cinco,
          pasos:['Pon la mano derecha sobre el <b>Do central</b>: el pulgar (1) en Do y un dedo en cada tecla blanca hasta el meñique (5) en Sol.', 'Sube Do-Re-Mi-Fa-Sol y baja, una nota por golpe.', 'Los dedos curvos, como si sostuvieras una pelota.'],
          consejo:'Si el dedo 4 se queda trabado, es normal: es el más flojo. Tócalo un poco más despacio.'},
        {titulo:'Cinco dedos, la otra mano', mano:'Mano izquierda', bpm:60,
          notas:cincoIzq,
          pasos:['Ahora la mano izquierda, una octava más abajo: el <b>meñique (5) en Do</b> y el pulgar (1) en Sol.', 'Sube y baja igual. Los números van al revés que en la derecha: 5-4-3-2-1.', 'Una nota por golpe.'],
          consejo:'En las dos manos el pulgar es el 1. Por eso en la izquierda el Do es el 5.'},
        {titulo:'Saltar dedos', mano:'Mano derecha', bpm:56,
          notas:[[60,1],[64,3],[62,2],[65,4],[64,3],[67,5],[65,4],[62,2],[64,3],[60,1]].map(([m, d])=> D(m, d)),
          pasos:['La mano en la misma posición (Do a Sol), pero en otro orden: 1-3, 2-4, 3-5 y de vuelta.', 'Los dedos que no tocan quedan apoyados en su tecla, sin hundirla.', 'Una nota por golpe.'],
          consejo:'Si otro dedo se hunde sin querer, baja la velocidad: estás enseñándoles a moverse solos.'},
        {titulo:'Las dos manos juntas', mano:'Las dos manos', bpm:56,
          notas:vuelta([[60,1,48,5],[62,2,50,4],[64,3,52,3],[65,4,53,2],[67,5,55,1]].map(([md, dd, mi, di])=> J(md, dd, mi, di))),
          pasos:['Las dos manos a la vez: la derecha en el Do central y la izquierda en el Do de abajo.', 'Suben las dos al mismo tiempo: la derecha con 1-2-3-4-5 y la izquierda con 5-4-3-2-1.', 'Una nota por golpe. Verde: derecha, azul: izquierda.'],
          consejo:'Haz primero cada mano sola un par de veces, y después júntalas muy despacio.'},
      ],
      2:[
        {titulo:'El primer ejercicio de Hanon', mano:'Mano derecha', bpm:60, golpes:.5,
          notas:hanon,
          pasos:['Un ejercicio clásico para soltar los dedos: Do-Mi-Fa-Sol-La-Sol-Fa-Mi con los dedos <b>1-2-3-4-5-4-3-2</b>.', 'Después lo mismo una tecla más arriba (desde Re), con los mismos dedos.', 'Dos notas por golpe.'],
          consejo:'La mano se mueve una tecla entera en el cambio: usa el pulgar como guía.'},
        {titulo:'Pasar el pulgar', mano:'Mano derecha', bpm:56,
          notas:[[60,1],[62,2],[64,3],[65,1],[67,2],[65,1],[64,3],[62,2],[60,1]].map(([m, d])=> D(m, d)),
          pasos:['El truco para tocar más de cinco notas: Do-Re-Mi con 1-2-3, y el <b>pulgar pasa por debajo</b> hasta el Fa.', 'Sigue con Sol (dedo 2) y baja: Fa con el pulgar, y el dedo 3 cruza por encima hasta Mi.', 'Una nota por golpe, sin saltos en el sonido.'],
          consejo:'El pulgar empieza a moverse hacia el Fa mientras tocas el Re, no después. Así no hay pausa.'},
        {titulo:'Teclas negras', mano:'Mano derecha', bpm:56,
          notas:vuelta([[60,1],[61,3],[62,1],[63,3],[64,1],[65,2]].map(([m, d])=> D(m, d))),
          pasos:['Todas las teclas seguidas, blancas y negras, de Do a Fa: es la escala cromática.', 'El pulgar en las blancas y el <b>dedo 3 en las negras</b>. El Fa con el dedo 2.', 'Una nota por golpe.'],
          consejo:'Acerca la mano hacia las teclas negras: así el dedo 3 llega sin estirarse.'},
        {titulo:'Hanon con la izquierda', mano:'Mano izquierda', bpm:56, golpes:.5,
          notas:[48,52,53,55,57,55,53,52,50,53,55,57,59,57,55,53,52].map((m, i)=> I(m, i === 16 ? 5 : [5,4,3,2,1,2,3,4][i % 8])),
          pasos:['El ejercicio de Hanon con la mano izquierda, una octava más abajo.', 'Dedos <b>5-4-3-2-1-2-3-4</b>: empieza con el meñique en Do.', 'Dos notas por golpe.'],
          consejo:'La mano izquierda suele ir más lenta al principio. Es normal: dale el mismo tiempo que a la derecha.'},
      ],
      3:[
        {titulo:'Do mayor, mano derecha', mano:'Mano derecha', bpm:60,
          notas:escala(doDer, dedDer, dedDerBaja, D),
          pasos:['Sube desde el Do central: <b>1-2-3</b>, pasa el pulgar al Fa, y <b>1-2-3-4-5</b> hasta el Do de arriba.', 'Al bajar: 5-4-3-2-1, el dedo 3 cruza por encima hasta el Mi, y 2-1.', 'Una nota por golpe.'],
          consejo:'Que el paso del pulgar no se escuche: Mi y Fa tienen que sonar tan pegados como las demás.'},
        {titulo:'Do mayor, mano izquierda', mano:'Mano izquierda', bpm:60,
          notas:escala(doIzq, dedIzq, dedIzqBaja, I),
          pasos:['Desde el Do de abajo: <b>5-4-3-2-1</b>, el dedo 3 cruza por encima hasta el La, y 2-1.', 'Al bajar desde el Do de arriba: <b>1-2-3</b>, el pulgar pasa por debajo hasta el Sol, y <b>1-2-3-4-5</b>.', 'Una nota por golpe.'],
          consejo:'En la izquierda el cruce pasa en otro lugar que en la derecha. Mira los números de cada tecla.'},
        {titulo:'Sol mayor', mano:'Mano derecha', bpm:60,
          notas:escala([55,57,59,60,62,64,66,67], dedDer, dedDerBaja, D),
          pasos:['Sol mayor tiene una tecla negra: el <b>Fa♯</b>.', 'Misma digitación que Do mayor: 1-2-3, pasa el pulgar, 1-2-3-4-5.', 'Empieza en el Sol que está debajo del Do central.'],
          consejo:'El Fa♯ lo toca el dedo 4: deja la mano un poco más adentro, hacia las negras.'},
        {titulo:'La menor', mano:'Mano derecha', bpm:60,
          notas:escala([57,59,60,62,64,65,67,69], dedDer, dedDerBaja, D),
          pasos:['La escala menor de La: todas teclas blancas, de La a La.', 'Misma digitación: 1-2-3, pasa el pulgar, 1-2-3-4-5.', 'Escucha cómo suena más triste que Do mayor, con las mismas teclas.'],
          consejo:'Si la digitación de Do mayor ya te sale, esta es casi igual: solo empieza en otra tecla.'},
      ],
      4:[
        {titulo:'Cinco dedos rápidos', mano:'Mano derecha', bpm:50, golpes:.25, ajustable:{min:40, max:120, meta:90},
          notas:cinco.slice(0, -1).concat(cinco.slice(0, -1), [D(60,1)]),
          pasos:['Do-Re-Mi-Fa-Sol-Fa-Mi-Re, <b>cuatro notas por golpe</b>, dos vueltas.', 'Todas las notas igual de fuertes y parejas.', 'Sube la velocidad cuando te salga limpio tres veces.'],
          consejo:'La velocidad sale de estar relajado: deja caer el peso del brazo, no empujes con los dedos.'},
        {titulo:'Hanon a velocidad', mano:'Mano derecha', bpm:60, golpes:.5, ajustable:{min:40, max:140, meta:108},
          notas:hanon,
          pasos:['El ejercicio de Hanon del nivel 2.', 'Dos notas por golpe. Empieza cómodo y sube de a poco.', 'Cuando te salga, hazlo también con la izquierda.'],
          consejo:'Si una nota se pierde, no sigas subiendo: quédate en esa velocidad unos días.'},
        {titulo:'Do mayor, dos octavas', mano:'Mano derecha', bpm:60, golpes:.5, ajustable:{min:40, max:140, meta:100},
          notas:escala(doDosOct, dedDos, [5,4,3,2,1,3,2,1,4,3,2,1,3,2,1], D),
          pasos:['Do mayor desde el Do central hasta dos Do más arriba: <b>1-2-3, 1-2-3-4, 1-2-3, 1-2-3-4-5</b>.', 'El pulgar pasa dos veces: después del Mi y después del Si.', 'Dos notas por golpe.'],
          consejo:'El segundo paso del pulgar (Si a Do) es el que más cuesta. Practícalo solo unas veces.'},
        {titulo:'Do mayor, manos juntas', mano:'Las dos manos', bpm:50, ajustable:{min:40, max:120, meta:80},
          notas:doDer.map((m, i)=> J(m, dedDer[i], doIzq[i], dedIzq[i])).concat(doDer.slice(0, -1).reverse().map((m, i)=> J(m, dedDerBaja[i + 1], doIzq[6 - i], dedIzqBaja[i + 1]))),
          pasos:['Do mayor con las dos manos a la vez: la derecha desde el Do central y la izquierda desde el Do de abajo. Las dos tocan el Do central, pero en momentos distintos (gris en el dibujo).', 'Lo difícil: <b>cada mano cruza en un momento distinto</b>. La derecha pasa el pulgar en el Fa; la izquierda cruza el dedo 3 en el La.', 'Una nota por golpe, muy despacio al principio.'],
          consejo:'Haz cada mano sola dos veces, y después juntas. Si se traba, toca solo la mitad de arriba de la escala.'},
      ],
    };
  }

  window.Digitacion = {NIVELES, ejercicios: inst => (inst === 'bajo' ? bajo : inst === 'teclado' ? teclado : guitarra)()};
})();
