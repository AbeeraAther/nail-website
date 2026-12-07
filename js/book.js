/* ==========================================================
   Booking page
   ========================================================== */
document.addEventListener('DOMContentLoaded', () => {
  let order = Store.get('order');
  const SIZES = [['XS', 'XS'], ['S', 'S'], ['M', 'M'], ['L', 'L'], ['Custom', 'My own sizes'], ['Kit', 'Send me a sizing kit']];

  /* ---------- no order yet: pick a set ---------- */
  if (!order) {
    qs('#pick').hidden = false;
    const g = qs('#pickGrid');
    g.innerHTML = SETS.map(setCardHTML).join('');
    initReveal(g); initTilt(g);
    g.addEventListener('click', (e) => {
      const c = e.target.closest('.set-card'); if (!c) return;
      const s = findSet(c.dataset.id);
      order = { type: 'set', setId: s.id, name: s.name, price: s.price, image: s.img, shape: s.shape, length: s.length, size: 'M' };
      Store.set('order', order);
      qs('#pick').hidden = true; start();
      scrollTo({ top: 0, behavior: 'smooth' });
    });
    return;
  }
  start();

  function start() {
    qs('#bookGrid').hidden = false;

    // sizes
    qs('#sizes').innerHTML = SIZES.map(([v, l]) => `<label><input type="radio" name="size" value="${v}" ${(order.size || 'M') === v ? 'checked' : ''}><span>${l}</span></label>`).join('');
    const syncSize = () => { qs('#customSizes').hidden = qs('input[name=size]:checked').value !== 'Custom'; };
    qs('#sizes').addEventListener('change', syncSize); syncSize();

    // shipping
    qs('#shipping').innerHTML = SHIPPING.map((s, i) => {
      const free = s.freeOver && order.price >= s.freeOver;
      return `<label><input type="radio" name="ship" value="${s.id}" ${i === 0 ? 'checked' : ''}>
        <div><b>${s.label}</b><small>${s.note}${s.freeOver ? ` · free over ${money(s.freeOver)}` : ''}</small></div>
        <span class="sp">${free ? 'Free' : money(s.price)}</span></label>`;
    }).join('');
    qs('#shipping').addEventListener('change', renderSummary);

    // summary
    qs('#sumImg').src = order.image; qs('#sumImg').alt = order.name;
    qs('#sumType').textContent = order.type === 'custom' ? 'Your custom design' : 'Ready-made set';
    qs('#sumName').textContent = order.name;
    qs('#sumSpec').textContent = `${shapeLabel(order.shape)} · ${lengthLabel(order.length)} · 10 nails`;
    if (order.type === 'custom') qs('#editDesign').hidden = false;
    renderSummary();

    // restore saved details
    const saved = Store.get('customer', {});
    ['name', 'phone', 'email', 'address', 'city', 'zip', 'country'].forEach(k => { if (saved[k]) qs('#' + k).value = saved[k]; });
  }

  function shipping() {
    const s = SHIPPING.find(x => x.id === (qs('input[name=ship]:checked') || {}).value) || SHIPPING[0];
    const cost = s.freeOver && order.price >= s.freeOver ? 0 : s.price;
    return { ...s, cost };
  }
  function lines() {
    const l = order.type === 'custom' && order.breakdown ? order.breakdown.map(([a, b]) => [a, b]) : [[order.name, order.price]];
    const s = shipping();
    l.push([s.label, s.cost]);
    return l;
  }
  function total() { return order.price + shipping().cost; }
  function renderSummary() {
    qs('#sumLines').innerHTML = lines().map(([a, b]) => `<li><span>${a}</span><span>${b === 0 ? 'Free' : money(b)}</span></li>`).join('');
    qs('#sumTotal').textContent = money(total());
  }

  /* ---------- validation ---------- */
  function validate() {
    let ok = true, first = null;
    const check = (id, test) => {
      const el = qs('#' + id), f = el.closest('.field');
      const good = test(el.value.trim());
      f.classList.toggle('invalid', !good);
      if (!good) { ok = false; first = first || el; }
    };
    ['name', 'address', 'city', 'zip', 'country'].forEach(id => check(id, v => v.length > 1));
    check('phone', v => v.replace(/\D/g, '').length >= 7);
    check('email', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
    if (qs('input[name=size]:checked').value === 'Custom') check('sizeText', v => v.length >= 5);
    if (first) first.focus();
    return ok;
  }
  qsa('.field input').forEach(i => i.addEventListener('input', () => i.closest('.field').classList.remove('invalid')));

  /* ---------- submit ---------- */
  qs('#form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate()) { toast('Please check the highlighted fields'); return; }
    const v = (id) => qs('#' + id).value.trim();
    const customer = { name: v('name'), phone: v('phone'), email: v('email'), address: v('address'), city: v('city'), zip: v('zip'), country: v('country') };
    Store.set('customer', customer);
    const sizeVal = qs('input[name=size]:checked').value;
    const size = sizeVal === 'Custom' ? `Custom: ${v('sizeText')}` : sizeVal === 'Kit' ? 'Sizing kit requested' : sizeVal;
    const method = qs('input[name=send]:checked').value;
    const id = 'NI-' + Date.now().toString(36).slice(-5).toUpperCase();
    const ship = shipping();
    const rec = {
      id, date: new Date().toISOString(), method, customer, size, notes: v('notes'),
      item: { type: order.type, name: order.name, shape: order.shape, length: order.length, price: order.price },
      lines: lines(), shipping: ship.label, total: total(), image: order.image,
    };

    const msg = [
      `Hi ${BRAND.name}! I'd like to book a set.`, '',
      `Order: ${id}`,
      `Set: ${order.name} (${shapeLabel(order.shape)}, ${lengthLabel(order.length)})`,
      `Size: ${size}`,
      ...rec.lines.map(([a, b]) => `• ${a}: ${b === 0 ? 'Free' : money(b)}`),
      `Total: ${money(rec.total)}`, '',
      `Name: ${customer.name}`, `Phone: ${customer.phone}`, `Email: ${customer.email}`,
      `Address: ${customer.address}, ${customer.city} ${customer.zip}, ${customer.country}`,
      rec.notes ? `Notes: ${rec.notes}` : '',
      order.type === 'custom' ? '\nI will send my design image in this chat.' : '',
    ].filter(x => x !== '').join('\n');

    // keep a history of bookings on this device (without the big image)
    const all = Store.get('orders', []); all.push({ ...rec, image: order.type === 'set' ? order.image : '(custom design)' }); Store.set('orders', all.slice(-20));
    Store.set('last', rec);
    Store.del('order');

    const btn = qs('#submit'); btn.disabled = true; btn.textContent = 'Boxing your order…';

    if (method === 'whatsapp') {
      window.open(`https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      location.href = 'thank-you.html';
    } else if (method === 'email') {
      location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent(`New booking ${id}: ${order.name}`)}&body=${encodeURIComponent(msg)}`;
      setTimeout(() => { location.href = 'thank-you.html'; }, 900);
    } else {
      if (BRAND.formEndpoint) {
        try {
          await fetch(BRAND.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...rec, image: order.type === 'set' ? order.image : 'custom design (image on file)', message: msg }) });
        } catch { /* still show the thank-you page; the order is saved on this device */ }
      }
      location.href = 'thank-you.html';
    }
  });
});
