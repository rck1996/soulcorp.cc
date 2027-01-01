/* A silent living diorama, composited from original Blender assets.
 * No video autoplay, network requests until visible, or third-party animation runtime. */
(() => {
  const stage=document.querySelector('.room-stage'),button=document.querySelector('.room-motion');
  if(!stage||!button)return;
  const canvas=stage.querySelector('.room-life'),ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const W=1600,H=1480;
  let paused=reduced.matches, visible=false, booted=false, loading=null, meta=null, atlases=[], paintMode=null, activeMode=null, raf=0, last=0, accumulator=0, elapsed=0, phaseTime=0, phaseIndex=0, phases=[], resizeDirty=true;
  const loaded=new Map(),loadingModes=new Map();
  let shade=0;
  const image=src=>new Promise((resolve,reject)=>{const im=new Image();im.decoding='async';im.onload=()=>resolve(im);im.onerror=reject;im.src=src;});
  function loadMode(mode){
    if(loaded.has(mode))return Promise.resolve(loaded.get(mode));
    if(loadingModes.has(mode))return loadingModes.get(mode);
    const a=meta.modes[mode];if(!a)return Promise.reject(new Error('unknown mode'));
    const motion=a.cloth?Promise.all(a.cloth.sheets.map(image)).catch(()=>null):Promise.resolve(null);
    const shadow=a.shadow?image(a.shadow.src).catch(()=>null):Promise.resolve(null);
    const session=a.session?Promise.all(a.session.sheets.map(image)).catch(()=>null):Promise.resolve(null);
    const task=Promise.all([image(a.background),image(a.curtain),motion,shadow,session]).then(([bg,curtain,sheets,shadowSheet,sessionSheets])=>{const b={bg,curtain,pieces:a.pieces,cloth:sheets?{...a.cloth,sheets}:null,shadow:shadowSheet?{...a.shadow,sheet:shadowSheet}:null,session:sessionSheets?{...a.session,sheets:sessionSheets}:null};loaded.set(mode,b);loadingModes.delete(mode);return b;},e=>{loadingModes.delete(mode);throw e;});
    loadingModes.set(mode,task);return task;
  }
  const rand=(a,b)=>a+(b-a)*Math.random();
  function sequence(){
    const p=meta.floor,home=p.home,right=p.frontRight,left=p.frontLeft,pedal=p.pedal,seat=p.ampListen;
    const idle=(group,at,duration,extra={})=>({group,from:at,to:at,duration,...extra});
    const walk=(group,from,to,duration)=>({group,from,to,duration,loop:true});
    const c=loaded.get(activeMode)?.session;
    const keylab=c?[idle('keylab-enter',home,c.entry.length/c.fps,{clip:'entry'}),idle('keylab-play',home,c.play.length/c.fps*2,{clip:'play',loop:true}),idle('keylab-exit',home,c.exit.length/c.fps,{clip:'exit'}),idle('idle',home,.6)]:[];
    return [
      idle('idle',home,rand(2.8,4.7)),...keylab,
      idle('wave',home,1.35),
      idle('turn-west',home,.22),
      walk('west',home,right,1.05),
      walk('west',right,left,3.9),
      idle('turn-back',left,.24),
      walk('walk-north',left,pedal,1.75),
      idle('pedal',pedal,2.2,{loop:true}),
      idle('listen',pedal,rand(1.8,3.4)),
      idle('window',pedal,rand(1.7,2.8)),
      idle('turn-back2',pedal,.25),
      walk('walk-south',pedal,seat,1.15),
      idle('sit',seat,.85),
      idle('sit',seat,rand(4.0,6.2),{hold:true}),
      idle('sit',seat,.85,{reverse:true}),
      walk('walk-south',seat,left,.95),
      idle('turn-east',left,.23),
      walk('east',left,right,3.9),
      walk('east',right,home,1.05),
      idle('idle',home,rand(1.5,2.8))
    ];
  }
  function setLabel(){
    button.hidden=false;
    button.setAttribute('aria-pressed',String(paused));
    button.textContent=paused?'Play motion':'Pause motion';
  }
  function size(){
    const w=Math.max(1,Math.min(1440,Math.round(stage.clientWidth*Math.min(devicePixelRatio||1,2)))),h=Math.round(w*H/W);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    ctx.setTransform(w/W,0,0,h/H,0,0);resizeDirty=false;
  }
  const mix=(a,b,t)=>a+(b-a)*t;
  const point=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  function getPhase(){
    let ph=phases[phaseIndex];
    while(phaseTime>=ph.duration){phaseTime-=ph.duration;phaseIndex++;if(phaseIndex>=phases.length){phases=sequence();phaseIndex=0;}ph=phases[phaseIndex];}
    const t=Math.min(1,phaseTime/ph.duration);
    const session=loaded.get(activeMode)?.session;
    if(ph.clip&&session){const clip=session[ph.clip];const index=ph.loop?Math.floor(phaseTime*session.fps)%clip.length:Math.min(clip.length-1,Math.floor(t*clip.length));return {session,sessionFrame:session.frames[clip[index]],group:ph.group};}
    // Constant travel with a small ease into and out of each physical waypoint. Feet remain grounded.
    const smooth=t*t*(3-2*t), travel=ph.loop&&ph.from!==ph.to?mix(t,smooth,.23):smooth;
    const pos=point(ph.from,ph.to,travel);
    const list=meta.groups[ph.group]||meta.groups.idle;
    let idx=ph.hold?list.length-1:ph.loop?Math.floor(phaseTime*10)%list.length:Math.min(list.length-1,Math.floor(t*list.length));
    if(ph.reverse)idx=list.length-1-idx;
    return {pos,frame:list[idx],sit:ph.group==='sit'};
  }
  function drawCurtainShadow(a,t){
    const s=a.shadow;if(!s)return;
    const f=(a.cloth?t:0)*s.fps,i=Math.floor(f)%s.frames.length,u=f-Math.floor(f),g=s.frames[i],h=s.frames[(i+1)%s.frames.length];
    ctx.save();ctx.globalAlpha=1-u;ctx.drawImage(s.sheet,g.x,g.y,s.w,s.h,s.x,s.y,s.dw,s.dh);
    ctx.globalAlpha=u;ctx.drawImage(s.sheet,h.x,h.y,s.w,s.h,s.x,s.y,s.dw,s.dh);ctx.restore();
  }
  function drawCurtains(a,t){
    // Geometry-rendered fabric: pinned top, wind bends the fibers, folds relax under gravity.
    // A fixed original curtain image is the fallback if the motion tiles fail to load.
    if(a.cloth){
      const c=a.cloth, f=c.frames[Math.floor(t*c.fps)%c.frames.length], sheet=c.sheets[f.atlas];
      for(const p of c.pieces)ctx.drawImage(sheet,f.x+p.sx,f.y+p.sy,p.w,p.h,p.x,p.y,p.w,p.h);
    }else{
      for(const p of a.pieces)ctx.drawImage(a.curtain,p.sx,p.sy,p.w,p.h,p.x,p.y,p.w,p.h);
    }
  }
  function drawScreen(t,night){
    // Four projected corners of the actual flat active area in the Blender scene.
    const tl=[.514245*W,.344779*H],tr=[.658746*W,.396624*H],bl=[.514245*W,.417345*H],br=[.658746*W,.469190*H];
    ctx.save();ctx.beginPath();ctx.moveTo(...tl);ctx.lineTo(...tr);ctx.lineTo(...br);ctx.lineTo(...bl);ctx.closePath();ctx.clip();
    const f=.20+(.76*((t*.085)%1)),a=point(tl,tr,f),b=point(bl,br,f);
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=night?'rgba(255,204,145,.72)':'rgba(255,215,154,.50)';ctx.lineWidth=1.7;ctx.stroke();
    for(let i=0;i<4;i++){
      const f=.075+i*.025,a=point(tl,tr,f),b=point(bl,br,f),amount=.06+(.5+.5*Math.sin(t*2.4+i*1.5))*.12,p=point(a,b,.83),q=point(a,b,.83-amount);
      ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.strokeStyle='rgba(168,222,181,.45)';ctx.lineWidth=2.4;ctx.stroke();
    }
    ctx.restore();
  }
  function drawSteam(t,night){
    const x=meta.cup[0]*W,y=meta.cup[1]*H;
    ctx.save();ctx.lineWidth=2.3;ctx.lineCap='round';
    for(let i=0;i<3;i++){
      const a=(t*.23+i/3)%1, rise=a*46, sway=Math.sin(t*1.6+i)*3;
      ctx.strokeStyle=night?'rgba(255,239,213,'+(Math.sin(a*Math.PI)*.22)+')':'rgba(255,248,235,'+(Math.sin(a*Math.PI)*.24)+')';
      ctx.beginPath();ctx.moveTo(x+sway,y-rise);ctx.bezierCurveTo(x-9+sway,y-rise-7,x+7+sway,y-rise-13,x+sway,y-rise-20);ctx.stroke();
    }ctx.restore();
  }
  function drawSoul(t,night){
    const a=getPhase();
    if(a.sessionFrame){const c=a.session,f=a.sessionFrame;ctx.drawImage(c.sheets[f.atlas],f.x,f.y,c.w,c.h,c.x,c.y,c.dw,c.dh);return;}
    const x=a.pos[0]*W,y=a.pos[1]*H, d=meta.sprite.draw;
    // A contact shadow follows the feet at the actual projected floor anchor.
    ctx.save();ctx.translate(x,y+4);ctx.scale(1,.27);const g=ctx.createRadialGradient(0,0,4,0,0,a.sit?70:54);g.addColorStop(0,night?'rgba(22,14,9,.48)':'rgba(52,35,21,.25)');g.addColorStop(1,'rgba(40,25,15,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,a.sit?70:54,0,Math.PI*2);ctx.fill();ctx.restore();
    const f=a.frame;ctx.save();
    // Preserve the original rig's colors; subtle lighting follows the room mode.
    ctx.filter=night?'brightness(.89) saturate(1.06)':'brightness(1.12)';
    ctx.drawImage(atlases[f.atlas],f.x,f.y,256,256,x-d/2,y-d*meta.sprite.ground,d,d);
    ctx.restore();
  }
  function paint(){
    if(!booted||!meta||!activeMode||!loaded.has(activeMode))return;
    if(resizeDirty)size();
    const a=loaded.get(activeMode),night=activeMode==='night';
    ctx.drawImage(a.bg,0,0,W,H);drawCurtainShadow(a,elapsed);drawCurtains(a,elapsed);drawScreen(elapsed,night);drawSteam(elapsed,night);drawSoul(elapsed,night);
    if(!canvas.classList.contains('is-ready'))canvas.classList.add('is-ready');
    paintMode=activeMode;
  }
  function step(now){
    raf=0;if(paused||!visible||document.hidden||!booted){last=0;return;}
    if(!activeMode){last=now;raf=requestAnimationFrame(step);return;}
    if(!last)last=now;const dt=Math.min(.09,(now-last)/1000);last=now;
    accumulator+=dt;if(accumulator>=1/30){elapsed+=accumulator;phaseTime+=accumulator;accumulator=0;paint();}
    raf=requestAnimationFrame(step);
  }
  function reconcile(){if(!paused&&visible&&!document.hidden&&booted&&!raf)raf=requestAnimationFrame(step);else if((paused||!visible||document.hidden)&&raf){cancelAnimationFrame(raf);raf=0;last=0;}}
  async function changeMode(mode){
    if(!meta||!booted)return;
    if(!loaded.has(mode)){activeMode=null;canvas.classList.remove('is-ready');} // static correctly lit fallback; don't repaint the previous mode
    try{await loadMode(mode);if(stage.dataset.lighting!==mode)return;activeMode=mode;paint();}catch(e){canvas.classList.remove('is-ready');}
  }
  async function start(){
    if(booted)return reconcile();
    if(loading)return loading;
    if(paused||!visible)return;
    loading=(async()=>{
      try{
        const response=await fetch('/assets/studio/finish-v3/living-meta.json?v=1',{cache:'force-cache'});if(!response.ok)throw Error('render assets unavailable');
        meta=await response.json();const mode=stage.dataset.lighting||'day';
        await Promise.all([loadMode(mode),Promise.all(meta.atlases.map(image)).then(x=>{atlases=x;})]);activeMode=mode;phases=sequence();
        booted=true;paint();reconcile();
        if(stage.dataset.lighting!==mode)await changeMode(stage.dataset.lighting);
      }catch(e){canvas.classList.remove('is-ready');button.hidden=true;}
      finally{loading=null}
    })();return loading;
  }
  button.addEventListener('click',()=>{paused=!paused;setLabel();if(!paused)start();reconcile();});
  stage.addEventListener('studio:lighting',e=>{if(booted)changeMode(e.detail.mode);});
  new ResizeObserver(()=>{resizeDirty=true;if(booted&&visible)paint();}).observe(stage);
  new IntersectionObserver(entries=>{
    visible=entries.some(e=>e.isIntersecting);
    if(visible){if(!booted)start();else paint();}reconcile();
  },{rootMargin:'30px',threshold:.02}).observe(stage);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible)start();reconcile()});
  reduced.addEventListener('change',e=>{if(e.matches){paused=true;setLabel();reconcile();}});
  setLabel(); 
})();
