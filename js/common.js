/* ==========================================================
   Nailed It: shared header, footer and small helpers
   ========================================================== */
const logoHTML = () => `<a href="index.html" class="logo" aria-label="${BRAND.name} home">Nailed <i>It</i></a>`;

function renderChrome() {
  const page = document.body.dataset.page || '';
  const link = (href, label, id) => `<a href="${href}" class="${page === id ? 'active' : ''}">${label}</a>`;
  const nav = document.createElement('header');
  nav.className = 'nav' + (document.body.dataset.nav === 'solid' ? ' solid' : '');
  nav.innerHTML = `
    <div class="container">
      ${logoHTML()}
      <nav class="nav-links" aria-label="Main">
        ${link('shop.html', 'Shop', 'shop')}
        ${link('customize.html', 'Design yours', 'customize')}
        ${link('index.html#studio', 'The studio', 'home')}
        ${link('book.html', 'Book', 'book')}
      </nav>
      <div class="nav-cta">
        <a href="book.html" class="btn btn-primary btn-sm">Book a set</a>
        <button class="menu-btn" aria-expanded="false">Menu</button>
      </div>
    </div>`;
  document.body.prepend(nav);
  const menuBtn = nav.querySelector('.menu-btn');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.textContent = open ? 'Close' : 'Menu'; menuBtn.setAttribute('aria-expanded', open);
  });
  nav.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menuBtn.textContent = 'Menu'; }));
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  if (document.body.dataset.footer !== 'none') {
    const f = document.createElement('footer');
    f.className = 'footer';
    f.innerHTML = `
      <div class="container">
        <div class="big">Nailed <i>It</i></div>
        <div class="grid">
          <div><h4>The studio</h4><p style="max-width:300px">Press-on nails painted by hand in small batches, sized to you and made to wear more than once.</p></div>
          <div><h4>Shop</h4><a href="shop.html">All sets</a><a href="customize.html">Design your own</a><a href="book.html#sizing">Size guide</a></div>
          <div><h4>Contact</h4>
            <a href="https://wa.me/${BRAND.whatsapp}" target="_blank" rel="noopener">WhatsApp ${BRAND.whatsappDisplay}</a>
            <a href="mailto:${BRAND.email}">${BRAND.email}</a>
          </div>
          <div><h4>Follow</h4>
            <a href="${BRAND.instagram}" target="_blank" rel="noopener">Instagram</a>
            <a href="${BRAND.tiktok}" target="_blank" rel="noopener">TikTok</a>
          </div>
        </div>
        <div class="small"><span>&copy; ${new Date().getFullYear()} ${BRAND.name}</span><span>Hand-painted press-on nails</span></div>
      </div>`;
    document.body.append(f);
  }
}

/* reveal-on-scroll */
function initReveal(root = document) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  root.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));
}

/* hover tilt removed for a calmer, editorial feel; kept as a no-op so pages can still call it */
function initTilt() {}

function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
}

/* storage: the order being built travels between pages */
const Store = {
  get(k, d = null) { try { return JSON.parse(localStorage.getItem('ni_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('ni_' + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { localStorage.removeItem('ni_' + k); },
};

/* tiny synthesized sounds: no audio files needed */
const Sound = {
  ctx: null,
  on: Store.get('sound', true),
  play(type = 'tick') {
    if (!this.on) return;
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      const c = this.ctx, now = c.currentTime;
      const notes = type === 'chime' ? [1318, 1760, 2093, 2637] : type === 'pop' ? [880] : [1600];
      notes.forEach((f, i) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = f;
        const t0 = now + i * .07;
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(type === 'tick' ? .05 : .08, t0 + .01);
        g.gain.exponentialRampToValueAtTime(.0001, t0 + (type === 'chime' ? .6 : .12));
        o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + .7);
      });
    } catch { /* audio not available */ }
  },
  toggle() { this.on = !this.on; Store.set('sound', this.on); return this.on; },
};

const findSet = (id) => SETS.find(s => s.id === id);
const shapeLabel = (id) => (SHAPES.find(s => s.id === id) || {}).label || id;
const lengthLabel = (id) => (LENGTHS.find(s => s.id === id) || {}).label || id;

function setCardHTML(s, i = 0) {
  return `
    <article class="set-card reveal" data-delay="${i % 4}" data-id="${s.id}" tabindex="0" aria-label="${s.name}, ${money(s.price)}">
      ${s.tag ? `<span class="badge">${s.tag}</span>` : ''}
      <div class="img"><img src="${s.img}" alt="${s.name} press-on nail set" loading="lazy"></div>
      <div class="body">
        <div><h3>${s.name}</h3><div class="meta">${shapeLabel(s.shape)} · ${s.collection}</div></div>
        <div class="price">${money(s.price)}</div>
      </div>
    </article>`;
}
/* ---------- quick view (set details), used on home and shop ---------- */
function initQuickView() {
  const modal = qs('#quick');
  if (!modal) return { open() {} };
  let active = null, lastFocus = null;
  function open(id) {
    active = findSet(id); if (!active) return;
    lastFocus = document.activeElement;
    qs('#qvImg').src = active.img; qs('#qvImg').alt = active.name + ' press-on nail set';
    qs('#qvName').textContent = active.name;
    qs('#qvCollection').textContent = active.collection + ' collection';
    qs('#qvPrice').textContent = money(active.price);
    qs('#qvDesc').textContent = active.desc;
    qs('#qvShape').textContent = shapeLabel(active.shape);
    qs('#qvLength').textContent = lengthLabel(active.length);
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    history.replaceState(null, '', `?set=${id}${location.hash}`);
    qs('.close', modal).focus();
  }
  function close() {
    modal.classList.remove('open'); document.body.style.overflow = '';
    history.replaceState(null, '', location.pathname + location.hash);
    lastFocus?.focus?.({ preventScroll: true });
  }
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
  qs('#qvBook').onclick = () => {
    Store.set('order', { type: 'set', setId: active.id, name: active.name, price: active.price, image: active.img,
      shape: active.shape, length: active.length, size: qs('#qvSize').value });
    location.href = 'book.html';
  };
  qs('#qvCustom').onclick = () => { location.href = `customize.html?from=${active.id}`; };
  const pre = new URLSearchParams(location.search).get('set');
  if (pre && findSet(pre)) open(pre);
  return { open, close };
}

const qs = (s, r = document) => r.querySelector(s);
const qsa = (s, r = document) => [...r.querySelectorAll(s)];

document.addEventListener('DOMContentLoaded', () => {
  renderChrome();
  initReveal();
  initTilt();
});
