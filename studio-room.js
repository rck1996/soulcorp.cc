/* The studio's lighting follows Santiago time, with manual overrides. */
(() => {
  const section=document.querySelector('.studio-room'); if(!section)return;
  const modes=section.querySelector('.room-modes'), stage=section.querySelector('.room-stage');
  const night=stage.querySelector('[data-room-mode="night"]'), full=section.querySelector('.room-status a'), status=section.querySelector('.room-narration');
  const buttons=[...modes.querySelectorAll('button[data-mode]')];
  const sources={day:full.getAttribute('href'),night:night.dataset.src};
  let selection='auto', desired='day', request=0;
  const studioHour=()=>{try{return Number(new Intl.DateTimeFormat('en-GB',{timeZone:'America/Santiago',hour:'2-digit',hourCycle:'h23'}).format(new Date()))}catch{return new Date().getHours()}};
  const automatic=()=>{const h=studioHour();return h>=20||h<7?'night':'day'};
  function show(choice,refresh=false){
    if(!['day','night','auto'].includes(choice))return;
    const mode=choice==='auto'?automatic():choice;
    if(refresh&&selection===choice&&stage.dataset.lighting===mode)return;
    const id=++request;selection=choice;desired=mode;
    if(mode==='night'&&!night.getAttribute('src'))night.src=sources.night;
    const commit=()=>{
      if(id!==request||desired!==mode)return;
      stage.dataset.lighting=mode;
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===selection)));
      full.href=sources[mode];
      status.textContent=(selection==='auto'?'Auto · ':'')+(mode==='day'?'Golden hour · soft sunlight and amber wood.':'After hours · paper lanterns and moonlight.');
      stage.dispatchEvent(new CustomEvent('studio:lighting',{detail:{mode,selection}}));
    };
    if(mode==='day'||(night.complete&&night.naturalWidth>0)){commit();return}
    status.textContent='Preparing the after-hours view…';
    night.decode().then(commit).catch(()=>{
      if(id!==request)return;selection=desired='day';status.textContent='After-hours view could not load. Golden hour is still available.';night.removeAttribute('src');
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode==='day')));
    });
  }
  buttons.forEach(b=>b.addEventListener('click',()=>show(b.dataset.mode)));modes.hidden=false;
  show('auto');
  // Local timer, no data collection, no network polling.
  setInterval(()=>{if(selection==='auto'&&!document.hidden)show('auto',true)},60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&selection==='auto')show('auto',true)});
})();
