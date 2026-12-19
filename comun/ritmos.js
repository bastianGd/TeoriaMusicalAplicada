/* Práctica de ritmos por niveles (herramienta aparte del curso, prototipos/ritmos.html).
   Cada ritmo se escribe como en prototipos/u2-ritmo.html: una lista de
   compases, y cada compás una lista de figuras:
     'redonda' 'blanca' 'negra' 'corchea' 'semi'   figuras
     's-negra' 's-corchea' …                       silencio
     'negra.'                                      con puntillo
     'corchea~'                                    ligada a la siguiente (la siguiente no se toca)
     'tres'                                        corchea de tresillo (tres en un tiempo)
     '>negra'                                      acentuada
   Campos de cada ritmo:
     titulo, metro ('4/4' por defecto, '3/4', '6/8'), bpm (velocidad inicial),
     sub   cómo se cuenta: 1 «1 2 3 4», 2 «1 y 2 y», 4 «1 e y a 2 e y a», 3 «1 y a»
     como  cómo se dice el ritmo en voz alta (los paréntesis no se tocan)
     truco el consejo principal, siempre visible
     ayuda consejos que van saliendo, uno por intento fallido */
(function(){
  const rep = (x, n)=> Array.from({length:n}, ()=> x);

  const NIVELES = [
    {n:1, titulo:'El pulso', para:'Tocar justo con el metrónomo, sostener notas largas y callar en los silencios.'},
    {n:2, titulo:'Corcheas', para:'Partir el tiempo en dos: «1 y 2 y». Aquí aparece la «y», que es la clave de todo lo que sigue.'},
    {n:3, titulo:'Semicorcheas', para:'Partir el tiempo en cuatro: «1 e y a». Más rápido, pero con la misma cuenta.'},
    {n:4, titulo:'Síncopas', para:'Golpes que caen en la «y» y se quedan sonando sobre el tiempo. Suenan «a destiempo» a propósito: es lo que da swing al ritmo.'},
    {n:5, titulo:'Tresillos y compases de 3', para:'Tres notas en un tiempo, el vals en 3/4 y el 6/8, que se cuenta de a tres.'},
  ];

  /* Consejos generales para cuando un ritmo se resiste. */
  const TRUCOS = [
    {t:'Cuenta en voz alta, siempre', d:'Di «1 y 2 y 3 y 4 y» todo el tiempo, también cuando no tocas. La cuenta no se detiene nunca: los golpes se cuelgan de ella.'},
    {t:'El pie marca el pulso', d:'El pie baja en cada número y sube en cada «y». Así, en una síncopa, tocas <b>cuando el pie sube</b>.'},
    {t:'Toca todo y después borra', d:'Primero toca todas las «y» y todos los números, parejo. Después, sin cambiar el movimiento, deja de tocar los que no van. La mano sigue moviéndose aunque no suene.'},
    {t:'Dilo antes de tocarlo', d:'Canta el ritmo con sílabas («ta, ta, ti-ti, ta») hasta que te salga sin pensar. Si lo puedes decir, lo puedes tocar.'},
    {t:'Más lento', d:'Baja la velocidad hasta que salga perfecto tres veces seguidas. Después sube de a 5. Lento y bien enseña más que rápido y mal.'},
    {t:'Un pedazo a la vez', d:'Si un compás se traba, practica solo el tiempo difícil (por ejemplo «2 y 3») varias veces, y después vuelve a unirlo.'},
  ];

  const RITMOS = {
    1:[
      {titulo:'Negras: con el golpe', bpm:70, sub:1,
        compases:[rep('negra',4), rep('negra',4)],
        como:'1 2 3 4 · 1 2 3 4',
        truco:'No esperes a oír el golpe para tocar: <b>anticípate</b>, como cuando aplaudes con una canción. Tocas y el metrónomo suenan juntos.',
        ayuda:['Si llegas tarde, es que reaccionas al golpe. Mueve la mano un poco antes, para que el toque caiga con él.', 'Cuenta «1, 2, 3, 4» en voz alta mientras tocas.']},
      {titulo:'Blancas: dejar sonar', bpm:70, sub:1,
        compases:[['blanca','negra','negra'], ['negra','negra','blanca']],
        como:'1 (2) 3 4 · 1 2 3 (4)',
        truco:'La blanca dura <b>dos golpes</b>: tocas una vez y sigues contando «2» sin tocar. No la cortes ni toques de nuevo.',
        ayuda:['En la blanca, di el número del medio sin tocar: «1 — (2)».', 'Fíjate en las casillas: las rayas largas son nota que sigue sonando.']},
      {titulo:'Silencios: callar a tiempo', bpm:70, sub:1,
        compases:[['negra','s-negra','negra','s-negra'], ['negra','negra','s-negra','negra']],
        como:'1 (2) 3 (4) · 1 2 (3) 4',
        truco:'En el silencio <b>la cuenta sigue</b>. Di el número bajito, o un «sh», pero no te lo saltes.',
        ayuda:['Si te apuras después del silencio, cuéntalo en voz alta: el silencio también dura un golpe entero.', 'En el instrumento, el silencio se hace apagando la nota (apoya la mano sobre las cuerdas o levanta el dedo de la tecla).']},
      {titulo:'Empezar después del 1', bpm:70, sub:1,
        compases:[['s-negra','negra','negra','negra'], ['s-negra','negra','negra','negra']],
        como:'(1) 2 3 4 · (1) 2 3 4',
        truco:'El 1 es silencio. Escucha el golpe fuerte del metrónomo (el 1), <b>respira</b> y entra en el 2.',
        ayuda:['Mueve la cabeza en el 1 sin tocar: así sabes dónde estás.', 'Si entras en el 1 por costumbre, di «sh» fuerte en el 1.']},
    ],
    2:[
      {titulo:'Corcheas parejas', bpm:70, sub:2,
        compases:[rep('corchea',8), rep('negra',4)],
        como:'1 y 2 y 3 y 4 y · 1 2 3 4',
        truco:'Las dos corcheas de cada golpe son <b>iguales de largas</b>. El número cae con el metrónomo; la «y» justo en el medio, entre golpe y golpe.',
        ayuda:['Si las corcheas te salen disparejas, di «1 y 2 y» como un reloj: tic-tac parejo.', 'El pie baja en el número y sube en la «y». Toca cada vez que el pie se mueve.']},
      {titulo:'Negras y corcheas', bpm:70, sub:2,
        compases:[['negra','corchea','corchea','negra','corchea','corchea'], ['negra','corchea','corchea','negra','corchea','corchea']],
        como:'1 2 y 3 4 y',
        truco:'Se dice «<b>ta, ti-ti, ta, ti-ti</b>». La cuenta en corcheas no cambia: en la negra solo no tocas la «y».',
        ayuda:['Primero toca todas las corcheas (1 y 2 y 3 y 4 y). Después deja de tocar la «y» del 1 y del 3.', 'Dilo en voz alta con sílabas antes de tocarlo: «ta, ti-ti».']},
      {titulo:'La negra con puntillo', bpm:66, sub:2,
        compases:[['negra.','corchea','negra.','corchea'], ['negra.','corchea','negra','negra']],
        como:'1 (y 2) y 3 (y 4) y',
        truco:'El puntillo alarga la negra hasta la «y» del 2. La corchea corta cae <b>en la «y» del 2</b>, justo antes del 3.',
        ayuda:['Cuenta «1 y 2 y» y toca solo en el «1» y en la «y» del 2.', 'Ojo: no es «larga-corta» al azar. La corta está justo a mitad del golpe 2.']},
      {titulo:'Solo las «y» (contratiempo)', bpm:60, sub:2,
        compases:[rep(['s-corchea','corchea'],4).flat(), rep(['s-corchea','corchea'],4).flat()],
        como:'(1) y (2) y (3) y (4) y',
        truco:'El metrónomo marca los números y tú tocas <b>solo entre medio</b>. Marca el número con el pie y toca cuando el pie sube.',
        ayuda:['Primero toca los números y las «y». Después deja de tocar los números, sin cambiar nada más.', 'Es normal que la mano quiera ir con el golpe. Ve más lento: 50 o 55.', 'Imagina que el metrónomo dice «tic» y tú contestas «tac», como un eco rápido.']},
    ],
    3:[
      {titulo:'Cuatro por golpe', bpm:60, sub:4,
        compases:[['semi','semi','semi','semi','negra','semi','semi','semi','semi','negra'], ['semi','semi','semi','semi','negra','semi','semi','semi','semi','negra']],
        como:'1 e y a 2 · 3 e y a 4',
        truco:'Cuatro toques iguales por golpe: «<b>1 e y a</b>». El 1 cae con el metrónomo y la «y» queda justo en la mitad.',
        ayuda:['Si se te amontonan, practica a 50: lo importante es que las cuatro queden parejas.', 'Alterna las manos o los dedos (abajo-arriba, i-m, dedo 2-3): repartido es más fácil.']},
      {titulo:'El galope: larga y dos cortas', bpm:60, sub:4,
        compases:[rep(['corchea','semi','semi'],4).flat(), rep(['corchea','semi','semi'],4).flat()],
        como:'1 (e) y a · 2 (e) y a',
        truco:'Suena como un caballo: «<b>ta, ti-ki</b>». La corchea dura media nota; las dos cortas van en la «y a».',
        ayuda:['Cuenta «1 e y a» y no toques la «e».', 'Dilo como «ca-ba-llo, ca-ba-llo» sin apurar el «ca».']},
      {titulo:'Dos cortas y una larga', bpm:60, sub:4,
        compases:[rep(['semi','semi','corchea'],4).flat(), rep(['semi','semi','corchea'],4).flat()],
        como:'1 e y (a) · 2 e y (a)',
        truco:'Al revés del galope: «<b>ti-ki, ta</b>». Las dos cortas al principio del golpe, la larga en la «y».',
        ayuda:['Cuenta «1 e y a» y no toques la «a».', 'Dilo como «tren-ci-to» con el «to» más largo: «ti-ki-taa».']},
      {titulo:'Mezcla', bpm:56, sub:4,
        compases:[['corchea','semi','semi','semi','semi','corchea','negra','corchea','corchea'], ['semi','semi','corchea','corchea','semi','semi','negra','negra']],
        como:'1 y a 2 e y 3 4 y · 1 e y 2 y a 3 4',
        truco:'Cada golpe tiene su forma. Aprende <b>un golpe a la vez</b> y después únelos.',
        ayuda:['Practica solo el golpe que te cuesta, cuatro veces seguidas, y después vuelve a unirlo.', 'Escúchalo con «Escuchar» y dilo en voz alta antes de tocarlo.']},
    ],
    4:[
      {titulo:'La síncopa básica', bpm:60, sub:2,
        compases:[['corchea','>negra','corchea','negra','negra'], ['corchea','>negra','corchea','negra','negra']],
        como:'1 y (2) y 3 4',
        truco:'«ti-<b>TAA</b>-ti, ta, ta». La nota larga empieza en la «y» del 1 y <b>pasa por encima del 2</b> sin tocarlo. En el 2 solo dices el número.',
        ayuda:['Toca todas las corcheas «1 y 2 y 3 4». Después quita solo el 2: la mano hace el gesto pero no suena.', 'El pie baja en el 2 mientras la nota sigue sonando. No toques con el pie.', 'Dilo como «sin-co-pa»: «sin» en el 1, «coo» en la «y», «pa» en la «y» del 2.']},
      {titulo:'Síncopas seguidas', bpm:56, sub:2,
        compases:[['corchea','>negra','>negra','>negra','corchea'], ['corchea','>negra','>negra','>negra','corchea']],
        como:'1 y (2) y (3) y (4) y',
        truco:'Después del 1, <b>todo cae en las «y»</b> y nada en los números. Es el contratiempo del nivel 2, pero dejando sonar cada nota hasta la siguiente.',
        ayuda:['Repasa «Solo las y» del nivel 2: es el mismo lugar, solo que acá las notas suenan largas.', 'El pie marca los números y tú tocas cuando el pie sube. Al principio, solo mira el pie.', 'Baja a 50 y cuenta fuerte. Cuando salga tres veces seguidas, sube de a 5.']},
      {titulo:'Con ligadura', bpm:60, sub:2,
        compases:[['negra','corchea','corchea~','corchea','corchea','negra'], ['negra','corchea','corchea~','corchea','corchea','negra']],
        como:'1 2 y (3) y 4',
        truco:'La ligadura (la curva) une dos notas: la segunda <b>no se toca</b>, solo se deja sonar. Por eso el 3 queda en silencio y entras en su «y».',
        ayuda:['Toca todo sin la ligadura primero: «1 2 y 3 y 4». Después no toques el 3.', 'Imagina que la nota de la «y» del 2 se «estira» hasta el 3.']},
      {titulo:'Adelantar el 1', bpm:60, sub:2,
        compases:[['negra','negra','negra','corchea','corchea~'], ['negra','negra','blanca']],
        como:'1 2 3 4 y · (1) 2 3',
        truco:'La última nota del compás <b>llega antes</b>: cae en la «y» del 4 y suena sobre el 1 siguiente, que no se toca. Es la síncopa más usada en rock, pop y cumbia.',
        ayuda:['Cuenta «4 y 1» en voz alta: tocas en la «y» y en el «1» solo sostienes.', 'El 1 del segundo compás es donde más ganas dan de tocar. Di «sh» ahí la primera vez.']},
      {titulo:'El 3-3-2', bpm:72, sub:2,
        compases:[['negra.','negra.','negra'], ['negra.','negra.','negra']],
        como:'1 (y 2) y (3 y) 4 (y)',
        truco:'Cuenta las corcheas de a grupos: «<b>1</b> 2 3, <b>1</b> 2 3, <b>1</b> 2» y toca en cada 1. Es el ritmo de mil canciones de reggaetón, pop y música latina.',
        ayuda:['Olvida el metrónomo un momento: di «UNO-dos-tres UNO-dos-tres UNO-dos» parejo y toca en cada UNO.', 'El segundo golpe cae en la «y» del 2: justo entre el 2 y el 3.']},
    ],
    5:[
      {titulo:'El tresillo', bpm:60, sub:3,
        compases:[['negra','tres','tres','tres','negra','tres','tres','tres'], ['negra','tres','tres','tres','negra','tres','tres','tres']],
        como:'1 2 y a 3 4 y a',
        truco:'Tres notas iguales en un golpe: «<b>1 y a</b>», o «<b>tri-pi-ti</b>». Ninguna se apura: las tres miden lo mismo.',
        ayuda:['Di «tri-pi-ti» o «cho-co-la» parejo, una sílaba larga como las otras.', 'Si te salen como «ti-ki-ta» (dos cortas y una larga), son semicorcheas: estira las dos primeras.']},
      {titulo:'De dos en dos y de tres en tres', bpm:56, sub:2,
        compases:[['corchea','corchea','tres','tres','tres','corchea','corchea','tres','tres','tres'], ['corchea','corchea','tres','tres','tres','corchea','corchea','tres','tres','tres']],
        como:'1 y 2 y a 3 y 4 y a',
        truco:'Se alternan dos y tres por golpe: «<b>ca-sa, cho-co-la</b>». El metrónomo no cambia, cambia cuántas caben en cada golpe.',
        ayuda:['Primero practica solo las corcheas, después solo los tresillos, y luego alterna.', 'Dilo con palabras: «ca-sa, cho-co-la, ca-sa, cho-co-la».']},
      {titulo:'El vals (3/4)', bpm:90, sub:1, metro:'3/4',
        compases:[['negra','negra','negra'], ['blanca','negra'], ['negra','negra','negra'], ['blanca.']],
        como:'1 2 3 · 1 (2) 3 · 1 2 3 · 1 (2 3)',
        truco:'Tres golpes por compás: <b>FUER-te, dé-bil, dé-bil</b>. Toca el 1 un poco más fuerte, como al bailar un vals.',
        ayuda:['Cuenta «UNO dos tres» marcando más el 1.', 'La blanca con puntillo dura los tres golpes: toca en el 1 y deja sonar.']},
      {titulo:'El 6/8', bpm:60, sub:1, metro:'6/8',
        compases:[['negra','corchea','negra','corchea'], rep('corchea',6)],
        como:'1 (2) 3 4 (5) 6 · 1 2 3 4 5 6',
        truco:'Se cuenta de a tres: «<b>1</b> 2 3 <b>4</b> 5 6». Larga-corta, larga-corta suena como un balanceo: «taa-ti, taa-ti».',
        ayuda:['Cuenta en voz alta hasta 6 marcando el 1 y el 4.', 'Dilo como «MA-ri-po SA-ri-po»: dos grupos de tres.']},
    ],
  };

  /* Cómo tocarlo en cada instrumento (el ritmo es el mismo para los tres). */
  const INSTRUMENTO = {
    guitarra:'Apoya la mano izquierda sobre las cuerdas <b>sin apretar</b> (suena un «chuc» apagado) o pon un acorde de Mi menor. Rasguea <b>abajo en los números y arriba en las «y»</b>, sin parar nunca la mano: cuando no hay nota, la mano pasa por el aire sin tocar las cuerdas.',
    bajo:'Toca la 4.ª cuerda (Mi) al aire, <b>alternando los dedos índice y medio</b>. Para los silencios y las notas cortas, apaga la cuerda apoyando la mano izquierda. Deja sonar las notas largas hasta su final.',
    teclado:'Toca un Do con la mano derecha (o un acorde de Do: Do, Mi, Sol). Con la <b>mano izquierda marca el pulso</b> tocando un Do grave en cada número, o golpeando suave tu pierna. La izquierda no se para nunca.',
  };

  window.Ritmos = {NIVELES, RITMOS, TRUCOS, INSTRUMENTO};
})();
