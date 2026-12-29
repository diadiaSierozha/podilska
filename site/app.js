/* Сайт Подільської конференції — тестова версія. Звичайний JS без збирання.
   Дані: data/news.json (новини з Telegram), data/churches.json (громади), data/oblasti.geojson (межі областей),
   data/dytiachyi.json (матеріали дитячого відділу), data/istoriia.json (архів історії). Маршрути — через #назва. */
{
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cache = {};
const load = f => cache[f] ??= fetch('data/' + f).then(r => { if (!r.ok) throw new Error(f); return r.json(); });

const OBL = {
  'Вінницька':   {c:'#1f4fd1', g:'Вінницька область'},
  'Хмельницька': {c:'#f6a80e', g:'Хмельницька область'},
  'Житомирська': {c:'#14a26b', g:'Житомирська область'}
};
const MONTHS = ['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
const fmtDate = iso => { const d = new Date(iso); return isNaN(d) ? '' : `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const size = b => b > 1e6 ? (b/1e6).toFixed(1).replace('.', ',') + ' МБ' : Math.max(1, Math.round(b/1e3)) + ' КБ';

/* ---------- значки (лінійні, 24×24) ---------- */
const P = {
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  news:'<path d="M4 4h13v16H6a2 2 0 0 1-2-2zM17 8h3v10a2 2 0 0 1-2 2"/><path d="M8 8h5M8 12h5M8 16h3"/>',
  church:'<path d="M12 2v4M10 4h4M6 21V11l6-5 6 5v10"/><path d="M3 21h18M10 21v-4a2 2 0 0 1 4 0v4"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3.2-6 6.5-6s6 2 6.5 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16.5 14c2.7.2 4.6 2 5 5"/>',
  heart:'<path d="M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.2-8 11-8 11z"/>',
  download:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  send:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
  layers:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  calendar:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
  star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  bookopen:'<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>',
  more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  /* відділи */
  kids:'<circle cx="12" cy="7" r="3.5"/><path d="M5 21c.6-5 3.4-8 7-8s6.4 3 7 8"/>',
  youth:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  path:'<path d="M3 20 9.5 6l4 8 2.5-4L21 20z"/>',
  family:'<circle cx="7.5" cy="7" r="3"/><circle cx="16.5" cy="7" r="3"/><path d="M2 20c.5-4 2.8-6 5.5-6s5 2 5.5 6M11 20c.5-4 2.8-6 5.5-6s5 2 5.5 6"/>',
  women:'<circle cx="12" cy="8" r="5"/><path d="M12 13v8M8.5 17.5h7"/>',
  health:'<path d="M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.2-8 11-8 11z"/><path d="M8 11h2l1-2 2 4 1-2h2"/>',
  book:'<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
  music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  talk:'<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/>',
  hand:'<path d="M11 14h2a2 2 0 0 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.8-2.9l-4.2 3.9"/><path d="m2 15 6 6"/>',
  shield:'<path d="M12 2 20 5v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z"/><path d="m9 12 2 2 4-4"/>'
};
const ico = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
const arrow = t => `<span class="link-arrow">${t} ${ico('arrow')}</span>`;

const DEPTS = [
  {id:'dytiachyi', name:'Дитячий відділ', d:'Суботня школа для дітей, свята, матеріали для вчителів і батьків', i:'kids', live:true},
  {id:'molod', name:'Молодіжний відділ', d:'Молодіжні зустрічі, табори, служіння молоді', i:'youth'},
  {id:'slidopyty', name:'Слідопити', d:'Клуби слідопитів і шукачів пригод, зльоти', i:'path'},
  {id:'simia', name:'Сім\'я', d:'Підтримка сімей, семінари, Тиждень сім\'ї', i:'family'},
  {id:'zhinochyi', name:'Жіноче служіння', d:'Зустрічі, програми, підтримка жінок', i:'women'},
  {id:'zdorovia', name:'Здоров\'я', d:'Клуби здоров\'я, лекції, програми', i:'health'},
  {id:'subotnia', name:'Суботня школа й особисте служіння', d:'Уроки, місія, Школа Біблії', i:'book'},
  {id:'muzyka', name:'Музика', d:'Музичні лідери громад, ноти, навчання', i:'music'},
  {id:'komunikatsii', name:'Комунікації', d:'Новини Поділля, медіа громад, соцмережі', i:'talk'},
  {id:'sotsialne', name:'Соціальне служіння', d:'Допомога людям, соціальні центри, волонтери', i:'hand'},
  {id:'kapelany', name:'Капеланське служіння', d:'Капелани в громадах, лікарнях і війську', i:'shield'}
];

/* теми групи «ВДС Поділля» → розділи сторінки */
const KID_GROUPS = [
  {t:'Суботня школа за віком', i:'bookopen', topics:['Джерельце (3-5 років)','Струмочок (6-9 років)','Подолання (10-14 років)']},
  {t:'Свята й особливі дні', i:'star', topics:['Новий рік, Різдво','1 вересня','Жатва','Весна. Мама. Жінка.','День матері','День тата ( дідусь)','Благословіння на літо, подяка за навчальний рік','Благословення новонародженого']},
  {t:'Для дитячих служителів', i:'users', topics:['Проповіді','Дитячі історії','Канікулярки','Книги, матеріали','Cім\'я. Сценарії','Питання-відповіді','Місійні вісті для дітей','Ідеї для служіння']},
  {t:'Для батьків', i:'family', topics:['Для батьків']},
  {t:'Оголошення', i:'bell', topics:['Оголошення']}
];

/* ---------- новини: заголовок і текст ---------- */
const headline = n => {
  const first = n.text.split('\n').map(s => s.trim()).find(Boolean) || n.title;
  if (first.length <= 140) return first;
  const cut = first.slice(0, 120); return cut.slice(0, cut.lastIndexOf(' ')) + '…';
};
const bodyText = n => {
  const lines = n.text.split('\n').map(s => s.trim()).filter(Boolean);
  return headline(n) === lines[0] ? lines.slice(1).join('\n') : n.text;
};
const meta = n => `<span class="meta">${ico('clock')}${fmtDate(n.date)}</span>`;
const newsCard = n => `<a class="ncard" href="#novyna-${n.id}">
  <div class="ph">${n.photos[0] ? `<img loading="lazy" src="${esc(n.photos[0])}" alt="">` : ''}<span class="tag">Новини</span></div>
  <div class="in"><h3>${esc(headline(n))}</h3><p>${esc(bodyText(n).slice(0, 220))}</p>${meta(n)}</div></a>`;

const pageHead = (crumb, title, text, extra = '') => `<section class="phead"><div class="wrap">
  <div class="crumbs"><a href="#">Головна</a> / ${crumb}</div>
  <h1>${title}</h1>${text ? `<p>${text}</p>` : ''}${extra}</div></section>`;
const sfield = (id, ph) => `<label class="sfield">${ico('search')}<input id="${id}" type="search" placeholder="${ph}" aria-label="${ph}"></label>`;

/* ---------- головна ---------- */
async function home() {
  const [news, ch] = await Promise.all([load('news.json'), load('churches.json')]);
  let kids = [];
  try { kids = await load('dytiachyi.json'); } catch (e) {}
  const lead = news.find(n => n.photos.length) || news[0];
  const rest = news.filter(n => n !== lead).slice(0, 6);
  const nCh = ch.filter(c => !c.group).length, nGr = ch.length - nCh;
  app.innerHTML = `
  <section class="hero"><div class="wrap">
    <div>
      <div class="eyebrow">Подільська конференція</div>
      <h1>Церква адвентистів сьомого дня <span>на Поділлі</span></h1>
      <p class="lead">Громади Вінницької, Житомирської й Хмельницької областей. Новини, адреси богослужінь і матеріали для служіння — в одному місці.</p>
      <div class="btns"><a class="btn" href="#tserkvy">${ico('pin')}Знайти громаду поруч</a><a class="btn light" href="#novyny">Читати новини</a></div>
      <div class="stats">
        <div class="stat"><b>${nCh}</b><span>церков</span></div>
        <div class="stat"><b>${nGr}</b><span>груп</span></div>
        <div class="stat"><b>3</b><span>області</span></div>
        <div class="stat"><b>4 336</b><span>членів церкви</span></div>
      </div>
    </div>
    <div class="feature-wrap">
      <div class="float-badge"><span class="ic y">${ico('send')}</span><span><b>Новини щодня</b>з каналу «Новини Поділля»</span></div>
      <a class="feature" href="#novyna-${lead.id}">
        ${lead.photos[0] ? `<img src="${esc(lead.photos[0])}" alt="">` : ''}
        <div class="fbox"><span class="tag blue">Остання новина</span><h3>${esc(headline(lead))}</h3>${meta(lead)}</div>
      </a>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-head"><div><div class="eyebrow">Що є на сайті</div><h2>Усе для громад Поділля</h2></div>
      <p>Новини конференції, адреси громад із картою та матеріали відділів, які можна відкрити й завантажити.</p></div>
    <div class="tiles">
      <a class="tile" href="#novyny"><span class="ic">${ico('news')}</span><h3>Новини</h3><p>Події громад і конференції. Оновлюються самі з Telegram-каналу.</p>${arrow('Читати')}</a>
      <a class="tile" href="#tserkvy"><span class="ic y">${ico('church')}</span><h3>Громади</h3><p>${ch.length} громад і груп на карті трьох областей, з адресою й маршрутом.</p>${arrow('Знайти')}</a>
      <a class="tile" href="#viddily"><span class="ic g">${ico('layers')}</span><h3>Відділи</h3><p>Діти, молодь, сім'я, здоров'я та інші служіння конференції.</p>${arrow('Переглянути')}</a>
      <a class="tile" href="#viddil-dytiachyi"><span class="ic">${ico('download')}</span><h3>Матеріали</h3><p>${kids.length || 'Сотні'} уроків, сценаріїв і посібників дитячого відділу.</p>${arrow('Відкрити')}</a>
    </div>
  </div></section>

  <section class="sec soft"><div class="wrap">
    <div class="sec-head"><div><div class="eyebrow">Новини Поділля</div><h2>Останні події</h2></div><a class="link-arrow" href="#novyny">Усі новини ${ico('arrow')}</a></div>
    <div class="news-grid">${rest.map(newsCard).join('')}</div>
  </div></section>

  <section class="sec"><div class="wrap mapblock">
    <div>
      <div class="eyebrow">Громади</div>
      <h2>Знайдіть церкву поруч із домом</h2>
      <p>Усі громади й групи конференції на одній карті. Виберіть свою область або впишіть назву міста чи села.</p>
      <ul class="checks">${Object.entries(OBL).map(([o, v]) => `<li><span class="dot" style="background:${v.c}"></span>${o} область — ${ch.filter(c => c.oblast === o).length} громад</li>`).join('')}</ul>
      <form class="searchbox" id="hs"><input id="hsq" type="search" placeholder="Місто або село" aria-label="Місто або село"><button class="btn" type="submit">${ico('search')}Шукати</button></form>
    </div>
    <div class="mapcard"><div id="heromap" role="img" aria-label="Карта громад трьох областей"></div></div>
  </div></section>

  <section class="sec soft"><div class="wrap">
    <div class="sec-head"><div><div class="eyebrow">Служіння</div><h2>Відділи конференції</h2></div><a class="link-arrow" href="#viddily">Усі відділи ${ico('arrow')}</a></div>
    ${depGrid(DEPTS.slice(0, 6))}
  </div></section>

  <section class="band-dark"><div class="wrap">
    <div><div class="eyebrow">Про конференцію</div><h2>Разом служимо Поділлю з 1981 року</h2>
      <p>Подільська конференція — одна з конференцій Українського уніону Церкви адвентистів сьомого дня.</p>
      <a class="link-arrow" href="#pro">Детальніше ${ico('arrow')}</a></div>
    <div class="bignums">
      <div><b>4 336</b>членів церкви</div>
      <div><b>${ch.length}</b>громад і груп</div>
      <div><b>3</b>області</div>
      <div><b>11</b>відділів служіння</div>
    </div>
  </div></section>`;
  $('#hs').addEventListener('submit', e => { e.preventDefault(); pendingSearch = $('#hsq').value.trim(); location.hash = 'tserkvy'; });
  drawMap('heromap', ch, {mini: true});
}
let pendingSearch = '';

async function newsList() {
  const news = await load('news.json');
  let shown = 12;
  app.innerHTML = pageHead('Новини', 'Новини Поділля', 'Події громад і конференції. Стрічка оновлюється сама з Telegram-каналу «Новини Поділля».') +
  `<section class="page"><div class="wrap">
    <div class="tools">${sfield('nq', 'Пошук у новинах: місто, подія…')}<a class="btn light sm" href="https://t.me/novyny_podilla">${ico('send')}Канал у Telegram</a></div>
    <div class="news-grid" id="ng"></div><div class="more"><button class="btn" id="nm">Показати ще</button></div>
  </div></section>`;
  const draw = () => {
    const q = $('#nq').value.trim().toLowerCase();
    const list = news.filter(n => !q || n.text.toLowerCase().includes(q));
    $('#ng').innerHTML = list.slice(0, shown).map(newsCard).join('') || '<p class="empty">Нічого не знайдено.</p>';
    $('#nm').hidden = list.length <= shown;
  };
  $('#nq').addEventListener('input', () => { shown = 12; draw(); });
  $('#nm').addEventListener('click', () => { shown += 12; draw(); });
  draw();
}

async function newsItem(id) {
  const news = await load('news.json');
  const n = news.find(x => String(x.id) === id);
  if (!n) { app.innerHTML = pageHead('<a href="#novyny">Новини</a>', 'Новину не знайдено', ''); return; }
  const more = news.filter(x => x !== n).slice(0, 3);
  app.innerHTML = `<section class="page"><div class="wrap"><article class="article">
    <div class="crumbs"><a href="#">Головна</a> / <a href="#novyny">Новини</a></div>
    <h1>${esc(headline(n))}</h1>${meta(n)}
    ${n.photos.length ? `<div class="gal" id="gal">${n.photos.map(p => `<img src="${esc(p)}" alt="">`).join('')}</div>
      ${n.photos.length > 1 ? '<div class="galnav"><button id="gp" aria-label="Попереднє фото">‹</button><button id="gn" aria-label="Наступне фото">›</button></div>' : ''}` : ''}
    <div class="txt">${bodyText(n).split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('')}</div>
    <a class="srcbox" href="${esc(n.link)}"><span class="ic">${ico('send')}</span><span><b>Допис у каналі «Новини Поділля»</b>${n.video ? 'Там є відео' : 'Відкрити в Telegram'}</span></a>
  </article></div></section>
  <section class="sec soft"><div class="wrap"><div class="sec-head"><h2>Інші новини</h2><a class="link-arrow" href="#novyny">Усі новини ${ico('arrow')}</a></div>
    <div class="news-grid">${more.map(newsCard).join('')}</div></div></section>`;
  const g = $('#gal');
  const step = d => g && g.scrollBy({left: d * g.clientWidth, behavior: 'smooth'});
  $('#gp')?.addEventListener('click', () => step(-1));
  $('#gn')?.addEventListener('click', () => step(1));
}

/* ---------- карта ---------- */
let maps = {};
async function drawMap(elId, churches, opt = {}) {
  const el = document.getElementById(elId);
  if (!el || !window.L) { if (el) el.innerHTML = '<p class="empty">Карта не завантажилась.</p>'; return; }
  const geo = await load('oblasti.geojson');
  const m = L.map(el, {scrollWheelZoom: false, zoomSnap: .25, zoomControl: !opt.mini, attributionControl: true});
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 18, attribution: '© OpenStreetMap'}).addTo(m);
  const shape = L.geoJSON(geo, {style: f => {
    const o = Object.values(OBL).find(v => v.g === f.properties.name);
    return {color: o.c, weight: 2, fillColor: o.c, fillOpacity: .07};
  }}).addTo(m);
  m.fitBounds(shape.getBounds(), {padding: [12, 12]});
  const marks = {};
  churches.forEach(c => {
    const mk = L.circleMarker([c.lat, c.lng], {radius: opt.mini ? 5.5 : 7, color: '#fff', weight: 2, fillColor: OBL[c.oblast].c, fillOpacity: 1})
      .addTo(m).bindPopup(`<b>${esc(c.name)}${c.group ? ' (група)' : ''}</b><br>${esc(c.addr)}${c.pastor ? '<br>Пастор: ' + esc(c.pastor) : ''}<br><a href="https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}" target="_blank" rel="noopener">Прокласти маршрут →</a>`);
    marks[c.id] = mk;
  });
  maps[elId] = {m, marks};
  const fit = () => { m.invalidateSize(); m.fitBounds(shape.getBounds(), {padding: [12, 12]}); };
  setTimeout(fit, 150); setTimeout(fit, 600);
}

async function churchesPage() {
  const ch = await load('churches.json');
  let obl = '';
  app.innerHTML = pageHead('Громади', 'Громади конференції', `${ch.length} громад і груп у Вінницькій, Житомирській і Хмельницькій областях. Натисніть громаду в списку — карта покаже її.`) +
  `<section class="page"><div class="wrap">
    <div class="tools">${sfield('cq', 'Місто, село або вулиця')}<div class="chips" id="cf"></div></div>
    <div class="cmap"><div class="clist" id="cl"></div><div id="map" role="region" aria-label="Карта громад"></div></div>
    <p class="note" style="margin-top:22px">Адреси й координати взято з відкритого списку громад Українського уніону (adventist.ua/churches). Час богослужінь, фото й контакти громад додамо, коли їх зберемо.</p>
  </div></section>`;
  if (pendingSearch) { $('#cq').value = pendingSearch; pendingSearch = ''; }
  const counts = ch.reduce((a, c) => (a[c.oblast] = (a[c.oblast] || 0) + 1, a), {});
  const chips = () => $('#cf').innerHTML = [['', 'Усі', ch.length], ...Object.keys(OBL).map(o => [o, o, counts[o]])]
    .map(([v, t, n]) => `<button class="chip${obl === v ? ' on' : ''}" data-o="${v}">${v ? `<span class="dot" style="background:${OBL[v].c}"></span>` : ''}${t}<i>${n}</i></button>`).join('');
  const list = () => {
    const q = $('#cq').value.trim().toLowerCase();
    const f = ch.filter(c => (!obl || c.oblast === obl) && (!q || (c.name + ' ' + c.addr).toLowerCase().includes(q)));
    const by = {};
    f.forEach(c => (by[c.oblast] ??= []).push(c));
    $('#cl').innerHTML = Object.keys(OBL).filter(o => by[o]).map(o => `<h3><span class="dot" style="background:${OBL[o].c}"></span>${o} область · ${by[o].length}</h3>` +
      by[o].sort((a, b) => a.name.localeCompare(b.name, 'uk')).map(c => `<div class="ch" data-id="${c.id}" tabindex="0" role="button"><b>${esc(c.name)}${c.group ? '<small>група</small>' : ''}</b><span>${esc(c.addr)}</span>${c.pastor ? `<span class="p">Пастор: ${esc(c.pastor)}</span>` : ''}</div>`).join('')).join('')
      || '<p class="empty">Нічого не знайдено.</p>';
    const mp = maps.map; if (!mp) return;
    Object.entries(mp.marks).forEach(([id, mk]) => { const on = f.some(c => String(c.id) === id); mk.setStyle({opacity: on ? 1 : 0, fillOpacity: on ? 1 : 0}); });
  };
  const pick = id => {
    const mp = maps.map, c = ch.find(x => String(x.id) === id); if (!mp || !c) return;
    document.querySelectorAll('.ch.sel').forEach(e => e.classList.remove('sel'));
    document.querySelector(`.ch[data-id="${c.id}"]`)?.classList.add('sel');
    if (innerWidth < 960) $('#map').scrollIntoView({behavior: 'smooth', block: 'center'});
    mp.m.setView([c.lat, c.lng], 13); mp.marks[c.id].openPopup();
  };
  $('#cf').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; obl = b.dataset.o; chips(); list(); });
  $('#cq').addEventListener('input', list);
  $('#cl').addEventListener('click', e => { const d = e.target.closest('.ch'); if (d) pick(d.dataset.id); });
  $('#cl').addEventListener('keydown', e => { const d = e.target.closest('.ch'); if (d && e.key === 'Enter') pick(d.dataset.id); });
  chips(); await drawMap('map', ch); list();
}

/* ---------- відділи ---------- */
const depGrid = (list = DEPTS) => `<div class="dgrid">${list.map(d => `<a class="dep${d.live ? ' live' : ''}" href="#viddil-${d.id}"><span class="ic${d.live ? ' g' : ''}">${ico(d.i)}</span><span><h3>${esc(d.name)}</h3><p>${esc(d.d)}</p><span class="st">${d.live ? 'Є матеріали' : 'Сторінка готується'}</span></span></a>`).join('')}</div>`;

function deptsPage() {
  app.innerHTML = pageHead('Відділи', 'Відділи конференції', 'Кожен відділ має свою сторінку за одним зразком: хто веде, найближчі події, матеріали за темами. Для прикладу заповнено Дитячий відділ.') +
  `<section class="page"><div class="wrap">${depGrid()}</div></section>`;
}

async function deptPage(id) {
  const d = DEPTS.find(x => x.id === id);
  if (!d) return deptsPage();
  if (id !== 'dytiachyi') {
    app.innerHTML = pageHead('<a href="#viddily">Відділи</a>', esc(d.name), esc(d.d) + '.') +
    `<section class="page"><div class="wrap"><div class="two">
      <div class="card"><span class="ic">${ico(d.i)}</span><h2 style="margin-top:20px">Сторінка готується</h2>
        <p>Тут будуть: керівник відділу й контакт, найближчі події, матеріали за темами, фото з подій (лише з дозволу).</p>
        <a class="btn" href="#viddil-dytiachyi">Подивитися зразок — Дитячий відділ</a></div>
      <div class="card"><h2>Інші відділи</h2>${DEPTS.filter(x => x.id !== id).slice(0, 5).map(x => `<p><a href="#viddil-${x.id}">${esc(x.name)}</a></p>`).join('')}</div>
    </div></div></section>`;
    return;
  }
  let mats = [];
  try { mats = await load('dytiachyi.json'); } catch (e) { /* ще не зібрано */ }
  const byTopic = {};
  mats.forEach(m => (byTopic[m.topic] ??= []).push(m));
  const groups = KID_GROUPS.map(g => ({...g, topics: g.topics.filter(t => byTopic[t])})).filter(g => g.topics.length);
  const known = new Set(KID_GROUPS.flatMap(g => g.topics));
  const rest = Object.keys(byTopic).filter(t => !known.has(t));
  if (rest.length) groups.push({t: 'Інше', i: 'more', topics: rest});
  const nFiles = mats.filter(m => m.file).length;
  app.innerHTML = `<section class="phead dhead"><div class="wrap">
    <div><div class="crumbs"><a href="#">Головна</a> / <a href="#viddily">Відділи</a></div>
      <div class="eyebrow">Служіння дітям</div>
      <h1>Дитячий відділ</h1>
      <p>Матеріали для дитячих суботніх шкіл, свят і зустрічей у громадах Поділля: уроки за віком, сценарії, проповіді для дітей, поради батькам.</p>
      <div class="dstats">
        <div class="stat"><b>${mats.length}</b><span>матеріалів</span></div>
        <div class="stat"><b>${Object.keys(byTopic).length}</b><span>тем</span></div>
        <div class="stat"><b>3</b><span>вікові групи</span></div>
      </div></div>
    <svg class="art" viewBox="0 0 260 240" aria-hidden="true">
      <circle cx="130" cy="120" r="110" fill="#e8eefc"/>
      <rect x="58" y="70" width="144" height="110" rx="16" fill="#fff"/>
      <path d="M130 84v82M130 84c-14-8-38-10-56-4v82c18-6 42-4 56 4M130 84c14-8 38-10 56-4v82c-18-6-42-4-56 4" fill="none" stroke="#1f4fd1" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="206" cy="56" r="18" fill="#f6b40e"/><circle cx="52" cy="188" r="12" fill="#14a26b"/>
      <path d="m214 170 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" fill="#f6b40e"/>
    </svg>
  </div></section>
  <div class="topicnav"><div class="wrap"><div class="chips" id="kt">${groups.map((g, k) => `<button class="chip" data-g="${k}">${esc(g.t)}</button>`).join('')}</div></div></div>
  <section class="page" style="padding-top:20px"><div class="wrap">
    <div class="tools">${sfield('kq', 'Пошук матеріалу: назва, тема…')}</div>
    <div id="kg"></div>
    ${mats.length ? '' : '<p class="note">Матеріали ще збираються з Telegram.</p>'}
    ${mats.length && nFiles < mats.length ? '<p class="note">У цій версії частина матеріалів показана лише переліком — самі файли ще не викладено.</p>' : ''}
    <p class="note" style="margin-top:24px">Тестова версія для дитячого відділу: як можуть виглядати матеріали на сайті. Фото й відео з дітьми на сайт не викладено.</p>
  </div></section>`;
  const draw = () => {
    const q = $('#kq').value.trim().toLowerCase();
    $('#kg').innerHTML = groups.map((g, k) => {
      const blocks = g.topics.map(t => {
        const fs = byTopic[t].filter(m => !q || (m.title + ' ' + m.note + ' ' + t).toLowerCase().includes(q)).sort((a, b) => b.date.localeCompare(a.date));
        return fs.length ? `<div class="topic"><h3>${esc(t)} <small>${fs.length}</small></h3><div class="files">${fs.map(fileCard).join('')}</div></div>` : '';
      }).join('');
      return blocks ? `<div class="group" id="kgrp-${k}"><h2><span class="ic">${ico(g.i)}</span>${esc(g.t)}</h2>${blocks}</div>` : '';
    }).join('') || '<p class="empty">Нічого не знайдено.</p>';
  };
  $('#kq').addEventListener('input', draw);
  $('#kt').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    document.querySelectorAll('#kt .chip').forEach(x => x.classList.toggle('on', x === b));
    document.getElementById('kgrp-' + b.dataset.g)?.scrollIntoView({behavior: 'smooth'});
  });
  draw();
}
const EXTN = {pdf:'PDF', doc:'DOC', docx:'DOCX', rtf:'RTF', ppt:'PPT', pptx:'PPTX'};
const fileCard = m => {
  const tag = m.file ? 'a' : 'div';
  return `<${tag} class="file"${m.file ? ` href="${esc(m.file)}" target="_blank" rel="noopener"` : ''}>
  <span class="ext ${esc(m.ext)}">${EXTN[m.ext] || esc(m.ext.toUpperCase())}</span>
  <span class="ft"><b>${esc(m.title)}</b><span class="fm">${fmtDate(m.date)} · ${size(m.size)}</span>${m.note && m.note !== m.title ? `<small>${esc(m.note)}</small>` : ''}</span>
  ${m.file ? `<span class="dl">${ico('download')}</span>` : ''}</${tag}>`;
};

/* ---------- про нас, контакти ---------- */
const initials = s => s.split(' ').slice(0, 2).map(w => w[0]).join('');
function about() {
  const people = [['Зайцев Олександр Анатолійович', 'Президент'], ['Ватаман Павло Юрійович', 'Секретар'], ['Шопський Віталій Григорович', 'Скарбник']];
  app.innerHTML = pageHead('Про нас', 'Про конференцію', 'Подільська конференція — одна з конференцій Українського уніону Церкви адвентистів сьомого дня. Вона об\'єднує громади Вінницької, Житомирської й Хмельницької областей.') +
  `<section class="page"><div class="wrap two">
    <div class="card"><div class="eyebrow">Коротко</div><h2>Конференція в цифрах</h2>
      <div class="minis"><div><b>1981</b><span>рік заснування</span></div><div><b>96</b><span>церков</span></div><div><b>4 336</b><span>членів</span></div></div>
      <p>Детальніше про віровчення церкви — на сайті уніону: <a href="https://adventist.ua/">adventist.ua</a>.</p>
      <p class="note">Цифри — зі сторінки конференції на сайті Українського уніону (adventist.ua/structure/podilsky).</p>
    </div>
    <div class="card"><div class="eyebrow">Керівництво</div><h2>Адміністрація</h2><div class="people">
      ${people.map(([n, r]) => `<div class="person"><span class="av">${initials(n)}</span><span><b>${n}</b><span>${r}</span></span></div>`).join('')}
    </div></div>
  </div></section>`;
}
function contacts() {
  app.innerHTML = pageHead('Контакти', 'Контакти', 'Офіс Подільської конференції у Вінниці.') +
  `<section class="page"><div class="wrap two">
    <div class="card"><div class="clines">
      <div class="cline"><span class="ic">${ico('pin')}</span><span><b>Адреса офісу</b>м. Вінниця, вул. Келецька, 50А</span></div>
      <div class="cline"><span class="ic y">${ico('phone')}</span><span><b>Телефони</b><a href="tel:+380933921730">+380 93 392 17 30</a><br><a href="tel:+380970088327">+380 97 008 83 27</a></span></div>
      <div class="cline"><span class="ic g">${ico('mail')}</span><span><b>Пошта</b><a href="mailto:pk@adventist.ua">pk@adventist.ua</a></span></div>
      <div class="cline"><span class="ic">${ico('send')}</span><span><b>Новини</b><a href="https://t.me/novyny_podilla">Telegram «Новини Поділля»</a></span></div>
    </div></div>
    <div class="card"><span class="ic y">${ico('heart')}</span><h2 style="margin-top:20px">Пожертви</h2>
      <p>Десятину й пожертви можна передати через свою громаду або на сторінці Українського уніону.</p>
      <a class="btn" href="https://adventist.ua/donate/">Пожертвувати</a>
      <p class="note" style="margin-top:22px">Реквізити конференції додамо після погодження зі скарбником.</p></div>
  </div></section>`;
}

/* ---------- історія церкви на Поділлі (архів групи Facebook) ---------- */
const decLabel = d => d < 1900 ? 'До 1900' : d + '-ті';
const TYPES = {photo: '📷 Фото', doc: '📄 Документи', text: '📝 Текст', video: '🎬 Відео'};
async function historyPage() {
  const D = await load('istoriia.json'), M = D.meta, all = D.items;
  const st = {view: 'all', q: '', f: null, n: 24, sort: 'new', type: ''};   // f = {k:'places'|'topics'|'names'|'decs', v}
  const count = k => { const c = {}; all.forEach(x => x[k].forEach(v => c[v] = (c[v] || 0) + 1)); return c; };
  const C = {places: count('places'), topics: count('topics'), names: count('names'), decs: count('decs')};
  const VIEWS = [['all', 'Усі', all.length], ['map', 'Карта', M.withPlace], ['places', 'Громади й села', Object.keys(C.places).length],
    ['topics', 'Події', Object.keys(C.topics).length], ['names', 'Прізвища', Object.keys(C.names).length], ['decs', 'Роки', M.withYear],
    ['noplace', 'Без місця', all.length - M.withPlace], ['nocap', 'Без підпису', M.noCap]];
  app.innerHTML = pageHead('Історія', 'Історія церкви на Поділлі',
    'Світлини й документи з групи «Архів Подільської конференції Церкви АСД» у Facebook: громади, весілля й хрещення, служителі, роки гонінь. Шукайте за містом чи селом, подією, прізвищем або десятиліттям.') +
  `<section class="page"><div class="wrap">
    <div class="hauthor">${ico('bookopen')}<span>Матеріали архіву зібрав і опублікував <b>Олександр Зайцев</b> — автор і адміністратор групи <a href="${M.group}" target="_blank" rel="noopener">«Архів Подільської Конференції Церкви АСД»</a> (з ${fmtDate(M.first)}).</span></div>
    <div class="hstats">
      <div class="stat"><b>${M.total}</b><span>дописів зібрано, ${M.shown} показано</span></div>
      <div class="stat"><b>${M.photosAll}</b><span>світлин і документів, ${M.photosShown} на сторінці</span></div>
      <div class="stat"><b>${Object.keys(D.places).length}</b><span>громад, міст і сіл на карті</span></div>
      <div class="stat"><b>${M.yearMin}–${M.yearMax}</b><span>роки в підписах</span></div>
    </div>
    <div class="tools">${sfield('hq', 'Пошук: місто, прізвище, подія, рік…')}
      <label class="hsel">Порядок <select id="hs"><option value="new">Спершу нові дописи</option><option value="old">Спершу старі дописи</option><option value="year">За роком знімка</option></select></label></div>
    <div class="chips htypes" id="ht"></div>
    <div class="chips hviews" id="hv"></div>
    <div id="hpanel"></div>
    <div id="hact"></div>
    <div class="hgrid" id="hg"></div>
    <div class="hmore" id="hm"></div>
    <div class="note hsrc">
      <b>Звідки це.</b> Усі світлини й підписи — з відкритої групи <a href="${M.group}" target="_blank" rel="noopener">«Архів Подільської Конференції Церкви АСД»</a> (адміністратор — Олександр Зайцев). Зібрано ${fmtDate(M.collected)}: ${M.total} дописів за 2018–2026 роки.
      Місто, подію, рік і прізвище взято лише з тексту підпису; людей на фото ніхто не впізнавав. «Дата допису» — коли світлину виклали в групу, а не коли її зроблено.
      Зібрано все, що є в групі: ${M.total} дописів, ${M.photosAll} світлин (вкладка «Медиафайлы» — ${M.mediaTab}), ${M.videos} відео (дивляться в оригіналі); вкладки «Альбомы» й «Файлы» порожні. Тексти дописів — повні.
      Групові світлини, де діти лише поруч із дорослими, показано. Не показано ${M.kidsImg} світлин, де переважно діти (через це повністю приховано ${M.aside} дописів). Коментарі учасників групи на сайт не беремо.
      Знаєте, хто на світлині чи де це? Напишіть у коментарях до допису в групі.
    </div>
  </div></section>
  <div class="lbox" id="lb" hidden><button class="lx" aria-label="Закрити">×</button><button class="lp" aria-label="Попереднє">‹</button><img alt=""><button class="ln" aria-label="Наступне">›</button><div class="lc"></div></div>`;
  const fname = f => f.k === 'decs' ? decLabel(+f.v) : f.v;
  const filtered = () => {
    const q = st.q.toLowerCase();
    return all.filter(x => {
      if (st.view === 'noplace' && x.places.length) return false;
      if (st.view === 'nocap' && x.cap) return false;
      if (st.view === 'map' && !x.places.length) return false;
      if (st.view === 'decs' && !x.decs.length && !st.f) return false;
      if (st.type && x.type !== st.type) return false;
      if (st.f && !x[st.f.k].map(String).includes(String(st.f.v))) return false;
      if (q && !(x.cap + ' ' + x.places.join(' ') + ' ' + x.names.join(' ') + ' ' + x.topics.join(' ') + ' ' + x.years.join(' ')).toLowerCase().includes(q)) return false;
      return true;
    }).sort((a, b) => (st.sort === 'year' || st.view === 'decs') ? ((a.years[0] || a.decs[0] || 9999) - (b.years[0] || b.decs[0] || 9999)) : st.sort === 'old' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date));
  };
  const card = (x, i) => {
    const t = x.cap ? esc(x.cap).replace(/\n/g, '<br>') : '<span class="nocap">Без підпису — можливо, хтось упізнає?</span>';
    const tags = [...x.places.map(p => ['places', p]), ...x.decs.map(d => ['decs', d]), ...x.topics.map(p => ['topics', p])]
      .map(([k, v]) => `<button class="htag t-${k}" data-k="${k}" data-v="${esc(v)}">${esc(k === 'decs' ? decLabel(v) : v)}</button>`).join('');
    return `<article class="hcard">
      ${x.imgs.length ? `<button class="hph" data-i="${i}" aria-label="Відкрити світлину"><img loading="lazy" src="istoriia/mini/${x.imgs[0]}" alt="${esc((x.cap || 'Архівна світлина').slice(0, 120))}">${x.imgs.length > 1 ? `<span class="hn">${ico('layers')} ${x.imgs.length}</span>` : ''}</button>` : `${x.video ? `<a class="hph none vid" href="${x.video}" target="_blank" rel="noopener"><span class="play">▶</span><span>Дивитися відео у Facebook</span></a>` : `<div class="hph none">${ico('bookopen')}<span>Текстовий допис</span></div>`}`}
      <div class="hin"><p class="htxt">${t}${x.cut ? ' <i>(скорочено)</i>' : ''}</p>
        ${x.names.length ? `<p class="hnames">${x.names.map(n => `<button class="htag t-names" data-k="names" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</p>` : ''}
        <div class="htags"><span class="htype">${TYPES[x.type]}</span>${tags}</div>
        <div class="hmeta"><span>${ico('calendar')} Допис від ${fmtDate(x.date)}${x.author ? ' · ' + esc(x.author) : ''}</span><a href="${x.url}" target="_blank" rel="noopener">У групі ${ico('arrow')}</a></div>
        ${x.hid ? `<p class="hhid">Ще ${x.hid} світл. з дітьми не показано</p>` : ''}
      </div></article>`;
  };
  let list = [];
  const grid = () => {
    list = filtered();
    $('#hact').innerHTML = `<p class="hcount">${st.f ? `<button class="chip on" id="hx">${esc(fname(st.f))} ✕</button> ` : ''}Знайдено: <b>${list.length}</b></p>`;
    $('#hx')?.addEventListener('click', () => { st.f = null; st.n = 24; render(); });
    $('#hg').innerHTML = list.slice(0, st.n).map(card).join('') || '<p class="empty">Нічого не знайдено. Спробуйте інше слово.</p>';
    $('#hm').innerHTML = list.length > st.n ? `<button class="btn" id="hmb">Показати ще (${list.length - st.n})</button>` : '';
    $('#hmb')?.addEventListener('click', () => { st.n += 24; grid(); });
  };
  const facet = k => {
    const e = Object.entries(C[k]);
    e.sort(k === 'decs' ? (a, b) => a[0] - b[0] : k === 'names' ? (a, b) => a[0].localeCompare(b[0], 'uk') : (a, b) => b[1] - a[1]);
    return `<div class="hfacet${k === 'names' ? ' abc' : ''}">${e.map(([v, n]) => `<button class="chip${st.f && st.f.k === k && String(st.f.v) === v ? ' on' : ''}" data-k="${k}" data-v="${esc(v)}">${esc(k === 'decs' ? decLabel(+v) : v)}<i>${n}</i></button>`).join('')}</div>`;
  };
  const panel = async () => {
    Object.values(maps).forEach(x => x.m.remove()); maps = {};
    const v = st.view, P = $('#hpanel');
    if (v === 'map') {
      P.innerHTML = `<div class="hmapw"><div id="hmap" role="region" aria-label="Карта історії"></div><p class="note">Розмір кружечка — скільки дописів про це місце. Натисніть кружечок, щоб побачити дописи.</p></div>`;
      if (!window.L) { P.innerHTML = '<p class="empty">Карта не завантажилась.</p>'; return; }
      const geo = await load('oblasti.geojson');
      const m = L.map('hmap', {scrollWheelZoom: false, zoomSnap: .25});
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 18, attribution: '© OpenStreetMap'}).addTo(m);
      const shape = L.geoJSON(geo, {style: f => { const o = Object.values(OBL).find(z => z.g === f.properties.name); return {color: o.c, weight: 2, fillColor: o.c, fillOpacity: .05}; }}).addTo(m);
      const pts = Object.values(D.places).map(p => [p.lat, p.lng]);
      m.fitBounds(L.latLngBounds(pts).extend(shape.getBounds()), {padding: [14, 14]});
      Object.entries(D.places).forEach(([name, p]) => {
        const n = C.places[name] || 0;
        L.circleMarker([p.lat, p.lng], {radius: Math.min(26, 6 + Math.sqrt(n) * 3.2), color: '#fff', weight: 2, fillColor: '#b4531f', fillOpacity: .85})
          .addTo(m).bindTooltip(`${name}: ${n}`).on('click', () => { st.f = {k: 'places', v: name}; st.n = 24; grid(); $('#hact').scrollIntoView({behavior: 'smooth'}); });
      });
      maps.hmap = {m, marks: {}};
      const fit = () => { m.invalidateSize(); m.fitBounds(L.latLngBounds(pts).extend(shape.getBounds()), {padding: [14, 14]}); };
      fit(); setTimeout(fit, 300);
    } else if (['places', 'topics', 'names', 'decs'].includes(v)) {
      P.innerHTML = `<p class="hhint">${{places: 'Виберіть місто чи село:', topics: 'Виберіть подію:', names: 'Прізвища, які прямо названо в підписах адміністратора групи:', decs: 'Виберіть десятиліття (з підпису до світлини):'}[v]}</p>` + facet(v);
    } else P.innerHTML = v === 'noplace' ? '<p class="hhint">Дописи, де в підписі не названо місто чи село. Можливо, ви знаєте, де це?</p>' : v === 'nocap' ? '<p class="hhint">Світлини без підпису. Якщо впізнаєте подію чи місце — напишіть у групі.</p>' : '';
  };
  const TC = all.reduce((a, x) => (a[x.type] = (a[x.type] || 0) + 1, a), {});
  const types = () => $('#ht').innerHTML = [['', 'Усі типи', all.length], ...Object.entries(TYPES).map(([k, t]) => [k, t, TC[k] || 0])].filter(x => x[2])
    .map(([k, t, n]) => `<button class="chip${st.type === k ? ' on' : ''}" data-t="${k}">${t}<i>${n}</i></button>`).join('');
  $('#ht').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; st.type = b.dataset.t; st.n = 24; types(); grid(); });
  $('#hs').addEventListener('change', e => { st.sort = e.target.value; st.n = 24; grid(); });
  types();
  const render = async () => {
    $('#hv').innerHTML = VIEWS.map(([k, t, n]) => `<button class="chip${st.view === k ? ' on' : ''}" data-v="${k}">${t}<i>${n}</i></button>`).join('');
    await panel(); grid();
  };
  $('#hv').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; st.view = b.dataset.v; st.f = null; st.n = 24; render(); });
  $('#hpanel').addEventListener('click', e => { const b = e.target.closest('.chip[data-k]'); if (!b) return;
    st.f = st.f && st.f.v === b.dataset.v ? null : {k: b.dataset.k, v: b.dataset.v}; st.n = 24;
    $('#hpanel').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', st.f && c.dataset.v === st.f.v)); grid(); });
  $('#hg').addEventListener('click', e => {
    const t = e.target.closest('.htag');
    if (t) { st.f = {k: t.dataset.k, v: t.dataset.v}; st.n = 24; grid(); $('#hact').scrollIntoView({behavior: 'smooth'}); return; }
    const ph = e.target.closest('.hph[data-i]'); if (ph) open(list[+ph.dataset.i], 0);
  });
  let q; $('#hq').addEventListener('input', e => { clearTimeout(q); q = setTimeout(() => { st.q = e.target.value.trim(); st.n = 24; grid(); }, 200); });
  // перегляд світлин
  const lb = $('#lb'); let cur, k = 0;
  const show = () => { lb.querySelector('img').src = 'istoriia/foto/' + cur.imgs[k]; lb.querySelector('.lc').innerHTML = `${esc(cur.cap || 'Без підпису').slice(0, 300)}<br><small>${k + 1} з ${cur.imgs.length} · <a href="${cur.url}" target="_blank" rel="noopener">відкрити в групі</a></small>`;
    lb.querySelector('.lp').hidden = lb.querySelector('.ln').hidden = cur.imgs.length < 2; };
  const open = (x, j) => { cur = x; k = j; show(); lb.hidden = false; document.body.style.overflow = 'hidden'; };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; };
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.lx')) close();
    else if (e.target.closest('.lp')) { k = (k - 1 + cur.imgs.length) % cur.imgs.length; show(); }
    else if (e.target.closest('.ln')) { k = (k + 1) % cur.imgs.length; show(); } });
  addEventListener('keydown', function kd(e) { if (!document.body.contains(lb)) return removeEventListener('keydown', kd); if (lb.hidden) return;
    if (e.key === 'Escape') close(); if (e.key === 'ArrowRight' && cur.imgs.length > 1) { k = (k + 1) % cur.imgs.length; show(); } if (e.key === 'ArrowLeft' && cur.imgs.length > 1) { k = (k - 1 + cur.imgs.length) % cur.imgs.length; show(); } });
  render();
}

/* ---------- маршрути ---------- */
async function route() {
  const h = location.hash.slice(1);
  Object.values(maps).forEach(x => x.m.remove()); maps = {};
  const sect = h.startsWith('novyna') ? 'novyny' : h.startsWith('viddil') ? 'viddily' : h;
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash.slice(1) === sect));
  $('#nav').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false');
  try {
    if (!h) await home();
    else if (h === 'novyny') await newsList();
    else if (h.startsWith('novyna-')) await newsItem(h.slice(7));
    else if (h === 'tserkvy') await churchesPage();
    else if (h === 'viddily') deptsPage();
    else if (h.startsWith('viddil-')) await deptPage(h.slice(7));
    else if (h === 'istoriia') await historyPage();
    else if (h === 'pro') about();
    else if (h === 'kontakty') contacts();
    else await home();
  } catch (e) {
    app.innerHTML = `<p class="loading">Не вдалося завантажити дані (${esc(e.message)}). Якщо ви відкрили файл просто з диска — запустіть локальний сервер (див. README).</p>`;
  }
  scrollTo(0, 0);
}
$('#burger').addEventListener('click', e => { const n = $('#nav'); n.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', n.classList.contains('open')); });
addEventListener('hashchange', route);
route();
}
