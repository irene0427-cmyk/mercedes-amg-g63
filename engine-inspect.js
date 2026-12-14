const stage = document.querySelector('#engineStage');
const poster = document.querySelector('#enginePoster');
const toggle = document.querySelector('#explodeToggle');
const zoom = document.querySelector('#engineZoom');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const frames = [];
let locked = false, hovered = false, position = 0, last = 0, raf = 0, loaded = false;
function tick(now) {
  const target = locked || hovered ? 36 : 0;
  const delta = Math.min(90, now-last) / 50;
  position += Math.sign(target-position)*Math.min(delta,Math.abs(target-position));
  last = now;
  const index = Math.round(position);
  poster.src = frames[index].src;
  stage.classList.toggle('open',position===36);
  raf = position === target ? 0 : requestAnimationFrame(tick);
}
function update(){
  const open = locked || hovered;
  toggle.setAttribute('aria-pressed',String(locked));
  toggle.textContent = locked ? '다시 조립하기' : '엔진 분해하기';
  stage.classList.toggle('open', open && (!loaded || reduce.matches || position===36));
  if (!loaded || reduce.matches) {
    cancelAnimationFrame(raf); raf=0;
    position=open?36:0;
    if (!open) poster.src='assets/engine/closed.jpg';
    return;
  }
  if (!raf){ last=performance.now(); raf=requestAnimationFrame(tick); }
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
      const image=new Image();
      image.src=i===0?'assets/engine/closed.jpg':i===36?'assets/engine/v8-exploded.webp':'assets/engine/sequence/'+i+'.webp';
      await image.decode();
      frames.push(image);
    }
    loaded=true;update();
  }catch{update();}
},{rootMargin:'450px'});
observer.observe(stage);
