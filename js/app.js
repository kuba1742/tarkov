/* Страницы сайта */
(() => {
if (window.STOP) return;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('ru-RU'), rub = n => n ? nf.format(Math.round(n)) + ' ₽' : '—';
const url = u => /^https:\/\//.test(u || '') ? esc(u) : '';
const pct = p => p == null ? '<span class="dim">—</span>' : `<span class="${p > .05 ? 'up' : p < -.05 ? 'down' : 'dim'}">${p > 0 ? '+' : ''}${p.toFixed(1).replace('.', ',')}%</span>`;
const dur = s => { const d = s / 86400 | 0, h = s % 86400 / 3600 | 0, m = s % 3600 / 60 | 0; return [d && d + ' д', h && h + ' ч', m && m + ' мин'].filter(Boolean).join(' ') || 'сразу'; };
const BLANK = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%221%22 height=%221%22/%3E';
const icon = it => `<img class="ic" loading="lazy" alt="" src="${url(it?.icon)}" onerror="this.onerror=null;this.src='${BLANK}'">`;
const app = $('#app');
let leave = null, turn = 0;

const PAGES = [
  ['maps', 'Карты', 'Комнаты под ключ, схроны, ящики и сумки', '<path d="M6 18l24-8 24 8 24-8v56l-24 8-24-8-24 8zM30 10v56M54 18v56"/><path d="M42 30l6 6-6 10-6-10z"/>'],
  ['quests', 'Квесты', 'Задания торговцев, прохождение и предметы', '<path d="M18 8h40l10 10v58H18zM58 8v10h10M28 32h30M28 44h30M28 56h18"/>'],
  ['market', 'Барахолка', 'Цены, изменение за сутки и скупка торговцев', '<path d="M8 70h70M14 58l16-18 14 10 26-34M58 16h12v12"/>'],
  ['hideout', 'Убежище', 'Улучшения и учёт собранных предметов', '<path d="M8 28L42 10l34 18v46H8zM8 46h68M34 46v28M54 46V28"/>'],
  ['keys', 'Ключи', 'Что открывают, где и сколько стоят', '<circle cx="24" cy="42" r="14"/><path d="M38 42h38M62 42v14M72 42v10"/>'],
  ['ammo', 'Патроны', 'Урон и пробитие по классам брони', '<path d="M14 74V34q0-16 8-22 8 6 8 22v40zM38 74V34q0-16 8-22 8 6 8 22v40zM62 74V34q0-16 8-22 8 6 8 22v40z"/>'],
  ['bosses', 'Боссы', 'Шанс появления, здоровье и охрана', '<path d="M18 44q0-32 24-32t24 32l-6 10v14H24V54z"/><circle cx="33" cy="42" r="5"/><circle cx="51" cy="42" r="5"/>'],
  ['crafts', 'Крафт и бартер', 'Что выгодно делать прямо сейчас', '<path d="M12 72l34-34M40 22a16 16 0 0 1 22-10L50 24l10 10 12-12a16 16 0 0 1-22 22"/>']
];
PAGES.push(['season', 'Сезон', 'Правила, награды и подбор модификаторов', '<path d="M42 8l28 10v24q0 22-28 34-28-12-28-34V18zM30 42l9 9 16-18"/>']);
PAGES.push(['videos', 'Видеообзоры', 'Ролики по PvP, PvE и сезону', '<path d="M8 16h68v44H8zM36 28l16 10-16 10zM24 72h36"/>'],
  ['guide', 'Новичкам', 'Пошаговые гайды с картинками', '<path d="M42 20q-14-10-32-8v52q18-2 32 8 14-10 32-8V12q-18-2-32 8zM42 20v52"/>']);
const cfgOf = k => MAPS[k] || Object.values(MAPS).find(c => c.alt.includes(k));
$('#nav').innerHTML = PAGES.map(p => `<a href="#${p[0]}">${p[1]}</a>`).join('');
$('#menu').innerHTML = $('#nav').innerHTML;
// Разделы, которым не хватило места в строке, уходят в меню «Ещё»
function fit() {
  const nav = $('#nav'), L = $$('a', nav), more = $('#more'); L.forEach(a => a.hidden = false); more.hidden = true;
  if (nav.scrollWidth > nav.clientWidth) { more.hidden = false; L.forEach(a => a.w = a.offsetWidth); const cut = () => { const W = nav.clientWidth; let x = 0; L.forEach(a => { x += a.w; a.hidden = x > W; }); const h = L.find(a => a.hidden && a.classList.contains('on')); more.classList.toggle('on', !!h); more.firstChild.data = (h ? h.textContent : 'Ещё') + ' '; }; cut(); cut(); }
  $$('#menu a').forEach((a, i) => { a.hidden = !L[i].hidden; });
}
const shut = () => { $('#menu').hidden = true; $('#more').setAttribute('aria-expanded', false); };
$('#more').onclick = e => { e.stopPropagation(); const o = $('#menu').hidden; $('#menu').hidden = !o; $('#more').setAttribute('aria-expanded', o); };
document.addEventListener('click', shut); addEventListener('keydown', e => e.key === 'Escape' && shut()); addEventListener('resize', fit); document.fonts?.addEventListener?.('loadingdone', fit);

$('#dock').innerHTML = [...PAGES.slice(0, 4), ['home', 'Ещё', '', '<path d="M14 24h56M14 42h56M14 60h56"/>']].map(p => `<a href="#${p[0]}"><svg viewBox="0 0 84 84" aria-hidden="true">${p[3]}</svg>${p[1]}</a>`).join('');

const loading = t => app.innerHTML = `<div class="load">${t || 'Загружаю данные'}<i></i></div>`;
function fail(e) {
  console.error(e);
  app.innerHTML = `<div class="wrap"><div class="note"><h2>Данные не загрузились</h2><p>${esc(e.message)}. Проверьте интернет. Если сайт tarkov.dev у вас не открывается, понадобится другое подключение.</p><button id="again">Повторить</button></div></div>`;
  $('#again').onclick = route;
}
function saved(k, d) { return DB.store.get(`tk_${k}_${DB.mode}`, d); }
function save(k, v) { DB.store.set(`tk_${k}_${DB.mode}`, v); }

async function route() {
  leave?.(); leave = null;
  const id = location.hash.slice(1) || 'home', me = ++turn, p = PAGES.find(x => x[0] === id);
  $$('#nav a').forEach(a => { const on = a.hash === '#' + id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  $$('#dock a').forEach(a => a.classList.toggle('on', a.hash === '#' + id || a.hash === '#home' && !PAGES.slice(0, 4).some(x => x[0] === id)));
  $$('.mode button').forEach(b => b.classList.toggle('on', b.dataset.mode === DB.mode));
  $('#sbar').hidden = DB.mode !== 'pvp-season' || id === 'season'; document.body.classList.toggle('insea', !$('#sbar').hidden);
  $$('#menu a').forEach(a => a.classList.toggle('on', a.hash === '#' + id)); shut(); fit(); EXTRA.page(id);
  document.title = (p ? p[1] + ' · ' : '') + 'Полевой журнал';
  scrollTo(0, 0);
  const live = () => me === turn;
  try { await (VIEW[id] || VIEW.home)(live); } catch (e) { if (live()) fail(e); }
}

/* ---------- Главная ---------- */
function home(live) {
  app.innerHTML = `<section class="hero"><svg viewBox="0 0 1400 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#23282a"/><stop offset=".55" stop-color="#6d6a58"/><stop offset=".8" stop-color="#a08a5c"/></linearGradient><linearGradient id="fog" x2="0" y2="1"><stop stop-color="#0e0f0d" stop-opacity="0"/><stop offset="1" stop-color="#0e0f0d"/></linearGradient></defs>
  <rect width="1400" height="400" fill="url(#sky)"/><circle cx="1010" cy="232" r="42" fill="#d9c48d" opacity=".75"/>
  <path fill="#55564c" d="M0 270h60v-60h50v30h70v-80h36v80h60v40h90v-90h70v90h60v-50h110v50h80V130h16v150h40V150h16v130h120v-70h90v70h60V170h50v110h80v-50h120v50h122v120H0z"/>
  ${EXTRA.roofs}<g stroke="#3b3d35" stroke-width="5" fill="none"><path d="M880 320V90M800 96h220M880 60v36M880 60l-80 36M880 60l140 36M1000 96v70M865 320l15-60 15 60"/></g>
  <path fill="#33352e" d="M0 310h90v-46h130v46h60v-70h26v-40h20v40h26v70h150v-54l40-24 40 24v54h170v-34h180v34h110v-60h34v-60h12v60h40v60h190v-40h82v130H0z"/>
  <path fill="#1c1d18" d="M0 340h330l20-30h120l20 30h470l16-22h60l10 22h354v60H0z"/>
  <g fill="#c9a75c"><path d="M112 226h8v10h-8zM190 180h8v10h-8zM410 210h8v10h-8zM548 262h12v12h-12zM706 290h10v8h-10zM1130 196h8v10h-8zM1190 250h8v10h-8z"/></g>
  <g stroke="#0e0f0d" stroke-width="3" fill="none"><path d="M0 372h1400M0 352h1400M40 338v62M200 338v62M360 338v62M520 338v62M680 338v62M840 338v62M1000 338v62M1160 338v62M1320 338v62"/></g>
  <rect y="170" width="1400" height="230" fill="url(#fog)"/>${EXTRA.hero}</svg>
  <div><b class="nyo hi">${EXTRA.hello()}</b><h1>Полевой журнал</h1><p>Карты, квесты, живые цены и убежище Escape from Tarkov. Отметки о ключах, заданиях и предметах сохраняются в вашем браузере.</p></div></section>
  <div class="wrap"><a class="tile sea" href="#season"><svg viewBox="0 0 84 84" aria-hidden="true">${PAGES[8][3]}</svg><b id="sn">Сезон PvP</b><span id="sd">Правила, награды и подбор модификаторов</span></a><div class="two">${PAGES.slice(9).map(p => `<a class="tile" href="#${p[0]}"><svg viewBox="0 0 84 84" aria-hidden="true">${p[3]}</svg><b>${p[1]}</b><span>${p[2]}</span></a>`).join('')}</div><div class="tiles">${PAGES.slice(0, 8).map(p => `<a class="tile" href="#${p[0]}"><svg viewBox="0 0 84 84" aria-hidden="true">${p[3]}</svg><b>${p[1]}</b><span>${p[2]}</span></a>`).join('')}</div>
  <div class="strip"><div class="panel"><h2>Серверы игры</h2><div id="st" class="dim">Проверяю</div></div><div class="panel"><h2>Обновление торговцев</h2><div id="rs" class="resets dim">Загружаю</div></div></div></div>`;
  DB.season().then(s => { if (live()) { $('#sn').textContent = 'Сезон ' + s.name; $('#sd').textContent = `Правила, награды и подбор модификаторов. До конца ${left(s.end)}`; } }).catch(() => {});
  DB.status().then(s => {
    if (!live()) return; const bad = (s.currentStatuses || []).filter(x => x.status !== 0), g = s.generalStatus || {};
    $('#st').innerHTML = !bad.length && g.status === 0 ? '<span class="up">Всё работает</span>' : '<span class="down">Есть сбои:</span> ' + esc(bad.map(x => x.name).join(', ') || g.message || g.statusCode);
  }).catch(() => live() && ($('#st').textContent = 'Состояние узнать не удалось'));
  DB.traders().then(t => {
    if (!live()) return; const L = Object.values(t).filter(x => /^(prapor|therapist|fence|skier|peacekeeper|mechanic|ragman|jaeger|ref)$/.test(x.key));
    const tick = () => $('#rs').innerHTML = L.map(x => { const s = (new Date(x.reset) - Date.now()) / 1000 | 0; return `<span>${esc(x.name)} <b class="hot">${s > 0 ? [s / 3600 | 0, s % 3600 / 60 | 0, s % 60].map(n => String(n).padStart(2, '0')).join(':') : 'обновляется'}</b></span>`; }).join('');
    tick(); const i = setInterval(tick, 1000); leave = () => clearInterval(i);
  }).catch(() => live() && ($('#rs').textContent = 'Не удалось загрузить'));
}

/* ---------- Карты ---------- */
const LAYERS = [
  ['lock', 'Комнаты под ключ', '#e3c263', 'К', 1], ['stash', 'Схроны', '#8fbf6a', 'С', 1], ['gun', 'Оружейные ящики и кофры', '#d98a4e', 'О', 1],
  ['supply', 'Ящики снабжения', '#c9a0dc', 'Т', 1], ['safe', 'Сейфы', '#7fc4c9', '$', 1], ['bag', 'Сумки', '#d7d2bd', 'М', 1], ['med', 'Медсумки и медукладки', '#ef8f8f', '+', 1],
  ['rare', 'Дорогой лут россыпью', '#ff6f59', '!', 1], ['other', 'Куртки, компьютеры, прочее', '#8d8c80', '·', 0], ['exit', 'Выходы ЧВК и общие', '#6fd08c', 'В', 1], ['scav', 'Выходы диких', '#6ea6d8', 'Д', 0], ['boss', 'Боссы', '#e04848', 'Б', 0]
];
const KIND = { 'ground-cache': 'stash', 'buried-barrel-cache': 'stash', 'shturmans-stash': 'stash', 'weapon-box': 'gun', 'wooden-ammo-box': 'gun', 'grenade-box': 'gun', 'technical-supply-crate': 'supply', 'ration-supply-crate': 'supply', 'medical-supply-crate': 'supply', safe: 'safe', 'bank-safe': 'safe', 'cash-register': 'safe', 'bank-cash-register': 'safe', 'duffle-bag': 'bag', medbag: 'med', medcase: 'med' };
let jump = null; // квест или ключ, который надо показать при открытии карт

async function mapsPage(live) {
  loading('Разворачиваю карты');
  const [M, I] = await Promise.all([DB.maps(), DB.items()]); if (!live()) return;
  const list = M.list.filter(m => cfgOf(m.key));
  const on = saved('layers', Object.fromEntries(LAYERS.map(l => [l[0], l[4]])));
  let cur = list.find(m => m.id === jump?.map) || list.find(m => m.key === saved('map', 'customs')) || list[0], min = saved('rare', 200000), view, groups;
  const quest = jump?.quest; let hot = jump?.key; jump = null;
  app.innerHTML = `<div class="maps"><div class="view" id="view"></div><aside class="side"><label for="ms" class="dim">Локация</label><select id="ms">${list.map(m => `<option value="${m.key}">${esc(m.name)}</option>`).join('')}</select><div id="info"></div></aside></div>`;
  $('#ms').value = cur.key; $('#ms').onchange = e => { cur = list.find(m => m.key === e.target.value); save('map', cur.key); open(); };
  leave = () => view?.destroy();

  function build() {
    groups = Object.fromEntries(LAYERS.map(l => [l[0], []]));
    const add = (k, o) => { const l = LAYERS.find(x => x[0] === k); groups[k].push({ k, c: l[2], g: l[3], ...o }); };
    for (const b of cur.boxes) add(KIND[b.k] || 'other', { p: b.p, h: esc(b.n) });
    for (const l of cur.loose) {
      const top = l.i.map(i => I.map[i]).filter(i => i && i.val / i.slots >= min).sort((a, b) => b.val - a.val);
      if (top.length) add('rare', { p: l.p, h: 'Здесь может лежать', items: top.slice(0, 6) });
    }
    for (const e of cur.exits) add(e.f === 'scav' ? 'scav' : 'exit', { p: e.p, t: e.n, big: 1, round: 1, h: esc(e.n) + `<br><span class="dim">${{ scav: 'Для диких', pmc: 'Для ЧВК', shared: 'Совместный' }[e.f] || ''}${e.sw ? ', нужно включить рубильник' : ''}</span>` });
    for (const e of cur.transits) add('exit', { p: e.p, t: e.n, round: 1, h: 'Переход: ' + esc(e.n) });
    for (const b of cur.bosses) for (const s of b.loc) if (s.p.length) { const c = s.p.reduce((a, q) => ({ x: a.x + q.x / s.p.length, y: a.y + q.y / s.p.length, z: a.z + q.z / s.p.length }), { x: 0, y: 0, z: 0 }); add('boss', { p: c, t: M.mobs[b.id]?.name, big: 1, round: 1, h: `${esc(M.mobs[b.id]?.name)}<br><span class="dim">${s.n ? esc(s.n) : 'Шанс'}: ${Math.round(b.ch * s.ch * 100)}%</span>` }); }
    for (const l of cur.locks) { const k = I.map[l.key]; add('lock', { p: l.p, key: l.key, t: k?.s, big: 1, h: `${esc(k?.n || 'Ключ')}<br><span class="dim">${l.type === 'container' ? 'Закрытый контейнер' : l.type === 'trunk' ? 'Багажник' : 'Закрытая дверь'}${l.power ? ', нужно включить питание' : ''}</span>`, items: k ? [k] : [] }); }
    groups.quest = quest && (quest.map === cur.id || quest.obj.some(o => o.pts.some(p => p.m === cur.id))) ? quest.obj.flatMap((o, i) => o.pts.filter(p => p.m === cur.id).map(p => ({ k: 'quest', c: '#fff', g: String(i + 1), p: p.p, big: 1, round: 1, h: `Цель ${i + 1}: ${esc(o.d)}` }))) : [];
  }
  const marks = () => [...LAYERS.filter(l => on[l[0]]).reverse().flatMap(l => groups[l[0]]), ...groups.quest];
  function open() {
    view?.destroy(); const cfg = cfgOf(cur.key), el = $('#view'); el.innerHTML = ''; build();
    view = new MapView(el, cfg, tip); view.onMove = place; view.setMarks(marks());
    el.insertAdjacentHTML('beforeend', `<div class="zoom"><button data-z="1.5" aria-label="Приблизить">+</button><button data-z=".67" aria-label="Отдалить">−</button><button data-z="0" aria-label="Показать всю карту">⤢</button></div>${cfg.fl.length ? `<div class="floors">${[cfg.g, ...cfg.fl.map(f => f.n)].map((n, i) => `<button data-f="${i - 1}" class="${i ? '' : 'on'}">${esc(n)}</button>`).join('')}</div>` : ''}<div class="tip" id="tip" hidden></div>`);
    $$('.zoom button').forEach(b => b.onclick = () => view.glide(() => +b.dataset.z ? view.zoom(+b.dataset.z) : view.fit()));
    $$('.floors button').forEach(b => b.onclick = () => floor(+b.dataset.f));
    side();
    if (groups.quest.length) go(groups.quest[0]); else if (hot) { const m = groups.lock.find(x => x.key === hot); hot = null; if (m) go(m); }
  }
  function floor(f) { view.setFloor(f); $$('.floors button').forEach(b => b.classList.toggle('on', +b.dataset.f === f)); }
  function go(m) { if (!on[m.k] && m.k !== 'quest') { on[m.k] = 1; view.setMarks(marks()); const c = $(`[data-l="${m.k}"]`); if (c) c.checked = true; } floor(m.fl); view.focus(m.p); view.pick(m); }
  function tip(m) { const t = $('#tip'); t.hidden = !m; if (m) t.innerHTML = `<div>${m.h}</div>` + (m.items || []).map(i => `<div class="it">${icon(i)}<div>${m.key ? 'Цена ключа' : esc(i.n)}<small class="num">${rub(i.val)}</small></div></div>`).join(''); }
  function place() { const t = $('#tip'); if (!t || t.hidden || !view.sel) return; const [x, y] = view.screen(view.sel), W = view.el.clientWidth, H = view.el.clientHeight; t.style.left = Math.max(6, Math.min(W - t.offsetWidth - 6, x + 16)) + 'px'; t.style.top = Math.max(6, Math.min(H - t.offsetHeight - 6, y - t.offsetHeight / 2)) + 'px'; t.style.visibility = x < 0 || y < 0 || x > W || y > H ? 'hidden' : ''; }
  function side() {
    const by = {}; for (const l of groups.lock) (by[l.key] ??= []).push(l);
    const keys = Object.entries(by).map(([k, v]) => [I.map[k], v]).filter(x => x[0]).sort((a, b) => b[0].val - a[0].val);
    $('#info').innerHTML = `<p class="dim" style="margin-top:8px">${cur.dur ? cur.dur + ' мин' : ''}${cur.players ? ', игроков: ' + esc(cur.players) : ''}</p>
    ${quest ? `<div class="note"><b class="hot">${esc(quest.name)}</b><br>${groups.quest.length ? 'Белые метки показывают цели задания.' : 'Точных меток для этой карты в базе нет.'}</div>` : ''}
    ${cur.access.length ? `<p>Для входа нужно: ${cur.access.map(i => esc(I.map[i]?.n || '')).filter(Boolean).join(' или ')}</p>` : ''}
    <h3>Что показывать</h3>${LAYERS.map(l => `<label class="lay"><input type="checkbox" data-l="${l[0]}" ${on[l[0]] ? 'checked' : ''}><i style="background:${l[2]}">${l[3]}</i><span>${l[1]}</span><span class="dim num" style="flex:none">${groups[l[0]].length}</span></label>`).join('')}
    <label class="dim" for="mn">Дорогой лут от, за ячейку</label><select id="mn">${[50000, 100000, 200000, 400000].map(n => `<option value="${n}" ${n === min ? 'selected' : ''}>${rub(n)}</option>`).join('')}</select>
    <h3>Комнаты и ключи: ${keys.length}</h3>${keys.map(([k, v], i) => `<button class="key" data-i="${i}">${icon(k)}<span>${esc(k.n)}<small class="num">${rub(k.val)}${v.length > 1 ? ', мест: ' + v.length : ''}</small></span></button>`).join('') || '<p class="dim">Закрытых комнат на карте нет.</p>'}`;
    $$('[data-l]').forEach(c => c.onchange = () => { on[c.dataset.l] = +c.checked; save('layers', on); view.setMarks(marks()); });
    $('#mn').onchange = e => { min = +e.target.value; save('rare', min); build(); view.setMarks(marks()); side(); };
    const n = {}; $$('.key').forEach(b => b.onclick = () => { const v = keys[b.dataset.i][1], i = n[b.dataset.i] = ((n[b.dataset.i] ?? -1) + 1) % v.length; go(v[i]); if (innerWidth <= 1000) $('#view').scrollIntoView(); });
  }
  open();
}

/* ---------- Квесты ---------- */
const TIPS = {
  visit: 'Дойдите до отмеченного места. Выжить обычно не обязательно, если это не указано отдельной целью.',
  shoot: 'Прогресс засчитывается сразу после убийства.', extract: 'Нужно выйти живым со статусом «Выжил»: слишком короткий рейд не засчитается.',
  findQuestItem: 'Квестовый предмет ложится в отдельный раздел инвентаря. Если погибнете до выхода, его придётся искать снова.',
  giveQuestItem: 'Вынесите предмет из рейда и сдайте торговцу.', mark: 'Маркер ставится не мгновенно: сначала осмотритесь, затем охраняйте его до конца установки.',
  plantItem: 'Закладка занимает время, всё это время вы беззащитны. Берите предмет с собой в рейд.', plantQuestItem: 'Закладка занимает время, сначала проверьте место.',
  buildWeapon: 'Соберите оружие в точности по требованиям и сдайте торговцу.', sellItem: 'Продайте предметы этому торговцу, а не на барахолке.', skill: 'Навык растёт в рейдах сам, торопиться не нужно.', traderLevel: 'Поднимите уровень торговца: репутацией, оборотом и своим уровнем.'
};
let pickQuest = null;
async function questsPage(live) {
  loading('Собираю задания');
  const [Q, I, T, M] = await Promise.all([DB.tasks(), DB.items(), DB.traders(), DB.maps()]); if (!live()) return;
  const done = new Set(saved('done', [])), f = { tr: '', map: '', q: '', st: 'all', kappa: false, ...saved('qf', {}), q: '' };
  let lvl = saved('lvl', 1), sel = pickQuest && Q.byId[pickQuest]; pickQuest = null;
  const tids = [...new Set(Q.list.map(q => q.trader))].filter(i => T[i]), mids = M.list.filter(m => Q.list.some(q => q.map === m.id || q.obj.some(o => o.maps.includes(m.id))));
  const ready = q => q.lvl <= lvl && q.req.every(r => done.has(r.id) ? r.st.includes('complete') || r.st.includes('active') : r.st.includes('active'));
  app.innerHTML = `<div class="wrap"><h1>Квесты</h1><p class="lead">Выберите задание: справа будет порядок прохождения, ключи и предметы. Отмечайте выполненное, и откроются следующие.</p>
  <div class="tr" id="tr"><button data-t="">Все</button>${tids.map(i => `<button data-t="${i}"><img loading="lazy" alt="" src="${url(T[i].img)}">${esc(T[i].name)}</button>`).join('')}</div>
  <div class="filters"><input type="search" id="q" placeholder="Название задания или предмет" aria-label="Поиск задания"><select id="mp" aria-label="Карта"><option value="">Все карты</option>${mids.map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select>
  <select id="fs" aria-label="Состояние"><option value="all">Все задания</option><option value="ready">Доступные мне</option><option value="todo">Не выполненные</option><option value="done">Выполненные</option></select>
  <label>Мой уровень <input type="number" id="lv" min="1" max="79" value="${lvl}" style="width:74px"></label><label><input type="checkbox" id="kp">Для «Каппы»</label><button id="sum">Что собрать</button></div>
  <div class="split"><div class="list" id="ls"></div><div class="panel detail" id="dt"></div></div></div>`;
  $('#mp').value = f.map; $('#fs').value = f.st; $('#kp').checked = f.kappa;
  function rows() {
    const s = f.q.toLowerCase().trim();
    return Q.list.filter(q => (!f.tr || q.trader === f.tr) && (!f.map || q.map === f.map || q.obj.some(o => o.maps.includes(f.map))) && (!f.kappa || q.kappa)
      && (f.st === 'all' || (f.st === 'done') === done.has(q.id) && (f.st !== 'ready' || ready(q))) && (!s || q.name.toLowerCase().includes(s) || q.obj.some(o => o.items.length < 6 && o.items.some(i => I.map[i]?.q.includes(s)))))
      .sort((a, b) => a.lvl - b.lvl || a.name.localeCompare(b.name, 'ru'));
  }
  function list() {
    const { q, ...keep } = f; save('qf', keep); $$('#tr button').forEach(b => b.classList.toggle('on', b.dataset.t === f.tr)); const r = rows();
    $('#ls').innerHTML = `<p class="dim" style="padding:10px 12px 0">Найдено: ${r.length}. Выполнено всего: ${done.size}</p>` + r.map(q => `<button class="q ${done.has(q.id) ? 'done' : ready(q) ? '' : 'lock'} ${sel === q ? 'on' : ''}" data-q="${q.id}"><span>${esc(q.name)}<small>${esc(T[q.trader]?.name)}${q.map ? ', ' + esc(M.byId[q.map]?.name || '') : ''}${q.lvl > 1 ? ', с ' + q.lvl + ' уровня' : ''}</small></span>${q.kappa ? '<small title="Нужно для Каппы">К</small>' : ''}</button>`).join('');
    if (!sel || sel === 'sum') { if (sel !== 'sum') { sel = r[0]; detail(); $(`[data-q="${sel?.id}"]`)?.classList.add('on'); } }
  }
  const itRow = (id, n, x = '') => { const i = I.map[id]; return i ? `<div class="it">${icon(i)}<div>${esc(i.n)}<small class="num">${x}${x && i.val ? ', ' : ''}${i.val ? rub(i.val) : ''}</small></div><b class="num">${n > 1 ? '×' + nf.format(n) : ''}</b></div>` : ''; };
  const names = a => a.slice(0, 4).map(i => esc(I.map[i]?.n || '')).filter(Boolean).join(', ') + (a.length > 4 ? ` и ещё ${a.length - 4}` : '');
  function detail() {
    const q = sel, el = $('#dt'); if (!q) return el.innerHTML = '<p class="dim">Ничего не найдено. Измените фильтры.</p>';
    if (q === 'sum') return summary(el);
    const bring = new Map(), hand = [], keys = new Set(q.keys); const add = (i, n) => i && bring.set(i, (bring.get(i) || 0) + n);
    for (const o of q.obj) { o.keys.forEach(g => g.forEach(k => keys.add(k))); if (o.type === 'mark') add(o.marker, o.pts.length > 1 ? 1 : o.n); if (o.type === 'plantItem' && o.items.length === 1) add(o.items[0], o.n); if (o.type === 'giveItem') hand.push(o); }
    const mapsOf = [...new Set([q.map, ...q.obj.flatMap(o => o.maps)].filter(Boolean))].map(i => M.byId[i]).filter(m => m && !/night|21/.test(m.key) && cfgOf(m.key)), pts = q.obj.flatMap(o => o.pts.map(p => p.m));
    const prep = []; if (q.req.length) prep.push('Сначала выполните: ' + q.req.map(r => `<a href="#quests" data-go="${r.id}">${esc(Q.byId[r.id]?.name || '')}</a>`).join(', '));
    if (q.tl.length) prep.push('Уровень торговца: ' + q.tl.map(r => `${esc(T[r.id]?.name)} ${r.v}`).join(', '));
    if (keys.size) prep.push('Возьмите ключи: ' + [...keys].map(k => esc(I.map[k]?.n || '')).filter(Boolean).join(', ')); if (bring.size) prep.push('Возьмите в рейд: ' + [...bring].map(([i, n]) => esc(I.map[i]?.n || '') + (n > 1 ? ' ×' + n : '')).join(', '));
    el.innerHTML = `<div class="row" style="justify-content:space-between"><h2>${esc(q.name)}</h2><button id="dn" class="${done.has(q.id) ? 'on' : ''}">${done.has(q.id) ? 'Выполнено' : 'Отметить выполненным'}</button></div>
    <p class="dim">${esc(T[q.trader]?.name)}${q.lvl > 1 ? `, с ${q.lvl} уровня` : ''}${q.faction && q.faction !== 'Any' ? ', только ' + esc(q.faction) : ''}${q.kappa ? ', нужно для контейнера «Каппа»' : ''}</p>
    ${mapsOf.length ? `<div class="row">${mapsOf.map(m => `<button data-m="${m.id}">${pts.includes(m.id) ? 'Цели на карте: ' : 'Открыть карту: '}${esc(m.name)}</button>`).join('')}</div>` : ''}
    <h3>Как пройти</h3><ol class="steps">${prep.length ? `<li>Подготовка<small>${prep.join('<br>')}</small></li>` : ''}${q.obj.map(o => `<li>${esc(o.d)}${o.n > 1 && !o.d.includes(o.n) ? ` <b class="hot">×${nf.format(o.n)}</b>` : ''}${o.opt ? ' <span class="dim">(по желанию)</span>' : ''}<small>${[
      o.fir ? '<span class="hot">Предмет должен быть найден в рейде.</span>' : '', o.maps.length && o.maps.length < 5 ? 'Где: ' + [...new Set(o.maps.map(i => M.byId[i]?.name).filter(Boolean))].map(esc).join(', ') + '.' : '', o.exit ? 'Выход: ' + esc(o.exit) + '.' : '',
      o.weapon.length ? 'Оружие: ' + names(o.weapon) + '.' : '', o.from != null && o.to != null && (o.from || o.to) ? `Время в игре: с ${o.from}:00 до ${o.to}:00.` : '', o.build.length ? 'В сборке должно быть: ' + names(o.build) + '.' : '', TIPS[o.type] || ''].filter(Boolean).join(' ')}</small></li>`).join('')}<li>Вернитесь к торговцу «${esc(T[q.trader]?.name)}» и завершите задание.</li></ol>
    ${keys.size || bring.size || hand.length ? `<h3>Необходимые предметы</h3>${[...keys].map(k => itRow(k, 1, 'Ключ')).join('')}${[...bring].map(([i, n]) => itRow(i, n, 'Взять в рейд')).join('')}${hand.map(o => o.items.length === 1 ? itRow(o.items[0], o.n, o.fir ? 'Сдать, найдено в рейде' : 'Сдать') : `<div class="it"><div>Любой из: ${names(o.items)}<small>${o.fir ? 'Сдать, найдено в рейде' : 'Сдать'}</small></div><b class="num">×${nf.format(o.n)}</b></div>`).join('')}` : ''}
    <h3>Награда</h3><p>${nf.format(q.xp)} опыта${q.rew.rep.map(r => `, ${esc(T[r.trader]?.name)} ${r.standing > 0 ? '+' : ''}${String(r.standing).replace('.', ',')}`).join('')}</p>${q.rew.items.map(r => itRow(r.item, r.count)).join('')}
    ${q.rew.unlock.length ? `<p style="margin-top:10px">Откроется в продаже: ${q.rew.unlock.map(u => esc(I.map[u.item]?.n || '')).filter(Boolean).join(', ')}</p>` : ''}
    ${url(q.wiki) ? `<p style="margin-top:14px"><a href="${url(q.wiki)}" target="_blank" rel="noopener">Подробный разбор со скриншотами на вики (англ.)</a></p>` : ''}`;
    el.scrollTop = 0;
    $('#dn').onclick = () => { done.has(q.id) ? done.delete(q.id) : done.add(q.id); save('done', [...done]); list(); detail(); };
    $$('[data-m]', el).forEach(b => b.onclick = () => { jump = { map: b.dataset.m, quest: q }; location.hash = 'maps'; });
    $$('[data-go]', el).forEach(a => a.onclick = e => { e.preventDefault(); sel = Q.byId[a.dataset.go]; list(); detail(); });
  }
  function summary(el) {
    const s = {}; for (const q of Q.list) if (!done.has(q.id) && (!f.tr || q.trader === f.tr) && (!f.kappa || q.kappa)) for (const o of q.obj) if (o.type === 'giveItem' && o.items.length === 1) { const k = o.items[0] + (o.fir ? 1 : 0); (s[k] ??= { id: o.items[0], fir: o.fir, n: 0, q: [] }).n += o.n; s[k].q.push(q.name); }
    const a = Object.values(s).filter(x => x.id !== '5449016a4bdc2d6f028b456f').sort((x, y) => !!y.fir - !!x.fir || y.n - x.n);
    el.innerHTML = `<h2>Что ещё нужно сдать</h2><p class="dim">По невыполненным заданиям с учётом выбранного торговца и «Каппы». Такие вещи лучше не продавать.</p>` + a.map(x => itRow(x.id, x.n, `${x.fir ? '<span class="hot">Найдено в рейде</span>' : 'Можно купить'}. ${esc(x.q.slice(0, 3).join(', '))}${x.q.length > 3 ? ' и ещё ' + (x.q.length - 3) : ''}`)).join('');
  }
  $('#tr').onclick = e => { const b = e.target.closest('button'); if (b) { f.tr = b.dataset.t; list(); if (sel === 'sum') detail(); } };
  $('#ls').onclick = e => { const b = e.target.closest('.q'); if (b) { sel = Q.byId[b.dataset.q]; $$('.q.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); detail(); if (innerWidth <= 1000) $('#dt').scrollIntoView(); } };
  let tm; $('#q').oninput = e => { clearTimeout(tm); tm = setTimeout(() => { f.q = e.target.value; list(); }, 180); };
  $('#mp').onchange = e => { f.map = e.target.value; list(); }; $('#fs').onchange = e => { f.st = e.target.value; list(); };
  $('#kp').onchange = e => { f.kappa = e.target.checked; list(); if (sel === 'sum') detail(); }; $('#lv').onchange = e => { lvl = Math.max(1, +e.target.value || 1); save('lvl', lvl); list(); };
  $('#sum').onclick = () => { sel = 'sum'; list(); detail(); };
  list(); if (sel) detail();
}

/* ---------- Барахолка ---------- */
async function marketPage(live) {
  loading('Запрашиваю цены');
  let I = await DB.items(), N = null;
  if (DB.mode === 'pvp-season') { const [s, raw] = await Promise.all([DB.season(), notes()]).catch(() => []); if (raw && raw.id === s.id) N = raw; }
  if (!live()) return;
  const f = { q: '', cat: '', sort: 'val', n: 40 }, kids = {}; for (const c of I.cats) (kids[c.parent || ''] ??= []).push(c);
  const used = new Set(I.list.flatMap(i => i.cats));
  app.innerHTML = `<div class="wrap"><h1>Барахолка</h1><p class="lead">Последняя цена, изменение за 24 часа, покупка и скупка у торговцев. Комиссия барахолки не вычтена. Нажмите на предмет, чтобы увидеть график.</p>
  ${N && N.market ? `<div class="note">${esc(N.market)}</div>` : ''}
  <div class="filters"><input type="search" id="q" placeholder="Поиск: LEDX, графическая карта, ключ" aria-label="Поиск предмета"><select id="ct" aria-label="Категория"><option value="">Все категории</option>${(kids[''] || []).filter(c => used.has(c.id)).sort((a, b) => a.name.localeCompare(b.name, 'ru')).map(c => `<option value="${c.id}">${esc(c.name)}</option>${(kids[c.id] || []).filter(k => used.has(k.id)).map(k => `<option value="${k.id}">— ${esc(k.name)}</option>`).join('')}`).join('')}</select>
  <select id="so" aria-label="Сортировка"><option value="val">Сначала дорогие</option><option value="slot">Дороже за ячейку</option><option value="up">Подорожали за 48 ч</option><option value="down">Подешевели за 48 ч</option><option value="flip">Выгоднее сдать торговцу</option></select><button id="rf">Обновить</button></div>
  <p class="dim" id="up"></p><table class="stack"><thead><tr><th>Предмет</th><th class="num">Барахолка</th><th class="num">За 24 часа</th><th class="num">Купить у торговца</th><th class="num">Продать торговцу</th><th>Где выгоднее продать</th></tr></thead><tbody id="tb"></tbody></table><p style="margin-top:12px"><button id="mr">Показать ещё</button></p></div><dialog id="dg"></dialog>`;
  let next = Date.now() + 3e5, q = [], act = 0;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); q.push(e.target); pump(); } }), { rootMargin: '120px' });
  function pump() {
    while (act < 5 && q.length) {
      const el = q.shift(); if (!el.isConnected) continue; act++;
      DB.history(el.dataset.h).then(p => { const c = DB.change24(p, I.map[el.dataset.h]?.flea); el.innerHTML = c ? pct(c.pct) + `<small class="num">было ${rub(c.from)}</small>` : '<span class="dim">нет данных</span>'; }).catch(() => el.innerHTML = '<span class="dim">нет данных</span>').finally(() => { act--; pump(); });
    }
  }
  function draw() {
    const s = f.q.toLowerCase().trim().split(/\s+/).filter(Boolean), tp = i => i.sell[0]?.p || 0;
    let a = I.list.filter(i => (i.flea || i.sell.length || i.buy.length) && !i.types.includes('preset') && (!f.cat || i.cats.includes(f.cat)) && s.every(w => i.q.includes(w)));
    const by = { val: (x, y) => y.val - x.val, slot: (x, y) => y.val / y.slots - x.val / x.slots, up: (x, y) => y.d48 - x.d48, down: (x, y) => x.d48 - y.d48, flip: (x, y) => tp(y) - y.flea - tp(x) + x.flea };
    if (f.sort === 'up' || f.sort === 'down') a = a.filter(i => i.d48 != null && i.flea > 5000 && i.offers > 3); if (f.sort === 'flip') a = a.filter(i => i.flea && i.offers && tp(i) > i.flea);
    a.sort(by[f.sort]); const m = a.length; a = a.slice(0, f.n);
    $('#tb').innerHTML = a.map(i => { const b = i.buy[0], t = i.sell[0], fl = i.flea && !i.types.includes('noFlea'); return `<tr class="click" data-i="${i.id}" tabindex="0"><td><div class="it">${icon(i)}<div>${esc(i.n)}<small>${esc(i.s)}</small></div></div></td>
      <td class="num" data-l="Барахолка"><div>${fl ? rub(i.flea) : '<span class="dim">не продаётся</span>'}${fl && i.offers ? `<small>предложений: ${i.offers}</small>` : ''}</div></td><td class="num" data-l="За 24 часа"><div ${fl ? `data-h="${i.id}"` : ''}><span class="dim">${fl ? '…' : '—'}</span></div></td>
      <td class="num" data-l="Купить у торговца"><div>${b ? `${rub(b.p)}<small>${esc(b.name)}, ур. ${b.ll || 1}${b.q ? ', после квеста' : ''}</small>` : '<span class="dim">—</span>'}</div></td><td class="num" data-l="Продать торговцу"><div>${t ? `${rub(t.p)}<small>${esc(t.name)}</small>` : '<span class="dim">—</span>'}</div></td>
      <td data-l="Выгоднее продать"><div>${!t && !fl ? '<span class="dim">—</span>' : fl && i.flea > (t?.p || 0) ? 'Барахолка' : `<span class="hot">${esc(t?.name)}</span>`}</div></td></tr>`; }).join('') || '<tr><td colspan="6" class="dim">Ничего не нашлось.</td></tr>';
    $('#mr').hidden = m <= f.n; q = []; $$('[data-h]').forEach(e => io.observe(e));
  }
  async function refresh() { next = Date.now() + 3e5; const b = $('#rf'); b.disabled = true; try { const n = await DB.refreshItems(); if (live()) { I = n; draw(); } } catch {} finally { b.disabled = false; } }
  const fresh = () => I.list.reduce((m, i) => i.upd > m ? i.upd : m, '');
  const tick = () => { const s = Math.max(0, (next - Date.now()) / 1000 | 0); $('#up').textContent = `Свежие цены в базе: ${new Date(fresh()).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}. Автообновление через ${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; if (!s && !document.hidden) refresh(); };
  tick(); const iv = setInterval(tick, 1000); leave = () => { clearInterval(iv); io.disconnect(); };
  let tm; $('#q').oninput = e => { clearTimeout(tm); tm = setTimeout(() => { f.q = e.target.value; f.n = 40; draw(); }, 200); };
  $('#ct').onchange = e => { f.cat = e.target.value; f.n = 40; draw(); }; $('#so').onchange = e => { f.sort = e.target.value; f.n = 40; draw(); }; $('#mr').onclick = () => { f.n += 40; draw(); }; $('#rf').onclick = refresh;
  const open = e => { const r = e.target.closest('tr[data-i]'); if (r) itemCard(I.map[r.dataset.i]); }; $('#tb').onclick = open; $('#tb').onkeydown = e => e.key === 'Enter' && open(e);
  draw();
}
async function itemCard(i) {
  const d = $('#dg'); let days = 7;
  d.innerHTML = `<div class="row" style="justify-content:space-between"><h2>${esc(i.n)}</h2><button id="cl">Закрыть</button></div><div class="row">${[1, 7, 30].map(n => `<button data-d="${n}">${n === 1 ? 'Сутки' : n + ' дней'}</button>`).join('')}</div><div id="ch" class="dim" style="margin:12px 0">Загружаю график</div>
  <div class="cards"><div><h3>Продать</h3>${i.flea ? `<p>Барахолка <b class="num">${rub(i.flea)}</b></p>` : ''}${i.sell.map(s => `<p>${esc(s.name)} <b class="num">${rub(s.p)}</b></p>`).join('')}</div><div><h3>Купить</h3>${i.buy.map(s => `<p>${esc(s.name)}, ур. ${s.ll || 1} <b class="num">${rub(s.p)}</b></p>`).join('') || '<p class="dim">Торговцы не продают</p>'}</div></div>${url(i.wiki) ? `<p><a href="${url(i.wiki)}" target="_blank" rel="noopener">Страница на вики</a></p>` : ''}`;
  $('#cl').onclick = () => d.close(); d.onclick = e => e.target === d && d.close(); d.showModal();
  let pts; try { pts = await DB.history(i.id); } catch { return $('#ch') && ($('#ch').textContent = 'График не загрузился.'); }
  const draw = () => {
    $$('[data-d]', d).forEach(b => b.classList.toggle('on', +b.dataset.d === days)); const p = pts.filter(x => x.avg && x.t > Date.now() - days * 864e5); if (p.length < 2) return $('#ch').textContent = 'За этот срок данных мало.';
    const W = Math.max(300, $('#ch').clientWidth), H = 220, v = p.map(x => x.avg), lo = Math.min(...v), hi = Math.max(...v), t0 = p[0].t, t1 = p.at(-1).t, X = t => (t - t0) / (t1 - t0 || 1) * (W - 10) + 5, Y = n => H - 26 - (n - lo) / (hi - lo || 1) * (H - 56), L = p.map(x => X(x.t).toFixed(1) + ' ' + Y(x.avg).toFixed(1)).join('L'), dt = t => new Date(t).toLocaleString('ru-RU', days === 1 ? { hour: '2-digit', minute: '2-digit' } : { day: 'numeric', month: 'short' });
    $('#ch').innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="График цены"><path d="M${L}L${X(t1)} ${H - 26}L${X(t0)} ${H - 26}Z" fill="#c9b27a22"/><path d="M${L}" fill="none" stroke="#c9b27a" stroke-width="2"/><g fill="#96937f" font-size="13"><text x="5" y="14">макс. ${rub(hi)}, мин. ${rub(lo)}</text><text x="5" y="${H - 6}">${dt(t0)}</text><text x="${W - 5}" y="${H - 6}" text-anchor="end">${dt(t1)}</text></g></svg>`;
  };
  $$('[data-d]', d).forEach(b => b.onclick = () => { days = +b.dataset.d; draw(); }); draw();
}

/* ---------- Убежище ---------- */
const PLAN = ['vents', 'security', 'illumination', 'solar-power', 'air-filtering-unit', 'generator', 'heating', 'stash', 'workbench', 'weapon-rack', 'gear-rack', 'intelligence-center', 'library', 'rest-space', 'hall-of-fame', 'medstation', 'lavatory', 'water-collector', 'nutrition-unit', 'booze-generator', 'bitcoin-farm', 'scav-case', 'shooting-range', 'gym', 'defective-wall', 'cultist-circle', 'christmas-tree'], WIDE = new Set(['stash', 'rest-space', 'shooting-range']);
async function hideoutPage(live) {
  loading('Спускаюсь в убежище');
  const [H, I, T] = await Promise.all([DB.hideout(), DB.items(), DB.traders()]); if (!live()) return;
  const S = saved('hideout', { lv: {}, have: {} }), by = Object.fromEntries(H.map(h => [h.id, h])), at = id => S.lv[id] ?? (by[id].key === 'stash' ? 1 : 0), keep = () => save('hideout', S);
  const L = [...H].sort((a, b) => (PLAN.indexOf(a.key) + 99) % 99 - (PLAN.indexOf(b.key) + 99) % 99);
  let cur = L.find(h => h.key === 'workbench') || L[0], show = null, all = false;
  const missing = l => l.items.filter(r => (S.have[r.id] || 0) < r.n), stOk = l => l.st.every(r => at(r.id) >= r.n), ready = h => { const l = h.lv.find(x => x.n === at(h.id) + 1); return l && stOk(l) && !missing(l).length; };
  app.innerHTML = `<div class="wrap"><h1>Убежище</h1><p class="lead">Нажмите на помещение, чтобы увидеть, что нужно для улучшения. Впишите, что уже лежит в схроне: сайт посчитает остаток. Жёлтая рамка означает, что всё собрано.</p><div class="hs"><div><div class="base" id="bs"></div><p style="margin-top:10px"><button id="al">Общий список на всё убежище</button></p></div><div class="panel" id="pn"></div></div></div>`;
  function base() { $('#bs').innerHTML = L.map(h => { const n = at(h.id), mx = h.lv.length; return `<button class="room ${WIDE.has(h.key) ? 'w' : ''} ${h === cur && !all ? 'on' : ''} ${n >= mx ? 'max' : ready(h) ? 'ready' : ''}" data-h="${h.id}"><span>${esc(h.name)}</span><img loading="lazy" alt="" src="${url(h.img)}" onerror="this.remove()"><span class="pips" aria-label="Уровень ${n} из ${mx}">${h.lv.map(l => `<i class="${l.n <= n ? 'f' : ''}"></i>`).join('')}</span></button>`; }).join(''); }
  const line = (id, n, fir) => { const i = I.map[id], h = S.have[id] || 0; return `<div class="it ${h >= n ? 'ok' : ''}" data-n="${n}" data-id="${id}">${icon(i)}<div>${esc(i?.n || 'Предмет')}<small class="num"><span class="cnt">${nf.format(Math.min(h, n))} из ${nf.format(n)}</span>${fir ? ', <span class="hot">найдено в рейде</span>' : ''}${i?.val > 1 ? ', ' + rub(i.val) + ' за шт.' : ''}</small></div><span class="have"><button data-a="-1" aria-label="Меньше">−</button><input type="number" min="0" value="${h}" aria-label="Сколько есть: ${esc(i?.n)}"><button data-a="1" aria-label="Больше">+</button></span></div>`; };
  const stat = a => { const need = a.reduce((s, r) => s + r.n, 0), got = a.reduce((s, r) => s + Math.min(r.n, S.have[r.id] || 0), 0), money = a.reduce((s, r) => s + Math.max(0, r.n - (S.have[r.id] || 0)) * (I.map[r.id]?.val || 0), 0), share = a.length ? a.reduce((s, r) => s + Math.min(1, (S.have[r.id] || 0) / r.n), 0) / a.length * 100 : 100; return `<div class="bar"><i style="width:${share}%"></i></div><p>Собрано ${Math.floor(share)}%. Докупить примерно на <b class="num hot">${money ? rub(money) : '0 ₽'}</b></p>`; };
  let items = [];
  function panel() {
    const el = $('#pn');
    if (all) {
      const s = {}; for (const h of H) if (h.key !== 'christmas-tree') for (const l of h.lv) if (l.n > at(h.id)) for (const r of l.items) { (s[r.id] ??= { id: r.id, n: 0, fir: false }).n += r.n; if (r.fir) s[r.id].fir = true; }
      items = Object.values(s).sort((a, b) => ((S.have[a.id] || 0) >= a.n) - ((S.have[b.id] || 0) >= b.n) || b.n * (I.map[b.id]?.val || 0) - a.n * (I.map[a.id]?.val || 0));
      el.innerHTML = `<h2>Всё убежище</h2><p class="dim">Сколько предметов осталось на все непостроенные уровни.</p><div id="sm">${stat(items)}</div>${items.map(r => line(r.id, r.n, r.fir)).join('') || '<p class="up">Убежище построено полностью.</p>'}`; return;
    }
    const h = cur, n = at(h.id), mx = h.lv.length; show ??= Math.min(n + 1, mx); const l = h.lv.find(x => x.n === show) || h.lv[0]; items = l.items;
    el.innerHTML = `<h2>${esc(h.name)}</h2><p class="dim">Построено: ${n} из ${mx}</p><div class="row">${h.lv.map(x => `<button data-v="${x.n}" class="${x.n === show ? 'on' : ''}">Уровень ${x.n}</button>`).join('')}</div><p style="margin-top:12px">${esc(l.desc)}</p>
    ${l.st.length || l.tr.length || l.sk.length ? `<h3>Условия</h3>${l.st.map(r => `<p class="${at(r.id) >= r.n ? 'up' : 'down'}">${esc(by[r.id]?.name)}, уровень ${r.n}${at(r.id) >= r.n ? ': есть' : ': нет'}</p>`).join('')}${l.tr.map(r => `<p>${esc(T[r.id]?.name)}, уровень ${r.n}</p>`).join('')}${l.sk.map(r => `<p>Навык «${esc(r.n)}», уровень ${r.l}</p>`).join('')}` : ''}
    <h3>Предметы</h3>${l.items.length ? `<div id="sm">${stat(l.items)}</div>${l.items.map(r => line(r.id, r.n, r.fir)).join('')}` : '<p class="dim">Предметы не нужны.</p>'}
    <p style="margin-top:14px" class="dim">Время строительства: ${dur(l.time)}</p><div class="row">${show === n + 1 ? `<button id="bd">Построено, списать предметы</button>` : show > n ? `<button id="st">У меня уже есть уровень ${show}</button>` : show === n && !(h.key === 'stash' && n === 1) ? '<button id="un">Отменить этот уровень</button>' : ''}</div>`;
    const set = v => { S.lv[h.id] = v; keep(); show = null; base(); panel(); };
    $$('[data-v]', el).forEach(b => b.onclick = () => { show = +b.dataset.v; panel(); }); if ($('#st')) $('#st').onclick = () => set(show); if ($('#un')) $('#un').onclick = () => set(n - 1);
    if ($('#bd')) $('#bd').onclick = () => { for (const r of l.items) S.have[r.id] = Math.max(0, (S.have[r.id] || 0) - r.n); set(show); };
  }
  function change(row, v) { const id = row.dataset.id, n = +row.dataset.n; v = Math.max(0, Math.floor(v) || 0); S.have[id] = v; keep(); $('input', row).value = v; row.classList.toggle('ok', v >= n); $('.cnt', row).textContent = `${nf.format(Math.min(v, n))} из ${nf.format(n)}`; $('#sm').innerHTML = stat(items); base(); }
  $('#pn').onclick = e => { const b = e.target.closest('[data-a]'); if (b) { const r = b.closest('.it'), big = +r.dataset.n > 1000 ? 10000 : 1; change(r, (S.have[r.dataset.id] || 0) + b.dataset.a * big); } };
  $('#pn').onchange = e => e.target.matches('.have input') && change(e.target.closest('.it'), +e.target.value);
  $('#bs').onclick = e => { const b = e.target.closest('.room'); if (b) { cur = by[b.dataset.h]; show = null; all = false; base(); panel(); if (innerWidth <= 1000) $('#pn').scrollIntoView(); } };
  $('#al').onclick = () => { all = true; base(); panel(); if (innerWidth <= 1000) $('#pn').scrollIntoView(); };
  base(); panel();
}

/* ---------- Ключи ---------- */
async function keysPage(live) {
  loading('Перебираю связку');
  const [I, M, Q] = await Promise.all([DB.items(), DB.maps(), DB.tasks()]); if (!live()) return;
  const own = new Set(saved('keys', [])), where = {}, need = {};
  for (const m of M.list) for (const l of m.locks) (where[l.key] ??= new Map()).set(m.id, m);
  for (const q of Q.list) for (const k of new Set([...q.keys, ...q.obj.flatMap(o => o.keys.flat())])) (need[k] ??= []).push(q);
  const list = I.list.filter(i => i.types.includes('keys') || where[i.id]).sort((a, b) => b.val - a.val), f = { q: '', m: '', o: '' };
  app.innerHTML = `<div class="wrap"><h1>Ключи</h1><p class="lead">Отметьте ключи, которые у вас есть. Кнопка с названием карты покажет дверь.</p><div class="filters"><input type="search" id="q" placeholder="Название ключа" aria-label="Поиск ключа"><select id="mp" aria-label="Карта"><option value="">Все карты</option>${M.list.filter(m => m.locks.length).map(m => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select><select id="ow" aria-label="Наличие"><option value="">Все ключи</option><option value="1">Есть у меня</option><option value="0">Нет у меня</option><option value="q">Нужны для квестов</option></select></div><table class="stack"><thead><tr><th>Ключ</th><th class="num">Цена</th><th class="num">Использований</th><th>Где открывает</th><th>Квесты</th></tr></thead><tbody id="tb"></tbody></table></div>`;
  const draw = () => { const s = f.q.toLowerCase(); $('#tb').innerHTML = list.filter(i => (!s || i.q.includes(s)) && (!f.m || where[i.id]?.has(f.m)) && (!f.o || (f.o === 'q' ? need[i.id] : own.has(i.id) === (f.o === '1')))).map(i => `<tr><td><label class="it"><input type="checkbox" data-k="${i.id}" ${own.has(i.id) ? 'checked' : ''}>${icon(i)}<div>${esc(i.n)}<small>${esc(i.s)}</small></div></label></td><td class="num" data-l="Цена"><div>${rub(i.val)}</div></td><td class="num" data-l="Использований"><div>${i.uses || '—'}</div></td><td data-l="Где открывает"><div class="row">${[...(where[i.id]?.values() || [])].filter(m => !/night|21/.test(m.key)).map(m => cfgOf(m.key) ? `<button data-m="${m.id}" data-kk="${i.id}">${esc(m.name)}</button>` : `<span>${esc(m.name)}</span>`).join('') || '<span class="dim">нет в базе</span>'}</div></td><td data-l="Квесты"><div>${(need[i.id] || []).slice(0, 3).map(q => `<a href="#quests" data-q="${q.id}">${esc(q.name)}</a>`).join(', ') || '<span class="dim">—</span>'}</div></td></tr>`).join('') || '<tr><td colspan="5" class="dim">Ничего не нашлось.</td></tr>'; };
  $('#q').oninput = e => { f.q = e.target.value; draw(); }; $('#mp').onchange = e => { f.m = e.target.value; draw(); }; $('#ow').onchange = e => { f.o = e.target.value; draw(); };
  $('#tb').onchange = e => { const k = e.target.dataset.k; if (k) { e.target.checked ? own.add(k) : own.delete(k); save('keys', [...own]); } };
  $('#tb').onclick = e => { const m = e.target.closest('[data-m]'), a = e.target.closest('[data-q]'); if (m) { jump = { map: m.dataset.m, key: m.dataset.kk }; location.hash = 'maps'; } if (a) pickQuest = a.dataset.q; };
  draw();
}

/* ---------- Патроны ---------- */
const cal = c => ({ Caliber1143x23ACP: '.45 ACP', Caliber762x35: '.300 Blackout', Caliber86x70: '.338 Lapua', Caliber9x33R: '.357 Magnum', Caliber12g: '12 калибр', Caliber20g: '20 калибр', Caliber127x33: '.50 AE', Caliber127x99: '.50 BMG', Caliber784x49: '7,84×49', Caliber9x19PARA: '9×19', Caliber366TKM: '.366 ТКМ', Caliber40mmRU: '40 мм ВОГ', Caliber26x75: 'Сигнальные 26×75', Caliber68x51: '6,8×51', Caliber127x55: '12,7×55', Caliber556x45NATO: '5,56×45', Caliber545x39: '5,45×39', Caliber762x54R: '7,62×54R', Caliber762x39: '7,62×39', Caliber762x51: '7,62×51', Caliber762x25TT: '7,62×25 ТТ', Caliber9x18PM: '9×18 ПМ', Caliber46x30: '4,6×30', Caliber57x28: '5,7×28', Caliber93x64: '9,3×64', Caliber58x42: '5,8×42' }[c] || (c || '').replace('Caliber', '').replace('x', '×'));
async function ammoPage(live) {
  loading('Снаряжаю магазины');
  const I = await DB.items(); if (!live()) return;
  const A = I.list.filter(i => i.ammo && i.ammo.damage && !i.types.includes('ammoBox')), cs = [...new Set(A.map(i => i.ammo.caliber))].sort((a, b) => cal(a).localeCompare(cal(b), 'ru', { numeric: true })); let c = saved('cal', 'Caliber545x39'), so = 'pen'; if (!cs.includes(c)) c = cs[0];
  app.innerHTML = `<div class="wrap"><h1>Патроны</h1><p class="lead">Чем выше пробитие, тем лучше патрон работает по броне. Цвет клеток приблизительный: в игре важны ещё прочность брони и дистанция.</p><div class="filters"><select id="ca" aria-label="Калибр"><option value="">Все калибры</option>${cs.map(x => `<option value="${x}">${esc(cal(x))}</option>`).join('')}</select><select id="so" aria-label="Сортировка"><option value="pen">По пробитию</option><option value="dmg">По урону</option><option value="val">По цене</option></select></div><table class="stack"><thead><tr><th>Патрон</th><th class="num">Урон</th><th class="num">Пробитие</th><th class="num">Урон броне</th><th class="num">Скорость</th><th>Классы брони 1–6</th><th class="num">Цена</th></tr></thead><tbody id="tb"></tbody></table></div>`;
  const draw = () => $('#tb').innerHTML = A.filter(i => !c || i.ammo.caliber === c).sort((x, y) => so === 'pen' ? y.ammo.penetrationPower - x.ammo.penetrationPower : so === 'dmg' ? y.ammo.damage * y.ammo.projectileCount - x.ammo.damage * x.ammo.projectileCount : y.val - x.val).map(i => { const a = i.ammo, p = a.penetrationPower, tb = i.buy.find(b => !b.q) || i.buy[0]; return `<tr><td><div class="it">${icon(i)}<div>${esc(i.n)}<small>${c ? esc(i.s) : esc(cal(a.caliber))}</small></div></div></td><td class="num" data-l="Урон"><div>${a.projectileCount > 1 ? a.projectileCount + '×' : ''}${a.damage}</div></td><td class="num" data-l="Пробитие"><b>${p}</b></td><td class="num" data-l="Урон броне"><div>${a.armorDamage}%</div></td><td class="num" data-l="Скорость"><div>${Math.round(a.initialSpeed || 0)} м/с</div></td><td data-l="Классы брони"><span class="pen">${[1, 2, 3, 4, 5, 6].map(k => { const d = p - k * 10, q = d >= 5 ? '#7fa35a' : d >= 0 ? '#a9a552' : d >= -5 ? '#c98d4a' : '#a5483a'; return `<i style="background:${q}">${k}</i>`; }).join('')}</span></td><td class="num" data-l="Цена"><div>${rub(tb && (!i.flea || tb.p < i.flea) ? tb.p : i.flea)}<small>${tb && (!i.flea || tb.p < i.flea) ? esc(tb.name) + ', ур. ' + (tb.ll || 1) : i.flea ? 'Барахолка' : ''}</small></div></td></tr>`; }).join('');
  $('#ca').value = c; $('#ca').onchange = e => { c = e.target.value; save('cal', c); draw(); }; $('#so').onchange = e => { so = e.target.value; draw(); }; draw();
}

/* ---------- Боссы ---------- */
async function bossesPage(live) {
  loading('Прислушиваюсь');
  const M = await DB.maps(); if (!live()) return; const B = {};
  for (const m of M.list) if (!/21$/.test(m.key)) for (const b of m.bosses) { const o = M.mobs[b.id]; if (!o || !/^boss|sectantPriest/.test(b.id)) continue; const k = o.name, e = B[k] ??= { ...o, maps: {} }, r = e.maps[m.name] ??= { m, ch: 0, loc: new Set(), esc: new Map() }; r.ch = Math.max(r.ch, b.ch); b.loc.forEach(l => l.n && r.loc.add(l.n)); b.esc.forEach(x => { const n = (x.a || []).map(a => a.count), nm = M.mobs[x.id]?.name; if (nm && n.length) r.esc.set(nm, [Math.min(...n), Math.max(...n)]); }); }
  const L = Object.values(B).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  app.innerHTML = `<div class="wrap"><h1>Боссы</h1><p class="lead">Шанс появления за рейд и места, где они бывают. Нажмите на карту, чтобы открыть её.</p><div class="cards">${L.map(b => `<article class="panel"><div class="boss"><img loading="lazy" alt="" src="${url(b.img)}" onerror="this.onerror=null;this.src='${BLANK}'"><div><h2>${esc(b.name)}</h2><p class="dim">Здоровье: <b class="num hot">${nf.format(b.hp)}</b></p></div></div>${Object.entries(b.maps).map(([n, r]) => `<h3>${esc(n)}: ${Math.round(r.ch * 100)}%</h3><p>${r.loc.size ? '' : 'По всей карте'}${[...r.loc].slice(0, 6).map(esc).join(', ')}${r.loc.size > 6 ? ' и другие места' : ''}</p>${r.esc.size ? `<p class="dim">Охрана: ${[...r.esc].map(([x, [a, z]]) => `${esc(x)} ${a === z ? '×' + a : `${a}–${z}`}`).join(', ')}</p>` : ''}${cfgOf(r.m.key) ? `<button data-m="${r.m.id}">Открыть карту</button>` : ''}`).join('')}</article>`).join('')}</div></div>`;
  $$('[data-m]').forEach(b => b.onclick = () => { const o = saved('layers', Object.fromEntries(LAYERS.map(l => [l[0], l[4]]))); o.boss = 1; save('layers', o); jump = { map: b.dataset.m }; location.hash = 'maps'; });
}

/* ---------- Крафт и бартер ---------- */
async function craftsPage(live) {
  loading('Считаю прибыль');
  const [C, R, I, H, T, Q] = await Promise.all([DB.crafts(), DB.barters(), DB.items(), DB.hideout(), DB.traders(), DB.tasks()]); if (!live()) return;
  const cost = id => { const i = I.map[id]; if (!i) return 0; const b = i.buy.find(x => !x.q)?.p, a = [i.types.includes('noFlea') ? 0 : i.flea, b].filter(Boolean); return a.length ? Math.min(...a) : i.sell[0]?.p || 0; };
  const st = Object.fromEntries(H.map(h => [h.id, h])), make = (rq, out, x) => { const o = I.map[out.item]; if (!o) return null; let c = 0, unknown = false; for (const r of rq) if (!r.attributes?.tool) { const p = cost(r.item); if (!p) unknown = true; c += p * r.count; } return { o, n: out.count || 1, rq, c, v: (o.types.includes('noFlea') ? o.sell[0]?.p || 0 : o.val) * (out.count || 1), unknown, ...x }; };
  const data = { craft: C.map(c => make(c.requiredItems, c.productItem, { pl: st[c.station]?.name, pid: c.station, l: c.level, t: c.duration, q: c.taskUnlock })), barter: R.map(b => make(b.requiredItems, b.offeredItem, { pl: T[b.trader]?.name, pid: b.trader, l: b.minTraderLevel, q: b.taskUnlock })) };
  for (const k in data) data[k] = data[k].filter(x => x && x.v && !x.unknown).map(x => ({ ...x, p: x.v - x.c, h: x.t ? (x.v - x.c) / (x.t / 3600) : 0 }));
  const f = { k: 'craft', pl: '', q: '', so: 'p', n: 40 };
  app.innerHTML = `<div class="wrap"><h1>Крафт и бартер</h1><p class="lead">Прибыль считается по текущим ценам: самые дешёвые материалы и самая высокая цена продажи. Комиссия барахолки и топливо не учтены.</p><div class="filters"><button data-k="craft">Крафт в убежище</button><button data-k="barter">Бартер у торговцев</button><input type="search" id="q" placeholder="Предмет" aria-label="Поиск"><select id="pl" aria-label="Где"></select><select id="so" aria-label="Сортировка"><option value="p">По прибыли</option><option value="h">По прибыли в час</option></select></div><table class="stack"><thead><tr><th>Получите</th><th>Нужно</th><th class="num">Затраты</th><th class="num">Стоимость</th><th class="num">Прибыль</th></tr></thead><tbody id="tb"></tbody></table><p style="margin-top:12px"><button id="mr">Показать ещё</button></p></div>`;
  function draw() {
    $$('[data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === f.k)); $('#so').hidden = f.k === 'barter'; const s = f.q.toLowerCase(), key = f.k === 'barter' ? 'p' : f.so;
    const a = data[f.k].filter(x => (!f.pl || x.pid === f.pl) && (!s || x.o.q.includes(s) || x.rq.some(r => I.map[r.item]?.q.includes(s)))).sort((x, y) => y[key] - x[key]); $('#mr').hidden = a.length <= f.n;
    $('#tb').innerHTML = a.slice(0, f.n).map(x => `<tr><td><div class="it">${icon(x.o)}<div>${esc(x.o.n)}${x.n > 1 ? ' ×' + x.n : ''}<small>${esc(x.pl)}, ур. ${x.l}${x.t ? ', ' + dur(x.t) : ''}${x.q ? ', после «' + esc(Q.byId[x.q]?.name || 'задания') + '»' : ''}</small></div></div></td><td data-l="Нужно"><div>${x.rq.map(r => esc(I.map[r.item]?.s || I.map[r.item]?.n || '') + (r.attributes?.tool ? ' <span class="dim">(инструмент)</span>' : ' ×' + nf.format(r.count))).join(', ')}</div></td><td class="num" data-l="Затраты"><div>${rub(x.c)}</div></td><td class="num" data-l="Стоимость"><div>${rub(x.v)}</div></td><td class="num" data-l="Прибыль"><div class="${x.p > 0 ? 'up' : 'down'}">${x.p > 0 ? '+' : ''}${rub(x.p)}${x.t ? `<small>${rub(x.h)} в час</small>` : ''}</div></td></tr>`).join('') || '<tr><td colspan="5" class="dim">Ничего не нашлось.</td></tr>';
  }
  const places = () => { const m = new Map(data[f.k].map(x => [x.pid, x.pl])); $('#pl').innerHTML = `<option value="">${f.k === 'craft' ? 'Все станции' : 'Все торговцы'}</option>` + [...m].map(([i, n]) => `<option value="${i}">${esc(n)}</option>`).join(''); };
  $$('[data-k]').forEach(b => b.onclick = () => { f.k = b.dataset.k; f.pl = ''; f.n = 40; places(); draw(); }); $('#q').oninput = e => { f.q = e.target.value; f.n = 40; draw(); }; $('#pl').onchange = e => { f.pl = e.target.value; draw(); }; $('#so').onchange = e => { f.so = e.target.value; draw(); }; $('#mr').onclick = () => { f.n += 40; draw(); }; places(); draw();
}

/* ---------- Сезон ---------- */
const left = t => { const d = Math.ceil((t - Date.now()) / 864e5), a = d % 10, b = d % 100; return d < 1 ? 'меньше дня' : d + (a === 1 && b !== 11 ? ' день' : a > 1 && a < 5 && (b < 12 || b > 14) ? ' дня' : ' дней'); };
// Тексты о сезоне лежат в season.json. Они относятся к одному сезону: для другого id блок не показывается
let nt; const notes = () => nt ??= fetch('season.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null);
async function seasonPage(live) {
  loading('Читаю сводку');
  const [s, raw] = await Promise.all([DB.season(), notes()]); if (!live()) return; const N = raw && raw.id === s.id ? raw : null, by = Object.fromEntries(s.own.map(p => [p.id, p]));
  let pick = new Set(DB.store.get('tk_perks_' + s.id, []).filter(i => by[i])), f = '';
  const pic = p => `<img class="ic" loading="lazy" alt="" src="${url(p.img)}" onerror="this.onerror=null;this.src='${BLANK}'">`, pt = n => (n > 0 ? '+' : '') + n;
  app.innerHTML = `<div class="wrap"><h1>Сезон ${esc(s.name)}</h1><p class="lead">${N ? `Начался ${esc(N.start)} с обновлением ${esc(N.patch)}. ` : ''}${N && N.end ? `Окончание: ${esc(N.end)}` : `Окончание по данным базы: ${new Date(s.end).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}, осталось ${left(s.end)}`}.${N ? ` Сведения обновлены ${esc(N.updated)}.` : ''}</p>
  ${DB.mode === 'pvp-season' ? '' : '<div class="row"><button id="sm">Включить сезонный режим сайта</button><span class="dim">Карты, квесты и цены станут сезонными</span></div>'}
  ${N ? `<h3>Что нужно знать</h3><div class="cards">${N.list.map(x => `<div class="panel"><b>${esc(x[0])}</b><p style="margin:6px 0 0" class="dim">${esc(x[1])}</p></div>`).join('')}</div>` : ''}
  <h3>Общие модификаторы, действуют на всех</h3><div class="cards">${s.common.map(p => `<div class="it panel">${pic(p)}<div>${esc(p.n)}<small>${esc(p.d)}</small></div></div>`).join('')}</div>
  <h3>Подбор личных модификаторов</h3><p class="dim"><b class="up">Положительные</b> помогают и тратят очки, <b class="down">отрицательные</b> мешают и дают очки. Итог должен быть не меньше нуля. Нажимайте на модификаторы: сайт посчитает баланс и отметит несовместимые.</p>
  <div class="bal" id="bl"></div><div class="row" id="fl">${[['', 'Все'], ['-', 'Положительные'], ['+', 'Отрицательные'], ['*', 'Выбранные']].map(x => `<button data-f="${x[0]}">${x[1]}</button>`).join('')}<button id="cl">Очистить</button></div><div class="cards perks" id="pk"></div>
  ${N ? `<p class="dim" style="margin-top:18px">Источники: ${N.src.filter(x => x[1].startsWith('https://')).map(x => `<a href="${esc(x[1])}" target="_blank" rel="noopener">${esc(x[0])}</a>`).join(', ')}, tarkov.dev. ${esc(N.foot)}</p>` : ''}</div>`;
  if ($('#sm')) $('#sm').onclick = () => { DB.setMode('pvp-season'); route(); };
  const clash = p => [...pick].filter(i => i !== p.id && (p.ex.includes(i) || by[i].ex.includes(p.id)));
  function draw() {
    const sum = [...pick].reduce((a, i) => a + by[i].pt, 0);
    $('#bl').innerHTML = `<b class="${sum < 0 ? 'down' : 'up'}">Баланс: ${pt(sum)}</b> <span>${pick.size ? sum < 0 ? `Не хватает ${-sum}: добавьте отрицательные модификаторы` : 'Набор подходит' : 'Пока ничего не выбрано'}</span>`;
    $$('#fl [data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === f));
    const card = p => { const c = pick.has(p.id) ? [] : clash(p); return `<button class="it perk ${p.pt < 0 ? 'good' : 'bad'} ${pick.has(p.id) ? 'on' : ''}" data-p="${p.id}" aria-pressed="${pick.has(p.id)}" ${c.length ? 'disabled' : ''}>${pic(p)}<div>${esc(p.n)}<small>${esc(p.d)}${c.length ? `<br>Несовместим: ${c.map(i => esc(by[i].n)).join(', ')}` : ''}</small></div><b class="num">${pt(p.pt)}</b></button>`; };
    // Знак в базе это цена: минус у положительных (тратят очки), плюс у отрицательных (дают)
    $('#pk').innerHTML = [['-', 'Положительные', 'up', 'тратят очки'], ['+', 'Отрицательные', 'down', 'дают очки']].map(([k, n, c, t]) => { const L = s.own.filter(p => (k === '-') === p.pt < 0 && (!f || f === k || f === '*' && pick.has(p.id))).sort((a, b) => Math.abs(b.pt) - Math.abs(a.pt) || a.n.localeCompare(b.n, 'ru')); return L.length ? `<h4 class="${c}">${n}: ${L.length}<small>${t}</small></h4>` + L.map(card).join('') : ''; }).join('') || '<p class="dim">Пусто.</p>';
  }
  const keep = () => { DB.store.set('tk_perks_' + s.id, [...pick]); draw(); };
  $('#pk').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { const i = b.dataset.p; pick.has(i) ? pick.delete(i) : pick.add(i); keep(); } };
  $('#fl').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { f = b.dataset.f; draw(); } }; $('#cl').onclick = () => { pick = new Set(); keep(); };
  draw();
}

const VIEW = { home, season: seasonPage, maps: mapsPage, quests: questsPage, market: marketPage, hideout: hideoutPage, keys: keysPage, ammo: ammoPage, bosses: bossesPage, crafts: craftsPage, videos: EXTRA.videos, guide: EXTRA.guide };
$$('.mode button').forEach(b => b.onclick = () => { if (b.dataset.mode !== DB.mode) { DB.setMode(b.dataset.mode); if (b.dataset.mode === 'pvp-season' && (!location.hash || location.hash === '#home')) location.hash = 'season'; else route(); } });
addEventListener('hashchange', route);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
route();
})();
