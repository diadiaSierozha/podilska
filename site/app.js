/* Сайт Подільської конференції — тестова версія. Звичайний JS без збирання.
   Дані: data/news.json (новини з Telegram), data/churches.json (громади), data/oblasti.geojson (межі областей),
   data/dytiachyi.json (матеріали дитячого відділу). Маршрути — через #назва. */
{
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cache = {};
const load = f => cache[f] ??= fetch('data/' + f).then(r => { if (!r.ok) throw new Error(f); return r.json(); });

const OBL = {
  'Хмельницька': {c:'#e0a21c', g:'Хмельницька область'},
  'Вінницька':   {c:'#2e8fa6', g:'Вінницька область'},
  'Житомирська': {c:'#6a9a3c', g:'Житомирська область'}
};
const MONTHS = ['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
const fmtDate = iso => { const d = new Date(iso); return isNaN(d) ? '' : `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const size = b => b > 1e6 ? (b/1e6).toFixed(1).replace('.', ',') + ' МБ' : Math.max(1, Math.round(b/1e3)) + ' КБ';

/* ---------- відділи ---------- */
const ICON = {
  kids:'<circle cx="21" cy="14" r="7"/><path d="M8 38c1-9 6-13 13-13s12 4 13 13"/>',
  youth:'<path d="M21 4l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/>',
  path:'<path d="M6 36l10-24 6 12 4-6 10 18z"/>',
  family:'<circle cx="13" cy="13" r="5"/><circle cx="29" cy="13" r="5"/><path d="M4 34c1-7 5-10 9-10s8 3 8 10M21 34c0-7 4-10 8-10s8 3 9 10"/>',
  women:'<circle cx="21" cy="14" r="8"/><path d="M21 22v14M14 30h14"/>',
  health:'<path d="M21 36S6 27 6 16a8 8 0 0 1 15-4 8 8 0 0 1 15 4c0 11-15 20-15 20z"/>',
  book:'<path d="M6 8h12a3 3 0 0 1 3 3v25a3 3 0 0 0-3-3H6zM36 8H24a3 3 0 0 0-3 3v25a3 3 0 0 1 3-3h12z"/>',
  music:'<path d="M16 32V10l18-4v22"/><circle cx="12" cy="32" r="4"/><circle cx="30" cy="28" r="4"/>',
  talk:'<path d="M6 8h30v20H18l-8 7v-7H6z"/>',
  hand:'<path d="M8 24l8-8 6 6 12-12M26 10h8v8"/>',
  shield:'<path d="M21 4l14 5v10c0 9-6 15-14 19C13 34 7 28 7 19V9z"/>'
};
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
const depIcon = i => `<svg viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICON[i]}</svg>`;

/* теми групи «ВДС Поділля» → розділи сторінки */
const KID_GROUPS = [
  {t:'Суботня школа за віком', topics:['Джерельце (3-5 років)','Струмочок (6-9 років)','Подолання (10-14 років)']},
  {t:'Свята й особливі дні', topics:['Новий рік, Різдво','1 вересня','Жатва','Весна. Мама. Жінка.','День матері','День тата ( дідусь)','Благословіння на літо, подяка за навчальний рік','Благословення новонародженого']},
  {t:'Для дитячих служителів', topics:['Проповіді','Дитячі історії','Канікулярки','Книги, матеріали','Cім\'я. Сценарії','Питання-відповіді','Місійні вісті для дітей','Ідеї для служіння']},
  {t:'Для батьків', topics:['Для батьків']},
  {t:'Оголошення', topics:['Оголошення']}
];

/* ---------- шматки сторінок ---------- */
const newsCard = (n, lead) => `<a class="card${lead?' lead':''}" href="#novyna-${n.id}">
  ${n.photos[0] ? `<img class="ph" loading="lazy" src="${esc(n.photos[0])}" alt="">` : `<div class="ph"></div>`}
  <div class="in"><time>${fmtDate(n.date)}</time><h3>${esc(n.title)}</h3><p>${esc(n.text.slice(n.title.length).trim().slice(0, 260))}</p></div></a>`;

async function home() {
  const [news, ch] = await Promise.all([load('news.json'), load('churches.json')]);
  app.innerHTML = `
  <section class="hero"><div class="wrap">
    <div>
      <h1>Подільська конференція Церкви адвентистів сьомого дня</h1>
      <p>Громади Вінницької, Житомирської й Хмельницької областей. Новини, адреси богослужінь і матеріали для служіння — в одному місці.</p>
      <div class="figs">
        <div><b>${ch.filter(c => !c.group).length}</b><span>церков</span></div>
        <div><b>${ch.filter(c => c.group).length}</b><span>груп</span></div>
        <div><b>3</b><span>області</span></div>
        <div><b>4 336</b><span>членів церкви</span></div>
        </div>
      <div class="btns"><a class="btn" href="#tserkvy">Знайти громаду поруч</a><a class="btn ghost" href="#novyny">Усі новини</a></div>
    </div>
    <div id="heromap" role="img" aria-label="Карта громад трьох областей"></div>
  </div></section>
  <section class="band"><div class="wrap">
    <div class="head"><h2>Новини Поділля</h2><a href="#novyny">Усі новини →</a></div>
    <div class="grid">${news.slice(0, 7).map((n, k) => newsCard(n, k === 0)).join('')}</div>
  </div></section>
  <section class="band alt"><div class="wrap">
    <div class="head"><h2>Відділи конференції</h2><a href="#viddily">Усі відділи →</a></div>
    ${depGrid()}
  </div></section>`;
  drawMap('heromap', ch, {mini:true});
}

async function newsList() {
  const news = await load('news.json');
  let shown = 18;
  app.innerHTML = `<section class="band"><div class="wrap">
    <div class="head"><h2>Новини Поділля</h2><a href="https://t.me/novyny_podilla">Канал у Telegram →</a></div>
    <div class="ctools"><input id="nq" type="search" placeholder="Пошук у новинах: місто, подія…" aria-label="Пошук у новинах"></div>
    <div class="grid" id="ng"></div><div class="more"><button class="btn" id="nm">Показати ще</button></div>
  </div></section>`;
  const draw = () => {
    const q = $('#nq').value.trim().toLowerCase();
    const list = news.filter(n => !q || n.text.toLowerCase().includes(q));
    $('#ng').innerHTML = list.slice(0, shown).map(n => newsCard(n)).join('') || '<p>Нічого не знайдено.</p>';
    $('#nm').hidden = list.length <= shown;
  };
  $('#nq').addEventListener('input', () => { shown = 18; draw(); });
  $('#nm').addEventListener('click', () => { shown += 18; draw(); });
  draw();
}

async function newsItem(id) {
  const news = await load('news.json');
  const n = news.find(x => String(x.id) === id);
  if (!n) { app.innerHTML = '<div class="article"><p>Новину не знайдено.</p><a href="#novyny">До новин</a></div>'; return; }
  const body = n.text.slice(n.title.length).trim();
  app.innerHTML = `<article class="article">
    <a class="back" href="#novyny">← Усі новини</a>
    <time>${fmtDate(n.date)}</time><h1 style="font-size:clamp(28px,4vw,42px)">${esc(n.title)}</h1>
    ${n.photos.length ? `<div class="gal" id="gal">${n.photos.map(p => `<img src="${esc(p)}" alt="">`).join('')}</div>
      ${n.photos.length > 1 ? '<div class="galnav"><button id="gp" aria-label="Попереднє фото">‹</button><button id="gn" aria-label="Наступне фото">›</button></div>' : ''}` : ''}
    <div class="txt">${body.split(/\n+/).map(p => `<p>${esc(p)}</p>`).join('')}</div>
    <p><a href="${esc(n.link)}">Допис у каналі «Новини Поділля»${n.video ? ' (там є відео)' : ''} →</a></p>
  </article>`;
  const g = $('#gal');
  const step = d => g && g.scrollBy({left: d * g.clientWidth, behavior: 'smooth'});
  $('#gp')?.addEventListener('click', () => step(-1));
  $('#gn')?.addEventListener('click', () => step(1));
}

/* ---------- карта ---------- */
let maps = {};
async function drawMap(elId, churches, opt = {}) {
  const el = document.getElementById(elId);
  if (!el || !window.L) { if (el) el.innerHTML = '<p style="padding:20px">Карта не завантажилась.</p>'; return; }
  const geo = await load('oblasti.geojson');
  const m = L.map(el, {scrollWheelZoom: !opt.mini, zoomControl: !opt.mini, attributionControl: true});
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 18, attribution: '© OpenStreetMap'}).addTo(m);
  const shape = L.geoJSON(geo, {style: f => {
    const o = Object.values(OBL).find(v => v.g === f.properties.name);
    return {color: opt.mini ? '#ffffff' : o.c, weight: 2, fillColor: o.c, fillOpacity: opt.mini ? .35 : .08};
  }}).addTo(m);
  m.fitBounds(shape.getBounds(), {padding: [10, 10]});
  const marks = {};
  churches.forEach(c => {
    const mk = L.circleMarker([c.lat, c.lng], {radius: opt.mini ? 5 : 7, color: '#fff', weight: 1.5, fillColor: opt.mini ? '#f2b93b' : OBL[c.oblast].c, fillOpacity: 1})
      .addTo(m).bindPopup(`<b>${esc(c.name)}${c.group ? ' (група)' : ''}</b><br>${esc(c.addr)}${c.pastor ? '<br>Пастор: ' + esc(c.pastor) : ''}<br><a href="https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}">Прокласти маршрут</a>`);
    marks[c.id] = mk;
  });
  maps[elId] = {m, marks};
  setTimeout(() => m.invalidateSize(), 200);
}

async function churchesPage() {
  const ch = await load('churches.json');
  let obl = '';
  app.innerHTML = `<section class="band"><div class="wrap">
    <div class="head"><h2>Громади Подільської конференції</h2><span>${ch.length} громад і груп у трьох областях</span></div>
    <div class="ctools">
      <input id="cq" type="search" placeholder="Місто, село або вулиця" aria-label="Пошук громади">
      <div class="chips" id="cf"></div>
    </div>
    <div class="cmap"><div id="map" role="region" aria-label="Карта громад"></div><div class="clist" id="cl"></div></div>
    <p class="note" style="margin-top:16px">Адреси й координати взято з відкритого списку громад Українського уніону (adventist.ua/churches). Час богослужінь, фото й контакти громад додамо, коли їх зберемо.</p>
  </div></section>`;
  const counts = ch.reduce((a, c) => (a[c.oblast] = (a[c.oblast] || 0) + 1, a), {});
  const chips = () => $('#cf').innerHTML = [['', 'Усі', ch.length], ...Object.keys(OBL).map(o => [o, o, counts[o]])]
    .map(([v, t, n]) => `<button class="chip${obl === v ? ' on' : ''}" data-o="${v}">${v ? `<span class="dot" style="background:${OBL[v].c}"></span>` : ''}${t}<i>${n}</i></button>`).join('');
  const list = () => {
    const q = $('#cq').value.trim().toLowerCase();
    const f = ch.filter(c => (!obl || c.oblast === obl) && (!q || (c.name + ' ' + c.addr).toLowerCase().includes(q)));
    const by = {};
    f.forEach(c => (by[c.oblast] ??= []).push(c));
    $('#cl').innerHTML = Object.keys(OBL).filter(o => by[o]).map(o => `<h3><span class="dot" style="background:${OBL[o].c}"></span>${o} область · ${by[o].length}</h3>` +
      by[o].sort((a, b) => a.name.localeCompare(b.name, 'uk')).map(c => `<div class="ch" data-id="${c.id}" tabindex="0"><b>${esc(c.name)}${c.group ? ' <small style="font-weight:400;color:var(--mute)">група</small>' : ''}</b><span>${esc(c.addr)}</span>${c.pastor ? `<span>Пастор: ${esc(c.pastor)}</span>` : ''}</div>`).join('')).join('')
      || '<p style="padding:14px">Нічого не знайдено.</p>';
    const mp = maps.map; if (!mp) return;
    Object.entries(mp.marks).forEach(([id, mk]) => { const on = f.some(c => String(c.id) === id); mk.setStyle({opacity: on ? 1 : 0, fillOpacity: on ? 1 : 0}); });
  };
  const pick = id => {
    const mp = maps.map, c = ch.find(x => String(x.id) === id); if (!mp || !c) return;
    mp.m.setView([c.lat, c.lng], 13); mp.marks[c.id].openPopup();
    document.querySelectorAll('.ch.sel').forEach(e => e.classList.remove('sel'));
    document.querySelector(`.ch[data-id="${c.id}"]`)?.classList.add('sel');
    if (innerWidth < 900) $('#map').scrollIntoView({behavior: 'smooth'});
  };
  $('#cf').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; obl = b.dataset.o; chips(); list(); });
  $('#cq').addEventListener('input', list);
  $('#cl').addEventListener('click', e => { const d = e.target.closest('.ch'); if (d) pick(d.dataset.id); });
  $('#cl').addEventListener('keydown', e => { const d = e.target.closest('.ch'); if (d && e.key === 'Enter') pick(d.dataset.id); });
  chips(); await drawMap('map', ch); list();
}

/* ---------- відділи ---------- */
const depGrid = () => `<div class="dgrid">${DEPTS.map(d => `<a class="dep${d.live ? ' live' : ''}" href="#viddil-${d.id}">${depIcon(d.i)}<em>${d.live ? 'Є матеріали' : 'Готується'}</em><h3>${esc(d.name)}</h3><p>${esc(d.d)}</p></a>`).join('')}</div>`;

function deptsPage() {
  app.innerHTML = `<section class="band"><div class="wrap"><div class="head"><h2>Відділи конференції</h2></div>${depGrid()}
  <p class="note" style="margin-top:18px">Кожен відділ має свою сторінку за одним зразком: хто веде, найближчі події, матеріали за темами. Для прикладу заповнено Дитячий відділ.</p></div></section>`;
}

async function deptPage(id) {
  const d = DEPTS.find(x => x.id === id);
  if (!d) return deptsPage();
  if (id !== 'dytiachyi') {
    app.innerHTML = `<section class="band"><div class="wrap" style="max-width:820px">
      <a class="back" href="#viddily">← Усі відділи</a>
      <div style="color:var(--sea)">${depIcon(d.i)}</div><h1>${esc(d.name)}</h1><p>${esc(d.d)}.</p>
      <p class="note">Сторінка готується. Тут будуть: керівник відділу й контакт, найближчі події, матеріали за темами (як на сторінці <a href="#viddil-dytiachyi">Дитячого відділу</a>), фото з подій (лише з дозволу).</p>
    </div></section>`;
    return;
  }
  let mats = [];
  try { mats = await load('dytiachyi.json'); } catch (e) { /* ще не зібрано */ }
  const byTopic = {};
  mats.forEach(m => (byTopic[m.topic] ??= []).push(m));
  const groups = KID_GROUPS.map(g => ({...g, topics: g.topics.filter(t => byTopic[t])})).filter(g => g.topics.length);
  const known = new Set(KID_GROUPS.flatMap(g => g.topics));
  const rest = Object.keys(byTopic).filter(t => !known.has(t));
  if (rest.length) groups.push({t: 'Інше', topics: rest});
  app.innerHTML = `
  <section class="kidshero"><div class="wrap">
    <div><a class="back" href="#viddily" style="color:inherit">← Усі відділи</a>
      <h1>Дитячий відділ</h1>
      <p>Матеріали для дитячих суботніх шкіл, свят і зустрічей у громадах Поділля: уроки за віком, сценарії, проповіді для дітей, поради батькам. Усе зібрано з групи дитячих служителів конференції.</p>
      <div class="figs" style="margin:14px 0 0"><div><b style="color:#9a3b00">${mats.length}</b><span style="color:inherit">матеріалів</span></div><div><b style="color:#9a3b00">${Object.keys(byTopic).length}</b><span style="color:inherit">тем</span></div></div>
    </div>
    <svg viewBox="0 0 260 200" aria-hidden="true">
      <circle cx="130" cy="100" r="92" fill="#fff6dd"/>
      <path d="M58 150h144l-14-62H72z" fill="#2e8fa6"/><path d="M72 88l58-38 58 38" fill="#e0a21c"/>
      <circle cx="104" cy="124" r="13" fill="#fff"/><circle cx="156" cy="124" r="13" fill="#fff"/>
      <path d="M92 150c2-12 6-16 12-16s10 4 12 16M144 150c2-12 6-16 12-16s10 4 12 16" fill="#6a9a3c"/>
      <path d="M200 40l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" fill="#e0a21c"/>
    </svg>
  </div></section>
  <section class="band"><div class="wrap">
    <div class="ctools"><input id="kq" type="search" placeholder="Пошук матеріалу: назва, тема…" aria-label="Пошук матеріалу"></div>
    <div class="topicnav" id="kt">${groups.map((g, k) => `<a class="chip" href="#viddil-dytiachyi" data-g="${k}" style="display:inline-flex;align-items:center;text-decoration:none">${esc(g.t)}</a>`).join('')}</div>
    <div class="groups" id="kg"></div>
    ${mats.length ? '' : '<p class="note">Матеріали ще збираються з Telegram.</p>'}
    ${mats.some(m => !m.file) ? '<p class="note" style="margin-bottom:20px">У цій попередній версії показано лише перелік матеріалів; самі файли відкриваються в повній версії сайту.</p>' : ''}
    <p class="note" style="margin-top:24px">Тестова версія: фото й відео з дітьми на сайт не викладено. Перед публікацією матеріали погоджує відділ (авторські права видавців уроків).</p>
  </div></section>`;
  const draw = () => {
    const q = $('#kq').value.trim().toLowerCase();
    $('#kg').innerHTML = groups.map((g, k) => {
      const blocks = g.topics.map(t => {
        const fs = byTopic[t].filter(m => !q || (m.title + ' ' + m.note + ' ' + t).toLowerCase().includes(q)).sort((a, b) => b.date.localeCompare(a.date));
        return fs.length ? `<div><h3>${esc(t)} <small>${fs.length}</small></h3><div class="files">${fs.map(fileCard).join('')}</div></div>` : '';
      }).join('');
      return blocks ? `<div class="group" id="kgrp-${k}"><h2 style="font-size:26px">${esc(g.t)}</h2><div class="groups" style="gap:20px">${blocks}</div></div>` : '';
    }).join('') || '<p>Нічого не знайдено.</p>';
  };
  $('#kq').addEventListener('input', draw);
  $('#kt').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; e.preventDefault(); document.getElementById('kgrp-' + b.dataset.g)?.scrollIntoView({behavior: 'smooth'}); });
  draw();
}
const EXTN = {pdf:'PDF', doc:'DOC', docx:'DOC', rtf:'RTF', ppt:'PPT', pptx:'PPT'};
const fileCard = m => `<${m.file ? 'a' : 'div'} class="file"${m.file ? ` href="${esc(m.file)}" target="_blank" rel="noopener"` : ''}>
  <span class="ext ${esc(m.ext)}">${EXTN[m.ext] || esc(m.ext.toUpperCase())}</span>
  <span><b>${esc(m.title)}</b><span>${fmtDate(m.date)} · ${size(m.size)}</span>${m.note && m.note !== m.title ? `<small>${esc(m.note)}</small>` : ''}</span></${m.file ? 'a' : 'div'}>`;

/* ---------- про нас, контакти ---------- */
function about() {
  app.innerHTML = `<section class="band"><div class="wrap two">
    <div><h2>Про конференцію</h2>
      <p>Подільська конференція — одна з восьми конференцій Українського уніону Церкви адвентистів сьомого дня. Вона об'єднує громади Вінницької, Житомирської й Хмельницької областей.</p>
      <div class="figs" style="color:var(--sea)"><div><b style="color:var(--sea)">1981</b><span style="color:var(--mute)">рік заснування</span></div><div><b style="color:var(--sea)">96</b><span style="color:var(--mute)">церков</span></div><div><b style="color:var(--sea)">4 336</b><span style="color:var(--mute)">членів</span></div></div>
      <p>Детальніше про віровчення церкви — на сайті уніону: <a href="https://adventist.ua/">adventist.ua</a>.</p>
      <p class="note">Цифри — зі сторінки конференції на сайті Українського уніону (adventist.ua/structure/podilsky).</p>
    </div>
    <div><h2>Керівництво</h2><div class="people">
      <div><b>Зайцев Олександр Анатолійович</b><span>Президент</span></div>
      <div><b>Ватаман Павло Юрійович</b><span>Секретар</span></div>
      <div><b>Шопський Віталій Григорович</b><span>Скарбник</span></div>
    </div></div>
  </div></section>`;
}
function contacts() {
  app.innerHTML = `<section class="band"><div class="wrap two">
    <div><h2>Контакти</h2>
      <p><b>Адреса офісу</b><br>м. Вінниця, вул. Келецька, 50А</p>
      <p><b>Телефони</b><br><a href="tel:+380933921730">+380 93 392 17 30</a><br><a href="tel:+380970088327">+380 97 008 83 27</a></p>
      <p><b>Пошта</b><br><a href="mailto:pk@adventist.ua">pk@adventist.ua</a></p>
      <p><b>Новини</b><br><a href="https://t.me/novyny_podilla">Telegram «Новини Поділля»</a></p>
    </div>
    <div><h2>Пожертви</h2><p>Десятину й пожертви можна передати через свою громаду або на сторінці Українського уніону: <a href="https://adventist.ua/donate/">adventist.ua/donate</a>.</p>
      <p class="note">Реквізити конференції додамо після погодження зі скарбником.</p></div>
  </div></section>`;
}

/* ---------- маршрути ---------- */
async function route() {
  const h = location.hash.slice(1);
  Object.values(maps).forEach(x => x.m.remove()); maps = {};
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', h && (a.hash.slice(1) === h || h.startsWith(a.hash.slice(1, 7)))));
  $('#nav').classList.remove('open');
  try {
    if (!h) await home();
    else if (h === 'novyny') await newsList();
    else if (h.startsWith('novyna-')) await newsItem(h.slice(7));
    else if (h === 'tserkvy') await churchesPage();
    else if (h === 'viddily') deptsPage();
    else if (h.startsWith('viddil-')) await deptPage(h.slice(7));
    else if (h === 'pro') about();
    else if (h === 'kontakty') contacts();
    else await home();
  } catch (e) {
    app.innerHTML = `<div class="wrap loading">Не вдалося завантажити дані (${esc(e.message)}). Якщо ви відкрили файл просто з диска — запустіть локальний сервер (див. README).</div>`;
  }
  scrollTo(0, 0);
}
$('#burger').addEventListener('click', e => { const n = $('#nav'); n.classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', n.classList.contains('open')); });
addEventListener('hashchange', route);
route();
}
