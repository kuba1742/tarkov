/* Карта: схема под низом, метки на canvas. Перетаскивание, колесо, щипок. */
class MapView {
  constructor(el, cfg, onPick) {
    this.el = el; this.cfg = cfg; this.onPick = onPick;
    this.floor = -1; this.marks = []; this.s = 1; this.ox = 0; this.oy = 0;
    const a = cfg.rot * Math.PI / 180; this.c = Math.round(Math.cos(a)); this.n = Math.round(Math.sin(a));
    const p = cfg.b.map(([x, z]) => this.proj(x, z));
    this.box = { x: Math.min(p[0][0], p[1][0]), y: Math.min(p[0][1], p[1][1]), w: Math.abs(p[0][0] - p[1][0]), h: Math.abs(p[0][1] - p[1][1]) };
    this.imgs = [];
    if (cfg.img) { this.addImg(cfg.img, this.box, -1); cfg.fl.forEach((f, i) => f.img && this.addImg(f.img, this.box, i)); }
    else if (cfg.tile) { this.addTiles(cfg.tile[0], -1); cfg.fl.forEach((f, i) => f.tile && this.addTiles(f.tile, i)); }
    this.cv = document.createElement('canvas'); el.append(this.cv); this.g = this.cv.getContext('2d');
    this.bind();
    this.ro = new ResizeObserver(() => { if (!this.ready) this.fit(); else this.draw(); }); this.ro.observe(el);
  }
  proj(x, z) { return [x * this.c - z * this.n, -(x * this.n + z * this.c)]; }
  addImg(src, b, floor) {
    const i = new Image(); i.alt = ''; i.draggable = false; i.src = src; i.onerror = () => i.remove();
    this.el.prepend(i); if (floor >= 0) this.el.insertBefore(i, this.cv || null);
    this.imgs.push({ i, b, floor });
  }
  addTiles(path, floor) {
    const [, ts, [a, b, c, d]] = this.cfg.tile, Z = 3, k = 2 ** Z, u = ts / k / a, v = ts / k / c;
    const X = q => Math.floor((a * q + b) * k / ts), Y = q => Math.floor((c * q + d) * k / ts), B = this.box;
    for (let x = Math.max(0, X(B.x)); x <= Math.min(k - 1, X(B.x + B.w)); x++) for (let y = Math.max(0, Y(B.y)); y <= Math.min(k - 1, Y(B.y + B.h)); y++)
      this.addImg(path.replace('{z}', Z).replace('{x}', x).replace('{y}', y), { x: x * u - b / a, y: y * v - d / c, w: u, h: v }, floor);
  }
  floorOf(p) {
    let r = -1;
    this.cfg.fl.forEach((f, i) => { for (const [h, bs] of f.e) if (p.y >= h[0] && p.y < h[1] && (!bs.length || bs.some(([m, n]) => p.x >= Math.min(m[0], n[0]) && p.x <= Math.max(m[0], n[0]) && p.z >= Math.min(m[1], n[1]) && p.z <= Math.max(m[1], n[1])))) r = i; });
    return r;
  }
  fit() {
    const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return;
    this.ready = true; this.min = Math.min(w / this.box.w, h / this.box.h) * .6; this.s = Math.min(w / this.box.w, h / this.box.h) * .96;
    this.ox = w / 2 - (this.box.x + this.box.w / 2) * this.s; this.oy = h / 2 - (this.box.y + this.box.h / 2) * this.s; this.draw();
  }
  zoom(k, x = this.el.clientWidth / 2, y = this.el.clientHeight / 2) {
    const s = Math.max(this.min, Math.min(this.min * 60, this.s * k)); k = s / this.s;
    this.ox = x - (x - this.ox) * k; this.oy = y - (y - this.oy) * k; this.s = s; this.draw();
  }
  // Плавно переходит к положению, которое задаёт f
  glide(f) {
    const a = [this.s, this.ox, this.oy]; f(); const b = [this.s, this.ox, this.oy]; cancelAnimationFrame(this.gl); if (!window.FX?.on) return;
    const t = performance.now(), step = n => { const q = Math.min(1, Math.max(0, (n - t) / 280)), k = 1 - (1 - q) ** 3; [this.s, this.ox, this.oy] = a.map((v, i) => v + (b[i] - v) * k); this.draw(); if (q < 1) this.gl = requestAnimationFrame(step); };
    [this.s, this.ox, this.oy] = a; this.gl = requestAnimationFrame(step);
  }
  focus(p, s) {
    if (!this.ready) this.fit(); this.selT = performance.now(); this.glide(() => this.aim(p, s));
  }
  aim(p, s) {
    const [x, y] = this.proj(p.x, p.z); this.s = Math.max(this.s, s || this.min * 9);
    this.ox = this.el.clientWidth / 2 - x * this.s; this.oy = this.el.clientHeight / 2 - y * this.s; this.draw();
  }
  setFloor(f) { this.floor = f; this.draw(); }
  setMarks(m) { for (const x of m) { [x.x, x.y] = this.proj(x.p.x, x.p.z); x.fl = this.floorOf(x.p); } this.marks = m; this.draw(); }
  draw() { cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => this.paint()); }
  paint() {
    if (!this.ready) return;
    const { s, ox, oy } = this, W = this.el.clientWidth, H = this.el.clientHeight, D = Math.min(devicePixelRatio || 1, 2), g = this.g;
    for (const { i, b, floor } of this.imgs) {
      const on = floor < 0 || floor === this.floor; i.style.display = on ? '' : 'none'; if (!on) continue;
      i.style.opacity = floor < 0 && this.floor >= 0 ? .35 : 1;
      i.style.left = b.x * s + ox + 'px'; i.style.top = b.y * s + oy + 'px'; i.style.width = b.w * s + .5 + 'px'; i.style.height = b.h * s + .5 + 'px';
    }
    if (this.cv.width !== Math.round(W * D) || this.cv.height !== Math.round(H * D)) { this.cv.width = W * D; this.cv.height = H * D; }
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const z = s / this.min;
    const r = z < 2.2 ? 3.5 : z < 5 ? 7 : 10;
    for (const m of this.marks) {
      const x = m.x * s + ox, y = m.y * s + oy; if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
      const R = m.big ? Math.max(8, r + 2) : r; g.globalAlpha = this.floor === m.fl || this.floor < 0 && z < 4 ? 1 : this.cfg.fl.length ? .3 : 1;
      g.fillStyle = m.c; g.strokeStyle = m === this.sel ? '#fff' : '#0a0b09'; g.lineWidth = m === this.sel ? 3 : 1.5;
      g.beginPath(); m.round ? g.arc(x, y, R, 0, 7) : g.rect(x - R, y - R, R * 2, R * 2); g.fill(); g.stroke();
      if (R > 7) { g.fillStyle = '#111'; g.font = `700 ${R + 3}px Play,Tahoma,sans-serif`; g.fillText(m.g, x, y + 1); }
      if (m.t && z > (m.big ? 1.6 : 5)) { g.font = '13px Play,Tahoma,sans-serif'; g.lineWidth = 3.5; g.strokeStyle = '#0a0b09'; g.strokeText(m.t, x, y + R + 9); g.fillStyle = m.c; g.fillText(m.t, x, y + R + 9); }
    }
    g.globalAlpha = 1;
    const q = (performance.now() - this.selT) / 600;
    if (this.sel && q < 1 && window.FX?.on) { g.globalAlpha = 1 - q; g.strokeStyle = '#ffe9a8'; g.lineWidth = 3; g.beginPath(); g.arc(this.sel.x * s + ox, this.sel.y * s + oy, 10 + q * 34, 0, 7); g.stroke(); g.globalAlpha = 1; this.draw(); }
    const busy = [];
    if (this.labels !== false) for (const [x, zz, t, big] of this.cfg.lb) {
      if (!big && z < 4 || z < 1.3) continue;
      const [a, b] = this.proj(x, zz), px = a * s + ox, py = b * s + oy;
      g.font = '700 14px Play,Tahoma,sans-serif'; const w = g.measureText(t).width / 2 + 4;
      if (px + w < 0 || px - w > W || busy.some(q => Math.abs(q[0] - px) < q[2] + w && Math.abs(q[1] - py) < 17)) continue; busy.push([px, py, w]);
      g.lineWidth = 4; g.strokeStyle = '#0a0b09cc'; g.strokeText(t, px, py); g.fillStyle = '#f0ead2'; g.fillText(t, px, py);
    }
    this.onMove?.();
  }
  at(x, y) {
    let best = null, d = (matchMedia('(pointer:coarse)').matches ? 26 : 18) ** 2;
    for (const m of this.marks) { const q = (m.x * this.s + this.ox - x) ** 2 + (m.y * this.s + this.oy - y) ** 2 - (m.fl === this.floor ? 30 : 0); if (q < d) { d = q; best = m; } }
    return best;
  }
  bind() {
    const P = new Map(), el = this.el; let moved = 0, dist = 0;
    const at = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    this.cv.addEventListener('pointerdown', e => { cancelAnimationFrame(this.gl); this.cv.setPointerCapture(e.pointerId); P.set(e.pointerId, at(e)); moved = 0; dist = 0; el.classList.add('drag'); });
    this.cv.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId)) { this.cv.style.cursor = this.at(...at(e)) ? 'pointer' : ''; return; }
      const o = P.get(e.pointerId), n = at(e); P.set(e.pointerId, n); moved += Math.abs(n[0] - o[0]) + Math.abs(n[1] - o[1]);
      if (P.size === 1) { this.ox += n[0] - o[0]; this.oy += n[1] - o[1]; this.draw(); }
      else { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (dist) this.zoom(d / dist, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); dist = d; }
    });
    const up = e => { if (!P.delete(e.pointerId)) return; dist = 0; if (!P.size) { el.classList.remove('drag'); if (e.type === 'pointerup' && moved < 6) this.pick(this.at(...at(e))); } };
    this.cv.addEventListener('pointerup', up); this.cv.addEventListener('pointercancel', up);
    this.cv.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(this.gl); this.zoom(Math.exp(-e.deltaY * .0015), ...at(e)); }, { passive: false });
  }
  pick(m) { this.sel = m; this.selT = performance.now(); this.draw(); this.onPick(m); }
  screen(m) { return [m.x * this.s + this.ox, m.y * this.s + this.oy]; }
  destroy() { this.ro.disconnect(); cancelAnimationFrame(this.raf); cancelAnimationFrame(this.gl); }
}
