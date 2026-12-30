/* Soul lives on the actual page. Original Atlas sprites from Habbot, not a boxed demo. */
(() => {
  const $=id=>document.getElementById(id), pet=$('soul-roamer');if(!pet)return;
  const image=$('roamer-img'),actor=$('roamer-toggle'),bubble=$('roamer-dialogue'),line=$('roamer-line'),topic=$('roamer-topic');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), sections=[...document.querySelectorAll('[data-soul-chapter]')],videos=[...document.querySelectorAll('video')];
  const wait=ms=>new Promise(r=>setTimeout(r,ms)), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const times={wave:1875,celebrate:1875,bow:1155,sitdown:1000,stand:1000,turn:450};
  const messages={
    intro:['HELLO','Hey, I’m Soul! Come see what I can do.','wave'],
    features:['ABILITIES','Here are a few ways I can help around your desktop.','wave'],
    desktop:['DESKTOP LIFE','Take a look at me in the Windows demo.','sitting'],
    commands:['DEMOS','These are real development demos of Soul in action.','wave'],
    friends:['FRIENDS','Thanks for stopping by. Meet my friends at Soulcorp!','stand']
  };
  const greetings=[['HELLO','Hey, good to see you!'],['HOWDY','I’m here if you need me.'],['SOUL','Take your time. I’ll be around.']];
  let dialogueTimer;
  // Real page content is carried from Soul's hands into its own reserved slot.
  // Keep native controls, layout and the pet's fixed floor position intact.
  const props=[...document.querySelectorAll('[data-soul-prop]')];
  const shown=new WeakSet(), flights=new Map(), pending=new Set();
  let propObserver,propTimer,landingUntil=0,propsReadyAt=0;
  function finishProp(el){
    pending.delete(el);shown.add(el);el.classList.remove('soul-awaiting');
    const flight=flights.get(el);if(flight){flights.delete(el);flight.cancel()}
    el.classList.remove('soul-arriving');
    propObserver?.unobserve(el);
  }
  function visibleProp(el){
    const r=el.getBoundingClientRect(), top=headerBottom();
    return r.bottom>top+12&&r.top<innerHeight-18;
  }
  function launchProp(el){
    if(shown.has(el))return;
    if(!visibleProp(el))return;
    if(reduced.matches||document.hidden||pet.classList.contains('video-playing')||el.contains(document.activeElement)){finishProp(el);return}
    const hand=image.getBoundingClientRect(),dest=el.getBoundingClientRect();
    if(!hand.width||!dest.width){finishProp(el);return}
    const fromX=hand.left+hand.width*(pet.dataset.facing==='left'?.34:.66),fromY=hand.top+hand.height*.60;
    const dx=fromX-(dest.left+dest.width/2),dy=fromY-(dest.top+dest.height/2);
    const small=Math.min(.22,62/Math.max(dest.width,dest.height));
    const angle=dx>0?7:-7;
    const duration=el.dataset.soulProp==='video'?1150:850;
    shown.add(el);pending.delete(el);propObserver?.unobserve(el);
    el.classList.remove('soul-awaiting');el.classList.add('soul-arriving');
    landingUntil=performance.now()+duration;
    const flight=el.animate([
      {transform:'translate('+dx+'px,'+dy+'px) scale('+small+') rotate('+angle+'deg)',opacity:.35,offset:0},
      {transform:'translate('+dx*.47+'px,'+(dy*.40-22)+'px) scale(.68) rotate('+angle*.3+'deg)',opacity:1,offset:.55},
      {transform:'translate(0, 0) scale(1.012)',opacity:1,offset:.9},
      {transform:'none',opacity:1,offset:1}
    ],{duration,easing:'cubic-bezier(.25,.7,.28,1)',fill:'none'});
    flights.set(el,flight);
    flight.finished.then(()=>{flights.delete(el);el.classList.remove('soul-arriving')},()=>{});
  }
  function drainProps(){
    clearTimeout(propTimer);
    if(!started||!pet.classList.contains('is-present'))return;
    const readyAt=Math.max(propsReadyAt,landingUntil);
    if(busy||performance.now()<readyAt){propTimer=setTimeout(drainProps,Math.max(240,readyAt-performance.now()));return}
    for(const el of pending){if(!visibleProp(el))pending.delete(el)}
    const next=props.find(el=>pending.has(el)&&!shown.has(el)&&visibleProp(el));
    if(!next)return;
    // A stationary Soul places one real card at a time.
    launchProp(next);
    if(pending.size)propTimer=setTimeout(drainProps,Math.max(150,landingUntil-performance.now()+180));
  }
  function setupProps(){
    if(reduced.matches||!('IntersectionObserver' in window)||!Element.prototype.animate)return;
    for(const el of props){
      el.classList.add('soul-awaiting');
      el.addEventListener('focusin',()=>finishProp(el),{once:true});
    }
    propObserver=new IntersectionObserver(entries=>{
      for(const entry of entries){if(entry.isIntersecting){if(!shown.has(entry.target))pending.add(entry.target)}else pending.delete(entry.target)}
      if(pending.size){clearTimeout(propTimer);propTimer=setTimeout(drainProps,180)}
    },{threshold:.12});
    props.forEach(el=>propObserver.observe(el));
    reduced.addEventListener('change',e=>{if(e.matches)props.forEach(finishProp)});
    // An exceptionally fast scroll or anchor jump can pass the observer threshold.
    addEventListener('scroll',()=>{
      for(const el of props){
        if(!shown.has(el)&&el.getBoundingClientRect().bottom<headerBottom())finishProp(el);
      }
    },{passive:true});
  }

  // One actor, one action at a time. The original front sprites remain unchanged.
  let seq=0,chapter='',sitting=false,dismissed=false,timer,started=false,x=0;
  let facing='right',orientation='front',busy=false,roamTimer,pendingGreeting=false;
  let manualUntil=0,frameRequest=0,finishTravel=null,lastWalk=0,viewportWidth=innerWidth;
  const rand=(a,b)=>a+Math.random()*(b-a);
  const sprite=n=>'/soul/'+n+'.webp'+(/-(left|right)$/.test(n)?'?v=atlas-2':'');
  const sidePoses=['walk','idle-side','sitdown','sitting','stand','turn','face'];
  for(const n of ['idle','wave','celebrate','bow',...sidePoses.flatMap(p=>[p+'-left',p+'-right'])]){
    const preload=new Image();preload.src=sprite(n)
  }
  function size(){return actor.getBoundingClientRect().width||108}
  function headerBottom(){return document.querySelector('.top')?.getBoundingClientRect().bottom||0}
  function pose(name,side=facing){
    const file=sidePoses.includes(name)?name+'-'+side:name;
    const url=sprite(file);
    if(image.getAttribute('src')!==url)image.src=url;
    pet.dataset.pose=name;pet.dataset.facing=side;
  }
  function place(value){
    x=value;pet.style.setProperty('--pet-x',x+'px');layoutSpeech();
  }
  function bounds(){return [8,Math.max(8,innerWidth-size()-8)]}
  const alive=id=>id===seq&&!reduced.matches&&!document.hidden&&!pet.classList.contains('video-playing');
  async function pause(ms,id){await wait(ms);return alive(id)}
  function rest(){pose(sitting?'sitting':orientation==='front'?'idle':'idle-side',facing)}
  function cancelMotion(){
    ++seq;cancelAnimationFrame(frameRequest);frameRequest=0;
    if(finishTravel){const resolve=finishTravel;finishTravel=null;resolve(false)}
    orientation='front';sitting=false;busy=false;rest();
    if(started)place(clamp(x,...bounds()));
  }
  async function turnFront(id){
    if(orientation==='front')return alive(id);
    pose('face',facing);if(!await pause(times.turn,id))return false;
    orientation='front';rest();return true;
  }
  async function turnSide(side,id){
    if(orientation===side)return alive(id);
    if(!await turnFront(id))return false;
    facing=side;pose('turn',side);
    if(!await pause(times.turn,id))return false;
    orientation=side;rest();return true;
  }
  async function standUp(id){
    if(!sitting)return alive(id);
    pose('stand',facing);if(!await pause(times.stand,id))return false;
    sitting=false;rest();return true;
  }
  async function sitDown(id){
    if(sitting)return true;
    if(!await turnSide(facing,id))return false;
    pose('sitdown',facing);if(!await pause(times.sitdown,id))return false;
    sitting=true;rest();return true;
  }
  async function walkTo(goal,id){
    goal=clamp(goal,...bounds());
    const start=x,delta=goal-start;
    if(Math.abs(delta)<12)return alive(id);
    if(!await standUp(id)||!await turnSide(delta>0?'right':'left',id))return false;
    pose('walk',facing);
    // Match the short Atlas stride to real travel. No easing slide or CSS
    // perspective trick; direction-specific rendered clips turn before walking.
    const speed=size()*.39, duration=Math.max(550,Math.abs(delta)/speed*1000);
    const ok=await new Promise(resolve=>{
      finishTravel=resolve;let began;
      function tick(now){
        if(!alive(id)){finishTravel=null;resolve(false);return}
        began??=now;
        const t=Math.min(1,(now-began)/duration);
        place(start+delta*t);
        if(t<1)frameRequest=requestAnimationFrame(tick);
        else{finishTravel=null;frameRequest=0;resolve(true)}
      }
      frameRequest=requestAnimationFrame(tick);
    });
    if(ok){lastWalk=performance.now();rest()}return ok;
  }
  function randomDestination(){
    const [lo,hi]=bounds(),w=size();
    const direction=x<lo+w*.6?1:x>hi-w*.6?-1:Math.random()<.5?-1:1;
    const available=direction>0?hi-x:x-lo;
    return clamp(x+direction*Math.min(available,rand(w*.65,w*1.5)),lo,hi);
  }
  async function frontGesture(name,id){
    if(!await standUp(id)||!await turnFront(id))return false;
    pose(name);
    if(!await pause(times[name]||1200,id))return false;
    rest();return true;
  }
  function speak(t,m,explicit=false){
    topic.textContent=t;line.textContent=m;
    if(explicit)dismissed=false;
    bubble.hidden=dismissed;
    actor.setAttribute('aria-expanded',String(!bubble.hidden));
    layoutSpeech();
    clearTimeout(dialogueTimer);
    if(!explicit&&!dismissed)dialogueTimer=setTimeout(()=>{bubble.hidden=true;actor.setAttribute('aria-expanded','false')},6500);
  }
  function chooseChapter(){
    const probe=innerHeight*.45;
    return sections.filter(s=>s.getBoundingClientRect().top<probe).at(-1)?.dataset.soulChapter||'intro';
  }
  function layoutSpeech(){
    if(bubble.hidden)return;
    const w=size(), bw=Math.min(248,innerWidth-w-22), head=headerBottom();
    const y=pet.getBoundingClientRect().top;
    pet.style.setProperty('--talk-width',bw+'px');
    const estimated=Math.max(bubble.offsetHeight||0,88);
    let bx,by;
    if(x>=bw+4){bx=x-bw-4;by=y-12}
    else if(x+w+bw+4<=innerWidth){bx=x+w+4;by=y-12}
    else{
      // If Soul is in the middle, position the bubble above rather than over his body.
      bx=clamp(x+w/2-bw/2,8,innerWidth-bw-8);
      by=y-estimated-12;
      if(by<head+8)by=y+w+10;
    }
    by=clamp(by,head+8,Math.max(head+8,innerHeight-estimated-8));
    bx=clamp(bx,8,innerWidth-bw-8);
    pet.style.setProperty('--talk-x',bx-x+'px');pet.style.setProperty('--talk-y',by-y+'px');
  }
  function scheduleRoam(delay=rand(3200,6500)){
    clearTimeout(roamTimer);
    if(!started||reduced.matches)return;
    roamTimer=setTimeout(roam,delay);
  }
  // Scroll never changes Soul's floor or interrupts a step. The latest
  // chapter is presented when the current animation is finished.
  function refresh(){
    if(!started)return;
    layoutSpeech();
    if(busy||performance.now()<manualUntil||document.hidden||pet.classList.contains('video-playing'))return;
    const ch=chooseChapter();
    if(ch!==chapter){chapter=ch;present(ch)}
  }
  function schedule(){clearTimeout(timer);timer=setTimeout(refresh,250)}
  async function perform(fn){
    if(busy||reduced.matches||document.hidden||pet.classList.contains('video-playing'))return;
    busy=true;clearTimeout(roamTimer);const id=++seq;
    try{await fn(id)}finally{
      if(id===seq){
        busy=false;rest();drainProps();
        if(pendingGreeting){pendingGreeting=false;greet(false);return}
        refresh();if(!busy)scheduleRoam(sitting?rand(5500,8500):rand(3200,6500));
      }
    }
  }
  function present(ch){
    const [t,m,gestureName]=messages[ch];
    speak(t,m);
    if(reduced.matches||performance.now()<landingUntil){scheduleRoam(2000);return}
    if(gestureName==='sitting')perform(id=>sitDown(id));
    else if(ch==='intro')perform(id=>frontGesture('wave',id));
    else scheduleRoam(rand(3000,5500)); // Let the visitor read.
  }
  function greet(walkFirst=true){
    if(reduced.matches)return;
    if(busy||performance.now()<landingUntil){pendingGreeting=true;scheduleRoam(1200);return}
    perform(async id=>{if(walkFirst&&!await walkTo(randomDestination(),id))return;await frontGesture('wave',id)});
  }
  actor.addEventListener('click',()=>{
    const [t,m]=greetings[Math.floor(Math.random()*greetings.length)];
    speak(t,m,true);manualUntil=performance.now()+2000;greet();setTimeout(refresh,2100);
  });
  $('roamer-hide').addEventListener('click',()=>{
    dismissed=true;bubble.hidden=true;actor.setAttribute('aria-expanded','false');
    actor.focus({preventScroll:true});
  });
  for(const v of videos){
    v.addEventListener('play',()=>{pet.classList.add('video-playing');cancelMotion();clearTimeout(roamTimer)});
    ['pause','ended'].forEach(n=>v.addEventListener(n,()=>{
      if(videos.every(a=>a.paused||a.ended)){pet.classList.remove('video-playing');scheduleRoam();schedule()}
    }));
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{
    // Mobile address bars change viewport height during scroll; never cancel a walk for that.
    if(Math.abs(innerWidth-viewportWidth)>3){viewportWidth=innerWidth;if(started)cancelMotion();scheduleRoam(1200)}
    layoutSpeech();schedule();
  },{passive:true});
  addEventListener('pageshow',schedule);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelMotion();clearTimeout(roamTimer)}
    else{scheduleRoam();schedule()}
  });
  reduced.addEventListener('change',()=>{cancelMotion();clearTimeout(roamTimer);scheduleRoam();schedule()});
  function start(){
    if(started)return;
    if(document.querySelector('.soul-transition')){setTimeout(start,250);return}
    started=true;propsReadyAt=performance.now()+1050;chapter=chooseChapter();
    const [lo,hi]=bounds();
    place(hi);rest();pet.classList.add('is-present');
    const [t,m,gestureName]=messages[chapter];speak(t,m);setTimeout(drainProps,1050);
    // A visible first walk happens on every visit, without waiting for RNG.
    if(!reduced.matches)perform(async id=>{
      if(!await walkTo(Math.max(lo,hi-size()*.92),id))return;
      if(gestureName==='sitting')await sitDown(id);else await turnFront(id);
    });
  }
  // Unscripted weighted actions; no repeated travel across the entire screen,
  // no unsolicited speech, and seated Soul stays seated for a real pause.
  function roam(){
    if(!started||reduced.matches)return;
    if(busy||document.hidden||pet.classList.contains('video-playing')||
       performance.now()<Math.max(manualUntil,landingUntil)){scheduleRoam(1600);return}
    if(pendingGreeting){pendingGreeting=false;greet(false);return}
    const r=Math.random();
    perform(async id=>{
      if(sitting){
        if(!await standUp(id))return;
        await walkTo(randomDestination(),id);
        if(alive(id))await turnFront(id);
      }else if(r<.63||performance.now()-lastWalk>8500){
        await walkTo(randomDestination(),id);
        if(alive(id)&&Math.random()<.55){if(await pause(rand(500,1100),id))await turnFront(id)}
      }else if(r<.76)await sitDown(id);
      else if(r<.90)await frontGesture('wave',id);
      else if(r<.96)await frontGesture('celebrate',id);
      else if(orientation!=='front')await turnFront(id);
    });
  }
  setupProps();
  setTimeout(start,400);
  for(const button of document.querySelectorAll('[data-soul-play]')){
    const card=button.closest('[data-soul-prop]'),v=card.querySelector('video');
    button.addEventListener('click',()=>{
      finishProp(card);speak('PLAYING','Enjoy the demo!',true);
      v.play().catch(()=>{speak('VIDEO','Tap the play button on the video to begin.',true)});
    });
    v.addEventListener('play',()=>{button.hidden=true;finishProp(card)});
    for(const event of ['pause','ended'])v.addEventListener(event,()=>{button.hidden=false});
  }
})();
