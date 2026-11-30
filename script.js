/* D' Burgers - script.js */
(() => {
  'use strict';

  const WA_NUMBER = '5492615136193';
  const PRICES = { Simple: 15000, Doble: 18000, Triple: 21000 };

  const BURGERS = [
    { id: 1, name: 'Cheeseburger', ingredients: 'Cebolla, cheddar, ketchup y mayonesa.', tags: ['cheddar'] },
    { id: 2, name: 'Sweet', ingredients: 'Cebolla caramelizada, cheddar, bacon y salsa D\'.', tags: ['cheddar', 'bacon'] },
    { id: 3, name: "D' Onions Rings", ingredients: 'Aros de cebolla, cheddar, bacon y salsa Onion Rings.', tags: ['cheddar', 'bacon'] },
    { id: 4, name: 'Americana', ingredients: 'Cebolla, cheddar, tomate, lechuga y salsa D\'.', tags: ['cheddar'] },
    { id: 5, name: 'Barbacoa', ingredients: 'Cebolla, barbacoa, cheddar y bacon.', tags: ['cheddar', 'bacon'] },
    { id: 6, name: "D' Crispy", ingredients: 'Cebolla crispy, bacon en cubos, cheddar y salsa Tasty.', tags: ['cheddar', 'bacon'] },
    { id: 7, name: 'TNT', ingredients: 'Cebolla grillada, jalapeño, cheddar, pepinillos agridulces y mayonesa Sriracha.', tags: ['cheddar', 'picante'] },
    { id: 8, name: 'Bluecheese', ingredients: 'Cebolla caramelizada, roquefort, tomate, bacon y salsa D\'.', tags: ['bacon'] },
    { id: 9, name: "D'Lirante", ingredients: 'Cebolla morada, provolone, huevo, jamón, lechuga, tomate y mayonesa casera.', tags: [] },
    { id: 10, name: 'Motz', ingredients: 'Cebolla, cheddar, bacon y salsa D\'.', tags: ['cheddar', 'bacon'] },
    { id: 11, name: "Big' D", ingredients: 'Cebolla, cheddar, lechuga, pepinillos y salsa Big D\'.', tags: ['cheddar'] },
    { id: 12, name: "D' House", ingredients: 'Cebolla encurtida, bacon, provolone y mayonesa casera.', tags: ['bacon'] },
    { id: 13, name: 'Argenta', ingredients: 'Criolla, provolone y mayochimi.', tags: [] },
    { id: 14, name: 'Molotov', ingredients: 'Guacamole, cheddar y mayonesa.', tags: ['cheddar'] },
    { id: 15, name: 'Bacon', ingredients: 'Cebolla, bacon, cheddar, mayonesa y ketchup.', tags: ['cheddar', 'bacon'] }
  ];

  const cart = [];
  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const fmt = (n) => '$' + n.toLocaleString('es-AR');

  function waLink(text) {
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
  }

  function burgerMessage(name, size, price) {
    return `Hola D' Burgers! Quiero pedir una ${name} ${size} ($${price.toLocaleString('es-AR')}).`;
  }

  // --- Header / nav ---
  const header = $('#site-header');
  const menuToggle = $('#menu-toggle');
  const siteNav = $('#site-nav');
  const navLinks = $$('.nav-link');

  function setHeader() {
    header.classList.toggle('scrolled', window.scrollY > 12);
  }

  function closeNav() {
    siteNav.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú');
    document.body.classList.remove('nav-open');
  }

  menuToggle.addEventListener('click', () => {
    const open = siteNav.classList.toggle('open');
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.classList.toggle('nav-open', open);
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = $(href);
        closeNav();
        if (target) {
          const top = target.getBoundingClientRect().top + window.scrollY - (header.offsetHeight + 12);
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
      }
    });
  });

  document.addEventListener('click', (e) => {
    if (siteNav.classList.contains('open') && !siteNav.contains(e.target) && !menuToggle.contains(e.target)) {
      closeNav();
    }
  });

  window.addEventListener('scroll', setHeader, { passive: true });
  setHeader();

  // --- Active nav on scroll ---
  const sections = ['#inicio', '#carta', '#promos', '#contacto']
    .map((id) => $(id))
    .filter(Boolean);

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = '#' + entry.target.id;
        navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === id));
      }
    });
  }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });

  sections.forEach((s) => navObserver.observe(s));

  // --- Reveal on scroll ---
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  function observeReveals(root = document) {
    $$('.reveal', root).forEach((el) => {
      if (!el.classList.contains('visible')) revealObserver.observe(el);
    });
  }
  observeReveals();

  // --- Burger rendering ---
  const grid = $('#burger-grid');
  const emptyState = $('#burger-empty');
  const searchInput = $('#burger-search');
  const chips = $$('.chip');
  let activeFilter = 'all';

  function renderBurgers() {
    const q = searchInput.value.trim().toLowerCase();
    const filtered = BURGERS.filter((b) => {
      const matchesFilter = activeFilter === 'all' || b.tags.includes(activeFilter);
      const haystack = (b.name + ' ' + b.ingredients).toLowerCase();
      const matchesQuery = !q || haystack.includes(q);
      return matchesFilter && matchesQuery;
    });

    grid.innerHTML = filtered.map((b) => burgerCardHTML(b)).join('');
    emptyState.hidden = filtered.length !== 0;
    observeReveals(grid);
  }

  function burgerCardHTML(b) {
    const size = 'Simple';
    const price = PRICES[size];
    return `
      <article class="burger-card reveal" data-id="${b.id}" data-size="${size}">
        <div class="card-top">
          <span class="burger-num">#${b.id}</span>
          <div class="card-emoji" aria-hidden="true">🍔</div>
        </div>
        <h3 class="burger-name">${escapeHTML(b.name)}</h3>
        <p class="burger-ingredients">${escapeHTML(b.ingredients)}</p>
        <div class="size-selector" role="group" aria-label="Tamaño de ${escapeHTML(b.name)}">
          ${['Simple', 'Doble', 'Triple'].map((s) => `
            <button type="button" class="size-btn ${s === size ? 'active' : ''}" data-size="${s}">${s}</button>
          `).join('')}
        </div>
        <div class="card-bottom">
          <span class="card-price" data-price>${fmt(price)}</span>
          <div class="card-actions">
            <button type="button" class="icon-btn add-cart" aria-label="Agregar ${escapeHTML(b.name)} al carrito" title="Agregar al carrito">+</button>
            <a class="btn btn-primary btn-sm order-wa" href="${waLink(burgerMessage(b.name, size, price))}" target="_blank" rel="noopener noreferrer">Pedir</a>
          </div>
        </div>
        <!-- REEMPLAZAR IMAGEN: foto de ${escapeHTML(b.name)} -->
      </article>
    `;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  grid.addEventListener('click', (e) => {
    const sizeBtn = e.target.closest('.size-btn');
    if (sizeBtn) {
      const card = sizeBtn.closest('.burger-card');
      const size = sizeBtn.dataset.size;
      card.dataset.size = size;
      $$('.size-btn', card).forEach((b) => b.classList.toggle('active', b === sizeBtn));
      const id = Number(card.dataset.id);
      const burger = BURGERS.find((b) => b.id === id);
      const price = PRICES[size];
      $('[data-price]', card).textContent = fmt(price);
      const wa = $('.order-wa', card);
      wa.href = waLink(burgerMessage(burger.name, size, price));
      return;
    }

    const addBtn = e.target.closest('.add-cart');
    if (addBtn) {
      const card = addBtn.closest('.burger-card');
      const id = Number(card.dataset.id);
      const burger = BURGERS.find((b) => b.id === id);
      const size = card.dataset.size || 'Simple';
      addToCart({ name: burger.name, size, price: PRICES[size] });
      addBtn.classList.add('added');
      addBtn.textContent = '✓';
      setTimeout(() => { addBtn.classList.remove('added'); addBtn.textContent = '+'; }, 900);
    }
  });

  searchInput.addEventListener('input', renderBurgers);
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeFilter = chip.dataset.filter || 'all';
      renderBurgers();
    });
  });

  renderBurgers();

  // --- Direct add buttons (infantil etc.) ---
  $$('.add-direct').forEach((btn) => {
    btn.addEventListener('click', () => {
      addToCart({
        name: btn.dataset.name,
        size: btn.dataset.size,
        price: Number(btn.dataset.price)
      });
      const original = btn.textContent;
      btn.textContent = 'Agregado ✓';
      setTimeout(() => { btn.textContent = original; }, 900);
    });
  });

  // --- Tabs ---
  $$('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.dataset.tab;
      $$('.tab').forEach((t) => { t.classList.remove('active'); t.setAttribute('aria-selected', 'false'); });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      $$('.tab-panel').forEach((p) => {
        const active = p.id === targetId;
        p.classList.toggle('active', active);
        p.hidden = !active;
      });
    });
  });

  // --- Cart ---
  const cartFab = $('#cart-fab');
  const cartDrawer = $('#cart-drawer');
  const cartOverlay = $('#cart-overlay');
  const cartClose = $('#cart-close');
  const cartItems = $('#cart-items');
  const cartCount = $('#cart-count');
  const cartTotal = $('#cart-total');
  const cartSend = $('#cart-send');
  const cartClear = $('#cart-clear');

  function addToCart(item) {
    const key = item.name + '|' + item.size;
    const existing = cart.find((c) => c.key === key);
    if (existing) existing.qty += 1;
    else cart.push({ ...item, key, qty: 1 });
    renderCart();
    openCart();
  }

  function cartTotals() {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const total = cart.reduce((s, i) => s + i.qty * i.price, 0);
    return { count, total };
  }

  function renderCart() {
    const { count, total } = cartTotals();
    cartCount.textContent = String(count);
    cartTotal.textContent = fmt(total);
    cartSend.disabled = count === 0;
    cartClear.disabled = count === 0;

    if (count === 0) {
      cartItems.innerHTML = '<p class="cart-empty">Tu carrito está vacío. Sumá una burger para arrancar.</p>';
      return;
    }

    cartItems.innerHTML = cart.map((item) => `
      <div class="cart-item" data-key="${escapeHTML(item.key)}">
        <div>
          <p class="cart-item-title">${escapeHTML(item.name)}</p>
          <p class="cart-item-meta">${escapeHTML(item.size)} · ${fmt(item.price)} c/u</p>
        </div>
        <div class="cart-item-price">${fmt(item.price * item.qty)}</div>
        <div class="cart-qty">
          <button type="button" class="qty-btn qty-dec" aria-label="Reducir ${escapeHTML(item.name)}">−</button>
          <span class="qty-val">${item.qty}</span>
          <button type="button" class="qty-btn qty-inc" aria-label="Aumentar ${escapeHTML(item.name)}">+</button>
          <button type="button" class="cart-remove">Quitar</button>
        </div>
      </div>
    `).join('');
  }

  function openCart() {
    cartDrawer.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    cartOverlay.hidden = false;
    document.body.classList.add('cart-open');
  }
  function closeCart() {
    cartDrawer.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    cartOverlay.hidden = true;
    document.body.classList.remove('cart-open');
  }

  cartFab.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeCart(); closeNav(); }
  });

  cartItems.addEventListener('click', (e) => {
    const itemEl = e.target.closest('.cart-item');
    if (!itemEl) return;
    const key = itemEl.dataset.key;
    const idx = cart.findIndex((c) => c.key === key);
    if (idx === -1) return;

    if (e.target.closest('.qty-inc')) cart[idx].qty += 1;
    else if (e.target.closest('.qty-dec')) cart[idx].qty = Math.max(1, cart[idx].qty - 1);
    else if (e.target.closest('.cart-remove')) cart.splice(idx, 1);
    else return;
    renderCart();
  });

  cartClear.addEventListener('click', () => {
    cart.length = 0;
    renderCart();
  });

  cartSend.addEventListener('click', () => {
    if (cart.length === 0) return;
    const { total } = cartTotals();
    const lines = cart.map((i) => `- ${i.qty}x ${i.name} ${i.size} (${fmt(i.price * i.qty)})`);
    const msg = [
      "Hola D' Burgers! Quiero pedir:",
      '',
      ...lines,
      '',
      `Total: ${fmt(total)}`
    ].join('\n');
    window.open(waLink(msg), '_blank', 'noopener,noreferrer');
  });

  renderCart();
})();