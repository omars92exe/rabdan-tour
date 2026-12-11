/* Rabdan Edition tour: the ground floor (retail and lobbies, from the consultant's Floorplan V2, page 2) and the shared
   spaces (the consultant's common-area renders, 7 Jan 2026 set). 11 Dec 2026. Content: data/ground.json (built from the PDF
   by the 11 Dec ground step). Opens from the third tab beside Residences | Offices. No dependency on tour.js internals. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };
  const NS = 'http://www.w3.org/2000/svg';
  let G = null, sheet = null, sel = null, lb = null;

  const RETAIL_LINE = {                                       // only what the plan shows: every shop opens to the community side
    r1: 'The west corner shop, beside the residential lobby, opening to the community side.',
    r2: 'Beside the residential lobby, opening to the community side.',
    r3: 'A long shop that reaches from the community side back to the drop-off lane.',
    r4: 'On the street front, opening to the community side.',
    r5: 'On the street front, opening to the community side.',
    r6: 'A wide shop on the street front, opening to the community side.',
    r7: 'The east corner shop, opening to the community side.'
  };

  async function load() {
    if (G) return G;
    G = await fetch('data/ground.json', { cache: 'no-cache' }).then(r => r.json());
    return G;
  }

  function build() {
    sheet = el('section', 'gnd'); sheet.id = 'ground'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', 'Ground floor, retail and shared spaces'); sheet.hidden = true;
    const top = el('header', 'gnd-top');
    const back = el('button', 'gnd-back', matchMedia('(max-width: 560px)').matches ? '\u2190\u00a0 Back' : '\u2190\u00a0 Back to the tower'); back.type = 'button'; back.addEventListener('click', close);
    const reg = el('button', 'gnd-reg', 'Register interest'); reg.type = 'button';
    reg.addEventListener('click', () => { const b = $('#registerBtn'); if (b) b.click(); });
    top.append(back, reg);

    const head = el('div', 'gnd-head');
    head.append(el('p', 'gnd-eye', 'Ground floor'), el('h1', 'gnd-title', 'Retail and shared spaces'),
      el('p', 'gnd-intro', 'Seven shops open to the community on the ground floor, beside the residential lobby and the offices lobby, with drop-off and visitor parking along MBZ Road.'));

    // the plan
    const wrap = el('div', 'gnd-planwrap');
    const fig = el('figure', 'gnd-plan');
    const img = el('img'); img.src = G.plan; img.alt = 'Ground floor plan'; img.decoding = 'async'; img.draggable = false;
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`); svg.setAttribute('class', 'gnd-svg');
    G.zones.forEach(z => {
      const g = document.createElementNS(NS, 'g'); g.dataset.k = z.key; g.setAttribute('class', 'gz gz-' + z.kind);
      const p = document.createElementNS(NS, 'polygon'); p.setAttribute('points', z.poly.map(q => q.join(',')).join(' '));
      g.append(p); svg.append(g);
      g.addEventListener('pointerenter', () => hover(z.key)); g.addEventListener('pointerleave', () => hover(null));
      g.addEventListener('click', () => pick(z.key));
    });
    fig.append(img, svg);
    G.zones.forEach(z => {                                     // the names on the plan, in the site's type (the PDF's are tiny)
      const t = el('span', 'gnd-tag' + (z.kind === 'lobby' ? ' is-lobby' : ''), z.kind === 'retail' ? z.name.replace('Retail ', '') : z.name.replace(' lobby', ''));
      t.style.left = (z.c[0] / G.w * 100) + '%'; t.style.top = (z.c[1] / G.h * 100) + '%'; t.dataset.k = z.key; fig.append(t);
    });
    const dir = (cls, txt) => { const d = el('span', 'gnd-dir ' + cls, txt); fig.append(d); };
    dir('n', 'Community View'); dir('s', 'MBZ Road & Motor City View'); dir('w', 'Community View'); dir('e', 'Community View');
    const key = el('p', 'gnd-key'); key.append(el('i'), document.createTextNode('Retail space'));
    wrap.append(fig, key);

    // the side list
    const side = el('aside', 'gnd-side');
    side.append(el('p', 'gnd-eye', 'Retail · Ground floor'));
    const list = el('div', 'gnd-list');
    G.zones.filter(z => z.kind === 'retail').forEach(z => {
      const b = el('button', 'gnd-row'); b.type = 'button'; b.dataset.k = z.key;
      b.append(el('span', 'gr-n', z.name), el('span', 'gr-a', '→'));
      b.addEventListener('pointerenter', () => hover(z.key)); b.addEventListener('pointerleave', () => hover(null));
      b.addEventListener('click', () => pick(z.key)); list.append(b);
    });
    side.append(list);
    const card = el('div', 'gnd-card'); card.hidden = true; card.id = 'gndCard';
    side.append(card);
    side.append(el('p', 'gnd-eye gnd-eye2', 'Lobbies'));
    const ll = el('div', 'gnd-list');
    G.zones.filter(z => z.kind === 'lobby').forEach(z => {
      const b = el('button', 'gnd-row'); b.type = 'button'; b.dataset.k = z.key;
      b.append(el('span', 'gr-n', z.name), el('span', 'gr-a', 'Photos →'));
      b.addEventListener('pointerenter', () => hover(z.key)); b.addEventListener('pointerleave', () => hover(null));
      b.addEventListener('click', () => pick(z.key)); ll.append(b);
    });
    side.append(ll);

    // shared spaces
    const sp = el('div', 'gnd-spaces');
    [['res', 'For residents'], ['off', 'For the offices']].forEach(([grp, title]) => {
      sp.append(el('h2', 'gnd-h2', title));
      const grid = el('div', 'gnd-grid');
      G.spaces.filter(s => s.group === grp).forEach(s => {
        const c = el('button', 'gnd-tile'); c.type = 'button'; c.setAttribute('aria-label', `${s.name}, ${s.pics.length} pictures`);
        const im = el('img'); im.src = s.pics[0].thumb; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
        const tx = el('span', 'gt-tx'); tx.append(el('span', 'gt-n', s.name), el('span', 'gt-l', s.line), el('span', 'gt-c', s.pics.length + (s.pics.length > 1 ? ' pictures' : ' picture')));
        c.append(im, tx); c.addEventListener('click', () => openLB(s, 0)); grid.append(c);
      });
      sp.append(grid);
    });
    sp.append(el('p', 'gnd-note', 'Pictures are the interior designer’s renders, for illustration. All dimensions, layouts and illustrations are approximate and subject to change.'));

    const body = el('div', 'gnd-body');
    const main = el('div', 'gnd-main'); main.append(wrap, side);
    body.append(head, main, sp);
    sheet.append(top, body);
    (document.querySelector('.tour') || document.body).append(sheet);
    sheet.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb) { e.preventDefault(); close(); } });
  }

  function hover(k) {
    sheet.querySelectorAll('.gz').forEach(g => g.classList.toggle('is-hover', g.dataset.k === k));
    sheet.querySelectorAll('.gnd-row').forEach(b => b.classList.toggle('is-hover', b.dataset.k === k));
  }
  function pick(k) {
    const z = G.zones.find(q => q.key === k); if (!z) return;
    if (z.kind === 'lobby') { const s = G.spaces.find(q => q.key === z.space); if (s) openLB(s, 0); return; }
    sel = sel === k ? null : k;
    sheet.querySelectorAll('.gz').forEach(g => g.classList.toggle('is-on', g.dataset.k === sel));
    sheet.querySelectorAll('.gnd-row').forEach(b => b.classList.toggle('is-on', b.dataset.k === sel));
    const card = $('#gndCard'); card.innerHTML = ''; card.hidden = !sel; if (!sel) return;
    const reg = el('button', 'gnd-btn', 'Register interest'); reg.type = 'button';
    reg.addEventListener('click', () => { const b = $('#registerBtn'); if (b) b.click(); });
    card.append(el('p', 'gnd-eye', 'Ground floor'), el('h3', 'gc-n', z.name), el('p', 'gc-l', RETAIL_LINE[k] || ''), reg);
  }

  // lightbox
  function openLB(s, i) {
    closeLB(true);
    lb = el('div', 'gnd-lb'); lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', s.name); lb.tabIndex = -1;
    const im = el('img', 'gl-img'); im.alt = s.name; im.decoding = 'async';
    const cap = el('div', 'gl-cap'); const nm = el('p', 'gl-n', s.name), ln = el('p', 'gl-l', s.line), ct = el('p', 'gl-c');
    cap.append(nm, ln, ct);
    const x = el('button', 'gl-x', 'Close'); x.type = 'button'; x.setAttribute('aria-label', 'Close pictures');
    const pv = el('button', 'gl-nav gl-prev', '←'), nx = el('button', 'gl-nav gl-next', '→'); pv.type = nx.type = 'button';
    pv.setAttribute('aria-label', 'Previous picture'); nx.setAttribute('aria-label', 'Next picture');
    let k = i;
    const show = d => {
      k = (k + d + s.pics.length) % s.pics.length; const p = s.pics[k];
      im.classList.remove('is-in'); const n = new Image(); n.decoding = 'async'; n.src = p.src;
      (n.decode ? n.decode() : Promise.resolve()).catch(() => {}).then(() => { im.src = p.src; requestAnimationFrame(() => im.classList.add('is-in')); });
      ct.textContent = s.pics.length > 1 ? `${k + 1} / ${s.pics.length}` : '';
      if (s.pics[k + 1]) { const pre = new Image(); pre.src = s.pics[(k + 1) % s.pics.length].src; }
    };
    pv.hidden = nx.hidden = s.pics.length < 2;
    pv.addEventListener('click', e => { e.stopPropagation(); show(-1); }); nx.addEventListener('click', e => { e.stopPropagation(); show(1); });
    x.addEventListener('click', () => closeLB()); lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
    lb.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeLB(); }
      else if (e.key === 'ArrowRight') show(1); else if (e.key === 'ArrowLeft') show(-1);
    });
    let sx = null;                                              // swipe on touch
    lb.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') sx = e.clientX; });
    lb.addEventListener('pointerup', e => { if (sx == null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 40 && s.pics.length > 1) show(d < 0 ? 1 : -1); });
    lb.append(im, cap, pv, nx, x); sheet.append(lb);
    show(0); requestAnimationFrame(() => { lb.classList.add('is-open'); lb.focus({ preventScroll: true }); });
  }
  function closeLB(now) {
    if (!lb) return; const n = lb; lb = null;
    if (now) { n.remove(); return; }
    n.classList.remove('is-open'); setTimeout(() => n.remove(), 400); sheet.focus({ preventScroll: true });
  }

  let opener = null;
  async function open() {
    await load(); if (!sheet) build();
    opener = document.activeElement; sheet.hidden = false; sheet.tabIndex = -1;
    requestAnimationFrame(() => { sheet.classList.add('is-open'); sheet.focus({ preventScroll: true }); });
    document.documentElement.dataset.ground = '1';
  }
  function close() {
    if (!sheet) return; closeLB(true);
    sheet.classList.remove('is-open'); delete document.documentElement.dataset.ground;
    setTimeout(() => { if (!sheet.classList.contains('is-open')) sheet.hidden = true; }, 500);
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }

  function tab() {
    const parts = $('#parts'); if (!parts || $('#partG')) return;
    const b = el('button', 'part-g', 'Retail'); b.id = 'partG'; b.type = 'button';
    b.setAttribute('aria-label', 'Ground floor: retail and shared spaces'); b.addEventListener('click', open);
    parts.append(b); parts.classList.add('has-g');
  }

  window.rabdanGround = { open, close };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tab); else tab();
})();
