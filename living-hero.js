/* The Living Dot: one continuous SVG silhouette, never two crossfading logos. */
(() => {
  const button = document.getElementById('living-toggle');
  if (!button) return;
  const panel = document.getElementById('living-dot');
  const shape = document.getElementById('living-shape');
  const body = document.getElementById('living-body');
  const eyes = document.getElementById('living-eyes');
  const gaze = document.getElementById('living-gaze');
  const state = document.getElementById('living-state');
  const action = document.getElementById('living-action');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const soulPath = 'M54 5C50 35 33 40 38 16C25 38 7 49 7 66C7 89 29 96 50 96C75 96 93 81 93 65C93 44 67 30 54 5Z';
  const dotPath = shape.getAttribute('d');
  const parse = path => path.match(/-?\d+(?:\.\d+)?/g).map(Number);
  const a = parse(dotPath), b = parse(soulPath);
  let progress = 0, target = 0, frame = 0, autoSleep, manual = false;
  const clamp = (x,min=0,max=1) => Math.max(min,Math.min(max,x));
  const smooth = x => (x=clamp(x),x*x*(3-2*x));
  function pathAt(p){
    if(p<=0)return dotPath;if(p>=1)return soulPath;
    const v = a.map((x,i)=>(x+(b[i]-x)*p).toFixed(3));
    return 'M'+v.slice(0,2).join(' ')+Array.from({length:5},(_,i)=>'C'+v.slice(2+6*i,8+6*i).join(' ')).join('')+'Z';
  }
  function render(p, squash=0, lift=0){
    progress=p;shape.setAttribute('d',pathAt(p));
    body.setAttribute('transform','translate(50 50) translate(0 '+lift.toFixed(3)+') scale('+(1+squash*.13).toFixed(3)+' '+(1-squash*.17).toFixed(3)+') translate(-50 -50)');
    const open=smooth((p-.64)/.30);
    eyes.setAttribute('opacity',open.toFixed(3));
    eyes.setAttribute('transform','translate(0 '+((1-open)*4).toFixed(3)+')');
  }
  function finish(awake){
    render(awake?1:0);
    panel.dataset.phase=awake?'alive':'rest';
    state.textContent=awake?'ALIVE':'REST';
    if(!awake)gaze.style.transform='translate(0px,0px)';
  }
  function setLiving(awake){
    cancelAnimationFrame(frame);
    target=awake?1:0;
    button.setAttribute('aria-pressed',String(awake));
    button.setAttribute('aria-label',awake?'Return the Living Dot to rest':'Awaken the Living Dot');
    action.textContent=awake?'Return to rest':'Awaken the soul';
    panel.dataset.phase=awake?'awakening':'resting';
    state.textContent=awake?'AWAKENING':'RESTING';
    if(reduced.matches){finish(awake);return}
    const start=progress, distance=Math.abs(target-start), duration=Math.max(440,1120*distance);
    const t0=performance.now();
    const tick=now=>{
      const t=clamp((now-t0)/duration);
      // Brief anticipation, one continuous morph, then a damped lift.
      const p=awake?smooth((t-.13)/.79):smooth(t/.95);
      const anticipation=awake?Math.sin(Math.PI*clamp(t/.22))*distance:0;
      const bounce=awake?Math.sin(Math.PI*clamp((t-.22)/.78))*distance:0;
      render(start+(target-start)*p,anticipation,-7*bounce);
      if(t<1)frame=requestAnimationFrame(tick);else finish(awake);
    };
    frame=requestAnimationFrame(tick);
  }
  button.addEventListener('click',()=>{
    manual=true;clearTimeout(autoSleep);setLiving(target===0);
  });
  // The companion and the mascot share a greeting, without toggling the hero off.
  panel.addEventListener('soul-greet',event=>{
    clearTimeout(autoSleep);
    if(!event.detail?.automatic)manual=true;
    if(target===0)setLiving(true);
    if(event.detail?.automatic&&!manual)autoSleep=setTimeout(()=>{if(!manual)setLiving(false)},6500);
  });
  panel.addEventListener('soul-reply',()=>{
    panel.classList.remove('dot-replying');
    requestAnimationFrame(()=>requestAnimationFrame(()=>panel.classList.add('dot-replying')));
  });
  // Eyes follow a pointer or pen gently, without moving the body or stealing a tap.
  panel.addEventListener('pointermove',ev=>{
    if(reduced.matches||ev.pointerType==='touch'||target!==1)return;
    const box=button.getBoundingClientRect();
    const x=clamp((ev.clientX-(box.left+box.width/2))/(box.width/2),-1,1)*4;
    const y=clamp((ev.clientY-(box.top+box.height/2))/(box.height/2),-1,1)*2.5;
    gaze.style.transform='translate('+x+'px,'+y+'px)';
  });
  panel.addEventListener('pointerleave',()=>{gaze.style.transform='translate(0px,0px)'});
  reduced.addEventListener('change',()=>{cancelAnimationFrame(frame);clearTimeout(autoSleep);finish(target===1)});
  panel.dataset.phase='rest';
  // One cinematic demonstration when the graphic actually enters the viewport.
  if(!reduced.matches){
    const intro=()=>{
      setTimeout(()=>{
        if(manual||reduced.matches)return;
        setLiving(true);
        autoSleep=setTimeout(()=>{if(!manual)setLiving(false)},4300);
      },850);
    };
    if('IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting)){observer.disconnect();intro()}
      },{threshold:.35});observer.observe(panel);
    }else intro();
  }
})();
