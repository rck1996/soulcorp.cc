/* Soul's desktop model (Atlas_Rostro_Poses.glb, Habbot commit 15966aec)
   is rendered in Blender from its original embedded clips. No substitute artwork. */
(() => {
  const panel=document.getElementById('living-dot');
  const scene=document.getElementById('soul-encounter');
  if(!scene||!panel)return;
  const button=document.getElementById('encounter-character');
  const image=document.getElementById('encounter-img');
  const speech=document.getElementById('encounter-speech');
  const speaker=document.getElementById('encounter-speaker');
  const line=document.getElementById('encounter-line');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  let busy=false, greeted=false, serial=0, active=false;
  const assets={idle:'/soul/idle.webp',walk:'/soul/walk-right.webp?v=atlas-2',face:'/soul/face-right.webp?v=atlas-2',wave:'/soul/wave.webp',celebrate:'/soul/celebrate.webp'};
  for(const src of Object.values(assets)){const preload=new Image();preload.src=src}
  function pose(name){image.src=assets[name]}
  function say(who,what){
    speech.hidden=false;speaker.textContent=who;line.textContent=what;
    speech.classList.toggle('dot-speaking',who==='LIVING DOT');
  }
  async function greet(automatic=false){
    if(busy)return;busy=true;greeted=true;const token=++serial;
    scene.dataset.state='present';
    panel.dispatchEvent(new CustomEvent('soul-greet',{detail:{automatic}}));
    if(reduced.matches){
      pose('idle');say('SOUL','Hello, Living Dot!');panel.dispatchEvent(new Event('soul-reply'));
      await wait(1800);if(token!==serial)return;say('LIVING DOT','Welcome home, Soul!');await wait(2300);
    }else{
      if(!active){
        scene.dataset.state='entering';pose('walk');await wait(900);
        if(token!==serial)return;
        scene.dataset.state='present';active=true;pose('face');await wait(450);
        if(token!==serial)return;
      }else await wait(120);
      pose('wave');say('SOUL','Hey, Living Dot!');await wait(1840);
      if(token!==serial)return;
      pose('idle');panel.dispatchEvent(new Event('soul-reply'));say('LIVING DOT','Welcome home, Soul!');
      await wait(1800);if(token!==serial)return;
      pose('celebrate');await wait(1840);
    }
    if(token!==serial)return;
    pose('idle');speech.hidden=true;scene.dataset.state='present';busy=false;active=true;
    panel.classList.remove('dot-replying');
  }
  button.addEventListener('click',()=>greet(false));
  // The small visitor joins once when the main mascot has finished awakening.
  const observer=new MutationObserver(()=>{
    if(panel.dataset.phase==='alive'&&!greeted&&!reduced.matches){
      observer.disconnect();setTimeout(()=>{if(!greeted&&panel.dataset.phase==='alive')greet(true)},260);
    }
  });
  observer.observe(panel,{attributes:true,attributeFilter:['data-phase']});
  // The character stays discoverable even if a visitor skips the intro.
  setTimeout(()=>{if(!active&&!greeted){scene.dataset.state='present';active=true}},2400);
})();
