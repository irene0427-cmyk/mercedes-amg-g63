(() => {
  const film = document.getElementById('film');
  const progress = document.querySelector('.film-line i');
  film.addEventListener('timeupdate', () => {
    if (film.duration) progress.style.transform='scaleX('+film.currentTime/film.duration+')';
  });
  const dialog=document.getElementById('cinema');
  const player=dialog.querySelector('video');
  let resume=false;
  document.getElementById('watch-film').onclick=()=>{
    resume=!film.paused;
    film.pause();
    player.src=film.src;
    player.muted=true;
    dialog.showModal();
    player.play().catch(()=>{});
  };
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  dialog.onclose=()=>{
    player.pause();
    if(resume)film.play().catch(()=>{});
  };

  for(const panel of document.querySelectorAll('.focus-view')){
    const buttons=[...panel.querySelectorAll('button')];
    const photos=panel.querySelectorAll('img');
    buttons.forEach((button,i)=>{
      button.onclick=()=>{
        const open=button.getAttribute('aria-expanded')!=='true';
        const y=button.getBoundingClientRect().top;
        buttons.forEach((other,j)=>{
          const active=i===j && open;
          other.setAttribute('aria-expanded',String(active));
          document.getElementById(other.getAttribute('aria-controls')).hidden=!active;
          photos[j].setAttribute('aria-hidden',String(i!==j));
        });
        if (matchMedia('(max-width:760px)').matches && y<innerHeight*.6) {
          const shift=button.getBoundingClientRect().top-y;
          if(shift) window.scrollBy({top:shift,behavior:'instant'});
        }
      };
    });
  }

  const row=document.querySelector('.feature-rail');
  const [prev,next]=document.querySelectorAll('.series-head button');
  function arrows(){
    prev.disabled=row.scrollLeft<=2;
    next.disabled=row.scrollLeft>=row.scrollWidth-row.clientWidth-2;
  }
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  function slide(dir){
    const step=row.children[1].offsetLeft-row.children[0].offsetLeft;
    const at=Math.round(row.scrollLeft/step);
    row.scrollTo({left:(at+dir)*step,behavior:reduced.matches?'instant':'smooth'});
  }
  prev.onclick=()=>slide(-1);
  next.onclick=()=>slide(1);
  row.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();slide(e.key==='ArrowRight'?1:-1);
  });
  row.addEventListener('scroll',arrows,{passive:true});
  new ResizeObserver(arrows).observe(row);
  arrows();
  let origin;
  row.ondragstart=e=>e.preventDefault();
  row.onpointerdown=e=>{
    if(e.pointerType!=='mouse'||e.button!==0)return;
    row.setPointerCapture(e.pointerId);
    origin={x:e.clientX,left:row.scrollLeft};
    row.classList.add('dragging');
  };
  row.onpointermove=e=>{if(origin)row.scrollLeft=origin.left+origin.x-e.clientX};
  row.onlostpointercapture=()=>{
    if(!origin)return;
    const dx=row.scrollLeft-origin.left;
    const step=row.children[1].offsetLeft-row.children[0].offsetLeft;
    const target=Math.abs(dx)>35&&Math.abs(dx)<step/2?origin.left+Math.sign(dx)*step:row.scrollLeft;
    origin=null;
    row.classList.remove('dragging');
    row.scrollTo({left:target,behavior:reduced.matches?'instant':'smooth'});
  };

  if(!reduced.matches && 'IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('seen');reveal.unobserve(entry.target)}
    }),{rootMargin:'0px 0px -6% 0px'});
    document.querySelectorAll('.statement,.lead,.split-stat,.focus-section h2,.series-head,.wide-photo,.horizon').forEach(el=>{
      el.classList.add('story-enter');reveal.observe(el);
    });
    document.documentElement.classList.add('story-ready');
  }
})();

(() => {
  const video = document.getElementById('trail-film');
  const toggle = document.getElementById('trail-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = !('IntersectionObserver' in window);
  let manual = null;
  const render = () => {
    toggle.textContent = video.paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', video.paused ? '오프로드 영상 재생' : '오프로드 영상 일시정지');
  };
  function sync() {
    if (!inView || document.hidden || !(manual ?? !reduced.matches)) {
      video.pause();
      return;
    }
    video.play().catch(render);
  }
  video.muted = true;
  toggle.hidden = false;
  toggle.addEventListener('click', () => { manual = video.paused; sync(); });
  video.addEventListener('play', render);
  video.addEventListener('pause', render);
  video.addEventListener('error', () => {
    toggle.hidden = true;
    video.style.display = 'none';
    video.parentElement.style.background = 'center / cover url("assets/story/ridge.jpg")';
  });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', () => { manual = null; sync(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.18;
      sync();
    }, {threshold:[0,0.18]}).observe(video);
  } else sync();
})();
