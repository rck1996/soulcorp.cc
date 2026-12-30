/* Soul lives on the actual page. Original Atlas sprites from Habbot, not a boxed demo. */
(() => {
  const $=id=>document.getElementById(id), pet=$('soul-roamer');if(!pet)return;
  const image=$('roamer-img'),actor=$('roamer-toggle'),bubble=$('roamer-dialogue'),menu=$('roamer-menu'),line=$('roamer-line'),topic=$('roamer-topic'),confirm=$('roamer-confirm'),sit=$('roamer-sit');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), sections=[...document.querySelectorAll('[data-soul-chapter]')],videos=[...document.querySelectorAll('video')];
  const wait=ms=>new Promise(r=>setTimeout(r,ms)), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const times={wave:1875,walk:900,run:700,celebrate:1875,bow:1155,sitdown:1250,stand:1000};
  const messages={
    intro:['HELLO','Hey, I’m Soul! Let me put my first video right here for you.','wave'],
    features:['ABILITIES','Let me lay out a few things I can do for you.','wave'],
    desktop:['DESKTOP LIFE','Here’s my wardrobe! I’ll sit down here while you take a look.','sitting'],
    commands:['COMMANDS','I brought another video. Watch how I handle your commands!','bow'],
    friends:['FRIENDS','These are my friends from Soulcorp. Thanks for spending time with me!','celebrate']
  };
  const phrases={wave:['HELLO','Hello there!'],walk:['WALK','I’ll go over here.'],run:['RUN','Race you!'],sit:['REST','This looks like a nice place to sit.'],stand:['READY','Time to get moving!'],celebrate:['CELEBRATE','We did it!'],bow:['BOW','At your service!']};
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
    if(reduced.matches||document.hidden||menuOpen||pet.classList.contains('video-playing')||el.contains(document.activeElement)){finishProp(el);return}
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
    if(performance.now()<propsReadyAt){propTimer=setTimeout(drainProps,Math.max(40,propsReadyAt-performance.now()));return}
    for(const el of pending){if(!visibleProp(el))pending.delete(el)}
    const next=props.find(el=>pending.has(el)&&!shown.has(el)&&visibleProp(el));
    if(!next)return;
    // Soul has time to place each piece instead of firing a stack at once.
    if(!menuOpen&&!sitting&&!pet.classList.contains('video-playing')&&pet.dataset.pose==='idle'){
      const stamp=seq;pose('wave');
      setTimeout(()=>{if(seq===stamp&&pet.dataset.pose==='wave')rest()},times.wave);
    }
    launchProp(next);
    if(pending.size)propTimer=setTimeout(drainProps,420);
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

  let seq=0,chapter='',sitting=false,dismissed=false,menuOpen=false,server=true,timer,started=false,manualUntil=0,x=0,y=0,ground=null,facing='right';
  const sprite=n=>'/soul/'+n+'.webp';
  for(const n of ['idle','wave','walk','run','celebrate','bow','sitting','sitdown','stand']){let p=new Image();p.src=sprite(n)}
  function size(){return actor.getBoundingClientRect().width||108}
  function headerBottom(){return document.querySelector('.top')?.getBoundingClientRect().bottom||0}
  function pose(name){image.src=sprite(name);pet.dataset.pose=name}
  function speak(t,m,explicit=false){
    topic.textContent=t;line.textContent=m;
    if(explicit)dismissed=false;
    bubble.hidden=dismissed;
    actor.setAttribute('aria-expanded',String(!bubble.hidden&&menuOpen));
    layoutSpeech();
    clearTimeout(dialogueTimer);
    if(!explicit&&!dismissed)dialogueTimer=setTimeout(()=>{if(!menuOpen&&confirm.hidden)bubble.hidden=true},6500);
  }
  function chooseChapter(){
    const probe=innerHeight*.45;
    return sections.filter(s=>s.getBoundingClientRect().top<probe).at(-1)?.dataset.soulChapter||'intro';
  }
  // Soul lives on the bottom edge of the viewport, never in the reading area.
  // Chapters choose a side horizontally; scrolling cannot change his height.
  function pickLedge(ch){
    const w=size(), right=innerWidth-w-12;
    const onLeft=ch==='features'||ch==='commands';
    return {x:onLeft?12:right,ground:innerHeight-12};
  }
  function layoutSpeech(){
    const w=size(), bw=Math.min(248,innerWidth-w-22), head=headerBottom();
    y=pet.getBoundingClientRect().top;
    pet.style.setProperty('--talk-width',bw+'px');
    const estimated=Math.max(bubble.offsetHeight||0,menuOpen?215:confirm.hidden?89:144);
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
  function moveTo(ledge,asSit=false,instant=false){
    const w=size();
    const goal=clamp(ledge.x,6,innerWidth-w-6);
    if(Math.abs(goal-x)>12)facing=goal>x?'right':'left';
    pet.dataset.facing=facing;
    ground=ledge;
    x=goal;
    pet.style.setProperty('--pet-x',x+'px');
    pet.style.setProperty('--pet-transition',instant||reduced.matches?'0s':'0.82s');
    layoutSpeech();
  }
  function rest(){pose(sitting?'sitting':'idle');sit.textContent=sitting?'Stand':'Sit'}
  async function stand(id){
    if(!sitting)return true;sitting=false;
    pose(reduced.matches?'idle':'stand');if(ground)moveTo(ground,false);
    if(!reduced.matches)await wait(times.stand);
    return id===seq;
  }
  async function gesture(name){
    manualUntil=performance.now()+3200;const id=++seq;confirm.hidden=true;menuOpen=false;menu.hidden=true;actor.setAttribute('aria-expanded','false');
    speak(...phrases[name==='sit'&&sitting?'stand':name],true);
    if(name==='sit'){
      if(sitting){if(!await stand(id))return}
      else{pose(reduced.matches?'sitting':'sitdown');if(ground)moveTo(ground,true);if(!reduced.matches)await wait(times.sitdown);if(id!==seq)return;sitting=true}
      if(id===seq)rest();return;
    }
    if(!await stand(id)||id!==seq)return;
    if(name==='walk'||name==='run'){
      pose(reduced.matches?'idle':name);
      moveTo({x:x>innerWidth/2?12:innerWidth-size()-12,ground:ground?.ground||innerHeight-12},false);
    }else pose(reduced.matches?'idle':name);
    if(!reduced.matches)await wait(times[name]||1200);
    if(id===seq)rest();
  }
  async function present(ch,first=false){
    const id=++seq;const [t,m,gestureName]=messages[ch];const next=pickLedge(ch);
    if(!await stand(id)||id!==seq)return;
    if(first){x=-size();pet.style.setProperty('--pet-x',x+'px');pet.classList.add('is-present');await wait(70)}
    pose(reduced.matches?'idle':'walk');moveTo(next,false);speak(t,m);
    if(!reduced.matches)await wait(times.walk);
    if(id!==seq)return;
    if(gestureName==='sitting'){
      pose(reduced.matches?'sitting':'sitdown');moveTo(next,true);if(!reduced.matches)await wait(times.sitdown);if(id!==seq)return;sitting=true;rest();
    }else{pose(reduced.matches?'idle':gestureName);if(!reduced.matches)await wait(times[gestureName]||1200);if(id===seq)rest()}
  }
  function refresh(){
    if(!started||menuOpen||performance.now()<manualUntil)return;
    const ch=chooseChapter();
    if(ch!==chapter){chapter=ch;present(ch);return}
    // Remain on the same bottom rail while the page moves behind Soul.
    layoutSpeech();
  }
  function schedule(){clearTimeout(timer);timer=setTimeout(refresh,180)}
  actor.addEventListener('click',()=>{
    clearTimeout(dialogueTimer);dismissed=false;bubble.hidden=false;menuOpen=!menuOpen;menu.hidden=!menuOpen;confirm.hidden=true;
    actor.setAttribute('aria-expanded',String(menuOpen));layoutSpeech();
    if(menuOpen){topic.textContent='PLAY';line.textContent='What should I do?'}
  });
  $('roamer-hide').addEventListener('click',()=>{dismissed=true;menuOpen=false;bubble.hidden=true;menu.hidden=true;confirm.hidden=true;actor.setAttribute('aria-expanded','false');actor.focus({preventScroll:true})});
  menu.querySelector('details').addEventListener('toggle',layoutSpeech);
  pet.addEventListener('click',e=>{
    const g=e.target.closest('[data-gesture]');if(g){gesture(g.dataset.gesture);return}
    const c=e.target.closest('[data-command]');
    if(c){
      manualUntil=performance.now()+3500;menuOpen=false;menu.hidden=true;confirm.hidden=true;
      switch(c.dataset.command){
        case 'calculator':speak('DEMO','Calculator opened! 8 × 7 = 56. (Simulation.)',true);break;
        case 'files':speak('DEMO','Example-video.mp4 is 3.8 GB. This is sample data, not your files.',true);break;
        case 'server':
          if(!server){speak('DEMO','The demo server is already off.',true);break}
          speak('CONFIRM','Should I stop the demo server? No real computer is connected.',true);confirm.hidden=false;menuOpen=true;layoutSpeech();break;
      }
    }
    const ans=e.target.closest('[data-answer]');if(ans){confirm.hidden=true;menuOpen=false;if(ans.dataset.answer==='yes'){server=false;speak('DEMO','Done! The demo server is off.',true)}else speak('DEMO','Cancelled. Nothing changed.',true)}
  });
  addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen){menuOpen=false;menu.hidden=true;confirm.hidden=true;actor.setAttribute('aria-expanded','false');layoutSpeech()}});
  // No speech bubble covering playback: Soul steps aside during either video.
  for(const v of videos){v.addEventListener('play',()=>{pet.classList.add('video-playing')});['pause','ended'].forEach(n=>v.addEventListener(n,()=>{if(videos.every(a=>a.paused||a.ended))pet.classList.remove('video-playing');schedule()}))}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{if(started){x=clamp(x,6,innerWidth-size()-6);pet.style.setProperty('--pet-x',x+'px');layoutSpeech()}schedule()},{passive:true});
  addEventListener('pageshow',schedule);
  function start(){if(started)return;if(document.querySelector('.soul-transition')){setTimeout(start,250);return}started=true;propsReadyAt=performance.now()+1050;chapter=chooseChapter();present(chapter,true);setTimeout(drainProps,1050)}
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
  // A living companion also takes a little walk on its own, never while a
  // command is pending, the user is interacting, or a demo is playing.
  setInterval(async()=>{
    if(!started||reduced.matches||menuOpen||document.hidden||pet.classList.contains('video-playing')||performance.now()<Math.max(manualUntil,landingUntil))return;
    const id=++seq,ledge=pickLedge(chapter),w=size();
    if(!await stand(id)||id!==seq)return;
    pose('walk');
    const alternate={...ledge,x:x>innerWidth*.53?12:innerWidth-w-12};
    moveTo(alternate,false);await wait(times.walk);
    if(id!==seq)return;
    if(chapter==='desktop'){pose('sitdown');moveTo(alternate,true);await wait(times.sitdown);if(id!==seq)return;sitting=true}
    rest();
  },11000);
})();
