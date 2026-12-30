/* A tiny guide to the Soulcorp universe, driven by the visitor's scroll. */
(() => {
  const guide=document.getElementById('soul-guide');
  if(!guide)return;
  const panel=document.getElementById('living-dot');
  const strip=document.querySelector('.brandstrip');
  const work=document.getElementById('work');
  const studio=document.getElementById('studio');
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
    products:['WORLDS','Six products, six ways to create, play and explore. Every one has a soul.'],
    soulcity:['PLAY','Welcome to soulcity. Build your own little world, meet friends and find new adventures.'],
    syntaxis:['CREATE','Meet syntaxis. What if a document could think in diagrams, data and code?'],
    ito:['ORGANIZE','This is ito. A quieter place for your plans, projects and everything that matters.'],
    blank:['EXPLORE','blank gives you room to explore the web your way, without the noise.'],
    draft:['DESIGN','With draft, a rough idea can become a real interface and a reusable design system.'],
    soul:['ASSIST','Meet soul, my cousin on your desktop. Dress it up and ask it to help with your computer.'],
    row1:['PLAY + CREATE','A world to live in and a place for your ideas. That’s soulcity and syntaxis.'],
    row2:['MAKE IT YOURS','Organize with ito, explore with blank, and turn ideas into interfaces with draft.'],
    studio:['STUDIO','We’re an independent creative studio. Useful software can have a personality, too.'],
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
    if(titles.includes('soulcity')&&titles.includes('syntaxis'))return 'row1';
    if(titles.includes('ito')||titles.includes('blank')||titles.includes('draft'))return 'row2';
    return titles[0];
  }
  function update(){
    raf=0;
    const id=choose();
    if(!id){guide.hidden=true;pending='';return}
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
