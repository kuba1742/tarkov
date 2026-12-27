/* Защита от простого копирования: чужие домены, вставка в рамку, выделение и сохранение.
   Схемы карт в папке maps распространяются по CC BY-NC-SA 4.0, на них эти ограничения не накладываются. */
(() => {
  const HOME = 'https://kuba1742.github.io/tarkov/', OK = ['kuba1742.github.io', 'localhost', '127.0.0.1'];
  if (location.protocol !== 'file:' && !OK.includes(location.hostname) || self !== top) {
    addEventListener('DOMContentLoaded', () => { document.body.innerHTML = '<div class="wrap"><h1>Это копия сайта</h1><p>Настоящий сайт с актуальными данными: <a target="_top" href="' + HOME + '">' + HOME + '</a></p></div>'; });
    window.STOP = true; return;
  }
  const free = e => e.target.closest?.('a,input,select,textarea,footer');
  for (const n of ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart']) document.addEventListener(n, e => { if (!free(e)) e.preventDefault(); });
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && ['KeyS', 'KeyU'].includes(e.code)) e.preventDefault(); });
})();
