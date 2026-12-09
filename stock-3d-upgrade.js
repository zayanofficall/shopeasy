/* ShopEasy upgrade: 3D animation + stock system.
   Add this line right before </body> in your HTML (after the main <script>):
   <script src="./stock-3d-upgrade.js"></script> */
(function () {
  const W = window;
  const $ = id => document.getElementById(id);
  const getStock = p => { const s = Number(p && p.stock); return Number.isFinite(s) ? Math.max(0, Math.floor(s)) : 0; };
  const prods = () => StoreDB.get(KEYS.PRODUCTS, []);
  const findProd = id => prods().find(p => p.id === id);
  W.getStock = getStock;

  function adjust(items, sign) {
    const list = prods();
    items.forEach(i => { const p = list.find(x => x.id === i.id); if (p) p.stock = Math.max(0, getStock(p) + sign * i.quantity); });
    StoreDB.set(KEYS.PRODUCTS, list);
  }
  const badge = p => {
    const s = getStock(p);
    return s <= 0 ? '<span class="badge rounded-pill bg-danger">Out of stock</span>'
      : s <= 5 ? `<span class="badge rounded-pill bg-warning text-dark">Low: ${s}</span>`
      : `<span class="badge rounded-pill bg-success">${s} in stock</span>`;
  };

  /* ---------- CSS (3D + out-of-stock) ---------- */
  document.head.insertAdjacentHTML('beforeend', `<style>
    .stagger-card{animation-name:cardIn3D;perspective:1000px}
    @keyframes cardIn3D{from{opacity:0;transform:perspective(900px) rotateX(-16deg) translateY(30px) scale(.94)}to{opacity:1;transform:perspective(900px) rotateX(0) translateY(0) scale(1)}}
    .cube-scene{width:104px;height:104px;perspective:520px;margin:6px auto 24px}
    .cube{width:100%;height:100%;position:relative;transform-style:preserve-3d;animation:spinCube 16s linear infinite}
    .cube:hover{animation-play-state:paused}
    .cube-face{position:absolute;inset:0;border-radius:12px;overflow:hidden;border:2px solid var(--bg-surface)}
    .cube-face img{width:100%;height:100%;object-fit:cover}
    .cube-face:nth-child(1){transform:translateZ(52px)}
    .cube-face:nth-child(2){transform:rotateY(90deg) translateZ(52px)}
    .cube-face:nth-child(3){transform:rotateY(180deg) translateZ(52px)}
    .cube-face:nth-child(4){transform:rotateY(-90deg) translateZ(52px)}
    .cube-face:nth-child(5){transform:rotateX(90deg) translateZ(52px)}
    .cube-face:nth-child(6){transform:rotateX(-90deg) translateZ(52px)}
    @keyframes spinCube{from{transform:rotateX(-20deg) rotateY(0)}to{transform:rotateX(-20deg) rotateY(360deg)}}
    .oos-ribbon{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(13,11,10,.55);color:#fff;font-weight:800;letter-spacing:.08em;text-transform:uppercase;font-size:.85rem;pointer-events:none}
    .is-oos img{filter:grayscale(1) brightness(.75)}
    .btn-oos{display:inline-flex;align-items:center;gap:.4rem;padding:.45rem .9rem;border-radius:999px;background:rgba(220,53,69,.12);color:#dc3545;border:1px solid rgba(220,53,69,.35);font-weight:700;font-size:.8rem;white-space:nowrap}
    @media (prefers-reduced-motion:reduce){.cube{animation:none}.stagger-card{animation-name:fadeSlideUp}}
  </style>`);

  /* ---------- 3D tilt on cards + hero ---------- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let active = null;
    const reset = el => { el.style.transition = 'transform .45s cubic-bezier(.22,1,.36,1)'; el.style.transform = ''; };
    document.addEventListener('mousemove', e => {
      const el = e.target.closest ? e.target.closest('[data-tilt], .se-card-hover') : null;
      if (active && active !== el) reset(active);
      active = el;
      if (!el) return;
      const r = el.getBoundingClientRect(), max = parseFloat(el.dataset.tilt) || 8;
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.transition = 'transform .12s ease-out';
      el.style.transform = `perspective(900px) rotateX(${((0.5 - py) * max).toFixed(2)}deg) rotateY(${((px - 0.5) * max * 2).toFixed(2)}deg) translateY(-5px) scale3d(1.02,1.02,1.02)`;
    });
    document.addEventListener('mouseout', e => { if (!e.relatedTarget && active) { reset(active); active = null; } });
  }

  const _home = W.renderHomeView;
  W.renderHomeView = function () {
    let h = _home();
    const src = prods(), picks = [15, 1, 30, 44, 56, 60].map(i => src[i]).filter(Boolean);
    if (picks.length) {
      const faces = Array.from({ length: 6 }, (_, i) => picks[i % picks.length]);
      const cube = `<div class="cube-scene"><div class="cube">${faces.map(p => `<div class="cube-face"><img src="${p.image}" alt="" onerror="handleImgError(this,'${p.title}','${p.category}')"></div>`).join('')}</div></div>`;
      h = h.replace('<div class="rounded-circle d-flex flex-column align-items-center justify-content-center mb-2 shadow" style="width: 112px; height: 112px;',
        cube + '<div class="rounded-4 d-flex flex-column align-items-center justify-content-center mb-2 shadow px-3 py-2" style="');
    }
    return h.replace('<div class="position-relative d-inline-block">', '<div class="position-relative d-inline-block" data-tilt="14">');
  };

  /* ---------- STOCK: product cards ---------- */
  const _card = W.renderProductCardHTML;
  W.renderProductCardHTML = function (product, isWished, index) {
    let h = _card(product, isWished, index);
    const s = getStock(product);
    if (s <= 0) {
      h = h.replace('<div class="product-img-wrap mb-3">', '<div class="product-img-wrap mb-3 is-oos"><div class="oos-ribbon">Out of Stock</div>')
        .replace(`<button type="button" onclick="addToCart('${product.id}')" class="btn btn-lime btn-sm px-3 py-2">`,
          '<span class="btn-oos"><i class="bi bi-slash-circle"></i> Out of Stock</span><button type="button" class="d-none" disabled>');
    } else if (s <= 5) {
      h = h.replace('>Price</div>', `>Price · <span class="text-danger fw-bold">Only ${s} left</span></div>`);
    }
    return h;
  };

  /* ---------- STOCK: cart / checkout / orders ---------- */
  W.addToCart = function (id, qty = 1) {
    const p = findProd(id); if (!p) return;
    const avail = getStock(p);
    if (avail <= 0) return showToast(`"${p.title}" is out of stock.`, 'danger');
    const cart = StoreDB.get(KEYS.CART, []);
    const ex = cart.find(i => i.id === id);
    const room = avail - (ex ? ex.quantity : 0);
    if (room <= 0) return showToast(`Only ${avail} in stock — all are already in your cart.`, 'warning');
    if (qty > room) { qty = room; showToast(`Only ${avail} in stock — quantity adjusted.`, 'warning'); }
    if (ex) ex.quantity += qty;
    else cart.push({ id: p.id, title: p.title, price: p.price, image: p.image, category: p.category, quantity: qty });
    StoreDB.set(KEYS.CART, cart); updateHeaderCounters();
    showToast(`Added "${p.title}" (${qty}) to cart!`, 'success');
    if (AppState.route === 'cart') renderApp();
  };

  const _upd = W.updateCartQuantity;
  W.updateCartQuantity = function (id, d) {
    if (d > 0) {
      const item = StoreDB.get(KEYS.CART, []).find(i => i.id === id), avail = getStock(findProd(id));
      if (item && item.quantity + d > avail) return showToast(`Only ${avail} in stock.`, 'warning');
    }
    _upd(id, d);
  };

  const _place = W.submitOrderPlacement;
  W.submitOrderPlacement = function (e) {
    e.preventDefault();
    const bad = StoreDB.get(KEYS.CART, []).find(i => getStock(findProd(i.id)) < i.quantity);
    if (bad) { showToast(`"${bad.title}" no longer has enough stock. Please update your cart.`, 'danger'); navigateTo('cart'); return; }
    const before = StoreDB.get(KEYS.ORDERS, []).length;
    _place(e);
    const orders = StoreDB.get(KEYS.ORDERS, []);
    if (orders.length > before) adjust(orders[0].items, -1);   // stock reduces when order is placed
  };

  const _status = W.updateOrderStatus;
  W.updateOrderStatus = function (oid, st) {
    const o = StoreDB.get(KEYS.ORDERS, []).find(x => x.id === oid), prev = o && o.status;
    if (o && prev !== st) { if (st === 'Rejected') adjust(o.items, 1); else if (prev === 'Rejected') adjust(o.items, -1); }
    _status(oid, st);   // rejected orders return their units to stock
  };

  /* ---------- STOCK: product detail modal ---------- */
  const _open = W.openProductDetailModal;
  W.openProductDetailModal = function (id) {
    _open(id);
    const p = findProd(id); if (!p) return;
    const s = getStock(p), add = $('detailModalAddBtn');
    AppState.modalMax = Math.min(25, s);
    const st = $('detailModalStock');
    st.textContent = s > 0 ? `In Stock (${s} available)` : 'Out of Stock';
    st.className = 'small fw-semibold ' + (s <= 0 ? 'text-danger' : s <= 5 ? 'text-warning' : 'text-success');
    let oos = $('detailModalOosBtn');
    if (!oos) {
      oos = document.createElement('button');
      oos.id = 'detailModalOosBtn'; oos.type = 'button'; oos.disabled = true;
      oos.className = 'btn btn-ghost-pill flex-grow-1 justify-content-center py-2';
      oos.innerHTML = '<i class="bi bi-slash-circle"></i> Out of Stock';
      add.after(oos);
    }
    add.classList.toggle('d-none', s <= 0);
    oos.classList.toggle('d-none', s > 0);
    $('detailModalQty').parentElement.parentElement.classList.toggle('d-none', s <= 0);
  };
  W.adjustModalQty = function (d) {
    AppState.modalQty = Math.max(1, Math.min(AppState.modalMax || 25, AppState.modalQty + d));
    $('detailModalQty').textContent = AppState.modalQty;
  };

  /* ---------- ADMIN: stock column, restock modal, stock field ---------- */
  const _tab = W.renderAdminTabContent;
  W.renderAdminTabContent = function (tab, data) {
    if (tab !== 'products') return _tab(tab, data);
    const out = data.products.filter(p => getStock(p) <= 0).length;
    return `
    <div class="se-card p-4">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <h5 class="fw-bold mb-0">Products Catalog (${data.products.length}) ${out ? `<span class="badge bg-danger rounded-pill ms-2">${out} out of stock</span>` : ''}</h5>
        <button type="button" onclick="openAddProductModal()" class="btn btn-lime btn-sm"><i class="bi bi-plus-lg"></i> Add New Product</button>
      </div>
      <div class="table-responsive" style="max-height: 560px; overflow-y: auto;">
        <table class="table align-middle">
          <thead><tr class="small text-uppercase" style="color: var(--text-muted);"><th>Product</th><th>ID</th><th>Category</th><th>Price</th><th>Stock</th><th class="text-end">Actions</th></tr></thead>
          <tbody>${data.products.map(p => `
            <tr>
              <td><div class="d-flex align-items-center gap-2">
                <img src="${p.image}" alt="" onerror="handleImgError(this,'${p.title}','${p.category}')" class="rounded-3 object-fit-cover" style="width:44px;height:44px;">
                <span class="fw-semibold small">${p.title}</span></div></td>
              <td class="small" style="color: var(--text-muted);">${p.id}</td>
              <td><span class="badge rounded-pill" style="background: var(--badge-bg); color: var(--text-primary);">${p.category}</span></td>
              <td class="fw-bold small">Rs. ${Number(p.price).toLocaleString()}</td>
              <td>${badge(p)}</td>
              <td class="text-end text-nowrap">
                <button type="button" onclick="openRestockModal('${p.id}')" class="btn btn-sm btn-lime py-1 px-2 me-1"><i class="bi bi-box-arrow-in-down"></i> Restock</button>
                <button type="button" onclick="openEditProductModal('${p.id}')" class="btn btn-sm btn-ghost-pill py-1 px-2 me-1"><i class="bi bi-pencil"></i> Edit</button>
                <button type="button" onclick="deleteAdminProduct('${p.id}')" class="btn btn-sm btn-outline-danger rounded-pill py-1 px-2"><i class="bi bi-trash"></i></button>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
  };

  document.body.insertAdjacentHTML('beforeend', `
  <div class="modal fade" id="restockModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-sm modal-dialog-centered"><div class="modal-content">
      <form onsubmit="saveRestock(event)">
        <div class="modal-header"><h5 class="modal-title fw-bold">Restock Product</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
        <div class="modal-body">
          <input type="hidden" id="restockId">
          <div class="fw-bold small mb-1" id="restockTitle"></div>
          <div class="small mb-3" style="color: var(--text-secondary);">Current stock: <strong id="restockCurrent">0</strong></div>
          <label class="form-label small fw-bold">New total stock *</label>
          <input type="number" id="restockQty" class="form-control se-input mb-2" min="0" required>
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-ghost-pill btn-sm" onclick="bumpRestock(10)">+10</button>
            <button type="button" class="btn btn-ghost-pill btn-sm" onclick="bumpRestock(25)">+25</button>
            <button type="button" class="btn btn-ghost-pill btn-sm" onclick="bumpRestock(50)">+50</button>
          </div>
        </div>
        <div class="modal-footer"><button type="button" class="btn btn-ghost-pill" data-bs-dismiss="modal">Cancel</button><button type="submit" class="btn btn-lime">Save Stock</button></div>
      </form>
    </div></div>
  </div>`);

  W.openRestockModal = function (id) {
    const p = findProd(id); if (!p) return;
    $('restockId').value = p.id; $('restockTitle').textContent = p.title;
    $('restockCurrent').textContent = getStock(p); $('restockQty').value = getStock(p);
    bootstrap.Modal.getOrCreateInstance($('restockModal')).show();
  };
  W.bumpRestock = n => { $('restockQty').value = (parseInt($('restockQty').value, 10) || 0) + n; };
  W.saveRestock = function (e) {
    e.preventDefault();
    const list = prods(), p = list.find(x => x.id === $('restockId').value);
    if (!p) return;
    p.stock = Math.max(0, parseInt($('restockQty').value, 10) || 0);
    StoreDB.set(KEYS.PRODUCTS, list);
    bootstrap.Modal.getInstance($('restockModal')).hide();
    showToast(`"${p.title}" stock set to ${p.stock}.${p.stock > 0 ? ' It is now available to buy.' : ''}`, 'success');
    renderApp();
  };

  // Stock field inside the Add/Edit product form
  $('adminProdImage').closest('.mb-3').insertAdjacentHTML('afterend',
    '<div class="mb-3"><label class="form-label small fw-bold">Stock Quantity *</label><input type="number" id="adminProdStock" class="form-control se-input" min="0" required value="25"></div>');
  const _add = W.openAddProductModal;
  W.openAddProductModal = function () { _add(); $('adminProdStock').value = 25; };
  const _edit = W.openEditProductModal;
  W.openEditProductModal = function (id) { _edit(id); const p = findProd(id); if (p) $('adminProdStock').value = getStock(p); };
  const _save = W.saveAdminProduct;
  W.saveAdminProduct = function (e) {
    const stock = Math.max(0, parseInt($('adminProdStock').value, 10) || 0);
    const id = $('adminProdId').value, title = $('adminProdTitle').value.trim();
    _save(e);
    const list = prods();
    const p = id ? list.find(x => x.id === id) : (list[0] && list[0].title === title ? list[0] : null);
    if (p) { p.stock = stock; StoreDB.set(KEYS.PRODUCTS, list); renderApp(); }
  };
})();
