(() => {
  const S = window.SITE, { Ice, lin, flat } = window.IceKit;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const root = document.documentElement;
  const degrees = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);

  /* пружина: значение, которое плавно догоняет цель */
  const spring = (x, stiffness, damping) => ({
    x, v: 0, to: x,
    step(dt) { this.v += ((this.to - this.x) * stiffness - this.v * damping) * dt; this.x += this.v * dt; return this.x; }
  });

  /* ---------- бренд и контакты ---------- */
  document.title = `${S.brand} — производитель мороженого`;
  $$('[data-brand]').forEach(e => { e.textContent = S.brand; });
  $('#own').placeholder = S.brand;
  $('#year').textContent = new Date().getFullYear();
  const phone = $('[data-phone]'), mail = $('[data-mail]');
  phone.textContent = S.phone; phone.href = 'tel:' + S.phone.replace(/[^+\d]/g, '');
  mail.textContent = S.email; mail.href = 'mailto:' + S.email;
  $('[data-address]').textContent = S.address;

  const words = $$('.word');
  words.forEach(w => { for (const ch of S.brand) { const s = document.createElement('span'); s.textContent = ch === ' ' ? '\u00a0' : ch; w.append(s); } });
  let tall = 1.16;
  function fitWords() {
    for (const w of words) {
      w.style.fontSize = '100px';
      const width = [...w.children].reduce((n, s) => n + s.offsetWidth, 0) || 1;
      w.style.fontSize = Math.min((root.clientWidth * .95) / width * 100, innerHeight * .78) + 'px';
    }
    /* большие буквы не должны заходить на заголовок: на низких экранах делаем их ниже */
    const w = words[0], base = parseFloat(w.style.fontSize) * .66;
    tall = root.clientWidth <= 820 ? 1.16 : clamp(($('.intro').offsetTop - w.offsetTop - 16) / base, .7, 1.16);
    if (calm) [...w.children].forEach(s => { s.style.transform = `scaleY(${tall})`; });
  }

  /* ---------- подтёки: одна кривая на весь сайт ---------- */
  const dripLens = n => Array.from({ length: n }, (_, i) => i % 2 ? .06 + .10 * Math.abs(Math.sin(i * 5.3)) : .36 + .64 * Math.abs(Math.sin(i * 2.17 + .6)));
  function dripPath(w, ys) {
    const n = ys.length, step = w / (n - 1);
    let d = `M0 -2H${w}V${ys[n - 1].toFixed(1)}`;
    for (let i = n - 1; i > 0; i--) {
      const x = i * step, nx = (i - 1) * step, mx = (x + nx) / 2;
      d += `C${mx.toFixed(1)} ${ys[i].toFixed(1)} ${mx.toFixed(1)} ${ys[i - 1].toFixed(1)} ${nx.toFixed(1)} ${ys[i - 1].toFixed(1)}`;
    }
    return d + 'Z';
  }
  const count = () => Math.max(9, Math.round(root.clientWidth / 62)) | 1;
  let lens = dripLens(count());
  const drips = [$('#drip1'), $('#drip2')];
  function drawDrips() {
    for (const el of drips) {
      const box = el.parentElement.getBoundingClientRect();
      if (box.top > innerHeight || box.bottom < 0) continue;
      const p = calm ? .8 : clamp((innerHeight * 1.05 - box.top) / (innerHeight * .95));
      const h = el.clientHeight;
      el.firstElementChild.setAttribute('d', dripPath(el.clientWidth, lens.map((l, i) => 10 + l * (h - 14) * clamp(p * (1.15 + .5 * Math.sin(i * 1.7)) , .12, 1))));
    }
  }

  /* ---------- первый экран ---------- */
  const hero = $('.hero'), canvas = $('#ice'), pour = $('.pour'), pourPath = pour.firstElementChild;
  let flavor = S.flavors[0], ice3d = null;
  const col = { ice: lin(flavor.ice), glaze: lin(flavor.glaze || flavor.ice), env: lin(flavor.field) };
  const from = { ...col }, goal = { ...col };
  let mixT = 1, glazeOn = !!flavor.glaze, nuts = flavor.nuts, pourId = 0;

  const yaw = spring(calm ? -.45 : -7, 34, 8.5), pitch = spring(.06, 60, 12), drop = spring(calm ? 0 : 3.6, 46, 9);
  yaw.to = -.45; drop.to = 0;
  let turns = 0, heat = 0, over = false, px = innerWidth / 2, py = innerHeight / 2, dragging = null;

  try { ice3d = new Ice(canvas); ice3d.program('pop'); }
  catch (e) { console.warn(e); ice3d = null; }
  function flatHero() { const s = $('.stage'); s.querySelector('svg')?.remove(); s.insertAdjacentHTML('afterbegin', flat(flavor)); }
  if (!ice3d) { canvas.remove(); flatHero(); $('.temp').hidden = true; }
  const hint = $('#hint'), HINT = touch ? ['Подержите палец, и оно начнёт таять', 'Уберите палец, и оно застынет'] : ['Наведите курсор, и оно начнёт таять', 'Уберите курсор, и оно застынет'];
  hint.textContent = HINT[0];

  function setField(f) {
    root.style.setProperty('--field', f.field);
    $('meta[name=theme-color]').content = f.field;
  }
  function choose(f) {
    if (f === flavor) return;
    if (pourId) { cancelAnimationFrame(pourId); setField(flavor); }
    flavor = f;
    Object.assign(from, { ice: col.ice, glaze: col.glaze, env: col.env });
    Object.assign(goal, { ice: lin(f.ice), glaze: lin(f.glaze || f.ice), env: lin(f.field) });
    mixT = 0;
    if (!ice3d) flatHero();
    if (calm) { setField(f); mixT = 1; Object.assign(col, goal); glazeOn = !!f.glaze; nuts = f.nuts; still(); return; }
    turns++;
    const W = hero.clientWidth, H = hero.clientHeight, t0 = performance.now(), wave = dripLens(count());
    pour.setAttribute('viewBox', `0 0 ${W} ${H}`);
    pourPath.setAttribute('fill', f.field);
    (function run(now) {
      const t = clamp((now - t0) / 1050), k = ease(t);
      pourPath.setAttribute('d', dripPath(W, wave.map(l => lerp(-200, H + 40, k) + l * 190 * Math.sin(Math.PI * Math.min(1, t * 1.1)))));
      if (t < 1) { pourId = requestAnimationFrame(run); return; }
      pourId = 0; setField(f); pourPath.setAttribute('d', '');
    })(t0);
  }

  $('#pick').innerHTML = S.flavors.map((f, i) => `<label style="--c:${f.ice}"><input type="radio" name="flavor" value="${f.id}"${i ? '' : ' checked'}><span>${f.name}</span><i></i></label>`).join('');
  $('#pick').addEventListener('change', e => choose(S.flavors.find(f => f.id === e.target.value)));
  setField(flavor);

  const near = () => {
    const b = canvas.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height * .45;
    return Math.abs(px - cx) < b.height * .2 && Math.abs(py - cy) < b.height * .34;
  };
  hero.addEventListener('pointermove', e => {
    px = e.clientX; py = e.clientY;
    if (dragging !== null) return;
    if (e.pointerType === 'mouse') over = near();
  });
  hero.addEventListener('pointerleave', () => { over = false; px = innerWidth / 2; py = innerHeight / 2; });
  hero.addEventListener('pointerdown', e => {
    if (e.target.closest('a,button,label,input')) return;
    px = e.clientX; py = e.clientY; if (near()) { over = true; dragging = e.clientX; }
  });
  const release = e => { dragging = null; if (e.pointerType !== 'mouse') over = false; };
  addEventListener('pointerup', release); addEventListener('pointercancel', release);

  let quality = Math.min(devicePixelRatio || 1, 1.5), slow = 0, last = 0, heroOn = true, shownDeg = null;
  function sizeHero() {
    if (!ice3d) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const q = Math.min(quality, Math.sqrt(620000 / Math.max(1, w * h)));
    ice3d.size(w * q, h * q);
  }
  function paint(time, melt) {
    const small = root.clientWidth <= 820;
    ice3d.draw({ shape: 'pop', time, melt, ice: col.ice, glaze: col.glaze, env: col.env, glazeOn, nuts, bite: 1,
      yaw: yaw.x, pitch: pitch.x, roll: -.13, view: small ? 3.42 : 3.7, lift: (small ? .15 : -.02) + drop.x });
  }
  function still() { if (ice3d) { sizeHero(); paint(1, 0); } }
  const heroWord = $('.hero > .word');
  const intro = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    if (!heroOn || document.hidden) { last = now; return; }
    const raw = now - last, dt = Math.min(.12, raw / 1000), sub = Math.ceil(dt / .012) || 1; last = now;

    const scrolled = clamp(scrollY / hero.clientHeight);
    heat = clamp(heat + (over ? dt * .42 : -dt * .30));
    const melt = clamp(Math.max(ease(heat), scrolled * 1.25));

    [...heroWord.children].forEach((s, i) => {
      const t = clamp((now - intro - 120 - i * 65) / 900), k = 1 - Math.pow(1 - t, 4);
      const sag = melt * (.10 + .22 * Math.abs(Math.sin(i * 2.3 + 1)));
      s.style.transform = `translateY(${((1 - k) * 130).toFixed(2)}%) scaleY(${(tall + sag).toFixed(4)})`;
    });

    if (ice3d) {
      yaw.to = -.45 - turns * Math.PI * 2 + (px / innerWidth - .5) * 1.5 + Math.sin(now / 1700) * .10;
      pitch.to = .05 + (py / innerHeight - .5) * .22;
      for (let i = 0; i < sub; i++) { yaw.step(dt / sub); pitch.step(dt / sub); drop.step(dt / sub); }
      if (mixT < 1) {
        mixT = Math.min(1, mixT + dt / .55);
        const k = ease(mixT);
        for (const n of ['ice', 'glaze', 'env']) col[n] = from[n].map((v, i) => lerp(v, goal[n][i], k));
        if (mixT > .45) { glazeOn = !!flavor.glaze; nuts = flavor.nuts; }
      }
      const deg = Math.round(lerp(-18, 4, melt));
      if (deg !== shownDeg) { shownDeg = deg; $('#deg').textContent = `${degrees(deg)} °C`; hint.textContent = HINT[over && deg > -2 ? 1 : 0]; }
      paint(now / 1000, melt);
      /* если видеокарта не успевает, уменьшаем чёткость, а не плавность */
      slow = now - intro > 2500 && raw > 23 && raw < 200 ? slow + 1 : Math.max(0, slow - .5);
      if (slow > 24 && quality > .85) { quality *= .8; slow = 0; sizeHero(); }
    }
  }

  /* ---------- ассортимент ---------- */
  const caseEl = $('#case'), picked = new Set();
  caseEl.innerHTML = S.products.map((p, i) => `<article class="item" style="--c:${p.field};--i:${i}" data-id="${p.id}">
    <canvas aria-hidden="true"></canvas><h3>${p.name}</h3><p class="kind">${p.kind}, ${p.weight}</p><p class="made">${p.made}</p>
    <button type="button" aria-pressed="false">Добавить в заявку</button></article>`).join('');
  const POSE = { pop: [-.5, .05, -.10, 3.75, 0], cone: [-.4, .10, -.08, 3.35, .24], cup: [-.3, .20, 0, 3.1, .02], sandwich: [-.72, .12, -.10, 3.1, 0] };
  let shelf = null;
  const cards = $$('.item').map((el, i) => ({ el, p: S.products[i], cv: el.querySelector('canvas'), spin: spring(0, 40, 9), done: false, live: false }));
  function drawCard(c) {
    const [y, pi, r, view, lift] = POSE[c.p.shape], q = Math.min(2, (devicePixelRatio || 1) * (c.live ? 1 : 1.5));
    const w = Math.round(c.cv.clientWidth * q), h = Math.round(c.cv.clientHeight * q);
    if (!w || !h) return;
    shelf.size(w, h);
    shelf.draw({ shape: c.p.shape, ice: lin(c.p.ice), glaze: lin(c.p.glaze || c.p.ice), glazeOn: !!c.p.glaze, nuts: c.p.nuts, bite: c.p.bite, env: lin(c.p.field), yaw: y + c.spin.x, pitch: pi, roll: r, view, lift });
    if (c.cv.width !== w || c.cv.height !== h) { c.cv.width = w; c.cv.height = h; }
    const g = c.cv.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(shelf.canvas, 0, 0);
    c.done = true;
  }
  function fillShelf() {
    try { shelf ||= new Ice(document.createElement('canvas')); }
    catch (e) { cards.forEach(c => { c.cv.insertAdjacentHTML('beforebegin', flat(c.p)); c.cv.remove(); }); return; }
    const queue = cards.filter(c => !c.done);
    (function next() { const c = queue.shift(); if (!c) return; drawCard(c); setTimeout(next, 30); })();
  }
  if (!calm) cards.forEach(c => c.el.addEventListener('pointerenter', e => {
    if (!shelf || c.live || e.pointerType === 'touch') return;
    c.live = true; c.spin.x = 0; c.spin.v = 0; c.spin.to = Math.PI * 2;
    let t = performance.now();
    (function run(now) {
      const dt = clamp((now - t) / 1000, 0, .034); t = now; c.spin.step(dt / 2); c.spin.step(dt / 2);
      const rest = Math.abs(c.spin.to - c.spin.x) < .004 && Math.abs(c.spin.v) < .02;
      if (rest) { c.spin.x = 0; c.live = false; }
      drawCard(c);
      if (!rest) requestAnimationFrame(run);
    })(t);
  }));

  const float = $('#float'), chosen = $('#chosen');
  const plural = n => n % 10 === 1 && n % 100 !== 11 ? 'позиция' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'позиции' : 'позиций';
  let orderSeen = false;
  const syncFloat = () => { float.hidden = !picked.size || orderSeen || heroOn; };
  function syncPicked() {
    cards.forEach(c => { const on = picked.has(c.p.id), b = c.el.querySelector('button'); b.setAttribute('aria-pressed', on); b.textContent = on ? 'В заявке' : 'Добавить в заявку'; b.setAttribute('aria-label', `${b.textContent}: ${c.p.kind}, ${c.p.name}`); });
    const list = S.products.filter(p => picked.has(p.id));
    chosen.innerHTML = list.length ? list.map(p => `<button type="button" data-id="${p.id}" style="--c:${p.field}" aria-label="Убрать из заявки: ${p.name}">${p.name}</button>`).join('')
      : '<span>Позиции пока не выбраны. <a href="#flavors">Выбрать в ассортименте</a></span>';
    if (list.length) float.textContent = `В заявке ${list.length} ${plural(list.length)}. Оформить`;
    root.classList.toggle('picked', !!list.length); syncFloat(); save();
  }
  const toggle = id => { picked.has(id) ? picked.delete(id) : picked.add(id); syncPicked(); };
  caseEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) toggle(b.closest('.item').dataset.id); });
  chosen.addEventListener('click', e => { const b = e.target.closest('button'); if (b) toggle(b.dataset.id); });

  /* ---------- производство ---------- */
  const process = $('#process'), big = $('#big'), curve = $('#curve'), marks = $('#marks');
  $('#steps').innerHTML = S.steps.map(s => `<article><h3>${s.name}</h3><p>${s.text}</p></article>`).join('');
  marks.innerHTML = S.steps.map(s => `<button type="button" aria-label="${s.name}, ${degrees(s.temp)} °C"><b>${degrees(s.temp)}°</b>${s.name}</button>`).join('');
  const arts = $$('#steps article'), btns = $$('#marks button');
  const [rail, line] = curve.querySelectorAll('path'), dot = curve.querySelector('circle');
  let pts = [], atStep = -1;
  function drawCurve() {
    const w = curve.clientWidth, h = curve.clientHeight, n = S.steps.length, cw = w / n;
    const ts = S.steps.map(s => s.temp), hi = Math.max(...ts), lo = Math.min(...ts);
    pts = ts.map((t, i) => [cw * (i + .5), 14 + (hi - t) / (hi - lo) * (h - 28)]);
    let d = `M${pts[0]}`;
    for (let i = 1; i < n; i++) { const m = (pts[i - 1][0] + pts[i][0]) / 2; d += `C${m} ${pts[i - 1][1]} ${m} ${pts[i][1]} ${pts[i]}`; }
    rail.setAttribute('d', d); line.setAttribute('d', d);
  }
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const fields = S.steps.map(s => hex(s.field));
  function drawProcess() {
    const b = process.getBoundingClientRect(), n = S.steps.length - 1;
    if (b.top > innerHeight || b.bottom < 0) return;
    const p = clamp(-b.top / (b.height - innerHeight)) * n, i = Math.min(n - 1, Math.floor(p)), f = ease(clamp((p - i - .2) / .6));
    const temp = Math.round(lerp(S.steps[i].temp, S.steps[i + 1].temp, f));
    big.textContent = `${degrees(temp)}°`;
    process.style.backgroundColor = `rgb(${fields[i].map((v, k) => Math.round(lerp(v, fields[i + 1][k], f)))})`;
    /* точка идёт по той же кривой, что и линия */
    const u = f, a = pts[i], c = pts[i + 1], q = 1 - u;
    const x = q ** 3 * a[0] + 3 * q * u * (a[0] + c[0]) / 2 + u ** 3 * c[0];
    const y = q ** 3 * a[1] + 3 * q * q * u * a[1] + 3 * q * u * u * c[1] + u ** 3 * c[1];
    dot.setAttribute('cx', x); dot.setAttribute('cy', y);
    line.style.strokeDasharray = `${along(x)} 2`;
    const s = i + (f > .5 ? 1 : 0);
    if (s !== atStep) {
      atStep = s;
      arts.forEach((el, k) => { el.className = k === s ? 'on' : k < s ? 'past' : ''; });
      btns.forEach((el, k) => k === s ? el.setAttribute('aria-current', 'step') : el.removeAttribute('aria-current'));
    }
  }
  /* доля длины кривой слева от x */
  let table = [];
  function measureCurve() {
    const L = line.getTotalLength(), N = 160; table = [];
    for (let i = 0; i <= N; i++) table.push(line.getPointAtLength(L * i / N).x);
  }
  function along(x) {
    let i = table.findIndex(v => v >= x); if (i < 0) return 1; if (!i) return 0;
    return (i - 1 + (x - table[i - 1]) / ((table[i] - table[i - 1]) || 1)) / (table.length - 1);
  }
  marks.addEventListener('click', e => {
    const k = btns.indexOf(e.target.closest('button')); if (k < 0) return;
    scrollTo({ top: process.offsetTop + (process.offsetHeight - innerHeight) * k / (S.steps.length - 1), behavior: calm ? 'auto' : 'smooth' });
  });

  /* ---------- обёртка с вашим именем ---------- */
  const own = $('#own'), packName = $('#packname'), pack = $('#pack'), packSvg = pack.querySelector('svg');
  let teeth = 'M0 0';
  for (let y = 0; y < 330; y += 22) teeth += `L13 ${y + 11}L0 ${y + 22}`;
  teeth += 'L720 330'; for (let y = 330; y > 0; y -= 22) teeth += `L707 ${y - 11}L720 ${y - 22}`;
  $('#packpath').setAttribute('d', teeth + 'Z');
  function nameIt(animate) {
    packName.textContent = own.value.trim() || S.brand;
    packName.style.fontSize = '190px';
    const w = packName.getComputedTextLength();
    if (w > 540) packName.style.fontSize = 190 * 540 / w + 'px';
    if (animate && !calm) packName.animate([{ transform: 'scale(1.05,.94)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' });
    packName.style.transformOrigin = '360px 176px';
  }
  own.addEventListener('input', () => { nameIt(true); save(); });
  $('#tones').innerHTML = S.flavors.map((f, i) => `<label style="--c:${f.field}"><input type="radio" name="tone" value="${f.field}" aria-label="${f.name}"${i ? '' : ' checked'}><i></i></label>`).join('');
  $('#tones').addEventListener('change', e => { pack.style.setProperty('--tone', e.target.value); save(); });
  if (!calm) {
    const rx = spring(0, 120, 16), ry = spring(0, 120, 16); let going = false, t = 0;
    const run = now => {
      const dt = clamp((now - t) / 1000, 0, .034); t = now; rx.step(dt); ry.step(dt);
      packSvg.style.transform = `rotate(-5deg) rotateX(${rx.x.toFixed(2)}deg) rotateY(${ry.x.toFixed(2)}deg)`;
      going = Math.abs(rx.to - rx.x) + Math.abs(ry.to - ry.x) + Math.abs(rx.v) + Math.abs(ry.v) > .02;
      if (going) requestAnimationFrame(run);
    };
    const wake = () => { if (!going) { going = true; t = performance.now(); requestAnimationFrame(run); } };
    pack.addEventListener('pointermove', e => { const b = pack.getBoundingClientRect(); ry.to = ((e.clientX - b.left) / b.width - .5) * 26; rx.to = -((e.clientY - b.top) / b.height - .5) * 22; wake(); });
    pack.addEventListener('pointerleave', () => { rx.to = ry.to = 0; wake(); });
  }

  /* ---------- заявка ---------- */
  const form = $('#form'), status = $('#status'), KEY = 'noname-draft';
  const fail = (id, text) => { $('#e-' + id).textContent = text; const f = $('#' + id); f.setAttribute('aria-invalid', !!text); f.setAttribute('aria-describedby', 'e-' + id); return !text; };
  const checkName = () => fail('fname', form.elements.name.value.trim() ? '' : 'Напишите имя, чтобы мы знали, как к вам обращаться.');
  const checkPhone = () => fail('fphone', form.elements.phone.value.replace(/\D/g, '').length >= 7 ? '' : 'Укажите телефон полностью, вместе с кодом.');
  form.addEventListener('input', e => {
    if (e.target.getAttribute('aria-invalid') === 'true') (e.target.name === 'name' ? checkName : checkPhone)();
    status.textContent = ''; save();
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const okName = checkName(), okPhone = checkPhone();
    if (!okName || !okPhone) { $(okName ? '#fphone' : '#fname').focus(); return; }
    status.className = 'status';
    if (!S.formEndpoint) { status.textContent = 'Поля заполнены верно, но заявка никуда не ушла: в демо-версии отправка ещё не подключена.'; return; }
    const btn = form.querySelector('[type=submit]'); btn.disabled = true;
    try {
      const r = await fetch(S.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        name: form.elements.name.value.trim(), phone: form.elements.phone.value.trim(), note: form.elements.note.value.trim(), brand: own.value.trim(),
        products: S.products.filter(p => picked.has(p.id)).map(p => `${p.kind}: ${p.name}`) }) });
      if (!r.ok) throw new Error(r.status);
      form.reset(); picked.clear(); syncPicked();
      status.textContent = 'Заявка отправлена. Мы перезвоним по указанному телефону.';
    } catch (err) {
      status.className = 'status bad';
      status.textContent = `Заявка не отправилась. Проверьте интернет и попробуйте ещё раз или позвоните: ${S.phone}.`;
    }
    btn.disabled = false;
  });

  /* черновик живёт до закрытия вкладки */
  let ready = false;
  function save() {
    if (!ready) return;
    try { sessionStorage.setItem(KEY, JSON.stringify({ own: own.value, tone: $('#tones :checked').value, name: form.elements.name.value, phone: form.elements.phone.value, note: form.elements.note.value, picked: [...picked] })); } catch (e) { /* хранилище недоступно */ }
  }
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY) || '{}');
    own.value = d.own || ''; for (const n of ['name', 'phone', 'note']) form.elements[n].value = d[n] || '';
    (d.picked || []).forEach(id => S.products.some(p => p.id === id) && picked.add(id));
    const tone = $$('#tones input').find(i => i.value === d.tone); if (tone) { tone.checked = true; pack.style.setProperty('--tone', tone.value); }
  } catch (e) { /* черновика нет */ }
  ready = true;

  /* ---------- меню на телефоне ---------- */
  const menu = $('#menu'), burger = $('.burger');
  const setMenu = on => { menu.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); burger.textContent = on ? 'Закрыть' : 'Меню'; };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });

  /* ---------- запуск ---------- */
  const see = (el, cb, opt) => new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), opt).observe(el);
  see(hero, on => { heroOn = on; syncFloat(); });
  see($('#contacts'), on => { orderSeen = on; syncFloat(); }, { threshold: .15 });
  if (!calm) caseEl.classList.add('wait');
  let filled = false;
  see($('#flavors'), on => { if (on && !filled) { filled = true; fillShelf(); } }, { rootMargin: '500px 0px' });
  const opened = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { caseEl.classList.remove('wait'); opened.disconnect(); } }, { threshold: .12 });
  opened.observe(caseEl);

  const footWord = $('footer .word');
  function onScroll() {
    drawDrips(); drawProcess();
    const b = footWord.getBoundingClientRect();
    if (b.top < innerHeight && b.bottom > 0) {
      const p = calm ? 1 : clamp((innerHeight - b.top) / (b.height * 1.25));
      [...footWord.children].forEach((s, i) => { s.style.transform = `scaleY(${(.35 + .85 * ease(clamp(p * 1.5 - i * .07))).toFixed(3)})`; });
    }
  }
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
  let lastW = 0;
  function layout() {
    const w = root.clientWidth;
    fitWords(); lens = dripLens(count()); drawCurve(); measureCurve(); sizeHero(); nameIt(false); onScroll();
    if (calm) still();
    if (filled && w !== lastW && shelf) { cards.forEach(c => { c.done = false; }); fillShelf(); }
    lastW = w;
  }
  addEventListener('resize', layout);
  syncPicked(); layout();
  document.fonts?.ready.then(layout);
  if (!calm) requestAnimationFrame(t => { last = t; frame(t); });
})();
