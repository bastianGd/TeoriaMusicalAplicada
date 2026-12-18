/* Datos y cálculo del buscador de acordes (prototipos/acordes.html).
   No es una lección: es una herramienta para buscar un acorde y ver cómo se
   toca. Todo se calcula aquí, sin dibujar nada:
     Acordes.TIPOS               los tipos de acorde que se ofrecen
     Acordes.armar(pc, tipo, preferida)   notas bien escritas del acorde
     Acordes.guitarra(acorde)    formas para la guitarra (abiertas y con cejilla)
     Acordes.bajo(acorde)        arpegios en el bajo (un dedo por traste)
     Acordes.teclado(acorde)     posiciones en el teclado, con digitación
     Acordes.leer(texto)         entiende «Sol menor», «Lam7», «G7», «fa# dim»…  */
(function(raiz){
  /* ---------- notas ---------- */
  const LETRA_ES = ['Do','Re','Mi','Fa','Sol','La','Si'];
  const LETRA_EN = ['C','D','E','F','G','A','B'];
  const LETRA_PC = [0,2,4,5,7,9,11];
  const SIG_ES = {'-2':'𝄫','-1':'♭','0':'','1':'♯','2':'𝄪'};
  const SIG_EN = {'-2':'bb','-1':'b','0':'','1':'#','2':'##'};
  const pcDe = m => ((m % 12) + 12) % 12;

  /* Las doce notas, como se ofrecen en los botones. Las teclas negras tienen
     dos nombres: el primero es el que se muestra si no hay motivo para otro. */
  const RAICES = [
    {pc:0,  nombres:[[0,0]]},
    {pc:1,  nombres:[[0,1],[1,-1]]},
    {pc:2,  nombres:[[1,0]]},
    {pc:3,  nombres:[[2,-1],[1,1]]},
    {pc:4,  nombres:[[2,0]]},
    {pc:5,  nombres:[[3,0]]},
    {pc:6,  nombres:[[3,1],[4,-1]]},
    {pc:7,  nombres:[[4,0]]},
    {pc:8,  nombres:[[5,-1],[4,1]]},
    {pc:9,  nombres:[[5,0]]},
    {pc:10, nombres:[[6,-1],[5,1]]},
    {pc:11, nombres:[[6,0]]},
  ];
  const nombreEs = (l, a) => LETRA_ES[l] + SIG_ES[String(a)];
  const nombreEn = (l, a) => LETRA_EN[l] + SIG_EN[String(a)];

  /* ---------- tipos de acorde ----------
     iv: [semitonos sobre la fundamental, pasos de letra, función]
     La función es la que se ve sobre cada nota (1, 3, 5, 7…) y elige el color. */
  const TIPOS = [
    {id:'mayor', grupo:'basicos', es:'mayor', sufEs:'', sufEn:'',
     iv:[[0,0,'1'],[4,2,'3'],[7,4,'5']],
     suena:'Suena abierto y alegre. Es el acorde más común de todos.'},
    {id:'menor', grupo:'basicos', es:'menor', sufEs:'m', sufEn:'m',
     iv:[[0,0,'1'],[3,2,'♭3'],[7,4,'5']],
     suena:'Suena más triste u oscuro. Solo cambia una nota respecto al mayor: la tercera baja un semitono.'},
    {id:'7', grupo:'basicos', es:'séptima', sufEs:'7', sufEn:'7',
     iv:[[0,0,'1'],[4,2,'3'],[7,4,'5'],[10,6,'♭7']],
     suena:'Suena tenso, como si quisiera ir a otro acorde. Muy usado en el blues y para volver al acorde principal de la canción.'},
    {id:'5', grupo:'basicos', es:'quinta («power chord»)', sufEs:'5', sufEn:'5',
     iv:[[0,0,'1'],[7,4,'5']],
     suena:'Solo la fundamental y la quinta, sin tercera: ni alegre ni triste. Es el acorde del rock con distorsión, y en el bajo es lo más básico para acompañar.'},
    {id:'maj7', grupo:'septimas', es:'séptima mayor', sufEs:'maj7', sufEn:'maj7',
     iv:[[0,0,'1'],[4,2,'3'],[7,4,'5'],[11,6,'7']],
     suena:'Suave y soñador. Muy usado en la bossa nova, el jazz y las baladas.'},
    {id:'m7', grupo:'septimas', es:'menor séptima', sufEs:'m7', sufEn:'m7',
     iv:[[0,0,'1'],[3,2,'♭3'],[7,4,'5'],[10,6,'♭7']],
     suena:'Triste pero relajado. Común en el pop, el funk y el jazz.'},
    {id:'m7b5', grupo:'septimas', es:'semidisminuido', sufEs:'m7♭5', sufEn:'m7b5',
     iv:[[0,0,'1'],[3,2,'♭3'],[6,4,'♭5'],[10,6,'♭7']],
     suena:'Oscuro y tenso. Aparece en las canciones en tono menor y en el jazz, justo antes de un acorde de séptima.'},
    {id:'dim7', grupo:'septimas', es:'disminuido séptima', sufEs:'°7', sufEn:'dim7',
     iv:[[0,0,'1'],[3,2,'♭3'],[6,4,'♭5'],[9,6,'𝄫7']],
     suena:'El más tenso de todos: sus cuatro notas están a la misma distancia. Se usa de paso entre dos acordes y en música de suspenso.'},
    {id:'sus2', grupo:'color', es:'con segunda suspendida', sufEs:'sus2', sufEn:'sus2',
     iv:[[0,0,'1'],[2,1,'2'],[7,4,'5']],
     suena:'Ni alegre ni triste: suena abierto, como flotando. No tiene tercera; la reemplaza la segunda.'},
    {id:'sus4', grupo:'color', es:'con cuarta suspendida', sufEs:'sus4', sufEn:'sus4',
     iv:[[0,0,'1'],[5,3,'4'],[7,4,'5']],
     suena:'Suena en suspenso, como una pregunta. Casi siempre vuelve después al acorde mayor.'},
    {id:'6', grupo:'color', es:'sexta', sufEs:'6', sufEn:'6',
     iv:[[0,0,'1'],[4,2,'3'],[7,4,'5'],[9,5,'6']],
     suena:'Alegre y un poco antiguo, como en el swing o el primer rock and roll.'},
    {id:'m6', grupo:'color', es:'menor sexta', sufEs:'m6', sufEn:'m6',
     iv:[[0,0,'1'],[3,2,'♭3'],[7,4,'5'],[9,5,'6']],
     suena:'Menor con un toque misterioso, típico del tango y del jazz.'},
    {id:'add9', grupo:'color', es:'con novena añadida', sufEs:'add9', sufEn:'add9',
     iv:[[0,0,'1'],[4,2,'3'],[7,4,'5'],[14,1,'9']],
     suena:'Un acorde mayor con un brillo extra. Muy común en la guitarra acústica y en el pop.'},
    {id:'9', grupo:'color', es:'novena', sufEs:'9', sufEn:'9',
     iv:[[0,0,'1'],[4,2,'3'],[7,4,'5'],[10,6,'♭7'],[14,1,'9']],
     suena:'Una séptima con más color. Suena a funk, a soul y a blues.'},
    {id:'dim', grupo:'tensos', es:'disminuido', sufEs:'°', sufEn:'dim',
     iv:[[0,0,'1'],[3,2,'♭3'],[6,4,'♭5']],
     suena:'Muy tenso e inestable. Casi nunca se queda: se usa de paso entre dos acordes.'},
    {id:'aum', grupo:'tensos', es:'aumentado', sufEs:'+', sufEn:'aug',
     iv:[[0,0,'1'],[4,2,'3'],[8,4,'♯5']],
     suena:'Extraño, como de sueño o de misterio. Pide moverse a otro acorde.'},
  ];
  const GRUPOS = [
    {id:'basicos',  titulo:'Los básicos'},
    {id:'septimas', titulo:'Con séptima'},
    {id:'color',    titulo:'Con más color'},
    {id:'tensos',   titulo:'Tensos, de paso'},
  ];
  const TIPO = {}; TIPOS.forEach(t=> TIPO[t.id] = t);

  /* Escribe las notas del acorde con una letra por función (Sol–Si–Re, no
     Sol–Do♭–Re). Si hay dos nombres posibles para la fundamental, se queda
     con el que da menos alteraciones dobles y menos alteraciones en total;
     ante un empate gana el nombre que se pidió. */
  function escribir(l, a, tipo){
    return tipo.iv.map(([st, paso, fn])=>{
      const L = (l + paso) % 7;
      const pc = pcDe(LETRA_PC[l] + a + st);
      const alt = ((pc - LETRA_PC[L] + 18) % 12) - 6;
      return {st, fn, pc, letra:L, alt, es:nombreEs(L, alt), en:nombreEn(L, alt)};
    });
  }
  function armar(pc, tipoId, preferida){
    const tipo = TIPO[tipoId] || TIPO.mayor;
    const r = RAICES[pcDe(pc)];
    let ops = r.nombres.slice();
    if(preferida){
      const i = ops.findIndex(([l,a])=> l===preferida[0] && a===preferida[1]);
      if(i > 0){ ops = [ops[i]].concat(ops.filter((_,k)=> k!==i)); }
    }
    let mejor = null;
    ops.forEach(([l, a], k)=>{
      const notas = escribir(l, a, tipo);
      const dobles = notas.filter(n=> Math.abs(n.alt) > 1).length;
      const alts = notas.filter(n=> n.alt !== 0).length;
      const puntaje = dobles*100 + alts*2 + k;   // k: desempata a favor del nombre pedido
      if(!mejor || puntaje < mejor.puntaje) mejor = {l, a, notas, puntaje};
    });
    const otros = r.nombres.filter(([l,a])=> !(l===mejor.l && a===mejor.a));
    return {
      pc: r.pc, tipo, notas: mejor.notas,
      raizEs: nombreEs(mejor.l, mejor.a), raizEn: nombreEn(mejor.l, mejor.a),
      cifraEs: nombreEs(mejor.l, mejor.a) + tipo.sufEs,
      cifraEn: nombreEn(mejor.l, mejor.a) + tipo.sufEn,
      nombre: nombreEs(mejor.l, mejor.a) + ' ' + tipo.es,
      otroNombre: otros.length ? nombreEs(otros[0][0], otros[0][1]) + ' ' + tipo.es : null,
      cambioNombre: !!(preferida && (preferida[0]!==mejor.l || preferida[1]!==mejor.a)),
    };
  }
  /* Semitonos de cada nota sobre la fundamental, tal como se tocan. El
     acorde de quinta se toca con la fundamental repetida arriba. */
  const intervalos = ac => ac.tipo.id === '5' ? [0,7,12] : ac.notas.map(n=> n.st);

  /* ---------- guitarra ----------
     Cuerdas de la 6.ª (Mi grave) a la 1.ª (Mi aguda). En las formas, null es
     una cuerda que no se toca; 0 en los dedos es una cuerda al aire. */
  const G_MIDI = [40,45,50,55,59,64];
  const G_NOMBRE = ['Mi','La','Re','Sol','Si','Mi'];
  const x = null;
  /* Formas móviles: trastes contados desde el traste de la fundamental (r)
     en la cuerda base (6.ª, 5.ª o 4.ª). Los dedos: 1 índice … 4 meñique. */
  const MOVILES = {
    mayor: [{b:6, t:[0,2,2,1,0,0], d:[1,3,4,2,1,1]}, {b:5, t:[x,0,2,2,2,0], d:[x,1,2,3,4,1]}],
    menor: [{b:6, t:[0,2,2,0,0,0], d:[1,3,4,1,1,1]}, {b:5, t:[x,0,2,2,1,0], d:[x,1,3,4,2,1]}],
    '7':   [{b:6, t:[0,2,0,1,0,0], d:[1,3,1,2,1,1]}, {b:5, t:[x,0,2,0,2,0], d:[x,1,3,1,4,1]}],
    '5':   [{b:6, t:[0,2,2,x,x,x], d:[1,3,4,x,x,x]}, {b:5, t:[x,0,2,2,x,x], d:[x,1,3,4,x,x]}],
    maj7:  [{b:6, t:[0,x,1,1,0,x], d:[1,x,3,4,2,x]}, {b:5, t:[x,0,2,1,2,0], d:[x,1,3,2,4,1]}],
    m7:    [{b:6, t:[0,2,0,0,0,0], d:[1,3,1,1,1,1]}, {b:5, t:[x,0,2,0,1,0], d:[x,1,3,1,2,1]}],
    m7b5:  [{b:5, t:[x,0,1,0,1,x], d:[x,1,3,2,4,x]}, {b:6, t:[0,x,0,0,-1,x], d:[2,x,3,4,1,x]}],
    dim7:  [{b:5, t:[x,0,1,-1,1,x], d:[x,2,3,1,4,x]}, {b:6, t:[0,x,-1,0,-1,x], d:[2,x,1,3,1,x]}],
    sus2:  [{b:5, t:[x,0,2,2,0,0], d:[x,1,3,4,1,1]}, {b:4, t:[x,x,0,2,3,0], d:[x,x,1,3,4,1]}],
    sus4:  [{b:6, t:[0,2,2,2,0,0], d:[1,2,3,4,1,1]}, {b:5, t:[x,0,2,2,3,0], d:[x,1,2,3,4,1]}],
    '6':   [{b:6, t:[0,x,-1,1,0,x], d:[2,x,1,4,3,x]}, {b:5, t:[x,0,2,2,2,2], d:[x,1,3,3,3,3]}],
    m6:    [{b:6, t:[0,x,-1,0,0,x], d:[2,x,1,3,4,x]}, {b:5, t:[x,0,2,2,1,2], d:[x,1,3,3,2,4]}],
    add9:  [{b:5, t:[x,0,2,4,2,x], d:[x,1,2,4,3,x]}, {b:5, t:[x,0,-1,-3,0,x], d:[x,3,2,1,4,x]}],
    '9':   [{b:5, t:[x,0,-1,0,0,0], d:[x,2,1,3,3,3]}, {b:6, t:[0,2,0,1,0,2], d:[1,3,1,2,1,4]}],
    dim:   [{b:5, t:[x,0,1,2,1,x], d:[x,1,2,4,3,x]}, {b:6, t:[0,x,2,0,-1,x], d:[2,x,4,3,1,x]}],
    aum:   [{b:5, t:[x,0,-1,-2,-2,x], d:[x,4,3,1,1,x]}, {b:6, t:[0,x,2,1,1,x], d:[1,x,4,2,3,x]}],
  };
  /* Formas abiertas (con cuerdas al aire), las primeras que aprende cualquiera.
     Clave: «pc:tipo». */
  const ABIERTAS = {
    '0:mayor':[[x,3,2,0,1,0],[x,3,2,0,1,0]],
    '9:mayor':[[x,0,2,2,2,0],[x,0,1,2,3,0]],
    '7:mayor':[[3,2,0,0,0,3],[2,1,0,0,0,3]],
    '4:mayor':[[0,2,2,1,0,0],[0,2,3,1,0,0]],
    '2:mayor':[[x,x,0,2,3,2],[x,x,0,1,3,2]],
    '9:menor':[[x,0,2,2,1,0],[x,0,2,3,1,0]],
    '4:menor':[[0,2,2,0,0,0],[0,2,3,0,0,0]],
    '2:menor':[[x,x,0,2,3,1],[x,x,0,2,3,1]],
    '0:7':[[x,3,2,3,1,0],[x,3,2,4,1,0]],
    '9:7':[[x,0,2,0,2,0],[x,0,2,0,3,0]],
    '2:7':[[x,x,0,2,1,2],[x,x,0,2,1,3]],
    '4:7':[[0,2,0,1,0,0],[0,2,0,1,0,0]],
    '7:7':[[3,2,0,0,0,1],[3,2,0,0,0,1]],
    '11:7':[[x,2,1,2,0,2],[x,2,1,3,0,4]],
    '0:maj7':[[x,3,2,0,0,0],[x,3,2,0,0,0]],
    '9:maj7':[[x,0,2,1,2,0],[x,0,2,1,3,0]],
    '2:maj7':[[x,x,0,2,2,2],[x,x,0,1,1,1]],
    '5:maj7':[[x,x,3,2,1,0],[x,x,3,2,1,0]],
    '7:maj7':[[3,2,0,0,0,2],[3,2,0,0,0,1]],
    '4:maj7':[[0,2,1,1,0,0],[0,3,1,2,0,0]],
    '9:m7':[[x,0,2,0,1,0],[x,0,2,0,1,0]],
    '4:m7':[[0,2,2,0,3,0],[0,1,2,0,3,0]],
    '2:m7':[[x,x,0,2,1,1],[x,x,0,2,1,1]],
    '9:sus2':[[x,0,2,2,0,0],[x,0,1,2,0,0]],
    '2:sus2':[[x,x,0,2,3,0],[x,x,0,1,3,0]],
    '9:sus4':[[x,0,2,2,3,0],[x,0,1,2,3,0]],
    '2:sus4':[[x,x,0,2,3,3],[x,x,0,1,3,4]],
    '4:sus4':[[0,2,2,2,0,0],[0,2,3,4,0,0]],
    '0:add9':[[x,3,2,0,3,0],[x,2,1,0,3,0]],
    '7:add9':[[3,x,0,2,0,3],[2,x,0,1,0,3]],
    '9:5':[[x,0,2,2,x,x],[x,0,1,2,x,x]],
    '4:5':[[0,2,2,x,x,x],[0,1,2,x,x,x]],
    '2:5':[[x,x,0,2,3,x],[x,x,0,1,3,x]],
    '9:m6':[[x,0,2,2,1,2],[x,0,2,3,1,4]],
    '2:6':[[x,x,0,2,0,2],[x,x,0,2,0,3]],
    '4:9':[[0,2,0,1,0,2],[0,2,0,1,0,3]],
  };
  function midisGuitarra(t){ return t.map((f,i)=> f===null ? null : G_MIDI[i] + f); }
  /* Comprueba que una forma da exactamente las notas del acorde (la quinta
     justa puede faltar en los acordes de cuatro o cinco notas) y que la más grave es la
     fundamental. */
  function formaValida(t, ac){
    const ms = midisGuitarra(t).filter(m=> m!==null);
    if(!ms.length || Math.min(...t.filter(f=> f!==null)) < 0) return false;
    if(pcDe(Math.min(...ms)) !== ac.pc) return false;
    const tiene = new Set(ms.map(pcDe));
    const debe = new Set(ac.notas.map(n=> n.pc));
    for(const p of tiene) if(!debe.has(p)) return false;
    for(const n of ac.notas){ if(!tiene.has(n.pc) && !(n.fn==='5' && ac.notas.length >= 4)) return false; }
    return true;
  }
  function guitarra(ac){
    const formas = [];
    const ab = ABIERTAS[ac.pc + ':' + ac.tipo.id];
    if(ab && formaValida(ab[0], ac)) formas.push({t:ab[0], d:ab[1], abierta:true});
    (MOVILES[ac.tipo.id] || []).forEach(m=>{
      const i = 6 - m.b;                                  // índice de la cuerda base
      const vals = m.t.filter(v=> v!==null);
      const min = Math.min(...vals);
      let r = pcDe(ac.pc - G_MIDI[i]);
      if(r + min < 1) r += 12;                            // sin cuerdas al aire: la forma se puede mover
      const t = m.t.map(v=> v===null ? null : v + r);
      if(Math.max(...t.filter(v=> v!==null)) > 15) return;
      if(!formaValida(t, ac)) return;
      if(formas.some(f=> f.t.join() === t.join())) return;
      formas.push({t, d:m.d.slice(), base:m.b, r});
    });
    formas.forEach(f=>{
      f.midis = midisGuitarra(f.t);
      const pisados = f.t.filter(v=> v!==null && v>0);
      f.desde = pisados.length && Math.max(...pisados) > 4 ? Math.min(...pisados) : 1;
      /* Cejilla: el mismo dedo en el mismo traste sobre varias cuerdas. */
      f.cejilla = null;
      const porDedo = {};
      f.d.forEach((dd, i)=>{ if(dd) (porDedo[dd + ':' + f.t[i]] = porDedo[dd + ':' + f.t[i]] || []).push(i); });
      Object.keys(porDedo).forEach(k=>{
        const c = porDedo[k];
        if(c.length > 1 && (!f.cejilla || c.length > f.cejilla.cuerdas.length)){
          f.cejilla = {dedo:+k.split(':')[0], traste:+k.split(':')[1], cuerdas:c, de:Math.min(...c), a:Math.max(...c)};
        }
      });
    });
    return formas;
  }

  /* ---------- bajo ----------
     Arpegio dentro de una posición de cuatro trastes, un dedo por traste:
     la fundamental en la 4.ª cuerda (Mi) o en la 3.ª (La), y cada nota que
     sigue en la misma cuerda o en la de al lado, hacia lo agudo. */
  const B_MIDI = [28,33,38,43];
  const B_NOMBRE = ['Mi','La','Re','Sol'];
  function bajo(ac){
    const ivs = intervalos(ac);
    const formas = [];
    [0,1].forEach(c0=>{
      let r = pcDe(ac.pc - B_MIDI[c0]);
      [r, r+12].forEach(rr=>{
        if(rr > 14) return;
        const raizMidi = B_MIDI[c0] + rr;
        for(const s of [rr - 1, rr, rr - 2, rr - 3]){
          if(s < 0) continue;
          const notas = [];
          let cuerda = c0, ok = true;
          for(const iv of ivs){
            const m = raizMidi + iv;
            let hallada = null;
            for(let c = cuerda; c < 4 && !hallada; c++){
              const f = m - B_MIDI[c];
              const enCaja = f >= s && f <= s + 3;
              const alAire = f === 0 && s <= 1;
              if(enCaja || alAire) hallada = {c, f};
            }
            if(!hallada){ ok = false; break; }
            notas.push(Object.assign(hallada, {m, iv}));
            cuerda = hallada.c;
          }
          if(!ok) continue;
          notas.forEach(n=> n.d = n.f === 0 ? 0 : n.f - s + (s === 0 ? 0 : 1));
          const clave = notas.map(n=> n.c + '/' + n.f).join();
          if(!formas.some(f=> f.clave === clave)) formas.push({notas, desde:Math.max(1, s), cuerdaRaiz:c0, traste:rr, clave, s});
          break;
        }
      });
    });
    /* Primero las que quedan más abajo en el mástil, que son las más cómodas. */
    formas.sort((a,b)=> a.desde - b.desde);
    return formas.slice(0, 3);
  }

  /* ---------- teclado ----------
     La mano derecha toca el acorde desde la fundamental, entre Do3 y Do5; las
     inversiones suben la nota de abajo una octava. Los acordes de cinco notas
     se reparten: la fundamental con la mano izquierda. */
  function teclado(ac){
    const ivs = intervalos(ac);
    const base = 48 + ac.pc;
    const formas = [];
    const raiz = ivs.map(i=> base + i);
    if(ac.notas.length >= 5){
      formas.push({midis:raiz, titulo:'Con las dos manos', dedos:[{m:'I',n:5}].concat([1,2,3,5].map(n=>({m:'D',n}))), nota:'La mano izquierda toca la fundamental (I5 = meñique izquierdo); la derecha, el resto.'});
      return formas;
    }
    const tres = raiz.length === 3;
    const dedosDe = k => tres ? (k === 1 ? [1,2,5] : [1,3,5]) : [1,2,3,5];
    formas.push({midis:raiz, titulo:'Desde la fundamental', dedos:dedosDe(0).map(n=>({m:'D',n}))});
    if(ac.tipo.id === '5') return formas;
    const NOMBRE_INV = ['Primera inversión', 'Segunda inversión', 'Tercera inversión'];
    let actual = raiz.slice();
    for(let k=1; k<raiz.length; k++){
      actual = actual.slice(1).concat(actual[0] + 12);
      let ms = actual.slice();
      if(ms[ms.length-1] > 74) ms = ms.map(m=> m - 12);
      formas.push({midis:ms, titulo:NOMBRE_INV[k-1], dedos:dedosDe(k).map(n=>({m:'D',n})), inversion:k});
    }
    return formas;
  }

  /* ---------- leer lo que escribe el alumno ---------- */
  const sinTildes = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const SUFIJOS = [
    ['m7b5',  ['m7b5','m7♭5','min7b5','-7b5','ø','semidisminuido','semidisminuida','menor 7 b5','menor septima bemol 5']],
    ['dim7',  ['dim7','°7','º7','o7','disminuido septima','disminuida septima','disminuido 7','disminuida 7']],
    ['maj7',  ['maj7','ma7','△7','△','septima mayor','mayor septima','mayor 7','7 mayor','7maj']],
    ['m7',    ['m7','min7','-7','menor septima','menor 7','menor con septima']],
    ['m6',    ['m6','min6','-6','menor sexta','menor 6']],
    ['add9',  ['add9','add 9','add2','con novena','novena anadida','con novena anadida','agregada 9']],
    ['sus2',  ['sus2','sus 2','suspendido 2','suspendida 2','segunda suspendida','con segunda suspendida']],
    ['sus4',  ['sus4','sus 4','sus','suspendido 4','suspendida 4','suspendido','suspendida','cuarta suspendida','con cuarta suspendida']],
    ['9',     ['9','novena']],
    ['7',     ['7','septima','dominante','septima dominante']],
    ['6',     ['6','sexta']],
    ['dim',   ['dim','°','º','o','disminuido','disminuida']],
    ['aum',   ['aug','aum','+','aumentado','aumentada','#5','5#']],
    ['5',     ['5','quinta','power chord','power']],
    ['menor', ['m','min','-','menor']],
    ['mayor', ['','maj','mayor','M']],
  ];
  const RAIZ_ES = [['sol',4],['do',0],['re',1],['mi',2],['fa',3],['la',5],['si',6]];
  /* Devuelve {pc, preferida:[letra, alteración], tipo} o null. tipo es null
     si solo se escribió una nota («Sol»). */
  function leer(texto){
    let s = sinTildes(String(texto || '')).trim().replace(/\s+/g, ' ');
    if(!s) return null;
    let l = -1, resto = '';
    const bajo = s.toLowerCase();
    for(const [n, i] of RAIZ_ES){ if(bajo.startsWith(n)){ l = i; resto = s.slice(n.length); break; } }
    if(l < 0){
      const i = 'CDEFGAB'.indexOf(s[0].toUpperCase());
      if(i < 0) return null;
      l = i; resto = s.slice(1);
    }
    let a = 0;
    resto = resto.replace(/^\s+/, '');
    const alt = resto.match(/^(sostenido|bemol|##|𝄪|#|♯|bb|𝄫|b(?!\s*5)|♭)\s*/i);
    if(alt){
      const t = alt[1].toLowerCase();
      a = ['##','𝄪'].includes(t) ? 2 : ['#','♯','sostenido'].includes(t) ? 1 : ['bb','𝄫'].includes(t) ? -2 : -1;
      resto = resto.slice(alt[0].length);
    }
    resto = resto.trim();
    let tipo = null;
    if(resto === '') tipo = null;
    else if(resto === 'M') tipo = 'mayor';
    else if(resto === 'M7') tipo = 'maj7';
    else{
      const r = resto.toLowerCase().replace(/^(de |con )/, '');
      for(const [id, alias] of SUFIJOS){
        if(alias.some(al=> al && al.toLowerCase() === r)){ tipo = id; break; }
      }
      if(!tipo){
        const r2 = r.replace(/\s+/g, '');
        for(const [id, alias] of SUFIJOS){
          if(alias.some(al=> al && al.toLowerCase().replace(/\s+/g,'') === r2)){ tipo = id; break; }
        }
      }
      if(!tipo) return {pc: pcDe(LETRA_PC[l] + a), preferida:[l, a], tipo:null, sinTipo:resto};
    }
    return {pc: pcDe(LETRA_PC[l] + a), preferida:[l, a], tipo};
  }

  const api = {TIPOS, GRUPOS, TIPO, RAICES, LETRA_ES, nombreEs, nombreEn, armar, intervalos,
               guitarra, bajo, teclado, leer, G_MIDI, G_NOMBRE, B_MIDI, B_NOMBRE, MOVILES, ABIERTAS, formaValida};
  if(typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Acordes = api;
})(typeof window !== 'undefined' ? window : this);
