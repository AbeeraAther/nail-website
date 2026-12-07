/* ==========================================================
   Landing page: scroll-played 3D hero + content lists
   ========================================================== */
(() => {
  const FRAME_COUNT = 96;
  const section = qs('#hero');
  const canvas = qs('#heroCanvas');
  const ctx = canvas.getContext('2d');
  const stages = qsa('.stage', section);
  const bar = qs('.hero-progress i', section);
  const count = qs('#heroCount');
  const loader = qs('.hero-loader span', section);

  let set = null;          // 'hero' or 'hero-m'
  let frames = [];
  let current = 0, target = 0, lastDrawn = -1;

  const pickSet = () => (innerWidth / innerHeight < .8 ? 'hero-m' : 'hero');
  const src = (folder, i) => `assets/frames/${folder}/f_${String(i + 1).padStart(3, '0')}.webp`;

  function load(folder) {
    set = folder; frames = new Array(FRAME_COUNT); lastDrawn = -1;
    let loaded = 0;
    // load the first frame first, then the rest from the outside in so scrubbing feels ready quickly
    const order = [0];
    for (let step = 16; step >= 1; step = Math.floor(step / 2)) for (let i = 0; i < FRAME_COUNT; i += step) if (!order.includes(i)) order.push(i);
    order.forEach((i) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        frames[i] = img; loaded++;
        loader.style.width = (loaded / FRAME_COUNT * 100) + '%';
        if (loaded === FRAME_COUNT) loader.style.opacity = 0;
        if (i === 0 || Math.round(current) === i) draw(true);
      };
      img.src = src(folder, i);
    });
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    if (pickSet() !== set) load(pickSet());
    draw(true);
  }

  function nearestFrame(i) {
    if (frames[i]) return frames[i];
    for (let d = 1; d < FRAME_COUNT; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; }
    return null;
  }

  function draw(force) {
    const i = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(current)));
    if (!force && i === lastDrawn) return;
    const img = nearestFrame(i); if (!img) return;
    lastDrawn = i;
    const cw = canvas.width, ch = canvas.height;
    // on wide screens, slide the nails to the right so the copy on the left stays readable
    const shift = (cw / ch > 1.15 && innerWidth > 900) ? .22 : 0;
    const scale = Math.max(cw * (1 + shift) / img.width, ch / img.height);
    const w = img.width * scale, h = img.height * scale;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#F5E7E1'; ctx.fillRect(0, 0, cw, ch);
    ctx.drawImage(img, cw * (.5 + shift / 2) - w / 2, (ch - h) / 2, w, h);
  }

  function progress() {
    const r = section.getBoundingClientRect();
    const total = section.offsetHeight - innerHeight;
    return Math.min(1, Math.max(0, -r.top / total));
  }

  function updateStages(p) {
    stages.forEach(el => {
      const a = +el.dataset.in, b = +el.dataset.out, fade = .07;
      let o = 0;
      if (p >= a && p <= b) o = Math.min(1, (p - a) / fade, (b - p) / fade);
      if (a === 0 && p < fade) o = 1;                 // first stage visible on load
      const y = (1 - o) * (p < a + fade ? 40 : -40);
      el.style.opacity = o;
      el.style.transform = `translateY(${y}px)`;
      el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
    });
    bar.style.transform = `scaleX(${p})`;
    count.textContent = `0${p < .31 ? 1 : p < .68 ? 2 : 3} / 03`;
  }

  function tick() {
    const p = progress();
    target = p * (FRAME_COUNT - 1);
    current += (target - current) * .18;           // smooth easing between frames
    if (Math.abs(target - current) < .01) current = target;
    draw(false);
    updateStages(p);
    requestAnimationFrame(tick);
  }

  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(tick);
})();

/* ---------- content ---------- */
document.addEventListener('DOMContentLoaded', () => {
  qs('#reviews').innerHTML = REVIEWS.map((r, i) => `
    <figure class="review reveal" data-delay="${i}">
      <blockquote>“${r.text}”</blockquote>
      <figcaption class="who">${r.name}<span>Wearing ${r.set}</span></figcaption>
    </figure>`).join('');

  qs('#igLink').href = BRAND.instagram;
  initOrbit(initQuickView());

  initReveal();
});


/* ---------- orbital gallery ---------- */
function initOrbit(quick) {
  const wrap = qs('#orbit'), ring = qs('#orbitRing');
  if (!wrap) return;
  const n = SETS.length, step = 360 / n;
  ring.innerHTML = SETS.map((s, i) => `
    <a class="orbit-item" href="shop.html?set=${s.id}" data-i="${i}" draggable="false"><img src="${s.img}" alt="${s.name}" loading="lazy" draggable="false"><span>${s.name}</span></a>`).join('');
  const items = [...ring.children];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let rot = 0, vel = 0, target = null, dragging = false, moved = 0, lastX = 0, hover = false, idleUntil = 0, front = -1, visible = false;
  const radius = () => Math.max(items[0].offsetWidth * 1.75, Math.min(innerWidth * .36, 560));
  let R = radius();
  addEventListener('resize', () => { R = radius(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '200px' }).observe(wrap);

  const norm = a => ((a % 360) + 540) % 360 - 180;   // -180..180
  const setCaption = i => {
    const s = SETS[i];
    qs('#orbitNum').textContent = `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    qs('#orbitName').textContent = s.name;
    qs('#orbitMeta').textContent = `${s.collection} · ${shapeLabel(s.shape)} · ${money(s.price)}`;
  };
  const goTo = i => { target = -i * step; const d = norm(target - rot); target = rot + d; idleUntil = performance.now() + 4000; };
  const frontIndex = () => ((Math.round(-rot / step) % n) + n) % n;
  const aimIndex = () => target === null ? frontIndex() : ((Math.round(-target / step) % n) + n) % n;

  const SPEED = 360 / 36;                         // one full revolution every 36 s
  let lastT = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, lastT ? (t - lastT) / 1000 : 0); lastT = t;
    if (!visible) return;
    if (!dragging) {
      if (target !== null) { rot += (target - rot) * .09; if (Math.abs(target - rot) < .05) { rot = target; target = null; } }
      else {
        rot += vel; vel *= .94;
        // keep revolving; slow down while hovered, resume full speed shortly after a drag or click
        if (Math.abs(vel) < .5 && !reduce && !qs('#quick.open')) rot -= SPEED * dt * (hover ? .35 : 1) * (t > idleUntil ? 1 : .25);
      }
    }
    ring.style.transform = `translateZ(${-R}px) rotateX(-8deg) rotateY(${rot}deg)`;
    items.forEach((el, i) => {
      const a = i * step;
      const rel = norm(a + rot) * Math.PI / 180;
      const c = (Math.cos(rel) + 1) / 2;            // 1 front, 0 back
      el.style.transform = `rotateY(${a}deg) translateZ(${R}px)`;
      el.style.opacity = (.25 + .75 * c * c).toFixed(3);
      el.style.zIndex = Math.round(c * 100);
    });
    const f = frontIndex();
    if (f !== front) { items[front]?.classList.remove('front'); items[f].classList.add('front'); front = f; setCaption(f); }
  }
  requestAnimationFrame(frame);

  wrap.addEventListener('pointerenter', () => { hover = true; });
  wrap.addEventListener('pointerleave', () => { hover = false; });
  let downItem = null;
  const select = i => { if (i !== frontIndex()) goTo(i); quick.open(SETS[i].id); };
  wrap.addEventListener('pointerdown', e => {
    downItem = e.target.closest('.orbit-item');
    dragging = true; moved = 0; lastX = e.clientX; vel = 0; target = null;
    wrap.classList.add('dragging'); wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
    const d = dx * .25; rot += d; vel = Math.max(-6, Math.min(6, d));
  });
  const end = () => {
    if (!dragging) return;
    dragging = false; wrap.classList.remove('dragging'); idleUntil = performance.now() + 3000;
    if (moved <= 6 && downItem) { vel = 0; select(+downItem.dataset.i); }
    else if (Math.abs(vel) < .4) goTo(frontIndex());
    downItem = null;
  };
  wrap.addEventListener('pointerup', end);
  wrap.addEventListener('pointercancel', end);
  // taps are handled on pointerup (pointer capture retargets clicks); here we only
  // stop the link from navigating and support Enter on a focused card
  ring.addEventListener('click', e => {
    const a = e.target.closest('.orbit-item'); if (!a) return;
    e.preventDefault();
    if (e.detail === 0) select(+a.dataset.i);
  });
  qs('#orbitPrev').onclick = () => goTo((aimIndex() - 1 + n) % n);
  qs('#orbitNext').onclick = () => goTo((aimIndex() + 1) % n);
  wrap.tabIndex = 0;
  wrap.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); qs('#orbitPrev').click(); }
    if (e.key === 'ArrowRight') { e.preventDefault(); qs('#orbitNext').click(); }
    if (e.key === 'Enter' && e.target === wrap) { e.preventDefault(); select(frontIndex()); }
  });
}
