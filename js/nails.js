/* ==========================================================
   Nail renderer: draws one nail from data onto a canvas.
   Everything is stored in normalized nail coordinates (u,v in 0..1),
   so changing shape or length never loses the design.
   ========================================================== */
const NailArt = (() => {
  const NW = 120, NH = 240;
  const LEN = { short: .56, medium: .72, long: .85, xl: .97 };
  const BLANK = '#F5E8E1';
  const CHARM_SCALE = 1.5;

  function geom(length) {
    const x0 = NW * .13, x1 = NW * .87, cw = x1 - x0, mid = NW / 2;
    const bottom = NH - 4, top = NH * (1 - (LEN[length] || .72)) + 2;
    const yc = bottom - cw * .42;
    return { x0, x1, cw, mid, top, bottom, yc, h: bottom - top };
  }

  function path(ctx, shape, g) {
    const { x0, x1, cw, mid, top, bottom, yc } = g;
    const avail = Math.max(4, yc - top);
    ctx.beginPath();
    ctx.moveTo(x0, yc);
    ctx.bezierCurveTo(x0, bottom + 12, x1, bottom + 12, x1, yc);
    let t, ys;
    switch (shape) {
      case 'round':
        t = Math.min(cw / 2, avail); ys = top + t;
        ctx.lineTo(x1, ys); ctx.ellipse(mid, ys, cw / 2, t, 0, 0, Math.PI, true); break;
      case 'oval':
        t = Math.min(cw * .75, avail); ys = top + t;
        ctx.lineTo(x1, ys);
        ctx.bezierCurveTo(x1, top + t * .2, mid + cw * .28, top, mid, top);
        ctx.bezierCurveTo(mid - cw * .28, top, x0, top + t * .2, x0, ys); break;
      case 'square': {
        const r = cw * .14; ctx.lineTo(x1, top + r); ctx.quadraticCurveTo(x1, top, x1 - r, top);
        ctx.lineTo(x0 + r, top); ctx.quadraticCurveTo(x0, top, x0, top + r); break;
      }
      case 'coffin': {
        t = Math.min(cw * .95, avail); ys = top + t; const tw = cw * .22;
        ctx.lineTo(x1, ys); ctx.lineTo(mid + tw, top + 4); ctx.quadraticCurveTo(mid + tw, top, mid + tw - 4, top);
        ctx.lineTo(mid - tw + 4, top); ctx.quadraticCurveTo(mid - tw, top, mid - tw, top + 4); ctx.lineTo(x0, ys); break;
      }
      case 'stiletto':
        t = Math.min(cw * 1.5, avail); ys = top + t;
        ctx.lineTo(x1, ys);
        ctx.bezierCurveTo(x1, top + t * .5, mid + cw * .06, top + t * .12, mid, top);
        ctx.bezierCurveTo(mid - cw * .06, top + t * .12, x0, top + t * .5, x0, ys); break;
      default: // almond
        t = Math.min(cw * 1.05, avail); ys = top + t;
        ctx.lineTo(x1, ys);
        ctx.bezierCurveTo(x1, top + t * .42, mid + cw * .14, top, mid, top);
        ctx.bezierCurveTo(mid - cw * .14, top, x0, top + t * .42, x0, ys);
    }
    ctx.closePath();
  }

  const rgba = (hex, a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
  };
  const rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  /* ---------- charms ---------- */
  function star(ctx, r, points = 5, inner = .45) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const rr = i % 2 ? r * inner : r, a = i * Math.PI / points - Math.PI / 2;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
  }
  const goldGrad = (ctx, r) => {
    const g = ctx.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, '#FFF0CC'); g.addColorStop(.4, '#D9B27E'); g.addColorStop(.7, '#A67C52'); g.addColorStop(1, '#E9CD9C');
    return g;
  };
  function shine(ctx, x, y, r) {
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * .6, -.6, 0, Math.PI * 2); ctx.fill();
  }

  function drawCharm(ctx, type, x, y, size, rot = 0, col) {
    const r = size / 2;
    if (type === 'ruby') { type = 'crystal'; col = col || '#C8102E'; }
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.shadowColor = 'rgba(40,25,20,.35)'; ctx.shadowBlur = r * .5; ctx.shadowOffsetY = r * .18;
    let g;
    switch (type) {
      case 'pearl':
        g = ctx.createRadialGradient(-r * .35, -r * .35, r * .05, 0, 0, r);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(.5, '#F5EDE6'); g.addColorStop(1, '#C8B8AC');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = 'rgba(255,220,235,.35)'; ctx.beginPath(); ctx.arc(r * .2, r * .25, r * .45, 0, Math.PI * 2); ctx.fill();
        break;
      case 'gold':
        g = ctx.createRadialGradient(-r * .35, -r * .35, r * .05, 0, 0, r);
        g.addColorStop(0, '#FFF3D6'); g.addColorStop(.45, '#D4AA74'); g.addColorStop(1, '#8A6238');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        break;
      case 'crystal': {
        g = ctx.createRadialGradient(-r * .3, -r * .3, 0, 0, 0, r);
        if (col) { g.addColorStop(0, '#FFD6DC'); g.addColorStop(.45, col); g.addColorStop(1, '#4A0614'); }
        else { g.addColorStop(0, '#FFFFFF'); g.addColorStop(.4, '#E4ECF6'); g.addColorStop(1, '#8EA0BA'); }
        ctx.fillStyle = g; ctx.beginPath();
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        ctx.closePath(); ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = Math.max(.4, r * .08);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
        ctx.fillStyle = '#fff'; star(ctx, r * .5, 4, .2); ctx.fill();
        break;
      }
      case 'heart': {
        const c = col || '#C98C7A';
        g = ctx.createLinearGradient(-r, -r, r, r);
        g.addColorStop(0, '#F8D6CA'); g.addColorStop(.5, c); g.addColorStop(1, '#8E5548');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, r * .9);
        ctx.bezierCurveTo(-r * 1.3, -r * .1, -r * .6, -r * 1.1, 0, -r * .45);
        ctx.bezierCurveTo(r * .6, -r * 1.1, r * 1.3, -r * .1, 0, r * .9);
        ctx.fill();
        ctx.shadowColor = 'transparent'; shine(ctx, -r * .42, -r * .38, r * .18);
        break;
      }
      case 'star':
        ctx.fillStyle = goldGrad(ctx, r); star(ctx, r, 5, .45); ctx.fill();
        ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(255,245,220,.7)'; ctx.lineWidth = r * .06; ctx.stroke();
        break;
      case 'sparkle':
        g = ctx.createLinearGradient(-r, -r, r, r);
        g.addColorStop(0, '#FFFFFF'); g.addColorStop(.5, '#D8DCE4'); g.addColorStop(1, '#9AA2B1');
        ctx.fillStyle = g; star(ctx, r, 4, .22); ctx.fill();
        break;
      case 'moon': {
        ctx.save();
        ctx.beginPath(); ctx.rect(-r * 3, -r * 3, r * 6, r * 6); ctx.arc(r * .45, -r * .2, r * .82, 0, Math.PI * 2, true); ctx.clip('evenodd');
        ctx.fillStyle = goldGrad(ctx, r); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        break;
      }
      case 'bow': {
        const c = col || '#F2B8C6';
        g = ctx.createLinearGradient(0, -r, 0, r);
        g.addColorStop(0, '#FFE3EA'); g.addColorStop(.6, c); g.addColorStop(1, '#C97E92');
        ctx.fillStyle = g;
        [-1, 1].forEach(s => {
          ctx.beginPath(); ctx.ellipse(s * r * .48, -r * .1, r * .5, r * .33, s * -.45, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(s * r * .08, r * .05); ctx.lineTo(s * r * .5, r * .95); ctx.lineTo(s * r * .22, r * .8); ctx.lineTo(0, r * .15); ctx.fill();
        });
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = '#E8A3B6'; ctx.beginPath(); ctx.ellipse(0, -r * .05, r * .17, r * .2, 0, 0, Math.PI * 2); ctx.fill();
        shine(ctx, -r * .55, -r * .25, r * .1); shine(ctx, r * .4, -r * .25, r * .1);
        break;
      }
      case 'butterfly': {
        const c = col || '#C9B2E6';
        ctx.globalAlpha = .92;
        [-1, 1].forEach(s => {
          g = ctx.createRadialGradient(s * r * .5, -r * .3, 0, s * r * .5, -r * .3, r * .7);
          g.addColorStop(0, '#FFFFFF'); g.addColorStop(.4, c); g.addColorStop(1, rgba(c, .7));
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.ellipse(s * r * .5, -r * .3, r * .5, r * .42, s * .5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(s * r * .38, r * .38, r * .32, r * .28, s * -.5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1; ctx.shadowColor = 'transparent';
        ctx.fillStyle = goldGrad(ctx, r); ctx.beginPath(); ctx.ellipse(0, 0, r * .08, r * .62, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#B48A5E'; ctx.lineWidth = r * .04;
        ctx.beginPath(); ctx.moveTo(0, -r * .55); ctx.quadraticCurveTo(-r * .1, -r * .85, -r * .25, -r * .9); ctx.moveTo(0, -r * .55); ctx.quadraticCurveTo(r * .1, -r * .85, r * .25, -r * .9); ctx.stroke();
        break;
      }
      case 'cherry': {
        ctx.strokeStyle = '#4E7A3A'; ctx.lineWidth = r * .09; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-r * .4, r * .3); ctx.quadraticCurveTo(-r * .1, -r * .4, r * .25, -r * .85); ctx.moveTo(r * .42, r * .38); ctx.quadraticCurveTo(r * .35, -r * .3, r * .25, -r * .85); ctx.stroke();
        ctx.fillStyle = '#6E9B4F'; ctx.beginPath(); ctx.ellipse(r * .5, -r * .8, r * .25, r * .1, -.4, 0, Math.PI * 2); ctx.fill();
        [[-r * .42, r * .48], [r * .42, r * .55]].forEach(([cx, cy]) => {
          g = ctx.createRadialGradient(cx - r * .12, cy - r * .12, 0, cx, cy, r * .38);
          g.addColorStop(0, '#FF6B6B'); g.addColorStop(.6, '#C8102E'); g.addColorStop(1, '#7A0A1C');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * .36, 0, Math.PI * 2); ctx.fill();
          shine(ctx, cx - r * .12, cy - r * .14, r * .07);
        });
        break;
      }
      case 'flower': {
        const c = col || '#F6D6DE';
        for (let i = 0; i < 5; i++) {
          ctx.save(); ctx.rotate(i * Math.PI * 2 / 5);
          g = ctx.createLinearGradient(0, 0, 0, -r);
          g.addColorStop(0, rgba(c, 1)); g.addColorStop(1, '#FFFFFF');
          ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -r * .5, r * .3, r * .5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = goldGrad(ctx, r * .3); ctx.beginPath(); ctx.arc(0, 0, r * .2, 0, Math.PI * 2); ctx.fill();
        shine(ctx, -r * .06, -r * .07, r * .06);
        break;
      }
      case 'strawberry': {
        g = ctx.createRadialGradient(-r * .25, -r * .1, 0, 0, r * .1, r);
        g.addColorStop(0, '#FF7A86'); g.addColorStop(.55, '#E4475B'); g.addColorStop(1, '#8E0F2B');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, r * .95);
        ctx.bezierCurveTo(-r * .55, r * .7, -r * .85, -r * .05, -r * .6, -r * .45);
        ctx.quadraticCurveTo(0, -r * .7, r * .6, -r * .45);
        ctx.bezierCurveTo(r * .85, -r * .05, r * .55, r * .7, 0, r * .95);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = 'rgba(255,236,170,.9)';
        [[-.3, -.15], [.05, -.2], [.32, -.1], [-.18, .2], [.18, .18], [0, .5], [-.4, .15], [.4, .2]].forEach(([sx, sy]) => {
          ctx.beginPath(); ctx.ellipse(sx * r, sy * r, r * .045, r * .07, sx, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#2F5D3A';
        for (let i = 0; i < 5; i++) {
          ctx.save(); ctx.translate(0, -r * .5); ctx.rotate(-1.1 + i * .55);
          ctx.beginPath(); ctx.ellipse(0, -r * .18, r * .1, r * .24, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        shine(ctx, -r * .32, -r * .05, r * .08);
        break;
      }
      case 'leaf': {
        const c = col || '#2F5D3A';
        g = ctx.createLinearGradient(-r, 0, r, 0);
        g.addColorStop(0, '#5E8A5A'); g.addColorStop(.5, c); g.addColorStop(1, '#173322');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, r); ctx.bezierCurveTo(-r * .9, r * .3, -r * .7, -r * .6, 0, -r);
        ctx.bezierCurveTo(r * .7, -r * .6, r * .9, r * .3, 0, r); ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.strokeStyle = 'rgba(220,232,218,.75)'; ctx.lineWidth = r * .06;
        ctx.beginPath(); ctx.moveTo(0, r * .9); ctx.lineTo(0, -r * .8); ctx.stroke();
        break;
      }
      case 'smiley':
        g = ctx.createRadialGradient(-r * .3, -r * .3, 0, 0, 0, r);
        g.addColorStop(0, '#FFF6B8'); g.addColorStop(1, '#F2C230');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowColor = 'transparent'; ctx.fillStyle = '#3B2A25';
        ctx.beginPath(); ctx.ellipse(-r * .32, -r * .2, r * .1, r * .16, 0, 0, Math.PI * 2); ctx.ellipse(r * .32, -r * .2, r * .1, r * .16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3B2A25'; ctx.lineWidth = r * .1; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(0, r * .05, r * .5, .25 * Math.PI, .75 * Math.PI); ctx.stroke();
        break;
    }
    ctx.restore();
  }

  /* ---------- finishes ---------- */
  function finish(ctx, nail, g, idx) {
    const { x0, x1, cw, top, bottom, h } = g;
    ctx.save();
    switch (nail.fin) {
      case 'matte':
        ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, 0, NW, NH); break;
      case 'chrome': {
        ctx.globalCompositeOperation = 'overlay';
        const gr = ctx.createLinearGradient(x0, 0, x1, 0);
        gr.addColorStop(0, 'rgba(0,0,0,.25)'); gr.addColorStop(.22, 'rgba(255,255,255,.9)'); gr.addColorStop(.42, 'rgba(0,0,0,.3)');
        gr.addColorStop(.62, 'rgba(255,255,255,.75)'); gr.addColorStop(.85, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(255,255,255,.5)');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, NW, NH);
        ctx.globalCompositeOperation = 'source-over';
        break;
      }
      case 'cateye': {
        ctx.globalCompositeOperation = 'screen';
        const gr = ctx.createLinearGradient(x0, bottom, x1, top);
        gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.4, 'rgba(255,255,255,0)');
        gr.addColorStop(.52, 'rgba(255,255,255,.55)'); gr.addColorStop(.62, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, NW, NH);
        const r = rand(idx * 97 + 13);
        for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(255,255,255,${.1 + r() * .25})`; ctx.fillRect(x0 + r() * cw, top + r() * h, .7, .7); }
        ctx.globalCompositeOperation = 'source-over';
        break;
      }
      case 'glitter': {
        const r = rand(idx * 131 + 7);
        const cols = ['255,240,205', '255,255,255', '214,180,130', '230,215,235'];
        for (let i = 0; i < 260; i++) {
          ctx.fillStyle = `rgba(${cols[i % 4]},${.35 + r() * .6})`;
          const s = .6 + r() * 1.6; ctx.fillRect(x0 + r() * cw, top + r() * h, s, s);
        }
        for (let i = 0; i < 6; i++) { ctx.save(); ctx.translate(x0 + r() * cw, top + r() * h); ctx.fillStyle = 'rgba(255,255,255,.9)'; star(ctx, 2.4, 4, .2); ctx.fill(); ctx.restore(); }
        break;
      }
      case 'pearl': {
        ctx.globalCompositeOperation = 'soft-light';
        const gr = ctx.createLinearGradient(x0, top, x1, bottom);
        gr.addColorStop(0, 'rgba(255,190,220,.9)'); gr.addColorStop(.45, 'rgba(190,220,255,.9)'); gr.addColorStop(1, 'rgba(255,225,170,.9)');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, NW, NH);
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(0, 0, NW, NH);
        ctx.globalCompositeOperation = 'source-over';
        break;
      }
    }
    ctx.restore();
  }

  /* ---------- main render ---------- */
  function render(canvas, nail, design, idx = 0, opts = {}) {
    const ctx = canvas.getContext('2d');
    const S = canvas.width / NW;
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.clearRect(0, 0, NW, NH);
    const g = geom(design.length);
    const { x0, cw, mid, top, bottom, h } = g;
    const X = u => x0 + u * cw, Y = v => top + v * h;

    // soft drop shadow
    ctx.save();
    path(ctx, design.shape, g);
    ctx.shadowColor = 'rgba(59,42,37,.28)'; ctx.shadowBlur = 9; ctx.shadowOffsetY = 5;
    ctx.fillStyle = nail.b || BLANK; ctx.fill();
    ctx.restore();

    ctx.save();
    path(ctx, design.shape, g); ctx.clip();
    ctx.fillStyle = nail.b || BLANK; ctx.fillRect(0, 0, NW, NH);

    if (nail.o) {
      const gr = ctx.createLinearGradient(0, top, 0, top + h * .85);
      gr.addColorStop(0, rgba(nail.o, 1)); gr.addColorStop(.35, rgba(nail.o, .85)); gr.addColorStop(1, rgba(nail.o, 0));
      ctx.fillStyle = gr; ctx.fillRect(0, 0, NW, NH);
    }

    (nail.s || []).forEach(st => {
      ctx.strokeStyle = st.c; ctx.fillStyle = st.c;
      ctx.lineWidth = st.w * cw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (st.p.length === 1) { ctx.beginPath(); ctx.arc(X(st.p[0][0]), Y(st.p[0][1]), st.w * cw / 2, 0, Math.PI * 2); ctx.fill(); return; }
      ctx.beginPath(); ctx.moveTo(X(st.p[0][0]), Y(st.p[0][1]));
      for (let i = 1; i < st.p.length - 1; i++) {
        const xc = (X(st.p[i][0]) + X(st.p[i + 1][0])) / 2, yc = (Y(st.p[i][1]) + Y(st.p[i + 1][1])) / 2;
        ctx.quadraticCurveTo(X(st.p[i][0]), Y(st.p[i][1]), xc, yc);
      }
      const l = st.p[st.p.length - 1]; ctx.lineTo(X(l[0]), Y(l[1])); ctx.stroke();
    });

    if (nail.f) {
      const d = h * .3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(NW, 0); ctx.lineTo(NW, top + d * 1.3);
      ctx.quadraticCurveTo(mid, top - d * .2, 0, top + d * 1.3); ctx.closePath();
      ctx.fillStyle = nail.f; ctx.fill();
    }

    finish(ctx, nail, g, idx);

    // depth: darker side edges
    const side = ctx.createLinearGradient(x0, 0, x0 + cw, 0);
    side.addColorStop(0, 'rgba(40,25,20,.18)'); side.addColorStop(.18, 'rgba(40,25,20,0)');
    side.addColorStop(.82, 'rgba(40,25,20,0)'); side.addColorStop(1, 'rgba(40,25,20,.2)');
    ctx.fillStyle = side; ctx.fillRect(0, 0, NW, NH);

    (nail.c || []).forEach(c => drawCharm(ctx, c.t, X(c.u), Y(c.v), c.s * cw * CHARM_SCALE, c.r || 0, c.col));

    if (nail.fin !== 'matte') {
      const hl = ctx.createLinearGradient(x0 + cw * .14, 0, x0 + cw * .42, 0);
      hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(.5, 'rgba(255,255,255,.55)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = hl;
      ctx.beginPath(); ctx.ellipse(x0 + cw * .28, top + h * .5, cw * .085, h * .3, -.04, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.beginPath(); ctx.ellipse(x0 + cw * .7, top + h * .2, cw * .04, h * .05, .2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    path(ctx, design.shape, g);
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(59,42,37,.18)'; ctx.stroke();
    if (opts.selected) { ctx.lineWidth = 2.2; ctx.strokeStyle = '#C9A27A'; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]); }
  }

  /* convert a pointer position to normalized nail coordinates */
  function toUV(canvas, clientX, clientY, design) {
    const r = canvas.getBoundingClientRect();
    const g = geom(design.length);
    const lx = (clientX - r.left) / r.width * NW, ly = (clientY - r.top) / r.height * NH;
    return [(lx - g.x0) / g.cw, (ly - g.top) / g.h];
  }

  function charmIcon(type, px = 96) {
    const c = document.createElement('canvas'); c.width = c.height = px;
    drawCharm(c.getContext('2d'), type, px / 2, px / 2, px * .7, 0);
    return c.toDataURL();
  }

  const blankNail = () => ({ b: BLANK, o: null, f: null, fin: 'gloss', s: [], c: [] });

  return { NW, NH, render, toUV, charmIcon, blankNail, BLANK, geom, drawCharm };
})();
