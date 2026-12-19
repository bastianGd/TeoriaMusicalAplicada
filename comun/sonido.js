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
     percutida (struck) y se sintetiza aparte, en piano(). La guitarra imita cuerdas de acero tocadas con púa
     (provisorio: acero o nailon sigue sin decidir): ataque seco y brillante,
     el filtro del punto donde se pulsa, la resonancia de la caja y una cola
     larga que sigue brillando.
       pulsar:   dónde se pulsa la cuerda con la púa, en fracción de la cuerda
       ruidoPua: cuánto ruido de púa se suma al pulsar
       presencia: realce de agudos (Hz y dB), el brillo de la cuerda de acero
       graveBus: realce de graves del bus, en dB                               */
  const TIMBRE = {
    bajo:     {kBucle:15, maxBucle:3200,  kExc:3.6, maxExc:1500, perd:0.9994, cuerpo:190, cuerpoG:2,   techo:2600, techoBus:2600, graveBus:2},
    guitarra: {kBucle:120, maxBucle:16000, kExc:0,  maxExc:0,   perd:0.9988, cuerpo:210, cuerpoG:3,   techo:7500, techoBus:8000, graveBus:0,
               pulsar:0.05, ruidoPua:0.8, presencia:2800, presenciaG:8},
    tecla:    {piano:true, cuerpo:500, cuerpoG:1.5, techo:9000, techoBus:9000, graveBus:0},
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
  /* Piano. Ya no sale del modelo de cuerda pulsada, que hacía que el
     teclado sonara a guitarra: se construye sumando los parciales de una
     cuerda de piano, cada uno con su propia caída. Lo que lo distingue:
     - armónicos «estirados» (inharmonicidad): por la rigidez del alambre de
       acero grueso, el parcial n suena un poco más agudo que n veces la
       fundamental. La fundamental queda exacta;
     - el martillo golpea a 1/8 de la cuerda, así que el parcial 8 casi no suena;
     - los parciales agudos se apagan mucho antes que los graves, y el volumen
       cae en dos tramos: un golpe inicial que baja rápido y una cola larga;
     - un golpe sordo y muy corto del martillo al empezar.
     Es un solo sonido por nota: los parciales son los de esa misma cuerda,
     no una segunda nota que refuerce el grave.                               */
  function piano(midi, dur){
    const a=ac(), sr=a.sampleRate, f0=freq(midi);
    const len=Math.ceil(sr*dur), buf=a.createBuffer(1,len,sr), y=buf.getChannelData(0);
    const B = 0.00018 * Math.pow(2, (midi-60)/14);          // más rígida hacia el agudo
    const graves = Math.max(0, Math.min(1, (72-midi)/36));   // 1 en el grave, 0 en el agudo
    const tLargo = 1.2 + 4.5*graves, tCorto = 0.10 + 0.25*graves;
    const N = Math.min(40, Math.floor(9000/f0));
    const sp = Math.sin(Math.PI/8);
    for(let n=1;n<=N;n++){
      const fn = n*f0*Math.sqrt(1+B*n*n)/Math.sqrt(1+B);
      if(fn > sr*0.45) break;
      let amp = Math.pow(n, -0.85) * Math.abs(Math.sin(Math.PI*n/8))/sp;
      if(n===1) amp *= 1.35;
      const k1 = 1/(tCorto/(1+0.35*(n-1))), k2 = 1/(tLargo/(1+0.22*(n-1)));
      const w = 2*Math.PI*fn/sr, c=Math.cos(w), s0=Math.sin(w);
      let re=Math.cos(Math.random()*6.283), im=Math.sin(Math.random()*6.283);
      const d1=Math.exp(-k1/sr), d2=Math.exp(-k2/sr);
      let e1=0.65*amp, e2=0.35*amp;
      for(let i=0;i<len;i++){
        y[i] += re*(e1+e2);
        const r2 = re*c - im*s0; im = re*s0 + im*c; re = r2;
        e1*=d1; e2*=d2;
        if(e1+e2 < 1e-6) break;
      }
    }
    /* ataque: 3 ms, y golpe sordo del martillo (ruido grave de 25 ms) */
    const at=Math.round(sr*0.003);
    for(let i=0;i<at;i++) y[i]*=i/at;
    let lp=0; const kl=Math.exp(-2*Math.PI*900/sr), golpeN=Math.round(sr*0.025);
    for(let i=0;i<golpeN;i++){ lp=kl*lp+(1-kl)*(Math.random()*2-1); y[i]+=lp*0.9*Math.pow(1-i/golpeN,2); }
    let mx=0; for(let i=0;i<len;i++) if(Math.abs(y[i])>mx) mx=Math.abs(y[i]);
    if(mx>0){ const k=0.92/mx; for(let i=0;i<len;i++) y[i]*=k; }
    return buf;
  }
  function toca(midi, delay=0, dur=1.4, vol=.45, tipo=timbre){
    if(!api.activo) return;
    const a=ac(), t0=a.currentTime+delay, src=a.createBufferSource();
    const T=TIMBRE[tipo]||TIMBRE.bajo;
    src.buffer = T.piano ? piano(midi, Math.max(dur,1.2)) : cuerda(midi, Math.max(dur,1.2), tipo);
    const fu=a.createBiquadFilter(); fu.type='peaking'; fu.frequency.value=freq(midi); fu.Q.value=1.2; fu.gain.value=3;
    const cu=a.createBiquadFilter(); cu.type='peaking'; cu.frequency.value=T.cuerpo; cu.Q.value=1.1; cu.gain.value=T.cuerpoG;
    const tn=a.createBiquadFilter(); tn.type='lowpass'; tn.frequency.value=T.techo; tn.Q.value=.6;
    const pr=a.createBiquadFilter(); pr.type='peaking'; pr.frequency.value=T.presencia||3000; pr.Q.value=.8; pr.gain.value=T.presenciaG||0;
    const g=a.createGain();
    g.gain.setValueAtTime(vol,t0);
    g.gain.setValueAtTime(vol,t0+dur*.8);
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
  /* Cuerda ideal: suma de parciales senoidales con frecuencias exactas (en Hz),
     sin temperamento. Sirve para el módulo de la serie armónica.
     parciales: lista de [hz, amplitud]. */
  function parciales(lista, delay=0, dur=2, vol=.3){
    if(!api.activo) return;
    const a = ac(), t0 = a.currentTime + delay, g = a.createGain();
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .015);
    g.gain.setTargetAtTime(vol * .55, t0 + .05, .4);
    g.gain.setValueAtTime(vol * .5, t0 + dur * .85); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
    g.connect(a.destination);
    lista.forEach(([hz, amp])=>{
      if(hz > a.sampleRate / 2.2) return;
      const o = a.createOscillator(), og = a.createGain();
      o.type = 'sine'; o.frequency.value = hz; og.gain.value = amp;
      o.connect(og); og.connect(g); o.start(t0); o.stop(t0 + dur + .05);
      registrar(o, g);
    });
  }
  /* Retraso entre programar un sonido y oírlo (parlante, Bluetooth…), en
     segundos, si el navegador lo informa. Lo usan las prácticas de ritmo para
     comparar los toques del alumno con lo que de verdad escuchó. */
  function latencia(){ return actx ? (actx.outputLatency || 0) + (actx.baseLatency || 0) : 0; }
  function configurar(instrumento){ timbre = DE_INSTRUMENTO[instrumento] || 'bajo'; }

  /* Al salir de la página (cambiar de lección) se corta lo que suena. */
  window.addEventListener('pagehide', pararTodo);

  const api = {activo:true, configurar, latencia, toca, golpe, ruido, parciales, pararTodo, freq, cuerda, piano, TIMBRE, DE_INSTRUMENTO};
  window.Sonido = api;
})();
