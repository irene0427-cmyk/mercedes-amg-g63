const line=document.querySelector('.reading-line');
let scheduled=false;
function drawProgress(){
  const extent=document.documentElement.scrollHeight-window.innerHeight;
  const progress=extent>0?Math.max(0,Math.min(1,window.scrollY/extent)):0;
  line.style.transform='scaleX('+progress+')';
  scheduled=false;
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(drawProgress);}}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
window.addEventListener('load',schedule);
schedule();

for(const pin of document.querySelectorAll('.detail-pin')){
  const button=pin.querySelector('button'),note=pin.querySelector('p');
  const name = pin.closest('.card').querySelector('h3').textContent;
  let pinned = false;
  function show(open) {
    note.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', name + (open ? ' 설명 닫기' : ' 설명 열기'));
  }
  function close() { pinned = false; show(false); }
  button.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(true); });
  pin.addEventListener('pointerleave', () => { if (!pinned) show(false); });
  button.addEventListener('click',()=>{pinned=!pinned;show(pinned);});
  pin.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  document.addEventListener('pointerdown',e=>{if(!pin.contains(e.target))close();});
  document.querySelector('#rail').addEventListener('scroll',close,{passive:true});
}

const specSection=document.querySelector('.specs');
const numbers=[...specSection.querySelectorAll('[data-count]')];
const format=new Intl.NumberFormat('ko-KR');
for(const el of numbers){
  el.parentElement.setAttribute('aria-label',el.parentElement.textContent.trim());
  el.setAttribute('aria-hidden','true');
}
const observer=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return;
  observer.disconnect();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(reduced.matches)return;
  const start=performance.now();
  function draw(time){
    const t=reduced.matches?1:Math.min(1,(time-start)/850);
    for(const el of numbers)el.textContent=format.format(Math.round(Number(el.dataset.count)*(1-(1-t)**3)));
    if(t<1)requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
},{threshold:.22});
observer.observe(specSection);
