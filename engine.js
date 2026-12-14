const stage = document.querySelector('#engineStage');
const film = document.querySelector('#engineFilm');
const poster = document.querySelector('#enginePoster');
const toggle = document.querySelector('#explodeToggle');
const zoom = document.querySelector('#engineZoom');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let locked = false, hovered = false, position = 0, pending = 0, previous = 0;
function showFrame() {
  if (!Number.isFinite(film.duration) || film.seeking) return;
  const time = Math.round(position * 48) / 30;
  if (Math.abs(film.currentTime - time) > .005) film.currentTime = time;
}
function advance(now) {
  const target = Number(locked || hovered);
  const step = Math.min(90, now - previous) / 1600;
  previous = now;
  position = reducedMotion.matches ? target : position + Math.sign(target-position)*Math.min(step,Math.abs(target-position));
  showFrame();
  pending = position === target ? 0 : requestAnimationFrame(advance);
}
function update() {
  const open = locked || hovered;
  poster.src = 'assets/engine/' + (open ? 'open' : 'closed') + '.jpg';
  poster.alt = open ? 'V8 엔진 분해 상태' : 'V8 엔진 조립 상태';
  toggle.textContent = locked ? '다시 조립하기' : '분해 상태 고정';
  toggle.setAttribute('aria-pressed',String(locked));
  if (!pending) { previous = performance.now(); pending = requestAnimationFrame(advance); }
}
stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;update();}});
stage.addEventListener('pointerleave',()=>{hovered=false;update();});
function toggleLock(){ locked=!locked; if(!locked)hovered=false; update(); }
toggle.addEventListener('click',toggleLock);
stage.addEventListener('click',toggleLock);
zoom.addEventListener('click',()=>{
  const enabled=stage.classList.toggle('zoom');
  stage.style.setProperty('--ex','50%');stage.style.setProperty('--ey','50%');
  zoom.setAttribute('aria-pressed',String(enabled));
  zoom.textContent=enabled?'전체 보기':'확대 보기';
});
stage.addEventListener('pointermove',e=>{
  if(!stage.classList.contains('zoom'))return;
  const rect=stage.getBoundingClientRect();
  stage.style.setProperty('--ex',100*(e.clientX-rect.left)/rect.width+'%');
  stage.style.setProperty('--ey',100*(e.clientY-rect.top)/rect.height+'%');
});
film.addEventListener('loadeddata',()=>{showFrame();stage.classList.add('ready');});
film.addEventListener('seeked',showFrame);
film.addEventListener('error',()=>stage.classList.remove('ready'));
const observer=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return;
  observer.disconnect();film.preload='auto';film.src='assets/engine/cutaway.mp4';film.load();
},{rootMargin:'500px'});
observer.observe(stage);
