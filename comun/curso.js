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
     temas:[{id:'R13', titulo:'El sonido', archivo:'u1-sonido.html'}, {id:'R7', titulo:'El pentagrama y las claves', archivo:'u1-pentagrama.html'}, {id:'R8', titulo:'Figuras y compás'}, {id:'R12a', titulo:'Silencios, puntillo y ligadura'}]},
    {n:2, nivel:1, titulo:'Ordenar la música', para:'Organizar el tiempo y la altura.',
     temas:[{id:'R12b', titulo:'Corcheas, síncopa, tresillo y otros compases'}, {id:'R1', titulo:'Tonos y semitonos', archivo:'teoria-01-tonos-semitonos.html'}]},
    {n:3, nivel:1, titulo:'Signos de repetición y expresión', para:'Leer una partitura completa sin recorrerla toda.',
     temas:[{id:'R14', titulo:'Repeticiones, dinámica y tempo'}]},
    {n:4, nivel:1, titulo:'Escalas', para:'Base para pensar en armonía.',
     temas:[{id:'R2', titulo:'La escala mayor', archivo:'teoria-02-escala-mayor.html'}, {id:'R9', titulo:'Armaduras y círculo de quintas'},
            {id:'R5', titulo:'Las escalas menores'}, {id:'R6', titulo:'Pentatónica y cromática'}]},
    {n:5, nivel:2, titulo:'Intervalos y acordes', para:'Primer escalón de la armonía.',
     temas:[{id:'R3', titulo:'Los intervalos', archivo:'teoria-03-intervalos.html'}, {id:'R4', titulo:'Las tríadas'}, {id:'R18', titulo:'Séptimas, inversiones y cifrado'},
            {id:'opcional', titulo:'De la vibración de la cuerda a la teoría (opcional)'}]},
    {n:6, nivel:2, titulo:'Campo armónico mayor', para:'Saber qué acordes pertenecen a una tonalidad mayor.',
     temas:[{id:'R10', titulo:'Acordes de una tonalidad mayor'}, {id:'R15', titulo:'Funciones y cadencias en mayor'}]},
    {n:7, nivel:2, titulo:'Campo armónico menor', para:'Lo mismo en tonalidad menor.',
     temas:[{id:'R10m', titulo:'Acordes de una tonalidad menor'}, {id:'R15m', titulo:'Funciones y cadencias en menor'}]},
    {n:8, nivel:3, titulo:'Armonía enriquecida', para:'Acordes de fuera de la tonalidad.',
     temas:[{id:'R16', titulo:'Dominantes secundarios y otros préstamos'}]},
    {n:9, nivel:3, titulo:'Modos e improvisación', para:'Elegir escala sobre cada acorde.',
     temas:[{id:'R11', titulo:'Los modos'}]},
    {n:10, nivel:3, titulo:'Arreglo', para:'Adaptar y transformar temas.',
     temas:[{id:'R17', titulo:'Herramientas de arreglo'}]},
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
  function esc(t){ return String(t).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

  /* Rótulo de la lección: «Nivel 1 · Fundamentos · Unidad 2 · Ordenar la música». */
  function rotulo(id){
    const r = buscar(id); if(!r) return '';
    return `${NIVELES[r.u.nivel]} · Unidad ${r.u.n} · ${r.u.titulo}`;
  }
  function proposito(id){ const r = buscar(id); return r ? r.u.para : ''; }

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
    const p = document.getElementById('proposito'); if(p) p.innerHTML = `<b>Para qué sirve esta unidad:</b> ${esc(proposito(id))}`;
    const r = document.getElementById('ruta'); if(r) r.innerHTML = ruta(id, instrumento, articulo);
    const n = document.getElementById('nav-lecc'); if(n) n.innerHTML = navegacion(id);
  }
  const primera = () => hechas()[0].t.archivo;

  window.Curso = {NIVELES, UNIDADES, buscar, hechas, rotulo, proposito, ruta, navegacion, montar, primera, enlace};
})();
