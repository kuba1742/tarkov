/* Видеообзоры, гайды для новичков и новогоднее оформление */
(() => {
if (window.STOP) return;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = DB.store, app = $('#app');

/* ---------- Видеообзоры ---------- */
// t: секунда, с которой начинается нужная глава
const V = [
  { id: '1coXNkZbzMc', m: 'all', n: 'PvE Тарков для слабых? Обзор на все режимы Таркова и не только...', a: 'GOPster Play', l: '55:34', d: 'сентябрь 2026' },
  { id: '1coXNkZbzMc', t: 329, m: 'regular', n: 'Обзор PvP из большого ролика обо всех режимах', a: 'GOPster Play', l: 'с 5:29', d: 'сентябрь 2026' },
  { id: 'HVWJ63xSJtM', m: 'regular', n: 'Escape from Tarkov: ПВП vs ПВЕ - Что выбрать в 2025 году?', a: 'X47TV', l: '8:58', d: '2025' },
  { id: 'LWivMSzxhK0', m: 'regular', n: '7 правил, чтобы перестать умирать в Escape from Tarkov', a: 'СХРОН', l: '7:07', d: '2025' },
  { id: '1coXNkZbzMc', t: 52, m: 'pve', n: 'Обзор PvE из большого ролика обо всех режимах', a: 'GOPster Play', l: 'с 0:52', d: 'сентябрь 2026' },
  { id: '1tH_LI-iyKQ', m: 'pve', n: 'Стоит ли играть в Escape from Tarkov PvE в 2026 году?', a: 'SKILLON SURVIVE', l: '8:23', d: '2025' },
  { id: 'O2caMZqMkHc', m: 'pve', n: 'И это мы ждали 2 года?! Худший патч за всю историю ПВЕ Таркова', a: 'GOPster Play', l: '24 мин', d: 'октябрь 2026' },
  { id: '85z4oaLXcdw', m: 'pvp-season', n: 'Обзор обновления Escape from Tarkov: сезон 2 и патч 1.4', a: 'Амурыч', l: '24:28', d: '26 декабря 2026' },
  { id: '_tgtckgRgb0', m: 'pvp-season', n: 'Season 2 Patch Notes: 10 Biggest Changes (PvP & PvE)', a: 'Triple G', l: '8:18', d: '26 декабря 2026', en: 1 },
  { id: 'Kv-Xn53yRes', m: 'pvp-season', n: "Tarkov's HUGE 1.4 Season 2 Update", a: 'Pestily', l: '33:37', d: '26 декабря 2026', en: 1 },
  { id: '1coXNkZbzMc', t: 509, m: 'pvp-season', n: 'Обзор PvP-сезона из большого ролика (снят в первом сезоне)', a: 'GOPster Play', l: 'с 8:29', d: 'сентябрь 2026' }];
const MODES = { regular: ['PvP', 'Рейды против живых игроков'], pve: ['PvE', 'Отдельный персонаж, вместо игроков боты'], 'pvp-season': ['Сезон', 'Отдельный персонаж, свои правила и модификаторы'] };
const PLAY = '<svg class="play" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28"/><path d="M24 18l20 12-20 12z"/></svg>';
const cover = (v, i) => `<div class="vid" data-m="${v.m}"><button class="cov" data-v="${i}" aria-label="Смотреть: ${esc(v.n)}"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" onerror="this.remove()"><em>${v.m === 'all' ? 'PvP, PvE, сезон' : MODES[v.m][0]}</em>${PLAY}<i>${v.l}</i></button><div class="vt"><b>${esc(v.n)}</b><small>${esc(v.a)}, ${v.d}${v.en ? '. На английском' : ''}</small><a href="https://www.youtube.com/watch?v=${v.id}${v.t ? '&t=' + v.t + 's' : ''}" target="_blank" rel="noopener">Открыть на YouTube</a></div></div>`;
function videos() {
  const order = [DB.mode, ...Object.keys(MODES).filter(m => m !== DB.mode)];
  app.innerHTML = `<div class="wrap"><h1>Видеообзоры</h1><p class="lead">Ролики с YouTube по каждому режиму. Нажмите на обложку, и видео откроется прямо здесь.</p>
  <div class="big">${cover(V[0], 0)}<div class="panel"><h2>Все режимы в одном видео</h2><p class="dim">Автор по очереди разбирает PvE, PvP и сезон. Выберите режим, и ролик начнётся с нужного места.</p><div class="row"><button data-t="52">PvE, с 0:52</button><button data-t="329">PvP, с 5:29</button><button data-t="509">Сезон, с 8:29</button><button data-t="612">Модификаторы, с 10:12</button></div></div></div>
  ${order.map(m => `<h2 class="vh">${MODES[m][0]}<small>${MODES[m][1]}</small></h2><div class="vids">${V.map((v, i) => v.m === m ? cover(v, i) : '').join('')}</div>`).join('')}
  <p class="note">Видео не загружается? В России YouTube часто работает только через VPN. Ролики принадлежат их авторам, мнение авторов может не совпадать с вашим.</p></div>`;
  let on = null;
  const stop = () => { if (on) { on.box.replaceWith(on.btn); on = null; } };
  const play = (btn, v, t) => { stop(); const f = document.createElement('div'); f.className = 'cov';
    f.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0${t ? '&start=' + t : ''}" title="${esc(v.n)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; btn.replaceWith(f); on = { box: f, btn }; };
  app.firstElementChild.onclick = e => {
    const b = e.target.closest('[data-v]'), t = e.target.closest('[data-t]');
    if (b) play(b, V[b.dataset.v], V[b.dataset.v].t);
    if (t) { stop(); const c = $('.big .cov'); play(c, V[0], +t.dataset.t); on.box.scrollIntoView({ block: 'center' }); }
  };
}

/* ---------- Рисунки к гайдам ---------- */
const man = (x, y, s, c, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path fill="${c}" d="M-15-74q15-6 30 0l4 34h-8l-1 40h-9l-1-36-1 36h-9l-1-40h-8z"/><circle cy="-85" r="8.500" fill="#b99b78"/><path fill="${c}" d="M-11-85a11 12 0 0 1 22 0z"/><path fill="#0b0c0a" d="M-14-62h30v-4h20v4h6v4H16v8h-6v-8h-24z"/></g>`;
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="#2f3a28" d="M0-90l22 34H12l18 28H16l18 28h-68l18-28h-14l18-28h-10z"/><path fill="#3b2f22" d="M-4 0h8v10h-8z"/></g>`;
const house = (x, y, w, h) => `<path fill="#2b2c25" d="M${x} ${y}v${-h}h${w}v${h}z"/><path fill="#c9a75c" d="M${x + w * .16} ${y - h * .75}h${w * .2}v${h * .22}h${-w * .2}zM${x + w * .62} ${y - h * .75}h${w * .2}v${h * .22}h${-w * .2}z"/><path fill="#12130f" d="M${x + w * .4} ${y}v${-h * .36}h${w * .2}v${h * .36}z"/>`;
const pic = (b, h = 240, l = '') => `<svg class="pic" viewBox="0 0 640 ${h}" role="img" aria-label="${l}"><rect width="640" height="${h}" fill="#1d211f"/>${b}</svg>`;
const land = y => `<path fill="#34352c" d="M0 ${y}h640v200H0z"/>`;
const tx = (x, y, t, c = '#d5d1bd', a = 'middle', z = 26) => `<text x="${x}" y="${y}" fill="${c}" font-size="${z}" text-anchor="${a}" font-family="Play,sans-serif">${t}</text>`;
const yes = (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="#7fa35a"/><path d="M${x - 8} ${y}l6 7 11-13" fill="none" stroke="#10110d" stroke-width="4"/>`;
const no = (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="#b9543f"/><path d="M${x - 7} ${y - 7}l14 14m0-14l-14 14" stroke="#10110d" stroke-width="4"/>`;
const P = {
  modes: pic(`<path fill="#2a2320" d="M0 0h212v240H0z"/><path fill="#1f2a2c" d="M214 0h212v240H214z"/><path fill="#2b2816" d="M428 0h212v240H428z"/><path fill="#34352c" d="M0 196h640v44H0z"/>${man(44, 202, 1.15, '#6d7352')}${man(168, 202, 1.15, '#7a4a3b', 1)}${man(272, 202, 1.25, '#6d7352')}<g transform="translate(368 202)"><path fill="#5f7f8f" d="M-20-92h40v44h-40zM-14-44h28v26h-28zM-14-14h10V0h-10zM4-14h10V0H4z"/><path fill="#10110d" d="M-12-80h8v8h-8zM4-80h8v8H4zM-10-62h20v5h-20z"/><path stroke="#5f7f8f" stroke-width="4" d="M0-92v-14"/></g>${man(500, 202, 1.25, '#6d7352')}<path fill="none" stroke="#c9b27a" stroke-width="5" d="M582 76l34 12v34q0 30-34 44-34-14-34-44V88zM566 120l12 13 22-26"/>${tx(106, 40, 'PvP')}${tx(320, 40, 'PvE')}${tx(534, 40, 'Сезон')}`, 240, 'Три режима: игроки против игроков, против ботов и сезон'),
  raid: pic(`<path fill="#2a2f2e" d="M0 90l90-40 70 30 110-50 90 40 120-30 160 50v100H0z"/>${land(176)}${house(30, 184, 110, 96)}${tree(235, 186, .8)}${tree(420, 190, 1)}<path fill="#6b5a35" d="M300 170h52v30h-52z"/><path stroke="#3f351f" stroke-width="3" d="M300 182h52M326 170v30"/><path fill="none" stroke="#c9b27a" stroke-width="5" stroke-dasharray="4 13" stroke-linecap="round" d="M150 206q80 26 170 8t130 4 90-12"/>${man(178, 214, .9, '#6d7352')}<path fill="#7fa35a" d="M532 96h92v44h-92z"/><path fill="#55564a" d="M574 140h8v62h-8z"/>${tx(578, 127, 'Выход', '#10110d')}`, 240, 'Путь от начала рейда мимо ящика к выходу'),
  body: pic(`<g fill="#4a5140" stroke="#10110d" stroke-width="3"><circle cx="320" cy="46" r="27" fill="#b9543f"/><path fill="#b9543f" d="M276 80h88l-6 72h-76z"/><path d="M282 155h76l5 44h-86z"/><path d="M270 82l-22 96 20 6 20-86zM370 82l22 96-20 6-20-86z"/><path d="M277 202h41l-6 108h-27zM363 202h-41l6 108h27z"/></g><path stroke="#96937f" stroke-width="2" d="M350 46h90M362 116h78M362 178h78M250 140h-60M286 260h-96"/>${tx(448, 55, 'Голова 35', '#e08a74', 'start')}${tx(448, 125, 'Грудь 85', '#e08a74', 'start')}${tx(448, 187, 'Живот 70', '#d5d1bd', 'start')}${tx(182, 149, 'Руки по 60', '#d5d1bd', 'end')}${tx(182, 269, 'Ноги по 65', '#d5d1bd', 'end')}`, 326, 'Здоровье по частям тела: голова 35, грудь 85, живот 70, руки по 60, ноги по 65'),
  ammo: pic(`<path stroke="#33352e" stroke-width="2" d="M0 120h640"/>${[[62, '#96937f'], [182, '#c9b27a']].map(([y, c], i) => `<path stroke="${c}" stroke-width="3" stroke-dasharray="26 12" opacity=".6" d="M60 ${y - 8}h140M40 ${y + 8}h150"/><path fill="${c}" d="M214 ${y - 13}h44q34 2 46 13-12 11-46 13h-44z"/><path fill="#5d6157" stroke="#8b8d80" stroke-width="3" d="M392 ${y - 46}h30v92h-30z"/>` + (i ? `<path stroke="${c}" stroke-width="6" d="M384 ${y}h110"/><path fill="${c}" d="M488 ${y - 11}l28 11-28 11z"/>${yes(590, y)}` : `<path fill="none" stroke="#b9543f" stroke-width="5" d="M384 ${y - 6}l-34-30M384 ${y + 6}l-34 30"/>${no(590, y)}`)).join('')}`, 240, 'Слабая пуля отскакивает от пластины, сильная пробивает'),
  board: pic([[1, 30, 'Tab', 78], [0, 114, 'Q', 56, 1], [0, 176, 'W', 56], [0, 238, 'E', 56, 1], [0, 300, 'R', 56, 1], [0, 362, 'T', 56, 1], [0, 424, 'Y', 56], [0, 486, 'O', 56, 1], [2, 130, 'A', 56], [2, 192, 'S', 56], [2, 254, 'D', 56], [2, 316, 'F', 56, 1], [2, 378, 'L', 56], [3, 162, 'Z', 56, 1], [3, 224, 'X', 56, 1], [3, 286, 'C', 56, 1], [3, 348, 'B', 56, 1]].map(([r, x, t, w, on]) => { const y = r < 2 ? 24 : r === 2 ? 88 : 152; return `<rect x="${x}" y="${y}" width="${w}" height="56" fill="${on ? '#c9b27a' : '#2b2c25'}" stroke="${on ? '#e8d59c' : '#4a4b40'}" stroke-width="2"/>${tx(x + w / 2, y + 38, t, on ? '#10110d' : '#96937f')}`; }).join('') + `<path fill="#2b2c25" stroke="#4a4b40" stroke-width="2" d="M570 96q-36 0-36 40v44q0 36 36 36t36-36v-44q0-40-36-40z"/><path fill="#c9b27a" d="M563 112h14v34h-14z"/>`, 240, 'Клавиатура с подсвеченными важными клавишами'),
  scav: pic(`<path fill="#2a2f2e" d="M0 80l130-40 120 40 150-46 240 60v100H0z"/>${land(180)}${tree(60, 190, 1.1)}${tree(590, 188, .9)}${man(170, 214, 1.15, '#5c5344')}${man(268, 214, 1.15, '#6a5a3e', 1)}${yes(219, 66)}<path fill="#c9743c" d="M219 204q-18-18 0-44 20 26 0 44z"/><path stroke="#3f351f" stroke-width="7" d="M196 208h46"/><path stroke="#55564a" stroke-width="3" stroke-dasharray="8 8" d="M360 30v190"/>${man(430, 214, 1.15, '#5c5344')}${man(532, 214, 1.15, '#6d7352', 1)}<path stroke="#b9543f" stroke-width="4" stroke-dasharray="10 7" d="M470 146h24"/>${tx(219, 32, 'Дикие')}${tx(482, 60, 'ЧВК', '#e08a74')}`, 240, 'Дикие между собой союзники, а ЧВК им враг'),
  money: pic(`${land(186)}<path fill="#4b3a2a" d="M40 128h170v64H40z"/><path fill="#8a6b3c" d="M28 66h194l-12 30H40z"/><path stroke="#5d4a2c" stroke-width="5" d="M44 96v34M206 96v34"/>${man(125, 170, .8, '#5c5344')}<path fill="#4b3a2a" d="M40 134h170v58H40z"/><g fill="#c9b27a" stroke="#7a6838" stroke-width="2"><ellipse cx="320" cy="186" rx="38" ry="10"/><ellipse cx="320" cy="174" rx="38" ry="10"/><ellipse cx="320" cy="162" rx="38" ry="10"/><ellipse cx="320" cy="150" rx="38" ry="10"/></g>${tx(320, 126, '₽', '#c9b27a', 'middle', 40)}<path fill="none" stroke="#7fa35a" stroke-width="6" d="M430 170l44-34 34 20 66-70M548 82h28v28"/><path fill="none" stroke="#55564a" stroke-width="3" d="M420 60v126h180"/>`, 240, 'Прилавок торговца, деньги и график цен'),
  map: pic(`<path fill="#2c3a2c" d="M60 30l170 22 180-22 170 22v158l-170-22-180 22-170-22z"/><path stroke="#1d211f" stroke-width="3" d="M230 52v158M410 30v158"/><path fill="none" stroke="#5f7f8f" stroke-width="12" d="M66 160q90-30 150-10t130-30 230 20"/><path fill="none" stroke="#c9b27a" stroke-width="4" stroke-dasharray="9 8" d="M120 90q60 50 150 20t240 50"/><circle cx="120" cy="90" r="9" fill="#d5d1bd"/>${yes(512, 160)}<path fill="#55564a" d="M290 74h44v28h-44zM440 66h36v36h-36z"/>`, 240, 'Карта с маршрутом до выхода'),
  safe: pic(`<path fill="#3a3d33" stroke="#6b6e5e" stroke-width="4" d="M60 60h190v130H60z"/><path stroke="#6b6e5e" stroke-width="4" d="M60 104h190"/><path fill="#c9b27a" d="M138 92h34v26h-34z"/><path d="M146 92v-9a9 9 0 0 1 18 0v9" fill="none" stroke="#c9b27a" stroke-width="5"/>${yes(268, 56)}<path fill="#4d5140" d="M400 74q60-34 120 0l14 116H386z"/><path fill="#3a3d33" d="M416 124h88v46h-88z"/><path fill="none" stroke="#4d5140" stroke-width="8" d="M440 60q20-22 40 0"/>${no(548, 56)}${tx(155, 226, 'Останется')}${tx(460, 226, 'Потеряете')}`, 240, 'Вещи в контейнере остаются после смерти, вещи в рюкзаке теряются'),
  cover: pic(`${land(140)}${house(40, 160, 90, 84)}${house(190, 160, 80, 70)}<path fill="none" stroke="#7fa35a" stroke-width="5" stroke-dasharray="4 13" stroke-linecap="round" d="M24 186q120-10 250-6"/>${yes(294, 176)}<path stroke="#55564a" stroke-width="3" d="M330 20v200"/><path fill="none" stroke="#b9543f" stroke-width="5" stroke-dasharray="4 13" stroke-linecap="round" d="M356 190q110-30 220-14"/>${no(604, 172)}${man(480, 184, .7, '#6d7352')}`, 220, 'Идите вдоль стен, а не через открытое поле'),
  legs: pic(`${land(170)}${man(320, 206, 1.7, '#6d7352')}<path fill="none" stroke="#c9b27a" stroke-width="5" d="M284 140h72v72h-72z"/><path stroke="#c9b27a" stroke-width="4" stroke-dasharray="16 9" d="M60 176h200"/><path fill="#c9b27a" d="M258 166l22 10-22 10z"/>${yes(392, 176)}${no(392, 92)}`, 230, 'Стрелять по ногам, если броня на груди не пробивается'),
  exit: pic(`${land(150)}<path fill="#7fa35a" opacity=".22" stroke="#7fa35a" stroke-width="4" stroke-dasharray="12 9" d="M180 196l60-70h170l60 70z"/>${man(322, 184, 1.05, '#6d7352')}<path fill="#0a0b09" stroke="#7fa35a" stroke-width="3" d="M486 30h124v56H486z"/>${tx(548, 69, '00:07', '#7fa35a', 'middle', 32)}`, 220, 'Стойте в зоне выхода, пока идёт отсчёт')
};
const K = (...a) => `<div class="kc">${a.map(([k, t]) => `<span><b>${k.split(' ').map(x => x === '+' ? '+' : `<kbd>${x.replace('_', ' ')}</kbd>`).join(' ')}</b><small>${t}</small></span>`).join('')}</div>`;
const I = (...a) => `<div class="kc">${a.map(([id, t]) => `<span><img class="ic" loading="lazy" alt="" src="https://assets.tarkov.dev/${id}-icon.webp" onerror="this.remove()"><small>${t}</small></span>`).join('')}</div>`;
const M = f => `<img class="pic mp" loading="lazy" alt="Схема карты" src="maps/${f}.svg">`;
const go = (h, t) => ` <a href="#${h}">${t}</a>.`;

/* ---------- Гайды ---------- */
// [id, название, рисунок, вступление, шаги [заголовок, текст, картинка]]
const G = [
  ['mode', 'Какой режим выбрать', 'modes', 'У каждого режима свой персонаж, свои деньги и свои задания. Прогресс между ними не переносится.', [
    ['PvE, если хотите спокойно освоиться', 'Вместо живых игроков вас ждут боты, а персонаж не сбрасывается. Подходит, чтобы выучить карты, задания и оружие.'],
    ['PvP, если нужен полный опыт', 'В рейде будут другие игроки, и это самый непредсказуемый режим. Начинать здесь можно, но первые потери неизбежны.'],
    ['Сезон, когда основы уже понятны', 'Правила здесь жёстче: например, во втором сезоне страховка отключена, а вещей мало.' + go('season', 'Все правила сезона')],
    ['Посмотрите обзоры', 'Если сомневаетесь, посмотрите ролики по каждому режиму.' + go('videos', 'Перейти к видео')]]],
  ['raid', 'Первый рейд', 'raid', 'Цель простая: зайти, собрать полезное и дойти до выхода живым. Всё, что вы вынесли, останется у вас.', [
    ['Начните с практики на «Эпицентре»', 'Перед рейдом включите режим практики. В нём вы ничего не теряете, но добыча и опыт тоже не сохраняются. Пройдите карту до выхода несколько раз.', M('ground-zero')],
    ['Соберите недорогой комплект', 'Берите то, что не жалко потерять: простую броню, рюкзак, средства от кровотечения, аптечку и запасной магазин.', I(['5648a7494bdc2d9d488b4583', 'Броня PACA'], ['56e335e4d2720b6c058b456d', 'Рюкзак Дикого'], ['544fb25a4bdc2dfb738b4567', 'Бинт'], ['5e831507ea0a7c419c2f9bd9', 'Жгут'], ['5755356824597772cb798962', 'АИ-2'])],
    ['Ценное сразу прячьте в контейнер', 'Вещи в защищённом контейнере остаются у вас даже после смерти. Остальное заберёт тот, кто вас нашёл.', P.safe],
    ['Узнайте свои выходы', 'Дважды нажмите O. Появится список выходов и оставшееся время. Доступные выходы зависят от места, где вы появились.', K(['O', 'время рейда'], ['O O', 'время и выходы'])],
    ['Идите от укрытия к укрытию', 'Держитесь стен и деревьев, останавливайтесь и слушайте. Бег слышно далеко.', P.cover],
    ['Дождитесь отсчёта на выходе', 'Встаньте в зону выхода и ждите, пока таймер дойдёт до нуля. Если время рейда кончится раньше, вы пропадёте без вести и потеряете снаряжение.', P.exit]]],
  ['keys', 'Важные кнопки', 'board', 'Указаны кнопки по умолчанию. Их можно поменять в настройках игры. Сначала попробуйте всё в режиме практики.', [
    ['Движение', 'Тихий шаг и наклоны спасают чаще, чем меткость. Скорость ходьбы меняется колесом мыши.', K(['Q', 'наклон влево'], ['E', 'наклон вправо'], ['C', 'присесть'], ['X', 'лечь'], ['Caps', 'самый тихий шаг'])],
    ['Оружие', 'Счётчика патронов на экране нет. Проверяйте магазин, пока вокруг тихо.', K(['R', 'перезарядка'], ['R R', 'быстрая, магазин падает'], ['Alt + T', 'проверить магазин'], ['Shift + T', 'проверить патронник'], ['B', 'режим огня'])],
    ['Вещи и предметы', 'Если в бою мешает тяжёлый рюкзак, сбросьте его и вернитесь за ним позже.', K(['Tab', 'инвентарь'], ['F', 'взять, открыть'], ['L', 'осмотреть оружие'], ['Z Z', 'сбросить рюкзак'])],
    ['Быстрые ячейки', 'Назначьте на цифры аптечку, бинт и обезболивающее. В бою искать их в рюкзаке некогда.', K(['4', 'аптечка'], ['5', 'бинт'], ['6', 'обезболивающее'])]]],
  ['heal', 'Как лечиться', 'body', 'Здоровье считается отдельно для каждой части тела, всего 440. Если голова или грудь дойдут до нуля, персонаж погибнет.', [
    ['Сначала остановите сильное кровотечение', 'Оно отнимает здоровье быстрее всего. Бинт тут не поможет, нужен жгут или хорошая аптечка.', I(['5e831507ea0a7c419c2f9bd9', 'Жгут Эсмарха'], ['60098af40accd37ef2175f27', 'Турникет CAT'], ['5e8488fa988a8701445df1e4', 'CALOK-B'], ['544fb45d4bdc2dee738b4568', 'Salewa'])],
    ['Затем лёгкое', 'Хватит бинта. Автомобильная аптечка, IFAK и Salewa тоже его останавливают, а вот АИ-2 нет.', I(['544fb25a4bdc2dfb738b4567', 'Бинт'], ['5751a25924597722c463c472', 'Армейский бинт'], ['590c661e86f7741e566b646a', 'Автомобильная'], ['590c678286f77426c9660122', 'IFAK'])],
    ['Примите обезболивающее', 'С ним можно бежать даже со сломанной ногой. Лучше выпить его до боя.', I(['544fb37f4bdc2dee738b4567', 'Анальгин, 80 с'], ['5af0548586f7743a532b7e99', 'Ибупрофен, 280 с'], ['5751a89d24597722aa0e8db0', 'Золотая Звезда, 350 с'])],
    ['Вылечите перелом', 'Нужна шина. Со сломанной ногой вы хромаете, со сломанной рукой дольше перезаряжаетесь.', I(['544fb3364bdc2d34748b456a', 'Шина'], ['5af0454c86f7746bf20992e8', 'Алюминиевая шина'])],
    ['Восстановите выбитую часть тела', 'Если рука, нога или живот дошли до нуля, аптечка не сработает. Сначала хирургический набор, потом аптечка. Делайте это в безопасном месте: операция длится 16–20 секунд.', I(['5d02778e86f774203e7dedbe', 'Набор CMS'], ['5d02797c86f774203f38e30a', 'Surv12'])],
    ['Поешьте и попейте', 'Следите за водой и энергией внизу экрана. Когда они на нуле, здоровье убывает.', I(['5448fee04bdc2dbc018b4567', 'Вода'], ['57347d7224597744596b4e72', 'Тушёнка'])]]],
  ['ammo', 'Патроны и броня', 'ammo', 'Патрон важнее оружия. Дорогая винтовка со слабыми патронами не пробьёт хорошую броню.', [
    ['Смотрите на пробитие', 'Простое правило: чтобы уверенно пробивать броню, пробитие должно быть примерно в 10 раз больше её класса. Для 4 класса это около 40.' + go('ammo', 'Таблица патронов'), I(['56dff3afd2720bba668b4567', '5.45x39 ПС'])],
    ['Не набивайте магазин чем попало', 'Проверяйте, что заряжено в найденном оружии. Там часто лежат самые слабые патроны.', K(['Alt + T', 'проверить магазин'], ['Shift + T', 'проверить патронник'])],
    ['Слабые патроны? Цельтесь в ноги', 'Ноги бронёй не закрыты. Это рабочий способ, если грудь не пробивается.', P.legs],
    ['Помните, что защищает броня', 'Простые жилеты закрывают только пластины и часть груди. Лицо, руки и ноги остаются открытыми.', I(['5648a7494bdc2d9d488b4583', 'Броня PACA'])]]],
  ['scav', 'Игра за Дикого', 'scav', 'Дикий выходит в рейд с бесплатным случайным снаряжением. Лучший способ учить карты и зарабатывать без риска.', [
    ['Выберите Дикого перед рейдом', 'Если погибнете, вещи основного персонажа не пострадают. После рейда Дикий отдыхает, время зависит от репутации и убежища.'],
    ['Не стреляйте в других Диких', 'Боты-Дикие вас не трогают, пока вы не нападёте. За убийство Дикого падает репутация у Скупщика, а с ней растёт время отдыха.'],
    ['Проверьте выходы', 'У Дикого они другие, чем у ЧВК.', K(['O O', 'список выходов'])],
    ['Перенесите добычу в схрон', 'После выхода игра покажет всё, что вы вынесли. Заберите нужное, остальное продайте.', I(['56e335e4d2720b6c058b456d', 'Рюкзак Дикого'], ['5449016a4bdc2d6f028b456f', 'Рубли'])]]],
  ['money', 'Задания и деньги', 'money', 'В начале деньги дают задания и рейды за Дикого. Барахолка откроется позже.', [
    ['Берите задания у всех торговцев', 'За них дают опыт, деньги и новые товары. Перед рейдом выбирайте задания на одной карте.' + go('quests', 'Список квестов')],
    ['Продавайте тому, кто платит больше', 'Одну и ту же вещь торговцы оценивают по-разному.' + go('market', 'Сравнить цены')],
    ['Откройте барахолку на 15 уровне', 'Там вещи продают другие игроки. С продажи берётся комиссия, поэтому дешёвое выгоднее сдать торговцу.'],
    ['Страхуйте снаряжение', 'Если его никто не унёс, вам вернут его письмом. Прапор берёт дешевле и возвращает за 24–36 часов, Терапевт за 12–24. Не вернут, если вы пропали без вести или погибли в Лаборатории. Во втором сезоне страховки нет.'],
    ['Оставляйте вещи для убежища', 'Не продавайте всё подряд: детали понадобятся для улучшений.' + go('hideout', 'Что нужно для убежища')]]],
  ['maps', 'С какой карты начать', 'map', 'Не учите все карты сразу. Одна хорошо знакомая карта полезнее пяти чужих.', [
    ['Эпицентр, 30 минут', 'Небольшая стартовая карта. До 20 уровня вы попадаете на неё с такими же новичками.', M('ground-zero')],
    ['Таможня, 35 минут', 'Много ранних заданий и понятные ориентиры: общежития, заправка, стройка.', M('customs')],
    ['Лес, 35 минут', 'Большая открытая карта. Людей встретите реже, но опасайтесь снайперов на открытых местах.', M('woods')],
    ['Завод, 20 минут', 'Тесно, быстро и опасно. Хорош для тренировки боя, ценное снаряжение сюда не берите.', M('factory')],
    ['Остальное оставьте на потом', 'В Лабораторию, Лабиринт, Ледокол, Терминал и Конец пути просто так не попасть, а враги там сильнее.' + go('maps', 'Открыть карты сайта')]]]];

function guide() {
  let done = new Set(store.get('tk_guides', [])), cur = store.get('tk_guide', 'mode'); if (!G.some(g => g[0] === cur)) cur = 'mode';
  app.innerHTML = '<div class="wrap"><h1>Новичкам</h1><p class="lead">Короткие гайды по шагам. Идите по порядку и отмечайте пройденное, отметки сохранятся в браузере.</p><div class="gd"><div class="gl" id="gl"></div><article id="ga"></article></div></div>';
  const draw = top => {
    const i = G.findIndex(g => g[0] === cur), g = G[i], ok = done.has(cur);
    $('#gl').innerHTML = G.map((x, n) => `<button data-g="${x[0]}" class="${x[0] === cur ? 'on' : ''}"><i>${done.has(x[0]) ? '✓' : n + 1}</i>${x[1]}</button>`).join('') + `<p class="dim">Пройдено ${done.size} из ${G.length}</p>`;
    $('#ga').innerHTML = `${P[g[2]]}<h2>${g[1]}</h2><p>${g[3]}</p><ol class="st">${g[4].map(s => `<li><h3>${s[0]}</h3><p>${s[1]}</p>${s[2] || ''}</li>`).join('')}</ol><div class="row"><button id="gok" class="${ok ? 'on' : ''}" aria-pressed="${ok}">${ok ? 'Пройдено' : 'Отметить пройденным'}</button>${G[i + 1] ? `<button data-g="${G[i + 1][0]}">Дальше: ${G[i + 1][1]}</button>` : ''}</div>`;
    $('#gok').onclick = () => { ok ? done.delete(cur) : done.add(cur); store.set('tk_guides', [...done]); draw(); };
    if (top) { const b = $('#gl .on'); b.parentNode.scrollLeft = b.offsetLeft - 40; $('.gd').scrollIntoView(); }
  };
  app.firstElementChild.onclick = e => { const b = e.target.closest('[data-g]'); if (b) { cur = b.dataset.g; store.set('tk_guide', cur); draw(1); } };
  draw();
}

/* ---------- Новый год ---------- */
// Без выбора пользователя включается само с 15 декабря по 14 января
const now = new Date(), md = (now.getMonth() + 1) * 100 + now.getDate(), auto = md >= 1215 || md <= 114;
let ny = store.get('tk_ny', null) ?? auto, raf = 0;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const hello = () => now.getMonth() === 0 ? 'С Новым годом!' : 'С наступающим Новым годом!';
const lights = document.createElement('div'); lights.className = 'gar'; lights.setAttribute('aria-hidden', 'true'); $('.top').append(lights);
const snow = document.createElement('canvas'); snow.id = 'snow'; snow.setAttribute('aria-hidden', 'true'); document.body.append(snow);
const drift = document.createElement('div'); drift.className = 'drift'; drift.setAttribute('aria-hidden', 'true');
drift.innerHTML = `<svg viewBox="0 0 1400 118" preserveAspectRatio="xMidYMax slice">${[[60, .7], [130, 1], [215, .6], [420, .8], [980, .7], [1190, 1], [1280, .75], [1350, .55]].map(([x, s]) => `<g transform="translate(${x} 96) scale(${s})"><path fill="#26362a" d="M0-90l22 34H12l18 28H16l18 28h-68l18-28h-14l18-28h-10z"/><path fill="#dfe6e6" d="M0-90l13 20q-7 4-13 0t-13 0zM-18-43l8-13h20l8 13q-10 5-18 0t-18 0zM-25-14l9-14h32l9 14q-12 6-25 0t-25 0z"/></g>`).join('')}<path fill="#dfe6e6" d="M0 92q120-22 260-6t300-4 280 6 260-10 300 4v30H0z"/></svg>`;
$('footer').before(drift);
let F = [];
function frame() {
  raf = 0; if (!ny || calm.matches || document.hidden || document.body.dataset.page === 'maps') { snow.getContext('2d').clearRect(0, 0, snow.width, snow.height); return; }
  const W = innerWidth, H = innerHeight, g = snow.getContext('2d');
  if (snow.width !== W || snow.height !== H) { snow.width = W; snow.height = H; }
  const n = Math.min(70, W / 16 | 0); while (F.length < n) F.push({ x: Math.random(), y: Math.random(), r: .8 + Math.random() * 1.900, p: Math.random() * 6 }); F.length = n;
  g.clearRect(0, 0, W, H); g.fillStyle = '#e9eeee';
  for (const f of F) { f.y += f.r * .55 / H; f.p += .012; if (f.y > 1.01) { f.y = -.01; f.x = Math.random(); } g.globalAlpha = .25 + f.r * .15; g.beginPath(); g.arc(f.x * W + Math.sin(f.p) * 12, f.y * H, f.r, 0, 7); g.fill(); }
  raf = requestAnimationFrame(frame);
}
const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
function paint() {
  document.body.classList.toggle('ny', ny);
  $$('[data-ny]').forEach(b => { b.setAttribute('aria-pressed', ny); b.classList.toggle('on', ny); b.title = ny ? 'Выключить новогоднее оформление' : 'Включить новогоднее оформление'; const t = $('span', b); if (t) t.textContent = ny ? 'Выключить новогоднее оформление' : 'Включить новогоднее оформление'; });
  if (ny) { const n = Math.ceil(innerWidth / 46); if (lights.children.length !== n) lights.innerHTML = '<i></i>'.repeat(n); }
  run();
}
document.addEventListener('click', e => { if (e.target.closest('[data-ny]')) { ny = !ny; store.set('tk_ny', ny); paint(); } });
document.addEventListener('visibilitychange', run); addEventListener('resize', paint); calm.addEventListener?.('change', run);
// Ёлка и снег на крышах для главной страницы
const roofs = '<path class="nyo" fill="none" stroke="#cdd6d6" stroke-width="7" stroke-linecap="round" d="M3 268h54M63 208h44M113 238h64M183 158h30M219 238h54M283 278h84M373 188h64M443 278h54M503 228h104M613 278h74M690 128h10M713 278h34M750 148h12M767 278h116M893 208h84M983 268h54M1043 168h44M1093 278h74M1173 228h114"/>';
const hero = `<g class="nyo"><g transform="translate(860 392)"><path fill="#2b4231" d="M0-232l46 70H24l42 58H38l54 62H-92l54-62h-28l42-58h-22z"/><path fill="#4b3a2a" d="M-9-42H9v22H-9z"/><path fill="none" stroke="#c9b27a" stroke-width="3" d="M-26-168q28 18 56-2M-46-112q50 28 98-4M-70-56q70 32 144-6"/><g class="bl"><circle cx="-14" cy="-161" r="6" fill="#d0523c"/><circle cx="18" cy="-162" r="6" fill="#e0b64a"/><circle cx="-30" cy="-103" r="7" fill="#5f9fc0"/><circle cx="6" cy="-97" r="7" fill="#d0523c"/><circle cx="38" cy="-107" r="7" fill="#e0b64a"/><circle cx="-50" cy="-48" r="8" fill="#e0b64a"/><circle cx="-10" cy="-40" r="8" fill="#5f9fc0"/><circle cx="32" cy="-44" r="8" fill="#d0523c"/><circle cx="62" cy="-56" r="7" fill="#7fb35a"/></g><path fill="#e8c65a" d="M0-262l7 17 18 1-14 12 5 18-16-10-16 10 5-18-14-12 18-1z"/></g><path fill="#4d5a5e" d="M0 378q160-10 340-5t330-3 260 4 220-7 250 5v28H0z"/></g>`;
window.EXTRA = { videos, guide, hero, roofs, hello, page(id) { document.body.dataset.page = id; paint(); } };
})();
