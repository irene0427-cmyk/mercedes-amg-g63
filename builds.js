(() => {
  const key = 'g63.saved-configurations.v1';
  const seat = $('seatChoice');
  const seats = Object.fromEntries(Array.from(seat.options, option => [option.value, option.text]));
  const seatImage = code => 'assets/g63-nappa-' + code + '.jpg';
  let selected = [];
  function records() {
    try {
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      return list.filter(item => item && typeof item.id === 'string' && typeof item.name === 'string' &&
        Number.isInteger(item.color) && names[item.color] && Object.hasOwn(seats,item.seat) && angles.includes(item.angle));
    } catch { return []; }
  }
  function write(list) {
    try { localStorage.setItem(key, JSON.stringify(list)); return true; }
    catch { $('saveStatus').textContent = $('compareStatus').textContent = '브라우저에 저장할 수 없습니다. 저장 공간 설정을 확인해 주세요.'; return false; }
  }
  function showInterior(active) {
    if (active) {
      stop();
      if ($('handButton').getAttribute('aria-pressed') === 'true') $('handButton').click();
    }
    $('exteriorView').hidden = active;
    $('interiorView').hidden = !active;
    $('showInterior').setAttribute('aria-pressed', String(active));
    $('showExterior').setAttribute('aria-pressed', String(!active));
  }
  $('showInterior').onclick = () => showInterior(true);
  $('showExterior').onclick = () => showInterior(false);
  document.querySelectorAll('[data-color]').forEach(button => button.addEventListener('click', () => showInterior(false)));
  function updateSeat() {
    $('interiorPhoto').src = seatImage(seat.value);
    $('interiorPhoto').alt = seats[seat.value] + ' 나파 가죽 G 63 실내';
    $('interiorCaption').textContent = seats[seat.value] + ' 나파 가죽';
    $('seatSample').src = 'assets/samples/' + seat.value + '.webp';
    $('summarySeat').textContent = seats[seat.value] + ' 나파 가죽';
  }
  function element(tag, text) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  }
  function action(text, fn) {
    const button = element('button',text);
    button.type = 'button';
    button.onclick = fn;
    return button;
  }
  function loadBuild(item) {
    stop(); color = item.color; angle = item.angle;
    previews.clear(); refresh(); warm();
    seat.value = item.seat; updateSeat();
    $('buildName').value = item.name;
    $('saveStatus').textContent = '저장한 구성을 불러왔습니다.';
    location.hash = 'studio';
  }
  function draw() {
    const list = records();
    selected = selected.filter(id => list.some(item => item.id === id));
    $('savedHint').textContent = list.length ? '비교할 차량을 최대 3대 선택하세요.' : '외장 컬러와 시트를 선택해 구성을 저장하면 이곳에서 비교할 수 있습니다.';
    const rows = $('savedList'), grid = $('buildCompare');
    rows.replaceChildren(); grid.replaceChildren();
    for (const item of list) {
      const row = element('div'), label = element('label'), check = element('input');
      check.type = 'checkbox'; check.checked = selected.includes(item.id);
      check.disabled = !check.checked && selected.length >= 3;
      check.onchange = () => {
        selected = check.checked ? [...selected,item.id] : selected.filter(id => id !== item.id);
        draw();
        rows.querySelectorAll('input')[list.indexOf(item)]?.focus({preventScroll:true});
      };
      label.append(check,element('span',item.name));
      row.append(label,action('불러오기',()=>loadBuild(item)),action('삭제',()=>{
        if (write(records().filter(entry=>entry.id!==item.id))) draw();
      }));
      rows.append(row);
    }
    for (const id of selected) {
      const item = list.find(entry=>entry.id===id), card = element('article'), photo = element('img'), leather = element('img');
      photo.src = path(330,item.color,true); photo.alt = names[item.color] + ' G 63';
      leather.src = seatImage(item.seat); leather.alt = seats[item.seat] + ' 나파 가죽 실내'; leather.className = 'saved-interior'; leather.loading = 'lazy';
      card.append(photo,element('h4',item.name),element('p',names[item.color]),leather,element('p',seats[item.seat]+' 나파 가죽'));
      grid.append(card);
    }
    grid.style.setProperty('--count',String(Math.max(selected.length,1)));
    $('compareStatus').textContent = selected.length ? selected.length + '대 선택됨' : '';
  }
  seat.onchange = () => {
    updateSeat();
    showInterior(true);
    if (matchMedia('(max-width:760px)').matches) $('showInterior').scrollIntoView({block:'start',behavior:'instant'});
  };
  $('saveBuild').onclick = () => {
    const list = records(), name = $('buildName').value.trim() || names[color] + ' · ' + seats[seat.value];
    const item = {id:crypto.randomUUID(),name,color,seat:seat.value,angle};
    if (!write([...list,item])) return;
    if (selected.length < 3) selected.push(item.id);
    draw(); $('buildName').value = '';
    $('saveStatus').textContent = '이 브라우저에 “' + name + '” 구성을 저장했습니다.';
  };
  window.addEventListener('storage',e=>{if(!e.key || e.key===key) draw();});
  selected = records().slice(0,3).map(item=>item.id);
  updateSeat(); draw();
})();
