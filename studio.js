const angles = Array.from({length:36}, (_, i) => i * 10);
const names = ['옵시디안 블랙','폴라 화이트','브릴리언트 블루 메탈릭','에메랄드 그린 메탈릭','셀레나이트 그레이 메탈릭'];
const stage = $('stage'), car = $('car'), spin = $('spin');
let angle = 330, color = 0, origin, timer, idle, generation = 0;
const previews = new Map();
function path(a,c,detail=false) {
  return (c < 2 ? 'assets/official/' : 'assets/paint-preview/') + c + '/' + String(a).padStart(3,'0') + (detail ? '' : '-preview') + '.webp';
}
function frame(url) {
  const image = new Image();
  image.src = url;
  return image.decode().then(() => image);
}
function preview(a,c) {
  const url = path(a,c);
  if (!previews.has(url)) previews.set(url,frame(url).catch(error => { previews.delete(url); throw error; }));
  return previews.get(url);
}
function refresh() {
  const current = ++generation;
  clearTimeout(idle);
  preview(angle,color).then(image => { if(current === generation) car.src = image.src; }).catch(()=>{});
  idle = setTimeout(() => {
    if(current !== generation) return;
    frame(path(angle,color,true)).then(image => { if(current === generation) car.src = image.src; }).catch(()=>{});
  },140);
  const summaryCar = $('summaryCar');
  const summaryPath = path(330,color,true);
  if (summaryCar.getAttribute('src') !== summaryPath) {
    summaryCar.src = summaryPath;
    summaryCar.alt = names[color] + ' G 63';
  }
  document.dispatchEvent(new CustomEvent('exteriorchange',{detail:{angle,color}}));
  $('dealerChoice').href = color < 2
    ? 'https://www.mercedes-benz.co.kr/passengercars/buy/new-car/product.html/' + ['MBM2NDSGKO','MB5GBOLI2K'][color]
    : 'https://www.mercedes-benz.co.kr/passengercars/models/suv/g-class/amg.html';
  $('dealerChoice').textContent = color < 2 ? '공식 스토어에서 구매 문의' : '국내 공식 모델 보기';
  car.alt = names[color] + ' G 63 · ' + angle + '도';
  stage.setAttribute('aria-valuenow',angle);
  document.querySelectorAll('[data-angle]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.angle===angle)));
  $('bearing').textContent = angle + '°';
  $('paintName').textContent = $('summaryPaint').textContent = names[color];
  document.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.color)===color));
}
async function warm() {
  const selected=color, start=angle;
  for(let i=0;i<36;i++){
    if(selected!==color) return;
    const delta=Math.ceil(i/2)*(i%2 ? 1 : -1);
    await preview((start+delta*10+360)%360,selected).catch(()=>{});
  }
}
function rotate(steps,start=angle){
  const next=((start+steps*10)%360+360)%360;
  if(next!==angle){angle=next;refresh();}
}
function stop(){
  clearInterval(timer); timer=null;
  spin.textContent='자동 회전'; spin.setAttribute('aria-pressed','false');
}
spin.onclick=()=>{
  if(timer) return stop();
  warm(); rotate(1); timer=setInterval(()=>rotate(1),115);
  spin.textContent='회전 멈춤'; spin.setAttribute('aria-pressed','true');
};
stage.onpointerdown=e=>{
  if(e.button!==0 || !e.isPrimary) return;
  stop(); origin={x:e.clientX,angle,id:e.pointerId}; stage.setPointerCapture(e.pointerId);
};
stage.onpointermove=e=>{
  if(origin && e.pointerId===origin.id) rotate(Math.round((e.clientX-origin.x)/Math.max(7,stage.clientWidth/52)),origin.angle);
};
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=()=>{origin=null;};
stage.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
  e.preventDefault();stop();
  if(e.key==='Home'||e.key==='End'){angle=e.key==='Home'?0:350;refresh();}
  else rotate(e.key==='ArrowRight'?1:-1);
};
document.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>{stop();angle=+b.dataset.angle;refresh();});
document.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{
  stop();color=+b.dataset.color;previews.clear();refresh();warm();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
new IntersectionObserver(entries=>{if(entries[0].isIntersecting)warm();else stop();},{rootMargin:'240px'}).observe(stage);
refresh();

function setCarZoom(active){
  car.style.transform=active?'scale(1.22)':'';
  const button=$('carZoom');
  button.setAttribute('aria-pressed',String(active));
  button.textContent=active?'전체 보기':'차량 확대';

}
$('carZoom').onclick=()=>setCarZoom($('carZoom').getAttribute('aria-pressed')!=='true');
