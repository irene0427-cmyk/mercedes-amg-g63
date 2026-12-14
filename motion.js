(() => {
  const title = document.querySelector('#detailTitle');
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .95) title.classList.replace('waiting','revealed');
      else if (!entry.isIntersecting) {
        title.classList.remove('revealed');
        title.classList.add('waiting');
      }
    }, {rootMargin:'0px 0px -15% 0px', threshold:[0,.95]});
    title.classList.add('waiting');
    reveal.observe(title);
  }

  const end = document.querySelector('.end-rail');
  const controls = document.querySelector('.end-controls');
  const [prev, next] = controls.querySelectorAll('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const index = () => Math.round(end.scrollLeft / Math.max(1, end.clientWidth));
  function move(step) {
    end.scrollTo({left: (index() + step) * end.clientWidth, behavior: reduced.matches ? 'instant' : 'smooth'});
  }
  function updateControls() {
    controls.querySelector('output').textContent = (index() + 1) + ' / 3';
    prev.disabled = index() === 0;
    next.disabled = index() === 2;
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  end.addEventListener('scroll', updateControls, {passive:true});
  end.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    move(e.key === 'ArrowLeft' ? -1 : 1);
  });
  updateControls();
  document.addEventListener('exteriorchange', ({detail}) => {
    for (const img of end.querySelectorAll('[data-view]')) {
      const url = path(Number(img.dataset.view), detail.color, true);
      if (img.getAttribute('src') !== url) img.src = url;
    }
  });
  for (const rail of [end, document.querySelector('#rail')]) {
    let drag;
    let settling;
    function restoreSnap() {
      clearTimeout(settling);
      rail.classList.remove('settling');
    }
    rail.addEventListener('scrollend', restoreSnap);
    rail.addEventListener('dragstart', e => e.preventDefault());
    rail.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('button,a')) return;
      drag = {id:e.pointerId, x:e.clientX, left:rail.scrollLeft};
      restoreSnap();
      rail.classList.add('dragging');
      rail.setPointerCapture(e.pointerId);
    });
    rail.addEventListener('pointermove', e => {
      if (drag?.id === e.pointerId) rail.scrollLeft = drag.left + drag.x - e.clientX;
    });
    function finish(e) {
      if (drag?.id !== e.pointerId) return;
      const stride = rail.children[1].offsetLeft - rail.children[0].offsetLeft || rail.clientWidth;
      const delta = rail.scrollLeft - drag.left;
      const target = Math.abs(delta) > 42 && Math.abs(delta) < stride / 2
        ? Math.round(drag.left / stride) + Math.sign(delta) : Math.round(rail.scrollLeft / stride);
      drag = null;
      rail.classList.replace('dragging', 'settling');
      settling = setTimeout(restoreSnap, 850);
      rail.scrollTo({left:target * stride, behavior:reduced.matches ? 'instant' : 'smooth'});
    }
    rail.addEventListener('lostpointercapture', finish);
  }

  const figure = document.querySelector('.cabin-views');
  const shots = [...figure.querySelectorAll('img')];
  const chapters = [...document.querySelectorAll('.cabin-copy article')];
  function skeleton(img) {
    const update = () => img.classList.toggle('media-wait', !img.complete);
    img.addEventListener('load', update);
    img.addEventListener('error', update);
    update();
  }
  document.querySelectorAll('.details .card img,.herit-grid figure img,.measure figure img').forEach(skeleton);
  skeleton(document.querySelector('#car'));
  const grid = figure.closest('.cabin-grid');
  const track = grid.parentElement;
  const nav = document.querySelector('.nav');
  let pinTop = 0;
  function sizeCabin() {
    const header = nav.offsetHeight;
    pinTop = Math.max(header+12, (innerHeight + header - grid.offsetHeight) / 2);
    grid.style.setProperty('--pin-top',pinTop+'px');
    schedule();
  }
  function syncCabin() {
    const box = track.getBoundingClientRect();
    const travel = Math.max(1,box.height-grid.offsetHeight);
    const progress = Math.min(1,Math.max(0,(pinTop-box.top)/travel));
    const active = Math.min(chapters.length-1,Math.floor(progress*chapters.length));
    chapters.forEach((chapter,i)=>{
      chapter.classList.toggle('current',i===active);
      chapter.setAttribute('aria-hidden', String(i!==active));
    });
    shots.forEach((img,i) => {
      img.classList.toggle('current', i === active);
      img.setAttribute('aria-hidden', String(i !== active));
    });
    figure.classList.toggle('media-wait', !shots[active].complete);
  }
  let pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {pending = false; syncCabin();});
  }
  shots.forEach(img => {img.onload = schedule; img.onerror = schedule;});
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', sizeCabin);
  new ResizeObserver(sizeCabin).observe(grid);
  sizeCabin();
  syncCabin();
})();
