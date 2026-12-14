(() => {
  const button = $('handButton'), feed = $('feed'), dot = $('palm');
  let session, modelPromise;

  const guide = $('handGuide'), toggle = $('guideToggle');
  function showGuide(open) {
    guide.hidden = !open;
    toggle.hidden = !session;
    toggle.setAttribute('aria-expanded',String(open));
    toggle.textContent = open ? '안내 닫기' : '동작 안내';
  }
  toggle.onclick=()=>{
    if (!session) return;
    session.manualGuide = true;
    showGuide(guide.hidden);
  };
  async function loadModel() {
    const { HandLandmarker, FilesetResolver } = await import('./assets/hand/vision.mjs');
    return HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks('assets/hand/wasm'), {
      baseOptions: {modelAssetPath:'assets/hand/hand.task'}, runningMode:'VIDEO', numHands:1
    });
  }
  function status(message, help='') {
    $('handPanel').hidden = !message;
    if ($('handHint').textContent !== message) $('handHint').textContent = message;
    if ($('handHelp').textContent !== help) $('handHelp').textContent = help;
  }
  function release(s) {
    s.x = undefined;
    s.spread = undefined;
    dot.hidden = true;
  }
  function end(message='') {
    const s = session;
    session = null;
    showGuide(false);
    if (s) {
      cancelAnimationFrame(s.frame);
      s.stream?.getTracks().forEach(t => t.stop());
      feed.srcObject = null;
      release(s);
    }
    $('mirror').hidden = true;
    $('handLabel').textContent = '손으로 회전';
    button.setAttribute('aria-pressed','false');
    status(message, message ? '드래그나 방향키로도 회전할 수 있어요.' : '');
  }
  function move(s, hand, now) {
    if (!hand) {
      release(s);
      status('카메라에 한 손을 보여주세요.', '손이 보이면 흰 점이 나타납니다.');
      return;
    }
    const center = axis => (hand[0][axis]+hand[5][axis]+hand[9][axis]+hand[17][axis])/4;
    const x = 1-center('x');
    dot.hidden = false;
    dot.style.left = x*100+'%';
    dot.style.top = center('y')*100+'%';
    s.firstSeen ??= now;
    if (!s.manualGuide && !guide.hidden && now-s.firstSeen>7500) showGuide(false);
    status('손을 좌우로 움직여 회전하세요.', '엄지와 검지를 벌리면 확대, 모으면 축소됩니다.');
    // Re-anchor on acquisition. Hysteresis prevents toggling at a frame boundary.
    if (s.x === undefined) s.anchor = s.x = x;
    s.x += (x-s.x)*0.55;
    const delta = (s.x-s.anchor)*52;
    if (Math.abs(delta) >= .86) {
      const steps = Math.round(delta);
      rotate(steps);
      s.anchor += steps/52;
    }
    const distance = (i,j) => Math.hypot((hand[i].x-hand[j].x)*feed.videoWidth,
      (hand[i].y-hand[j].y)*feed.videoHeight);
    // Measure change from the first pose so an open hand can rotate at normal scale.
    const spread = distance(4,8)/Math.max(1,distance(5,17));
    if (s.spread === undefined) s.reference = s.spread = spread;
    s.spread += .5*(spread-s.spread);
    const zoomed = $('carZoom').getAttribute('aria-pressed')==='true';
    if (zoomed) {
      s.reference = Math.max(s.reference,s.spread);
      if (s.spread < .40 || (s.reference-s.spread > .40 && s.spread < .76)) {
        setCarZoom(false);
        s.reference = s.spread;
      }
    } else {
      s.reference = Math.min(s.reference,s.spread);
      if (s.spread > .78 && s.spread-s.reference > .36) {
        setCarZoom(true);
        s.reference = s.spread;
      }
    }
  }
  function track(s,now) {
    if (s!==session) return;
    if (feed.readyState>=2 && feed.currentTime!==s.time && now-s.last>=48) {
      s.last=now;
      s.time=feed.currentTime;
      try { move(s,s.model.detectForVideo(feed,now).landmarks[0],now); }
      catch { return end('손 인식이 중단되었어요. 다시 켜주세요.'); }
    }
    s.frame=requestAnimationFrame(t=>track(s,t));
  }
  button.onclick=async()=>{
    if (session) return end();
    if (!navigator.mediaDevices?.getUserMedia) return end('카메라를 지원하는 브라우저에서 사이트를 직접 열어주세요.');
    stop();
    const s = session = {last:-100};
    showGuide(true);
    button.setAttribute('aria-pressed','true');
    $('handLabel').textContent='카메라 끄기';
    status('카메라 접근을 허용해주세요.', '영상은 기기에서만 처리되며 저장되지 않습니다.');
    try {
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480},audio:false});
      if (session!==s) return stream.getTracks().forEach(t=>t.stop());
      s.stream=stream;
      stream.getVideoTracks()[0].onended=()=>{if(session===s) end('카메라 연결이 끊겼어요.');};
      feed.srcObject=stream;
      $('mirror').hidden=false;
      status('손 인식을 준비하고 있어요.', '영상은 기기에서만 처리되며 저장되지 않습니다.');
      await feed.play();
      if (session!==s) return;
      modelPromise ??= loadModel().catch(err=>{modelPromise=null;throw err;});
      s.model=await modelPromise;
      if(session===s) track(s,performance.now());
    } catch(err) {
      if (session!==s) return;
      end(err.name==='NotAllowedError' ? '브라우저에서 카메라 권한을 허용한 뒤 다시 시도해주세요.' :
        s.stream ? '손 인식을 시작하지 못했어요. 페이지를 새로고침해주세요.' : '카메라 연결과 다른 앱의 사용 여부를 확인해주세요.');
    }
  };
  for(const event of ['pointerdown','keydown']) stage.addEventListener(event,()=>end());
  $('orbitAngle').addEventListener('input',()=>end());
  spin.addEventListener('click',()=>end());
  $('showInterior').addEventListener('click',()=>end());
  document.addEventListener('visibilitychange',()=>{if(document.hidden) end();});
  window.addEventListener('pagehide',()=>end());
  new IntersectionObserver(([entry])=>{if(!entry.isIntersecting) end();}).observe($('exteriorView'));
})();

(() => {
  const dial = $('orbitAngle');
  function paint(el) {
    const fraction = (el.value-el.min)/(el.max-el.min);
    el.style.setProperty('--fill', 'calc('+fraction*100+'% + '+(7-14*fraction)+'px)');
  }
  function sync() {
    dial.value=angle;
    dial.setAttribute('aria-valuetext',angle+'도');
    paint(dial);
  }
  dial.addEventListener('input',()=>{
    stop();
    rotate(Number(dial.value)/10,0);
    sync();
  });
  document.addEventListener('exteriorchange',sync);
  document.addEventListener('engineframe',()=>paint($('engineScrub')));
  const controls = document.querySelectorAll('input[type=range]');
  const update = ()=>controls.forEach(paint);
  document.addEventListener('input',event=>{if(event.target.type==='range') update();});
  sync();
  update();
})();
