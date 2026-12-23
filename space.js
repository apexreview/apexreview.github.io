// Spatial layer: cards that tilt towards the pointer with a moving light, and a zoom into whatever you open.
const SPACE=(()=>{
const quiet=matchMedia('(prefers-reduced-motion: reduce)'),CARD='.tiles a,.cc,.gtile,.sys .demo,.gshow';let on=null,raf=0,ev=null,zoom=null;
const rest=()=>{if(on){on.classList.remove('lift');for(const k of ['--rx','--ry','--px','--py'])on.style.removeProperty(k);on=null}};
const paint=()=>{raf=0;if(!on||!ev)return;const b=on.getBoundingClientRect(),x=Math.min(1,Math.max(0,(ev.clientX-b.left)/b.width)),y=Math.min(1,Math.max(0,(ev.clientY-b.top)/b.height)),s=on.style,amt=Math.min(9,2600/b.width);
 s.setProperty('--ry',((x-.5)*2*amt).toFixed(2)+'deg');s.setProperty('--rx',((.5-y)*2*amt).toFixed(2)+'deg');s.setProperty('--px',((.5-x)*18).toFixed(1)+'px');s.setProperty('--py',((.5-y)*14).toFixed(1)+'px');s.setProperty('--mx',(x*100).toFixed(1)+'%');s.setProperty('--my',(y*100).toFixed(1)+'%')};
const move=e=>{if(quiet.matches)return;const c=e.target.closest?.(CARD);if(c!==on){rest();on=c;c?.classList.add('lift')}if(c){ev=e;raf||=requestAnimationFrame(paint)}};
document.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')move(e)},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')move(e)},{passive:true});
for(const t of ['pointerup','pointercancel'])document.addEventListener(t,e=>{if(e.pointerType!=='mouse')rest()},{passive:true});
document.documentElement.addEventListener('pointerleave',rest);
document.addEventListener('click',e=>{const c=e.target.closest?.('.tiles a,a.cc,a.gtile');if(c&&!e.ctrlKey&&!e.metaKey){const b=c.getBoundingClientRect();zoom={x:b.left+b.width/2,y:b.top+b.height/2,t:Date.now()}}},true);
return{into(draw){const z=zoom;zoom=null;rest();if(!z||Date.now()-z.t>600||quiet.matches||!document.startViewTransition||document.hidden)return draw();
 const r=document.documentElement;r.style.setProperty('--zx',z.x+'px');r.style.setProperty('--zy',z.y+'px');r.classList.add('zooming');const v=document.startViewTransition(draw);v.ready.catch(()=>{});v.finished.catch(()=>{}).then(()=>r.classList.remove('zooming'))}}})();
