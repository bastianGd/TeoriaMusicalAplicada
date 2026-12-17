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
    document.querySelectorAll('.prac-nota.suena').forEach(n=> n.classList.remove('suena'));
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

  function escuchar(ej, caja){
    cortar();
    const paso = 60 / (ej.bpm || 60) * (ej.golpes || 1);
    const chips = caja.querySelectorAll('.prac-nota');
    ej.notas.forEach((n, i)=>{
      Sonido.toca(n.m, i * paso + .05, Math.min(paso * 1.1, 2.2), .5);
      timers.push(setTimeout(()=>{
        chips.forEach(c=> c.classList.remove('suena'));
        if(chips[i]) chips[i].classList.add('suena');
      }, (i * paso + .05) * 1000));
    });
    timers.push(setTimeout(()=> chips.forEach(c=> c.classList.remove('suena')), (ej.notas.length * paso + .3) * 1000));
  }

  function esc(t){ return String(t).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

  function montar(el, ejercicios, opts){
    if(!el || !ejercicios || !ejercicios.length) return;
    opts = opts || {};
    const pref = (opts.leccion || 'x') + '.' + (opts.instrumento || '');
    const h = hechos();
    let html = `<h3 class="prac-tit">Ahora en tu instrumento</h3>
      <p class="prac-intro">Toma ${esc(opts.articulo || 'tu instrumento')} de verdad. Escucha primero cómo debe sonar, después tócalo tú con el metrónomo. Ve lento: tocar bien despacio vale más que tocar rápido con errores.</p>`;
    ejercicios.forEach((ej, k)=>{
      const id = pref + '.' + k, listo = !!h[id];
      html += `<div class="prac-ej${listo ? ' listo' : ''}" data-k="${k}">
        <div class="prac-cab"><span class="prac-n">${listo ? '✓' : k + 1}</span><h4>${ej.titulo}</h4></div>
        <ol class="prac-pasos">${ej.pasos.map(p=> `<li>${p}</li>`).join('')}</ol>
        ${ej.notas && ej.notas.length ? `<div class="prac-notas">${ej.notas.map(n=> `<span class="prac-nota"><b>${esc(n.nombre || '')}</b><small>${esc(n.t || '')}</small></span>`).join('')}</div>` : ''}
        <div class="prac-botones">
          ${ej.notas && ej.notas.length ? `<button class="btn prac-escuchar" type="button">▶ Escuchar cómo suena</button>` : ''}
          <button class="btn prac-metro" type="button" aria-pressed="false">Metrónomo · ${ej.bpm || 60}</button>
        </div>
        <div class="prac-autoeval">
          <span>¿Te salió?</span>
          <button class="btn prac-si" type="button">Lo logré</button>
          <button class="btn prac-no" type="button">Todavía no</button>
        </div>
        <p class="prac-consejo" hidden></p>
      </div>`;
    });
    el.innerHTML = html;
    el.hidden = false;
    el.querySelectorAll('.prac-ej').forEach(caja=>{
      const k = +caja.dataset.k, ej = ejercicios[k], id = pref + '.' + k;
      const consejo = caja.querySelector('.prac-consejo');
      const b1 = caja.querySelector('.prac-escuchar'); if(b1) b1.addEventListener('click', ()=> escuchar(ej, caja));
      caja.querySelector('.prac-metro').addEventListener('click', e=> metronomo(e.currentTarget, ej.bpm || 60, ej.compas || 4));
      caja.querySelector('.prac-si').addEventListener('click', ()=>{
        cortar();
        const ya = !!hechos()[id];
        marcar(id); caja.classList.add('listo'); caja.querySelector('.prac-n').textContent = '✓';
        consejo.hidden = false;
        consejo.innerHTML = ya ? '¡Otra vez bien! Repetir es lo que hace que los dedos lo aprendan.'
                               : '¡Muy bien! Repítelo un par de veces más, y cuando te salga sin pensar, súbele un poco al metrónomo.';
        if(window.Logro) Logro.bien(ya ? {chico:true, texto:'¡Bien tocado!'} : {texto:'¡Bien tocado!'});
      });
      caja.querySelector('.prac-no').addEventListener('click', ()=>{
        consejo.hidden = false;
        consejo.innerHTML = (ej.consejo ? ej.consejo + ' ' : '') + 'Escúchalo otra vez y tócalo más lento. Está bien que cueste: así se aprende.';
      });
    });
  }
  window.addEventListener('pagehide', ()=>{ timers.forEach(clearTimeout); if(metro) clearInterval(metro.iv); });
  window.Practica = {montar, cortar};
})();
