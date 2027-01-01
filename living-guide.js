/* A tiny guide to the Soulcorp universe, driven by the visitor's scroll. */
(() => {
  const guide=document.getElementById('soul-guide');
  if(!guide)return;
  const panel=document.getElementById('living-dot');
  const strip=document.querySelector('.brandstrip');
  const work=document.getElementById('work');
  const studio=document.getElementById('studio');
  const studioLink=document.querySelector('.nav-links a[href="#studio"]');
  const soul=document.getElementById('studio-soul');
  const greet=show=>soul.setAttribute('aria-expanded',String(show));
  soul.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')greet(true)});
  soul.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')greet(false)});
  soul.addEventListener('click',e=>greet(e.pointerType==='mouse'||soul.getAttribute('aria-expanded')!=='true'));
  soul.addEventListener('blur',()=>greet(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')greet(false)});
  const footer=document.querySelector('.foot');
  const cards=[...document.querySelectorAll('.card[data-category]')];
  const toggle=document.getElementById('guide-toggle');
  const hide=document.getElementById('guide-hide');
  const dialogue=document.getElementById('guide-dialogue');
  const chapter=document.getElementById('guide-chapter');
  const line=document.getElementById('guide-line');
  const announce=document.getElementById('guide-announce');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const lines={
    hello:['HELLO','Hey, I’m the Living Dot. Come with me; I’ll show you what we’re building.'],
    products:['FOUR PROJECTS','Four ideas made tangible: organize, play, browse and make your desktop feel alive.'],
    city:['PLAY','Welcome to city. Meet friends, make a room your own and find a game to play together.'],
    ito:['ORGANIZE','This is ito. A quieter place for your plans, projects and everything that matters.'],
    blank:['BROWSE','blank gives you room to explore the web your way, with tools you choose.'],
    soul:['ASSIST','Meet soul, my cousin on your desktop. Dress it up and ask it to help with your computer.'],
    row1:['PLAY + ASSIST','Meet friends in city, or ask soul to help with a task on your desktop.'],
    row2:['MAKE IT YOURS','Organize your day with ito, and shape your own browsing space with blank.'],
    goodbye:['SEE YOU','That’s our little universe for now. Thanks for exploring it with me!']
  };
  let current='', pending='', pendingSince=0, collapsed=false, typing=0, raf=0, settleTimer;
  // Local session preference only. No tracking, API, or personal data.
  try{collapsed=sessionStorage.getItem('soulcorp-guide-collapsed')==='yes'}catch{}
  function setCollapsed(value){
    collapsed=value;dialogue.hidden=value;guide.classList.toggle('is-collapsed',value);
    toggle.setAttribute('aria-expanded',String(!value));
    toggle.setAttribute('aria-label',value?'Open the Living Dot guide':'Minimize the Living Dot guide');
    try{sessionStorage.setItem('soulcorp-guide-collapsed',value?'yes':'no')}catch{}
    if(value){cancelAnimationFrame(typing);announce.textContent=''}
    else if(current){say(current,true)}
  }
  function say(id,force=false){
    if(id===current&&!force)return;
    current=id;guide.dataset.chapter=id;
    if(collapsed)return;
    const [label,message]=lines[id];chapter.textContent='/ '+label;
    cancelAnimationFrame(typing);
    line.textContent='';announce.textContent=message;
    if(reduced.matches){line.textContent=message;return}
    const t0=performance.now();
    const type=now=>{
      const length=Math.min(message.length,Math.floor((now-t0)/11)+1);
      line.textContent=message.slice(0,length);
      if(length<message.length)typing=requestAnimationFrame(type);
    };
    typing=requestAnimationFrame(type);
  }
  function cardName(card){
    const link=card.querySelector('a.card-link');
    return link ? link.getAttribute('href').split('/').filter(Boolean)[0] : '';
  }
  function choose(){
    const h=innerHeight,probe=h*.45;
    const header=document.querySelector('.top').getBoundingClientRect();
    if(panel.getBoundingClientRect().bottom>header.bottom+40)return null;
    // Soul takes over from the floating guide beside the founder portrait.
    if(footer.getBoundingClientRect().top<probe)return 'goodbye';
    if(studio.getBoundingClientRect().top<probe)return 'studio';
    if(work.getBoundingClientRect().top>probe)return 'hello';
    const visible=cards.filter(c=>!c.hidden).map(c=>({el:c,r:c.getBoundingClientRect()}));
    const at=visible.filter(({r})=>r.top<=probe&&r.bottom>=probe);
    if(!at.length)return 'products';
    const hover=at.find(({el})=>el.matches(':hover')||el.contains(document.activeElement));
    if(hover)return cardName(hover.el);
    const titles=at.map(({el})=>cardName(el));
    if(titles.length===1)return titles[0];
    if(titles.includes('city')&&titles.includes('soul'))return 'row1';
    if(titles.includes('ito')&&titles.includes('blank'))return 'row2';
    return titles[0];
  }
  function update(){
    raf=0;
    const id=choose();
    if(id==='studio')studioLink.setAttribute('aria-current','location');
    else if(studioLink.hasAttribute('aria-current'))studioLink.removeAttribute('aria-current');
    if(!id||id==='studio'){
      if(!guide.hidden)cancelAnimationFrame(typing);
      guide.hidden=true;pending='';return;
    }
    if(guide.hidden){guide.hidden=false;say(id,true);pending='';return}
    if(id===current){pending='';clearTimeout(settleTimer);return}
    if(id!==pending){pending=id;pendingSince=performance.now();clearTimeout(settleTimer);settleTimer=setTimeout(schedule,220)}
    else if(performance.now()-pendingSince>=200){say(id);pending=''}
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(update)}
  toggle.addEventListener('click',()=>setCollapsed(!collapsed));
  hide.addEventListener('click',()=>{setCollapsed(true);toggle.focus({preventScroll:true})});
  cards.forEach(c=>{c.addEventListener('pointerenter',schedule);c.addEventListener('pointerleave',schedule);c.addEventListener('focusin',schedule);c.addEventListener('focusout',schedule)});
  document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',schedule));
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('pageshow',schedule);
  setCollapsed(collapsed);schedule();
})();
