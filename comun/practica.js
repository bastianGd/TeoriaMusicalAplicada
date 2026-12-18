/* «Ahora en tu instrumento»: ejercicios guiados para tocar en el instrumento
   real al final de cada lección (docs/REQUISITOS.md, Diseño).

   Practica.montar(elemento, ejercicios, {instrumento})
   Cada ejercicio:
     {titulo, pasos:[html...], notas:[{m: midi, t:'texto bajo la nota'}...],
      bpm: 60,            // velocidad del ejemplo y del metrónomo
      golpes: 1,          // tiempos que dura cada nota del ejemplo
      consejo: 'html'}    // se muestra si el alumno marca «Todavía no»
   Botones: escuchar el ejemplo (las notas se iluminan al sonar), metrónomo
   para tocar encima, «Lo logré» (suma puntos) y «Todavía no» (da un consejo,
   no resta nada: equivocarse tocando es parte de aprender). */
(function(){
  const CLAVE = 'tma.practica';
  function hechos(){ try{ return JSON.parse(localStorage.getItem(CLAVE) || '{}'); }catch(e){ return {}; } }
  function marcar(id){ try{ const h = hechos(); h[id] = 1; localStorage.setItem(CLAVE, JSON.stringify(h)); }catch(e){} }

  let timers = [], metro = null;
  function cortar(){
    timers.forEach(clearTimeout); timers = [];
    document.querySelectorAll('.prac-nota.suena, .practica [data-k].suena').forEach(n=> n.classList.remove('suena'));
    pararMetro();
    if(window.Sonido) Sonido.pararTodo();
  }
  /* Metrónomo continuo: programa los golpes con un poco de anticipación. */
  function pararMetro(){
    if(!metro) return;
    clearInterval(metro.iv); metro.btn.setAttribute('aria-pressed', 'false');
    metro.btn.textContent = metro.rotulo; metro = null;
  }
  function metronomo(btn, bpm, porCompas){
    if(metro && metro.btn === btn){ pararMetro(); return; }
    cortar();
    const paso = 60000 / bpm, t0 = performance.now() + 120;
    metro = {btn, rotulo: btn.textContent, n: 0, prox: t0};
    btn.setAttribute('aria-pressed', 'true'); btn.textContent = '■ Parar metrónomo';
    const programar = ()=>{
      const ahora = performance.now();
      while(metro && metro.prox < ahora + 300){
        Sonido.golpe(Math.max(0, (metro.prox - ahora) / 1000), metro.n % porCompas === 0 ? 'acento' : 'pulso');
        metro.n++; metro.prox += paso;
      }
    };
    programar(); metro.iv = setInterval(programar, 100);
  }

  /* Ejemplo sonoro. Cada nota puede traer: m (altura; sin m suena una palmada),
     d (tiempos que dura), sil (silencio), v (volumen), dur (cuánto suena, en
     segundos). ej.conPulso agrega el metrónomo debajo y un compás de entrada. */
  function escuchar(ej, caja){
    cortar();
    const pulso = 60 / (ej.bpm || 60), base = ej.golpes || 1;
    const chips = caja.querySelectorAll('.prac-nota');
    let t = .05;
    if(ej.conPulso){
      const comp = ej.compas || 4;
      for(let i=0;i<comp;i++) Sonido.golpe(t + i * pulso, i===0 ? 'acento' : 'pulso', .8);
      t += comp * pulso;
    }
    const inicio = t;
    ej.notas.forEach((n, i)=>{
      const d = (n.d || base) * pulso;
      if(!n.sil){
        if(n.ms) n.ms.forEach((m, k)=> Sonido.toca(m, t + k * .03, n.dur || Math.min(d * 1.05, 2.4), n.v || .3));   // acorde: varias notas juntas (rasgueo)
        else if(n.m === undefined) Sonido.golpe(t, 'figura', n.v ? n.v * 2.2 : 1.4);
        else Sonido.toca(n.m, t, n.dur || Math.min(d * 1.05, 2.4), n.v || .5);
      }
      const ti = t;
      timers.push(setTimeout(()=>{
        chips.forEach(c=> c.classList.remove('suena'));
        if(chips[i]) chips[i].classList.add('suena');
        caja.querySelectorAll('[data-k].suena').forEach(c=> c.classList.remove('suena'));
        const k = caja._claves && caja._claves[i];
        if(k) caja.querySelectorAll(`[data-k="${k}"]`).forEach(c=> c.classList.add('suena'));
      }, ti * 1000));
      t += d;
    });
    if(ej.conPulso){
      const comp = ej.compas || 4, total = Math.ceil((t - inicio) / pulso - 1e-6);
      for(let i=0;i<total;i++) Sonido.golpe(inicio + i * pulso, i % comp === 0 ? 'acento' : 'pulso', .6);
    }
    timers.push(setTimeout(()=>{ chips.forEach(c=> c.classList.remove('suena')); caja.querySelectorAll('[data-k].suena').forEach(c=> c.classList.remove('suena')); }, (t + .3) * 1000));
  }

  function esc(t){ return String(t).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

  /* ---------- Dibujos del instrumento (como en el buscador de acordes) ----------
     Cada ejercicio muestra dónde se toca cada nota: el mástil (guitarra o bajo,
     de lado, como una tablatura) o el teclado con el número de dedo. Los
     acordes de guitarra van en diagrama de cancionero. Mientras suena el
     ejemplo, se ilumina la nota (o el acorde) que está sonando. */
  const NOM = ['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'];
  const esNota = t => /^(Do|Re|Mi|Fa|Sol|La|Si)[♯♭]?$/.test(String(t || ''));
  const pcDe = m => ((m % 12) + 12) % 12;
  const CUERDAS = {
    guitarra:{midi:[40,45,50,55,59,64], nombre:['Mi','La','Re','Sol','Si','Mi']},
    bajo:{midi:[28,33,38,43], nombre:['Mi','La','Re','Sol']},
  };
  const VERDE = '#7fbf6a', AZUL = '#6fa8a0', FUENTE = 'font-family="system-ui,sans-serif"';
  /* Dedos de las formas de acorde que usan las prácticas (6.ª a 1.ª). */
  const DEDOS_ACORDE = {
    x32010:'x32010', '320003':'210003', x02210:'x02310', xx3211:'xx3211', xx0231:'xx0231',
    '022100':'023100', x02020:'x02030', '320001':'320001', x4535x:'x2314x', xx0232:'xx0132',
    '022000':'023000', x33211:'x34211', x30003:'x30004',
  };
  /* Cuerda y traste de una nota: se leen del texto («5.ª · 3», «4.ª · al
     aire», «6.ª · armónico en traste 12») o, si no está, se calculan. */
  function posicion(n, inst){
    const C = CUERDAS[inst], t = String(n.t || '');
    const mc = t.match(/(\d)\.ª/);
    if(mc){
      const c = C.midi.length - +mc[1];
      const harm = /armónico/.test(t);
      const mf = t.match(/traste (\d+)/) || t.match(/·\s*(\d+)\s*$/) || t.match(/·\s*(\d+)\b/);
      const f = /al aire/.test(t) ? 0 : mf ? +mf[1] : (harm ? 0 : null);
      if(c >= 0 && f !== null) return {c, f, harm};
    }
    /* Solo el traste («traste 3»): la cuerda en la que esa nota cae en ese traste. */
    const solo = t.match(/traste (\d+)/);
    if(solo){ const c = C.midi.findIndex(o=> n.m - o === +solo[1]); if(c >= 0) return {c, f:+solo[1]}; }
    let mejor = null;
    C.midi.forEach((o, c)=>{ const f = n.m - o; if(f >= 0 && f <= 12 && (!mejor || f < mejor.f)) mejor = {c, f}; });
    return mejor;
  }
  /* Dedo en el teclado: «dedo 3», «m. izq. · 5», «izq. …». */
  function dedoTeclado(t){
    t = String(t || '');
    const izq = /izq/.test(t) && !/der\./.test(t);
    const m = t.match(/dedo (\d)/) || (izq ? t.match(/(\d)/) : null);
    return {n: m ? +m[1] : null, izq};
  }
  const svgDe = (w, h, c, ancho, extra) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${ancho || w}" ${extra || ''} aria-hidden="true">${c}</svg>`;
  function punto(k, x, y, r, color, texto, hueco){
    return `<g class="dib-p" data-k="${k}">
      <circle cx="${x}" cy="${y}" r="${r}" fill="${hueco ? '#2a211a' : color}" stroke="${color}" stroke-width="${hueco ? 2.6 : 0}"/>
      <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="${String(texto).length > 3 ? 9.5 : 11}" font-weight="700" fill="${hueco ? '#f3ebe0' : '#15120f'}" ${FUENTE}>${esc(texto)}</text></g>`;
  }

  /* Mástil de lado: la cuerda más aguda arriba, como en una tablatura. */
  function mastil(ps, inst){
    const C = CUERDAS[inst], NC = C.midi.length;
    const pis = ps.filter(p=> p.f > 0).map(p=> p.f);
    const lo = pis.length ? Math.min(...pis) : 1, hi = pis.length ? Math.max(...pis) : 3;
    const desde = hi <= 5 ? 1 : lo, hasta = Math.max(hi, desde + 3), NF = hasta - desde + 1;
    const aire = ps.some(p=> p.f === 0);
    const AIRE_W = aire ? 40 : 0, X0 = 40 + AIRE_W, FW = NF > 6 ? 50 : 58, SH = inst === 'bajo' ? 36 : 28, Y0 = 26;
    const W = X0 + FW*NF + 12, H = Y0 + SH*(NC-1) + 44;
    const yDe = c => Y0 + (NC - 1 - c)*SH;
    let s = `<rect x="${X0}" y="${Y0 - 15}" width="${FW*NF}" height="${SH*(NC-1) + 30}" rx="5" fill="#3a281c"/>`;
    [3,5,7,9,15].forEach(f=>{ if(f >= desde && f <= hasta) s += `<circle cx="${X0 + (f - desde + .5)*FW}" cy="${Y0 + SH*(NC-1)/2}" r="5" fill="#5a4332"/>`; });
    if(12 >= desde && 12 <= hasta) [-1,1].forEach(d=> s += `<circle cx="${X0 + (12 - desde + .5)*FW}" cy="${Y0 + SH*(NC-1)/2 + d*SH}" r="5" fill="#5a4332"/>`);
    for(let i=0;i<=NF;i++){
      const x = X0 + i*FW, ceja = i === 0 && desde === 1;
      s += `<line x1="${x}" y1="${Y0 - 15}" x2="${x}" y2="${Y0 + SH*(NC-1) + 15}" stroke="#b9a187" stroke-width="${ceja ? 6 : 1.6}" opacity=".85"/>`;
    }
    for(let i=0;i<NF;i++) s += `<text x="${X0 + (i+.5)*FW}" y="${Y0 + SH*(NC-1) + 34}" text-anchor="middle" font-size="11.5" fill="#948878" ${FUENTE}>${desde + i}</text>`;
    if(aire) s += `<text x="${40 + AIRE_W/2 - 2}" y="${Y0 + SH*(NC-1) + 34}" text-anchor="middle" font-size="9.5" fill="#948878" ${FUENTE}>al aire</text>`;
    for(let c=0;c<NC;c++){
      const y = yDe(c);
      s += `<text x="4" y="${y + 4}" font-size="11" fill="#bdb2a5" ${FUENTE}>${C.nombre[c]}</text>`;
      s += `<line x1="${aire ? 36 : X0}" y1="${y}" x2="${X0 + FW*NF}" y2="${y}" stroke="#ded5c7" stroke-width="${(inst === 'bajo' ? 3.4 : 2.6) - c*(inst === 'bajo' ? .5 : .32)}" opacity=".85"/>`;
    }
    ps.forEach(p=>{
      const x = p.f === 0 && !p.harm ? 40 + AIRE_W/2 - 2 : X0 + (p.f - desde + .5)*FW;
      s += punto(p.k, x, yDe(p.c), 14, VERDE, p.nombre, p.harm);
    });
    return `<div class="prac-dib">${svgDe(W, H, s, W, `style="width:100%; max-width:${W}px; min-width:${Math.round(Math.min(W*.72, 330))}px"`)}
      <p class="prac-dib-pie">Las líneas son las cuerdas (${C.nombre[NC-1]} aguda arriba) y los números de abajo, los trastes.${ps.some(p=> p.harm) ? ' Círculo hueco: armónico (apoya el dedo sin apretar).' : ''}</p></div>`;
  }

  /* Teclado con el número de dedo sobre cada tecla. */
  function teclado(ps, compacto, rango){
    const BL = [0,2,4,5,7,9,11];
    const ms = rango || ps.map(p=> p.m);
    const lo = Math.min(...ms), hi = Math.max(...ms);
    /* Desde una tecla blanca antes de la más grave hasta una después de la más
       aguda; sin acordes, al menos desde el Do de abajo, para ubicarse. */
    let ini = compacto ? lo - 1 : lo - pcDe(lo); while(!BL.includes(pcDe(ini))) ini--;
    let fin = hi + 1; while(!BL.includes(pcDe(fin))) fin++;
    if(!compacto && fin - ini < 12) fin = ini + 12;
    const blancas = [], negras = [];
    for(let m = ini; m <= fin; m++) (BL.includes(pcDe(m)) ? blancas : negras).push(m);
    const KW = compacto ? 24 : 32, KH = compacto ? 104 : 138, BW = compacto ? 15 : 20, BH = compacto ? 64 : 86, X0 = 2, Y0 = 2;
    const W = X0*2 + blancas.length*KW, H = Y0 + KH + 22;
    const xB = m => X0 + blancas.indexOf(m)*KW;
    let s = '';
    blancas.forEach(m=>{
      const x = xB(m);
      s += `<rect x="${x}" y="${Y0}" width="${KW}" height="${KH}" rx="4" fill="#f4ecdf" stroke="#a89982"/>`;
      if(m === 60) s += `<text x="${x + KW/2}" y="${Y0 + KH - (compacto ? 5 : 16)}" text-anchor="middle" font-size="${compacto ? 6.5 : 8.5}" fill="#8b7c66" ${FUENTE}>${compacto ? 'central' : 'Do'}</text>${compacto ? '' : `<text x="${x + KW/2}" y="${Y0 + KH - 6}" text-anchor="middle" font-size="8" fill="#8b7c66" ${FUENTE}>central</text>`}`;
      else if(pcDe(m) === 0 && !compacto) s += `<text x="${x + KW/2}" y="${Y0 + KH - 6}" text-anchor="middle" font-size="9" fill="#8b7c66" ${FUENTE}>Do</text>`;
    });
    negras.forEach(m=> s += `<rect x="${xB(m - 1) + KW - BW/2}" y="${Y0}" width="${BW}" height="${BH}" rx="3" fill="#1d1813" stroke="#0c0a08"/>`);
    ps.forEach(p=>{
      const negra = !BL.includes(pcDe(p.m));
      const x = negra ? xB(p.m - 1) + KW : xB(p.m) + KW/2;
      const y = negra ? Y0 + BH - (compacto ? 13 : 17) : Y0 + KH - (compacto ? 30 : 38);
      s += punto(p.k, x, y, negra ? (compacto ? 9 : 11.5) : (compacto ? 10 : 13), p.izq ? AZUL : VERDE, p.dedo || '', false);
      s += `<text x="${x}" y="${Y0 + KH + 16}" text-anchor="middle" font-size="${compacto ? 9.5 : 11}" fill="#f3ebe0" ${FUENTE}>${esc(p.nombre)}</text>`;
    });
    return svgDe(W, H, s, W, `style="width:100%; max-width:${W}px; min-width:${Math.round(blancas.length*(compacto ? 12 : 22))}px"`);
  }

  /* Acorde de guitarra en diagrama vertical, como en los cancioneros. */
  function acordeGuitarra(forma, dedos, ms){
    const t = forma.split('').map(ch=> ch === 'x' ? null : +ch);
    const d = (dedos || '').split('').map(ch=> ch === 'x' || ch === '0' ? null : +ch);
    const pis = t.filter(v=> v); const max = pis.length ? Math.max(...pis) : 0;
    const desde = max > 4 ? Math.min(...pis) : 1, NF = 4;
    const S = 24, FH = 28, X0 = 26, Y0 = 26, W = X0 + S*5 + 14, H = Y0 + FH*NF + 22;
    let s = '';
    for(let i=0;i<=NF;i++){ const y = Y0 + i*FH, ceja = i === 0 && desde === 1;
      s += `<line x1="${X0}" y1="${y}" x2="${X0 + S*5}" y2="${y}" stroke="#b9a187" stroke-width="${ceja ? 5 : 1.4}"/>`; }
    if(desde > 1) s += `<text x="${X0 - 8}" y="${Y0 + FH/2 + 4}" text-anchor="end" font-size="11" fill="#bdb2a5" ${FUENTE}>${desde}</text>`;
    for(let c=0;c<6;c++) s += `<line x1="${X0 + c*S}" y1="${Y0}" x2="${X0 + c*S}" y2="${Y0 + FH*NF}" stroke="#ded5c7" stroke-width="${2.2 - c*.26}" opacity=".85"/>`;
    /* cejilla: el mismo dedo en el mismo traste sobre varias cuerdas */
    const por = {};
    t.forEach((f, c)=>{ if(f && d[c]) (por[d[c] + ':' + f] = por[d[c] + ':' + f] || []).push(c); });
    Object.keys(por).forEach(k=>{ const cs = por[k]; if(cs.length > 1){
      const y = Y0 + (+k.split(':')[1] - desde + .5)*FH;
      s += `<rect x="${X0 + Math.min(...cs)*S - 11}" y="${y - 10}" width="${(Math.max(...cs) - Math.min(...cs))*S + 22}" height="20" rx="10" fill="#c9bdb0" opacity=".38"/>`; } });
    t.forEach((f, c)=>{
      const x = X0 + c*S;
      if(f === null) s += `<text x="${x}" y="${Y0 - 9}" text-anchor="middle" font-size="12" fill="#948878" ${FUENTE}>✕</text>`;
      else if(f === 0) s += `<circle cx="${x}" cy="${Y0 - 13}" r="6.5" fill="none" stroke="${VERDE}" stroke-width="2"/>`;
      else s += `<circle cx="${x}" cy="${Y0 + (f - desde + .5)*FH}" r="10.5" fill="${VERDE}"/><text x="${x}" y="${Y0 + (f - desde + .5)*FH + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#15120f" ${FUENTE}>${d[c] || ''}</text>`;
    });
    return svgDe(W, H, s, 124);
  }

  /* Devuelve {html, clave(i)} o null si el ejercicio no tiene notas que mostrar. */
  function dibujo(ej, inst){
    const notas = (ej.notas || []);
    if(!notas.some(n=> n.m !== undefined && !n.sil) || !inst) return null;
    const claves = notas.map(()=> null);
    /* Acordes: un diagrama por cada acorde distinto, en orden. */
    if(notas.some(n=> n.ms)){
      const vistos = [];
      const todas = notas.flatMap(n=> n.ms || (n.m !== undefined ? [n.m] : [])), rangoT = [Math.min(...todas), Math.max(...todas)];
      notas.forEach((n, i)=>{
        if(n.sil || n.m === undefined) return;
        const k = 'a' + (n.ms ? n.ms.join('-') : n.m) + (n.t || '');
        claves[i] = k;
        if(!vistos.some(v=> v.k === k)) vistos.push({k, n});
      });
      const tarjetas = vistos.map(({k, n})=>{
        let fig = '';
        if(inst === 'guitarra' && /^[x\d]{6}$/.test(n.t || '')) fig = acordeGuitarra(n.t, DEDOS_ACORDE[n.t], n.ms);
        else if(inst === 'teclado' && n.ms){
          const der = n.ms.length > 3 ? n.ms.slice(1) : n.ms, dedosD = der.length === 3 ? [1,3,5] : [1,2,3,5];
          const ps = (n.ms.length > 3 ? [{m:n.ms[0], izq:true, dedo:5}] : []).concat(der.map((m, j)=> ({m, dedo:dedosD[j]})));
          ps.forEach(p=> p.nombre = NOM[pcDe(p.m)]);
          fig = teclado(ps, true, rangoT);
        }else if(inst !== 'teclado'){
          const p = posicion(n, inst); if(!p) return '';
          fig = mastil([Object.assign(p, {k:'_', nombre:NOM[pcDe(n.m)]})], inst);
        }
        return `<figure class="prac-acorde${inst === "teclado" ? " tecl" : ""}" data-k="${esc(k)}">${fig}<figcaption>${esc(n.nombre || '')}</figcaption></figure>`;
      }).join('');
      const pie = inst === 'guitarra' ? 'El número en cada punto es el dedo: 1 índice, 2 medio, 3 anular, 4 meñique. ○ = cuerda al aire, ✕ = no se toca.'
                : inst === 'teclado' ? 'Verde: mano derecha. Azul: mano izquierda. El número es el dedo (1 = pulgar, 5 = meñique).' : '';
      return {html:`<div class="prac-acordes">${tarjetas}</div>${pie ? `<p class="prac-dib-pie">${pie}</p>` : ''}`, claves};
    }
    /* Notas sueltas: un solo dibujo con todos los lugares del ejercicio. */
    const ps = [];
    notas.forEach((n, i)=>{
      if(n.sil || n.m === undefined) return;
      let p;
      if(inst === 'teclado'){ const d = dedoTeclado(n.t); p = {m:n.m, dedo:d.n, izq:d.izq, k:'m' + n.m}; }
      else{ p = posicion(n, inst); if(!p) return; p.k = 'p' + p.c + '-' + p.f + (p.harm ? 'h' : ''); }
      claves[i] = p.k;
      if(!ps.some(q=> q.k === p.k)) ps.push(Object.assign(p, {nombre: esNota(n.nombre) ? n.nombre : NOM[pcDe(n.m)]}));
    });
    if(!ps.length) return null;
    /* Una sola tecla sin dedo en las notas (ejercicios de ritmo): el dedo que dicen los pasos. */
    if(inst === 'teclado' && ps.length === 1 && !ps[0].dedo){
      const md = (ej.pasos || []).join(' ').match(/dedo (\d)/); if(md) ps[0].dedo = +md[1];
    }
    if(inst === 'teclado'){
      const izq = ps.some(p=> p.izq), der = ps.some(p=> !p.izq);
      const pie = izq && der ? 'Verde: mano derecha. Azul: mano izquierda. El número es el dedo (1 = pulgar, 5 = meñique).'
                : izq ? 'Mano izquierda. El número es el dedo (1 = pulgar, 5 = meñique).'
                : ps.some(p=> p.dedo) ? 'El número es el dedo de la mano derecha: 1 = pulgar, 5 = meñique.' : '';
      return {html:`<div class="prac-dib">${teclado(ps)}${pie ? `<p class="prac-dib-pie">${pie}</p>` : ''}</div>`, claves};
    }
    return {html:mastil(ps, inst), claves};
  }

  function montar(el, ejercicios, opts){
    if(!el || !ejercicios || !ejercicios.length) return;
    opts = opts || {};
    const pref = (opts.leccion || 'x') + '.' + (opts.instrumento || '');
    const h = hechos(), total = ejercicios.length;
    /* De a un ejercicio: se ven los ya logrados (cerrados, se abren con un
       toque) y el primero que falta. Al marcar «Lo logré» aparece el siguiente. */
    const primero = ejercicios.findIndex((_, k)=> !h[pref + '.' + k]);
    const hasta = primero < 0 ? total - 1 : primero;
    let html = `<h3 class="prac-tit">Ahora en tu instrumento</h3>
      <p class="prac-intro">Toma ${esc(opts.articulo || 'tu instrumento')} de verdad. Escucha primero cómo debe sonar, después tócalo tú con el metrónomo. Ve lento: tocar bien despacio vale más que tocar rápido con errores.${total > 1 ? ` Son ${total} ejercicios: cuando marques «Lo logré» pasas al siguiente, y puedes volver a uno anterior tocando su título.` : ''}</p>`;
    const dibujos = [];
    /* Lo que dice el texto bajo la nota y el dibujo no muestra (suave, largo…). */
    const extra = t => t && !/dedo|traste|aire|\.ª|izq|der\.|armónico|Do\d|^[x\d]{6}$|·/.test(t);
    ejercicios.forEach((ej, k)=>{
      const id = pref + '.' + k, listo = !!h[id];
      const dib = dibujo(ej, opts.instrumento);
      dibujos.push(dib);
      const notas = ej.notas || [];
      /* Con dibujo, las notas quedan como una fila corta con el orden. Si el
         ejercicio es de ritmo (cuenta «1 y 2…» o palmadas), se dejan las cajitas. */
      const ritmo = notas.some(n=> n.m === undefined || n.sil || !esNota(n.nombre) && !n.ms);
      const fila = !notas.length ? '' : dib && !ritmo
        ? `<div class="prac-notas prac-orden"><span class="prac-orden-t">Orden:</span>${notas.map(n=> `<span class="prac-nota">${esc(n.nombre || '')}${extra(n.t) ? ` <small>${esc(n.t)}</small>` : ''}</span>`).join('')}</div>`
        : `<div class="prac-notas">${notas.map(n=> `<span class="prac-nota"><b>${esc(n.nombre || '')}</b><small>${esc(n.t || '')}</small></span>`).join('')}</div>`;
      html += `<div class="prac-ej${listo ? ' listo cerrado' : ''}" data-k="${k}"${k > hasta ? ' hidden' : ''}>
        <button class="prac-cab" type="button" aria-expanded="${!listo}"><span class="prac-n">${listo ? '✓' : k + 1}</span><h4>${ej.titulo}</h4><span class="prac-de">${k + 1} de ${total}</span></button>
        <div class="prac-cuerpo">
        <ol class="prac-pasos">${ej.pasos.map(p=> `<li>${p}</li>`).join('')}</ol>
        ${dib ? `<div class="prac-dibujo">${dib.html}</div>` : ''}
        ${fila}
        <div class="prac-botones">
          ${notas.length ? `<button class="btn prac-escuchar" type="button">▶ Escuchar cómo suena</button>` : ''}
          <button class="btn prac-metro" type="button" aria-pressed="false">Metrónomo · ${ej.bpm || 60}</button>
        </div>
        <div class="prac-autoeval">
          <span>¿Te salió?</span>
          <button class="btn prac-si" type="button">Lo logré</button>
          <button class="btn prac-no" type="button">Todavía no</button>
        </div>
        <p class="prac-consejo" hidden></p>
        </div>
      </div>`;
    });
    el.innerHTML = html;
    el.hidden = false;
    const cajas = el.querySelectorAll('.prac-ej');
    /* Abre o cierra un ejercicio. Con animación, el cuerpo se pliega o se
       despliega (cambia la altura y se desvanece). */
    const quieto = ()=> matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate;
    function abrir(caja, si, animar){
      const cuerpo = caja.querySelector('.prac-cuerpo');
      caja.querySelector('.prac-cab').setAttribute('aria-expanded', String(si));
      if(!animar || quieto()){ caja.classList.toggle('cerrado', !si); return Promise.resolve(); }
      if(si){
        caja.classList.remove('cerrado');
        const h = cuerpo.scrollHeight;
        return cuerpo.animate([{height:'0px', opacity:0}, {height:h + 'px', opacity:1}], {duration:380, easing:'cubic-bezier(.2,.7,.2,1)'}).finished.catch(()=>{});
      }
      const h = cuerpo.scrollHeight;
      return cuerpo.animate([{height:h + 'px', opacity:1}, {height:'0px', opacity:0}], {duration:360, easing:'cubic-bezier(.4,0,.6,1)'})
        .finished.catch(()=>{}).then(()=> caja.classList.add('cerrado'));
    }
    /* Pasar al siguiente: el ejercicio hecho se pliega (queda su título, para
       volver a él) y el siguiente entra deslizándose desde la derecha. */
    let pasando = false;
    function pasarAlSiguiente(k, espera){
      const act = cajas[k], sig = cajas[k + 1];
      if(!sig || pasando) return null;
      pasando = true;
      setTimeout(()=>{
        abrir(act, false, true).then(()=>{
          sig.hidden = false;
          abrir(sig, true, false);
          act.scrollIntoView({behavior: quieto() ? 'auto' : 'smooth', block:'start'});
          if(!quieto()) sig.animate([{opacity:0, transform:'translateX(48px)'}, {opacity:1, transform:'none'}], {duration:460, easing:'cubic-bezier(.2,.7,.2,1)'});
          pasando = false;
        });
      }, espera);
      return sig;
    }
    cajas.forEach(caja=>{
      const k = +caja.dataset.k, ej = ejercicios[k], id = pref + '.' + k;
      caja._claves = dibujos[k] ? dibujos[k].claves : null;
      const consejo = caja.querySelector('.prac-consejo');
      caja.querySelector('.prac-cab').addEventListener('click', ()=> abrir(caja, caja.classList.contains('cerrado'), true));
      const b1 = caja.querySelector('.prac-escuchar'); if(b1) b1.addEventListener('click', ()=> escuchar(ej, caja));
      caja.querySelector('.prac-metro').addEventListener('click', e=> metronomo(e.currentTarget, ej.bpm || 60, ej.compas || 4));
      caja.querySelector('.prac-si').addEventListener('click', ()=>{
        cortar();
        const ya = !!hechos()[id];
        marcar(id); caja.classList.add('listo'); caja.querySelector('.prac-n').textContent = '✓';
        const sig = pasarAlSiguiente(k, 1600);
        consejo.hidden = false;
        consejo.innerHTML = (ya ? '¡Otra vez bien! Repetir es lo que hace que los dedos lo aprendan.'
                                : '¡Muy bien! Repítelo un par de veces más, y cuando te salga sin pensar, súbele un poco al metrónomo.')
          + (sig ? ' <b>Ahora vamos con el siguiente.</b>' : k === total - 1 && !ya ? ' <b>¡Terminaste la práctica de esta lección!</b>' : '');
        if(window.Logro) Logro.bien(ya ? {chico:true, texto:'¡Bien tocado!'} : {texto:'¡Bien tocado!'});
      });
      caja.querySelector('.prac-no').addEventListener('click', ()=>{
        consejo.hidden = false;
        const hay = !!cajas[k + 1];
        consejo.innerHTML = (ej.consejo ? ej.consejo + ' ' : '') + 'Escúchalo otra vez y tócalo más lento. Está bien que cueste: así se aprende.'
          + (hay ? ' <button class="prac-saltar" type="button">Ver el siguiente igual</button>' : '');
        const sal = consejo.querySelector('.prac-saltar');
        if(sal) sal.addEventListener('click', ()=>{ sal.remove(); pasarAlSiguiente(k, 0); });
      });
    });
  }
  window.addEventListener('pagehide', ()=>{ timers.forEach(clearTimeout); if(metro) clearInterval(metro.iv); });
  /* Automontaje: una sección <section id="practica" data-leccion="R8"> toma
     sus ejercicios de Practica.DATOS[lección](instrumento), en practica-lecciones.js. */
  const DATOS = {};
  function auto(){
    const el = document.getElementById('practica');
    if(!el || !el.dataset.leccion || !DATOS[el.dataset.leccion] || !window.Instrumento) return;
    const inst = Instrumento.get(); if(!Instrumento.valido(inst)) return;
    montar(el, DATOS[el.dataset.leccion](inst), {leccion: el.dataset.leccion, instrumento: inst, articulo: Instrumento.LISTA[inst].articulo});
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else setTimeout(auto, 0);
  window.Practica = {montar, cortar, DATOS};
})();
