/* Estructura del curso por unidades (docs/REQUISITOS.md, versión del 16-dic).
   Todas las lecciones leen de aquí su rótulo (nivel y unidad), el «para qué
   sirve» de su unidad, la ruta del curso y los enlaces a la lección anterior
   y la siguiente. Para agregar una lección: ponerle «archivo» a su tema. */
(function(){
  const NIVELES = {
    1:'Nivel 1 · Fundamentos',
    2:'Nivel 2 · Armonía',
    3:'Nivel 3 · Armonía avanzada y arreglo',
  };
  const UNIDADES = [
    {n:1, nivel:1, titulo:'Leer y escribir la música', para:'Entender los signos básicos para leer y escribir.',
     temas:[{id:'R13', titulo:'El sonido', archivo:'u1-sonido.html'}, {id:'R7', titulo:'El pentagrama y las claves', archivo:'u1-pentagrama.html'}, {id:'R8', titulo:'Figuras y compás', archivo:'u1-figuras.html'}, {id:'R12a', titulo:'Silencios, puntillo y ligadura', archivo:'u1-silencios.html'}]},
    {n:2, nivel:1, titulo:'Ordenar la música', para:'Organizar el tiempo y la altura.',
     temas:[{id:'R12b', titulo:'Corcheas, síncopa, tresillo y otros compases', archivo:'u2-ritmo.html'}, {id:'R1', titulo:'Tonos y semitonos', archivo:'teoria-01-tonos-semitonos.html'}]},
    {n:3, nivel:1, titulo:'Signos de repetición y expresión', para:'Leer una partitura completa sin recorrerla toda.',
     temas:[{id:'R14', titulo:'Repeticiones, dinámica y tempo', archivo:'u3-signos.html'}]},
    {n:4, nivel:1, titulo:'Escalas', para:'Base para pensar en armonía.',
     temas:[{id:'R2', titulo:'La escala mayor', archivo:'teoria-02-escala-mayor.html'}, {id:'R9', titulo:'Armaduras y círculo de quintas', archivo:'u4-armaduras.html'},
            {id:'R5', titulo:'Las escalas menores', archivo:'u4-menores.html'}, {id:'R6', titulo:'Pentatónica y cromática', archivo:'u4-pentatonica.html'},
            {id:'T1', titulo:'Taller del instrumento', archivo:'taller-1.html', taller:true}]},
    {n:5, nivel:2, titulo:'Intervalos y acordes', para:'Primer escalón de la armonía.',
     temas:[{id:'R3', titulo:'Los intervalos', archivo:'teoria-03-intervalos.html'}, {id:'R4', titulo:'Las tríadas', archivo:'u5-triadas.html'}, {id:'R18', titulo:'Séptimas, inversiones y cifrado', archivo:'u5-septimas.html'},
            {id:'opcional', titulo:'De la vibración de la cuerda a la teoría (opcional)', archivo:'opcional-cuerda.html'}]},
    {n:6, nivel:2, titulo:'Campo armónico mayor', para:'Saber qué acordes pertenecen a una tonalidad mayor.',
     temas:[{id:'R10', titulo:'Acordes de una tonalidad mayor', archivo:'u6-campo-mayor.html'}, {id:'R15', titulo:'Funciones y cadencias en mayor', archivo:'u6-funciones.html'}]},
    {n:7, nivel:2, titulo:'Campo armónico menor', para:'Lo mismo en tonalidad menor.',
     temas:[{id:'R10m', titulo:'Acordes de una tonalidad menor', archivo:'u7-campo-menor.html'}, {id:'R15m', titulo:'Funciones y cadencias en menor', archivo:'u7-funciones-menor.html'},
            {id:'T2', titulo:'Taller del instrumento', archivo:'taller-2.html', taller:true}]},
    {n:8, nivel:3, titulo:'Armonía enriquecida', para:'Acordes de fuera de la tonalidad.',
     temas:[{id:'R16', titulo:'Acordes de fuera de la tonalidad', archivo:'u8-enriquecida.html'}]},
    {n:9, nivel:3, titulo:'Modos e improvisación', para:'Elegir escala sobre cada acorde.',
     temas:[{id:'R11', titulo:'Los modos', archivo:'u9-modos.html'}]},
    {n:10, nivel:3, titulo:'Arreglo', para:'Adaptar y transformar temas.',
     temas:[{id:'R17', titulo:'Herramientas de arreglo', archivo:'u10-arreglo.html'},
            {id:'T3', titulo:'Taller del instrumento', archivo:'taller-3.html', taller:true}]},
  ];
  const TALLER = {
    bajo:'el mapa del mástil y líneas de bajo sobre una progresión',
    guitarra:'el mapa del mástil, formas de acordes y arpegios, y un riff sobre una progresión',
    teclado:'el mapa del teclado, acordes e inversiones, y el acompañamiento con la mano izquierda',
  };

  function buscar(id){
    for(const u of UNIDADES) for(const t of u.temas) if(t.id===id) return {u, t};
    return null;
  }
  /* Lecciones ya construidas, en el orden del curso. */
  function hechas(){
    const out = [];
    UNIDADES.forEach(u=> u.temas.forEach(t=>{ if(t.archivo) out.push({u, t}); }));
    return out;
  }
  /* Si el instrumento viaja en la dirección (navegador sin guardado), los
     enlaces entre lecciones lo llevan consigo. */
  function enlace(archivo){
    let q = null;
    try{ q = new URLSearchParams(location.search).get('instrumento'); }catch(e){}
    return (window.Instrumento && Instrumento.valido(q)) ? archivo + '?instrumento=' + q : archivo;
  }

  /* ---------- aciertos, puntos y racha ----------
     Cada lección llama a Logro.bien() o Logro.mal() cuando el alumno responde.
     Se ve con claridad si estuvo bien o mal (aviso abajo, el recuadro del
     mensaje se ilumina o tiembla), se suman puntos y se cuenta la racha de
     aciertos seguidos. No suena nada extra: el sonido queda para la música. */
  const Logro = (function(){
    const CLAVE = 'tma.logro';
    let est = {puntos:0, racha:0, mejor:0};
    try{ est = Object.assign(est, JSON.parse(localStorage.getItem(CLAVE) || '{}')); }catch(e){}
    const guardar = () => { try{ localStorage.setItem(CLAVE, JSON.stringify(est)); }catch(e){} };
    const reducido = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const BIEN = ['¡Bien!', '¡Exacto!', '¡Eso es!', '¡Muy bien!', '¡Correcto!'];
    const MAL  = ['Casi', 'Todavía no', 'Revisa y prueba otra vez'];
    const HITOS = [3, 5, 10, 15, 20, 30, 50];
    let chip = null, aviso = null, timer = null;

    function montar(){
      const barra = document.querySelector('.instr-bar');
      if(barra && !document.getElementById('logro-chip')){
        chip = document.createElement('span');
        chip.id = 'logro-chip'; chip.className = 'logro-chip';
        chip.setAttribute('aria-label', 'Puntos y racha');
        const ref = barra.querySelector('#instr-cambiar');
        barra.insertBefore(chip, ref || null);
        pintarChip();
      }
      if(!document.getElementById('logro-aviso')){
        aviso = document.createElement('div');
        aviso.id = 'logro-aviso'; aviso.className = 'logro-aviso'; aviso.setAttribute('role', 'status'); aviso.setAttribute('aria-live', 'polite');
        document.body.appendChild(aviso);
      }
    }
    function estrella(){ return '<svg class="estrella" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.6l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.5l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z"/></svg>'; }
    function llama(){ return '<svg class="llama" viewBox="0 0 20 20" aria-hidden="true"><path d="M10.6 1.5c.4 3-1.6 4.4-2.8 6-1 1.3-1.6 2.6-1.4 4.2.1 1.2.8 2.2 1.6 2.8-.3-1.6.4-2.9 1.6-3.9.2 1.4 1 2.1 1.9 2.6.7.4 1.1 1.2 1 2.1 1.6-.7 2.7-2.3 2.8-4.1.2-3.5-2.4-5.5-4.7-9.7z"/></svg>'; }
    function pintarChip(){
      if(!chip) return;
      chip.innerHTML = `<span class="pts">${estrella()}<b>${est.puntos}</b></span><span class="rch${est.racha ? ' viva' : ''}">${llama()}<b>${est.racha}</b></span>`;
      chip.title = `${est.puntos} puntos · racha de ${est.racha} acierto${est.racha===1?'':'s'} seguidos`;
    }
    function resumen(){
      return `<span>${estrella()} <b>${est.puntos}</b> puntos</span><span>${llama()} racha <b>${est.racha}</b></span><span class="mejor">mejor racha: ${est.mejor}</span>`;
    }
    /* El recuadro del mensaje queda verde o rojizo hasta que la lección
       escribe otro mensaje (no el de esta misma respuesta). */
    let marcaT = 0, obs = null;
    function marcarSay(estado){
      const el = document.getElementById('say'); if(!el) return;
      el.classList.remove('say-ok','say-no'); el.classList.add(estado);
      marcaT = Date.now();
      if(!obs && window.MutationObserver){
        obs = new MutationObserver(()=>{ if(Date.now() - marcaT > 400) el.classList.remove('say-ok','say-no'); });
        obs.observe(el, {childList:true, characterData:true, subtree:true});
      }
    }
    function animar(el, clase){
      if(!el) return;
      el.classList.remove(clase); void el.offsetWidth; el.classList.add(clase);
      setTimeout(()=> el.classList.remove(clase), 900);
    }
    function mostrar(html, tipo){
      if(!aviso) montar();
      aviso.className = 'logro-aviso ' + tipo;
      aviso.innerHTML = html;
      void aviso.offsetWidth; aviso.classList.add('visible');
      clearTimeout(timer);
      timer = setTimeout(()=> aviso.classList.remove('visible'), tipo==='hito' ? 2600 : 1700);
    }
    function chispas(){
      if(reducido() || !chip) return;
      const r = chip.getBoundingClientRect();
      const cols = ['#e0a63e','#6fa8a0','#9b7fd1','#f3ebe0','#7fbf6a'];
      for(let i=0;i<16;i++){
        const c = document.createElement('i');
        c.className = 'logro-chispa';
        const ang = (i/16)*Math.PI*2, dist = 40 + Math.random()*40;
        c.style.left = (r.left + r.width/2) + 'px'; c.style.top = (r.top + r.height/2) + 'px';
        c.style.background = cols[i % cols.length];
        c.style.setProperty('--dx', Math.cos(ang)*dist + 'px'); c.style.setProperty('--dy', Math.sin(ang)*dist + 'px');
        document.body.appendChild(c);
        setTimeout(()=> c.remove(), 900);
      }
    }
    function vibrar(p){ try{ if(navigator.vibrate) navigator.vibrate(p); }catch(e){} }
    const azar = l => l[Math.floor(Math.random()*l.length)];

    /* opts.primera: acertó al primer intento (más puntos).
       opts.chico: paso intermedio (un grado de la escala, una nota de un par). */
    function bien(opts){
      opts = opts || {};
      const pts = opts.chico ? 2 : (opts.primera === false ? 5 : 10);
      est.puntos += pts;
      if(!opts.chico){ est.racha++; est.mejor = Math.max(est.mejor, est.racha); }
      guardar(); pintarChip();
      marcarSay('say-ok'); animar(document.getElementById('say'), 'say-bien');
      animar(chip, 'chip-sube');
      if(opts.chico) return;
      vibrar(25);
      if(HITOS.includes(est.racha)){
        mostrar(`<span class="ico">${llama()}</span><span class="txt"><b>¡Racha de ${est.racha}!</b><small>${est.racha} aciertos seguidos</small></span><span class="mas">+${pts}</span>`, 'hito');
        chispas();
      }else{
        mostrar(`<span class="ico">✓</span><span class="txt"><b>${opts.texto || azar(BIEN)}</b>${est.racha > 1 ? `<small>racha de ${est.racha}</small>` : ''}</span><span class="mas">+${pts}</span>`, 'bien');
      }
    }
    function mal(opts){
      opts = opts || {};
      const tenia = est.racha;
      est.racha = 0; guardar(); pintarChip();
      marcarSay('say-no'); animar(document.getElementById('say'), 'say-mal');
      vibrar([30,40,30]);
      mostrar(`<span class="ico">✗</span><span class="txt"><b>${opts.texto || azar(MAL)}</b><small>${tenia > 2 ? `se cortó tu racha de ${tenia}; ` : ''}lee el mensaje de arriba</small></span>`, 'mal');
    }
    return {montar, bien, mal, resumen, estado: () => Object.assign({}, est)};
  })();

  function esc(t){ return String(t).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

  /* Rótulo de la lección: «Nivel 1 · Fundamentos · Unidad 2 · Ordenar la música». */
  function rotulo(id){
    const r = buscar(id); if(!r) return '';
    if(r.t.taller) return `${NIVELES[r.u.nivel]} · Taller del instrumento`;
    if(r.t.id === 'opcional') return `Módulo opcional · junto a la Unidad ${r.u.n}`;
    return `${NIVELES[r.u.nivel]} · Unidad ${r.u.n} · ${r.u.titulo}`;
  }
  function proposito(id){ const r = buscar(id); return r ? (r.t.taller ? 'Juntar todo lo del nivel y usarlo en tu instrumento.' : r.t.id === 'opcional' ? 'Entender de dónde salen la octava, la quinta y la tercera. Puedes saltarlo.' : r.u.para) : ''; }

  /* Ruta del curso: niveles, unidades y temas; enlaza los temas construidos. */
  function ruta(id, instrumento, articulo){
    let html = '';
    [1,2,3].forEach(nv=>{
      html += `<li><b>${NIVELES[nv]}</b><ul class="ruta-u">`;
      UNIDADES.filter(u=> u.nivel===nv).forEach(u=>{
        const temas = u.temas.map(t=>{
          if(t.id===id) return `<b>${esc(t.titulo)} (estás aquí)</b>`;
          if(t.archivo) return `<a href="${enlace(t.archivo)}">${esc(t.titulo)}</a>`;
          return `<span class="pend">${esc(t.titulo)}</span>`;
        }).join(' · ');
        html += `<li><span class="u">Unidad ${u.n} · ${esc(u.titulo)}.</span> ${temas}</li>`;
      });
      if(!UNIDADES.some(u=> u.nivel===nv && u.temas.some(t=> t.taller && t.archivo)))
      html += `<li class="taller">Taller del instrumento: lo del nivel, aplicado en ${esc(articulo)}${nv===2 && TALLER[instrumento] ? ' ('+esc(TALLER[instrumento])+')' : ''}.</li>`;
      html += `</ul></li>`;
    });
    return html;
  }
  /* Enlaces a la lección construida anterior y a la siguiente. */
  function navegacion(id){
    const h = hechas(), i = h.findIndex(x=> x.t.id===id);
    const ant = i>0 ? h[i-1] : null, sig = i>=0 && i<h.length-1 ? h[i+1] : null;
    const a = ant ? `<a href="${enlace(ant.t.archivo)}">← ${esc(ant.t.titulo)}</a>` : '<span></span>';
    const s = sig ? `<a href="${enlace(sig.t.archivo)}">Siguiente: ${esc(sig.t.titulo)} →</a>` : '<span>Lo que sigue está en preparación.</span>';
    return a + s;
  }
  /* Rellena los elementos estándar de una lección, si existen. */
  function montar(id, instrumento, articulo){
    const k = document.getElementById('kicker'); if(k) k.textContent = rotulo(id);
    const p = document.getElementById('proposito'); if(p) p.innerHTML = `<b>${buscar(id) && buscar(id).t.taller ? 'Para qué sirve este taller' : 'Para qué sirve esta unidad'}:</b> ${esc(proposito(id))}`;
    const r = document.getElementById('ruta'); if(r) r.innerHTML = ruta(id, instrumento, articulo);
    const n = document.getElementById('nav-lecc'); if(n) n.innerHTML = navegacion(id);
    marcarVisitada(id);
    menu(id);
    Logro.montar();
    /* Una dirección con #pantalla abre directamente esa pantalla. */
    setTimeout(()=>{
      const h = decodeURIComponent((location.hash || '').slice(1));
      const t = h && document.querySelector(`.tab[data-paso="${h.replace(/"/g,'')}"]`);
      if(t) t.click();
    }, 0);
  }

  /* ---------- lecciones visitadas ---------- */
  const CLAVE_VISTAS = 'tma.visitadas';
  function visitadas(){ try{ return JSON.parse(localStorage.getItem(CLAVE_VISTAS) || '[]'); }catch(e){ return []; } }
  function marcarVisitada(id){
    try{ const v = visitadas(); if(!v.includes(id)){ v.push(id); localStorage.setItem(CLAVE_VISTAS, JSON.stringify(v)); } }catch(e){}
  }

  /* ---------- menú lateral ----------
     Botón «Lecciones» arriba a la izquierda. Abre un panel con las pantallas
     de la lección actual (las pestañas) y todas las lecciones del curso. */
  function menu(id){
    const barra = document.querySelector('.instr-bar');
    if(!barra || document.getElementById('menu-abrir')) return;
    const btn = document.createElement('button');
    btn.id = 'menu-abrir'; btn.className = 'menu-abrir'; btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'menu-panel');
    btn.innerHTML = '<span class="hamb" aria-hidden="true"><i></i><i></i><i></i></span>Lecciones';
    barra.insertBefore(btn, barra.firstChild);

    const fondo = document.createElement('div'); fondo.className = 'menu-fondo'; fondo.hidden = true;
    const panel = document.createElement('nav'); panel.id = 'menu-panel'; panel.className = 'menu-panel';
    panel.setAttribute('aria-label', 'Lecciones del curso'); panel.hidden = true;
    document.body.appendChild(fondo); document.body.appendChild(panel);

    const vistas = visitadas();
    function pintar(){
      const pestanas = Array.from(document.querySelectorAll('.tab[data-paso]'));
      const actual = buscar(id);
      let h = `<div class="menu-cab"><b>Teoría musical aplicada</b><button class="menu-cerrar" type="button" aria-label="Cerrar menú">×</button></div>`;
      h += `<p class="menu-sobre"><a href="../presentacion.html">Sobre el curso</a> · <a href="../presentacion.html#apoyar">Apoyar ☕</a></p>`;
      h += `<p class="menu-sobre"><a href="${enlace('acordes.html')}">Buscador de acordes</a> · <a href="${enlace('circulo.html')}">Círculo de quintas</a> · <a href="${enlace('digitacion.html')}">Ejercicios de digitación</a> · <a href="${enlace('ritmos.html')}">Práctica de ritmos</a> (aparte del curso)</p>`;
      h += `<div class="menu-logro">${Logro.resumen()}</div>`;
      if(pestanas.length){
        h += `<p class="menu-tit">En esta lección${actual ? ': ' + esc(actual.t.titulo) : ''}</p><ol class="menu-pasos">`;
        pestanas.forEach((t,i)=>{
          const sel = t.getAttribute('aria-selected') === 'true';
          h += `<li><button type="button" data-ir="${esc(t.dataset.paso)}" class="${sel ? 'aqui' : ''}"><span class="n">${i+1}</span>${esc(t.textContent.replace(/\(/,' ('))}</button></li>`;
        });
        h += `</ol>`;
      }
      h += `<p class="menu-tit">Todas las lecciones</p>`;
      [1,2,3].forEach(nv=>{
        h += `<p class="menu-nivel">${esc(NIVELES[nv])}</p>`;
        UNIDADES.filter(u=> u.nivel===nv).forEach(u=>{
          h += `<div class="menu-u"><span class="menu-un">Unidad ${u.n} · ${esc(u.titulo)}</span><ul>`;
          u.temas.forEach(t=>{
            if(t.id===id) h += `<li class="aqui"><span>${esc(t.titulo)}</span><small>estás aquí</small></li>`;
            else if(t.archivo) h += `<li><a href="${enlace(t.archivo)}">${esc(t.titulo)}</a>${vistas.includes(t.id) ? '<small class="visto">✓ vista</small>' : ''}</li>`;
            else h += `<li class="pend"><span>${esc(t.titulo)}</span><small>pronto</small></li>`;
          });
          h += `</ul></div>`;
        });
      });
      panel.innerHTML = h;
      panel.querySelector('.menu-cerrar').addEventListener('click', cerrar);
      panel.querySelectorAll('[data-ir]').forEach(b=> b.addEventListener('click', ()=>{
        const t = document.querySelector(`.tab[data-paso="${b.dataset.ir}"]`);
        cerrar();
        if(t){ t.click(); const s = document.getElementById('say') || t; s.scrollIntoView({behavior:'smooth', block:'start'}); }
      }));
    }
    function abrir(){
      pintar();
      panel.hidden = false; fondo.hidden = false;
      requestAnimationFrame(()=>{ panel.classList.add('abierto'); fondo.classList.add('abierto'); });
      btn.setAttribute('aria-expanded', 'true');
      const c = panel.querySelector('.menu-cerrar'); if(c) c.focus();
    }
    function cerrar(){
      if(document.body.classList.contains('menu-fijo')) return;
      panel.classList.remove('abierto'); fondo.classList.remove('abierto');
      btn.setAttribute('aria-expanded', 'false');
      setTimeout(()=>{ panel.hidden = true; fondo.hidden = true; }, 220);
    }
    /* En pantallas anchas el menú queda fijo a la izquierda, siempre visible. */
    const ancho = window.matchMedia ? matchMedia('(min-width: 1100px)') : null;
    function fijar(){
      const fijo = !!(ancho && ancho.matches);
      document.body.classList.toggle('menu-fijo', fijo);
      if(fijo){ pintar(); panel.hidden = false; fondo.hidden = true; panel.classList.add('abierto'); fondo.classList.remove('abierto'); }
      else if(btn.getAttribute('aria-expanded') !== 'true'){ panel.classList.remove('abierto'); panel.hidden = true; }
    }
    if(ancho){ fijar(); (ancho.addEventListener ? ancho.addEventListener('change', fijar) : ancho.addListener(fijar)); }
    /* Mantener marcada la pantalla actual cuando cambia de pestaña. */
    document.querySelectorAll('.tab[data-paso]').forEach(t=> t.addEventListener('click', ()=>{ if(document.body.classList.contains('menu-fijo')) setTimeout(pintar, 0); }));
    btn.addEventListener('click', abrir);
    fondo.addEventListener('click', cerrar);
    document.addEventListener('keydown', e=>{ if(e.key==='Escape' && !panel.hidden) cerrar(); });
  }
  const primera = () => hechas()[0].t.archivo;

  window.Curso = {NIVELES, UNIDADES, buscar, hechas, rotulo, proposito, ruta, navegacion, montar, primera, enlace};
  window.Logro = Logro;
})();
