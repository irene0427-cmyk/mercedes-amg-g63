const stage = document.querySelector('#engineStage');
const poster = document.querySelector('#enginePoster');
const toggle = document.querySelector('#explodeToggle');
const zoom = document.querySelector('#engineZoom');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const frames = [];
let locked=false, hovered=false, position=0, last=0, raf=0, failed=false;
const frameUrl=i=>'assets/m177/'+String(i).padStart(2,'0')+'.webp?v=3';
const slider=document.querySelector('#engineScrub');
const percent=document.querySelector('#enginePercent');
function displayFrame(i){
  poster.src=frameUrl(i);
  slider.value=i;
  document.dispatchEvent(new CustomEvent('engineframe',{detail:{index:i,url:poster.src}}));
  const label=Math.round(i*100/36)+'%';
  percent.value=label;
  slider.setAttribute('aria-valuetext',label);
}
slider.addEventListener('input',()=>{
  cancelAnimationFrame(raf);raf=0;hovered=false;
  position=Number(slider.value);locked=position===36;
  toggle.setAttribute('aria-pressed',String(locked));
  toggle.textContent=locked?'다시 조립하기':'엔진 분해하기';
  displayFrame(position);
});
function tick(now) {
  const target=locked || hovered ? 36 : 0;
  const step=Math.min(70,now-last)/48;
  const next=position+Math.sign(target-position)*Math.min(step,Math.abs(target-position));
  const i=Math.round(next);
  if(frames[i] || i===0){position=next;displayFrame(i);}
  last=now;
  raf=position===target ? 0 : requestAnimationFrame(tick);
}
function update(){
  const open=locked || hovered;
  toggle.setAttribute('aria-pressed',String(locked));
  toggle.textContent=locked?'다시 조립하기':'엔진 분해하기';
  if(reduce.matches || failed){
    cancelAnimationFrame(raf);raf=0;position=open?36:0;displayFrame(position);return;
  }
  if(!raf){last=performance.now();raf=requestAnimationFrame(tick);}
}
stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;update();}});
stage.addEventListener('pointerleave',()=>{hovered=false;update();});
function toggleLock(){locked=!locked;if(!locked)hovered=false;update();}
toggle.onclick=stage.onclick=toggleLock;
zoom.onclick=()=>{const active=stage.classList.toggle('zoom');zoom.setAttribute('aria-pressed',String(active));zoom.textContent=active?'전체 보기':'확대 보기';};
stage.onpointermove=e=>{if(!stage.classList.contains('zoom'))return;const r=stage.getBoundingClientRect();stage.style.setProperty('--ex',100*(e.clientX-r.left)/r.width+'%');stage.style.setProperty('--ey',100*(e.clientY-r.top)/r.height+'%');};
stage.classList.add('enhanced');
const observer=new IntersectionObserver(async entries=>{
  if(!entries.some(e=>e.isIntersecting))return;
  observer.disconnect();
  try{
    for(let i=0;i<=36;i++){
      const image=new Image();image.src=frameUrl(i);await image.decode();frames[i]=image;
    }
  }catch{failed=true;update();}
},{rootMargin:'450px'});
observer.observe(stage);
