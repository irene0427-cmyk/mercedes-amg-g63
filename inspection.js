(()=>{
const by=id=>document.getElementById(id);
const panel=id=>by(id).closest('details');
let currentFrame=0,frameURL=by('enginePoster').src;
const parts=[{xy:[52,40,53,12],visible:6},{xy:[51,50,37,43],visible:19},{xy:[49,61,47,79],visible:16}];
function inspect(){
  if(!panel('part').open)return;
  const sel=by('part'),p=parts[sel.selectedIndex],t=currentFrame/36;
  const x=p.xy[0]+(p.xy[2]-p.xy[0])*t,y=p.xy[1]+(p.xy[3]-p.xy[1])*t;
  const img=by('partCrop');img.style.transformOrigin=x+'% '+y+'%';
  if(img.src!==frameURL)img.src=frameURL;
  by('partRead').textContent=sel.value+' · '+Math.round(t*100)+'% · '+(currentFrame>=p.visible?'분리 위치 관찰':'장착 위치 관찰');
}
document.addEventListener('engineframe',e=>{currentFrame=e.detail.index;frameURL=e.detail.url;inspect();});
by('part').onchange=inspect;panel('part').ontoggle=inspect;
function rpm(changed){
  let a=Number(by('rpmLow').value),b=Number(by('rpmHigh').value);
  if(a>=b){if(changed==='rpmHigh')a=b-100;else b=a+100;}
  by('rpmLow').value=a;by('rpmHigh').value=b;
  function bar(id,start,end){by(id).style.left=(start-1000)/50+'%';by(id).style.width=Math.max(0,end-start)/50+'%';}
  bar('sampleBand',a,b);const low=Math.max(a,2500),high=Math.min(b,3500);bar('overlap',low,high);
  by('rpmRead').textContent=a.toLocaleString()+'–'+b.toLocaleString()+' rpm 중 공식 최대 토크 구간과 겹치는 비율 '+Math.round(Math.max(0,high-low)/(b-a)*100)+'%';
}
for(const id of ['rpmLow','rpmHigh'])by(id).oninput=()=>rpm(id);rpm();
const wheels=['앞 왼쪽','앞 오른쪽','뒤 왼쪽','뒤 오른쪽'];let wheel=0;
function drive(){
  const locked=by(wheel<2?'frontLock':'rearLock').checked;
  [...by('wheels').children].forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===wheel));b.classList.toggle('coupled',locked&&(i>>1)===(wheel>>1));});
  by('driveRead').textContent=wheels[wheel]+(locked?' ↔ '+wheels[wheel^1]+' · 같은 속도로 회전':' · 반대쪽 바퀴와 회전 속도가 달라질 수 있음');
}
wheels.forEach((label,i)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{wheel=i;drive();};by('wheels').append(b);});
by('frontLock').onchange=by('rearLock').onchange=drive;drive();

})();
