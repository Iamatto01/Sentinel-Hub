import {
  CATALOG_CATEGORIES,
  CATALOG_PRODUCTS,
  TRANSPORT_PRESETS,
  SERVICE_PRESETS,
  DEFAULT_BANK_INFO
} from './catalog-data.js?v=2.5';

// Convert number to Ringgit Malaysia words in Malay
function numberToMalayWords(amount) {
  const units = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Lapan', 'Sembilan'];
  const teens = ['Sepuluh', 'Sebelas', 'Dua Belas', 'Tiga Belas', 'Empat Belas', 'Lima Belas', 'Enam Belas', 'Tujuh Belas', 'Lapan Belas', 'Sembilan Belas'];
  const tens = ['', 'Sepuluh', 'Dua Puluh', 'Tiga Puluh', 'Empat Puluh', 'Lima Puluh', 'Enam Puluh', 'Tujuh Puluh', 'Lapan Puluh', 'Sembilan Puluh'];
  
  function convertGroup(n) {
    let group = '';
    const hundred = Math.floor(n / 100);
    const remainder = n % 100;

    if (hundred > 0) {
      if (hundred === 1) {
        group += 'Seratus ';
      } else {
        group += units[hundred] + ' Ratus ';
      }
    }

    if (remainder > 0) {
      if (remainder < 10) {
        group += units[remainder] + ' ';
      } else if (remainder < 20) {
        group += teens[remainder - 10] + ' ';
      } else {
        const ten = Math.floor(remainder / 10);
        const unit = remainder % 10;
        group += tens[ten] + ' ';
        if (unit > 0) {
          group += units[unit] + ' ';
        }
      }
    }
    return group;
  }

  if (!amount || amount <= 0) return 'RINGGIT MALAYSIA SIFAR SAHAJA';

  const ringgit = Math.floor(amount);
  const sen = Math.round((amount - ringgit) * 100);

  let result = '';

  const millions = Math.floor(ringgit / 1000000);
  const thousands = Math.floor((ringgit % 1000000) / 1000);
  const ones = ringgit % 1000;

  if (millions > 0) {
    result += convertGroup(millions) + 'Juta ';
  }
  if (thousands > 0) {
    if (thousands === 1 && millions === 0) {
      result += 'Seribu ';
    } else {
      result += convertGroup(thousands) + 'Ribu ';
    }
  }
  if (ones > 0) {
    result += convertGroup(ones);
  }

  result = 'RINGGIT MALAYSIA ' + result.trim();

  if (sen > 0) {
    result += ' DAN ' + convertGroup(sen).trim() + ' SEN';
  }

  return result + ' SAHAJA';
}

// Global Application State
const state = {
  currentStep: 1, // 1: Customer Form, 2: Catalog, 3: Cart Review, 4: Final Invoice
  docType: 'quotation', // 'quotation' | 'invoice' | 'do' | 'receipt'
  invoiceNumber: generateDocNumber('quotation'),
  date: new Date().toISOString().split('T')[0],
  validity: '30 Hari',
  company: {
    name: 'SENTINEL INVOICE',
    reg: 'SSM: 202401038291 (1584140-T)',
    address: 'No. 18, Jalan Niaga Perdana 3/1, Kawasan Perindustrian Temasya, 40150 Shah Alam, Selangor',
    phone: '+60 19-382 9102 / +60 3-5569 8201',
    email: 'sales@sentinelai.studio',
    website: 'invoice.sentinelai.studio'
  },
  customer: {
    org: '',
    pic: '',
    phone: '',
    address: '',
    email: '',
    refNo: ''
  },
  cart: [], // Array of items
  transport: {
    presetId: 'courier-standard',
    name: 'Kurier Standard Semenanjung (PosLaju / J&T)',
    amount: 20.00
  },
  services: [], // Array of add-ons
  bank: DEFAULT_BANK_INFO,
  activeCategory: 'all',
  searchQuery: '',
  selectedProductForModal: null
};

// Generate Clean Document Number based on DocType
function generateDocNumber(type) {
  const prefixMap = {
    quotation: 'QT',
    invoice: 'INV',
    do: 'DO',
    receipt: 'RCT'
  };
  const prefix = prefixMap[type] || 'DOC';
  const yyyymm = new Date().toISOString().slice(0, 7).replace('-', '');
  const rand = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${yyyymm}-${rand}`;
}

// LocalStorage Persistence Helpers
function loadStateFromStorage() {
  try {
    const savedStep = localStorage.getItem('sentinel_invoice_step');
    if (savedStep) {
      const parsedStep = parseInt(savedStep, 10);
      if (parsedStep >= 1 && parsedStep <= 4) {
        state.currentStep = parsedStep;
      }
    }

    const savedDocType = localStorage.getItem('sentinel_invoice_doctype');
    if (savedDocType) {
      state.docType = savedDocType;
    }

    const savedDocNum = localStorage.getItem('sentinel_invoice_docnum');
    if (savedDocNum) {
      state.invoiceNumber = savedDocNum;
    }

    const savedCust = localStorage.getItem('sentinel_invoice_cust');
    if (savedCust) {
      state.customer = { ...state.customer, ...JSON.parse(savedCust) };
    }

    const savedCart = localStorage.getItem('sentinel_invoice_cart');
    if (savedCart) {
      state.cart = JSON.parse(savedCart);
    }

    const savedTrans = localStorage.getItem('sentinel_invoice_trans');
    if (savedTrans) {
      state.transport = JSON.parse(savedTrans);
    }

    const savedServices = localStorage.getItem('sentinel_invoice_services');
    if (savedServices) {
      state.services = JSON.parse(savedServices);
    }
  } catch (e) {
    console.warn('Could not load cached state:', e);
  }
}

function saveStateToStorage() {
  try {
    localStorage.setItem('sentinel_invoice_step', state.currentStep.toString());
    localStorage.setItem('sentinel_invoice_doctype', state.docType);
    localStorage.setItem('sentinel_invoice_docnum', state.invoiceNumber);
    localStorage.setItem('sentinel_invoice_cust', JSON.stringify(state.customer));
    localStorage.setItem('sentinel_invoice_cart', JSON.stringify(state.cart));
    localStorage.setItem('sentinel_invoice_trans', JSON.stringify(state.transport));
    localStorage.setItem('sentinel_invoice_services', JSON.stringify(state.services));
  } catch (e) {
    console.warn('Could not save state to storage:', e);
  }
}

// Toast Notification
function showToast(message) {
  const toast = document.getElementById('toastNotice');
  const msgEl = document.getElementById('toastMsg');
  if (!toast || !msgEl) return;

  msgEl.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

// ========================================================
// STEP CONTROLLER & VIEW TRANSITIONS
// ========================================================
function goToStep(stepNumber) {
  // If moving past Step 1, ensure minimum customer name or org exists
  if (stepNumber > 1 && !state.customer.org && !state.customer.pic && state.cart.length === 0) {
    showToast('Sila lengkapkan maklumat organisasi / pelanggan dahulu.');
    stepNumber = 1;
  }

  state.currentStep = stepNumber;
  saveStateToStorage();

  // Sync with URL hash without jumping
  if (window.location.hash !== `#step${stepNumber}`) {
    try {
      history.replaceState(null, '', `#step${stepNumber}`);
    } catch (e) {
      window.location.hash = `step${stepNumber}`;
    }
  }

  // Toggle Step Views
  const views = [1, 2, 3, 4];
  views.forEach(step => {
    const viewEl = document.getElementById(`view-step-${step}`);
    const wizardEl = document.getElementById(`wizardStep${step}`);

    if (viewEl) {
      viewEl.style.display = (step === stepNumber) ? 'block' : 'none';
    }

    if (wizardEl) {
      wizardEl.classList.remove('active', 'completed');
      if (step === stepNumber) {
        wizardEl.classList.add('active');
      } else if (step < stepNumber) {
        wizardEl.classList.add('completed');
      }
    }
  });

  // Update Header Customer Bar
  updateHeaderCustomerTag();

  // Step-specific renders
  if (stepNumber === 1) {
    syncCustomerInputs();
  } else if (stepNumber === 2) {
    renderCategoryPills();
    renderShopProducts();
    updateCartBadges();
  } else if (stepNumber === 3) {
    renderCartView();
    updateCartBadges();
  } else if (stepNumber === 4) {
    renderInvoiceSheet();
  }

  // Smooth scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateHeaderCustomerTag() {
  const tag = document.getElementById('headerCustomerTag');
  const nameEl = document.getElementById('headerCustomerName');
  if (!tag || !nameEl) return;

  if (state.customer.org || state.customer.pic) {
    tag.style.display = 'inline-flex';
    nameEl.textContent = state.customer.org || state.customer.pic;
  } else {
    tag.style.display = 'none';
  }
}

function updateCartBadges() {
  const totalCount = state.cart.reduce((sum, item) => sum + (parseInt(item.qty, 10) || 0), 0);
  const subtotal = state.cart.reduce((sum, item) => sum + ((parseFloat(item.unitPrice) || 0) * (parseInt(item.qty, 10) || 0)), 0);

  // Top header badge
  const headerBadge = document.getElementById('cartBadgeCount');
  if (headerBadge) {
    headerBadge.textContent = totalCount;
  }

  // Floating bottom bar in catalog view
  const floatingBar = document.getElementById('floatingCartBar');
  const floatingCount = document.getElementById('floatingCartCount');
  const floatingTotal = document.getElementById('floatingCartTotal');

  if (floatingBar) {
    if (state.currentStep === 2 && totalCount > 0) {
      floatingBar.style.display = 'block';
      if (floatingCount) floatingCount.textContent = totalCount;
      if (floatingTotal) floatingTotal.textContent = `RM ${subtotal.toFixed(2)}`;
    } else {
      floatingBar.style.display = 'none';
    }
  }
}

// ========================================================
// STEP 1: CUSTOMER FORM LOGIC
// ========================================================
function syncCustomerInputs() {
  const orgInput = document.getElementById('custOrg');
  const nameInput = document.getElementById('custName');
  const phoneInput = document.getElementById('custPhone');
  const addrInput = document.getElementById('custAddress');
  const emailInput = document.getElementById('custEmail');
  const refInput = document.getElementById('custRefNo');

  if (orgInput) orgInput.value = state.customer.org || '';
  if (nameInput) nameInput.value = state.customer.pic || '';
  if (phoneInput) phoneInput.value = state.customer.phone || '';
  if (addrInput) addrInput.value = state.customer.address || '';
  if (emailInput) emailInput.value = state.customer.email || '';
  if (refInput) refInput.value = state.customer.refNo || '';
}

function setupCustomerForm() {
  const form = document.getElementById('customerForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      state.customer.org = (document.getElementById('custOrg')?.value || '').trim();
      state.customer.pic = (document.getElementById('custName')?.value || '').trim();
      state.customer.phone = (document.getElementById('custPhone')?.value || '').trim();
      state.customer.address = (document.getElementById('custAddress')?.value || '').trim();
      state.customer.email = (document.getElementById('custEmail')?.value || '').trim();
      state.customer.refNo = (document.getElementById('custRefNo')?.value || '').trim();

      saveStateToStorage();
      showToast('✅ Maklumat pelanggan disimpan! Sila pilih produk dari katalog.');
      goToStep(2);
    });
  }

  // Sample School Quick Fill
  const btnSampleSchool = document.getElementById('btnQuickSampleSchool');
  if (btnSampleSchool) {
    btnSampleSchool.addEventListener('click', () => {
      state.customer.org = 'SK Seksyen 19 Shah Alam';
      state.customer.pic = 'Cikgu Roslan bin Md Isa (Setiausaha Sukan)';
      state.customer.phone = '019-283 7192';
      state.customer.address = 'Jalan Gelora 19/46, Seksyen 19, 40300 Shah Alam, Selangor';
      state.customer.email = 'skseksyen19@moe.gov.my';
      state.customer.refNo = 'KPM.600-4/2/1 (42)';
      syncCustomerInputs();
      showToast('💡 Contoh Sekolah KPM dimasukkan!');
    });
  }

  // Sample Club Quick Fill
  const btnSampleClub = document.getElementById('btnQuickSampleClub');
  if (btnSampleClub) {
    btnSampleClub.addEventListener('click', () => {
      state.customer.org = 'Kelab Badminton Komuniti Petaling Jaya';
      state.customer.pic = 'Encik Hafizul bin Rahman (Pengerusi Kelab)';
      state.customer.phone = '012-345 6789';
      state.customer.address = 'Dewan Serbaguna Seksyen 5, 46000 Petaling Jaya, Selangor';
      state.customer.email = 'hafizul.badminton@gmail.com';
      state.customer.refNo = 'KBKPJ-SUKAN-2026';
      syncCustomerInputs();
      showToast('💡 Contoh Kelab Sukan dimasukkan!');
    });
  }

  // Header "Ubah" button
  const btnEditHeader = document.getElementById('btnEditCustomerHeader');
  if (btnEditHeader) {
    btnEditHeader.addEventListener('click', () => {
      goToStep(1);
    });
  }
}

// ========================================================
// STEP 2: CATALOGUE ONLY (CLEAN SHOPPING)
// ========================================================
function renderCategoryPills() {
  const container = document.getElementById('shopCategoryPills');
  if (!container) return;

  container.innerHTML = CATALOG_CATEGORIES.map(cat => `
    <button type="button" class="cat-pill ${state.activeCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">
      <span>${cat.icon}</span> ${cat.name}
    </button>
  `).join('');

  container.querySelectorAll('.cat-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.getAttribute('data-cat');
      renderCategoryPills();
      renderShopProducts();
    });
  });
}

function renderShopProducts() {
  const container = document.getElementById('shopProductsGrid');
  if (!container) return;

  const query = (state.searchQuery || '').toLowerCase().trim();

  const filtered = CATALOG_PRODUCTS.filter(prod => {
    const matchCat = (state.activeCategory === 'all' || prod.category === state.activeCategory);
    if (!matchCat) return false;

    if (!query) return true;

    const fullText = [
      prod.code,
      prod.name,
      prod.description,
      prod.categoryName,
      prod.size,
      `muka surat ${prod.page}`,
      `page ${prod.page}`
    ].join(' ').toLowerCase();

    return fullText.includes(query);
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1rem; background: #ffffff; border-radius: 12px; border: 1px dashed #cbd5e1;">
        <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">🔍</div>
        <h3 style="font-size: 1.1rem; font-weight: 800; color: #334155;">Tiada produk dijumpai</h3>
        <p style="font-size: 0.85rem; color: #64748b; margin-top: 0.25rem;">Cuba kata kunci lain seperti <em>"Medal"</em>, <em>"Piala"</em>, <em>"Plak"</em>, atau <em>"Kristal"</em>.</p>
        <button type="button" class="btn btn-outline" style="margin-top: 1rem;" id="btnResetSearch">Reset Carian</button>
      </div>
    `;

    document.getElementById('btnResetSearch')?.addEventListener('click', () => {
      state.searchQuery = '';
      state.activeCategory = 'all';
      const searchInput = document.getElementById('shopSearchInput');
      if (searchInput) searchInput.value = '';
      renderCategoryPills();
      renderShopProducts();
    });
    return;
  }

  container.innerHTML = filtered.map(prod => {
    let priceLabel = 'HARGA SEUNIT';
    let priceDisplay = `RM ${prod.defaultPrice.toFixed(2)}`;

    if (prod.isTiered && prod.priceTiers && prod.priceTiers.length > 0) {
      priceLabel = 'BERMULA DARI';
      const minTier = Math.min(...prod.priceTiers.map(t => t.price));
      priceDisplay = `RM ${minTier.toFixed(2)}`;
    } else if (prod.variants && prod.variants.length > 0) {
      const prices = prod.variants.map(v => v.price).filter(p => typeof p === 'number' && p > 0);
      if (prices.length > 0) {
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        if (minPrice !== maxPrice) {
          priceLabel = 'BERMULA DARI';
          priceDisplay = `RM ${minPrice.toFixed(2)}`;
        } else {
          priceDisplay = `RM ${minPrice.toFixed(2)}`;
        }
      }
    } else if (prod.ribbonPricing) {
      priceLabel = 'BERMULA DARI';
      const prices = Object.values(prod.ribbonPricing);
      priceDisplay = `RM ${Math.min(...prices).toFixed(2)}`;
    }

    let badges = [];
    if (prod.badge) {
      badges.push(`<span class="shop-tag">⭐ ${prod.badge}</span>`);
    }
    if (prod.variants && prod.variants.length > 0) {
      const hasSizeABC = prod.variants.some(v => v.size);
      badges.push(`<span class="shop-tag-size">📐 ${hasSizeABC ? 'Saiz A, B, C' : 'Pilihan Saiz/Tapak'}</span>`);
    }
    if (prod.colorOptions && prod.colorOptions.length > 0) {
      const hasGSB = prod.colorOptions.some(c => c.toLowerCase().includes('emas') || c.toLowerCase().includes('gold'));
      badges.push(`<span class="shop-tag-color">${hasGSB ? '🥇 Emas/Perak/Gangsa' : '🎨 Pilihan Warna'}</span>`);
    } else if (prod.size && !prod.variants) {
      badges.push(`<span class="shop-tag">📐 ${prod.size}</span>`);
    }
    const badgeHtml = badges.join('');

    const imgSrc = `images/products/${prod.id}.jpg`;
    const pageSrc = `images/pages/page-${prod.page}.jpeg`;

    return `
      <div class="shop-card" data-product-id="${prod.id}">
        <div class="shop-card-img-wrap" data-id="${prod.id}" title="Klik untuk besarkan gambar produk & muka surat">
          <img 
            src="${imgSrc}" 
            alt="${prod.name}" 
            class="shop-card-img" 
            loading="lazy" 
            onerror="this.onerror=null; this.src='${pageSrc}';"
          >
          <div class="shop-img-overlay-bar">
            <span class="shop-page-badge">M/S ${prod.page}</span>
            <span class="shop-zoom-pill">🔍 Gambar</span>
          </div>
        </div>

        <div class="shop-card-body">
          <div class="shop-card-badge-row">
            <span class="shop-code">${prod.code}</span>
            ${badgeHtml}
          </div>
          <h3 class="shop-title">${prod.name}</h3>
        </div>

        <div class="shop-footer">
          <div class="shop-price-block">
            <span class="shop-price-label">${priceLabel}</span>
            <span class="shop-price">${priceDisplay}</span>
          </div>

          <button type="button" class="btn btn-sm btn-primary btn-add-shop-cart" data-id="${prod.id}">
            + Masuk Troli
          </button>
        </div>
      </div>
    `;
  }).join('');

  // Bind Click Handlers to Image Lightbox
  container.querySelectorAll('.shop-card-img-wrap').forEach(wrap => {
    wrap.addEventListener('click', () => {
      const prodId = wrap.getAttribute('data-id');
      const prod = CATALOG_PRODUCTS.find(p => p.id === prodId);
      if (prod) {
        openImageLightbox(prod);
      }
    });
  });

  // Bind Click Handlers to Add to Cart
  container.querySelectorAll('.btn-add-shop-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const prodId = btn.getAttribute('data-id');
      const prod = CATALOG_PRODUCTS.find(p => p.id === prodId);
      if (prod) {
        openProductOptionsModal(prod);
      }
    });
  });
}

function setupCatalogSearch() {
  const searchInput = document.getElementById('shopSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderShopProducts();
    });
  }

  // Go to Cart Buttons
  document.getElementById('btnGoToCartTop')?.addEventListener('click', () => goToStep(3));
  document.getElementById('btnGoToCartBottom')?.addEventListener('click', () => goToStep(3));
}

// ========================================================
// IMAGE LIGHTBOX MODAL (VIEW PRODUCT & FULL PAGE)
// ========================================================
let currentLightboxProduct = null;
let currentLightboxView = 'product'; // 'product' or 'page'

function openImageLightbox(prod, viewMode = 'product') {
  currentLightboxProduct = prod;
  currentLightboxView = viewMode;

  const modal = document.getElementById('imageLightboxModal');
  const titleEl = document.getElementById('lightboxModalTitle');
  const subEl = document.getElementById('lightboxModalSub');
  const mainImg = document.getElementById('lightboxMainImg');

  if (!modal || !mainImg) return;

  if (titleEl) titleEl.textContent = `${prod.code} — ${prod.name}`;
  if (subEl) subEl.textContent = `Katalog Muka Surat ${prod.page} | Kategori: ${prod.categoryName || 'Sentinel'}`;

  updateLightboxImage();

  modal.classList.add('active', 'show');
}

function updateLightboxImage() {
  if (!currentLightboxProduct) return;
  const prod = currentLightboxProduct;
  const mainImg = document.getElementById('lightboxMainImg');
  const btnProd = document.getElementById('btnLightboxViewProduct');
  const btnPage = document.getElementById('btnLightboxViewPage');

  const prodImg = `images/products/${prod.id}.jpg`;
  const pageImg = `images/pages/page-${prod.page}.jpeg`;

  if (currentLightboxView === 'product') {
    mainImg.src = prodImg;
    mainImg.onerror = () => { mainImg.src = pageImg; };
    if (btnProd) btnProd.className = 'btn btn-sm btn-primary';
    if (btnPage) btnPage.className = 'btn btn-sm btn-outline';
  } else {
    mainImg.src = pageImg;
    if (btnProd) btnProd.className = 'btn btn-sm btn-outline';
    if (btnPage) btnPage.className = 'btn btn-sm btn-primary';
  }
}

function closeImageLightbox() {
  const modal = document.getElementById('imageLightboxModal');
  if (modal) {
    modal.classList.remove('active', 'show');
  }
}

function setupLightboxListeners() {
  document.getElementById('btnCloseLightbox')?.addEventListener('click', closeImageLightbox);
  document.getElementById('btnCloseLightboxFooter')?.addEventListener('click', closeImageLightbox);
  document.getElementById('imageLightboxModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'imageLightboxModal') closeImageLightbox();
  });

  document.getElementById('btnLightboxViewProduct')?.addEventListener('click', () => {
    currentLightboxView = 'product';
    updateLightboxImage();
  });

  document.getElementById('btnLightboxViewPage')?.addEventListener('click', () => {
    currentLightboxView = 'page';
    updateLightboxImage();
  });

  document.getElementById('btnLightboxAddToCart')?.addEventListener('click', () => {
    if (currentLightboxProduct) {
      const prod = currentLightboxProduct;
      closeImageLightbox();
      openProductOptionsModal(prod);
    }
  });
}

// ========================================================
// PRODUCT OPTIONS MODAL (VARIANTS / SIZES / QUANTITY)
// ========================================================
function openProductOptionsModal(prod) {
  state.selectedProductForModal = prod;
  const modal = document.getElementById('productOptionsModal');
  const titleEl = document.getElementById('modalProdTitle');
  const bodyEl = document.getElementById('modalProdBody');
  if (!modal || !titleEl || !bodyEl) return;

  titleEl.textContent = `${prod.code} - ${prod.name}`;

  const imgSrc = `images/products/${prod.id}.jpg`;
  const pageSrc = `images/pages/page-${prod.page}.jpeg`;

  let optionsHtml = `
    <div class="modal-prod-preview-row">
      <div class="modal-prod-thumb-wrap">
        <img src="${imgSrc}" alt="${prod.name}" class="modal-prod-thumb" onerror="this.onerror=null; this.src='${pageSrc}';">
      </div>
      <div class="modal-prod-meta">
        <div><span class="shop-code">${prod.code}</span> <span class="shop-page-tag" style="margin-left: 6px;">Muka Surat ${prod.page}</span></div>
        <div style="font-size: 0.88rem; font-weight: 700; color: #1e293b; margin-top: 3px;">${prod.name}</div>
        ${prod.size ? `<div style="font-size: 0.75rem; color: #64748b; margin-top: 2px;">📐 Saiz: <strong>${prod.size}</strong></div>` : ''}
      </div>
    </div>
  `;

  // 1. Acrylic Medal Tiered Explanation
  if (prod.isTiered && prod.priceTiers) {
    optionsHtml += `
      <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 0.75rem; margin-bottom: 1rem;">
        <div style="font-weight: 800; font-size: 0.82rem; color: #1e3a8a; margin-bottom: 0.35rem;">📊 Pakej Harga Borong (Kuantiti Terkumpul):</div>
        <ul style="font-size: 0.76rem; color: #475569; padding-left: 1.2rem; line-height: 1.5;">
          ${prod.priceTiers.map(t => `<li>${t.label || `${t.min} - ${t.max} unit: RM ${t.price.toFixed(2)}`}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  // 2. Color / Variety Selection (Emas, Perak, Gangsa / Merah, Biru / etc.)
  if (prod.colorOptions && prod.colorOptions.length > 0) {
    const isGSB = prod.colorOptions.some(c => c.toLowerCase().includes('emas') || c.toLowerCase().includes('gold'));
    const colorLabel = isGSB ? '🥇 Pilihan Warna / Variasi (Emas / Perak / Gangsa):' : '🎨 Pilihan Warna / Corak:';
    optionsHtml += `
      <div class="form-group">
        <label class="form-label">${colorLabel}</label>
        <select id="modalColorSelect" class="form-select">
          ${prod.colorOptions.map(c => `<option value="${c}">${c}</option>`).join('')}
        </select>
        <div style="font-size: 0.72rem; color: #16a34a; font-weight: 600; margin-top: 3px;">✓ Harga adalah sama untuk semua pilihan warna / kedudukan.</div>
      </div>
    `;
  }

  // 3. Ribbon Selection (Normal vs Colourful)
  if (prod.ribbonPricing) {
    optionsHtml += `
      <div class="form-group">
        <label class="form-label">🎗️ Pilihan Jenis Reben (Ribbon):</label>
        <select id="modalRibbonSelect" class="form-select">
          ${Object.entries(prod.ribbonPricing).map(([rName, rPrice]) => `
            <option value="${rName}" data-price="${rPrice}">
              ${rName} (RM ${rPrice.toFixed(2)})
            </option>
          `).join('')}
        </select>
      </div>
    `;
  }

  // 4. Variants (Sizes A/B/C, Heights, or Base options)
  if (prod.variants && prod.variants.length > 0) {
    const hasSizeABC = prod.variants.some(v => v.size);
    const variantLabel = hasSizeABC ? '📐 Pilihan Saiz & Ketinggian (Size A / B / C):' : '📐 Pilihan Saiz / Tapak / Varian:';
    optionsHtml += `
      <div class="form-group">
        <label class="form-label">${variantLabel}</label>
        <select id="modalVariantSelect" class="form-select">
          ${prod.variants.map((v, idx) => `
            <option value="${idx}" data-price="${v.price || prod.defaultPrice}">
              ${v.name} (RM ${(v.price || prod.defaultPrice).toFixed(2)})
            </option>
          `).join('')}
        </select>
      </div>
    `;
  }

  // 5. Lanyard selection
  if (prod.lanyardOptions && prod.lanyardOptions.length > 0) {
    optionsHtml += `
      <div class="form-group">
        <label class="form-label">Pilihan Tali Lanyard / Reben:</label>
        <select id="modalLanyardSelect" class="form-select">
          ${prod.lanyardOptions.map(l => `<option value="${l}">${l}</option>`).join('')}
        </select>
      </div>
    `;
  }

  // 6. Themes (Sukan, Akademik, etc.)
  if (prod.themes && prod.themes.length > 0) {
    optionsHtml += `
      <div class="form-group">
        <label class="form-label">Tema / Acara (Pilihan):</label>
        <select id="modalThemeSelect" class="form-select">
          <option value="Standard / Bebas">Standard / Bebas</option>
          ${prod.themes.map(t => `<option value="${t}">${t}</option>`).join('')}
        </select>
      </div>
    `;
  }

  // 7. Quantity and Live Calculated Unit Price
  const defaultQty = (prod.isTiered && prod.priceTiers) ? 100 : 1;
  optionsHtml += `
    <div class="grid-2">
      <div class="form-group">
        <label class="form-label">Kuantiti (Unit):</label>
        <input type="number" id="modalQtyInput" class="form-input" min="1" value="${defaultQty}">
      </div>
      <div class="form-group">
        <label class="form-label">Harga Seunit (Anggaran):</label>
        <div id="modalCalculatedPriceDisplay" style="height: 40px; display: flex; align-items: center; font-size: 1.15rem; font-weight: 900; color: #b45309;">
          RM ${calculateUnitPrice(prod, defaultQty).toFixed(2)}
        </div>
      </div>
    </div>

    <div class="form-group">
      <label class="form-label">Catatan Tambahan (Cth: Cetak Nama Acara / Emas Perak Gangsa):</label>
      <input type="text" id="modalCustomNote" class="form-input" placeholder="Cth: Emas 10, Perak 10, Gangsa 10">
    </div>
  `;

  bodyEl.innerHTML = optionsHtml;
  modal.classList.add('show', 'active');

  // Reactivity in modal: changing qty, variant or ribbon updates live price
  const qtyInput = document.getElementById('modalQtyInput');
  const variantSelect = document.getElementById('modalVariantSelect');
  const ribbonSelect = document.getElementById('modalRibbonSelect');
  const livePriceDisplay = document.getElementById('modalCalculatedPriceDisplay');

  function updateLivePrice() {
    const qty = Math.max(1, parseInt(qtyInput?.value || '1', 10));
    let basePrice = prod.defaultPrice;
    if (variantSelect) {
      const selectedOpt = variantSelect.options[variantSelect.selectedIndex];
      if (selectedOpt && selectedOpt.dataset.price) {
        basePrice = parseFloat(selectedOpt.dataset.price);
      }
    } else if (ribbonSelect) {
      const selectedOpt = ribbonSelect.options[ribbonSelect.selectedIndex];
      if (selectedOpt && selectedOpt.dataset.price) {
        basePrice = parseFloat(selectedOpt.dataset.price);
      }
    }
    const unitPrice = calculateUnitPrice(prod, qty, basePrice);
    const subtotal = unitPrice * qty;
    if (livePriceDisplay) {
      livePriceDisplay.innerHTML = `
        <span style="font-size: 1.25rem; font-weight: 900; color: #b45309;">RM ${unitPrice.toFixed(2)}</span>
        <span style="font-size: 0.85rem; color: #64748b; font-weight: 600; margin-left: 8px;">(Subtotal: RM ${subtotal.toFixed(2)})</span>
      `;
    }
  }

  qtyInput?.addEventListener('input', updateLivePrice);
  variantSelect?.addEventListener('change', updateLivePrice);
  ribbonSelect?.addEventListener('change', updateLivePrice);
  updateLivePrice();
}

function calculateUnitPrice(prod, qty, basePrice = null) {
  if (basePrice === null) basePrice = prod.defaultPrice;

  if (prod.isTiered && prod.priceTiers && prod.priceTiers.length > 0) {
    for (const tier of prod.priceTiers) {
      if (qty >= tier.min && qty <= tier.max) {
        return tier.price;
      }
    }
    // If greater than max tier, use the highest tier's price
    const lastTier = prod.priceTiers[prod.priceTiers.length - 1];
    if (qty >= lastTier.min) return lastTier.price;
  }

  return basePrice;
}

function setupModalListeners() {
  // Close modals
  document.querySelectorAll('.modal-close-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('show', 'active'));
    });
  });

  // Confirm Add to Cart from Product Modal
  document.getElementById('btnConfirmAddToCart')?.addEventListener('click', () => {
    const prod = state.selectedProductForModal;
    if (!prod) return;

    const qtyInput = document.getElementById('modalQtyInput');
    const qty = Math.max(1, parseInt(qtyInput?.value || '1', 10));

    let specParts = [];
    let basePrice = prod.defaultPrice;

    // Color
    const colorSelect = document.getElementById('modalColorSelect');
    if (colorSelect && colorSelect.value) {
      specParts.push(`Warna: ${colorSelect.value}`);
    }

    // Ribbon
    const ribbonSelect = document.getElementById('modalRibbonSelect');
    if (ribbonSelect) {
      specParts.push(ribbonSelect.value);
      const selectedOpt = ribbonSelect.options[ribbonSelect.selectedIndex];
      if (selectedOpt && selectedOpt.dataset.price) {
        basePrice = parseFloat(selectedOpt.dataset.price);
      }
    }

    // Variant / Size
    const variantSelect = document.getElementById('modalVariantSelect');
    if (variantSelect) {
      const selectedOpt = variantSelect.options[variantSelect.selectedIndex];
      specParts.push(selectedOpt.text.replace(/\(RM.*?\)/, '').trim());
      if (selectedOpt.dataset.price) {
        basePrice = parseFloat(selectedOpt.dataset.price);
      }
    }

    // Lanyard
    const lanyardSelect = document.getElementById('modalLanyardSelect');
    if (lanyardSelect) {
      specParts.push(lanyardSelect.value);
    }

    // Theme
    const themeSelect = document.getElementById('modalThemeSelect');
    if (themeSelect && themeSelect.value !== 'Standard / Bebas') {
      specParts.push(`Tema: ${themeSelect.value}`);
    }

    // Custom Note
    const noteInput = document.getElementById('modalCustomNote');
    if (noteInput && noteInput.value.trim()) {
      specParts.push(noteInput.value.trim());
    }

    const unitPrice = calculateUnitPrice(prod, qty, basePrice);
    const spec = specParts.join(' • ') || (prod.size ? `Saiz: ${prod.size}` : 'Standard');

    // Add to cart
    state.cart.push({
      id: 'cart-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      catalogId: prod.id,
      code: prod.code,
      name: prod.name,
      spec: spec,
      qty: qty,
      unitPrice: unitPrice,
      basePrice: basePrice,
      isTiered: !!prod.isTiered,
      priceTiers: prod.priceTiers || null
    });

    saveStateToStorage();
    updateCartBadges();

    // Close modal
    document.getElementById('productOptionsModal')?.classList.remove('show', 'active');
    showToast(`🛒 Ditambah ke troli: ${prod.code} (${qty} unit)`);
  });

  // Custom Item Modal Confirm
  document.getElementById('btnOpenCustomModal')?.addEventListener('click', () => {
    document.getElementById('customItemModal')?.classList.add('show', 'active');
  });

  document.getElementById('btnConfirmCustomItem')?.addEventListener('click', () => {
    const nameInput = document.getElementById('modalCustomName');
    const specInput = document.getElementById('modalCustomSpec');
    const qtyInput = document.getElementById('modalCustomQty');
    const priceInput = document.getElementById('modalCustomPrice');

    const name = (nameInput?.value || '').trim() || 'Caj Tambahan / Item Khas';
    const spec = (specInput?.value || '').trim() || 'Servis Khas Pesanan';
    const qty = Math.max(1, parseInt(qtyInput?.value || '1', 10));
    const price = Math.max(0, parseFloat(priceInput?.value || '0'));

    state.cart.push({
      id: 'cart-custom-' + Date.now(),
      catalogId: 'custom-item',
      code: 'CUSTOM',
      name: name,
      spec: spec,
      qty: qty,
      unitPrice: price,
      basePrice: price,
      isTiered: false
    });

    saveStateToStorage();
    document.getElementById('customItemModal')?.classList.remove('show', 'active');
    showToast(`✅ Item tersuai ditambah: ${name}`);

    if (state.currentStep === 3) {
      renderCartView();
    }
    updateCartBadges();
  });
}

// ========================================================
// STEP 3: CART REVIEW, TRANSPORT & ADD-ONS
// ========================================================
function renderCartView() {
  const container = document.getElementById('cartItemsListContainer');
  const countText = document.getElementById('cartItemsCountText');
  if (!container) return;

  if (countText) {
    const totalCount = state.cart.reduce((s, i) => s + (parseInt(i.qty, 10) || 0), 0);
    countText.textContent = `${totalCount} unit (${state.cart.length} jenis item)`;
  }

  if (state.cart.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2.5rem 1rem; color: #64748b;">
        <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">🛒</div>
        <div style="font-weight: 700; font-size: 1rem; color: #334155;">Troli anda masih kosong</div>
        <p style="font-size: 0.82rem; margin-top: 0.25rem;">Sila kembali ke katalog untuk memilih piala, medal atau plak.</p>
        <button type="button" class="btn btn-primary" style="margin-top: 1rem;" id="btnCartGoShopping">
          ⬅️ Pilih Produk Dari Katalog
        </button>
      </div>
    `;

    document.getElementById('btnCartGoShopping')?.addEventListener('click', () => goToStep(2));
    recalculateTotals();
    return;
  }

  container.innerHTML = state.cart.map((item, index) => {
    const itemTotal = (parseFloat(item.unitPrice) || 0) * (parseInt(item.qty, 10) || 0);

    return `
      <div class="cart-item-row" data-index="${index}">
        <div class="cart-item-info">
          <div style="display: flex; align-items: center; gap: 0.4rem; margin-bottom: 0.2rem;">
            <span class="shop-code" style="font-size: 0.7rem;">${item.code}</span>
            <span class="cart-item-title">${item.name}</span>
          </div>
          <div class="cart-item-spec">${item.spec}</div>
          <div style="font-size: 0.78rem; color: #b45309; font-weight: 700; margin-top: 0.25rem;">
            RM ${item.unitPrice.toFixed(2)} / unit
          </div>
        </div>

        <div style="display: flex; align-items: center; gap: 1rem;">
          <div class="qty-counter">
            <button type="button" class="qty-btn btn-cart-dec" data-index="${index}">−</button>
            <input type="number" class="qty-val-input cart-qty-input" data-index="${index}" value="${item.qty}" min="1">
            <button type="button" class="qty-btn btn-cart-inc" data-index="${index}">+</button>
          </div>

          <div style="font-weight: 900; font-size: 0.95rem; min-width: 80px; text-align: right; color: #1e3a8a;">
            RM ${itemTotal.toFixed(2)}
          </div>

          <button type="button" class="btn btn-sm btn-danger-outline btn-cart-del" data-index="${index}" title="Padam Item">
            🗑️
          </button>
        </div>
      </div>
    `;
  }).join('');

  // Cart Qty Adjustments
  container.querySelectorAll('.btn-cart-dec').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-index'), 10);
      if (state.cart[idx]) {
        if (state.cart[idx].qty > 1) {
          state.cart[idx].qty -= 1;
          recalculateItemTierPrice(state.cart[idx]);
        } else {
          state.cart.splice(idx, 1);
        }
        saveStateToStorage();
        renderCartView();
        updateCartBadges();
      }
    });
  });

  container.querySelectorAll('.btn-cart-inc').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-index'), 10);
      if (state.cart[idx]) {
        state.cart[idx].qty += 1;
        recalculateItemTierPrice(state.cart[idx]);
        saveStateToStorage();
        renderCartView();
        updateCartBadges();
      }
    });
  });

  container.querySelectorAll('.cart-qty-input').forEach(input => {
    input.addEventListener('change', () => {
      const idx = parseInt(input.getAttribute('data-index'), 10);
      const val = Math.max(1, parseInt(input.value || '1', 10));
      if (state.cart[idx]) {
        state.cart[idx].qty = val;
        recalculateItemTierPrice(state.cart[idx]);
        saveStateToStorage();
        renderCartView();
        updateCartBadges();
      }
    });
  });

  container.querySelectorAll('.btn-cart-del').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-index'), 10);
      if (state.cart[idx]) {
        const removed = state.cart.splice(idx, 1);
        saveStateToStorage();
        showToast(`🗑️ ${removed[0]?.name} dipadam dari troli.`);
        renderCartView();
        updateCartBadges();
      }
    });
  });

  recalculateTotals();
}

function recalculateItemTierPrice(item) {
  if (!item.isTiered || !item.priceTiers) return;
  for (const tier of item.priceTiers) {
    if (item.qty >= tier.min && item.qty <= tier.max) {
      item.unitPrice = tier.price;
      return;
    }
  }
  const lastTier = item.priceTiers[item.priceTiers.length - 1];
  if (item.qty >= lastTier.min) {
    item.unitPrice = lastTier.price;
  }
}

function setupTransportAndServices() {
  // Populate Transport Dropdown
  const transSelect = document.getElementById('cartTransportSelect');
  const transAmountInput = document.getElementById('cartTransportAmount');

  if (transSelect) {
    transSelect.innerHTML = TRANSPORT_PRESETS.map(t => `
      <option value="${t.id}" ${state.transport.presetId === t.id ? 'selected' : ''}>
        ${t.name} (RM ${t.rate.toFixed(2)})
      </option>
    `).join('');

    transSelect.addEventListener('change', () => {
      const selected = TRANSPORT_PRESETS.find(t => t.id === transSelect.value);
      if (selected) {
        state.transport.presetId = selected.id;
        state.transport.name = selected.name;
        state.transport.amount = selected.rate;
        if (transAmountInput) {
          transAmountInput.value = selected.rate.toFixed(2);
        }
        saveStateToStorage();
        recalculateTotals();
      }
    });
  }

  if (transAmountInput) {
    transAmountInput.value = state.transport.amount.toFixed(2);
    transAmountInput.addEventListener('input', () => {
      const val = Math.max(0, parseFloat(transAmountInput.value || '0'));
      state.transport.amount = val;
      state.transport.presetId = 'custom-transport';
      saveStateToStorage();
      recalculateTotals();
    });
  }

  // Populate Add-on Services Dropdown
  const srvSelect = document.getElementById('cartServiceSelect');
  if (srvSelect) {
    srvSelect.innerHTML = SERVICE_PRESETS.map((s, idx) => `
      <option value="${s.id}">
        ${s.name} - ${s.desc}
      </option>
    `).join('');
  }

  document.getElementById('btnCartAddService')?.addEventListener('click', () => {
    const srvId = srvSelect?.value;
    const srv = SERVICE_PRESETS.find(s => s.id === srvId);
    if (!srv) return;

    // Check if service already added
    const existing = state.services.find(s => s.presetId === srv.id);
    if (existing) {
      showToast('Servis ini sudah ada dalam senarai.');
      return;
    }

    state.services.push({
      id: 'srv-' + Date.now(),
      presetId: srv.id,
      name: srv.name,
      rate: srv.rate,
      perUnit: !!srv.perUnit,
      desc: srv.desc
    });

    renderServicesList();
    recalculateTotals();
    showToast(`✨ Servis ditambah: ${srv.name}`);
  });

  // Back to Catalog Button
  document.getElementById('btnBackToCatalog')?.addEventListener('click', () => goToStep(2));

  // Proceed to Invoice Button
  document.getElementById('btnGenerateInvoice')?.addEventListener('click', () => {
    if (state.cart.length === 0) {
      showToast('⚠️ Sila tambah sekurang-kurangnya 1 item ke troli.');
      return;
    }
    goToStep(4);
  });
}

function renderServicesList() {
  const container = document.getElementById('cartServicesList');
  if (!container) return;

  const totalCartQty = state.cart.reduce((s, i) => s + (parseInt(i.qty, 10) || 0), 0);

  if (state.services.length === 0) {
    container.innerHTML = '<div style="font-size: 0.75rem; color: #94a3b8; font-style: italic;">Tiada servis tambahan dipilih.</div>';
    return;
  }

  container.innerHTML = state.services.map((srv, idx) => {
    const cost = srv.perUnit ? (srv.rate * totalCartQty) : srv.rate;
    const calcLabel = srv.perUnit ? `(RM ${srv.rate.toFixed(2)} x ${totalCartQty} unit)` : '';

    return `
      <div style="display: flex; align-items: center; justify-content: space-between; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 0.4rem 0.6rem; margin-top: 0.35rem; font-size: 0.78rem;">
        <div>
          <span style="font-weight: 700; color: #1e3a8a;">${srv.name}</span>
          <span style="font-size: 0.7rem; color: #64748b; margin-left: 0.35rem;">${calcLabel}</span>
        </div>
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <span style="font-weight: 800; color: #0f172a;">RM ${cost.toFixed(2)}</span>
          <button type="button" class="btn-del-srv" data-index="${idx}" style="background: none; border: none; color: #dc2626; cursor: pointer; font-size: 0.8rem; font-weight: 800;">✕</button>
        </div>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.btn-del-srv').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.getAttribute('data-index'), 10);
      state.services.splice(idx, 1);
      renderServicesList();
      recalculateTotals();
    });
  });
}

function recalculateTotals() {
  const subtotal = state.cart.reduce((sum, item) => sum + ((parseFloat(item.unitPrice) || 0) * (parseInt(item.qty, 10) || 0)), 0);
  const totalCartQty = state.cart.reduce((s, i) => s + (parseInt(i.qty, 10) || 0), 0);

  const transport = Math.max(0, parseFloat(state.transport.amount) || 0);

  const servicesTotal = state.services.reduce((sum, srv) => {
    const amount = srv.perUnit ? (srv.rate * totalCartQty) : srv.rate;
    return sum + amount;
  }, 0);

  const grandTotal = subtotal + transport + servicesTotal;

  // Render to Step 3 Summary Table
  const subtotalEl = document.getElementById('calcSubtotal');
  const transEl = document.getElementById('calcTransport');
  const srvEl = document.getElementById('calcServices');
  const srvRow = document.getElementById('rowCalcServices');
  const grandTotalEl = document.getElementById('calcGrandTotal');

  if (subtotalEl) subtotalEl.textContent = `RM ${subtotal.toFixed(2)}`;
  if (transEl) transEl.textContent = `RM ${transport.toFixed(2)}`;

  if (srvEl && srvRow) {
    if (servicesTotal > 0) {
      srvRow.style.display = 'table-row';
      srvEl.textContent = `RM ${servicesTotal.toFixed(2)}`;
    } else {
      srvRow.style.display = 'none';
    }
  }

  if (grandTotalEl) grandTotalEl.textContent = `RM ${grandTotal.toFixed(2)}`;

  return { subtotal, transport, servicesTotal, grandTotal, totalCartQty };
}

// ========================================================
// STEP 4: FINAL OFFICIAL INVOICE SHEET & ACTION HUB
// ========================================================
function renderInvoiceSheet() {
  const totals = recalculateTotals();

  // Company Information
  setText('invCompanyName', state.company.name);
  setText('invCompanyReg', state.company.reg);
  setText('invCompanyAddress', state.company.address);
  setText('invCompanyContact', `Tel: ${state.company.phone} | E-mel: ${state.company.email}`);

  // Customer Information
  setText('invCustomerOrg', state.customer.org || 'Pelanggan Am');
  setText('invCustomerPic', state.customer.pic ? `U/P: ${state.customer.pic}` : '');
  setText('invCustomerContact', state.customer.phone ? `Tel: ${state.customer.phone}` : '');
  setText('invCustomerAddress', state.customer.address || '-');

  // Document Metadata
  const docTitles = {
    quotation: { main: 'SEBUT HARGA RASMI', sub: 'OFFICIAL QUOTATION', badge: 'RASMI', label: 'No. Sebut Harga:' },
    invoice: { main: 'INVOIS RASMI', sub: 'TAX / COMMERCIAL INVOICE', badge: 'TERBIT', label: 'No. Invois:' },
    do: { main: 'NOTA PENGHANTARAN', sub: 'DELIVERY ORDER (DO)', badge: 'DIHANTAR', label: 'No. D.O:' },
    receipt: { main: 'RESIT RASMI', sub: 'OFFICIAL RECEIPT', badge: 'DIBAYAR', label: 'No. Resit:' }
  };

  const meta = docTitles[state.docType] || docTitles.quotation;
  setText('invDocTitleMain', meta.main);
  setText('invDocTitleSub', meta.sub);
  setText('invStatusBadge', meta.badge);
  setText('invNoLabel', meta.label);
  setText('invDocNumber', state.invoiceNumber);
  setText('invDocDate', state.date);
  setText('invDocValidity', state.validity);
  setText('invDocRefNo', state.customer.refNo || '-');
  setText('invSigDate', state.date);

  // Table Items
  const tbody = document.getElementById('invItemsTbody');
  if (tbody) {
    tbody.innerHTML = state.cart.map((item, idx) => {
      const lineTotal = (parseFloat(item.unitPrice) || 0) * (parseInt(item.qty, 10) || 0);
      return `
        <tr>
          <td class="text-center">${idx + 1}</td>
          <td>
            <div style="font-weight: 800; color: #0f172a;">${item.code} - ${item.name}</div>
            <div style="font-size: 0.76rem; color: #64748b; margin-top: 0.15rem;">${item.spec}</div>
          </td>
          <td class="text-center" style="font-weight: 700;">${item.qty}</td>
          <td class="text-right">RM ${item.unitPrice.toFixed(2)}</td>
          <td class="text-right" style="font-weight: 800;">RM ${lineTotal.toFixed(2)}</td>
        </tr>
      `;
    }).join('');
  }

  // Summary Lines
  setText('invSubtotal', `RM ${totals.subtotal.toFixed(2)}`);

  // Transport Row
  const transRow = document.getElementById('invTransportRow');
  const transLabel = document.getElementById('invTransportLabel');
  const transVal = document.getElementById('invTransportVal');
  if (transRow && transLabel && transVal) {
    if (totals.transport > 0) {
      transRow.style.display = 'table-row';
      transLabel.textContent = `Penghantaran (${state.transport.name}):`;
      transVal.textContent = `RM ${totals.transport.toFixed(2)}`;
    } else {
      transRow.style.display = 'none';
    }
  }

  // Services Row
  const srvRow = document.getElementById('invServicesRow');
  const srvLabel = document.getElementById('invServicesLabel');
  const srvVal = document.getElementById('invServicesVal');
  if (srvRow && srvLabel && srvVal) {
    if (totals.servicesTotal > 0) {
      srvRow.style.display = 'table-row';
      const srvNames = state.services.map(s => s.name.split('(')[0].trim()).join(', ');
      srvLabel.textContent = `Servis & Cetakan (${srvNames}):`;
      srvVal.textContent = `RM ${totals.servicesTotal.toFixed(2)}`;
    } else {
      srvRow.style.display = 'none';
    }
  }

  setText('invGrandTotal', `RM ${totals.grandTotal.toFixed(2)}`);

  // Amount In Words (Bahasa Melayu)
  const wordsText = numberToMalayWords(totals.grandTotal);
  setText('invWordsText', wordsText);

  // Auto-save to Server API in background
  syncInvoiceToServer(totals);
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

// Background Server Sync
async function syncInvoiceToServer(totals) {
  try {
    const payload = {
      id: state.invoiceNumber.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      invoiceNumber: state.invoiceNumber,
      docType: state.docType,
      date: state.date,
      validity: state.validity,
      customer: state.customer,
      items: state.cart,
      transport: state.transport,
      services: state.services,
      subtotal: totals.subtotal,
      grandTotal: totals.grandTotal,
      status: 'published'
    };

    await fetch('/api/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (e) {
    // Silent fail if offline or unreachable
  }
}

// Setup Step 4 Action Buttons
function setupInvoiceActionButtons() {
  // Back to Cart
  document.getElementById('btnBackToCart')?.addEventListener('click', () => goToStep(3));

  // Switch Document Types
  document.querySelectorAll('.doc-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.doc-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const docType = btn.getAttribute('data-doctype');
      state.docType = docType;
      state.invoiceNumber = generateDocNumber(docType);
      renderInvoiceSheet();
      showToast(`Dokumen ditukar kepada: ${btn.textContent}`);
    });
  });

  // Print PDF
  document.getElementById('btnPrintPdfDirect')?.addEventListener('click', () => {
    window.print();
  });

  // Direct WhatsApp Button
  document.getElementById('btnWhatsAppDirect')?.addEventListener('click', () => {
    const totals = recalculateTotals();
    const docTitles = {
      quotation: 'SEBUT HARGA RASMI (OFFICIAL QUOTATION)',
      invoice: 'INVOIS RASMI (TAX INVOICE)',
      do: 'NOTA PENGHANTARAN (DELIVERY ORDER)',
      receipt: 'RESIT RASMI PEMBAYARAN'
    };

    let itemsText = state.cart.map((item, idx) => {
      const lineTotal = (item.unitPrice * item.qty).toFixed(2);
      return `${idx + 1}. *${item.code}* - ${item.name}\n   - Spesifikasi: ${item.spec}\n   - Kuantiti: ${item.qty} unit x RM ${item.unitPrice.toFixed(2)} = *RM ${lineTotal}*`;
    }).join('\n\n');

    let transportText = totals.transport > 0 ? `\n🚚 *Penghantaran (${state.transport.name}):* RM ${totals.transport.toFixed(2)}` : '';
    let servicesText = totals.servicesTotal > 0 ? `\n✨ *Servis & Cetakan:* RM ${totals.servicesTotal.toFixed(2)}` : '';

    const malayWords = numberToMalayWords(totals.grandTotal);

    const message = 
`🏆 *SENTINEL INVOICE*
*${docTitles[state.docType] || 'DOKUMEN RASMI'}*
━━━━━━━━━━━━━━━━━━━━━━━━━━
📄 *No. Dokumen:* ${state.invoiceNumber}
📅 *Tarikh:* ${state.date}
⏳ *Tempoh Sah:* ${state.validity}

👤 *Disediakan Khas Untuk:*
*${state.customer.org || 'Pelanggan'}*
U/P: ${state.customer.pic || '-'}
Tel: ${state.customer.phone || '-'}
Alamat: ${state.customer.address || '-'}
${state.customer.refNo ? `No. Rujukan / LPO: ${state.customer.refNo}` : ''}
━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 *SENARAI ITEM PESANAN:*

${itemsText}
━━━━━━━━━━━━━━━━━━━━━━━━━━
Subtotal Produk: RM ${totals.subtotal.toFixed(2)}${transportText}${servicesText}

💰 *JUMLAH KESELURUHAN: RM ${totals.grandTotal.toFixed(2)}*
🗣️ _${malayWords}_
━━━━━━━━━━━━━━━━━━━━━━━━━━
🌐 Semak & Cetak Online: https://invoice.sentinelai.studio/

Sila balas mesej ini untuk pengesahan artwork & tempahan. Terima kasih!`;

    // Target clean phone number if available
    let targetPhone = (state.customer.phone || '').replace(/[^0-9]/g, '');
    if (targetPhone.startsWith('0')) {
      targetPhone = '60' + targetPhone.slice(1);
    }

    const waUrl = targetPhone 
      ? `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(waUrl, '_blank');
  });
}

// Setup Step Wizard navigation clicks
function setupWizardNav() {
  document.querySelectorAll('.step-item').forEach(item => {
    item.addEventListener('click', () => {
      const step = parseInt(item.getAttribute('data-step'), 10);
      if (step) {
        goToStep(step);
      }
    });
  });
}

// ========================================================
// APP INITIALIZATION
// ========================================================
document.addEventListener('DOMContentLoaded', () => {
  loadStateFromStorage();
  setupCustomerForm();
  setupCatalogSearch();
  setupModalListeners();
  setupLightboxListeners();
  setupTransportAndServices();
  setupInvoiceActionButtons();
  setupWizardNav();

  // Determine active step on page reload/load:
  // Priority 1: URL hash (#step1, #step2, #step3, #step4)
  // Priority 2: Last saved step in localStorage (state.currentStep)
  // Priority 3: Fallback to Step 1
  const hashMatch = (window.location.hash || '').match(/step([1-4])/i);
  let targetStep = hashMatch ? parseInt(hashMatch[1], 10) : state.currentStep;

  if (!targetStep || targetStep < 1 || targetStep > 4) {
    targetStep = 1;
  }

  updateHeaderCustomerTag();

  // If user has customer details or cart, restore to their active step!
  if (targetStep > 1 && (state.customer.org || state.customer.pic || state.cart.length > 0)) {
    goToStep(targetStep);
  } else {
    goToStep(1);
  }

  // Handle browser Back / Forward navigation
  window.addEventListener('hashchange', () => {
    const match = (window.location.hash || '').match(/step([1-4])/i);
    if (match) {
      const step = parseInt(match[1], 10);
      if (step !== state.currentStep) {
        goToStep(step);
      }
    }
  });
});
