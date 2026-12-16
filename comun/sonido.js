/* Sonido compartido por todas las lecciones.
   Modelo físico de cuerda (Karplus–Strong) con la Web Audio API: no se usa
   ningún archivo de audio. Un único registro de lo que está sonando permite
   cortarlo todo (con un desvanecido de unos 12 ms) antes de lanzar algo nuevo,
   de modo que nunca se superponen dos reproducciones.

   Uso:
     Sonido.configurar(instrumento)   // 'bajo' | 'guitarra' | 'teclado'
     Sonido.toca(midi, retraso, duracion, volumen)
     Sonido.pararTodo()
     Sonido.activo = false            // interruptor de sonido */
(function(){
  /* Un timbre por instrumento. Bajo y guitarra son cuerda pulsada (plucked);
     el piano es cuerda percutida (struck), que arranca con más armónicos y se
     apaga antes. La guitarra es provisoria: acero o nailon sigue sin decidir. */
  const TIMBRE = {
    bajo:     {kBucle:15, maxBucle:3200, kExc:3.6, maxExc:1500, perd:0.9994, cuerpo:190, cuerpoG:2,   techo:2600, techoBus:2600},
    guitarra: {kBucle:20, maxBucle:4400, kExc:5,   maxExc:2600, perd:0.9990, cuerpo:240, cuerpoG:1.5, techo:4200, techoBus:4000},
    tecla:    {kBucle:26, maxBucle:5200, kExc:7.5, maxExc:3600, perd:0.9986, cuerpo:420, cuerpoG:1.5, techo:4800, techoBus:2600},
  };
  const DE_INSTRUMENTO = {bajo:'bajo', guitarra:'guitarra', teclado:'tecla'};

  let actx = null, masterBus = null, timbre = 'bajo';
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
  function bus(){
    const a = ac();
    if(masterBus) return masterBus;
    const sh = a.createWaveShaper(), c = new Float32Array(1024);
    for(let i=0;i<1024;i++){ const x=(i/1023)*2-1; c[i]=Math.tanh(x*1.12)/Math.tanh(1.12); }
    sh.curve=c; sh.oversample='2x';
    const hp=a.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=34; hp.Q.value=.7;
    const bd=a.createBiquadFilter(); bd.type='peaking'; bd.frequency.value=190; bd.Q.value=1.1; bd.gain.value=2;
    const tn=a.createBiquadFilter(); tn.type='lowpass'; tn.frequency.value=TIMBRE[timbre].techoBus; tn.Q.value=.6;
    const out=a.createGain(); out.gain.value=.85;
    sh.connect(hp); hp.connect(bd); bd.connect(tn); tn.connect(out); out.connect(a.destination);
    masterBus = sh; return masterBus;
  }
  function cuerda(midi, dur, tipo){
    const T=TIMBRE[tipo]||TIMBRE.bajo;
    const a=ac(), sr=a.sampleRate, f=freq(midi);
    const fcB=Math.min(T.maxBucle, T.kBucle*f), b=Math.exp(-2*Math.PI*fcB/sr);
    const P=Math.max(4, sr/f - b/(1-b)), N=Math.floor(P), frac=P-N;
    const len=Math.ceil(sr*dur), buf=a.createBuffer(1,len,sr), y=buf.getChannelData(0);
    const exc=N+2, fcE=Math.min(T.maxExc, Math.max(110, T.kExc*f)), ae=Math.exp(-2*Math.PI*fcE/sr);
    let n1=0, suma=0;
    for(let i=0;i<exc;i++){ n1=ae*n1+(1-ae)*(Math.random()*2-1); y[i]=n1; suma+=n1; }
    const media=suma/exc;
    for(let i=0;i<exc;i++){ y[i]=(y[i]-media)*(0.5-0.5*Math.cos(2*Math.PI*i/Math.max(1,exc-1))); }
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
    const g=a.createGain();
    g.gain.setValueAtTime(vol,t0);
    g.gain.setValueAtTime(vol,t0+dur*.8);
    g.gain.exponentialRampToValueAtTime(.0008,t0+dur);
    src.connect(fu); fu.connect(cu); cu.connect(tn); tn.connect(g); g.connect(bus());
    src.start(t0); src.stop(t0+dur+.1);
    registrar(src, g);
  }
  function configurar(instrumento){ timbre = DE_INSTRUMENTO[instrumento] || 'bajo'; }

  /* Al salir de la página (cambiar de lección) se corta lo que suena. */
  window.addEventListener('pagehide', pararTodo);

  const api = {activo:true, configurar, toca, pararTodo, freq, cuerda, TIMBRE};
  window.Sonido = api;
})();
