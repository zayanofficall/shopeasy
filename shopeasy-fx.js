/* ShopEasy FX + fixes. Load AFTER the main inline script, just before </body>:
   <script src="./shopeasy-fx.js"></script> */
(() => {
'use strict';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOUCH = matchMedia('(hover: none)').matches;
let first = true, fromHash = false, autoId = null;

/* ================= CSS ================= */
const css = `
.gap-2\\.5{gap:.625rem}.gap-1\\.5{gap:.375rem}.p-1\\.5{padding:.375rem}.p-2\\.5{padding:.625rem}.m-2\\.5{margin:.625rem}
.py-1\\.5{padding-top:.375rem;padding-bottom:.375rem}.py-2\\.5{padding-top:.625rem;padding-bottom:.625rem}.px-2\\.5{padding-left:.625rem;padding-right:.625rem}
#fxBar{position:fixed;top:0;left:0;height:4px;width:0;background:linear-gradient(90deg,#c8f35a,#9c7458,#2563eb);z-index:2000}
#fxGlow{position:fixed;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;pointer-events:none;z-index:0;opacity:0;transition:opacity .4s;background:radial-gradient(circle,rgba(200,243,90,.16),transparent 65%)}
.fx-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}
.rv{opacity:0}.rv.in{opacity:1;animation:var(--rv,revUp) .9s cubic-bezier(.22,1,.36,1) backwards}
.rv-l{--rv:revL}.rv-r{--rv:revR}.rv-z{--rv:revZ}
@keyframes revUp{from{opacity:0;transform:translateY(70px)}}
@keyframes revL{from{opacity:0;transform:translateX(-120px) rotate(-4deg)}}
@keyframes revR{from{opacity:0;transform:translateX(120px) rotate(4deg)}}
@keyframes revZ{from{opacity:0;transform:scale(.6) rotate(-6deg)}}
.fx-ch{display:inline-block;opacity:0;animation:chIn .7s cubic-bezier(.22,1,.36,1) forwards}
@keyframes chIn{from{opacity:0;transform:translateY(50px) rotate(10deg) scale(.5)}to{opacity:1;transform:none}}
.bento-hero-box .col-md-6:first-child .badge,.bento-hero-box .col-md-6:first-child p,.bento-hero-box .col-md-6:first-child .btn{animation:swapIn .8s cubic-bezier(.22,1,.36,1) both}
.bento-hero-box .col-md-6:first-child .btn:nth-of-type(2){animation-delay:.12s}
.bento-hero-box .col-md-6.text-center img{animation:heroPop 1s cubic-bezier(.2,1.2,.3,1) both,floatSlow 5.5s 1s ease-in-out infinite}
@keyframes swapIn{from{opacity:0;transform:translateX(-60px)}}
@keyframes heroPop{from{opacity:0;transform:scale(.55) rotate(-14deg) translateX(80px)}}
.hero-orb{animation:orbDrift 9s ease-in-out infinite alternate}
@keyframes orbDrift{to{border-radius:42% 58% 60% 40%;filter:blur(70px)}}
.ticker{overflow:hidden;border-radius:999px;border:1px solid var(--border-color);background:var(--bg-surface);padding:.8rem 0;margin-bottom:1.5rem}
.ticker-track{display:flex;gap:2.5rem;width:max-content;animation:marquee 30s linear infinite}
.ticker:hover .ticker-track{animation-play-state:paused}
.ticker span{font-weight:800;white-space:nowrap;letter-spacing:.05em;font-size:.85rem}.ticker span b{color:var(--accent-warm);margin-right:2.5rem}
@keyframes marquee{to{transform:translateX(-50%)}}
.fx-bump{animation:bump .6s cubic-bezier(.2,1.6,.4,1)}
@keyframes bump{40%{transform:translate(-50%,-50%) scale(1.9)}}
.fx-rip{position:absolute;border-radius:50%;background:rgba(255,255,255,.6);transform:scale(0);animation:rip .6s linear;pointer-events:none}
@keyframes rip{to{transform:scale(4);opacity:0}}
.fx-conf{position:fixed;width:10px;height:14px;z-index:3000;pointer-events:none;animation:conf 1.2s cubic-bezier(.1,.8,.3,1) forwards}
@keyframes conf{to{transform:translate(var(--dx),var(--dy)) rotate(var(--rot));opacity:0}}
.lab-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:1.1rem}
.lab-tile{height:220px;padding:1rem;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center}
.lab-stage{flex:1;display:flex;align-items:center;justify-content:center;width:100%;perspective:600px}
.lab-name{font-size:.78rem;font-weight:700;color:var(--text-secondary)}
.ball{width:46px;height:46px;border-radius:50%;background:var(--accent-primary);box-shadow:0 0 0 2px var(--border-strong);animation:ballB 1s cubic-bezier(.3,0,.7,1) infinite alternate}
@keyframes ballB{from{transform:translateY(-38px) scaleY(1.1)}to{transform:translateY(38px) scale(1.3,.7)}}
.pulse{width:34px;height:34px;border-radius:50%;background:var(--accent-warm);position:relative}
.pulse::before,.pulse::after{content:'';position:absolute;inset:0;border-radius:50%;border:3px solid var(--accent-warm);animation:pulseBig 1.8s ease-out infinite}
.pulse::after{animation-delay:.9s}
@keyframes pulseBig{from{transform:scale(1);opacity:.9}to{transform:scale(3.4);opacity:0}}
.orbit{width:110px;height:110px;position:relative;border:1px dashed var(--border-strong);border-radius:50%;animation:fxSpin 5s linear infinite}
.orbit::after{content:'';position:absolute;inset:38px;border-radius:50%;background:var(--accent-primary)}
.orbit i{position:absolute;top:-9px;left:50%;margin-left:-9px;width:18px;height:18px;border-radius:50%;background:#2563eb}
@keyframes fxSpin{to{transform:rotate(360deg)}}
.flip{width:120px;height:130px;position:relative;transform-style:preserve-3d;transition:transform .8s cubic-bezier(.2,1.2,.3,1)}
.lab-tile:hover .flip{transform:rotateY(180deg)}
.flip div{position:absolute;inset:0;backface-visibility:hidden;border-radius:16px;display:flex;align-items:center;justify-content:center;font-weight:800}
.flip .f1{background:var(--text-primary);color:var(--bg-surface)}.flip .f2{background:var(--accent-primary);color:#111613;transform:rotateY(180deg)}
.tw{font-family:monospace;font-weight:700;width:0;overflow:hidden;white-space:nowrap;border-right:3px solid var(--accent-warm);animation:typing 3.2s steps(17) infinite alternate,blink .7s step-end infinite}
@keyframes typing{to{width:17ch}}@keyframes blink{50%{border-color:transparent}}
.blob{width:100px;height:100px;background:linear-gradient(135deg,#c8f35a,#9c7458);animation:blob 6s ease-in-out infinite}
@keyframes blob{0%,100%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%}50%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%;transform:rotate(180deg) scale(1.15)}}
.wave span{display:inline-block;font-weight:800;font-size:1.3rem;animation:wave 1.2s ease-in-out infinite}
@keyframes wave{50%{transform:translateY(-16px);color:var(--accent-warm)}}
.ring{stroke:var(--accent-primary);stroke-linecap:round;stroke-dasharray:251;stroke-dashoffset:251;transform:rotate(-90deg);transform-origin:50% 50%;animation:ringFill 3s ease-in-out infinite}
@keyframes ringFill{0%{stroke-dashoffset:251}60%,100%{stroke-dashoffset:25}}
.bell{font-size:3rem;color:var(--accent-warm);transform-origin:top center;animation:jelly 1.8s infinite}
@keyframes jelly{0%,100%{transform:rotate(0)}15%{transform:rotate(18deg)}30%{transform:rotate(-16deg)}45%{transform:rotate(10deg)}60%{transform:rotate(-6deg)}75%{transform:rotate(2deg)}}
.shine{font-size:1.7rem;font-weight:800;background:linear-gradient(90deg,var(--text-primary) 20%,#8fb82a 40%,#9c7458 60%,var(--text-primary) 80%);background-size:250% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shine 2.5s linear infinite}
@keyframes shine{to{background-position:-250% center}}
.cube{width:70px;height:70px;position:relative;transform-style:preserve-3d;animation:cube 8s linear infinite}
.cube b{position:absolute;inset:0;border:2px solid var(--text-primary);background:rgba(200,243,90,.3);display:flex;align-items:center;justify-content:center;font-weight:800}
.cube b:nth-child(1){transform:translateZ(35px)}.cube b:nth-child(2){transform:rotateY(90deg) translateZ(35px)}.cube b:nth-child(3){transform:rotateY(180deg) translateZ(35px)}
.cube b:nth-child(4){transform:rotateY(-90deg) translateZ(35px)}.cube b:nth-child(5){transform:rotateX(90deg) translateZ(35px)}.cube b:nth-child(6){transform:rotateX(-90deg) translateZ(35px)}
@keyframes cube{from{transform:rotateX(-20deg) rotateY(0)}to{transform:rotateX(340deg) rotateY(360deg)}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

/* ================= BUG FIXES ================= */
// 1. Product catalog was re-seeded (admin edits/deletes lost) whenever it had <100 items. Keep saved data.
const _init = StoreDB.init;
StoreDB.init = function (force) {
  const saved = !force ? localStorage.getItem(KEYS.PRODUCTS) : null;
  _init.call(this, force);
  if (saved) localStorage.setItem(KEYS.PRODUCTS, saved);
  const users = this.get(KEYS.USERS, []);
  if (!users.some(u => u.role === 'admin')) {
    users.unshift({ id: 'USR-ADMIN-01', name: 'Store Administrator', email: 'admin@shopeasy.com', password: 'admin123', role: 'admin' });
    this.set(KEYS.USERS, users);
  }
};
// 2. Never keep the password inside the "currentUser" session record.
const _set = StoreDB.set;
StoreDB.set = function (k, v) {
  if (k === KEYS.CURRENT_USER && v && v.password) { const { password, ...rest } = v; v = rest; }
  return _set.call(this, k, v);
};
// 3. Strip characters that break innerHTML / inline handlers (XSS + apostrophe bugs).
const clean = ids => ids.forEach(id => { const el = document.getElementById(id); if (el) el.value = el.value.replace(/[<>"`]/g, '').replace(/'/g, '\u2019'); });
const wrapClean = (fn, ids) => function (e) { clean(ids); return fn.call(this, e); };
saveAdminProduct = wrapClean(saveAdminProduct, ['adminProdTitle', 'adminProdDesc']);
saveAdminCategory = wrapClean(saveAdminCategory, ['adminCatName']);
handleSignupSubmit = wrapClean(handleSignupSubmit, ['signupName']);
submitOrderPlacement = wrapClean(submitOrderPlacement, ['chkFullName', 'chkAddress']);
// 4. Confirm before destructive admin actions.
const _dp = deleteAdminProduct;
deleteAdminProduct = id => { if (confirm('Delete this product permanently?')) _dp(id); };
const _dc = deleteAdminCategory;
deleteAdminCategory = id => {
  const c = StoreDB.get(KEYS.CATEGORIES, []).find(x => x.id === id);
  const n = c ? StoreDB.get(KEYS.PRODUCTS, []).filter(p => p.category === c.name).length : 0;
  if (confirm(n ? `This category has ${n} products. Delete anyway?` : 'Delete this category?')) _dc(id);
};
// 5. Browser Back button: routes used replaceState, so history never grew.
window.addEventListener('hashchange', () => { fromHash = true; setTimeout(() => fromHash = false, 0); }, true);
const _rs = history.replaceState.bind(history);
history.replaceState = function (s, t, u) {
  if (!fromHash && typeof u === 'string' && u.startsWith('#') && u !== location.hash) return history.pushState(s, t, u);
  return _rs(s, t, u);
};
// 6. Product cards re-played their entrance animation on every wishlist click / filter change.
const _nav = navigateTo;
navigateTo = function (r, o) { first = true; return _nav(r, o); };
const _card = renderProductCardHTML;
renderProductCardHTML = function () { const h = _card.apply(this, arguments); return first ? h : h.replace('stagger-card', ''); };

/* ================= HOME EXTRAS ================= */
const _rh = renderHomeView;
const CANVAS = '<canvas class="fx-canvas" id="fxParticles"></canvas>';
renderHomeView = function () {
  let h = _rh();
  const P = StoreDB.get(KEYS.PRODUCTS, []), C = StoreDB.get(KEYS.CATEGORIES, []);
  const avg = P.length ? P.reduce((s, p) => s + parseFloat(p.rating || 4.8), 0) / P.length : 4.8;
  const stock = P.reduce((s, p) => s + (+p.stock || 0), 0);
  const words = ['FREE EXPRESS SHIPPING', 'CASH ON DELIVERY', 'LIVE ORDER TRACKING', '100+ CURATED PRODUCTS', 'WISHLIST & DARK MODE', 'NEW DROPS EVERY WEEK'];
  const tk = words.map(w => `<span><b>\u2726</b>${w}</span>`).join('');
  const ticker = `<div class="ticker"><div class="ticker-track">${tk}${tk}</div></div>`;
  const stat = (n, d, label, ic) => `<div class="col-6 col-md-3"><div class="se-card se-card-hover p-4 text-center h-100"><i class="bi ${ic} fs-2" style="color:var(--accent-warm)"></i><div class="display-5 fw-bold" data-count="${n}" data-dec="${d}">0</div><div class="small fw-semibold" style="color:var(--text-muted)">${label}</div></div></div>`;
  const stats = `<div class="row g-3 mb-5">${stat(P.length, 0, 'Products', 'bi-box-seam-fill')}${stat(C.length, 0, 'Categories', 'bi-grid-fill')}${stat(avg.toFixed(1), 1, 'Average rating', 'bi-star-fill')}${stat(stock, 0, 'Units in stock', 'bi-bag-check-fill')}</div>`;
  const wave = 'SHOPEASY'.split('').map((c, i) => `<span style="animation-delay:${i * .1}s">${c}</span>`).join('');
  const tile = (stage, name) => `<div class="se-card se-card-hover lab-tile"><div class="lab-stage">${stage}</div><div class="lab-name">${name}</div></div>`;
  const lab = `<section class="mb-5"><div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4"><div>
    <span class="badge rounded-pill px-3 py-2 mb-2" style="background:var(--accent-primary);color:var(--accent-on-primary)">Animation Lab</span>
    <h3 class="fw-bold mb-1">Every animation, in one place</h3>
    <p class="small mb-0" style="color:var(--text-secondary)">Hover, click and scroll. Also running on this page: scroll progress bar, particle field, cursor spotlight, 3D card tilt, magnetic buttons, button ripples, scroll reveals, count-ups, auto-rotating hero.</p></div>
    <button type="button" class="btn btn-dark-pill" onclick="fxConfetti(event)">\uD83C\uDF89 Celebrate</button></div>
    <div class="lab-grid">
    ${tile('<div class="ball"></div>', 'Squash &amp; bounce')}
    ${tile('<div class="pulse"></div>', 'Radar pulse')}
    ${tile('<div class="orbit"><i></i></div>', 'Orbit')}
    ${tile('<div class="flip"><div class="f1">Hover me</div><div class="f2">3D Flip!</div></div>', '3D flip card')}
    ${tile('<div class="tw">Shop. Click. Wow!</div>', 'Typewriter')}
    ${tile('<div class="blob"></div>', 'Morphing blob')}
    ${tile(`<div class="wave">${wave}</div>`, 'Wave text')}
    ${tile('<svg width="110" height="110" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="var(--border-strong)" stroke-width="9"/><circle class="ring" cx="50" cy="50" r="40" fill="none" stroke-width="9"/></svg>', 'Progress ring')}
    ${tile('<i class="bi bi-bell-fill bell"></i>', 'Jelly bell')}
    ${tile('<div class="shine">ShopEasy</div>', 'Shimmer text')}
    ${tile('<button type="button" class="btn btn-lime" onclick="fxConfetti(event)">Confetti!</button>', 'Ripple + confetti')}
    ${tile('<div class="cube"><b>1</b><b>2</b><b>3</b><b>4</b><b>5</b><b>6</b></div>', '3D cube')}
    </div></section>`;
  h = h.replace('<!-- BENTO HERO GRID -->', ticker + '<!-- BENTO HERO GRID -->');
  h = h.replace('<div class="hero-orb"', CANVAS + '<div class="hero-orb"');
  h = h.replace('<!-- FEATURED CURATED PRODUCTS SECTION -->', stats + lab + '<!-- FEATURED CURATED PRODUCTS SECTION -->');
  return h;
};

function heroFx() {
  const h = document.querySelector('.bento-hero-box h1');
  if (!h || h.dataset.fx) return;
  h.dataset.fx = 1;
  let i = 0;
  h.innerHTML = h.textContent.trim().split(/\s+/).map(w =>
    `<span style="display:inline-block;white-space:nowrap">${[...w].map(c => `<span class="fx-ch" style="animation-delay:${(i++) * .035}s">${c}</span>`).join('')}</span>`).join(' ');
}

function swapHero(i) {
  AppState.activeHeroSwatch = i;
  clearInterval(autoId); startAuto();
  const root = document.getElementById('appViewport');
  const box = root.querySelector('.bento-hero-box'), sw = root.querySelector('.color-swatch-btn');
  if (!box || !sw) { renderApp(); return; }
  const t = document.createElement('div'); t.innerHTML = _rh();
  const nb = t.querySelector('.bento-hero-box');
  nb.insertAdjacentHTML('afterbegin', CANVAS);
  box.replaceWith(nb);
  sw.parentElement.replaceWith(t.querySelector('.color-swatch-btn').parentElement);
  heroFx(); bindTilt(nb);
}
selectHeroSwatch = swapHero;
function startAuto() {
  if (RM) return;
  autoId = setInterval(() => {
    if (AppState.route === 'home' && !document.hidden && !document.querySelector('.modal.show'))
      swapHero((AppState.activeHeroSwatch + 1) % HERO_SWATCHES.length);
  }, 6500);
}

/* reveal / count-up / tilt / magnetic */
let io = null;
function countUp(el) {
  const to = parseFloat(el.dataset.count), d = +el.dataset.dec || 0, t0 = performance.now();
  (function s(t) {
    const p = Math.min((t - t0) / 1800, 1), e = 1 - Math.pow(1 - p, 4);
    el.textContent = (to * e).toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (p < 1) requestAnimationFrame(s);
  })(t0);
}
function bindTilt(scope) {
  if (TOUCH || RM) return;
  scope.querySelectorAll('.btn-lime').forEach(b => {
    if (b.dataset.mag) return; b.dataset.mag = 1;
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; });
    b.addEventListener('mouseleave', () => b.style.transform = '');
  });
}
function homeFx() {
  const root = document.getElementById('appViewport');
  heroFx(); bindTilt(root);
  if (io) io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (e.target.dataset.count !== undefined) countUp(e.target);
    io.unobserve(e.target);
  }), { threshold: .12 });
  root.querySelectorAll('.stagger-card').forEach((el, i) => { el.classList.remove('stagger-card'); el.classList.add('rv', 'rv-z'); el.style.animationDelay = (i % 4) * 90 + 'ms'; io.observe(el); });
  const vars = ['', 'rv-l', 'rv-r', 'rv-z'];
  [...root.querySelectorAll('.se-card,.ticker,.rv-hd')].filter(el => !el.closest('.rv')).forEach((el, i) => {
    el.classList.add('rv'); if (vars[i % 4]) el.classList.add(vars[i % 4]); io.observe(el);
  });
  root.querySelectorAll('[data-count]').forEach(el => io.observe(el));
  if (!TOUCH && !RM) root.querySelectorAll('.se-card-hover').forEach(c => {
    if (c.dataset.tilt) return; c.dataset.tilt = 1;
    c.addEventListener('mousemove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(700px) rotateX(${-y * 9}deg) rotateY(${x * 11}deg) translateY(-6px)`;
    });
    c.addEventListener('mouseleave', () => c.style.transform = '');
  });
}
const _ra = renderApp;
renderApp = function () {
  _ra(); first = false;
  if (AppState.route === 'home') homeFx();
};
const _atc = addToCart;
addToCart = function () {
  _atc.apply(this, arguments);
  const b = document.getElementById('navCartBadge');
  if (b) { b.classList.remove('fx-bump'); void b.offsetWidth; b.classList.add('fx-bump'); }
};

/* ================= GLOBAL EFFECTS ================= */
const bar = Object.assign(document.createElement('div'), { id: 'fxBar' });
const glow = Object.assign(document.createElement('div'), { id: 'fxGlow' });
document.body.append(bar, glow);
addEventListener('scroll', () => {
  const y = scrollY, m = document.documentElement.scrollHeight - innerHeight;
  bar.style.width = (m > 0 ? y / m * 100 : 0) + '%';
  if (!RM) document.querySelectorAll('.hero-orb').forEach(o => o.style.transform = `translateY(${y * .18}px) scale(${1 + y / 2500})`);
}, { passive: true });
addEventListener('pointermove', e => {
  if (TOUCH || RM) return;
  glow.style.opacity = AppState.route === 'home' ? 1 : 0;
  glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px';
}, { passive: true });
document.addEventListener('click', e => {
  const b = e.target.closest('.btn-lime'); if (!b || RM) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height), sp = document.createElement('span');
  sp.className = 'fx-rip'; sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  b.appendChild(sp); setTimeout(() => sp.remove(), 650);
});
window.fxConfetti = function (e) {
  if (RM) return;
  const x = e.clientX || innerWidth / 2, y = e.clientY || innerHeight / 2, cols = ['#c8f35a', '#9c7458', '#2563eb', '#f97316', '#10b981', '#ec4899'];
  for (let i = 0; i < 44; i++) {
    const d = document.createElement('i'), a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 230;
    d.className = 'fx-conf';
    d.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]};--dx:${Math.cos(a) * v}px;--dy:${Math.sin(a) * v + 140}px;--rot:${Math.random() * 900 - 450}deg`;
    document.body.appendChild(d); setTimeout(() => d.remove(), 1300);
  }
};

/* particle field inside the hero card */
const pts = Array.from({ length: 48 }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .0008, vy: (Math.random() - .5) * .0008, r: 1.5 + Math.random() * 2.5, c: ['200,243,90', '156,116,88', '37,99,235'][Math.floor(Math.random() * 3)] }));
(function loop() {
  const c = document.getElementById('fxParticles');
  if (c && AppState.route === 'home' && !document.hidden && !RM) {
    if (c.width !== c.clientWidth || c.height !== c.clientHeight) { c.width = c.clientWidth; c.height = c.clientHeight; }
    const g = c.getContext('2d'), W = c.width, H = c.height;
    g.clearRect(0, 0, W, H);
    pts.forEach(p => { p.x = (p.x + p.vx + 1) % 1; p.y = (p.y + p.vy + 1) % 1; });
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot((a.x - b.x) * W, (a.y - b.y) * H);
        if (d < 110) { g.strokeStyle = `rgba(${a.c},${.35 * (1 - d / 110)})`; g.beginPath(); g.moveTo(a.x * W, a.y * H); g.lineTo(b.x * W, b.y * H); g.stroke(); }
      }
      g.fillStyle = `rgba(${a.c},.65)`; g.beginPath(); g.arc(a.x * W, a.y * H, a.r, 0, 7); g.fill();
    }
  }
  requestAnimationFrame(loop);
})();

startAuto();
})();
