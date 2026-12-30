/* Mecharoid — efectos de sonido Web Audio. Licencias: audio/LICENSES.md */
window.createMecharoidAudio = function (width) {
  'use strict';
  const FILES = {"golpe": ["golpe-1.mp3", "golpe-2.mp3", "golpe-3.mp3", "golpe-4.mp3", "golpe-5.mp3", "golpe-6.mp3"], "romper": ["romper-1.mp3", "romper-2.mp3", "romper-3.mp3"], "desgarre": ["desgarre-1.mp3", "desgarre-2.mp3"], "caida": ["caida-1.mp3", "caida-2.mp3"], "aterrizaje": ["aterrizaje-1.mp3", "aterrizaje-2.mp3", "aterrizaje-3.mp3"], "pieza-grande": ["pieza-grande-1.mp3", "pieza-grande-2.mp3"], "combo": ["combo-1.mp3"], "paleta": ["paleta-1.mp3", "paleta-2.mp3", "paleta-3.mp3"], "pared": ["pared-1.mp3", "pared-2.mp3"], "casi": ["casi-1.mp3"], "laser": ["laser-1.mp3", "laser-2.mp3", "laser-3.mp3"], "laser-enemigo": ["laser-enemigo-1.mp3"], "lanzar-bomba": ["lanzar-bomba-1.mp3"], "bomba": ["bomba-1.mp3", "bomba-2.mp3"], "bomba-enemiga": ["bomba-enemiga-1.mp3"], "devolver-bomba": ["devolver-bomba-1.mp3"], "explosion-enemiga": ["explosion-enemiga-1.mp3"], "chispas": ["chispas-1.mp3", "chispas-2.mp3", "chispas-3.mp3"], "trueno": ["trueno-1.mp3", "trueno-2.mp3"], "dano": ["dano-1.mp3"], "vida": ["vida-1.mp3"], "escudo": ["escudo-1.mp3"], "moneda": ["moneda-1.mp3", "moneda-2.mp3"], "mejora": ["mejora-1.mp3"], "tienda": ["tienda-1.mp3"], "victoria": ["victoria-1.mp3"], "fase": ["fase-1.mp3"], "fin": ["fin-1.mp3"], "drone": ["drone-1.mp3"]};
  // prioridad, volumen, intervalo mínimo (ms), máximo de voces, se atenúa con explosiones
  const CFG = {
    golpe:[1,.32,85,3,0], combo:[1,.12,250,1,0], romper:[1,.13,220,2,1],
    desgarre:[2,.27,900,1,1], caida:[1,.18,500,2,1], aterrizaje:[2,.27,140,2,1],
    'pieza-grande':[4,.65,250,2,1], paleta:[2,.30,100,2,0], pared:[1,.15,120,1,0],
    casi:[1,.18,600,1,0], laser:[2,.13,140,2,0], 'laser-enemigo':[2,.22,350,2,0],
    'lanzar-bomba':[2,.30,150,1,0], bomba:[5,.88,150,2,0],
    'explosion-enemiga':[5,.62,180,2,0], 'bomba-enemiga':[1,.20,400,1,0],
    'devolver-bomba':[2,.30,150,1,0], chispas:[0,.12,400,1,1], trueno:[4,.55,1500,1,1],
    dano:[5,.58,180,1,0], vida:[5,.65,200,1,0], escudo:[3,.30,200,1,0],
    moneda:[0,.075,150,1,0], mejora:[3,.30,200,1,0], tienda:[3,.32,150,1,0],
    victoria:[5,.82,1000,1,0], fase:[3,.38,800,1,0], fin:[5,.62,500,1,0],
    drone:[0,.10,4000,1,0]
  };
  const KEY='mecharoid.audio.v1';
  const prefs={enabled:true,effects:65,music:50};
  try {
    const saved=JSON.parse(localStorage.getItem(KEY)||'null');
    if(saved){
      if(typeof saved.enabled==='boolean')prefs.enabled=saved.enabled;
      for(const k of ['effects','music'])if(Number.isFinite(saved[k]))prefs[k]=Math.max(0,Math.min(100,saved[k]));
    }
  } catch(_){}

  let seed=(Date.now()>>>0)||1;
  function rnd(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;}
  const defs=Object.create(null);
  for(const id of Object.keys(CFG)){
    const c=CFG[id];
    defs[id]={id,priority:c[0],vol:c[1],gap:c[2],max:c[3],duck:!!c[4],
      buffers:new Array(FILES[id].length).fill(null),bag:[],last:-1,lastTime:-Infinity};
  }
  let ctx=null,effects=null,music=null,duckBus=null,master=null,limiterOut=null;
  let ambient=null,ambientBuffer=null,ambientWanted=false,blocked=false,loaded=0,failed=0;
  let gesture=false,victory=false,lastExplosion=-Infinity,duckUntil=0;
  const voices=[];
  const MAX_VOICES=12;

  function create(){
    if(ctx)return true;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return false;
    try{
      ctx=new AC();
      const comp=ctx.createDynamicsCompressor();
      comp.threshold.value=-20;comp.knee.value=12;comp.ratio.value=4;
      comp.attack.value=.003;comp.release.value=.22;
      const lim=ctx.createDynamicsCompressor();
      lim.threshold.value=-6;lim.knee.value=0;lim.ratio.value=20;
      lim.attack.value=0;lim.release.value=.12;
      const ceiling=ctx.createWaveShaper();
      const curve=new Float32Array(2048);
      for(let i=0;i<curve.length;i++){
        const x=i/(curve.length-1)*2-1,a=Math.abs(x);
        curve[i]=Math.sign(x)*(a<=.7?a:.7+.2*Math.tanh((a-.7)/.2));
      }
      ceiling.curve=curve;
      master=ctx.createGain();master.gain.value=.8;
      effects=ctx.createGain();music=ctx.createGain();duckBus=ctx.createGain();
      duckBus.connect(effects);
      effects.connect(master);music.connect(master);
      master.connect(comp);comp.connect(lim);lim.connect(ceiling);ceiling.connect(ctx.destination);
      limiterOut=ceiling;
      for(let i=0;i<MAX_VOICES;i++){
        const gain=ctx.createGain(),filter=ctx.createBiquadFilter();
        filter.type='lowpass';filter.frequency.value=18000;filter.Q.value=.5;
        const pan=ctx.createStereoPanner?ctx.createStereoPanner():null;
        gain.connect(filter);
        if(pan){filter.connect(pan);pan.connect(effects);}else filter.connect(effects);
        voices.push({gain,filter,pan,src:null,active:false,priority:0,start:0,end:0,id:'',duck:false});
      }
      apply();
      return true;
    }catch(err){ctx=null;return false;}
  }

  function apply(){
    if(!ctx)return;
    const on=prefs.enabled?1:0;
    effects.gain.setTargetAtTime(on*prefs.effects/100,ctx.currentTime,.015);
    music.gain.setTargetAtTime(on*prefs.music/100,ctx.currentTime,.015);
  }
  function decode(data){
    return new Promise((resolve,reject)=>{
      try{const p=ctx.decodeAudioData(data,resolve,reject);if(p&&p.catch)p.catch(reject);}
      catch(e){reject(e);}
    });
  }
  let loading=null;
  function load(){
    if(loading)return loading;
    if(!create())return Promise.resolve();
    const queue=[];
    for(const id of Object.keys(FILES))FILES[id].forEach((f,i)=>queue.push({id,f,i}));
    queue.push({id:'ambiente',f:'ambiente-noche.mp3',i:0});
    let next=0;
    async function worker(){
      while(next<queue.length){
        const q=queue[next++];
        try{
          const r=await fetch('audio/'+q.f+'?v=154');
          if(!r.ok)throw new Error('audio '+r.status);
          const b=await decode(await r.arrayBuffer());
          if(q.id==='ambiente'){ambientBuffer=b;syncAmbient();}
          else defs[q.id].buffers[q.i]=b;
          loaded++;
        }catch(_){failed++;}
      }
    }
    loading=Promise.all([worker(),worker(),worker(),worker()]);
    return loading;
  }

  function stopVoice(v){
    if(v.src){
      try{v.src.stop();}catch(_){}
      try{v.src.disconnect();}catch(_){}
      v.src=null;
    }
    v.active=false;
  }
  function unlock(){
    if(!prefs.enabled)return;
    try{
      if(!create())return;
      gesture=true;
      if(ctx.state!=='running'){
        const p=ctx.resume();
        if(p&&p.then)p.then(()=>{syncAmbient();}).catch(()=>{});
      }
      if(!unlock.primed){
        const s=ctx.createBufferSource();
        s.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
        s.connect(ctx.destination);s.start(0);
        unlock.primed=true;
      }
      if(!loading)load();
      syncAmbient();
    }catch(_){}
  }
  function gestureHandler(){
    if(ctx&&ctx.state==='running'&&unlock.primed)return;
    unlock();
  }
  for(const type of ['pointerdown','touchend','click','keydown']){
    window.addEventListener(type,gestureHandler,{capture:true,passive:true});
  }

  function syncAmbient(){
    if(!ctx)return;
    const want=ambientWanted&&ambientBuffer&&prefs.enabled&&!document.hidden&&ctx.state==='running';
    try{
      if(want&&!ambient){
        const s=ctx.createBufferSource(),g=ctx.createGain();
        s.buffer=ambientBuffer;s.loop=true;
        g.gain.value=.22;
        s.connect(g);g.connect(duckBus);s.start();
        ambient={s,g};
      }else if(!want&&ambient){
        try{ambient.s.stop();}catch(_){}
        ambient.s.disconnect();ambient.g.disconnect();ambient=null;
      }
    }catch(_){}
  }

  function vary(){return Math.pow(10,(rnd()*4-2)/20);}
  function play(id,x,delay,scale,cutoff){
    if(!prefs.enabled||!ctx||ctx.state!=='running'||prefs.effects<=0||document.hidden)return false;
    if(blocked&&id!=='tienda'&&id!=='mejora'&&id!=='fin')return false;
    const d=defs[id];if(!d)return false;
    try{
      const now=performance.now();
      if(now-d.lastTime<Math.max(85,d.gap))return false;
      const n=d.buffers.length;
      if(n>1&&!d.bag.length){
        for(let i=0;i<n;i++)d.bag.push(i);
        for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));const t=d.bag[i];d.bag[i]=d.bag[j];d.bag[j]=t;}
        if(d.bag[n-1]===d.last){const j=Math.floor(rnd()*(n-1));const t=d.bag[j];d.bag[j]=d.bag[n-1];d.bag[n-1]=t;}
      }
      let index=n===1?0:d.bag[d.bag.length-1];
      let buf=d.buffers[index];
      if(!buf)return false;

      const t=ctx.currentTime;
      let free=null,same=0,oldestSame=null,victim=null;
      for(let i=0;i<voices.length;i++){
        const v=voices[i];
        if(v.active&&v.end<=t)stopVoice(v);
        if(!v.active){if(!free)free=v;continue;}
        if(v.id===id){same++;if(!oldestSame||v.start<oldestSame.start)oldestSame=v;}
        if(!victim||v.priority<victim.priority||(v.priority===victim.priority&&v.start<victim.start))victim=v;
      }
      let v=free;
      if(same>=d.max){
        // Los efectos frecuentes no desplazan sonidos importantes.
        if(d.priority<=2)return false;
        v=oldestSame;
      }else if(!v){
        if(!victim||victim.priority>d.priority||(victim.priority===d.priority&&d.priority<4))return false;
        v=victim;
      }
      if(v.active)stopVoice(v);

      if(n>1)d.bag.pop();
      d.last=index;d.lastTime=now;
      const rate=.92+rnd()*.16;
      const start=t+Math.max(0,delay||0);
      const s=ctx.createBufferSource();s.buffer=buf;s.playbackRate.value=rate;
      v.gain.gain.cancelScheduledValues(t);
      v.gain.gain.setValueAtTime(d.vol*vary()*(scale==null?1:scale),t);
      v.filter.frequency.cancelScheduledValues(t);
      v.filter.frequency.setValueAtTime(Math.min(cutoff||18000,ctx.sampleRate*.45),t);
      const out=v.pan||v.filter,bus=d.duck?duckBus:effects;
      if(v.bus!==bus){out.disconnect();out.connect(bus);v.bus=bus;}
      if(v.pan){
        v.pan.pan.value=Number.isFinite(x)?Math.max(-1,Math.min(1,(x/(width()||1))*2-1))*.35:0;
      }
      s.connect(v.gain);
      v.src=s;v.active=true;v.id=id;v.priority=d.priority;v.start=start;
      v.end=start+buf.duration/rate+.02;
      s.start(start);
      if(id==='bomba'||id==='explosion-enemiga'||id==='victoria')duck(start);
      return true;
    }catch(_){return false;}
  }
  function duck(start){
    const p=duckBus.gain,t=ctx.currentTime;
    const current=p.value;
    p.cancelScheduledValues(t);
    p.setValueAtTime(current,t);
    if(start>t+.001){
      if(start<=duckUntil)p.setValueAtTime(.38,t+.001);
      p.linearRampToValueAtTime(.38,start+.03);
    }else p.linearRampToValueAtTime(.38,t+.03);
    const until=Math.max(duckUntil,start+.75);
    duckUntil=until;
    p.setValueAtTime(.38,until);
    p.linearRampToValueAtTime(1,until+.55);
  }
  function clear(){
    if(!ctx)return;
    for(let i=0;i<voices.length;i++)stopVoice(voices[i]);
    const t=ctx.currentTime;
    duckBus.gain.cancelScheduledValues(t);duckBus.gain.setValueAtTime(1,t);duckUntil=0;
    for(const id in defs)defs[id].lastTime=-Infinity;
    lastExplosion=-Infinity;
  }
  function explosion(kind,x,y,px,py,scale,maxDist){
    if(!prefs.enabled||!ctx||ctx.state!=='running'||blocked)return false;
    const now=performance.now();
    if(now-lastExplosion<150)return false;
    const w=width()||1;
    const dist=Number.isFinite(x)&&Number.isFinite(y)&&Number.isFinite(px)&&Number.isFinite(py)
      ?Math.max(0,Math.min(1,Math.hypot(x-px,y-py)/(maxDist||w*1.8))):.5;
    const id=kind==='enemy'?'explosion-enemiga':'bomba';
    const ok=play(id,x,.15+.15*dist,(1-.35*dist)*(scale==null?1:scale),16000-13500*dist);
    if(ok)lastExplosion=now;
    return ok;
  }

  const toggle=document.getElementById('optSoundStub');
  const fx=document.getElementById('optSoundEffects');
  const mu=document.getElementById('optSoundMusic');
  const fxOut=document.getElementById('optSoundEffectsValue');
  const muOut=document.getElementById('optSoundMusicValue');
  function render(){
    if(toggle)toggle.checked=prefs.enabled;
    if(fx){fx.value=String(prefs.effects);fx.disabled=!prefs.enabled;}
    if(mu){mu.value=String(prefs.music);mu.disabled=!prefs.enabled;}
    if(fxOut)fxOut.textContent=prefs.effects+'%';
    if(muOut)muOut.textContent=prefs.music+'%';
  }
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(_){}
    render();apply();syncAmbient();
  }
  if(toggle)toggle.addEventListener('change',()=>{
    prefs.enabled=toggle.checked;
    if(!prefs.enabled)clear();
    save();
    if(prefs.enabled)unlock();
  });
  if(fx)fx.addEventListener('input',()=>{prefs.effects=Number(fx.value);save();});
  if(mu)mu.addEventListener('input',()=>{prefs.music=Number(mu.value);save();});
  render();

  window.addEventListener('mecharoid:purchase',()=>play('tienda'));

  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)clear();
    syncAmbient();
    if(!document.hidden&&ctx&&gesture&&prefs.enabled&&ctx.state!=='running'){
      const p=ctx.resume();if(p&&p.then)p.then(syncAmbient).catch(()=>{});
    }
  });

  return {
    play,explosion,clear,load,
    reset(night){clear();blocked=false;victory=false;ambientWanted=!!night;syncAmbient();},
    ambience(on){ambientWanted=!!on;syncAmbient();},
    title(){clear();blocked=false;ambientWanted=false;syncAmbient();},
    thunder(x){return play('trueno',x,.8+rnd());},
    gameOver(){clear();blocked=true;play('fin');},
    win(x,scaleDelay){
      if(victory)return;
      victory=true;
      return play('victoria',x,scaleDelay==null?.2:scaleDelay);
    },
    get blocked(){return blocked;},
    status(){return {loaded,failed,state:ctx&&ctx.state,active:voices.filter(v=>v.active&&v.end>(ctx?ctx.currentTime:0)).length,
      ambient:!!ambient,prefs:{...prefs},voices:voices.filter(v=>v.active).map(v=>({id:v.id,start:v.start,end:v.end,priority:v.priority}))};}
  };
};
