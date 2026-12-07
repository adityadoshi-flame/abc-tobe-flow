/* SIX CHANGES — rotating 3D blocks: change / problem / why / icon */
(function () {
  const C = TOBE.changes;
  phoneScroll();
  const head = el('header', 'pagehead', '<div class="eyebrow">Chapter 05 · The main changes</div><h1>Six changes, each answering an <em>AS-IS problem</em></h1><p class="sub">' + (PHONE ? 'Tap' : 'Click') + ' a block to turn it: the change → the problem it fixes → why this way. Or turn them all at once ' + (PHONE ? 'with the switch' : 'below') + '.</p>');
  document.body.appendChild(head); splitWords(head.querySelector('h1'), .15);

  const grid = el('div', 'cubes'); document.body.appendChild(grid);
  const faceDefs = [
    { k: 'c', lbl: 'The change', ic: 'rocket' },
    { k: 'p', lbl: 'Problem it fixes', ic: 'warn' },
    { k: 'w', lbl: 'Why this way', ic: 'star' }
  ];
  const cubes = C.map((c, i) => {
    const w = el('div', 'cubewrap'); w.style.animationDelay = (.5 + i * .1) + 's'; w.dataset.hot = '1'; w.dataset.cursor = 'turn';
    const cube = el('div', 'cube'); w.appendChild(cube);
    const H = 200; // depth = height so faces form a square prism
    faceDefs.forEach((f, k) => {
      const fa = el('div', 'cface f' + k, '<span class="lbl">' + ICON(f.ic) + f.lbl + '</span>' + (k === 0 ? '<h3>' + c.c + '</h3>' : '<p>' + c[f.k] + '</p>') + '<span class="nn">0' + (i + 1) + '</span><div class="cubedots">' + [0, 1, 2].map(d => '<i class="' + (d === k ? 'on' : '') + '"></i>').join('') + '</div>');
      fa.style.transform = 'rotateX(' + (-90 * k) + 'deg) translateZ(' + H / 2 + 'px)';
      cube.appendChild(fa);
    });
    const f3 = el('div', 'cface f3', ICON(c.icon) + '<h3 style="font-size:16px;margin-top:8px">' + c.c + '</h3>');
    f3.style.transform = 'rotateX(-270deg) translateZ(' + H / 2 + 'px)'; cube.appendChild(f3);
    let k = 0, rx = 0, ry = 0;
    const set = () => cube.style.transform = 'translateZ(-100px) rotateX(' + (90 * k + rx) + 'deg) rotateY(' + ry + 'deg)';
    set();
    if (!PHONE) w.addEventListener('pointermove', e => { const r = w.getBoundingClientRect(); ry = ((e.clientX - r.left) / r.width - .5) * 22; rx = -((e.clientY - r.top) / r.height - .5) * 14; cube.style.transition = 'transform .25s ease-out'; set(); });
    w.addEventListener('pointerleave', () => { rx = 0; ry = 0; cube.style.transition = ''; set(); });
    w.onclick = () => { k++; cube.style.transition = ''; set(); SFX.flip(); };
    grid.appendChild(w);
    return { setK(v) { k = v; cube.style.transition = ''; set(); }, getK() { return k; } };
  });

  const bar = el('div', 'wavebar glass');
  [['Changes', 0, 'var(--teal)'], ['Problems', 1, 'var(--red)'], ['Why', 2, 'var(--amber2)']].forEach(([t, n, col], j) => {
    const b = el('button', j === 0 ? 'on' : '', '<i style="background:' + col + '"></i>' + t);
    b.onclick = () => { bar.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); wave(n); };
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
  if (PHONE) document.body.insertBefore(bar, grid); // phone: the switch sits above the blocks, not over them
  function wave(n) {
    SFX.whoosh();
    cubes.forEach((c, i) => setTimeout(() => {
      const k0 = c.getK(), base = Math.floor(k0 / 4) * 4; let t = base + n; if (t < k0) t += 4;
      c.setK(t); SFX.flip();
    }, (i % 3) * 120 + Math.floor(i / 3) * 200));
  }
  addPager();
})();
