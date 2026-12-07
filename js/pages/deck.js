/* RULE DECK — 11 exception cards: fan / helix / grid layouts, flip to reveal the rule */
(function () {
  const X = TOBE.exceptions;
  phoneScroll();
  const head = el('header', 'pagehead', '<div class="eyebrow">Chapter 03 · Exceptions</div><h1>Every exception has a <em>rule</em>, not an email thread</h1><p class="sub">Pick a card — the scenario most likely to break the process today — and flip it to see the TO-BE answer.</p>');
  document.body.appendChild(head); splitWords(head.querySelector('h1'), .15);

  const owners = ['All', 'Register', 'Manager', 'DQ', 'Sales', 'Analyst'];
  const f = el('div', 'filters'); let filt = 'All';
  owners.forEach(o => { const b = el('button', o === 'All' ? 'on' : '', o === 'All' ? 'All owners' : o); b.onclick = () => { filt = o; f.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); apply(); SFX.tick(); }; f.appendChild(b); });
  document.body.appendChild(f);

  const stage = el('div', 'deckstage'), wrap = el('div', 'deckwrap'); stage.appendChild(wrap); document.body.appendChild(stage);
  const cards = X.map((x, i) => {
    const c = el('div', 'rcard'); c.dataset.hot = '1'; c.dataset.cursor = 'flip';
    c.innerHTML = '<div class="in"><span class="n">IF · ' + String(i + 1).padStart(2, '0') + '</span><div class="ic">' + ICON(x.icon) + '</div><h4>' + x.k + '</h4><div class="own"><span>Owner</span><i>' + x.o + '</i></div></div><div class="bk"></div>';
    c.onclick = () => openCard(i, c);
    wrap.appendChild(c); tilt(c.querySelector('.in'), 12);
    return c;
  });

  let mode = 'fan', spin = 0, spinV = .15, drag = null;
  function vis() { return cards.map((c, i) => filt === 'All' || X[i].o.includes(filt)); }
  function apply() {
    const v = vis(); const idx = []; v.forEach((ok, i) => { if (ok) idx.push(i); });
    cards.forEach((c, i) => c.classList.toggle('dim', !v[i]));
    const n = idx.length;
    // phone: the wall is the readable view, so its stage grows to hold every row
    if (PHONE) { stage.style.height = mode === 'grid' ? (Math.ceil(n / 3) * 300 * .52 + 50) + 'px' : ''; wrap.style.top = mode === 'grid' ? '50%' : ''; }
    cards.forEach((c, i) => {
      const k = idx.indexOf(i); let t;
      if (mode === 'fan') {
        const kk = k < 0 ? i : k, nn = k < 0 ? cards.length : n;
        const a = (kk - (nn - 1) / 2) * Math.min(PHONE ? 4.2 : 11, (PHONE ? 42 : 90) / Math.max(1, nn));
        t = 'translateY(' + (k < 0 ? 260 : 0) + 'px) rotateZ(' + a + 'deg) translateY(-320px) rotateZ(0) translateY(320px) translateZ(' + (kk * 2) + 'px)';
        t = 'rotateZ(' + a + 'deg) translateY(' + (-Math.cos(a * Math.PI / 180) * 40 + (k < 0 ? 260 : 0)) + 'px)';
        c.style.transformOrigin = PHONE ? '50% 640px' : '50% 900px';
      } else if (mode === 'helix') {
        const kk = k < 0 ? i : k;
        const a = kk * 360 / Math.max(5, Math.min(n, 7)), y = (kk - (n - 1) / 2) * 34;
        t = 'rotateY(' + a + 'deg) translateZ(' + (PHONE ? 250 : 380) + 'px) translateY(' + y + 'px)';
        c.style.transformOrigin = '50% 50%';
      } else { // grid wall
        const cols = PHONE ? 3 : 6, kk = k < 0 ? i : k, r = Math.floor(kk / cols), col = kk % cols, rows = Math.ceil(n / cols);
        const nc = Math.min(cols, n - r * cols);
        t = 'translate3d(' + ((col - (nc - 1) / 2) * 230) + 'px,' + ((r - (rows - 1) / 2) * 300 - 20) + 'px,' + (k < 0 ? -400 : 0) + 'px) rotateY(' + ((col - (nc - 1) / 2) * -6) + 'deg)';
        c.style.transformOrigin = '50% 50%';
      }
      c.style.transform = t;
    });
  }
  (function loop() {
    if (mode === 'helix') { if (!drag) spin += spinV; spinV += (.15 - spinV) * .02; }
    else spin += (0 - spin) * .08;
    wrap.style.transform = (mode === 'helix' ? 'translateZ(-420px) ' : '') + 'rotateX(' + (mode === 'helix' ? -8 : mode === 'fan' ? 18 : 4) + 'deg) rotateY(' + spin + 'deg) scale(' + (PHONE ? (mode === 'grid' ? .52 : .6) : mode === 'grid' ? .78 : 1) + ')';
    requestAnimationFrame(loop);
  })();
  stage.addEventListener('pointerdown', e => { if (mode !== 'helix') return; drag = { x: e.clientX, s: spin, lx: e.clientX }; });
  addEventListener('pointermove', e => { if (!drag) return; spinV = (e.clientX - drag.lx) * .3; drag.lx = e.clientX; spin = drag.s + (e.clientX - drag.x) * .35; });
  addEventListener('pointerup', () => drag = null);
  addEventListener('pointercancel', () => drag = null);

  const sw = el('div', 'layoutsw glass');
  [['fan', 'layers', 'Fan'], ['helix', 'orbit', 'Helix'], ['grid', 'queue', 'Wall']].forEach(([m, ic, t]) => {
    const b = el('button', m === mode ? 'on' : '', ICON(ic) + t);
    b.onclick = () => { mode = m; sw.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); apply(); SFX.whoosh(); };
    sw.appendChild(b);
  });
  document.body.appendChild(sw);

  /* focus + flip */
  const veil = el('div', 'focusveil'); document.body.appendChild(veil);
  const fc = el('div', 'flipcard'); fc.innerHTML = '<div class="fc"></div>'; document.body.appendChild(fc);
  const inner = fc.querySelector('.fc');
  let open = -1, flipped = false, anim = null;
  function openCard(i, c) {
    if (stage.dataset.dragged) return;
    const x = X[i]; open = i; flipped = false;
    inner.innerHTML = '<div class="side front"><span class="lbl">If this happens… · ' + String(i + 1).padStart(2, '0') + '</span><div class="bigicon">' + ICON(x.icon) + '</div><h3>' + x.k + '</h3><div class="tapnote">' + ICON('refresh') + (PHONE ? 'Tap' : 'Click') + ' the card to flip it</div></div>' +
      '<div class="side back"><button class="iconbtn closer">' + ICON('x') + '</button><span class="lbl">…the TO-BE process does this</span><div class="bigicon">' + ICON('check') + '</div><h3>' + x.r + '</h3>' +
      '<div class="ownerbadge">' + ICON(ownerIcon(x.o)) + '<div><small>Owner</small><b>' + x.o + '</b></div></div></div>';
    const r = c.getBoundingClientRect(), W = fc.offsetWidth || 420;
    const dx = r.left + r.width / 2 - innerWidth / 2, dy = r.top + r.height / 2 - innerHeight / 2, s = r.width / W;
    veil.classList.add('on'); c.style.opacity = 0; SFX.pop();
    anim = inner.animate([
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ') rotateY(0deg)' },
      { transform: 'translate(0,-40px) scale(1.06) rotateY(-14deg) rotateX(8deg)', offset: .6 },
      { transform: 'translate(0,0) scale(1) rotateY(0deg)' }], { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    inner.querySelector('.closer').onclick = ev => { ev.stopPropagation(); closeCard(); };
    inner.querySelectorAll('.side').forEach(sd => sd.onclick = () => flip());
    setTimeout(() => { if (open === i && !flipped) flip(); }, 1400);
  }
  function flip() {
    flipped = !flipped; SFX.flip();
    inner.animate([{ transform: 'rotateY(' + (flipped ? 0 : 180) + 'deg) scale(1)' }, { transform: 'rotateY(' + (flipped ? 90 : 90) + 'deg) scale(1.08) translateZ(60px)' }, { transform: 'rotateY(' + (flipped ? 180 : 0) + 'deg) scale(1)' }],
      { duration: 900, easing: 'cubic-bezier(.34,1.3,.64,1)', fill: 'forwards' });
    if (flipped) setTimeout(() => SFX.good(), 400);
  }
  function closeCard() {
    if (open < 0) return; const c = cards[open];
    const r = c.getBoundingClientRect(), s = r.width / (fc.offsetWidth || 420);
    const dx = r.left + r.width / 2 - innerWidth / 2, dy = r.top + r.height / 2 - innerHeight / 2;
    inner.animate([{ transform: 'rotateY(' + (flipped ? 180 : 0) + 'deg)' }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ') rotateY(' + (flipped ? 360 : 0) + 'deg)', opacity: .9 }],
      { duration: 700, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).onfinish = () => { inner.innerHTML = ''; c.style.opacity = ''; };
    veil.classList.remove('on'); open = -1; SFX.whoosh();
  }
  function ownerIcon(o) { return /Register/.test(o) ? 'register' : /DQ/.test(o) ? 'quality' : /Manager/.test(o) ? 'manager' : /Sales/.test(o) ? 'sales' : 'analyst'; }
  veil.onclick = closeCard;
  addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });

  apply();
  addPager();
})();
