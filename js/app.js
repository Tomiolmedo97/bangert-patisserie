(() => {
  const config = window.BANGERT_CONFIG;
  const products = window.BANGERT_PRODUCTS || [];
  const CART_STORAGE_KEY = 'bangert_cart_v1';

  const CATEGORIES = [
    { id: 'todas', label: 'Todas' },
    { id: 'clasicas', label: 'Clásicas & Tartas' },
    { id: 'cheesecakes', label: 'Cheesecakes' },
    { id: 'personalizadas', label: 'Personalizadas' },
    { id: 'sin-azucar', label: 'Sin Azúcar' },
  ];

  const PLUS_BAG_ICON_SVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  `;

  const CHECK_ICON_SVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  `;

  const TRASH_ICON_SVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  `;

  const BAG_ICON_SVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  `;

  // State
  let activeCategory = 'todas';
  let searchQuery = '';
  let activeProduct = null;
  let selectedSize = '20 cm';
  let modalQuantity = 1;
  let cart = [];
  let toastTimeout = null;

  // DOM References
  const siteHeader = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const filterContainer = document.getElementById('filter-pills');
  const searchInput = document.getElementById('catalog-search');
  const catalogGrid = document.getElementById('catalog-grid');
  const fillingsList = document.getElementById('fillings-list');

  // Floating & Header Cart Elements
  const cartOpenBtn = document.getElementById('cart-open-btn');
  const headerCartCount = document.getElementById('header-cart-count');
  const waFloat = document.getElementById('wa-float');
  const cartFloat = document.getElementById('cart-float');
  const cartFloatText = document.getElementById('cart-float-text');
  const toastRegion = document.getElementById('toast-region');

  // Product Modal Elements
  const modalBackdrop = document.getElementById('product-modal');
  const modalClose = document.getElementById('modal-close');
  const modalImg = document.getElementById('modal-img');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalHighlights = document.getElementById('modal-highlights');
  const modalSizeOptions = document.getElementById('modal-size-options');
  const modalQtyMinus = document.getElementById('modal-qty-minus');
  const modalQtyValue = document.getElementById('modal-qty-value');
  const modalQtyPlus = document.getElementById('modal-qty-plus');
  const orderForm = document.getElementById('order-form');
  const orderNotesInput = document.getElementById('order-notes');
  const modalDirectWaBtn = document.getElementById('modal-direct-wa');

  // Cart Drawer Elements
  const cartDrawer = document.getElementById('cart-drawer');
  const cartCloseBtn = document.getElementById('cart-close-btn');
  const cartClearBtn = document.getElementById('cart-clear-btn');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartCheckoutForm = document.getElementById('cart-checkout-form');
  const cartCustomerNameInput = document.getElementById('cart-customer-name');
  const cartOrderDateInput = document.getElementById('cart-order-date');
  const cartGeneralNotesInput = document.getElementById('cart-general-notes');
  const cartSubmitLabel = document.getElementById('cart-submit-label');

  // Helpers
  function normalizeText(value) {
    return (value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function makeUid() {
    return `item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function buildWhatsAppUrl(message) {
    const cleanPhone = (config.whatsappNumber || '').replace(/\D/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }

  function formatDateDisplay(isoDate) {
    if (!isoDate) return '';
    const parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function buildSingleOrderMessage(product, { size, quantity, notes }) {
    const lines = [
      `Hola ${config.brandName}! 🎂`,
      `Quisiera hacer un pedido desde la web:`,
      ``,
      `• *Torta:* ${product.name}`,
      `• *Tamaño:* ${size}`,
    ];

    if (quantity > 1) {
      lines.push(`• *Cantidad:* ${quantity}`);
    }
    if (notes) {
      lines.push(`• *Detalles / Rellenos:* ${notes}`);
    }

    lines.push('', '¿Me confirmás disponibilidad y valor? ¡Muchas gracias!');
    return lines.join('\n');
  }

  function buildCartOrderMessage(items, { customerName, date, generalNotes }) {
    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const cakeWord = totalCount === 1 ? 'torta' : 'tortas';
    const lines = [
      `Hola ${config.brandName}! 🎂`,
      `Quisiera hacer el siguiente pedido desde la web:`,
      ``,
    ];

    items.forEach((item, index) => {
      lines.push(`${index + 1}. *${item.name}* — ${item.size} × ${item.quantity}`);
      if (item.notes) {
        lines.push(`   _Detalle: ${item.notes}_`);
      }
    });

    lines.push('', `*Total:* ${totalCount} ${cakeWord}`);

    if (customerName) {
      lines.push(`• *Nombre:* ${customerName}`);
    }
    if (date) {
      lines.push(`• *Fecha estimada:* ${formatDateDisplay(date)}`);
    }
    if (generalNotes) {
      lines.push(`• *Aclaraciones:* ${generalNotes}`);
    }

    lines.push('', '¿Me confirmás disponibilidad y valor total? ¡Muchas gracias!');
    return lines.join('\n');
  }

  function setMinimumOrderDate() {
    if (!cartOrderDateInput) return;
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 2); // 48 hs de anticipación
    const yyyy = minDate.getFullYear();
    const mm = String(minDate.getMonth() + 1).padStart(2, '0');
    const dd = String(minDate.getDate()).padStart(2, '0');
    cartOrderDateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  function syncBodyScrollLock() {
    const modalOpen = modalBackdrop && modalBackdrop.classList.contains('open');
    const cartOpen = cartDrawer && cartDrawer.classList.contains('open');
    document.body.classList.toggle('modal-open', Boolean(modalOpen || cartOpen));
  }

  // Cart Persistence & Operations
  function loadCart() {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      return parsed
        .map((entry) => {
          const product = products.find((p) => p.id === entry.productId);
          if (!product) return null;
          const validSizes = (config.sizes || []).map((s) => s.label);
          const size = validSizes.includes(entry.size) ? entry.size : product.diameter || '20 cm';
          const quantity = Math.max(1, Math.min(20, Number(entry.quantity) || 1));
          return {
            uid: typeof entry.uid === 'string' && entry.uid ? entry.uid : makeUid(),
            productId: product.id,
            name: product.name,
            image: product.image,
            size,
            quantity,
            notes: typeof entry.notes === 'string' ? entry.notes.trim() : '',
          };
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  function saveCart() {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }

  function getTotalCartCount() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  function getProductCartCount(productId) {
    return cart
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.quantity, 0);
  }

  function showToast(text, { showCartAction = true } = {}) {
    if (!toastRegion) return;
    window.clearTimeout(toastTimeout);

    const actionHtml = showCartAction
      ? '<button type="button" class="toast-action" data-toast-open-cart>Ver pedido</button>'
      : '';

    toastRegion.innerHTML = `
      <div class="toast">
        <span>${escapeHtml(text)}</span>
        ${actionHtml}
      </div>
    `;

    const actionBtn = toastRegion.querySelector('[data-toast-open-cart]');
    if (actionBtn) {
      actionBtn.addEventListener('click', () => {
        toastRegion.innerHTML = '';
        openCartDrawer();
      });
    }

    toastTimeout = window.setTimeout(() => {
      toastRegion.innerHTML = '';
    }, 3400);
  }

  function bumpCartBadge() {
    if (!headerCartCount) return;
    headerCartCount.classList.remove('bump');
    void headerCartCount.offsetWidth;
    headerCartCount.classList.add('bump');
  }

  function addToCart(product, { size, quantity = 1, notes = '' } = {}) {
    const cleanSize = size || product.diameter || '20 cm';
    const cleanNotes = (notes || '').trim();
    const safeQty = Math.max(1, Math.min(20, Number(quantity) || 1));

    const existing = cart.find(
      (item) =>
        item.productId === product.id &&
        item.size === cleanSize &&
        item.notes.toLowerCase() === cleanNotes.toLowerCase()
    );

    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + safeQty);
    } else {
      cart.push({
        uid: makeUid(),
        productId: product.id,
        name: product.name,
        image: product.image,
        size: cleanSize,
        quantity: safeQty,
        notes: cleanNotes,
      });
    }

    saveCart();
    updateCartUI({ bump: true });
    renderCatalog();

    const qtyPrefix = safeQty > 1 ? `${safeQty}× ` : '';
    const addedWord = safeQty > 1 ? 'agregadas' : 'agregada';
    showToast(`${qtyPrefix}${product.name} (${cleanSize}) ${addedWord} a tu pedido.`);
  }

  function updateCartItemQty(uid, delta) {
    const index = cart.findIndex((item) => item.uid === uid);
    if (index === -1) return;

    const nextQty = cart[index].quantity + delta;
    if (nextQty <= 0) {
      cart.splice(index, 1);
    } else {
      cart[index].quantity = Math.min(20, nextQty);
    }

    saveCart();
    updateCartUI();
    renderCatalog();
  }

  function updateCartItemSize(uid, newSize) {
    const index = cart.findIndex((item) => item.uid === uid);
    if (index === -1) return;

    const item = cart[index];
    if (item.size === newSize) return;

    const duplicate = cart.find(
      (other) =>
        other.uid !== uid &&
        other.productId === item.productId &&
        other.size === newSize &&
        other.notes.toLowerCase() === item.notes.toLowerCase()
    );

    if (duplicate) {
      duplicate.quantity = Math.min(20, duplicate.quantity + item.quantity);
      cart.splice(index, 1);
    } else {
      item.size = newSize;
    }

    saveCart();
    updateCartUI();
    renderCatalog();
  }

  function removeCartItem(uid) {
    cart = cart.filter((item) => item.uid !== uid);
    saveCart();
    updateCartUI();
    renderCatalog();
  }

  function clearCart() {
    cart = [];
    saveCart();
    updateCartUI();
    renderCatalog();
    showToast('Se vació tu pedido.', { showCartAction: false });
  }

  function updateCartUI({ bump = false } = {}) {
    const totalCount = getTotalCartCount();
    const cakeWord = totalCount === 1 ? 'torta' : 'tortas';

    if (headerCartCount) {
      headerCartCount.textContent = String(totalCount);
    }
    if (cartOpenBtn) {
      cartOpenBtn.classList.toggle('has-items', totalCount > 0);
      cartOpenBtn.setAttribute(
        'aria-label',
        totalCount > 0 ? `Abrir mi pedido (${totalCount} ${cakeWord})` : 'Abrir mi pedido'
      );
    }
    if (bump) {
      bumpCartBadge();
    }

    if (cartFloat && cartFloatText) {
      const hasItems = totalCount > 0;
      cartFloat.classList.toggle('visible', hasItems);
      cartFloat.setAttribute('aria-hidden', String(!hasItems));
      cartFloatText.textContent = `Ver pedido (${totalCount})`;
    }

    if (waFloat) {
      waFloat.classList.toggle('is-hidden', totalCount > 0);
    }

    if (cartClearBtn) {
      cartClearBtn.hidden = totalCount === 0;
    }

    if (cartCheckoutForm) {
      cartCheckoutForm.hidden = totalCount === 0;
    }

    if (cartSubmitLabel) {
      cartSubmitLabel.textContent =
        totalCount > 0
          ? `Enviar pedido (${totalCount} ${cakeWord}) por WhatsApp`
          : 'Enviar pedido por WhatsApp';
    }

    renderCartItems();
  }

  function renderCartItems() {
    if (!cartItemsContainer) return;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">${BAG_ICON_SVG}</div>
          <h3>Tu pedido está vacío</h3>
          <p>
            Sumá una o varias tortas del catálogo para enviar todo tu encargo en un solo
            mensaje de WhatsApp.
          </p>
          <button type="button" class="btn btn-primary btn-sm" id="cart-browse-btn">
            Explorar catálogo
          </button>
        </div>
      `;
      const browseBtn = document.getElementById('cart-browse-btn');
      if (browseBtn) {
        browseBtn.addEventListener('click', () => {
          closeCartDrawer();
          const catalogSection = document.getElementById('catalogo');
          if (catalogSection) {
            catalogSection.scrollIntoView({ behavior: 'smooth' });
          }
        });
      }
      return;
    }

    const sizesList = Array.isArray(config.sizes) ? config.sizes : [];

    cartItemsContainer.innerHTML = cart
      .map((item) => {
        const sizePillsHtml = sizesList
          .map((sizeObj) => {
            const active = item.size === sizeObj.label;
            return `
              <button
                type="button"
                class="cart-size-pill ${active ? 'active' : ''}"
                data-cart-size="${sizeObj.label}"
                data-cart-uid="${item.uid}"
                aria-pressed="${active}"
              >
                ${sizeObj.label}
              </button>
            `;
          })
          .join('');

        const notesHtml = item.notes
          ? `<p class="cart-item-notes"><strong>Detalle:</strong> ${escapeHtml(item.notes)}</p>`
          : '';

        return `
          <article class="cart-item" data-cart-uid="${item.uid}">
            <img
              src="${item.image}"
              alt="${escapeHtml(item.name)}"
              class="cart-item-img"
              width="68"
              height="68"
            />
            <div class="cart-item-info">
              <div class="cart-item-top">
                <h3 class="cart-item-title">${escapeHtml(item.name)}</h3>
                <button
                  type="button"
                  class="cart-item-remove"
                  data-cart-remove="${item.uid}"
                  aria-label="Quitar ${escapeHtml(item.name)} del pedido"
                >
                  ${TRASH_ICON_SVG}
                </button>
              </div>

              <div class="cart-item-sizes" role="group" aria-label="Tamaño de ${escapeHtml(item.name)}">
                ${sizePillsHtml}
              </div>

              ${notesHtml}

              <div class="cart-item-footer">
                <span class="cart-item-meta">Cantidad</span>
                <div class="qty-stepper" role="group" aria-label="Cantidad de ${escapeHtml(item.name)}">
                  <button
                    type="button"
                    class="qty-btn"
                    data-cart-qty-minus="${item.uid}"
                    aria-label="Restar una unidad de ${escapeHtml(item.name)}"
                  >−</button>
                  <span class="qty-value">${item.quantity}</span>
                  <button
                    type="button"
                    class="qty-btn"
                    data-cart-qty-plus="${item.uid}"
                    aria-label="Sumar una unidad de ${escapeHtml(item.name)}"
                  >+</button>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function openCartDrawer() {
    if (!cartDrawer) return;
    if (modalBackdrop && modalBackdrop.classList.contains('open')) {
      closeModal();
    }
    cartDrawer.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    if (cartOpenBtn) {
      cartOpenBtn.setAttribute('aria-expanded', 'true');
    }
    syncBodyScrollLock();
    if (cartCloseBtn) {
      cartCloseBtn.focus();
    }
  }

  function closeCartDrawer() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    if (cartOpenBtn) {
      cartOpenBtn.setAttribute('aria-expanded', 'false');
    }
    syncBodyScrollLock();
  }

  // Bind global WhatsApp CTAs
  function initGlobalLinks() {
    const defaultMsg = `Hola ${config.brandName}! 🎂 Quería hacer una consulta sobre las tortas del catálogo.`;
    const customMsg = `Hola ${config.brandName}! 🎂 Quería consultar para encargar una *torta personalizada*.`;

    document.querySelectorAll('[data-wa-general]').forEach((el) => {
      el.setAttribute('href', buildWhatsAppUrl(defaultMsg));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    });

    document.querySelectorAll('[data-wa-custom]').forEach((el) => {
      el.setAttribute('href', buildWhatsAppUrl(customMsg));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    });

    document.querySelectorAll('[data-ig-link]').forEach((el) => {
      el.setAttribute('href', config.instagramUrl);
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');
    });

    if (fillingsList && Array.isArray(config.customFillings)) {
      fillingsList.innerHTML = config.customFillings
        .map((filling) => `<span class="filling-chip">${filling}</span>`)
        .join('');
    }
  }

  // Filter Pills
  function renderFilters() {
    if (!filterContainer) return;

    filterContainer.innerHTML = CATEGORIES.map((cat) => {
      const count =
        cat.id === 'todas'
          ? products.length
          : products.filter((p) => p.category === cat.id).length;

      const isActive = activeCategory === cat.id;
      return `
        <button
          type="button"
          class="filter-pill ${isActive ? 'active' : ''}"
          data-category="${cat.id}"
          aria-pressed="${isActive}"
        >
          <span>${cat.label}</span>
          <span class="filter-count">${count}</span>
        </button>
      `;
    }).join('');
  }

  // Filtered Products
  function getFilteredProducts() {
    const q = normalizeText(searchQuery.trim());
    return products.filter((product) => {
      const matchesCat = activeCategory === 'todas' || product.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;

      const haystack = normalizeText(
        [
          product.name,
          product.categoryLabel,
          product.shortDescription,
          product.fullDescription,
          ...(product.highlights || []),
        ].join(' ')
      );
      return haystack.includes(q);
    });
  }

  // Render Catalog Grid
  function renderCatalog() {
    if (!catalogGrid) return;
    const filtered = getFilteredProducts();

    if (filtered.length === 0) {
      catalogGrid.innerHTML = `
        <div class="empty-state">
          <h3>No encontramos esa torta en el catálogo</h3>
          <p>Probá con otra palabra o escribinos por WhatsApp y la preparamos a medida.</p>
          <button type="button" class="btn btn-outline btn-sm" id="reset-filters-btn">
            Ver todo el catálogo
          </button>
        </div>
      `;
      const resetBtn = document.getElementById('reset-filters-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          activeCategory = 'todas';
          searchQuery = '';
          if (searchInput) searchInput.value = '';
          renderFilters();
          renderCatalog();
        });
      }
      return;
    }

    catalogGrid.innerHTML = filtered
      .map((product) => {
        const qtyInCart = getProductCartCount(product.id);
        const badgeHtml = product.badge
          ? `<span class="badge-pill badge-pill--accent">${product.badge}</span>`
          : '<span></span>';
        const inCartBadgeHtml =
          qtyInCart > 0
            ? `<span class="badge-pill badge-pill--cart">En tu pedido · ${qtyInCart}</span>`
            : '';

        return `
          <article class="product-card" data-product-id="${product.id}">
            <div class="product-media" data-open-modal="${product.id}" role="button" tabindex="0" aria-label="Ver detalles de ${product.name}">
              <img
                src="${product.image}"
                alt="${product.name} — ${config.brandName}"
                loading="lazy"
                width="600"
                height="600"
              />
              <div class="product-badges">
                ${badgeHtml}
                <span class="badge-pill">${product.diameter}</span>
              </div>
              ${inCartBadgeHtml}
            </div>

            <div class="product-body">
              <span class="product-category">${product.categoryLabel}</span>
              <h3 class="product-title" data-open-modal="${product.id}">${product.name}</h3>
              <p class="product-desc">${product.shortDescription}</p>

              <div class="product-actions">
                <button
                  type="button"
                  class="btn btn-outline btn-sm"
                  data-open-modal="${product.id}"
                >
                  Personalizar
                </button>
                <button
                  type="button"
                  class="btn btn-primary btn-sm"
                  data-add-cart="${product.id}"
                  aria-label="Agregar ${product.name} a mi pedido"
                >
                  ${PLUS_BAG_ICON_SVG}
                  <span>Agregar</span>
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // Modal Logic
  function renderSizeSelector(product) {
    if (!modalSizeOptions) return;
    selectedSize = product.diameter || '20 cm';

    modalSizeOptions.innerHTML = config.sizes
      .map((sizeObj) => {
        const isSelected = selectedSize === sizeObj.label;
        return `
          <button
            type="button"
            class="size-btn ${isSelected ? 'active' : ''}"
            data-size="${sizeObj.label}"
            aria-pressed="${isSelected}"
          >
            <strong>${sizeObj.label} diámetro</strong>
            <span>${sizeObj.servings}</span>
          </button>
        `;
      })
      .join('');
  }

  function updateModalQtyDisplay() {
    if (modalQtyValue) {
      modalQtyValue.textContent = String(modalQuantity);
    }
  }

  function openModal(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product || !modalBackdrop) return;

    activeProduct = product;
    modalQuantity = 1;
    updateModalQtyDisplay();

    modalImg.src = product.image;
    modalImg.alt = `${product.name} — ${config.brandName}`;
    modalCategory.textContent = product.categoryLabel;
    modalTitle.textContent = product.name;
    modalDesc.textContent = product.fullDescription;

    modalHighlights.innerHTML = (product.highlights || [])
      .map((item) => `<span class="highlight-tag">${item}</span>`)
      .join('');

    renderSizeSelector(product);

    if (orderNotesInput) {
      orderNotesInput.placeholder = product.customizable
        ? 'Ej: temática, colores, dedicatoria y dos rellenos preferidos...'
        : 'Ej: dedicatoria especial o consulta adicional (opcional)...';
      orderNotesInput.value = '';
    }

    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    syncBodyScrollLock();
    modalClose.focus();
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    activeProduct = null;
    syncBodyScrollLock();
  }

  // Events
  function bindEvents() {
    // Scroll shadow
    window.addEventListener(
      'scroll',
      () => {
        if (!siteHeader) return;
        siteHeader.classList.toggle('scrolled', window.scrollY > 12);
      },
      { passive: true }
    );

    // Mobile drawer
    if (menuToggle && mobileDrawer) {
      menuToggle.addEventListener('click', () => {
        const isOpen = mobileDrawer.classList.toggle('open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
      });

      mobileDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          mobileDrawer.classList.remove('open');
          menuToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // Category filter click
    if (filterContainer) {
      filterContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-category]');
        if (!btn) return;
        activeCategory = btn.getAttribute('data-category');
        renderFilters();
        renderCatalog();
      });
    }

    // Search input
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderCatalog();
      });
    }

    // Catalog Grid Actions (Open modal or quick-add to cart)
    if (catalogGrid) {
      catalogGrid.addEventListener('click', (e) => {
        const addBtn = e.target.closest('[data-add-cart]');
        if (addBtn) {
          const productId = addBtn.getAttribute('data-add-cart');
          const product = products.find((p) => p.id === productId);
          if (!product) return;

          addToCart(product, { size: product.diameter, quantity: 1 });

          // Brief visual feedback on the newly rendered button
          const freshBtn = catalogGrid.querySelector(`[data-add-cart="${productId}"]`);
          if (freshBtn) {
            freshBtn.classList.add('btn-added');
            freshBtn.innerHTML = `${CHECK_ICON_SVG}<span>¡Agregada!</span>`;
            window.setTimeout(() => {
              const currentBtn = catalogGrid.querySelector(`[data-add-cart="${productId}"]`);
              if (currentBtn) {
                currentBtn.classList.remove('btn-added');
                currentBtn.innerHTML = `${PLUS_BAG_ICON_SVG}<span>Agregar</span>`;
              }
            }, 850);
          }
          return;
        }

        const trigger = e.target.closest('[data-open-modal]');
        if (!trigger) return;
        openModal(trigger.getAttribute('data-open-modal'));
      });

      catalogGrid.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const trigger = e.target.closest('[data-open-modal]');
        if (!trigger) return;
        e.preventDefault();
        openModal(trigger.getAttribute('data-open-modal'));
      });
    }

    // Modal size selector
    if (modalSizeOptions) {
      modalSizeOptions.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-size]');
        if (!btn) return;
        selectedSize = btn.getAttribute('data-size');
        modalSizeOptions.querySelectorAll('.size-btn').forEach((el) => {
          const active = el === btn;
          el.classList.toggle('active', active);
          el.setAttribute('aria-pressed', String(active));
        });
      });
    }

    // Modal quantity stepper
    if (modalQtyMinus) {
      modalQtyMinus.addEventListener('click', () => {
        if (modalQuantity > 1) {
          modalQuantity -= 1;
          updateModalQtyDisplay();
        }
      });
    }

    if (modalQtyPlus) {
      modalQtyPlus.addEventListener('click', () => {
        if (modalQuantity < 20) {
          modalQuantity += 1;
          updateModalQtyDisplay();
        }
      });
    }

    // Modal close actions
    if (modalClose) {
      modalClose.addEventListener('click', closeModal);
    }

    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal();
      });
    }

    // Modal Submit -> Add to Cart
    if (orderForm) {
      orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!activeProduct) return;

        const productToAdd = activeProduct;
        const sizeToAdd = selectedSize;
        const qtyToAdd = modalQuantity;
        const notesToAdd = orderNotesInput ? orderNotesInput.value.trim() : '';

        closeModal();
        addToCart(productToAdd, {
          size: sizeToAdd,
          quantity: qtyToAdd,
          notes: notesToAdd,
        });
      });
    }

    // Modal Direct Single-Item WhatsApp Button
    if (modalDirectWaBtn) {
      modalDirectWaBtn.addEventListener('click', () => {
        if (!activeProduct) return;
        const message = buildSingleOrderMessage(activeProduct, {
          size: selectedSize,
          quantity: modalQuantity,
          notes: orderNotesInput ? orderNotesInput.value.trim() : '',
        });
        const url = buildWhatsAppUrl(message);
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }

    // Cart Drawer Open / Close / Clear
    if (cartOpenBtn) {
      cartOpenBtn.addEventListener('click', openCartDrawer);
    }

    if (cartFloat) {
      cartFloat.addEventListener('click', openCartDrawer);
    }

    if (cartCloseBtn) {
      cartCloseBtn.addEventListener('click', closeCartDrawer);
    }

    if (cartDrawer) {
      cartDrawer.addEventListener('click', (e) => {
        if (e.target === cartDrawer) closeCartDrawer();
      });
    }

    if (cartClearBtn) {
      cartClearBtn.addEventListener('click', clearCart);
    }

    // Cart Drawer Item Interactions (event delegation)
    if (cartItemsContainer) {
      cartItemsContainer.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('[data-cart-remove]');
        if (removeBtn) {
          removeCartItem(removeBtn.getAttribute('data-cart-remove'));
          return;
        }

        const minusBtn = e.target.closest('[data-cart-qty-minus]');
        if (minusBtn) {
          updateCartItemQty(minusBtn.getAttribute('data-cart-qty-minus'), -1);
          return;
        }

        const plusBtn = e.target.closest('[data-cart-qty-plus]');
        if (plusBtn) {
          updateCartItemQty(plusBtn.getAttribute('data-cart-qty-plus'), 1);
          return;
        }

        const sizeBtn = e.target.closest('[data-cart-size]');
        if (sizeBtn) {
          const uid = sizeBtn.getAttribute('data-cart-uid');
          const newSize = sizeBtn.getAttribute('data-cart-size');
          updateCartItemSize(uid, newSize);
        }
      });
    }

    // Cart Checkout Submit -> WhatsApp Multi-Order
    if (cartCheckoutForm) {
      cartCheckoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (cart.length === 0) return;

        const message = buildCartOrderMessage(cart, {
          customerName: cartCustomerNameInput ? cartCustomerNameInput.value.trim() : '',
          date: cartOrderDateInput ? cartOrderDateInput.value : '',
          generalNotes: cartGeneralNotesInput ? cartGeneralNotesInput.value.trim() : '',
        });

        const url = buildWhatsAppUrl(message);
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }

    // Global Escape Key
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (cartDrawer && cartDrawer.classList.contains('open')) {
        closeCartDrawer();
      } else if (modalBackdrop && modalBackdrop.classList.contains('open')) {
        closeModal();
      }
    });
  }

  // Initialize
  cart = loadCart();
  setMinimumOrderDate();
  initGlobalLinks();
  renderFilters();
  renderCatalog();
  updateCartUI();
  bindEvents();
})();
