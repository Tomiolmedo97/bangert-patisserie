(() => {
  const config = window.BANGERT_CONFIG;
  const products = window.BANGERT_PRODUCTS || [];

  const CATEGORIES = [
    { id: 'todas', label: 'Todas' },
    { id: 'clasicas', label: 'Clásicas & Tartas' },
    { id: 'cheesecakes', label: 'Cheesecakes' },
    { id: 'personalizadas', label: 'Personalizadas' },
    { id: 'sin-azucar', label: 'Sin Azúcar' },
  ];

  const WHATSAPP_ICON_SVG = `
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.03 2C6.51 2 2.02 6.49 2.02 12c0 1.94.56 3.75 1.52 5.29L2 22l4.86-1.51A9.94 9.94 0 0 0 12.03 22C17.55 22 22 17.51 22 12S17.55 2 12.03 2Zm5.84 14.12c-.25.7-1.45 1.33-2.01 1.41-.51.08-1.16.11-1.87-.12-.43-.14-.99-.32-1.7-.63-2.99-1.29-4.94-4.3-5.09-4.5-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.2 1.04-2.5.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.45.52-.15.15-.3.31-.13.61.17.3.77 1.27 1.66 2.06 1.14 1.02 2.1 1.34 2.4 1.49.3.15.47.12.65-.07.17-.2.74-.87.94-1.17.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.35.08.12.08.72-.17 1.42Z"/>
    </svg>
  `;

  // State
  let activeCategory = 'todas';
  let searchQuery = '';
  let activeProduct = null;
  let selectedSize = '20 cm';

  // DOM References
  const siteHeader = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const filterContainer = document.getElementById('filter-pills');
  const searchInput = document.getElementById('catalog-search');
  const catalogGrid = document.getElementById('catalog-grid');
  const fillingsList = document.getElementById('fillings-list');

  // Modal Elements
  const modalBackdrop = document.getElementById('product-modal');
  const modalClose = document.getElementById('modal-close');
  const modalImg = document.getElementById('modal-img');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalHighlights = document.getElementById('modal-highlights');
  const modalSizeOptions = document.getElementById('modal-size-options');
  const orderForm = document.getElementById('order-form');
  const orderNameInput = document.getElementById('order-name');
  const orderDateInput = document.getElementById('order-date');
  const orderNotesInput = document.getElementById('order-notes');

  // Helpers
  function normalizeText(value) {
    return (value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function buildWhatsAppUrl(message) {
    const cleanPhone = (config.whatsappNumber || '').replace(/\D/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }

  function buildQuickOrderMessage(product) {
    return [
      `Hola ${config.brandName}! 🎂`,
      `Me gustaría consultar y encargar: *${product.name}* (${product.diameter}).`,
      `¿Tienen disponibilidad? ¡Muchas gracias!`,
    ].join('\n');
  }

  function formatDateDisplay(isoDate) {
    if (!isoDate) return '';
    const parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function buildDetailedOrderMessage(product, { size, customerName, date, notes }) {
    const lines = [
      `Hola ${config.brandName}! 🎂`,
      `Quisiera hacer un pedido desde la web:`,
      ``,
      `• *Torta:* ${product.name}`,
      `• *Tamaño:* ${size}`,
    ];

    if (customerName) {
      lines.push(`• *Nombre:* ${customerName}`);
    }
    if (date) {
      lines.push(`• *Fecha estimada:* ${formatDateDisplay(date)}`);
    }
    if (notes) {
      lines.push(`• *Detalles / Rellenos:* ${notes}`);
    }

    lines.push('', '¿Me confirmás disponibilidad y valor? ¡Gracias!');
    return lines.join('\n');
  }

  function setMinimumOrderDate() {
    if (!orderDateInput) return;
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + 2); // 48 hs de anticipación
    const yyyy = minDate.getFullYear();
    const mm = String(minDate.getMonth() + 1).padStart(2, '0');
    const dd = String(minDate.getDate()).padStart(2, '0');
    orderDateInput.min = `${yyyy}-${mm}-${dd}`;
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
        const waUrl = buildWhatsAppUrl(buildQuickOrderMessage(product));
        const badgeHtml = product.badge
          ? `<span class="badge-pill badge-pill--accent">${product.badge}</span>`
          : '<span></span>';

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
                <a
                  href="${waUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-whatsapp btn-sm"
                  aria-label="Pedir ${product.name} por WhatsApp"
                >
                  ${WHATSAPP_ICON_SVG}
                  <span>Pedir por WhatsApp</span>
                </a>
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

  function openModal(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product || !modalBackdrop) return;

    activeProduct = product;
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
    document.body.classList.add('modal-open');
    modalClose.focus();
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    activeProduct = null;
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

    // Open modal from catalog grid
    if (catalogGrid) {
      catalogGrid.addEventListener('click', (e) => {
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

    // Modal close actions
    if (modalClose) {
      modalClose.addEventListener('click', closeModal);
    }

    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalBackdrop && modalBackdrop.classList.contains('open')) {
        closeModal();
      }
    });

    // Submit order to WhatsApp
    if (orderForm) {
      orderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!activeProduct) return;

        const message = buildDetailedOrderMessage(activeProduct, {
          size: selectedSize,
          customerName: orderNameInput ? orderNameInput.value.trim() : '',
          date: orderDateInput ? orderDateInput.value : '',
          notes: orderNotesInput ? orderNotesInput.value.trim() : '',
        });

        const url = buildWhatsAppUrl(message);
        window.open(url, '_blank', 'noopener,noreferrer');
      });
    }
  }

  // Initialize
  setMinimumOrderDate();
  initGlobalLinks();
  renderFilters();
  renderCatalog();
  bindEvents();
})();
