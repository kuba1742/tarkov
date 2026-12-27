/* Анимации: отклик на нажатия, гирлянда, снег и редкие зимние события */
(() => {
if (window.STOP) return;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, store = DB.store, sys = matchMedia('(prefers-reduced-motion: reduce)'), app = $('#app');
const rnd = (a, b) => a + Math.random() * (b - a), wait = ms => new Promise(r => setTimeout(r, ms));
let on = false, winter = false, page = '';
const put = (tag, cls) => { const e = document.createElement(tag); e.className = cls; e.setAttribute('aria-hidden', 'true'); return e; };

/* ---------- Выключатель ---------- */
// Пока человек не выбрал сам, сайт слушается настройки системы
const ask = document.createElement('div'); ask.className = 'ask'; ask.hidden = true;
ask.innerHTML = 'В вашей системе отключены анимации. <button data-anim="1">Включить на сайте</button> <button data-anim="0">Не нужно</button>'; app.before(ask);
function apply() {
  const own = store.get('tk_anim', null); on = own ?? !sys.matches; root.classList.toggle('anim', on); ask.hidden = own !== null || !sys.matches;
  $$('footer [data-anim]').forEach(b => { b.textContent = on ? 'Выключить анимации' : 'Включить анимации'; b.setAttribute('aria-pressed', on); });
  if (!on) { ev.replaceChildren(); UNTAR.clear(); } snowRun(); WINTER.set(winter, on); plan(true);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-anim]'); if (b) { store.set('tk_anim', b.dataset.anim ? b.dataset.anim === '1' : !on); apply(); } });

/* ---------- Отклик на действия ---------- */
const HIT = 'button,select,a,label,tr.click';
function flash(el) {
  if (el.tagName === 'TR') return el.animate([{ filter: 'brightness(1.8)' }, { filter: 'none' }], 320);
  el.animate([{ boxShadow: 'inset 0 0 0 99px #e8d59c66' }, { boxShadow: 'inset 0 0 0 99px #e8d59c00' }], { duration: 340, easing: 'ease-out' });
  if (el.matches('button,.tile')) el.animate([{ scale: '.96' }, { scale: '1' }], { duration: 240, easing: 'cubic-bezier(.3,1.700,.5,1)' });
}
// Список после нажатия часто рисуется заново: ищем в нём ту же кнопку
const twin = el => { const a = [...el.attributes].filter(x => x.name.startsWith('data-')); return el.id ? document.getElementById(el.id) : a.length ? $(el.tagName + a.map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join('')) : null; };
addEventListener('pointerdown', e => { const t = on && e.target.closest?.(HIT); if (t) flash(t); }, { passive: true });
document.addEventListener('click', e => { const t = on && e.target.closest?.(HIT); if (!t) return; if (!e.detail) flash(t); setTimeout(() => { const n = !t.isConnected && twin(t); if (n) flash(n); }); });
document.addEventListener('change', e => { if (on && e.target.isConnected) e.target.animate([{ scale: '1.300' }, { scale: '1' }], { duration: 260, easing: 'cubic-bezier(.3,1.700,.5,1)' }); });
let et = 0; const last = new WeakMap();
new MutationObserver(L => {
  for (const r of L) {
    const t = r.target;
    if (t === app) { root.classList.add('enter'); clearTimeout(et); et = setTimeout(() => root.classList.remove('enter'), 1000); continue; }
    if (!on || !t.matches?.('.detail,#ga,#info,#bl')) continue;
    const h = t.id === 'bl' ? t.textContent : $('h2', t)?.textContent || t.id, was = last.get(t); if (was === h) continue; last.set(t, h); if (was === undefined) continue;
    t.id === 'bl' ? $('b', t)?.animate([{ opacity: .3 }, { opacity: 1 }], 300) : t.animate([{ opacity: 0, translate: '14px 0' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'ease-out' });
  }
}).observe(app, { childList: true, subtree: true });

/* ---------- Гирлянда ---------- */
const C = { y: '#ffc45e', r: '#ff6a45', o: '#ff9b3d', w: '#cfe9ee', g: '#7be36a' };
const cap = '<path fill="#161713" d="M-3.500-3h7v8h-7z"/><path stroke="#55564a" d="M-3.500 0h7M-3.500 2.500h7"/>';
const bottle = (f, c, l) => `<path fill="${f}" stroke="#0b0c0a" stroke-width=".7" d="M-3 3h6v9q0 3 4.500 7v20q0 3-3 3h-9q-3 0-3-3V19q4.500-4 4.500-7z"/><path class="cr" fill="${c}" d="M-3.500 22h7v14h-7z" opacity=".75"/><path fill="${l}" d="M-7.500 25h15v8h-15z" opacity=".85"/><path stroke="#5b523c" stroke-width=".9" d="M-5 28h10M-4 30.500h7"/><path stroke="#fff" stroke-width="1.200" opacity=".45" d="M-5 20.500v3M-5 34.500v4"/><path fill="#11120f" d="M-3.800-3h7.600v8h-7.600z"/>`;
// Обычная лампа, бутылки, гильза, консервная банка и одна разбитая лампа
const B = {
  lamp: c => `<path fill="${c}" fill-opacity=".55" stroke="${c}" stroke-width=".8" d="M-3 5q0 3-3 6-3.500 9 6 11 9.500-2 6-11-3-3-3-6z"/><circle class="cr" cy="14" r="3.600" fill="#fff6da"/>${cap}`,
  green: () => bottle('#23682f', '#c8ff9a', '#c9bb8f'), brown: () => bottle('#6b3d17', '#ffd08a', '#b9a878'), clear: () => bottle('#7f979b', '#f4ffff', '#a9b6ae'),
  shell: () => `<path fill="#a8803a" stroke="#4d3a17" stroke-width=".7" d="M-3 3h6v5l2 3v17h-10V11l2-3z"/><path fill="#7d5d27" d="M-5.800 28h11.600v2.500h-11.600z"/><path class="cr" fill="#ffe0a0" d="M-3 30.500h6l-1.500 5h-3z"/><path stroke="#e0b868" d="M-3 13v13"/>`,
  can: () => `<path stroke="#6b6e5e" fill="none" d="M-6 9q6-10 12 0"/><path fill="#6c6f66" stroke="#2b2c25" stroke-width=".7" d="M-8 9H8v19H-8z"/><path stroke="#4c4e46" d="M-8 13H8M-8 24H8"/><g class="cr" fill="#ffd98a"><circle cx="-4" cy="17" r="1.500"/><circle cy="17" r="1.500"/><circle cx="4" cy="17" r="1.500"/><circle cx="-2" cy="20.500" r="1.500"/><circle cx="2" cy="20.500" r="1.500"/></g>`,
  dead: () => `<path fill="#3a3d38" stroke="#6b6e5e" stroke-width=".8" d="M-3 5q0 3-3 6-2 6 1 9l2-3 2 5 2-4 2 1q3-4 0-8-3-3-3-6z"/>${cap}`
};
const ROW = [['lamp', 'y'], ['green', 'g'], ['lamp', 'r'], ['lamp', 'y'], ['brown', 'o'], ['shell', 'y'], ['lamp', 'w'], ['green', 'g'], ['lamp', 'o'], ['can', 'y'], ['lamp', 'r'], ['clear', 'w'], ['dead', ''], ['green', 'g'], ['lamp', 'y'], ['brown', 'o'], ['lamp', 'w']];
const gar = put('div', 'gar'); app.before(gar); let gw = 0;
function garland() {
  const W = innerWidth; if (W === gw) return; gw = W; const k = W < 720 ? .8 : 1, n = Math.max(2, Math.round(W / 240)), seg = W / n, sag = 11; let s = '', d = 'M0 2';
  for (let i = 0; i < n; i++) d += `Q${seg * (i + .5)} ${2 + sag * 2} ${seg * (i + 1)} 2`;
  const m = Math.max(6, Math.round(W / (52 * k)));
  for (let i = 0; i < m; i++) {
    const x = (i + .5) * W / m, t = x % seg / seg, y = 2 + 4 * sag * t * (1 - t), [b, c] = ROW[i % ROW.length], big = !/lamp|dead/.test(b);
    s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})"><g class="sw" style="--r:${(i * 37 % 13) - 6}deg;animation-delay:-${i * 1.3 % 6}s">${c ? `<circle class="hal ${i % 11 === 6 ? 'bad' : ''}" cy="${big ? 27 : 14}" r="${big ? 34 : 27}" fill="url(#h${c})" style="animation-delay:-${(i * 1.7 % 5).toFixed(1)}s;animation-duration:${3 + i * 7 % 4}s"/>` : ''}${B[b](C[c])}</g></g>`;
  }
  gar.innerHTML = `<svg width="${W}" height="84"><defs>${Object.entries(C).map(([q, c]) => `<radialGradient id="h${q}"><stop stop-color="${c}" stop-opacity=".85"/><stop offset=".35" stop-color="${c}" stop-opacity=".32"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs><path d="${d}" fill="none" stroke="#0b0c0a" stroke-width="3.500"/><path d="${d}" fill="none" stroke="#3b4036" stroke-width="1.600"/>${s}</svg>`;
}

/* ---------- Снег: редкие хлопья, иногда порыв ветра ---------- */
const cv = put('canvas', 'snow'); document.body.append(cv); const g = cv.getContext('2d'); let F = [], raf = 0, t0 = 0, wind = 0, gust = 0;
const live = () => on && winter && !document.hidden && page !== 'maps';
const flake = top => ({ x: Math.random(), y: top ? -.04 : Math.random(), r: Math.random() < .55 ? rnd(1.2, 2.4) : rnd(4, 8), v: rnd(16, 34), a: rnd(0, 6), p: rnd(0, 6), o: rnd(.35, .8) });
function snowStep(now) {
  raf = 0; if (!live()) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); return; }
  const W = innerWidth, H = innerHeight, D = Math.min(devicePixelRatio || 1, 2), dt = Math.min(.05, (now - t0) / 1000 || 0); t0 = now;
  if (cv.width !== Math.round(W * D) || cv.height !== Math.round(H * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
  if (now > gust) { wind = wind ? 0 : rnd(60, 130); gust = now + (wind ? 3500 : rnd(18e3, 4e4)); }
  const n = Math.max(7, Math.min(20, W / 80 | 0)); while (F.length < n) F.push(flake(0)); F.length = n;
  g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.strokeStyle = g.fillStyle = '#e6eded'; g.lineCap = 'round';
  F.forEach((f, i) => {
    f.w = (f.w || 0) + (wind - (f.w || 0)) * dt; f.y += f.v * dt / H; f.x += (f.w + Math.sin(f.p += dt) * 9) * dt / W; f.a += dt * .5; if (f.y > 1.03) F[i] = flake(1); if (f.x > 1.03) f.x = -.03;
    const x = f.x * W, y = f.y * H; g.globalAlpha = f.o; if (f.r < 3) { g.beginPath(); g.arc(x, y, f.r, 0, 7); return g.fill(); }
    g.lineWidth = 1.1; g.beginPath();
    for (let j = 0; j < 6; j++) { const a = f.a + j * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), q = f.r; g.moveTo(x, y); g.lineTo(x + c * q, y + s * q); for (const e of [-.7, .7]) { g.moveTo(x + c * q * .55, y + s * q * .55); g.lineTo(x + c * q * .55 + Math.cos(a + e) * q * .38, y + s * q * .55 + Math.sin(a + e) * q * .38); } }
    g.stroke();
  });
  raf = requestAnimationFrame(snowStep);
}
function snowRun() { if (!raf) raf = requestAnimationFrame(snowStep); }

/* ---------- Редкие события ---------- */
const ev = put('div', 'ev'); document.body.append(ev);
const add = (html, cls) => { const e = put('div', cls); e.innerHTML = html; ev.append(e); return e; };
const move = (e, fr, ms, easing = 'linear') => e.animate(fr.map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), { duration: ms, easing, fill: 'forwards' }).finished;
async function snowman() {
  const W = innerWidth, e = add(WINTER.man, 'man'), w = e.offsetWidth, m = W * rnd(.3, .55); e.classList.add('run');
  await move(e, [[-w, 0], [m, 0]], (m + w) / .17); e.classList.replace('run', 'look'); await wait(1700);
  e.classList.replace('look', 'run'); e.classList.add('fast'); await move(e, [[m, 0], [W + w, 0]], (W + w - m) / .42, 'ease-in'); e.remove();
}
async function santa() {
  const W = innerWidth, H = innerHeight, e = add(WINTER.sled, 'sled'), w = e.offsetWidth, ms = Math.max(9e3, W * 9), top = Math.max(70, H * .14), P = [];
  for (let i = 0; i <= 12; i++) P.push([-w + (W + 2 * w) * i / 12, top + Math.sin(i * 1.4) * 18 - i * 3]);
  setTimeout(async () => { if (!e.isConnected) return; const d = add(WINTER.drop, 'drop'), x = W * .5 - w * .3, y = top + 60, z = H - d.offsetHeight - (W < 720 ? 66 : 6); await move(d, [[x, y], [x + 26, y + (z - y) * .35], [x + 6, y + (z - y) * .7], [x + 22, z]], 6500, 'ease-out'); await wait(2500); await d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished; d.remove(); }, ms * .5);
  await move(e, P, ms); e.remove();
}
let next = Math.random() * 3 | 0, timer = 0;
const play = async () => { const f = [santa, snowman, UNTAR.guards][next++ % 3]; try { if (await f() === false) await play(); } catch {} };
const idle = () => !ev.children.length && !UNTAR.busy;
// Первое событие примерно через минуту, дальше раз в 2–5 минут
function plan(first) { clearTimeout(timer); if (on && winter) timer = setTimeout(() => { if (live() && idle() && !$('dialog[open]') && !$('iframe', app)) play(); plan(); }, first ? rnd(3e4, 6e4) : rnd(12e4, 3e5)); }
document.addEventListener('click', e => { if (e.target.closest('.nytree') && live() && idle()) play(); });
document.addEventListener('visibilitychange', snowRun); addEventListener('resize', () => winter && garland()); sys.addEventListener?.('change', apply);
window.FX = { bulbs: B, tones: C, get on() { return on; }, play, winter(v, p) { const ch = v !== winter; winter = v; page = p; if (v) garland(); if (!v || p === 'maps') ev.replaceChildren(); if (!v) UNTAR.clear(); snowRun(); if (ch) { WINTER.set(v, on); plan(true); } } };
apply();
})();
