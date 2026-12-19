/* ═══════════════════════════════════════════════════════════════════════════
   TIENDA OFICIAL — EL GENERAL LEGACY (Lógica Front-End)
═══════════════════════════════════════════════════════════════════════════ */

const FREE_SHIPPING_THRESHOLD = 80;
const STORAGE_KEY = 'el_general_cart_v1';
const THEME_STORAGE_KEY = 'el_general_tienda_theme_v1';
const PRODUCTS_JSON_URL = '/tienda/productos.json';

let CATEGORIES = ['Todos'];
let PRODUCTS = [];

// Estado de la aplicación
const state = {
  category: 'Todos',
  search: '',
  maxPrice: 100,
  sort: 'featured',
  onlyInStock: false,
  selectedVariants: {},
  cart: loadCart(),
  promoCode: null
};

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // Ignorar errores de almacenamiento privado
  }
}

function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveTiendaImageUrl(path) {
  if (!path) return '';
  const trimmed = String(path).trim();
  if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('/tienda/')) {
    return trimmed;
  }
  return `/tienda/${trimmed.replace(/^\.\//, '')}`;
}

function renderPicture(images, altText, className = '', eager = false) {
  const list = Array.isArray(images) ? images.filter(Boolean) : [images].filter(Boolean);
  if (list.length === 0) return '';

  const webpSrc = list.find((src) => /\.webp(\?|$)/i.test(src));
  const jpgSrc = list.find((src) => /\.(jpe?g|png)(\?|$)/i.test(src)) || list.find((src) => src !== webpSrc) || webpSrc;

  return `
    <picture>
      ${webpSrc ? `<source srcset="${escapeHtml(webpSrc)}" type="image/webp" />` : ''}
      <img src="${escapeHtml(jpgSrc)}" alt="${escapeHtml(altText)}" class="${escapeHtml(className)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" />
    </picture>
  `;
}

/* ─────────────────────────────────────────────
   RENDERIZADO DE IMAGEN DEL PRODUCTO (<picture>)
───────────────────────────────────────────── */
function renderProductArtwork(product, compact = false) {
  return renderPicture(
    product.images,
    product.title,
    compact ? 'product-img product-img-compact' : 'product-img'
  );
}

/* ─────────────────────────────────────────────
   RENDERIZADO DE CATEGORÍAS Y PRODUCTOS
───────────────────────────────────────────── */
function renderCategories() {
  const container = document.getElementById('shop-categories');
  if (!container) return;

  container.innerHTML = CATEGORIES.map((cat) => {
    const count = cat === 'Todos'
      ? PRODUCTS.length
      : PRODUCTS.filter((p) => p.category === cat).length;
    const isActive = state.category === cat;
    return `
      <button type="button" class="cat-pill ${isActive ? 'active' : ''}" data-category="${cat}">
        <span>${cat}</span>
        <span class="cat-count">${count}</span>
      </button>
    `;
  }).join('');
}

function getFilteredProducts() {
  const query = state.search.trim().toLowerCase();

  let list = PRODUCTS.filter((p) => {
    const matchCat = state.category === 'Todos' || p.category === state.category;
    const matchPrice = p.price <= state.maxPrice;
    const matchStock = !state.onlyInStock || p.inStock;
    const matchSearch = !query ||
      p.title.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query);
    return matchCat && matchPrice && matchStock && matchSearch;
  });

  if (state.sort === 'price-asc') {
    list = [...list].sort((a, b) => a.price - b.price);
  } else if (state.sort === 'price-desc') {
    list = [...list].sort((a, b) => b.price - a.price);
  } else if (state.sort === 'newest') {
    list = [...list].sort((a, b) => (b.badge === 'NUEVO' ? 1 : 0) - (a.badge === 'NUEVO' ? 1 : 0));
  } else {
    list = [...list].sort((a, b) => a.featuredRank - b.featuredRank);
  }

  return list;
}

function renderProducts() {
  const grid = document.getElementById('shop-grid');
  const empty = document.getElementById('shop-empty');
  const countEl = document.getElementById('shop-results-count');
  if (!grid || !empty || !countEl) return;

  const list = getFilteredProducts();
  countEl.innerHTML = `Mostrando <strong>${list.length}</strong> de ${PRODUCTS.length} productos`;

  if (list.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  grid.innerHTML = list.map((product, index) => {
    const selectedVar = state.selectedVariants[product.id] || product.variants[0];
    const badgeHtml = product.badge
      ? `<span class="badge-tag ${product.inStock ? '' : 'sold-out'}">${product.badge}</span>`
      : '';

    return `
      <article class="product-card" style="animation-delay: ${Math.min(index * 45, 320)}ms" data-product-id="${product.id}">
        <div class="product-media" data-quick-view="${product.id}">
          <div class="product-badges">
            <span class="badge-cat">${product.category}</span>
            ${badgeHtml}
          </div>
          <div class="product-artwork">
            ${renderProductArtwork(product)}
          </div>
          <button type="button" class="product-quick-btn" data-quick-view="${product.id}">
            Vista rápida
          </button>
        </div>

        <div class="product-body">
          <h3 class="product-title">${escapeHtml(product.title)}</h3>
          ${product.description ? `<p class="product-desc">${escapeHtml(product.description)}</p>` : ''}

          <div class="product-variants" aria-label="Variantes de ${product.title}">
            ${product.variants.map((v) => `
              <button type="button"
                class="variant-chip ${selectedVar === v ? 'active' : ''}"
                data-select-variant="${product.id}"
                data-variant="${v}">${v}</button>
            `).join('')}
          </div>

          <div class="product-footer">
            <div class="product-price-wrap">
              ${product.oldPrice ? `<span class="product-price-old">${formatMoney(product.oldPrice)}</span>` : ''}
              <span class="product-price">${formatMoney(product.price)}</span>
            </div>

            <button type="button"
              class="add-to-cart-btn"
              data-add-cart="${product.id}"
              ${product.inStock ? '' : 'disabled'}>
              ${product.inStock ? 'Agregar +' : 'Agotado'}
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

/* ─────────────────────────────────────────────
   CARRITO DE COMPRA
───────────────────────────────────────────── */
function addToCart(productId, variant, qty = 1) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product || !product.inStock) return;

  const chosenVariant = variant || state.selectedVariants[productId] || product.variants[0];
  const existing = state.cart.find((item) => item.id === productId && item.variant === chosenVariant);

  if (existing) {
    existing.qty += qty;
  } else {
    state.cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      category: product.category,
      variant: chosenVariant,
      qty
    });
  }

  saveCart();
  renderCart();
  animateCartBadge();
  showToast(`Agregado: ${product.title} (${chosenVariant})`);
}

function updateCartQty(index, delta) {
  const item = state.cart[index];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart.splice(index, 1);
  }
  saveCart();
  renderCart();
}

function removeCartItem(index) {
  state.cart.splice(index, 1);
  saveCart();
  renderCart();
}

function clearCart() {
  state.cart = [];
  state.promoCode = null;
  saveCart();
  renderCart();
  showToast('Carrito vaciado');
}

function animateCartBadge() {
  const badge = document.getElementById('cart-badge-count');
  if (!badge) return;
  badge.classList.remove('pop');
  void badge.offsetWidth;
  badge.classList.add('pop');
}

function renderCart() {
  const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const badge = document.getElementById('cart-badge-count');
  if (badge) badge.textContent = String(totalCount);

  const listEl = document.getElementById('cart-items-list');
  const subtotalEl = document.getElementById('cart-subtotal');
  const discountRow = document.getElementById('cart-discount-row');
  const discountEl = document.getElementById('cart-discount');
  const shippingEl = document.getElementById('cart-shipping');
  const totalEl = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('cart-checkout-btn');
  const shippingText = document.getElementById('cart-shipping-text');
  const shippingFill = document.getElementById('cart-shipping-fill');

  if (!listEl) return;

  if (state.cart.length === 0) {
    listEl.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <h4 class="bebas" style="font-size:24px;color:var(--shop-text);margin-bottom:4px;">Tu carrito está vacío</h4>
        <p style="font-size:13px;">Explora camisetas, abrigos, gorras, vinilos y CDs oficiales de El General.</p>
      </div>
    `;
  } else {
    listEl.innerHTML = state.cart.map((item, idx) => {
      const product = PRODUCTS.find((p) => p.id === item.id);
      return `
        <div class="cart-item">
          <div class="cart-item-thumb">
            ${product ? renderProductArtwork(product, true) : ''}
          </div>
          <div class="cart-item-info">
            <h4>${item.title}</h4>
            <div class="cart-item-meta">${item.category} · ${item.variant}</div>
            <div class="cart-qty-controls">
              <button type="button" class="cart-qty-btn" data-qty-minus="${idx}" aria-label="Disminuir">−</button>
              <span class="cart-qty-val">${item.qty}</span>
              <button type="button" class="cart-qty-btn" data-qty-plus="${idx}" aria-label="Aumentar">+</button>
            </div>
          </div>
          <div class="cart-item-right">
            <span class="cart-item-price">${formatMoney(item.price * item.qty)}</span>
            <button type="button" class="cart-remove-btn" data-remove-item="${idx}">Eliminar</button>
          </div>
        </div>
      `;
    }).join('');
  }

  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = state.promoCode === 'GENERAL10' ? subtotal * 0.1 : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount === 0 || afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : 8.50;
  const total = afterDiscount + shipping;

  if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
  if (discountRow && discountEl) {
    discountRow.style.display = discount > 0 ? 'flex' : 'none';
    discountEl.textContent = `-${formatMoney(discount)}`;
  }
  if (shippingEl) {
    shippingEl.textContent = afterDiscount === 0 ? '$0.00' : (shipping === 0 ? 'GRATIS' : formatMoney(shipping));
  }
  if (totalEl) totalEl.textContent = formatMoney(total);
  if (checkoutBtn) checkoutBtn.disabled = state.cart.length === 0;

  if (shippingText && shippingFill) {
    const pct = Math.min(100, (afterDiscount / FREE_SHIPPING_THRESHOLD) * 100);
    shippingFill.style.width = `${pct}%`;
    if (afterDiscount === 0) {
      shippingText.textContent = `Envío gratis en pedidos desde ${formatMoney(FREE_SHIPPING_THRESHOLD)}`;
    } else if (afterDiscount >= FREE_SHIPPING_THRESHOLD) {
      shippingText.innerHTML = '✨ ¡Genial! Tienes <strong>envío gratis</strong> desbloqueado.';
    } else {
      const remaining = FREE_SHIPPING_THRESHOLD - afterDiscount;
      shippingText.innerHTML = `Te faltan <strong>${formatMoney(remaining)}</strong> para envío gratis`;
    }
  }
}

function openCart() {
  document.getElementById('cart-overlay')?.classList.add('open');
  document.getElementById('cart-drawer')?.classList.add('open');
}

function closeCart() {
  document.getElementById('cart-overlay')?.classList.remove('open');
  document.getElementById('cart-drawer')?.classList.remove('open');
}

/* ─────────────────────────────────────────────
   VISTA RÁPIDA Y DEMO CHECKOUT
───────────────────────────────────────────── */
function openQuickView(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  const overlay = document.getElementById('quick-view-overlay');
  const body = document.getElementById('quick-view-body');
  if (!product || !overlay || !body) return;

  const selectedVar = state.selectedVariants[product.id] || product.variants[0];

  body.innerHTML = `
    <div class="quick-view-grid">
      <div class="quick-view-media">
        ${renderProductArtwork(product)}
      </div>
      <div>
        <span class="badge-cat" style="display:inline-block;margin-bottom:10px;">${product.category}</span>
        <h2 class="bebas" style="font-size:36px;line-height:1.05;margin-bottom:8px;">${product.title}</h2>
        <div class="bebas" style="font-size:32px;color:#f3bb33;margin-bottom:12px;">
          ${formatMoney(product.price)}
          ${product.oldPrice ? `<span style="font-size:18px;color:#777;text-decoration:line-through;margin-left:8px;">${formatMoney(product.oldPrice)}</span>` : ''}
        </div>
        <p style="color:var(--shop-text-muted);font-size:14px;line-height:1.55;margin-bottom:12px;">${escapeHtml(product.description || 'Edición oficial de la colección El General Legacy.')}</p>
        ${product.specs ? `<p style="font-family:'Roboto Mono',monospace;font-size:12px;color:var(--shop-gold);margin-bottom:18px;">${escapeHtml(product.specs)}</p>` : ''}

        <div class="product-variants" style="margin-bottom:20px;">
          ${product.variants.map((v) => `
            <button type="button"
              class="variant-chip ${selectedVar === v ? 'active' : ''}"
              data-qv-variant="${v}">${v}</button>
          `).join('')}
        </div>

        <button type="button"
          class="add-to-cart-btn"
          id="qv-add-btn"
          style="width:100%;justify-content:center;padding:13px;"
          ${product.inStock ? '' : 'disabled'}>
          ${product.inStock ? 'Agregar al Carrito' : 'Producto Agotado'}
        </button>
      </div>
    </div>
  `;

  let qvVariant = selectedVar;
  body.querySelectorAll('[data-qv-variant]').forEach((btn) => {
    btn.addEventListener('click', () => {
      qvVariant = btn.dataset.qvVariant;
      state.selectedVariants[product.id] = qvVariant;
      body.querySelectorAll('[data-qv-variant]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderProducts();
    });
  });

  body.querySelector('#qv-add-btn')?.addEventListener('click', () => {
    addToCart(product.id, qvVariant, 1);
    overlay.classList.remove('open');
    openCart();
  });

  body.querySelector('.quick-view-media')?.addEventListener('click', () => {
    openImageLightbox(product);
  });

  overlay.classList.add('open');
}

function openImageLightbox(product) {
  const lightbox = document.getElementById('image-lightbox-overlay');
  const content = document.getElementById('image-lightbox-content');
  const caption = document.getElementById('image-lightbox-caption');
  if (!lightbox || !content) return;

  content.innerHTML = renderPicture(product.images, product.title, 'lightbox-img', true);
  if (caption) caption.textContent = product.title;
  lightbox.classList.add('open');
}

function closeImageLightbox() {
  document.getElementById('image-lightbox-overlay')?.classList.remove('open');
}

function showToast(message) {
  const container = document.getElementById('shop-toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'shop-toast';
  toast.innerHTML = `<span style="color:#f3bb33;">✦</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 2600);
}

function applyTheme(theme) {
  const isLight = theme === 'light';
  document.body.classList.toggle('theme-light', isLight);
  document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');

  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-pressed', String(isLight));
    toggleBtn.setAttribute('aria-label', isLight ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro');
    toggleBtn.title = isLight ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro';
  }
}

function initTheme() {
  let savedTheme = 'dark';
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') savedTheme = stored;
  } catch {
    // Ignorar errores de almacenamiento privado
  }
  applyTheme(savedTheme);

  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
    const nextTheme = document.body.classList.contains('theme-light') ? 'dark' : 'light';
    applyTheme(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignorar errores de almacenamiento privado
    }
  });
}

function mapJsonProduct(raw, index, featuredCode) {
  const cod = String(raw.cod ?? index + 1);
  const price = Number(raw.precio) || 0;
  const oldPrice = raw.precio_anterior ? Number(raw.precio_anterior) : null;
  const isFeatured = cod === String(featuredCode);
  const hasDiscount = oldPrice && oldPrice > price;

  return {
    id: cod,
    title: raw.producto || 'Producto sin nombre',
    category: raw.categoria || 'Otros',
    price,
    oldPrice,
    badge: isFeatured ? 'DESTACADO' : (hasDiscount ? 'OFERTA' : null),
    inStock: raw.inStock !== false,
    featuredRank: isFeatured ? 0 : index + 1,
    variants: Array.isArray(raw.opciones) && raw.opciones.length > 0 ? raw.opciones : ['Única'],
    description: raw.descripcion || '',
    specs: raw.specs || '',
    images: Array.isArray(raw.imagen) ? raw.imagen.map(resolveTiendaImageUrl) : [],
    gallery: Array.isArray(raw.galeria) ? raw.galeria.map(resolveTiendaImageUrl) : []
  };
}

function renderFeaturedShowcase(featuredCode) {
  const featured = PRODUCTS.find((p) => p.id === String(featuredCode)) || PRODUCTS[0];
  if (!featured) return;

  const card = document.getElementById('hero-showcase-card');
  const mediaEl = document.getElementById('hero-showcase-media');
  const nameEl = document.getElementById('hero-showcase-name');
  const priceEl = document.getElementById('hero-showcase-price');

  if (mediaEl && featured.images.length > 0) {
    mediaEl.innerHTML = renderPicture(featured.images, featured.title, 'hero-showcase-img', true);
  }
  if (nameEl) nameEl.textContent = featured.title;
  if (priceEl) priceEl.textContent = `${formatMoney(featured.price)} · ${featured.category}`;
  if (card) {
    card.style.cursor = 'pointer';
    card.onclick = () => openQuickView(featured.id);
  }
}

async function loadProducts() {
  const countEl = document.getElementById('shop-results-count');
  const gridEl = document.getElementById('shop-grid');

  try {
    const response = await fetch(PRODUCTS_JSON_URL, { cache: 'no-cache' });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const featuredCode = data.destacado_semana;
    const rawProducts = Array.isArray(data.productos) ? data.productos : [];

    PRODUCTS = rawProducts.map((item, idx) => mapJsonProduct(item, idx, featuredCode));
    CATEGORIES = ['Todos', ...new Set(PRODUCTS.map((p) => p.category))];

    PRODUCTS.forEach((p) => {
      if (!state.selectedVariants[p.id]) {
        state.selectedVariants[p.id] = p.variants[0];
      }
    });

    renderFeaturedShowcase(featuredCode);
    renderCategories();
    renderProducts();
    renderCart();
  } catch (err) {
    console.error('Error cargando productos.json:', err);
    if (countEl) countEl.textContent = 'No se pudo cargar el catálogo.';
    if (gridEl) {
      gridEl.innerHTML = `
        <div class="shop-empty-state" style="grid-column: 1 / -1;">
          <h3>Error al cargar productos</h3>
          <p>No pudimos cargar el catálogo desde productos.json. Intenta recargar la página.</p>
        </div>
      `;
    }
  }
}

function initHeroParallax() {
  const hero = document.querySelector('.shop-hero');
  if (!hero) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
    const maxOffset = hero.offsetHeight * 0.42;
    const offset = -Math.min(scrollY * 0.35, maxOffset);
    hero.style.setProperty('--hero-parallax-y', `${offset.toFixed(1)}px`);
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }, { passive: true });

  update();
}

/* ─────────────────────────────────────────────
   INICIALIZACIÓN Y EVENTOS
───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initHeroParallax();
  renderCart();
  loadProducts();

  // Categorías
  document.getElementById('shop-categories')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-category]');
    if (!btn) return;
    state.category = btn.dataset.category;
    renderCategories();
    renderProducts();
  });

  // Búsqueda
  document.getElementById('filter-search')?.addEventListener('input', (e) => {
    state.search = e.target.value;
    renderProducts();
  });

  // Rango de precio
  const priceRange = document.getElementById('filter-price-range');
  const priceValue = document.getElementById('filter-price-value');
  priceRange?.addEventListener('input', (e) => {
    state.maxPrice = Number(e.target.value);
    if (priceValue) priceValue.textContent = `Hasta $${state.maxPrice}`;
    renderProducts();
  });

  // Ordenar
  document.getElementById('filter-sort')?.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderProducts();
  });

  // Solo disponibles
  const stockToggle = document.getElementById('filter-stock-toggle');
  stockToggle?.addEventListener('click', () => {
    state.onlyInStock = !state.onlyInStock;
    stockToggle.classList.toggle('active', state.onlyInStock);
    renderProducts();
  });

  // Reset filtros
  const resetFilters = () => {
    state.category = 'Todos';
    state.search = '';
    state.maxPrice = 100;
    state.sort = 'featured';
    state.onlyInStock = false;
    const searchInput = document.getElementById('filter-search');
    if (searchInput) searchInput.value = '';
    if (priceRange) priceRange.value = '100';
    if (priceValue) priceValue.textContent = 'Hasta $100';
    const sortSelect = document.getElementById('filter-sort');
    if (sortSelect) sortSelect.value = 'featured';
    stockToggle?.classList.remove('active');
    renderCategories();
    renderProducts();
  };

  document.getElementById('filter-reset-btn')?.addEventListener('click', resetFilters);
  document.getElementById('empty-reset-btn')?.addEventListener('click', resetFilters);

  // Eventos en el grid de productos (variantes, quick view, agregar al carrito)
  document.getElementById('shop-grid')?.addEventListener('click', (e) => {
    const varBtn = e.target.closest('[data-select-variant]');
    if (varBtn) {
      const id = varBtn.dataset.selectVariant;
      state.selectedVariants[id] = varBtn.dataset.variant;
      const card = varBtn.closest('.product-card');
      card?.querySelectorAll('.variant-chip').forEach((c) => c.classList.remove('active'));
      varBtn.classList.add('active');
      return;
    }

    const qvBtn = e.target.closest('[data-quick-view]');
    if (qvBtn) {
      openQuickView(qvBtn.dataset.quickView);
      return;
    }

    const addBtn = e.target.closest('[data-add-cart]');
    if (addBtn) {
      const id = addBtn.dataset.addCart;
      addToCart(id, state.selectedVariants[id], 1);
      addBtn.classList.add('added');
      const prev = addBtn.textContent;
      addBtn.textContent = 'Agregado ✓';
      setTimeout(() => {
        addBtn.classList.remove('added');
        addBtn.textContent = prev;
      }, 950);
    }
  });

  // Carrito drawer
  document.getElementById('cart-trigger-btn')?.addEventListener('click', openCart);
  document.getElementById('cart-close-btn')?.addEventListener('click', closeCart);
  document.getElementById('cart-overlay')?.addEventListener('click', closeCart);

  document.getElementById('cart-items-list')?.addEventListener('click', (e) => {
    const minus = e.target.closest('[data-qty-minus]');
    if (minus) return updateCartQty(Number(minus.dataset.qtyMinus), -1);

    const plus = e.target.closest('[data-qty-plus]');
    if (plus) return updateCartQty(Number(plus.dataset.qtyPlus), 1);

    const rem = e.target.closest('[data-remove-item]');
    if (rem) return removeCartItem(Number(rem.dataset.removeItem));
  });

  document.getElementById('cart-clear-btn')?.addEventListener('click', clearCart);

  // Cupón de descuento demo: GENERAL10
  document.getElementById('cart-promo-btn')?.addEventListener('click', () => {
    const input = document.getElementById('cart-promo-input');
    const code = (input?.value || '').trim().toUpperCase();
    if (code === 'GENERAL10') {
      state.promoCode = 'GENERAL10';
      renderCart();
      showToast('Cupón GENERAL10 aplicado (10% de descuento)');
    } else {
      showToast('Cupón inválido. Prueba con: GENERAL10');
    }
  });

  // Demo Checkout
  document.getElementById('cart-checkout-btn')?.addEventListener('click', () => {
    closeCart();
    const total = document.getElementById('cart-total')?.textContent || '$0.00';
    const summaryEl = document.getElementById('checkout-summary-text');
    if (summaryEl) {
      summaryEl.textContent = `Total de tu pedido simulado: ${total}. (Modo demostración sin backend conectado aún).`;
    }
    document.getElementById('checkout-modal-overlay')?.classList.add('open');
  });

  // Cerrar modales
  document.getElementById('quick-view-close')?.addEventListener('click', () => {
    document.getElementById('quick-view-overlay')?.classList.remove('open');
  });
  document.getElementById('quick-view-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'quick-view-overlay') e.target.classList.remove('open');
  });

  document.getElementById('image-lightbox-close')?.addEventListener('click', closeImageLightbox);
  document.getElementById('image-lightbox-overlay')?.addEventListener('click', (e) => {
    if (e.target.id === 'image-lightbox-overlay') closeImageLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeImageLightbox();
  });

  document.getElementById('checkout-close-btn')?.addEventListener('click', () => {
    document.getElementById('checkout-modal-overlay')?.classList.remove('open');
  });
  document.getElementById('checkout-confirm-btn')?.addEventListener('click', () => {
    document.getElementById('checkout-modal-overlay')?.classList.remove('open');
    clearCart();
    showToast('¡Pedido demo confirmado! Gracias por apoyar el legado.');
  });

  // Drawer de navegación lateral del sitio
  const drawer = document.getElementById('drawer');
  const drawerOverlay = document.getElementById('drawer-overlay');
  const openMenu = () => {
    drawer?.classList.add('open');
    drawerOverlay?.classList.add('open');
    drawer?.setAttribute('aria-hidden', 'false');
  };
  const closeMenu = () => {
    drawer?.classList.remove('open');
    drawerOverlay?.classList.remove('open');
    drawer?.setAttribute('aria-hidden', 'true');
  };

  document.getElementById('hamburger-btn')?.addEventListener('click', openMenu);
  document.getElementById('drawer-close')?.addEventListener('click', closeMenu);
  drawerOverlay?.addEventListener('click', closeMenu);
});
