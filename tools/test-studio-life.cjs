const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const meta=JSON.parse(fs.readFileSync('assets/studio/living-meta.json'));
const assetSrc=new Set([...meta.atlases,...Object.values(meta.modes).flatMap(x=>[x.background,x.curtain])]);
const tick=()=>new Promise(r=>setImmediate(r));
function build(reduce=false){
 let frame=null,intersect,resize,fetches=0,draws=[],curtainTransforms=[],listeners={},wlisteners={},ready=false;
 const doc={hidden:false,querySelector:q=>q==='.room-stage'?stage:button,addEventListener:(n,f)=>wlisteners[n]=f};
 const button={hidden:true,label:'',setAttribute(n,v){this[n]=v},set textContent(v){this.label=v},get textContent(){return this.label},addEventListener:(n,f)=>listeners.click=f};
 const canvas={width:0,height:0,getContext:()=>ctx,classList:{contains:()=>ready,add:()=>ready=true,remove:()=>ready=false}};
 const grad={addColorStop(){}};
 const ctx={drawImage(...args){draws.push(args)},createRadialGradient:()=>grad};
 for(let n of ['setTransform','save','restore','translate','transform','beginPath','moveTo','lineTo','closePath','clip','stroke','bezierCurveTo','scale','arc','fill'])ctx[n]=()=>{};
 ctx.transform=(...args)=>curtainTransforms.push(args);
 const stage={clientWidth:720,dataset:{lighting:'day'},querySelector:()=>canvas,addEventListener:(n,f)=>listeners[n]=f};
 class Img{set src(v){this.url=v;assert(assetSrc.has(v));this.onload()}}
 const scope={document:doc,matchMedia:()=>({matches:reduce,addEventListener(){}}),devicePixelRatio:1,Image:Img,fetch:async()=>{fetches++;return{ok:true,json:async()=>meta}},
 IntersectionObserver:class{constructor(fn){intersect=fn}observe(){}},ResizeObserver:class{constructor(fn){resize=fn}observe(){}},requestAnimationFrame:fn=>(frame=fn,1),cancelAnimationFrame:()=>frame=null,Math,console};
 vm.runInNewContext(fs.readFileSync('studio-life.js','utf8'),scope);
 return {stage,button,doc,draws,curtainTransforms,ready:()=>ready,getFetches:()=>fetches,visible:v=>intersect([{isIntersecting:v}]),change:mode=>{stage.dataset.lighting=mode;listeners['studio:lighting']({detail:{mode}})},click:()=>listeners.click(),step:t=>{const f=frame;frame=null;if(f)f(t)},hasFrame:()=>!!frame};
}
(async()=>{
 let b=build();assert.equal(b.getFetches(),0);b.visible(true);await tick();await tick();assert.equal(b.getFetches(),1);assert(b.ready());assert(b.hasFrame());
 // Advance the entire route and gather every drawn sprite group.
 for(let i=0;i<1600;i++)b.step(i*34);
 // A full breeze has visibly stronger hem displacement, but the top stays anchored.
 const sways=b.curtainTransforms.map(a=>a[2]);
 assert(Math.max(...sways)>.055 && Math.min(...sways)<-.055,'hem excursion too small');
 assert(sways.every(s=>Math.abs(s)<=.070001),'hem excursion too large');
 assert(b.curtainTransforms.every(a=>a[0]===1&&a[1]===0&&a[3]===1&&a[4]===0&&a[5]===0),'rod must stay anchored');
 const groupsSeen=new Set();const k=(a,x,y)=>a+':'+x+':'+y;const lookup=new Map();
 Object.entries(meta.groups).forEach(([name,f])=>f.forEach(x=>lookup.set(k(x.atlas,x.x,x.y),name)));
 for(const a of b.draws){if(a.length===9&&meta.atlases.includes(a[0].url))groupsSeen.add(lookup.get(k(meta.atlases.indexOf(a[0].url),a[1],a[2])));}
 for(const g of ['idle','west','east','pedal','sit','wave','window','listen','walk-north','walk-south'])assert(groupsSeen.has(g),'missing '+g);
 b.change('night');await tick();await tick();assert(b.draws.some(a=>a[0].url===meta.modes.night.background));
 b.click();assert.equal(b.button.textContent,'Play motion');assert(!b.hasFrame());b.click();assert(b.hasFrame());
 b.visible(false);assert(!b.hasFrame());
 let red=build(true);red.visible(true);await tick();assert.equal(red.getFetches(),0);assert.equal(red.button.textContent,'Play motion');red.click();await tick();await tick();assert(red.ready());
 console.log('PASS: lazy load, all action states', [...groupsSeen].join(', '), 'mode switch, pause, offscreen, reduced-motion opt-in');
})();
