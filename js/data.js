/* Загрузка и подготовка данных из открытой базы tarkov.dev */
(() => {
const API = 'https://json.tarkov.dev/';
const cache = {};
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
let mode = store.get('tk_mode', 'regular');

async function raw(path) {
  const r = await fetch(API + path, { cache: 'no-cache' });
  if (!r.ok) throw new Error('Сервер данных ответил: ' + r.status);
  return r.json();
}
// Русский перевод, при его отсутствии английский
async function withLang(name, en = true) {
  const base = mode + '/' + name;
  const [d, ru, e] = await Promise.all([raw(base), raw(base + '_ru'), en ? raw(base + '_en') : { data: {} }]);
  return [d.data, k => k == null ? '' : ru.data[k] ?? e.data[k] ?? k];
}
// Готовые данные хранятся в браузере: повторный вход быстрее и почти не тратит мобильный трафик
const FRESH = { items: 6e5, traders: 3e5, crafts: 36e5, barters: 36e5 };
const base = new Promise(done => {
  setTimeout(done, 1500);
  try { const r = indexedDB.open('journal', 1); r.onupgradeneeded = () => r.result.createObjectStore('d'); r.onsuccess = () => done(r.result); r.onerror = () => done(); } catch { done(); }
});
async function disk(k, v) {
  const b = await base; if (!b) return;
  return new Promise(done => { try { const s = b.transaction('d', v ? 'readwrite' : 'readonly').objectStore('d'), r = v ? s.put(v, k) : s.get(k); r.onsuccess = () => done(r.result); r.onerror = () => done(); } catch { done(); } });
}
function once(name, fn, force) {
  const k = mode + ':' + name, dk = '2:' + k;
  return cache[k] ??= (async () => {
    const old = await disk(dk);
    if (old && !force && Date.now() - old.t < (FRESH[name] || 216e5)) return old.d;
    try { const d = await fn(); disk(dk, { t: Date.now(), d }); return d; } catch (e) { if (old && !force) return old.d; throw e; }
  })().catch(e => { delete cache[k]; throw e; });
}
const pretty = s => (s || '').replace(/-/g, ' ');

const traders = () => once('traders', async () => {
  const [d, t] = await withLang('traders');
  return Object.fromEntries(Object.values(d).map(x => [x.id, { id: x.id, name: t(x.name), key: x.normalizedName, img: x.imageLink, reset: x.resetTime }]));
});

const items = force => once('items', async () => {
  const [[d, t], tr] = await Promise.all([withLang('items', false), traders()]);
  const out = {}, flea = d.fleaMarket || {};
  for (const x of Object.values(d.items)) {
    const nm = t(x.name), sn = t(x.shortName);
    const offer = o => ({ id: o.trader, name: tr[o.trader]?.name || '', p: o.priceRUB, raw: o.price, cur: o.currency, ll: o.minTraderLevel, q: o.taskUnlock || null });
    const it = {
      id: x.id, n: nm === x.name ? pretty(x.normalizedName) : nm, s: sn === x.shortName ? '' : sn, nn: x.normalizedName,
      icon: x.iconLink, low: x.lastLowPrice || 0, avg: x.avg24hPrice || 0, d48: x.changeLast48hPercent ?? null, offers: x.lastOfferCount || 0,
      upd: x.lastScan || x.updated, slots: (x.width || 1) * (x.height || 1), types: x.types || [], cats: x.handbookCategories || [], lvl: x.minLevelForFlea,
      buy: (x.buyFromTrader || []).map(offer).sort((a, b) => a.p - b.p),
      sell: (x.sellToTrader || []).map(offer).filter(o => o.p).sort((a, b) => b.p - a.p), wiki: x.wikiLink, base: x.basePrice
    };
    if (x.properties?.propertiesType === 'ItemPropertiesAmmo') it.ammo = x.properties;
    if (x.properties?.uses) it.uses = x.properties.uses;
    it.flea = it.low || it.avg;
    it.val = Math.max(it.flea, it.sell[0]?.p || 0);
    it.q = (it.n + ' ' + it.s + ' ' + pretty(it.nn)).toLowerCase();
    out[x.id] = it;
  }
  const rub = out['5449016a4bdc2d6f028b456f'];
  if (rub) Object.assign(rub, { flea: 1, val: 1, slots: 1 });
  const cats = Object.values(d.handbookCategories || {}).map(c => ({ id: c.id, name: t(c.name), parent: c.parent || null }));
  return { map: out, list: Object.values(out), cats, fleaLevel: flea.minPlayerLevel };
}, force);

const maps = () => once('maps', async () => {
  const [d, t] = await withLang('maps');
  const lc = d.lootContainers, skip = /tutorial|the-lab-dark/;
  const list = Object.values(d.maps).filter(m => !skip.test(m.normalizedName)).map(m => ({
    id: m.id, key: m.normalizedName, name: t(m.name), dur: m.raidDuration, players: m.players, access: m.accessKeys || [],
    locks: (m.locks || []).map(l => ({ key: l.key, type: l.lockType, power: l.needsPower, p: l.position })),
    boxes: (m.lootContainers || []).map(l => ({ k: lc[l.lootContainer]?.normalizedName, n: t(lc[l.lootContainer]?.name), p: l.position })),
    loose: (m.lootLoose || []).map(l => ({ i: l.items, p: l.position })),
    exits: (m.extracts || []).map(e => ({ n: t(e.name), f: e.faction, sw: (e.switches || []).length, p: e.position })),
    transits: (m.transits || []).map(e => ({ n: t(e.description), p: e.position })),
    bosses: (m.bosses || []).map(b => ({
      id: b.mob, ch: b.spawnChance, trig: b.spawnTrigger,
      esc: (b.escorts || []).map(e => ({ id: e.mob, a: e.amount })),
      loc: (b.spawnLocations || []).map(s => ({ n: /^(Bot)?Zone|^BotZone/.test(t(s.name)) ? '' : t(s.name), ch: s.chance, p: s.positions || [] }))
    }))
  }));
  const mobs = Object.fromEntries(Object.values(d.mobs).map(m => [m.id, { id: m.id, name: t(m.name), img: m.imagePortraitLink, hp: (m.health || []).reduce((s, h) => s + h.max, 0) }]));
  if (mobs.bossPovadyr) mobs.bossPovadyr.name = 'Поводырь';
  // Кого-то база ещё не перевела: служебные имена вида bossSomething не показываем как есть
  for (const m of Object.values(mobs)) if (/^(boss|follower)[A-Z]/.test(m.name)) m.name = m.name.replace(/^(boss|follower)/, '');
  return { list, mobs, byId: Object.fromEntries(list.map(m => [m.id, m])) };
});

const tasks = () => once('tasks', async () => {
  const [d, t] = await withLang('tasks');
  const qi = d.questItems || {};
  const list = Object.values(d.tasks).map(x => ({
    id: x.id, name: t(x.name), trader: x.trader, map: x.map || null, lvl: x.minPlayerLevel || 0, xp: x.experience, kappa: x.kappaRequired, lk: x.lightkeeperRequired,
    wiki: x.wikiLink, faction: x.factionName,
    req: (x.taskRequirements || []).map(r => ({ id: r.task, st: r.status || [] })),
    tl: (x.traderRequirements || []).filter(r => r.requirementType === 'level').map(r => ({ id: r.trader, v: r.value })),
    keys: (x.neededKeys || []).flatMap(k => k.keys),
    obj: (x.objectives || []).map(o => ({
      d: t(o.description), type: o.type, opt: o.optional, n: o.count || 1, fir: o.foundInRaid, items: o.items || o.useAny || [], marker: o.markerItem,
      maps: o.maps || [], keys: (o.requiredKeys || []), weapon: o.usingWeapon || [], wear: o.wearing || [], build: o.containsAll || [],
      qi: o.questItem && qi[o.questItem] ? t(qi[o.questItem].name) : '', exit: o.exitName ? t(o.exitName) : '',
      from: o.timeFromHour, to: o.timeUntilHour,
      pts: [...(o.zones || []).filter(z => z.position).map(z => ({ m: z.map, p: z.position })), ...(o.possibleLocations || []).flatMap(l => (l.positions || []).map(p => ({ m: l.map, p })))]
    })),
    rew: { items: x.finishRewards?.items || [], rep: x.finishRewards?.traderStanding || [], unlock: x.finishRewards?.offerUnlock || [] }
  }));
  return { list, byId: Object.fromEntries(list.map(x => [x.id, x])) };
});

const hideout = () => once('hideout', async () => {
  const [d, t] = await withLang('hideout');
  return Object.values(d).map(s => ({
    id: s.id, key: s.normalizedName, name: t(s.name), img: s.imageLink,
    lv: s.levels.map(l => ({
      n: l.level, time: l.constructionTime, desc: t(l.description),
      items: l.itemRequirements.map(r => ({ id: r.item, n: r.count, fir: r.attributes?.foundInRaid })),
      st: l.stationLevelRequirements.map(r => ({ id: r.station, n: r.level })),
      sk: l.skillRequirements.map(r => ({ n: t(r.skill), l: r.level })),
      tr: l.traderRequirements.map(r => ({ id: r.trader, n: r.value })),
      bonus: (l.bonuses || []).map(b => ({ n: t(b.name), v: b.value }))
    }))
  }));
});

const crafts = () => once('crafts', async () => (await raw(mode + '/crafts')).data);
const barters = () => once('barters', async () => (await raw(mode + '/barters')).data);
// Сведения о сезоне общие для всех режимов
const season = () => once('season', async () => {
  const [d, ru, en] = await Promise.all(['', '_ru', '_en'].map(x => raw('pvp-season/season' + x))), t = k => (ru.data[k] ?? en.data[k] ?? '').trim();
  const f = p => ({ id: p.id, n: t(p.name), d: t(p.description), pt: p.points || 0, ex: p.exclusiveToPerks || [], img: p.imageLink });
  return { id: d.data.id, name: t(d.data.name), end: d.data.end, common: d.data.perks.common.map(f), own: d.data.perks.personal.map(f) };
});
const status = async () => (await raw('status')).data;

// Настоящее изменение за 24 часа считается по истории цен предмета
const hist = {};
function history(id) {
  const k = mode + id, h = hist[k];
  if (h && Date.now() - h.t < 6e5) return h.p;
  const p = raw(mode + '/prices/' + id).then(r => (r.data || []).map(x => ({ t: +x.timestamp, avg: x.price, min: x.priceMin })).sort((a, b) => a.t - b.t));
  p.catch(() => delete hist[k]);
  hist[k] = { t: Date.now(), p };
  return p;
}
function change24(pts, now) {
  const last = pts.at(-1);
  if (!last || Date.now() - last.t > 2 * 864e5) return null;
  const goal = last.t - 864e5;
  const v = x => x.min || x.avg;
  let best = null;
  for (const x of pts) if (x !== last && (!best || Math.abs(x.t - goal) < Math.abs(best.t - goal))) best = x;
  if (!best || !v(best) || Math.abs(best.t - goal) > 6 * 36e5) return null;
  const to = now || v(last);
  return { from: v(best), to, pct: (to - v(best)) / v(best) * 100 };
}

window.DB = {
  store, season, traders, items, maps, tasks, hideout, crafts, barters, status, history, change24,
  get mode() { return mode; },
  setMode(m) { mode = m; store.set('tk_mode', m); },
  refreshItems() { delete cache[mode + ':items']; return items(true); }
};
})();
