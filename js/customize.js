/* ==========================================================
   Nail studio: the customizer
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  const FINGER = [.74, .88, .96, .9, 1.1, 1.1, .9, .96, .88, .74]; // left pinky→thumb, right thumb→pinky
  const RES = 3;
  const BRUSH = [{ id: 's', w: .08, d: 6 }, { id: 'm', w: .15, d: 10 }, { id: 'l', w: .26, d: 15 }];
  const ICON = {
    fill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 11l7-7 7 7-7 7z"/><path d="M19 14s2 2.5 2 4a2 2 0 0 1-4 0c0-1.5 2-4 2-4z" fill="currentColor"/></svg>',
    brush: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 4l6 6-8 8-3-3z"/><path d="M9 15c-2 0-4 1.5-4 4 0 .6-.5 1-1 1 2 1.5 6 1 7-2"/></svg>',
    french: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 21V9a5 5 0 0 1 10 0v12z"/><path d="M7 9.5c2 1.5 8 1.5 10 0" /><path d="M7 9a5 5 0 0 1 10 0c-2 1.5-8 1.5-10 0z" fill="currentColor"/></svg>',
    ombre: '<svg viewBox="0 0 24 24"><defs><linearGradient id="og" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="M7 21V9a5 5 0 0 1 10 0v12z" fill="url(#og)" stroke="currentColor" stroke-width="1.6"/></svg>',
    charm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 20L19 6M6 21L20 8"/><circle cx="20.5" cy="5" r="2" fill="currentColor"/></svg>',
    eraser: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 4l5 5-9 9H6l-3-3z"/><path d="M9 10l5 5M11 18h9"/></svg>',
  };
  const TOOLS = [
    { id: 'fill', label: 'Paint' }, { id: 'brush', label: 'Brush' }, { id: 'french', label: 'French' },
    { id: 'ombre', label: 'Ombré' }, { id: 'charm', label: 'Charm' }, { id: 'eraser', label: 'Eraser' },
  ];

  const allColors = COLORS.flatMap(g => g.items);
  const colorName = (hex) => (allColors.find(c => c[1].toLowerCase() === (hex || '').toLowerCase()) || ['custom'])[0];

  /* ---------- state ---------- */
  const ui = { tool: 'fill', color: '#E4475B', charm: 'pearl', brush: 'm', selected: 4, applyAll: true };
  let design;
  const history = [];

  function presetDesign(p) {
    const d = { shape: p.shape, length: p.length, nails: [] };
    const apply = (n, o) => {
      if (!o) return;
      ['b', 'o', 'f', 'fin'].forEach(k => { if (k in o) n[k] = o[k]; });
      if (o.c) n.c = o.c.map(([t, u, v, s, col]) => ({ t, u, v, s, col: col || null, r: 0 }));
    };
    for (let i = 0; i < 10; i++) { const n = NailArt.blankNail(); apply(n, p.all); apply(n, p.accents && p.accents[i]); d.nails.push(n); }
    return d;
  }
  const blankDesign = () => ({ shape: 'almond', length: 'medium', nails: Array.from({ length: 10 }, NailArt.blankNail) });

  const params = new URLSearchParams(location.search);
  const fromSet = params.get('from') && findSet(params.get('from'));
  design = fromSet ? presetDesign(fromSet.preset) : (Store.get('design') || blankDesign());
  if (!design.nails || design.nails.length !== 10) design = blankDesign();

  /* ---------- build UI ---------- */
  const rowL = qs('#rowL'), rowR = qs('#rowR');
  const canvases = FINGER.map((f, i) => {
    const c = document.createElement('canvas');
    c.width = NailArt.NW * RES; c.height = NailArt.NH * RES;
    c.style.setProperty('--f', f);
    c.dataset.i = i;
    c.setAttribute('role', 'button');
    c.setAttribute('aria-label', `${i < 5 ? 'Left' : 'Right'} hand, ${['pinky', 'ring', 'middle', 'index', 'thumb', 'thumb', 'index', 'middle', 'ring', 'pinky'][i]} nail`);
    (i < 5 ? rowL : rowR).append(c);
    return c;
  });

  // shapes & lengths
  const chipRow = (el, items, key) => {
    el.innerHTML = items.map(s => `<button class="chip ${design[key] === s.id ? 'active' : ''}" role="radio" aria-checked="${design[key] === s.id}" data-v="${s.id}">${s.label}</button>`).join('');
    el.onclick = (e) => {
      const b = e.target.closest('.chip'); if (!b || design[key] === b.dataset.v) return;
      commit(); design[key] = b.dataset.v;
      el.querySelectorAll('.chip').forEach(c => { c.classList.toggle('active', c === b); c.setAttribute('aria-checked', c === b); });
      renderAll(true); Sound.play('pop');
    };
  };
  chipRow(qs('#shapes'), SHAPES, 'shape');
  chipRow(qs('#lengths'), LENGTHS, 'length');

  // polish shelf
  qs('#shelf').innerHTML = COLORS.map(g => `
    <div class="shelf-group"><h3>${g.group}</h3><div class="shelf-row">
      ${g.items.map(([n, h]) => `<button class="bottle" style="--c:${h}" data-c="${h}" title="${n}" aria-label="${n}"><span class="cap"></span><span class="glass"></span></button>`).join('')}
    </div></div>`).join('') + '<p class="shade-name" id="shadeName"></p>';
  qs('#shelf').onclick = (e) => {
    const b = e.target.closest('.bottle'); if (!b) return;
    ui.color = b.dataset.c;
    if (ui.tool === 'charm' || ui.tool === 'eraser') setTool('fill');
    syncUI(); Sound.play('tick');
  };

  // tools
  qs('#tools').innerHTML = TOOLS.map(t => `<button class="tool" data-t="${t.id}" aria-pressed="false">${ICON[t.id]}<span>${t.label}</span></button>`).join('');
  qs('#tools').onclick = (e) => { const b = e.target.closest('.tool'); if (b) { setTool(b.dataset.t); Sound.play('tick'); } };
  qs('#brushSizes').innerHTML = BRUSH.map(b => `<button data-b="${b.id}" aria-label="Brush size ${b.id}"><i style="width:${b.d}px;height:${b.d}px"></i></button>`).join('');
  qs('#brushSizes').onclick = (e) => { const b = e.target.closest('button'); if (b) { ui.brush = b.dataset.b; setTool('brush'); } };

  // finishes
  qs('#finishes').innerHTML = FINISHES.map(f => `<button class="chip" data-f="${f.id}">${f.label}${f.premium ? ' +$' + PRICING.premiumFinish : ''}</button>`).join('');
  qs('#finishes').onclick = (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    commit();
    targets().forEach(i => { design.nails[i].fin = b.dataset.f; });
    renderAll(); Sound.play('pop');
  };

  // charms
  qs('#charms').innerHTML = CHARMS.map(c => `<button class="charm" data-ch="${c.id}"><span class="pot"><img src="${NailArt.charmIcon(c.id)}" alt=""></span><span>${c.label}</span></button>`).join('');
  qs('#charms').onclick = (e) => { const b = e.target.closest('.charm'); if (b) { ui.charm = b.dataset.ch; setTool('charm'); Sound.play('tick'); } };

  qs('#applyAll').checked = ui.applyAll;
  qs('#applyAll').onchange = (e) => { ui.applyAll = e.target.checked; syncUI(); };

  function setTool(t) { ui.tool = t; syncUI(); }
  const targets = () => ui.applyAll ? [...Array(10).keys()] : [ui.selected];

  function syncUI() {
    qsa('.tool').forEach(b => { const on = b.dataset.t === ui.tool; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
    qsa('.bottle').forEach(b => b.classList.toggle('active', b.dataset.c === ui.color));
    qsa('.charm').forEach(b => b.classList.toggle('active', ui.tool === 'charm' && b.dataset.ch === ui.charm));
    qsa('#brushSizes button').forEach(b => b.classList.toggle('active', b.dataset.b === ui.brush));
    qs('#brushSizes').classList.toggle('hidden', ui.tool !== 'brush');
    qs('#shadeName').textContent = colorName(ui.color);
    const shade = `<em>${colorName(ui.color)}</em>`, charm = (CHARMS.find(c => c.id === ui.charm) || {}).label;
    const hints = {
      fill: ui.applyAll ? `Tap any nail to paint all 10 in ${shade}.` : `Tap a nail to paint it ${shade}.`,
      brush: `Draw on any nail in ${shade}: lines, dots, hearts, initials.`,
      french: `Tap a nail for a French tip in ${shade}.`,
      ombre: `Tap a nail to melt ${shade} into the tip.`,
      charm: `Tap a nail to place ${(charm || '').toLowerCase()} with the tweezers.`,
      eraser: 'Tap a charm or brush stroke to remove it.',
    };
    qs('#hint').innerHTML = hints[ui.tool];
    updateCursor();
  }

  /* ---------- rendering ---------- */
  function renderNail(i) { NailArt.render(canvases[i], design.nails[i], design, i, { selected: !ui.applyAll && i === ui.selected }); }
  function renderAll(pop) {
    canvases.forEach((c, i) => {
      renderNail(i);
      if (pop) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
    });
    updatePrice(); save();
  }

  /* ---------- history ---------- */
  function commit() { history.push(JSON.stringify(design)); if (history.length > 60) history.shift(); }
  qs('#undo').onclick = () => {
    if (!history.length) return toast('Nothing to undo');
    design = JSON.parse(history.pop());
    qsa('#shapes .chip').forEach(c => c.classList.toggle('active', c.dataset.v === design.shape));
    qsa('#lengths .chip').forEach(c => c.classList.toggle('active', c.dataset.v === design.length));
    renderAll();
  };
  qs('#clearNail').onclick = () => { commit(); design.nails[ui.selected] = NailArt.blankNail(); renderAll(); toast('Nail cleared'); };
  qs('#reset').onclick = () => {
    if (!confirm('Start over with a blank set? You can still undo.')) return;
    commit(); const { shape, length } = design; design = blankDesign(); design.shape = shape; design.length = length; renderAll(true);
  };

  let saveT;
  function save() { clearTimeout(saveT); saveT = setTimeout(() => Store.set('design', design), 300); }

  /* ---------- pricing ---------- */
  function breakdown() {
    const n = design.nails, P = PRICING;
    const items = [['10 hand-finished nails', P.base]];
    const colors = new Set();
    n.forEach(x => {
      if (x.b && x.b !== NailArt.BLANK) colors.add(x.b.toLowerCase());
      if (x.o) colors.add(x.o.toLowerCase()); if (x.f) colors.add(x.f.toLowerCase());
      x.s.forEach(s => colors.add(s.c.toLowerCase()));
    });
    if (colors.size > 1) items.push([`${colors.size - 1} extra shade${colors.size > 2 ? 's' : ''}`, (colors.size - 1) * P.extraColor]);
    if (n.some(x => x.f)) items.push(['French tips', P.french]);
    if (n.some(x => x.o)) items.push(['Ombré', P.ombre]);
    if (n.some(x => x.s.length)) items.push(['Hand-painted art', P.art]);
    const prem = [...new Set(n.map(x => x.fin))].filter(f => (FINISHES.find(F => F.id === f) || {}).premium);
    prem.forEach(f => items.push([`${FINISHES.find(F => F.id === f).label} finish`, P.premiumFinish]));
    const charms = n.reduce((a, x) => a + x.c.length, 0);
    if (charms) items.push([`${charms} charm${charms > 1 ? 's' : ''}`, charms * P.charm]);
    if (P.length[design.length]) items.push([`${lengthLabel(design.length)} length`, P.length[design.length]]);
    return { items, total: items.reduce((a, i) => a + i[1], 0) };
  }
  let lastTotal = null;
  function updatePrice() {
    const { items, total } = breakdown();
    const el = qs('#price');
    el.textContent = money(total);
    if (lastTotal !== null && lastTotal !== total) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    lastTotal = total;
    qs('#breakdown').innerHTML = items.map(([l, v]) => `<li><span>${l}</span><span>${money(v)}</span></li>`).join('') +
      `<li class="total"><span>Total</span><span>${money(total)}</span></li>`;
  }

  /* ---------- painting ---------- */
  let drawing = null;
  canvases.forEach((c, i) => {
    c.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const prevSel = ui.selected; ui.selected = i;
      const [u, v] = NailArt.toUV(c, e.clientX, e.clientY, design);
      const n = design.nails[i];
      switch (ui.tool) {
        case 'fill':
          commit(); targets().forEach(t => { design.nails[t].b = ui.color; }); Sound.play('pop'); break;
        case 'french':
          commit(); targets().forEach(t => { design.nails[t].f = (design.nails[t].f === ui.color && t === i) ? null : ui.color; }); Sound.play('pop'); break;
        case 'ombre':
          commit(); targets().forEach(t => { design.nails[t].o = (design.nails[t].o === ui.color && t === i) ? null : ui.color; }); Sound.play('pop'); break;
        case 'brush': {
          commit();
          const st = { c: ui.color, w: BRUSH.find(b => b.id === ui.brush).w, p: [[+u.toFixed(3), +v.toFixed(3)]] };
          n.s.push(st); drawing = { i, st };
          c.setPointerCapture(e.pointerId);
          break;
        }
        case 'charm': {
          if (u < -.05 || u > 1.05 || v < -.05 || v > 1.05) return;
          commit();
          const ch = CHARMS.find(x => x.id === ui.charm);
          n.c.push({ t: ch.id, u: +u.toFixed(3), v: +v.toFixed(3), s: ch.size, r: +((Math.random() - .5) * .6).toFixed(2), col: null });
          Sound.play('tick');
          break;
        }
        case 'eraser': {
          let best = null, bd = .2;
          n.c.forEach((ch, k) => { const d = Math.hypot(ch.u - u, (ch.v - v) * 1.6); if (d < Math.max(bd, ch.s * .9) &&(!best || d < best.d)) best = { type: 'c', k, d }; });
          if (!best) n.s.forEach((st, k) => st.p.forEach(p => { const d = Math.hypot(p[0] - u, (p[1] - v) * 1.6); if (d < st.w + .06 && (!best || d < best.d)) best = { type: 's', k, d }; }));
          if (best) { commit(); (best.type === 'c' ? n.c : n.s).splice(best.k, 1); Sound.play('pop'); }
          else if (n.f || n.o) { commit(); n.f = null; n.o = null; }
          break;
        }
      }
      if (ui.applyAll && ['fill', 'french', 'ombre'].includes(ui.tool)) renderAll();
      else { renderNail(i); if (prevSel !== i && !ui.applyAll) renderNail(prevSel); updatePrice(); save(); }
      c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
    });
    c.addEventListener('pointermove', (e) => {
      if (!drawing || drawing.i !== i) return;
      const [u, v] = NailArt.toUV(c, e.clientX, e.clientY, design);
      const last = drawing.st.p[drawing.st.p.length - 1];
      if (Math.hypot(u - last[0], v - last[1]) > .012) { drawing.st.p.push([+u.toFixed(3), +v.toFixed(3)]); renderNail(i); }
    });
    const end = () => { if (drawing) { drawing = null; updatePrice(); save(); } };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  });

  /* ---------- custom cursor: brush / tweezers ---------- */
  const cursor = qs('#cursor'), tray = qs('#tray');
  let iconCache = {};
  function updateCursor() {
    let svg;
    if (ui.tool === 'charm') {
      const icon = iconCache[ui.charm] || (iconCache[ui.charm] = NailArt.charmIcon(ui.charm, 64));
      svg = `<svg viewBox="0 0 120 120"><defs><linearGradient id="tz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0CC"/><stop offset=".5" stop-color="#C9A27A"/><stop offset="1" stop-color="#8A6238"/></linearGradient></defs>
        <g transform="rotate(-42 8 112)"><path d="M14 109 L128 99 L128 104 L16 112 Z" fill="url(#tz)"/><path d="M14 115 L128 125 L128 120 L16 112 Z" fill="url(#tz)"/><rect x="118" y="97" width="14" height="30" rx="3" fill="#A67C52"/></g>
        <image href="${icon}" x="-6" y="98" width="28" height="28"/></svg>`;
    } else if (ui.tool === 'eraser') {
      svg = `<svg viewBox="0 0 120 120"><g transform="rotate(-42 8 112)"><rect x="8" y="102" width="34" height="20" rx="5" fill="#F2B8C6"/><rect x="40" y="102" width="56" height="20" rx="4" fill="#3B2A25"/><rect x="40" y="102" width="10" height="20" fill="#C9A27A"/></g></svg>`;
    } else {
      svg = `<svg viewBox="0 0 120 120"><defs><linearGradient id="fr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0CC"/><stop offset=".5" stop-color="#C9A27A"/><stop offset="1" stop-color="#8A6238"/></linearGradient></defs>
        <g transform="rotate(-42 8 112)"><path d="M8 112 Q 20 104 38 105 L38 119 Q 20 120 8 112 Z" fill="${ui.color}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>
        <rect x="38" y="104" width="18" height="16" rx="2" fill="url(#fr)"/><path d="M56 105 L148 108 Q153 112 148 116 L56 119 Z" fill="#2E211D"/></g></svg>`;
    }
    cursor.innerHTML = svg;
  }
  tray.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    cursor.style.transform = `translate(${e.clientX - 8}px, ${e.clientY - 112}px)`;
    cursor.classList.add('show'); tray.classList.add('cursor-on');
  });
  tray.addEventListener('pointerleave', () => { cursor.classList.remove('show'); tray.classList.remove('cursor-on'); });

  /* ---------- export image ---------- */
  async function exportImage(scale = 1, type = 'image/png') {
    try { await document.fonts.ready; } catch { }
    const W = 1400 * scale, H = 820 * scale, base = 122 * scale, gap = 38 * scale;
    const out = document.createElement('canvas'); out.width = W; out.height = H;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#FBF3EE'; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(142,15,43,.5)'; ctx.lineWidth = 3 * scale; ctx.strokeRect(24 * scale, 24 * scale, W - 48 * scale, H - 48 * scale);
    ctx.fillStyle = '#8E0F2B'; ctx.font = `500 ${56 * scale}px "Bodoni Moda", Georgia, serif`; ctx.textAlign = 'center';
    ctx.fillText('Nailed It', W / 2, 100 * scale);
    ctx.fillStyle = '#2A0D14'; ctx.font = `600 ${17 * scale}px "Hanken Grotesk", sans-serif`;
    ctx.fillText(`CUSTOM SET  ·  ${shapeLabel(design.shape).toUpperCase()}  ·  ${lengthLabel(design.length).toUpperCase()}  ·  ${money(breakdown().total)}`, W / 2, 140 * scale);
    const tmp = document.createElement('canvas'); tmp.width = NailArt.NW * 3; tmp.height = NailArt.NH * 3;
    [[0, 5, 472], [5, 10, 790]].forEach(([a, b, baseline]) => {
      const ws = FINGER.slice(a, b).map(f => f * base);
      let x = (W - ws.reduce((s, w) => s + w, 0) - gap * 4) / 2;
      for (let i = a; i < b; i++) {
        NailArt.render(tmp, design.nails[i], design, i);
        const w = FINGER[i] * base, h = w * 2;
        ctx.drawImage(tmp, x, baseline * scale - h, w, h);
        x += w + gap;
      }
    });
    return out.toDataURL(type, .88);
  }
  const download = (url, name) => { const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); };
  qs('#save').onclick = async () => { download(await exportImage(1), 'nailed-it-my-design.png'); toast('Design saved to your downloads'); };
  qs('#share').onclick = async () => {
    const url = await exportImage(1);
    try {
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], 'nailed-it-design.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: 'My Nailed It design', text: 'Look at the nail set I designed!' });
        return;
      }
    } catch (err) { if (err && err.name === 'AbortError') return; }
    download(url, 'nailed-it-my-design.png'); toast('Image saved. Share it anywhere!');
  };
  const soundBtn = qs('#sound');
  const syncSound = () => { soundBtn.textContent = Sound.on ? 'Sound on' : 'Sound off'; soundBtn.setAttribute('aria-pressed', Sound.on); };
  soundBtn.onclick = () => { Sound.toggle(); syncSound(); }; syncSound();

  /* ---------- box my set ---------- */
  const modal = qs('#boxModal');
  let boxedImage = null;
  qs('#boxBtn').onclick = async () => {
    const touched = design.nails.some(n => n.b !== NailArt.BLANK || n.o || n.f || n.s.length || n.c.length);
    if (!touched) { toast('Paint at least one nail first'); return; }
    boxedImage = await exportImage(.6, 'image/jpeg');
    qs('#boxImg').src = boxedImage;
    qs('#boxPrice').textContent = money(breakdown().total);
    modal.classList.add('open'); document.body.style.overflow = 'hidden';
    setTimeout(() => Sound.play('chime'), 2200);
  };
  const closeBox = () => { modal.classList.remove('open'); document.body.style.overflow = ''; };
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeBox(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeBox(); });
  qs('#toBooking').onclick = () => {
    const { items, total } = breakdown();
    const ok = Store.set('order', {
      type: 'custom', name: fromSet ? `Custom ${fromSet.name}` : 'Custom design', price: total, image: boxedImage,
      shape: design.shape, length: design.length, size: 'M', breakdown: items, design,
    });
    if (!ok) { toast('Your browser storage is full. Try saving the image instead.'); return; }
    location.href = 'book.html';
  };

  /* ---------- mobile tabs ---------- */
  const tabs = qsa('.mobile-tabs button');
  const showTab = (id) => {
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === id));
    ['panelColors', 'panelCharms'].forEach(p => qs('#' + p).classList.toggle('hidden-m', p !== id));
  };
  tabs.forEach(t => t.onclick = () => showTab(t.dataset.tab));
  showTab('panelColors');

  if (fromSet) toast(`Loaded ${fromSet.name}. Make it yours!`);
  syncUI();
  renderAll(true);
});
