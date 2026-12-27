/* Бойцы ООН: огораживают плитку лентой и охраняют её */
(() => {
if (window.STOP) return;
const wait = ms => new Promise(r => setTimeout(r, ms)), un = (x, y, z) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Play,Arial,sans-serif" font-weight="700" font-size="${z}" fill="#fff">UN</text>`;
const GUN = {
  famas: '<path fill="#24261f" stroke="#0b0c0a" d="M0-7h30l5-6h28l3 6h10v3h22v4H76v4H54l-5 9h-8l2-9H31l5 17H26L20 4H4q-4 0-4-4z"/><path fill="none" stroke="#33362c" stroke-width="4" d="M28-12q19-12 40 0"/><path stroke="#565a4a" d="M4-3h24M38-8h24"/><path fill="#3b3e32" d="M15 4l5 13h5L21 4z"/>',
  g3: '<path fill="#24261f" stroke="#0b0c0a" d="M0-6l22-2h50v3h34v4H72v4H50l3 16h-9l-6-16h-9l-4 9h-8l3-9-19 4z"/><path fill="#4b4a34" stroke="#0b0c0a" d="M54-6h24v8H54z"/><path fill="#33362c" d="M28-13h16v5H28zM98-9h3v6h-3z"/><path stroke="#565a4a" d="M4-3l16-1.500M26-5h24"/>'
};
const leg = (x, c) => `<g class="${c}" style="transform-origin:${x}px 116px"><path fill="url(#ucm)" stroke="#1f2419" stroke-width="1.500" d="M${x - 9} 112h18l2 34-1 26h-17l-1-26z"/><path fill="none" stroke="#4d553c" d="M${x - 7} 128q8 4 15 0M${x - 6} 160q7 3 14 0"/><path fill="#2f3326" stroke="#14160f" d="M${x - 6} 138q8-4 15 0v13q-7 5-14 0z"/><path fill="#6b7355" stroke="#1f2419" d="M${x + 5} 118h8v14h-8z"/><path fill="#26241d" stroke="#0b0c0a" d="M${x - 8} 170h17v7q12 1 14 6v5h-31z"/><path fill="#0b0c0a" d="M${x - 9} 186h33v4h-33z"/><path stroke="#6b6e5e" d="M${x + 4} 173h5M${x + 5} 177h6"/></g>`;
// Голубой шлем, балаклава, очки, бронежилет, рация, наколенники
const soldier = gun => `<svg viewBox="0 0 150 194"><defs><linearGradient id="ucm" x2="1" y2="1"><stop stop-color="#9aa184"/><stop offset=".5" stop-color="#7d8467"/><stop offset="1" stop-color="#565d43"/></linearGradient><linearGradient id="uhb" x2=".3" y2="1"><stop stop-color="#8cc4ea"/><stop offset=".5" stop-color="#4a8fc2"/><stop offset="1" stop-color="#27587f"/></linearGradient></defs>
<ellipse cx="62" cy="189" rx="34" ry="4" fill="#000" opacity=".4"/><g class="bob">${leg(52, 'l1')}${leg(70, 'l2')}
<path stroke="#14160f" stroke-width="2" d="M28 62L22 16"/><path fill="#4b5535" stroke="#1d2014" stroke-width="1.500" d="M22 64q2-10 12-10h12v54H30q-8-2-8-10z"/><path stroke="#2c321e" stroke-width="3" d="M23 74h22M24 90h22"/><path fill="#22241d" stroke="#0b0c0a" d="M18 58h13v24H18z"/><circle class="led" cx="22" cy="62" r="1.600" fill="#7be36a"/>
<path fill="url(#ucm)" stroke="#1f2419" stroke-width="1.500" d="M40 54q20-8 42 0l5 34-3 30H38l-2-30z"/><g fill="#5d6549" opacity=".7"><path d="M42 104l9-4 3 8-9 5zM72 108l8-3 2 8-8 2z"/></g>
<path fill="#4a8fc2" stroke="#1f4563" stroke-width="1.500" d="M42 58q19-7 38 0l5 42q-24 8-47 0z"/><path stroke="#2f6d9d" stroke-width="2" d="M41 82h42M40 90h44"/><path fill="none" stroke="#1f4563" stroke-width="5" d="M47 58l-2-6M76 58l3-6"/>${un(63, 75, 15)}<g fill="#4b5535" stroke="#1d2014"><path d="M42 82h12v17l-13-2zM56 82h12v18H56zM70 82h12l1 15-13 3z"/><path fill="#65704a" d="M41 80h14v6H41zM55 80h14v6H55zM69 80h14v6H69z"/></g>
<path fill="#3f2a16" stroke="#1d1208" d="M37 106h48v7H37z"/><path fill="#a9ad9b" d="M57 106h9v7h-9z"/><path fill="#4b5535" stroke="#1d2014" d="M34 110h11v15H34z"/><path fill="#e7e0c4" stroke="#8d8669" d="M76 108h9v9h-9z"/>
<path fill="#3a3d33" stroke="#14160f" d="M50 40h24v16q-12 6-24 0z"/><path fill="#33362c" stroke="#14160f" stroke-width="1.500" d="M44 28q0-14 18-14t20 14q1 18-8 24-10 5-20 0-10-7-10-24z"/><path fill="#d9a583" d="M56 28h25q1 8-3 10H58z"/><g class="blk"><circle cx="68" cy="33" r="1.900" fill="#12130f"/><circle cx="77" cy="33" r="1.900" fill="#12130f"/></g><path stroke="#4d3423" stroke-width="1.800" d="M64 29l7 1M74 30l6-1.500"/><path fill="none" stroke="#4f5346" d="M62 44q8 3 14 0M64 48q6 2 10 0"/>
<path fill="url(#uhb)" stroke="#173a55" stroke-width="1.600" d="M39 29q-2-27 24-28 24 1 24 25l1 3q-24-6-49 0z"/><path fill="#1f4c70" d="M38 27q24-6 50 0v4q-25-6-50 0z"/><path fill="none" stroke="#b9def5" stroke-width="2" stroke-linecap="round" opacity=".7" d="M46 13q4-7 12-9"/>${un(66, 21, 12)}<path fill="none" stroke="#14160f" stroke-width="2" d="M47 30q2 16 16 23"/><path fill="#eef3f3" d="M50 5q12-9 26 0-6 1-9 3-4-3-8 0-5-2-9-3z"/><path fill="#1b1d17" stroke="#53574a" d="M42 32h8v13h-8z"/>
<g class="arm"><path fill="url(#ucm)" stroke="#1f2419" stroke-width="1.500" d="M42 58q-9 2-9 14l5 22 24 10 4-9-17-9-1-22z"/><path fill="#4a8fc2" stroke="#1f4563" d="M33 68l13-2 1 11-13 2z"/><g transform="translate(40 98) rotate(-9)">${GUN[gun]}</g><path fill="#2b2d24" stroke="#0b0c0a" d="M58 92q9-2 10 4 0 8-8 8-6-2-6-7z"/><path fill="url(#ucm)" stroke="#1f2419" stroke-width="1.500" d="M78 58q10 2 13 12l8 14-9 6-14-14z"/><path fill="#2b2d24" stroke="#0b0c0a" d="M90 82q9-3 11 3 1 8-7 9-7-2-7-7z"/></g></g></svg>`;

const div = (cls, css = '') => { const e = document.createElement('div'); e.className = cls; e.style.cssText = css; return e; };
let box = null, tile = null, warned = false;
// Первое нажатие на охраняемую плитку бойцы останавливают, второе пропускают
document.addEventListener('click', e => {
  if (!box?.isConnected || !box.classList.contains('on') || !tile.contains(e.target)) return; if (warned) return; warned = true; e.preventDefault(); e.stopImmediatePropagation();
  box.classList.add('stop'); const b = div('say'); b.setAttribute('role', 'status'); b.innerHTML = '<b>Стой! Зона ООН</b><small>Нажмите ещё раз, чтобы пройти</small>'; box.append(b); setTimeout(() => { box?.classList.remove('stop'); b.remove(); }, 3200);
}, true);
const clear = () => { box?.remove(); box = null; };
addEventListener('resize', clear);
async function guards() {
  const L = [...document.querySelectorAll('.tile')].filter(t => { const r = t.getBoundingClientRect(); return r.top > 70 && r.bottom < innerHeight - (innerWidth < 720 ? 64 : 4); }); if (!L.length || box) return false;
  tile = L[Math.random() * L.length | 0]; warned = false; const wrap = tile.closest('.wrap'), r = tile.getBoundingClientRect(), w = wrap.getBoundingClientRect(), b = box = div('un', `left:${r.left - w.left}px;top:${r.top - w.top}px;width:${r.width}px;height:${r.height}px`); b.setAttribute('aria-hidden', 'true'); wrap.style.position = 'relative';
  // Лента: верх, право, низ, лево. Боковые куски это горизонтальные, повёрнутые на 90 градусов
  const X = r.width, Y = r.height, tape = [`left:-3px;top:-3px;width:${X + 6}px`, `left:${X + 3}px;top:-3px;width:${Y + 6}px;rotate:90deg`, `left:${X + 3}px;top:${Y + 3}px;width:${X + 6}px;rotate:180deg`, `left:-3px;top:${Y + 3}px;width:${Y + 6}px;rotate:270deg`].map((c, i) => { const s = div('tape', c); s.innerHTML = i === 2 ? '<i style="rotate:180deg"></i>' : '<i></i>'; return s; });
  const mk = (g, k) => { const e = div('sol ' + k); e.innerHTML = soldier(g); return e; }, a = mk('famas', 'run'), c = mk('g3', 'run back'); b.append(...tape, a, c); wrap.append(b);
  const s = a.offsetWidth, go = (e, x0, x1, v = .2) => e.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], { duration: Math.max(500, Math.abs(x1 - x0) / v), fill: 'forwards' }).finished, gone = () => !b.isConnected;
  const aIn = -r.left - s, cIn = innerWidth - r.left, aX = Math.max(-r.left, -s * .42), cX = Math.min(innerWidth - r.left - s, X - s * .55);
  await Promise.all([go(a, aIn, aX), go(c, cIn, cX)]); if (gone()) return; a.className = 'sol std'; c.className = 'sol std back';
  for (const t of tape) { await t.animate([{ scale: '0 1' }, { scale: '1 1' }], { duration: 420, fill: 'forwards', easing: 'ease-in-out' }).finished; if (gone()) return; }
  a.className = 'sol std back'; c.className = 'sol std'; b.classList.add('on');
  await wait(16000); if (gone()) return; b.classList.remove('on');
  for (const t of tape.reverse()) { await t.animate([{ scale: '1 1', opacity: 1 }, { scale: '0 1', opacity: 1 }], { duration: 260, fill: 'forwards' }).finished; if (gone()) return; }
  a.className = 'sol run back'; c.className = 'sol run'; await Promise.all([go(a, aX, aIn), go(c, cX, cIn)]); if (box === b) clear(); else b.remove();
}
window.UNTAR = { guards, clear, get busy() { return !!box?.isConnected; } };
})();
