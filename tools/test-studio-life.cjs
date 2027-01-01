const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const meta=JSON.parse(fs.readFileSync('assets/studio/living-meta.json'));
const assetSrc=new Set([...meta.atlases,...Object.values(meta.modes).flatMap(x=>[x.background,x.curtain,...(x.cloth?.sheets||[])])]);
const tick=()=>new Promise(r=>setImmediate(r));
function build(reduce=false,failCloth=false){
 let frame=null,intersect,resize,fetches=0,draws=[],listeners={},wlisteners={},ready=false;
 const doc={hidden:false,querySelector:q=>q==='.room-stage'?stage:button,addEventListener:(n,f)=>wlisteners[n]=f};
 const button={hidden:true,label:'',setAttribute(n,v){this[n]=v},set textContent(v){this.label=v},get textContent(){return this.label},addEventListener:(n,f)=>listeners.click=f};
 const canvas={width:0,height:0,getContext:()=>ctx,classList:{contains:()=>ready,add:()=>ready=true,remove:()=>ready=false}};
 const grad={addColorStop(){}};
 const ctx={drawImage(...args){draws.push(args)},createRadialGradient:()=>grad};
 for(let n of ['setTransform','save','restore','translate','transform','beginPath','moveTo','lineTo','closePath','clip','stroke','bezierCurveTo','scale','arc','fill'])ctx[n]=()=>{};
 const stage={clientWidth:720,dataset:{lighting:'day'},querySelector:()=>canvas,addEventListener:(n,f)=>listeners[n]=f};
 class Img{set src(v){this.url=v;assert(assetSrc.has(v));if(failCloth&&v.includes('curtain-cloth-'))this.onerror(new Error('cloth sheet unavailable'));else this.onload()}}
 const scope={document:doc,matchMedia:()=>({matches:reduce,addEventListener(){}}),devicePixelRatio:1,Image:Img,fetch:async()=>{fetches++;return{ok:true,json:async()=>meta}},
 IntersectionObserver:class{constructor(fn){intersect=fn}observe(){}},ResizeObserver:class{constructor(fn){resize=fn}observe(){}},requestAnimationFrame:fn=>(frame=fn,1),cancelAnimationFrame:()=>frame=null,Math,console};
 vm.runInNewContext(fs.readFileSync('studio-life.js','utf8'),scope);
 return {stage,button,doc,draws,ready:()=>ready,getFetches:()=>fetches,visible:v=>intersect([{isIntersecting:v}]),change:mode=>{stage.dataset.lighting=mode;listeners['studio:lighting']({detail:{mode}})},click:()=>listeners.click(),step:t=>{const f=frame;frame=null;if(f)f(t)},hasFrame:()=>!!frame};
}
(async()=>{
 let b=build();assert.equal(b.getFetches(),0);b.visible(true);await tick();await tick();assert.equal(b.getFetches(),1);assert(b.ready());assert(b.hasFrame());
 // Advance the entire route and gather every drawn sprite group.
 for(let i=0;i<1600;i++)b.step(i*34);
 // The 72 original geometry poses are rendered in a cyclic, stable screen location.
 const day=meta.modes.day.cloth, seen=new Set();
 for(const a of b.draws){
   if(a.length===9&&day.sheets.includes(a[0].url)){
     assert(day.pieces.some(p=>p.x===a[5]&&p.y===a[6]&&p.w===a[7]&&p.h===a[8]),'screen anchor drifted');
     seen.add([a[0].url,a[1],a[2]].join(':'));
   }
 }
 assert.equal(seen.size,day.frames.length*day.pieces.length,'not all rendered cloth poses drawn');
 const groupsSeen=new Set();const k=(a,x,y)=>a+':'+x+':'+y;const lookup=new Map();
 Object.entries(meta.groups).forEach(([name,f])=>f.forEach(x=>lookup.set(k(x.atlas,x.x,x.y),name)));
 for(const a of b.draws){if(a.length===9&&meta.atlases.includes(a[0].url))groupsSeen.add(lookup.get(k(meta.atlases.indexOf(a[0].url),a[1],a[2])));}
 for(const g of ['idle','west','east','pedal','sit','wave','window','listen','walk-north','walk-south'])assert(groupsSeen.has(g),'missing '+g);
 b.change('night');await tick();await tick();assert(b.draws.some(a=>a[0].url===meta.modes.night.background));assert(b.draws.some(a=>meta.modes.night.cloth.sheets.includes(a[0].url)));
 b.click();assert.equal(b.button.textContent,'Play motion');assert(!b.hasFrame());b.click();assert(b.hasFrame());
 b.visible(false);assert(!b.hasFrame());
 let red=build(true);red.visible(true);await tick();assert.equal(red.getFetches(),0);assert.equal(red.button.textContent,'Play motion');red.click();await tick();await tick();assert(red.ready());
 let fallback=build(false,true);fallback.visible(true);await tick();await tick();assert(fallback.ready());assert(fallback.draws.some(a=>a[0].url===meta.modes.day.curtain));
 console.log('PASS: lazy load, all action states', [...groupsSeen].join(', '), 'mode switch, pause, offscreen, reduced-motion opt-in');
})();
