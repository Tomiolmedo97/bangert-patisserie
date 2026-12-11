(() => {
  // ==========================================================================
  // Starter Patisserie Pantry (Orientative ARS prices — all 100% editable)
  // ==========================================================================
  const DEFAULT_INGREDIENTS = [
    { id: 'harina-0000', name: 'Harina 0000', category: 'Secos y Harinas', unit: 'g', packQty: 1000, price: 1500 },
    { id: 'azucar-comun', name: 'Azúcar común', category: 'Secos y Harinas', unit: 'g', packQty: 1000, price: 1400 },
    { id: 'azucar-impalpable', name: 'Azúcar impalpable', category: 'Secos y Harinas', unit: 'g', packQty: 500, price: 2400 },
    { id: 'harina-almendras', name: 'Harina de almendras', category: 'Secos y Harinas', unit: 'g', packQty: 500, price: 13500 },
    { id: 'galletitas-base', name: 'Galletitas vainilla / base', category: 'Secos y Harinas', unit: 'g', packQty: 500, price: 3200 },
    { id: 'stevia', name: 'Stevia / Edulcorante apto horneo', category: 'Secos y Harinas', unit: 'g', packQty: 200, price: 6500 },
    { id: 'cacao-amargo', name: 'Cacao amargo', category: 'Chocolates y Dulces', unit: 'g', packQty: 500, price: 9500 },
    { id: 'ddl-repostero', name: 'Dulce de leche repostero', category: 'Chocolates y Dulces', unit: 'g', packQty: 1000, price: 7800 },
    { id: 'choc-semiamargo', name: 'Chocolate cobertura semiamargo', category: 'Chocolates y Dulces', unit: 'g', packQty: 500, price: 11500 },
    { id: 'choc-blanco', name: 'Chocolate cobertura blanco', category: 'Chocolates y Dulces', unit: 'g', packQty: 500, price: 12000 },
    { id: 'pasta-pistacho', name: 'Pasta / Crema de pistacho', category: 'Chocolates y Dulces', unit: 'g', packQty: 250, price: 18500 },
    { id: 'esencia-vainilla', name: 'Esencia / Extracto de vainilla', category: 'Chocolates y Dulces', unit: 'ml', packQty: 100, price: 3500 },
    { id: 'manteca', name: 'Manteca', category: 'Lácteos y Huevos', unit: 'g', packQty: 200, price: 3200 },
    { id: 'crema-leche', name: 'Crema de leche para batir', category: 'Lácteos y Huevos', unit: 'ml', packQty: 1000, price: 9800 },
    { id: 'queso-crema', name: 'Queso crema firme (cheesecake)', category: 'Lácteos y Huevos', unit: 'g', packQty: 500, price: 7500 },
    { id: 'leche', name: 'Leche entera', category: 'Lácteos y Huevos', unit: 'ml', packQty: 1000, price: 1700 },
    { id: 'leche-condensada', name: 'Leche condensada', category: 'Lácteos y Huevos', unit: 'g', packQty: 395, price: 3400 },
    { id: 'huevos', name: 'Huevos', category: 'Lácteos y Huevos', unit: 'u', packQty: 12, price: 3800 },
    { id: 'frutillas', name: 'Frutillas frescas', category: 'Frutas y Rellenos', unit: 'g', packQty: 1000, price: 7500 },
    { id: 'arandanos', name: 'Arándanos frescos', category: 'Frutas y Rellenos', unit: 'g', packQty: 125, price: 3200 },
    { id: 'frutos-rojos', name: 'Frutos rojos (congelados / salsa)', category: 'Frutas y Rellenos', unit: 'g', packQty: 500, price: 8200 },
    { id: 'maracuya', name: 'Pulpa de maracuyá', category: 'Frutas y Rellenos', unit: 'g', packQty: 500, price: 7200 },
    { id: 'limas', name: 'Limas frescas', category: 'Frutas y Rellenos', unit: 'u', packQty: 6, price: 2400 },
    { id: 'duraznos', name: 'Duraznos en almíbar', category: 'Frutas y Rellenos', unit: 'g', packQty: 820, price: 3600 },
    { id: 'base-20', name: 'Base rígida para torta 20 cm', category: 'Packaging', unit: 'u', packQty: 1, price: 1200 },
    { id: 'base-26', name: 'Base rígida para torta 26 cm', category: 'Packaging', unit: 'u', packQty: 1, price: 1800 },
    { id: 'caja-20', name: 'Caja pastelera 20 cm', category: 'Packaging', unit: 'u', packQty: 1, price: 1900 },
    { id: 'caja-26', name: 'Caja pastelera 26 cm', category: 'Packaging', unit: 'u', packQty: 1, price: 2600 },
  ];

  const DEFAULT_SETTINGS = {
    overheadPct: 15,
    laborCost: 12000,
    marginPct: 50,
    roundingStep: 500,
  };

  const CATEGORIES = [
    'Todas',
    'Lácteos y Huevos',
    'Secos y Harinas',
    'Chocolates y Dulces',
    'Frutas y Rellenos',
    'Packaging',
  ];

  // ==========================================================================
  // Application State
  // ==========================================================================
  const state = {
    user: null,
    ingredients: [],
    quotes: [],
    settings: { ...DEFAULT_SETTINGS },
    activeTab: 'calculator',
    ingCategoryFilter: 'Todas',
    ingSearch: '',
    quotesSearch: '',
    editingQuoteId: null,
    editingIngredientId: null,
    draft: createEmptyDraft(DEFAULT_SETTINGS),
  };

  let saveTimer = null;
  let toastTimer = null;

  function createEmptyDraft(settings) {
    return {
      cakeName: '',
      clientName: '',
      size: '20 cm',
      servings: 12,
      deliveryDate: '',
      recipeLines: [],
      extras: [],
      overheadPct: settings.overheadPct,
      laborCost: settings.laborCost,
      marginPct: settings.marginPct,
      roundingStep: settings.roundingStep,
      notes: '',
    };
  }

  // ==========================================================================
  // DOM References
  // ==========================================================================
  const el = {
    loadingScreen: document.getElementById('loading-screen'),
    loginScreen: document.getElementById('login-screen'),
    appShell: document.getElementById('app-shell'),
    loginForm: document.getElementById('login-form'),
    loginUser: document.getElementById('login-user'),
    loginPass: document.getElementById('login-pass'),
    togglePassBtn: document.getElementById('toggle-pass-btn'),
    loginError: document.getElementById('login-error'),
    loginSubmit: document.getElementById('login-submit'),
    logoutBtn: document.getElementById('logout-btn'),
    openPasswordModalBtn: document.getElementById('open-password-modal-btn'),
    passwordModal: document.getElementById('password-modal'),
    closePasswordModalBtn: document.getElementById('close-password-modal-btn'),
    cancelPasswordModalBtn: document.getElementById('cancel-password-modal-btn'),
    changePasswordForm: document.getElementById('change-password-form'),
    pwdCurrent: document.getElementById('pwd-current'),
    pwdNew: document.getElementById('pwd-new'),
    pwdConfirm: document.getElementById('pwd-confirm'),
    changePasswordError: document.getElementById('change-password-error'),
    changePasswordSubmit: document.getElementById('change-password-submit'),
    syncBadge: document.getElementById('sync-badge'),
    syncLabel: document.getElementById('sync-label'),
    tabCountIngredients: document.getElementById('tab-count-ingredients'),
    tabCountQuotes: document.getElementById('tab-count-quotes'),
    tabs: {
      calculator: document.getElementById('tab-calculator'),
      ingredients: document.getElementById('tab-ingredients'),
      quotes: document.getElementById('tab-quotes'),
    },
    editingBanner: document.getElementById('editing-banner'),
    editingBannerText: document.getElementById('editing-banner-text'),
    cancelEditBtn: document.getElementById('cancel-edit-btn'),
    qCakeName: document.getElementById('q-cake-name'),
    qClient: document.getElementById('q-client'),
    qSize: document.getElementById('q-size'),
    qServings: document.getElementById('q-servings'),
    qDate: document.getElementById('q-date'),
    pickIngredient: document.getElementById('pick-ingredient'),
    pickQty: document.getElementById('pick-qty'),
    pickQtyUnit: document.getElementById('pick-qty-unit'),
    addIngredientLineBtn: document.getElementById('add-ingredient-line-btn'),
    recipeLines: document.getElementById('recipe-lines'),
    extraDesc: document.getElementById('extra-desc'),
    extraCost: document.getElementById('extra-cost'),
    addExtraBtn: document.getElementById('add-extra-btn'),
    extraLines: document.getElementById('extra-lines'),
    qOverhead: document.getElementById('q-overhead'),
    qLabor: document.getElementById('q-labor'),
    qMargin: document.getElementById('q-margin'),
    marginPresets: document.getElementById('margin-presets'),
    qRounding: document.getElementById('q-rounding'),
    qNotes: document.getElementById('q-notes'),
    summarySubtitle: document.getElementById('summary-subtitle'),
    sumIngredients: document.getElementById('sum-ingredients'),
    sumExtras: document.getElementById('sum-extras'),
    sumOverheadPct: document.getElementById('sum-overhead-pct'),
    sumOverhead: document.getElementById('sum-overhead'),
    sumLabor: document.getElementById('sum-labor'),
    sumTotalCost: document.getElementById('sum-total-cost'),
    sumFinalPrice: document.getElementById('sum-final-price'),
    sumPerServing: document.getElementById('sum-per-serving'),
    sumProfit: document.getElementById('sum-profit'),
    saveQuoteBtn: document.getElementById('save-quote-btn'),
    copyWaQuoteBtn: document.getElementById('copy-wa-quote-btn'),
    resetCalcBtn: document.getElementById('reset-calc-btn'),
    toggleNewIngBtn: document.getElementById('toggle-new-ing-btn'),
    newIngredientForm: document.getElementById('new-ingredient-form'),
    ingFormTitle: document.getElementById('ing-form-title'),
    cancelIngFormBtn: document.getElementById('cancel-ing-form-btn'),
    ingFormSubmit: document.getElementById('ing-form-submit'),
    newIngName: document.getElementById('new-ing-name'),
    newIngCat: document.getElementById('new-ing-cat'),
    newIngUnit: document.getElementById('new-ing-unit'),
    newIngPack: document.getElementById('new-ing-pack'),
    newIngPrice: document.getElementById('new-ing-price'),
    ingCategoryFilters: document.getElementById('ing-category-filters'),
    ingSearch: document.getElementById('ing-search'),
    ingredientsList: document.getElementById('ingredients-list'),
    quotesSearch: document.getElementById('quotes-search'),
    exportBackupBtn: document.getElementById('export-backup-btn'),
    quotesGrid: document.getElementById('quotes-grid'),
    toast: document.getElementById('toast'),
  };

  // ==========================================================================
  // Utilities
  // ==========================================================================
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeText(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function formatMoney(amount) {
    const num = Math.round(Number(amount) || 0);
    return '$' + num.toLocaleString('es-AR');
  }

  function formatUnitCost(ing) {
    const pack = Number(ing.packQty) || 1;
    const price = Number(ing.price) || 0;
    if (ing.unit === 'u') {
      return `${formatMoney(price / pack)} / u`;
    }
    const per100 = (price / pack) * 100;
    return `${formatMoney(per100)} / 100 ${ing.unit}`;
  }

  function formatDateDisplay(iso) {
    if (!iso) return '';
    const d = iso.includes('T') ? new Date(iso) : new Date(`${iso}T12:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2800);
  }

  function setSyncState(mode, label) {
    el.syncBadge.classList.remove('saving', 'error');
    if (mode === 'saving') el.syncBadge.classList.add('saving');
    if (mode === 'error') el.syncBadge.classList.add('error');
    el.syncLabel.textContent = label;
  }

  // ==========================================================================
  // Calculation Engine
  // ==========================================================================
  function getIngredientById(id) {
    return state.ingredients.find((item) => item.id === id) || null;
  }

  function getLineUnitPrice(line) {
    const live = getIngredientById(line.ingredientId);
    if (live) {
      return (Number(live.price) || 0) / (Number(live.packQty) || 1);
    }
    return Number(line.unitCostSnapshot) || 0;
  }

  function calculateTotals(draft) {
    const ingredientsCost = (draft.recipeLines || []).reduce((acc, line) => {
      const unitCost = getLineUnitPrice(line);
      return acc + unitCost * (Number(line.qty) || 0);
    }, 0);

    const extrasCost = (draft.extras || []).reduce((acc, item) => acc + (Number(item.cost) || 0), 0);

    const overheadPct = Math.max(0, Number(draft.overheadPct) || 0);
    const overheadCost = (ingredientsCost + extrasCost) * (overheadPct / 100);
    const laborCost = Math.max(0, Number(draft.laborCost) || 0);

    const totalCost = ingredientsCost + extrasCost + overheadCost + laborCost;

    const marginPct = Math.max(0, Number(draft.marginPct) || 0);
    const rawFinalPrice = totalCost * (1 + marginPct / 100);

    const roundingStep = Number(draft.roundingStep) || 0;
    const finalPrice =
      roundingStep > 0 && rawFinalPrice > 0
        ? Math.ceil(rawFinalPrice / roundingStep) * roundingStep
        : Math.round(rawFinalPrice);

    const servings = Math.max(1, Number(draft.servings) || 1);
    const perServing = finalPrice / servings;
    const profit = finalPrice - totalCost;

    return {
      ingredientsCost,
      extrasCost,
      overheadPct,
      overheadCost,
      laborCost,
      totalCost,
      finalPrice,
      perServing,
      profit,
    };
  }

  // ==========================================================================
  // Cloud Persistence (Vercel Blob via /api/presupuestos-data)
  // ==========================================================================
  async function loadWorkspaceFromCloud() {
    setSyncState('saving', 'Cargando...');
    const res = await fetch('/api/presupuestos-data', { credentials: 'same-origin' });
    if (res.status === 401) {
      showLoginScreen();
      return false;
    }
    if (!res.ok) {
      throw new Error('No se pudo cargar la nube');
    }

    const json = await res.json();
    if (json.initialized && json.data) {
      state.ingredients = Array.isArray(json.data.ingredients)
        ? json.data.ingredients
        : [...DEFAULT_INGREDIENTS];
      state.quotes = Array.isArray(json.data.quotes) ? json.data.quotes : [];
      state.settings = { ...DEFAULT_SETTINGS, ...(json.data.settings || {}) };
      setSyncState('ok', 'Sincronizado');
    } else {
      state.ingredients = DEFAULT_INGREDIENTS.map((item) => ({ ...item }));
      state.quotes = [];
      state.settings = { ...DEFAULT_SETTINGS };
      await saveWorkspaceToCloudNow();
    }

    state.draft = createEmptyDraft(state.settings);
    return true;
  }

  async function saveWorkspaceToCloudNow() {
    setSyncState('saving', 'Guardando...');
    try {
      const res = await fetch('/api/presupuestos-data', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredients: state.ingredients,
          quotes: state.quotes,
          settings: state.settings,
        }),
      });
      if (res.status === 401) {
        showLoginScreen();
        return false;
      }
      if (!res.ok) throw new Error('Error de guardado');
      setSyncState('ok', 'Sincronizado');
      return true;
    } catch (err) {
      console.error(err);
      setSyncState('error', 'Error al guardar');
      showToast('No se pudo guardar en la nube. Reintentá en unos segundos.');
      return false;
    }
  }

  function scheduleCloudSave() {
    setSyncState('saving', 'Guardando...');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveWorkspaceToCloudNow();
    }, 550);
  }

  // ==========================================================================
  // Auth Flow
  // ==========================================================================
  function showLoginScreen() {
    el.loadingScreen.classList.add('hidden');
    el.appShell.classList.add('hidden');
    el.loginScreen.classList.remove('hidden');
    el.loginUser.focus();
  }

  function showAppShell() {
    el.loadingScreen.classList.add('hidden');
    el.loginScreen.classList.add('hidden');
    el.appShell.classList.remove('hidden');
  }

  async function checkSessionAndBoot() {
    try {
      const res = await fetch('/api/presupuestos-auth', { credentials: 'same-origin' });
      const data = await res.json();
      if (data.authenticated) {
        state.user = data.user;
        const loaded = await loadWorkspaceFromCloud();
        if (loaded) {
          showAppShell();
          renderAll();
        }
      } else {
        showLoginScreen();
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      showLoginScreen();
    }
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    el.loginError.classList.add('hidden');
    el.loginSubmit.disabled = true;
    el.loginSubmit.textContent = 'Ingresando...';

    try {
      const res = await fetch('/api/presupuestos-auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: el.loginUser.value.trim(),
          password: el.loginPass.value,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        el.loginError.textContent = data.error || 'Usuario o contraseña incorrectos.';
        el.loginError.classList.remove('hidden');
        return;
      }

      state.user = data.user;
      el.loginPass.value = '';
      const loaded = await loadWorkspaceFromCloud();
      if (loaded) {
        showAppShell();
        renderAll();
        showToast('¡Bienvenida al taller!');
      }
    } catch (err) {
      console.error(err);
      el.loginError.textContent = 'Error de conexión. Intentá nuevamente.';
      el.loginError.classList.remove('hidden');
    } finally {
      el.loginSubmit.disabled = false;
      el.loginSubmit.textContent = 'Ingresar al taller';
    }
  }

  async function handleLogout() {
    await fetch('/api/presupuestos-auth', {
      method: 'DELETE',
      credentials: 'same-origin',
    }).catch(() => {});
    state.user = null;
    closePasswordModal();
    showLoginScreen();
    showToast('Sesión cerrada');
  }

  function openPasswordModal() {
    el.changePasswordForm.reset();
    el.changePasswordError.classList.add('hidden');
    el.passwordModal.classList.remove('hidden');
    el.pwdCurrent.focus();
  }

  function closePasswordModal() {
    el.passwordModal.classList.add('hidden');
    el.changePasswordForm.reset();
    el.changePasswordError.classList.add('hidden');
  }

  async function handleChangePasswordSubmit(e) {
    e.preventDefault();
    el.changePasswordError.classList.add('hidden');

    const currentPassword = el.pwdCurrent.value;
    const newPassword = el.pwdNew.value;
    const confirmPassword = el.pwdConfirm.value;

    if (newPassword.length < 6) {
      el.changePasswordError.textContent = 'La nueva contraseña debe tener al menos 6 caracteres.';
      el.changePasswordError.classList.remove('hidden');
      return;
    }

    if (newPassword !== confirmPassword) {
      el.changePasswordError.textContent = 'Las contraseñas nuevas no coinciden.';
      el.changePasswordError.classList.remove('hidden');
      return;
    }

    el.changePasswordSubmit.disabled = true;
    el.changePasswordSubmit.textContent = 'Guardando...';

    try {
      const res = await fetch('/api/presupuestos-auth', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401 && data.error === 'Sesión no autorizada.') {
        closePasswordModal();
        showLoginScreen();
        return;
      }

      if (!res.ok || !data.ok) {
        el.changePasswordError.textContent = data.error || 'No se pudo cambiar la contraseña.';
        el.changePasswordError.classList.remove('hidden');
        return;
      }

      closePasswordModal();
      showToast('¡Contraseña actualizada correctamente! ✓');
    } catch (err) {
      console.error(err);
      el.changePasswordError.textContent = 'Error de conexión. Intentá nuevamente.';
      el.changePasswordError.classList.remove('hidden');
    } finally {
      el.changePasswordSubmit.disabled = false;
      el.changePasswordSubmit.textContent = 'Guardar contraseña';
    }
  }

  // ==========================================================================
  // Rendering
  // ==========================================================================
  function switchTab(tabId) {
    state.activeTab = tabId;
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    Object.entries(el.tabs).forEach(([key, section]) => {
      section.classList.toggle('hidden', key !== tabId);
    });
  }

  function renderCounters() {
    el.tabCountIngredients.textContent = state.ingredients.length;
    el.tabCountQuotes.textContent = state.quotes.length;
  }

  function renderIngredientPicker() {
    const grouped = new Map();
    for (const ing of state.ingredients) {
      const cat = ing.category || 'Otros';
      if (!grouped.has(cat)) grouped.set(cat, []);
      grouped.get(cat).push(ing);
    }

    const previous = el.pickIngredient.value;
    let html = '';
    for (const [cat, items] of grouped.entries()) {
      const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name, 'es'));
      html += `<optgroup label="${escapeHtml(cat)}">`;
      for (const ing of sorted) {
        html += `<option value="${escapeHtml(ing.id)}">${escapeHtml(ing.name)} (${formatUnitCost(ing)})</option>`;
      }
      html += '</optgroup>';
    }
    el.pickIngredient.innerHTML = html;

    if (previous && getIngredientById(previous)) {
      el.pickIngredient.value = previous;
    }
    updatePickerUnitLabel();
  }

  function updatePickerUnitLabel() {
    const ing = getIngredientById(el.pickIngredient.value);
    el.pickQtyUnit.textContent = ing ? ing.unit : 'g';
    el.pickQty.placeholder = ing && ing.unit === 'u' ? 'Ej: 4' : 'Ej: 250';
  }

  function syncDraftInputsFromState() {
    const d = state.draft;
    el.qCakeName.value = d.cakeName;
    el.qClient.value = d.clientName;
    el.qSize.value = d.size;
    el.qServings.value = d.servings;
    el.qDate.value = d.deliveryDate;
    el.qOverhead.value = d.overheadPct;
    el.qLabor.value = d.laborCost;
    el.qMargin.value = d.marginPct;
    el.qRounding.value = String(d.roundingStep);
    el.qNotes.value = d.notes;

    if (state.editingQuoteId) {
      el.editingBanner.classList.remove('hidden');
      el.editingBannerText.textContent = `Editando presupuesto: ${d.cakeName || 'Sin nombre'}`;
      el.saveQuoteBtn.textContent = 'Actualizar presupuesto';
    } else {
      el.editingBanner.classList.add('hidden');
      el.saveQuoteBtn.textContent = 'Guardar presupuesto';
    }

    updateMarginPresetChips();
  }

  function updateMarginPresetChips() {
    const current = Number(state.draft.marginPct);
    el.marginPresets.querySelectorAll('.chip-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.margin) === current);
    });
  }

  function renderRecipeLines() {
    const lines = state.draft.recipeLines;
    if (!lines.length) {
      el.recipeLines.innerHTML = `
        <div class="empty-lines">
          Todavía no agregaste materias primas. Elegí un insumo arriba e indicá la cantidad usada en la torta.
        </div>
      `;
      return;
    }

    el.recipeLines.innerHTML = lines
      .map((line, index) => {
        const live = getIngredientById(line.ingredientId);
        const name = live ? live.name : line.nameSnapshot;
        const unit = live ? live.unit : line.unitSnapshot;
        const unitCost = getLineUnitPrice(line);
        const subtotal = unitCost * (Number(line.qty) || 0);

        return `
          <div class="line-item">
            <div>
              <div class="line-item-name">${escapeHtml(name)}</div>
              <div class="line-item-meta">${live ? formatUnitCost(live) : 'Precio guardado'}</div>
            </div>
            <div class="qty-wrap">
              <input
                type="number"
                class="input num"
                min="0"
                step="any"
                value="${line.qty}"
                data-recipe-qty-index="${index}"
                aria-label="Cantidad de ${escapeHtml(name)}"
              />
              <span class="qty-unit">${escapeHtml(unit)}</span>
            </div>
            <div class="line-item-cost num">${formatMoney(subtotal)}</div>
            <button
              type="button"
              class="btn-danger-ghost"
              data-remove-recipe-index="${index}"
              aria-label="Quitar ${escapeHtml(name)}"
            >✕</button>
          </div>
        `;
      })
      .join('');
  }

  function renderExtraLines() {
    const extras = state.draft.extras;
    if (!extras.length) {
      el.extraLines.innerHTML = '';
      return;
    }

    el.extraLines.innerHTML = extras
      .map(
        (item, index) => `
          <div class="line-item" style="grid-template-columns: 1fr 120px auto">
            <div class="line-item-name">${escapeHtml(item.description)}</div>
            <div class="line-item-cost num">${formatMoney(item.cost)}</div>
            <button
              type="button"
              class="btn-danger-ghost"
              data-remove-extra-index="${index}"
              aria-label="Quitar extra"
            >✕</button>
          </div>
        `
      )
      .join('');
  }

  function renderSummary() {
    const totals = calculateTotals(state.draft);
    const title = state.draft.cakeName.trim() || 'Nueva torta';
    el.summarySubtitle.textContent = `${title} · ${state.draft.size}`;

    el.sumIngredients.textContent = formatMoney(totals.ingredientsCost);
    el.sumExtras.textContent = formatMoney(totals.extrasCost);
    el.sumOverheadPct.textContent = totals.overheadPct;
    el.sumOverhead.textContent = formatMoney(totals.overheadCost);
    el.sumLabor.textContent = formatMoney(totals.laborCost);
    el.sumTotalCost.textContent = formatMoney(totals.totalCost);
    el.sumFinalPrice.textContent = formatMoney(totals.finalPrice);
    el.sumPerServing.textContent = formatMoney(totals.perServing);
    el.sumProfit.textContent = formatMoney(totals.profit);
  }

  function renderIngredientsTab() {
    el.ingCategoryFilters.innerHTML = CATEGORIES.map(
      (cat) => `
        <button
          type="button"
          class="filter-chip ${state.ingCategoryFilter === cat ? 'active' : ''}"
          data-ing-cat="${escapeHtml(cat)}"
        >${escapeHtml(cat)}</button>
      `
    ).join('');

    const q = normalizeText(state.ingSearch.trim());
    const filtered = state.ingredients
      .filter((ing) => {
        if (state.ingCategoryFilter !== 'Todas' && ing.category !== state.ingCategoryFilter) {
          return false;
        }
        if (!q) return true;
        return normalizeText(`${ing.name} ${ing.category}`).includes(q);
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));

    if (!filtered.length) {
      el.ingredientsList.innerHTML = `
        <div class="empty-lines">No se encontraron insumos con ese filtro.</div>
      `;
      return;
    }

    el.ingredientsList.innerHTML = filtered
      .map((ing) => {
        const isEditing = state.editingIngredientId === ing.id;
        return `
          <div class="ingredient-row ${isEditing ? 'is-editing' : ''}">
            <div>
              <div class="line-item-name">${escapeHtml(ing.name)}</div>
              <span class="ingredient-cat">${escapeHtml(ing.category)}</span>
            </div>

            <div class="line-item-meta">
              Envase de <strong class="num">${escapeHtml(ing.packQty)} ${escapeHtml(ing.unit)}</strong>
            </div>

            <div class="price-input-wrap">
              <span>$</span>
              <input
                type="number"
                class="input num"
                min="0"
                step="10"
                value="${ing.price}"
                data-edit-ing-price="${escapeHtml(ing.id)}"
                aria-label="Precio de ${escapeHtml(ing.name)}"
              />
            </div>

            <div class="unit-cost-tag num" data-unit-cost-id="${escapeHtml(ing.id)}">
              ${formatUnitCost(ing)}
            </div>

            <div class="ingredient-row-actions">
              <button
                type="button"
                class="btn btn-outline btn-sm"
                data-edit-ing="${escapeHtml(ing.id)}"
                aria-label="Editar ${escapeHtml(ing.name)}"
              >Editar</button>
              <button
                type="button"
                class="btn-danger-ghost"
                data-delete-ing="${escapeHtml(ing.id)}"
                title="Eliminar insumo"
                aria-label="Eliminar ${escapeHtml(ing.name)}"
              >✕</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function renderQuotesTab() {
    const q = normalizeText(state.quotesSearch.trim());
    const filtered = state.quotes.filter((quote) => {
      if (!q) return true;
      return normalizeText(`${quote.cakeName} ${quote.clientName} ${quote.notes}`).includes(q);
    });

    if (!filtered.length) {
      el.quotesGrid.innerHTML = `
        <div class="empty-lines" style="grid-column: 1 / -1">
          Todavía no guardaste presupuestos. Armá el primero en la pestaña <strong>Calculadora</strong> y tocá <strong>Guardar presupuesto</strong>.
        </div>
      `;
      return;
    }

    el.quotesGrid.innerHTML = filtered
      .map((quote) => {
        const metaParts = [quote.size, `${quote.servings} porc.`];
        if (quote.clientName) metaParts.unshift(`Cliente: ${quote.clientName}`);
        if (quote.deliveryDate) metaParts.push(`Entrega: ${formatDateDisplay(quote.deliveryDate)}`);

        return `
          <article class="quote-card">
            <div class="quote-card-top">
              <div>
                <h3 class="quote-card-title">${escapeHtml(quote.cakeName || 'Torta sin nombre')}</h3>
                <p class="quote-card-meta">${escapeHtml(metaParts.join(' · '))}</p>
              </div>
              <div class="quote-card-price num">${formatMoney(quote.finalPrice)}</div>
            </div>

            <div class="quote-metrics">
              <span>Costo: <strong class="num">${formatMoney(quote.totalCost)}</strong></span>
              <span>Ganancia: <strong class="num" style="color: var(--sage)">${formatMoney(quote.profit)}</strong></span>
              <span>Guardado: ${formatDateDisplay(quote.updatedAt || quote.createdAt)}</span>
            </div>

            ${quote.notes ? `<p class="line-item-meta">${escapeHtml(quote.notes)}</p>` : ''}

            <div class="quote-actions">
              <button type="button" class="btn btn-outline btn-sm" data-quote-edit="${escapeHtml(quote.id)}">
                Editar
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-quote-recalc="${escapeHtml(quote.id)}">
                Recalcular hoy
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-quote-dup="${escapeHtml(quote.id)}">
                Duplicar
              </button>
              <button type="button" class="btn btn-sage btn-sm" data-quote-copy="${escapeHtml(quote.id)}">
                Copiar WhatsApp
              </button>
              <button type="button" class="btn-danger-ghost btn-sm" data-quote-delete="${escapeHtml(quote.id)}">
                Eliminar
              </button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderAll() {
    renderCounters();
    renderIngredientPicker();
    syncDraftInputsFromState();
    renderRecipeLines();
    renderExtraLines();
    renderSummary();
    renderIngredientsTab();
    renderQuotesTab();
  }

  // ==========================================================================
  // Actions
  // ==========================================================================
  function buildCustomerWhatsAppText(quoteObj, finalPrice) {
    const cakeName = (quoteObj.cakeName || 'Torta artesanal').trim();
    const lines = [
      `Hola${quoteObj.clientName ? ` ${quoteObj.clientName.trim()}` : ''}! 🤍 Te paso el presupuesto de *Bangert Patisserie*:`,
      ``,
      `🎂 *${cakeName}*`,
      `• Tamaño: ${quoteObj.size} (rinde aprox. ${quoteObj.servings} porciones)`,
    ];

    if (quoteObj.deliveryDate) {
      lines.push(`• Fecha estimada: ${formatDateDisplay(quoteObj.deliveryDate)}`);
    }

    lines.push(
      `• Valor: *${formatMoney(finalPrice)}*`,
      ``,
      `Los pedidos se toman con 48 hs de anticipación y se retiran por San Miguel, Buenos Aires.`,
      `Cualquier duda o ajuste que quieras hacer, avisame! ✨`
    );

    return lines.join('\n');
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('¡Presupuesto copiado para enviar por WhatsApp!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('¡Presupuesto copiado para enviar por WhatsApp!');
    }
  }

  async function saveCurrentQuote() {
    const name = state.draft.cakeName.trim();
    if (!name) {
      showToast('Ingresá el nombre de la torta antes de guardar.');
      el.qCakeName.focus();
      return;
    }

    const totals = calculateTotals(state.draft);
    const now = new Date().toISOString();

    const recipeSnapshot = state.draft.recipeLines.map((line) => {
      const live = getIngredientById(line.ingredientId);
      return {
        ingredientId: line.ingredientId,
        nameSnapshot: live ? live.name : line.nameSnapshot,
        unitSnapshot: live ? live.unit : line.unitSnapshot,
        unitCostSnapshot: getLineUnitPrice(line),
        qty: Number(line.qty) || 0,
      };
    });

    // Remember latest default settings
    state.settings = {
      overheadPct: Number(state.draft.overheadPct) || 0,
      laborCost: Number(state.draft.laborCost) || 0,
      marginPct: Number(state.draft.marginPct) || 0,
      roundingStep: Number(state.draft.roundingStep) || 0,
    };

    if (state.editingQuoteId) {
      const idx = state.quotes.findIndex((q) => q.id === state.editingQuoteId);
      if (idx !== -1) {
        state.quotes[idx] = {
          ...state.quotes[idx],
          ...state.draft,
          cakeName: name,
          recipeLines: recipeSnapshot,
          totalCost: totals.totalCost,
          finalPrice: totals.finalPrice,
          profit: totals.profit,
          updatedAt: now,
        };
      }
    } else {
      const newId = uid('quote');
      state.quotes.unshift({
        id: newId,
        ...state.draft,
        cakeName: name,
        recipeLines: recipeSnapshot,
        totalCost: totals.totalCost,
        finalPrice: totals.finalPrice,
        profit: totals.profit,
        createdAt: now,
        updatedAt: now,
      });
      state.editingQuoteId = newId;
    }

    renderCounters();
    syncDraftInputsFromState();
    renderQuotesTab();

    const saved = await saveWorkspaceToCloudNow();
    if (saved) {
      showToast('Presupuesto guardado en la nube ✓');
    }
  }

  function loadQuoteIntoCalculator(quote, { asDuplicate = false, recalculateNotice = false } = {}) {
    state.editingQuoteId = asDuplicate ? null : quote.id;
    state.draft = {
      cakeName: asDuplicate ? `${quote.cakeName} (copia)` : quote.cakeName,
      clientName: asDuplicate ? '' : quote.clientName || '',
      size: quote.size || '20 cm',
      servings: quote.servings || 12,
      deliveryDate: asDuplicate ? '' : quote.deliveryDate || '',
      recipeLines: (quote.recipeLines || []).map((l) => ({ ...l })),
      extras: (quote.extras || []).map((x) => ({ ...x })),
      overheadPct: quote.overheadPct ?? state.settings.overheadPct,
      laborCost: quote.laborCost ?? state.settings.laborCost,
      marginPct: quote.marginPct ?? state.settings.marginPct,
      roundingStep: quote.roundingStep ?? state.settings.roundingStep,
      notes: quote.notes || '',
    };

    syncDraftInputsFromState();
    renderRecipeLines();
    renderExtraLines();
    renderSummary();
    switchTab('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (recalculateNotice) {
      const newTotals = calculateTotals(state.draft);
      const diff = Math.round(newTotals.finalPrice - (quote.finalPrice || 0));
      if (diff === 0) {
        showToast('Precios actualizados: el valor final no cambió.');
      } else {
        const sign = diff > 0 ? '+' : '';
        showToast(`Recalculado con precios de hoy (${sign}${formatMoney(diff)}). Guardá si querés actualizarlo.`);
      }
    }
  }

  function exportJsonBackup() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            brand: 'Bangert Patisserie',
            ingredients: state.ingredients,
            quotes: state.quotes,
            settings: state.settings,
          },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bangert-presupuestos-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Respaldo JSON descargado');
  }

  // ==========================================================================
  // Event Binding
  // ==========================================================================
  function bindEvents() {
    // Login & Logout & Password Change
    el.loginForm.addEventListener('submit', handleLoginSubmit);
    el.logoutBtn.addEventListener('click', handleLogout);
    el.openPasswordModalBtn.addEventListener('click', openPasswordModal);
    el.closePasswordModalBtn.addEventListener('click', closePasswordModal);
    el.cancelPasswordModalBtn.addEventListener('click', closePasswordModal);
    el.changePasswordForm.addEventListener('submit', handleChangePasswordSubmit);
    el.passwordModal.addEventListener('click', (e) => {
      if (e.target === el.passwordModal) closePasswordModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !el.passwordModal.classList.contains('hidden')) {
        closePasswordModal();
      }
    });

    el.togglePassBtn.addEventListener('click', () => {
      const isPass = el.loginPass.type === 'password';
      el.loginPass.type = isPass ? 'text' : 'password';
    });

    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Calculator inputs
    el.qCakeName.addEventListener('input', (e) => {
      state.draft.cakeName = e.target.value;
      renderSummary();
    });
    el.qClient.addEventListener('input', (e) => {
      state.draft.clientName = e.target.value;
    });
    el.qSize.addEventListener('change', (e) => {
      state.draft.size = e.target.value;
      if (e.target.value === '20 cm') state.draft.servings = 12;
      if (e.target.value === '26 cm') state.draft.servings = 18;
      el.qServings.value = state.draft.servings;
      renderSummary();
    });
    el.qServings.addEventListener('input', (e) => {
      state.draft.servings = Math.max(1, Number(e.target.value) || 1);
      renderSummary();
    });
    el.qDate.addEventListener('change', (e) => {
      state.draft.deliveryDate = e.target.value;
    });
    el.qOverhead.addEventListener('input', (e) => {
      state.draft.overheadPct = Math.max(0, Number(e.target.value) || 0);
      renderSummary();
    });
    el.qLabor.addEventListener('input', (e) => {
      state.draft.laborCost = Math.max(0, Number(e.target.value) || 0);
      renderSummary();
    });
    el.qMargin.addEventListener('input', (e) => {
      state.draft.marginPct = Math.max(0, Number(e.target.value) || 0);
      updateMarginPresetChips();
      renderSummary();
    });
    el.marginPresets.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-margin]');
      if (!btn) return;
      state.draft.marginPct = Number(btn.dataset.margin);
      el.qMargin.value = state.draft.marginPct;
      updateMarginPresetChips();
      renderSummary();
    });
    el.qRounding.addEventListener('change', (e) => {
      state.draft.roundingStep = Number(e.target.value) || 0;
      renderSummary();
    });
    el.qNotes.addEventListener('input', (e) => {
      state.draft.notes = e.target.value;
    });

    // Picker unit change & Add recipe line
    el.pickIngredient.addEventListener('change', updatePickerUnitLabel);

    const addRecipeLine = () => {
      const ing = getIngredientById(el.pickIngredient.value);
      const qty = Number(el.pickQty.value);
      if (!ing) return;
      if (!qty || qty <= 0) {
        showToast('Ingresá una cantidad mayor a 0.');
        el.pickQty.focus();
        return;
      }

      const existing = state.draft.recipeLines.find((l) => l.ingredientId === ing.id);
      if (existing) {
        existing.qty = Number(existing.qty) + qty;
      } else {
        state.draft.recipeLines.push({
          ingredientId: ing.id,
          nameSnapshot: ing.name,
          unitSnapshot: ing.unit,
          unitCostSnapshot: ing.price / ing.packQty,
          qty,
        });
      }

      el.pickQty.value = '';
      renderRecipeLines();
      renderSummary();
    };

    el.addIngredientLineBtn.addEventListener('click', addRecipeLine);
    el.pickQty.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addRecipeLine();
      }
    });

    el.recipeLines.addEventListener('input', (e) => {
      const input = e.target.closest('[data-recipe-qty-index]');
      if (!input) return;
      const idx = Number(input.dataset.recipeQtyIndex);
      if (!state.draft.recipeLines[idx]) return;
      state.draft.recipeLines[idx].qty = Math.max(0, Number(input.value) || 0);
      const row = input.closest('.line-item');
      const costEl = row?.querySelector('.line-item-cost');
      if (costEl) {
        const line = state.draft.recipeLines[idx];
        costEl.textContent = formatMoney(getLineUnitPrice(line) * line.qty);
      }
      renderSummary();
    });

    el.recipeLines.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-recipe-index]');
      if (!btn) return;
      state.draft.recipeLines.splice(Number(btn.dataset.removeRecipeIndex), 1);
      renderRecipeLines();
      renderSummary();
    });

    // Extras
    const addExtra = () => {
      const description = el.extraDesc.value.trim();
      const cost = Number(el.extraCost.value);
      if (!description || !cost || cost <= 0) {
        showToast('Completá concepto y costo para sumar el extra.');
        return;
      }
      state.draft.extras.push({ description, cost });
      el.extraDesc.value = '';
      el.extraCost.value = '';
      renderExtraLines();
      renderSummary();
    };

    el.addExtraBtn.addEventListener('click', addExtra);
    el.extraCost.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addExtra();
      }
    });

    el.extraLines.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-extra-index]');
      if (!btn) return;
      state.draft.extras.splice(Number(btn.dataset.removeExtraIndex), 1);
      renderExtraLines();
      renderSummary();
    });

    // Summary Actions
    el.saveQuoteBtn.addEventListener('click', saveCurrentQuote);
    el.copyWaQuoteBtn.addEventListener('click', () => {
      const totals = calculateTotals(state.draft);
      copyToClipboard(buildCustomerWhatsAppText(state.draft, totals.finalPrice));
    });

    const resetCalculator = () => {
      state.editingQuoteId = null;
      state.draft = createEmptyDraft(state.settings);
      syncDraftInputsFromState();
      renderRecipeLines();
      renderExtraLines();
      renderSummary();
    };

    el.resetCalcBtn.addEventListener('click', resetCalculator);
    el.cancelEditBtn.addEventListener('click', resetCalculator);

    // Ingredients Pantry Tab
    const closeIngredientForm = () => {
      state.editingIngredientId = null;
      el.newIngredientForm.reset();
      el.newIngredientForm.classList.add('hidden');
      renderIngredientsTab();
    };

    const openIngredientForm = (ing = null) => {
      if (ing) {
        state.editingIngredientId = ing.id;
        el.ingFormTitle.textContent = `Editando: ${ing.name}`;
        el.ingFormSubmit.textContent = 'Guardar cambios';
        el.newIngName.value = ing.name;
        el.newIngCat.value = ing.category;
        el.newIngUnit.value = ing.unit;
        el.newIngPack.value = ing.packQty;
        el.newIngPrice.value = ing.price;
      } else {
        state.editingIngredientId = null;
        el.newIngredientForm.reset();
        el.ingFormTitle.textContent = 'Nuevo insumo';
        el.ingFormSubmit.textContent = 'Guardar insumo';
      }

      el.newIngredientForm.classList.remove('hidden');
      renderIngredientsTab();
      el.newIngredientForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      el.newIngName.focus();
    };

    el.toggleNewIngBtn.addEventListener('click', () => {
      const isHidden = el.newIngredientForm.classList.contains('hidden');
      if (isHidden || state.editingIngredientId) {
        openIngredientForm(null);
      } else {
        closeIngredientForm();
      }
    });

    el.cancelIngFormBtn.addEventListener('click', closeIngredientForm);

    el.newIngredientForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = el.newIngName.value.trim();
      const packQty = Number(el.newIngPack.value);
      const price = Number(el.newIngPrice.value);
      if (!name || !packQty || packQty <= 0 || Number.isNaN(price)) return;

      const category = el.newIngCat.value;
      const unit = el.newIngUnit.value;

      if (state.editingIngredientId) {
        const existing = getIngredientById(state.editingIngredientId);
        if (existing) {
          existing.name = name;
          existing.category = category;
          existing.unit = unit;
          existing.packQty = packQty;
          existing.price = price;
        }
        state.editingIngredientId = null;
        el.newIngredientForm.reset();
        el.newIngredientForm.classList.add('hidden');
        renderIngredientPicker();
        renderRecipeLines();
        renderSummary();
        renderIngredientsTab();
        scheduleCloudSave();
        showToast(`"${name}" actualizado ✓`);
        return;
      }

      state.ingredients.push({
        id: uid('ing'),
        name,
        category,
        unit,
        packQty,
        price,
      });

      el.newIngredientForm.reset();
      el.newIngredientForm.classList.add('hidden');
      renderCounters();
      renderIngredientPicker();
      renderIngredientsTab();
      scheduleCloudSave();
      showToast(`"${name}" agregado a tus materias primas`);
    });

    el.ingCategoryFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ing-cat]');
      if (!btn) return;
      state.ingCategoryFilter = btn.dataset.ingCat;
      renderIngredientsTab();
    });

    el.ingSearch.addEventListener('input', (e) => {
      state.ingSearch = e.target.value;
      renderIngredientsTab();
    });

    el.ingredientsList.addEventListener('input', (e) => {
      const input = e.target.closest('[data-edit-ing-price]');
      if (!input) return;
      const ing = getIngredientById(input.dataset.editIngPrice);
      if (!ing) return;
      ing.price = Math.max(0, Number(input.value) || 0);

      if (state.editingIngredientId === ing.id) {
        el.newIngPrice.value = ing.price;
      }

      const unitTag = el.ingredientsList.querySelector(`[data-unit-cost-id="${CSS.escape(ing.id)}"]`);
      if (unitTag) unitTag.textContent = formatUnitCost(ing);

      renderIngredientPicker();
      renderRecipeLines();
      renderSummary();
      scheduleCloudSave();
    });

    el.ingredientsList.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-ing]');
      if (editBtn) {
        const ing = getIngredientById(editBtn.dataset.editIng);
        if (ing) openIngredientForm(ing);
        return;
      }

      const btn = e.target.closest('[data-delete-ing]');
      if (!btn) return;
      const id = btn.dataset.deleteIng;
      const ing = getIngredientById(id);
      if (!ing) return;
      if (!window.confirm(`¿Eliminar "${ing.name}" de tu lista de materias primas?`)) return;

      state.ingredients = state.ingredients.filter((item) => item.id !== id);
      if (state.editingIngredientId === id) {
        state.editingIngredientId = null;
        el.newIngredientForm.reset();
        el.newIngredientForm.classList.add('hidden');
      }
      renderCounters();
      renderIngredientPicker();
      renderIngredientsTab();
      scheduleCloudSave();
      showToast(`"${ing.name}" eliminado`);
    });

    // Quotes History Tab
    el.quotesSearch.addEventListener('input', (e) => {
      state.quotesSearch = e.target.value;
      renderQuotesTab();
    });

    el.exportBackupBtn.addEventListener('click', exportJsonBackup);

    el.quotesGrid.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-quote-edit]');
      if (editBtn) {
        const q = state.quotes.find((item) => item.id === editBtn.dataset.quoteEdit);
        if (q) loadQuoteIntoCalculator(q);
        return;
      }

      const recalcBtn = e.target.closest('[data-quote-recalc]');
      if (recalcBtn) {
        const q = state.quotes.find((item) => item.id === recalcBtn.dataset.quoteRecalc);
        if (q) loadQuoteIntoCalculator(q, { recalculateNotice: true });
        return;
      }

      const dupBtn = e.target.closest('[data-quote-dup]');
      if (dupBtn) {
        const q = state.quotes.find((item) => item.id === dupBtn.dataset.quoteDup);
        if (q) loadQuoteIntoCalculator(q, { asDuplicate: true });
        return;
      }

      const copyBtn = e.target.closest('[data-quote-copy]');
      if (copyBtn) {
        const q = state.quotes.find((item) => item.id === copyBtn.dataset.quoteCopy);
        if (q) copyToClipboard(buildCustomerWhatsAppText(q, q.finalPrice));
        return;
      }

      const delBtn = e.target.closest('[data-quote-delete]');
      if (delBtn) {
        const id = delBtn.dataset.quoteDelete;
        const q = state.quotes.find((item) => item.id === id);
        if (!q) return;
        if (!window.confirm(`¿Eliminar el presupuesto de "${q.cakeName}"?`)) return;
        state.quotes = state.quotes.filter((item) => item.id !== id);
        if (state.editingQuoteId === id) {
          state.editingQuoteId = null;
          syncDraftInputsFromState();
        }
        renderCounters();
        renderQuotesTab();
        scheduleCloudSave();
        showToast('Presupuesto eliminado');
      }
    });
  }

  bindEvents();
  checkSessionAndBoot();
})();
