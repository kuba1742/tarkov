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
  if (!on) ev.replaceChildren(); snowRun(); plan(true);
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
const boot = (x, c) => `<g class="${c}" style="transform-origin:${x}px 122px"><path fill="#5d5648" stroke="#2b271f" stroke-width="1.500" d="M${x - 6} 118h12v20h9q4 0 4 7h-25z"/><path fill="#2b271f" d="M${x - 6} 143h25v4h-25z"/></g>`;
// Снеговик-дикий: ушанка, разгрузка, рюкзак с добычей и палка вместо ружья
const MAN = `<svg viewBox="0 0 150 160"><ellipse class="sh" cx="72" cy="150" rx="40" ry="6" fill="#000" opacity=".35"/><g class="bob">${boot(58, 'l1')}${boot(80, 'l2')}
<path fill="#4d5138" stroke="#23251a" stroke-width="2" d="M14 58q2-14 20-12l10 4v52H22q-10-2-10-16z"/><path fill="#3a3d2b" d="M14 78h26v18H16z"/><path stroke="#c9b27a" stroke-width="5" stroke-linecap="round" d="M22 46l-6-18"/><path fill="#8b8d80" d="M28 30h9v16h-9z"/>
<circle cx="70" cy="98" r="33" fill="#e3e9e8"/><path fill="#b9c4c4" d="M41 114q30 26 58 0-10 17-29 17t-29-17z"/><circle cx="70" cy="66" r="23" fill="#eaefee"/>
<path fill="#5a5d3e" stroke="#2b2d1e" stroke-width="1.500" d="M50 56h42l5 28H46z"/><g fill="#474a31" stroke="#2b2d1e"><path d="M50 68h11v15H50zM64 68h11v15H64zM78 68h11v15H78z"/></g><path stroke="#2b2d1e" stroke-width="4" d="M54 58l-4-12M88 58l4-12"/>
<path class="scf" fill="#8f3a2c" d="M50 47q20 10 42 0v8q-20 9-42 0zM52 52l-26 8 4 9 26-9z"/>
<circle cx="72" cy="34" r="18" fill="#eef2f1"/><circle cx="78" cy="31" r="2.500" fill="#15160f"/><circle cx="87" cy="31" r="2.500" fill="#15160f"/><path fill="#d9742e" d="M83 35l22 4-22 4z"/><path fill="none" stroke="#15160f" stroke-width="2" stroke-dasharray="2 3" d="M75 43q6 4 12 1"/>
<path fill="#5b4632" stroke="#2c2118" stroke-width="1.500" d="M52 24q4-20 22-19 17 1 18 17l-1 5H53z"/><path fill="#7a6148" d="M70 12h24q3 8 1 15H70z"/><path fill="#5b4632" stroke="#2c2118" stroke-width="1.500" d="M53 24h11v24q-10 2-11-6z"/><path fill="#a33a2a" d="M83 14l2 4 4 .5-3 3 1 4-4-2-4 2 1-4-3-3 4-.5z"/>
<path stroke="#4b3a28" stroke-width="5" stroke-linecap="round" d="M92 74l24 8M52 74l34 16"/><path stroke="#6b5236" stroke-width="6" stroke-linecap="round" d="M74 96l66-26"/><path stroke="#4b3a28" stroke-width="4" d="M118 79l6 12"/></g>
<g class="wow"><circle cx="116" cy="20" r="14" fill="#c9b27a"/><path fill="#14150f" d="M113 10h6l-1.500 12h-3zM113.500 25h5v5h-5z"/></g></svg>`;
async function snowman() {
  const W = innerWidth, e = add(MAN, 'man'), w = e.offsetWidth, m = W * rnd(.3, .55); e.classList.add('run');
  await move(e, [[-w, 0], [m, 0]], (m + w) / .17); e.classList.replace('run', 'look'); await wait(1700);
  e.classList.replace('look', 'run'); e.classList.add('fast'); await move(e, [[m, 0], [W + w, 0]], (W + w - m) / .42, 'ease-in'); e.remove();
}
const drone = (x, y) => `<g transform="translate(${x} ${y})"><path stroke="#2b2c25" stroke-width="4" d="M-22 0h44"/><path fill="#3a3d33" stroke="#15160f" d="M-11-5h22l-4 12h-14z"/><circle cy="8" r="3" fill="#15160f"/><path stroke="#2b2c25" stroke-width="3" d="M-22-7V2M22-7V2"/><g fill="#d5d1bd" opacity=".55"><ellipse class="rot" cx="-22" cy="-8" rx="17" ry="2"/><ellipse class="rot" cx="22" cy="-8" rx="17" ry="2"/></g><circle class="led" cx="8" cy="1" r="2.200" fill="#ff5a3c"/></g>`;
// Дед Мороз в бронежилете, сани из оружейного ящика тянут дроны
const SLED = `<svg viewBox="0 0 470 190"><defs><linearGradient id="bm"><stop stop-color="#ffe9a8" stop-opacity=".6"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient></defs>
<path stroke="#77796a" stroke-width="1.800" fill="none" d="M222 128L322 58M222 128L392 40M222 132L432 90"/>${drone(322, 50)}${drone(392, 32)}${drone(432, 82)}
<path fill="url(#bm)" d="M226 118l150 10v50z"/>
<path fill="#5a4a34" stroke="#2c2418" stroke-width="2" d="M24 108q-8-34 22-44 26-6 36 12l8 34z"/><path stroke="#c9b27a" stroke-width="3" d="M42 64l12 8"/><path fill="#6b6e5e" d="M52 48h12v20H52z"/><path fill="#8f3a2c" d="M68 56h14v14H68z"/><path stroke="#c9b27a" stroke-width="2" d="M75 56v14M68 63h14"/>
<path fill="#9c2f26" stroke="#4a1511" stroke-width="2" d="M112 116l8-50q20-12 42 0l12 50z"/><path fill="#e4e4da" d="M110 108h66v9h-66z"/><path fill="#3f4433" stroke="#1d2016" stroke-width="1.500" d="M122 70h38l3 30h-44z"/><g fill="#2f3326" stroke="#1d2016"><path d="M124 84h10v14h-10zM137 84h10v14h-10zM150 84h10v14h-10z"/></g>
<path fill="#9c2f26" stroke="#4a1511" stroke-width="2" d="M156 70q14 2 34 22l-8 10q-20-8-30-14z"/><circle cx="187" cy="98" r="6" fill="#3a3427"/>
<circle cx="144" cy="46" r="15" fill="#c79a78"/><path fill="#ecece4" d="M130 48q14 8 29 0 6 22-8 38-6-8-12-2-10-14-9-36z"/><circle cx="152" cy="43" r="1.900" fill="#15160f"/><circle cx="158" cy="48" r="3" fill="#b3664e"/>
<path fill="#9c2f26" stroke="#4a1511" stroke-width="1.500" d="M127 34q2-22 20-21 15 2 14 19z"/><path fill="#ecece4" d="M124 31h40v9h-40z"/><path fill="#1d2016" stroke="#6b6e5e" stroke-width="1.500" d="M132 22h26v9h-26z"/><path fill="#8fc0c8" d="M135 24h9v5h-9zM147 24h9v5h-9z"/>
<path stroke="#6b5236" stroke-width="5" stroke-linecap="round" d="M196 132l-6-96"/><circle class="led2" cx="189" cy="30" r="16" fill="#ffc45e" opacity=".35"/><path fill="#8b8d80" stroke="#2b2c25" d="M182 22h14v16h-14z"/><path fill="#ffe0a0" d="M185 25h8v10h-8z"/>
<path fill="#5f6b3d" stroke="#2a301a" stroke-width="2" d="M16 108h206v38H16z"/><path stroke="#2a301a" stroke-width="2" d="M16 121h206M16 134h206"/><path fill="#2a301a" d="M34 108h7v38h-7zM196 108h7v38h-7z"/><text x="118" y="135" text-anchor="middle" font-family="Play,sans-serif" font-weight="700" font-size="22" fill="#d5cfa6">С НГ!</text><circle cx="224" cy="122" r="6" fill="#ffe9a8" stroke="#2b2c25" stroke-width="2"/>
<path stroke="#7c7f72" stroke-width="5" fill="none" stroke-linecap="round" d="M6 166h214q30 0 26-28"/><path stroke="#55564a" stroke-width="4" d="M50 146v20M176 146v20"/></svg>`;
const DROP = '<svg viewBox="0 0 90 120"><path fill="#6d7352" stroke="#2a301a" stroke-width="2" d="M5 44Q8 4 45 4t40 40q-10-8-20 0-10-8-20 0-10-8-20 0-10-8-20 0z"/><path stroke="#96937f" fill="none" d="M6 44l30 38M45 44v38M84 44L54 82"/><path fill="#5f6b3d" stroke="#2a301a" stroke-width="2" d="M26 82h38v28H26z"/><path fill="#a33a2a" d="M42 82h6v28h-6zM26 93h38v6H26z"/></svg>';
async function santa() {
  const W = innerWidth, H = innerHeight, e = add(SLED, 'sled'), w = e.offsetWidth, ms = Math.max(9e3, W * 9), top = Math.max(70, H * .14), P = [];
  for (let i = 0; i <= 12; i++) P.push([-w + (W + 2 * w) * i / 12, top + Math.sin(i * 1.4) * 18 - i * 3]);
  setTimeout(async () => { if (!e.isConnected) return; const d = add(DROP, 'drop'), x = W * .5 - w * .3, y = top + 60, z = H - d.offsetHeight - (W < 720 ? 66 : 6); await move(d, [[x, y], [x + 26, y + (z - y) * .35], [x + 6, y + (z - y) * .7], [x + 22, z]], 6500, 'ease-out'); await wait(2500); await d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished; d.remove(); }, ms * .5);
  await move(e, P, ms); e.remove();
}
let next = Math.random() < .5 ? 0 : 1, timer = 0;
const play = () => { const f = [santa, snowman][next++ % 2]; return f().catch(() => {}); };
// Первое событие примерно через минуту, дальше раз в 2–5 минут
function plan(first) { clearTimeout(timer); if (on && winter) timer = setTimeout(() => { if (live() && !ev.children.length && !$('dialog[open]') && !$('iframe', app)) play(); plan(); }, first ? rnd(3e4, 6e4) : rnd(12e4, 3e5)); }
document.addEventListener('click', e => { if (e.target.closest('.nytree') && live() && !ev.children.length) play(); });
document.addEventListener('visibilitychange', snowRun); addEventListener('resize', () => winter && garland()); sys.addEventListener?.('change', apply);
window.FX = { get on() { return on; }, play, winter(v, p) { const ch = v !== winter; winter = v; page = p; if (v) garland(); if (!v || p === 'maps') ev.replaceChildren(); snowRun(); if (ch) plan(true); } };
apply();
})();
