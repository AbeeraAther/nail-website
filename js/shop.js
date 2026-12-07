/* ==========================================================
   Shop page: filters, grid and quick view
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const state = { collection: 'All', shape: 'All', sort: 'featured' };
  const hash = decodeURIComponent(location.hash.slice(1));
  if (COLLECTIONS.includes(hash)) state.collection = hash;

  const shapesInUse = SHAPES.filter(s => SETS.some(x => x.shape === s.id));
  const chips = (el, values, key, labelFn = v => v) => {
    el.innerHTML = ['All', ...values].map(v => `<button class="chip ${state[key] === v ? 'active' : ''}" data-v="${v}">${v === 'All' ? 'All' : labelFn(v)}</button>`).join('');
    el.onclick = (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      state[key] = b.dataset.v;
      el.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === b));
      render();
    };
  };
  chips(qs('#fCollection'), COLLECTIONS, 'collection');
  chips(qs('#fShape'), shapesInUse.map(s => s.id), 'shape', shapeLabel);
  qs('#sort').onchange = (e) => { state.sort = e.target.value; render(); };

  function render() {
    let list = SETS.filter(s => (state.collection === 'All' || s.collection === state.collection) && (state.shape === 'All' || s.shape === state.shape));
    if (state.sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (state.sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    qs('#count').textContent = `${list.length} ${list.length === 1 ? 'set' : 'sets'}`;
    const grid = qs('#grid');
    grid.innerHTML = list.length ? list.map((s, i) => setCardHTML(s, i).replace('reveal', '')).join('')
      : `<div class="empty"><h3>No sets match, yet.</h3><p class="muted">Try another filter, or <a href="customize.html" class="text-link">design your own</a>.</p></div>`;
    grid.querySelectorAll('.set-card').forEach((c, i) => c.style.animationDelay = (i * 60) + 'ms');
    initTilt(grid);
  }
  render();

  /* quick view */
  const { open } = initQuickView();
  qs('#grid').addEventListener('click', (e) => { const c = e.target.closest('.set-card'); if (c) open(c.dataset.id); });
  qs('#grid').addEventListener('keydown', (e) => { const c = e.target.closest('.set-card'); if (c && e.key === 'Enter') open(c.dataset.id); });
});
