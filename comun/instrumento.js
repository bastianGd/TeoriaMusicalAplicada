/* Instrumento elegido por el alumno (R0).
   Se guarda en el navegador (localStorage) para que todas las páginas del
   curso lo lean. Si el navegador no deja guardar (modo privado estricto,
   archivos abiertos sin servidor en algunos navegadores), se pasa en la
   dirección de la página como ?instrumento=bajo, y así no se pierde. */
(function(){
  const CLAVE = 'tma.instrumento';
  const LISTA = {
    guitarra: {id:'guitarra', nombre:'Guitarra', articulo:'la guitarra'},
    bajo:     {id:'bajo',     nombre:'Bajo',     articulo:'el bajo'},
    teclado:  {id:'teclado',  nombre:'Teclado',  articulo:'el teclado'},
  };
  const valido = v => Object.prototype.hasOwnProperty.call(LISTA, v);

  function deUrl(){
    try{ const v = new URLSearchParams(location.search).get('instrumento'); return valido(v) ? v : null; }
    catch(e){ return null; }
  }
  function get(){
    const u = deUrl();
    if(u) return u;
    try{ const v = localStorage.getItem(CLAVE); return valido(v) ? v : null; }
    catch(e){ return null; }
  }
  /* Devuelve true si quedó guardado en el navegador. */
  function set(v){
    if(!valido(v)) return false;
    try{ localStorage.setItem(CLAVE, v); return localStorage.getItem(CLAVE) === v; }
    catch(e){ return false; }
  }
  /* Solo se aceptan rutas internas del curso, nunca otra web. */
  function rutaSegura(r){ return typeof r === 'string' && /^[\w\-\/]+\.html$/.test(r) && !r.startsWith('/') && !r.includes('..') ? r : null; }

  /* Para usar desde una página de módulo: si no hay instrumento, lleva a la
     pantalla de elección y vuelve aquí después. */
  function exigir(raiz, aquiDesdeRaiz){
    const v = get();
    if(v) return v;
    location.replace(raiz + 'index.html?volver=' + encodeURIComponent(aquiDesdeRaiz));
    return null;
  }
  function enlaceCambiar(raiz, aquiDesdeRaiz){
    return raiz + 'index.html?volver=' + encodeURIComponent(aquiDesdeRaiz);
  }

  window.Instrumento = {CLAVE, LISTA, valido, get, set, rutaSegura, exigir, enlaceCambiar};
})();
