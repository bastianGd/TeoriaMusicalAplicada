/* Sonido compartido por todas las lecciones.
   Modelo físico de cuerda (Karplus–Strong) con la Web Audio API: no se usa
   ningún archivo de audio. Un único registro de lo que está sonando permite
   cortarlo todo (con un desvanecido de unos 12 ms) antes de lanzar algo nuevo,
   de modo que nunca se superponen dos reproducciones.

   Uso:
     Sonido.configurar(instrumento)   // 'bajo' | 'guitarra' | 'teclado'
     Sonido.toca(midi, retraso, duracion, volumen[, timbre])
     Sonido.golpe(retraso, 'acento' | 'pulso' | 'figura')   // metrónomo
     Sonido.ruido(retraso, duracion, volumen)
     Sonido.pararTodo()
     Sonido.activo = false            // interruptor de sonido */
(function(){
  /* Un timbre por instrumento. Bajo y guitarra son cuerda pulsada (plucked):
     se excitan con ruido suave y se apagan despacio. El piano es cuerda
     percutida (struck): un martillo golpea la cuerda en un punto, lo que da un
     ataque brillante con muchos armónicos, una caída rápida del brillo y una
     cola más corta. La guitarra imita cuerdas de acero tocadas con púa
     (provisorio: acero o nailon sigue sin decidir): ataque seco y brillante,
     el filtro del punto donde se pulsa, la resonancia de la caja y una cola
     larga que sigue brillando.
       pulsar:   dónde se pulsa la cuerda con la púa, en fracción de la cuerda
       ruidoPua: cuánto ruido de púa se suma al pulsar
       martillo: ancho del golpe, en fracción del periodo (0 = ruido pulsado)
       punto:    dónde golpea, en fracción de la cuerda (0 = sin filtro de punto)
       puntoG:   cuánto se apagan los armónicos de ese punto (1 = del todo)
       caida:    cuánto baja el volumen en el primer tramo (piano: dos tramos)
       presencia: realce de agudos (Hz y dB), el brillo de la cuerda de acero
       graveBus: realce de graves del bus, en dB                               */
  const TIMBRE = {
    bajo:     {kBucle:15, maxBucle:3200,  kExc:3.6, maxExc:1500, perd:0.9994, cuerpo:190, cuerpoG:2,   techo:2600, techoBus:2600, graveBus:2},
    guitarra: {kBucle:120, maxBucle:16000, kExc:0,  maxExc:0,   perd:0.9988, cuerpo:210, cuerpoG:3,   techo:7500, techoBus:8000, graveBus:0,
               pulsar:0.05, ruidoPua:0.8, presencia:2800, presenciaG:8},
    tecla:    {kBucle:40, maxBucle:11000, kExc:0,   maxExc:0,    perd:0.9972, cuerpo:900, cuerpoG:2,   techo:9000, techoBus:9000, graveBus:0,
               martillo:0.14, punto:1/8, puntoG:0.4, caida:0.38, tauCaida:0.22},
  };
  const DE_INSTRUMENTO = {bajo:'bajo', guitarra:'guitarra', teclado:'tecla'};

  let actx = null, timbre = 'bajo';
  const buses = {};               // un bus por timbre: cada uno con su propio techo de agudos
  let vivos = [];

  /* iPhone y iPad: con el interruptor lateral en silencio, Safari calla la
     Web Audio API. Se avisa al sistema de que la página es de reproducción
     (audioSession, Safari 16.4 o superior) y, como respaldo para versiones
     anteriores, se reproduce en bucle un audio mudo de un elemento <audio>,
     que sí se considera reproducción multimedia. Debe ocurrir en un gesto del
     usuario, por eso se llama desde ac(), que se invoca al tocar una nota. */
  let sesionLista = false;
  function sesionDeReproduccion(){
    if(sesionLista) return;
    sesionLista = true;
    try{ if(navigator.audioSession) navigator.audioSession.type = 'playback'; }catch(e){}
    try{
      const n = 800, b = new Uint8Array(44 + n);               // WAV mudo, 8 bits, 8 kHz
      const w = (o,t)=>{ for(let i=0;i<t.length;i++) b[o+i]=t.charCodeAt(i); };
      const d = new DataView(b.buffer);
      w(0,'RIFF'); d.setUint32(4,36+n,true); w(8,'WAVEfmt ');
      d.setUint32(16,16,true); d.setUint16(20,1,true); d.setUint16(22,1,true);
      d.setUint32(24,8000,true); d.setUint32(28,8000,true); d.setUint16(32,1,true); d.setUint16(34,8,true);
      w(36,'data'); d.setUint32(40,n,true); b.fill(128,44);
      const url = URL.createObjectURL(new Blob([b],{type:'audio/wav'}));
      const el = document.createElement('audio');
      el.src = url; el.loop = true; el.setAttribute('playsinline','');
      el.volume = 0.01; el.preload = 'auto';
      const pr = el.play(); if(pr && pr.catch) pr.catch(()=>{ sesionLista = false; });
    }catch(e){}
  }
  function ac(){
    sesionDeReproduccion();
    if(!actx) actx = new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==='suspended') actx.resume();
    return actx;
  }
  function freq(m){ return 440*Math.pow(2,(m-69)/12); }
  function registrar(nodo, gain){ vivos.push({nodo,gain}); if(vivos.length>160) vivos=vivos.slice(-160); }
  function pararTodo(){
    if(!actx) return;
    const t = actx.currentTime;
    vivos.forEach(({nodo,gain})=>{
      try{ gain.gain.cancelScheduledValues(t); }catch(e){}
      try{ gain.gain.setTargetAtTime(0, t, .012); }catch(e){}
      try{ nodo.stop(t + .07); }catch(e){}
    });
    vivos = [];
  }
  function bus(tipo=timbre){
    const a = ac();
    if(buses[tipo]) return buses[tipo];
    const T = TIMBRE[tipo] || TIMBRE.bajo;
    const sh = a.createWaveShaper(), c = new Float32Array(1024);
    for(let i=0;i<1024;i++){ const x=(i/1023)*2-1; c[i]=Math.tanh(x*1.12)/Math.tanh(1.12); }
    sh.curve=c; sh.oversample='2x';
    const hp=a.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=34; hp.Q.value=.7;
    const bd=a.createBiquadFilter(); bd.type='peaking'; bd.frequency.value=190; bd.Q.value=1.1; bd.gain.value=T.graveBus;
    const tn=a.createBiquadFilter(); tn.type='lowpass'; tn.frequency.value=T.techoBus; tn.Q.value=.6;
    const out=a.createGain(); out.gain.value=.85;
    sh.connect(hp); hp.connect(bd); bd.connect(tn); tn.connect(out); out.connect(a.destination);
    buses[tipo] = sh; return sh;
  }
  function cuerda(midi, dur, tipo){
    const T=TIMBRE[tipo]||TIMBRE.bajo;
    const a=ac(), sr=a.sampleRate, f=freq(midi);
    const fcB=Math.min(T.maxBucle, T.kBucle*f), b=Math.exp(-2*Math.PI*fcB/sr);
    const P=Math.max(4, sr/f - b/(1-b)), N=Math.floor(P), frac=P-N;
    const len=Math.ceil(sr*dur), buf=a.createBuffer(1,len,sr), y=buf.getChannelData(0);
    const exc=N+2;
    if(T.pulsar){
      /* Cuerda pulsada con púa: la cuerda arranca con forma de triángulo, con
         el vértice donde se pulsa (cerca del puente). Esa forma ya trae una
         fundamental fuerte y armónicos que bajan de a poco; se apaga sola el
         armónico de ese punto. Un poco de ruido imita el roce de la púa. */
      const p=T.pulsar, rz=T.ruidoPua||0;
      let suma=0;
      for(let i=0;i<exc;i++){
        const x=(i%N)/N, tri = x<p ? x/p : (1-x)/(1-p);
        y[i] = tri + rz*(Math.random()*2-1); suma+=y[i];
      }
      const media=suma/exc; for(let i=0;i<exc;i++) y[i]-=media;
    }else if(T.martillo){
      /* Golpe de martillo: un pulso corto (medio coseno) con un poco de ruido.
         Después se resta una copia desplazada (filtro de punto de golpe): al
         golpear a 1/8 de la cuerda se apagan los armónicos 8, 16, 24... */
      const w=Math.max(4, Math.round(N*T.martillo));
      for(let i=0;i<exc;i++){
        const p = i<w ? 0.5-0.5*Math.cos(2*Math.PI*i/w) : 0;
        y[i] = p + 0.06*(Math.random()*2-1)*(i<w*2?1:0);
      }
      if(T.punto){
        const d=Math.max(1, Math.round(N*T.punto)), x=y.slice(0,exc);
        const gp=T.puntoG==null?1:T.puntoG;
        for(let i=0;i<exc;i++) y[i] = x[i] - gp*(i>=d ? x[i-d] : 0);
      }
      let suma=0; for(let i=0;i<exc;i++) suma+=y[i];
      const media=suma/exc; for(let i=0;i<exc;i++) y[i]-=media;
    }else{
      const fcE=Math.min(T.maxExc, Math.max(110, T.kExc*f)), ae=Math.exp(-2*Math.PI*fcE/sr);
      let n1=0, suma=0;
      for(let i=0;i<exc;i++){ n1=ae*n1+(1-ae)*(Math.random()*2-1); y[i]=n1; suma+=n1; }
      const media=suma/exc;
      for(let i=0;i<exc;i++){ y[i]=(y[i]-media)*(0.5-0.5*Math.cos(2*Math.PI*i/Math.max(1,exc-1))); }
    }
    const perd=T.perd-Math.min(0.0018,f/150000);
    let s=0;
    for(let i=exc;i<len;i++){ const x0=y[i-N], x1=y[i-N-1]; s=b*s+(1-b)*(x0+frac*(x1-x0)); y[i]=perd*s; }
    let mx=0; for(let i=0;i<len;i++) if(Math.abs(y[i])>mx) mx=Math.abs(y[i]);
    if(mx>0){ const k=0.92/mx; for(let i=0;i<len;i++) y[i]*=k; }
    return buf;
  }
  function toca(midi, delay=0, dur=1.4, vol=.45, tipo=timbre){
    if(!api.activo) return;
    const a=ac(), t0=a.currentTime+delay, src=a.createBufferSource();
    src.buffer=cuerda(midi, Math.max(dur,1.2), tipo);
    const T=TIMBRE[tipo]||TIMBRE.bajo;
    const fu=a.createBiquadFilter(); fu.type='peaking'; fu.frequency.value=freq(midi); fu.Q.value=1.2; fu.gain.value=3;
    const cu=a.createBiquadFilter(); cu.type='peaking'; cu.frequency.value=T.cuerpo; cu.Q.value=1.1; cu.gain.value=T.cuerpoG;
    const tn=a.createBiquadFilter(); tn.type='lowpass'; tn.frequency.value=T.techo; tn.Q.value=.6;
    const pr=a.createBiquadFilter(); pr.type='peaking'; pr.frequency.value=T.presencia||3000; pr.Q.value=.8; pr.gain.value=T.presenciaG||0;
    const g=a.createGain();
    g.gain.setValueAtTime(vol,t0);
    if(T.caida){
      /* Piano: el volumen cae rápido justo después del golpe y luego queda
         una cola más suave, que es lo que más lo distingue de una cuerda pulsada. */
      g.gain.setTargetAtTime(vol*T.caida, t0+.02, T.tauCaida);
      const tq=Math.max(.03, dur*.8);
      g.gain.setValueAtTime(vol*T.caida + vol*(1-T.caida)*Math.exp(-(tq-.02)/T.tauCaida), t0+tq);
    }else{
      g.gain.setValueAtTime(vol,t0+dur*.8);
    }
    g.gain.exponentialRampToValueAtTime(.0008,t0+dur);
    src.connect(fu); fu.connect(cu); cu.connect(pr); pr.connect(tn); tn.connect(g); g.connect(bus(tipo));
    src.start(t0); src.stop(t0+dur+.1);
    registrar(src, g);
  }
  /* Percusión sin altura, para el metrónomo y el ritmo: un golpe corto de
     ruido filtrado. 'acento' marca el tiempo 1, 'pulso' los demás tiempos y
     'figura' el ataque de cada figura. */
  const PERC = {
    pulso: {f: 850, q:2.2, g:.10, d:.040},
    acento:{f:1550, q:2.0, g:.22, d:.055},
    figura:{f:2600, q:1.4, g:.15, d:.030},
  };
  function golpe(delay=0, tipo='pulso', vol=1){
    if(!api.activo) return;
    const a = ac(), t0 = a.currentTime + delay, cfg = PERC[tipo] || PERC.pulso;
    const len = Math.ceil(a.sampleRate*cfg.d);
    const buf = a.createBuffer(1, len, a.sampleRate), y = buf.getChannelData(0);
    for(let i=0;i<len;i++) y[i] = (Math.random()*2-1) * Math.pow(1 - i/len, 2.5);
    const src = a.createBufferSource(); src.buffer = buf;
    const bp = a.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=cfg.f; bp.Q.value=cfg.q;
    const g = a.createGain(); g.gain.value = cfg.g * vol;
    src.connect(bp); bp.connect(g); g.connect(a.destination);
    src.start(t0); src.stop(t0 + cfg.d + .05);
    registrar(src, g);
  }
  /* Ruido: muchas frecuencias a la vez, sin ninguna que domine. Sirve para
     comparar con un sonido de altura definida. */
  function ruido(delay=0, dur=1, vol=.3){
    if(!api.activo) return;
    const a = ac(), t0 = a.currentTime + delay, len = Math.ceil(a.sampleRate*dur);
    const buf = a.createBuffer(1, len, a.sampleRate), y = buf.getChannelData(0);
    for(let i=0;i<len;i++) y[i] = Math.random()*2-1;
    const src = a.createBufferSource(); src.buffer = buf;
    const lp = a.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=5000; lp.Q.value=.5;
    const g = a.createGain();
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0+.01);
    g.gain.setValueAtTime(vol, t0+dur*.7); g.gain.exponentialRampToValueAtTime(.0008, t0+dur);
    src.connect(lp); lp.connect(g); g.connect(a.destination);
    src.start(t0); src.stop(t0+dur+.05);
    registrar(src, g);
  }
  function configurar(instrumento){ timbre = DE_INSTRUMENTO[instrumento] || 'bajo'; }

  /* Al salir de la página (cambiar de lección) se corta lo que suena. */
  window.addEventListener('pagehide', pararTodo);

  const api = {activo:true, configurar, toca, golpe, ruido, pararTodo, freq, cuerda, TIMBRE, DE_INSTRUMENTO};
  window.Sonido = api;
})();
