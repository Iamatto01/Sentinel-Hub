import {
  CATALOG_CATEGORIES,
  CATALOG_PRODUCTS,
  TRANSPORT_PRESETS,
  SERVICE_PRESETS,
  DEFAULT_BANK_INFO
} from './catalog-data.js';

// Convert number to Ringgit Malaysia words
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

  if (amount === 0) return 'RINGGIT MALAYSIA SIFAR SAHAJA';

  const ringgit = Math.floor(amount);
  const sen = Math.round((amount - ringgit) * 100);

  let result = '';

  // Millions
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

// Global State
const state = {
  currentInvoiceId: null,
  docType: 'quotation', // 'quotation' | 'invoice' | 'do' | 'receipt'
  status: 'draft',
  invoiceNumber: 'SA-202611-' + Math.floor(100 + Math.random() * 900),
  date: new Date().toISOString().split('T')[0],
  validity: '30 Hari',
  eventDate: '',
  deliveryDueDate: '',
  refNo: 'KPM.600-4/2/1 (42)',
  company: {
    name: 'SENTINEL AWARDS & TROPHIES',
    reg: 'SSM: 202401038291 (1584140-T)',
    address: 'No. 18, Jalan Niaga Perdana 3/1, Kawasan Perindustrian Temasya, 40150 Shah Alam, Selangor',
    phone: '+60 19-382 9102 / +60 3-5569 8201',
    email: 'sales@sentinelai.studio',
    website: 'invoice.sentinelai.studio'
  },
  customer: {
    org: 'SK Seksyen 19 Shah Alam',
    pic: 'Cikgu Roslan bin Md Isa (Setiausaha Sukan)',
    phone: '019-283 7192',
    email: 'skseksyen19@moe.gov.my',
    address: 'Jalan Gelora 19/46, Seksyen 19, 40300 Shah Alam, Selangor'
  },
  items: [
    {
      id: 'item-1',
      catalogId: 'acr-001',
      code: 'ACR-MEDAL',
      name: 'Colourful Acrylic Medal (Custom Die-Cut 70x70mm)',
      spec: 'Emas / Lanyard Songket Hitam Emas (Tebal 5mm UV Print)',
      qty: 120,
      unitPrice: 7.50,
      isTiered: true,
      priceTiers: [
        { min: 100, max: 299, price: 7.50 },
        { min: 300, max: 499, price: 6.50 },
        { min: 500, max: 99999, price: 5.50 }
      ]
    },
    {
      id: 'item-2',
      catalogId: 'chg-205',
      code: 'CHG 205',
      name: 'Medal Besi Bintang Melingkar (Star Border)',
      spec: 'Set Sukan: Emas, Perak & Gangsa (Normal Ribbon)',
      qty: 60,
      unitPrice: 5.80,
      isTiered: false
    },
    {
      id: 'item-3',
      catalogId: 'alt-008',
      code: 'ALT-008',
      name: 'Piala Obor Kejohanan (Torch Cup Set A/B/C)',
      spec: 'Saiz A (340mm), Saiz B (320mm), Saiz C (295mm)',
      qty: 3,
      unitPrice: 22.00,
      isTiered: false
    }
  ],
  transport: {
    presetId: 'courier-standard',
    name: 'Kurier Standard Semenanjung (PosLaju / J&T)',
    amount: 25.00
  },
  services: [
    {
      id: 'srv-1',
      presetId: 'sticker-free',
      name: 'Pelekat Standard Berwarna (Free Basic Sticker)',
      amount: 0.00,
      perUnit: false
    }
  ],
  rushFee: 0,
  discountType: 'fixed', // 'fixed' | 'percent'
  discountValue: 0,
  taxRate: 0,
  bank: {
    bankName: 'Maybank Islamic Berhad',
    accountNumber: '5123 4567 8901',
    accountHolder: 'SENTINEL AWARDS & TROPHIES ENTERPRISE'
  },
  activeCategory: 'all',
  searchQuery: ''
};

// Initialize Application
document.addEventListener('DOMContentLoaded', async () => {
  setupEventListeners();
  renderCategories();
  renderCatalog();
  renderBuilderForm();
  recalculateAndRender();
  loadSavedInvoicesCount();
});

// Category Rendering
function renderCategories() {
  const container = document.getElementById('categoryChips');
  if (!container) return;

  container.innerHTML = CATALOG_CATEGORIES.map(cat => `
    <button type="button" class="chip ${state.activeCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">
      <span>${cat.icon}</span> ${cat.name}
    </button>
  `).join('');

  container.querySelectorAll('.chip').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeCategory = btn.getAttribute('data-cat');
      renderCategories();
      renderCatalog();
    });
  });
}

// Catalog Grid Rendering
function renderCatalog() {
  const container = document.getElementById('catalogGrid');
  if (!container) return;

  let filtered = CATALOG_PRODUCTS;

  if (state.activeCategory !== 'all') {
    filtered = filtered.filter(p => p.category === state.activeCategory);
  }

  if (state.searchQuery.trim()) {
    const q = state.searchQuery.toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.categoryName && p.categoryName.toLowerCase().includes(q))
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 2rem; text-align: center; color: #64748b;">
        <p style="font-size: 1.5rem; margin-bottom: 0.5rem;">🔍</p>
        <p style="font-weight: 600;">Tiada produk dijumpai bagi carian "${state.searchQuery}".</p>
        <p style="font-size: 0.75rem;">Sila cuba kata kunci lain atau pilih kategori Semua.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(item => `
    <div class="catalog-card" data-id="${item.id}">
      <div>
        <div class="catalog-card-header">
          <span class="catalog-code">${item.code}</span>
          <span class="catalog-page">M/S ${item.page}</span>
        </div>
        <h4 class="catalog-name">${item.name}</h4>
        <p class="catalog-desc">${item.description}</p>
        ${item.badge ? `<span class="badge-tag" style="margin-bottom: 0.5rem; display: inline-block;">${item.badge}</span>` : ''}
      </div>

      <div>
        <div class="catalog-price-row">
          <div class="catalog-price">
            RM ${item.defaultPrice.toFixed(2)}
            <span>${item.priceTiers ? '/tier pcs' : '/unit'}</span>
          </div>
          <button type="button" class="btn btn-sm btn-primary add-catalog-btn" data-id="${item.id}">
            + Tambah
          </button>
        </div>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.add-catalog-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const prodId = btn.getAttribute('data-id');
      const prod = CATALOG_PRODUCTS.find(p => p.id === prodId);
      if (prod) openItemModal(prod);
    });
  });
}

// Modal: Product Options & Add to Invoice
let currentModalProduct = null;

function openItemModal(product) {
  currentModalProduct = product;
  const modal = document.getElementById('productModal');
  const title = document.getElementById('modalProductTitle');
  const body = document.getElementById('modalProductBody');

  title.textContent = `Pilih Spesifikasi: ${product.code} - ${product.name}`;

  let optionsHtml = `
    <div class="form-group">
      <label class="form-label">Kuantiti (Qty):</label>
      <input type="number" id="modalQty" class="form-input" min="1" value="${product.priceTiers ? 100 : 10}">
      ${product.priceTiers ? `
        <div style="font-size: 0.75rem; color: #b45309; margin-top: 0.35rem; font-weight: 600;">
          💡 Harga Borong Mengikut Kuantiti:
          <ul style="margin-left: 1rem; margin-top: 0.2rem;">
            ${product.priceTiers.map(t => `<li>${t.label}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
    </div>
  `;

  // Size Options
  if (product.sizeOptions && product.sizeOptions.length > 0) {
    optionsHtml += `
      <div class="form-group">
        <label class="form-label">Pilihan Saiz & Harga:</label>
        <select id="modalSize" class="form-select">
          ${product.sizeOptions.map((s, idx) => `
            <option value="${s.price}" data-name="${s.name}" ${idx === 0 ? 'selected' : ''}>
              ${s.name} - RM ${s.price.toFixed(2)}
            </option>
          `).join('')}
        </select>
      </div>
    `;
  }

  // Variant / Base Options
  if (product.basePricing) {
    optionsHtml += `
      <div class="form-group">
        <label class="form-label">Pilihan Tapak (Base Option):</label>
        <select id="modalBase" class="form-select">
          ${Object.entries(product.basePricing).map(([k, v], idx) => `
            <option value="${v}" data-name="${k}" ${idx === 0 ? 'selected' : ''}>
              ${k} (RM ${v.toFixed(2)})
            </option>
          `).join('')}
        </select>
      </div>
    `;
  }

  // Ribbon Pricing
  if (product.ribbonPricing) {
    optionsHtml += `
      <div class="form-group">
        <label class="form-label">Pilihan Reben (Ribbon Type):</label>
        <select id="modalRibbon" class="form-select">
          ${Object.entries(product.ribbonPricing).map(([k, v], idx) => `
            <option value="${v}" data-name="${k}" ${idx === 0 ? 'selected' : ''}>
              ${k} - RM ${v.toFixed(2)}
            </option>
          `).join('')}
        </select>
      </div>
    `;
  }

  // Color / Tier Options
  if (product.colorOptions && product.colorOptions.length > 0) {
    optionsHtml += `
      <div class="form-group">
        <label class="form-label">Warna / Kategori Pemenang:</label>
        <select id="modalColor" class="form-select">
          ${product.colorOptions.map(c => `<option value="${c}">${c}</option>`).join('')}
        </select>
      </div>
    `;
  }

  // Lanyard Options
  if (product.lanyardOptions) {
    optionsHtml += `
      <div class="form-group">
        <label class="form-label">Pilihan Corak Lanyard:</label>
        <select id="modalLanyard" class="form-select">
          ${product.lanyardOptions.map(l => `<option value="${l}">${l}</option>`).join('')}
        </select>
      </div>
    `;
  }

  // Custom Event / Title Note
  optionsHtml += `
    <div class="form-group">
      <label class="form-label">Catatan Tambahan / Teks Cetakan (Opsional):</label>
      <input type="text" id="modalNote" class="form-input" placeholder="Cth: Johan Bola Sepak B12 / Logo Sekolah dimasukkan">
    </div>
  `;

  body.innerHTML = optionsHtml;
  modal.classList.add('active');
}

function closeModal() {
  document.getElementById('productModal').classList.remove('active');
  document.getElementById('customItemModal').classList.remove('active');
  document.getElementById('settingsModal').classList.remove('active');
  document.getElementById('invoicesListModal').classList.remove('active');
}

// Add Item from Modal to State
function confirmAddItem() {
  if (!currentModalProduct) return;
  const p = currentModalProduct;

  const qty = parseInt(document.getElementById('modalQty')?.value || '1', 10);
  let unitPrice = p.defaultPrice;
  let specDetails = [];

  // Check size select
  const sizeSelect = document.getElementById('modalSize');
  if (sizeSelect) {
    unitPrice = parseFloat(sizeSelect.value);
    specDetails.push(sizeSelect.options[sizeSelect.selectedIndex].getAttribute('data-name'));
  }

  // Check base select
  const baseSelect = document.getElementById('modalBase');
  if (baseSelect) {
    unitPrice = parseFloat(baseSelect.value);
    specDetails.push(baseSelect.options[baseSelect.selectedIndex].getAttribute('data-name'));
  }

  // Check ribbon select
  const ribbonSelect = document.getElementById('modalRibbon');
  if (ribbonSelect) {
    unitPrice = parseFloat(ribbonSelect.value);
    specDetails.push(ribbonSelect.options[ribbonSelect.selectedIndex].getAttribute('data-name'));
  }

  // Check color
  const colorSelect = document.getElementById('modalColor');
  if (colorSelect) {
    specDetails.push(colorSelect.value);
  }

  // Check lanyard
  const lanyardSelect = document.getElementById('modalLanyard');
  if (lanyardSelect) {
    specDetails.push(lanyardSelect.value);
  }

  // Note
  const note = document.getElementById('modalNote')?.value?.trim();
  if (note) {
    specDetails.push(`[${note}]`);
  }

  // Price tier resolution if product has tiers
  if (p.priceTiers && p.priceTiers.length > 0) {
    for (const tier of p.priceTiers) {
      if (qty >= tier.min && qty <= tier.max) {
        unitPrice = tier.price;
        break;
      }
    }
  }

  state.items.push({
    id: 'item-' + Date.now(),
    catalogId: p.id,
    code: p.code,
    name: p.name,
    spec: specDetails.join(' | ') || (p.size ? `Saiz: ${p.size}` : 'Standard'),
    qty,
    unitPrice,
    isTiered: !!p.priceTiers,
    priceTiers: p.priceTiers || null
  });

  closeModal();
  recalculateAndRender();
}

// Recalculate Totals & Update Live Document
function recalculateAndRender() {
  // 1. Recalculate tiered prices based on quantity
  let totalItemsQty = 0;
  let itemsSubtotal = 0;

  state.items.forEach(item => {
    if (item.isTiered && item.priceTiers) {
      for (const tier of item.priceTiers) {
        if (item.qty >= tier.min && item.qty <= tier.max) {
          item.unitPrice = tier.price;
          break;
        }
      }
    }
    item.amount = item.qty * item.unitPrice;
    itemsSubtotal += item.amount;
    totalItemsQty += item.qty;
  });

  // 2. Transport
  const transportCost = parseFloat(state.transport.amount || 0);

  // 3. Services calculation
  let servicesTotal = 0;
  state.services.forEach(srv => {
    if (srv.perUnit) {
      srv.amount = (srv.rate || 0) * totalItemsQty;
    }
    servicesTotal += parseFloat(srv.amount || 0);
  });

  // 4. Rush fee
  const rushFee = parseFloat(state.rushFee || 0);

  // 5. Discount
  let discountAmount = 0;
  if (state.discountType === 'percent') {
    discountAmount = (itemsSubtotal * (parseFloat(state.discountValue) || 0)) / 100;
  } else {
    discountAmount = parseFloat(state.discountValue) || 0;
  }
  if (discountAmount > itemsSubtotal) discountAmount = itemsSubtotal;

  // 6. Tax / SST
  const taxableBase = Math.max(0, itemsSubtotal - discountAmount + transportCost + servicesTotal + rushFee);
  const taxAmount = (taxableBase * (parseFloat(state.taxRate) || 0)) / 100;

  // 7. Grand Total
  const grandTotal = taxableBase + taxAmount;

  state.calculated = {
    totalItemsQty,
    itemsSubtotal,
    transportCost,
    servicesTotal,
    rushFee,
    discountAmount,
    taxAmount,
    grandTotal,
    words: numberToMalayWords(grandTotal)
  };

  renderDocumentPreview();
  renderItemsBuilderList();
}

// Render the Live Right-Pane Invoice Sheet
function renderDocumentPreview() {
  const c = state.calculated;

  // Document Titles based on DocType
  let titleMain = 'SEBUT HARGA RASMI';
  let titleSub = 'OFFICIAL QUOTATION';
  let numberLabel = 'No. Sebut Harga:';

  if (state.docType === 'invoice') {
    titleMain = 'INVOIS RASMI';
    titleSub = 'TAX INVOICE';
    numberLabel = 'No. Invois:';
  } else if (state.docType === 'do') {
    titleMain = 'NOTA PENGHANTARAN';
    titleSub = 'DELIVERY ORDER';
    numberLabel = 'No. D.O:';
  } else if (state.docType === 'receipt') {
    titleMain = 'RESIT RASMI';
    titleSub = 'OFFICIAL RECEIPT';
    numberLabel = 'No. Resit:';
  }

  // Update sheet DOM
  document.getElementById('docTitleMain').textContent = titleMain;
  document.getElementById('docTitleSub').textContent = titleSub;
  document.getElementById('sheetInvoiceNoLabel').textContent = numberLabel;
  document.getElementById('sheetInvoiceNo').textContent = state.invoiceNumber;
  document.getElementById('sheetDate').textContent = state.date;
  document.getElementById('sheetValidity').textContent = state.validity;
  document.getElementById('sheetRefNo').textContent = state.refNo || '-';

  // Company details
  document.getElementById('sheetCompanyName').textContent = state.company.name;
  document.getElementById('sheetCompanyReg').textContent = state.company.reg;
  document.getElementById('sheetCompanyAddress').textContent = state.company.address;
  document.getElementById('sheetCompanyContact').textContent = `Tel: ${state.company.phone} | E-mel: ${state.company.email}`;

  // Customer details
  document.getElementById('sheetCustomerOrg').textContent = state.customer.org || 'Pelanggan Umum';
  document.getElementById('sheetCustomerPic').textContent = state.customer.pic ? `U/P: ${state.customer.pic}` : '';
  document.getElementById('sheetCustomerContact').textContent = `Tel: ${state.customer.phone || '-'} | E-mel: ${state.customer.email || '-'}`;
  document.getElementById('sheetCustomerAddress').textContent = state.customer.address || '-';

  // Status badge
  const statusBadge = document.getElementById('sheetStatusBadge');
  statusBadge.className = `status-badge ${state.status}`;
  statusBadge.textContent = state.status.toUpperCase();

  // Items table
  const tbody = document.getElementById('sheetItemsTbody');
  if (state.items.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; padding: 2rem; color: #94a3b8;">
          Tiada item dipilih. Sila pilih produk dari katalog di sebelah kiri untuk menambah ke sebut harga.
        </td>
      </tr>
    `;
  } else {
    tbody.innerHTML = state.items.map((item, idx) => `
      <tr>
        <td class="text-center" style="font-weight: 700; color: #64748b;">${idx + 1}</td>
        <td>
          <div class="item-title">${item.name}</div>
          <div class="item-spec"><span class="item-code-cell">[${item.code}]</span> ${item.spec}</div>
        </td>
        <td class="text-center" style="font-weight: 700;">${item.qty}</td>
        <td class="text-right item-price-cell">RM ${item.unitPrice.toFixed(2)}</td>
        <td class="text-right item-total-cell">RM ${item.amount.toFixed(2)}</td>
      </tr>
    `).join('');
  }

  // Summary Totals
  document.getElementById('sheetSubtotal').textContent = `RM ${c.itemsSubtotal.toFixed(2)}`;
  
  // Transport Row
  const transportRow = document.getElementById('sheetTransportRow');
  if (c.transportCost > 0) {
    transportRow.style.display = 'table-row';
    document.getElementById('sheetTransportLabel').textContent = `Caj Penghantaran (${state.transport.name}):`;
    document.getElementById('sheetTransportVal').textContent = `RM ${c.transportCost.toFixed(2)}`;
  } else {
    transportRow.style.display = 'none';
  }

  // Services Row
  const servicesRow = document.getElementById('sheetServicesRow');
  if (c.servicesTotal > 0) {
    servicesRow.style.display = 'table-row';
    const srvNames = state.services.map(s => s.name).join(', ');
    document.getElementById('sheetServicesLabel').textContent = `Servis & Cetakan (${srvNames}):`;
    document.getElementById('sheetServicesVal').textContent = `RM ${c.servicesTotal.toFixed(2)}`;
  } else {
    servicesRow.style.display = 'none';
  }

  // Rush Fee Row
  const rushRow = document.getElementById('sheetRushRow');
  if (c.rushFee > 0) {
    rushRow.style.display = 'table-row';
    document.getElementById('sheetRushVal').textContent = `RM ${c.rushFee.toFixed(2)}`;
  } else {
    rushRow.style.display = 'none';
  }

  // Discount Row
  const discountRow = document.getElementById('sheetDiscountRow');
  if (c.discountAmount > 0) {
    discountRow.style.display = 'table-row';
    document.getElementById('sheetDiscountVal').textContent = `- RM ${c.discountAmount.toFixed(2)}`;
  } else {
    discountRow.style.display = 'none';
  }

  // SST Row
  const taxRow = document.getElementById('sheetTaxRow');
  if (state.taxRate > 0) {
    taxRow.style.display = 'table-row';
    document.getElementById('sheetTaxLabel').textContent = `Cukai Jualan/SST (${state.taxRate}%):`;
    document.getElementById('sheetTaxVal').textContent = `RM ${c.taxAmount.toFixed(2)}`;
  } else {
    taxRow.style.display = 'none';
  }

  // Grand Total
  document.getElementById('sheetGrandTotal').textContent = `RM ${c.grandTotal.toFixed(2)}`;

  // Words & Banking
  document.getElementById('sheetWordsText').textContent = c.words;
  document.getElementById('sheetBankName').textContent = state.bank.bankName;
  document.getElementById('sheetBankAccNo').textContent = state.bank.accountNumber;
  document.getElementById('sheetBankHolder').textContent = state.bank.accountHolder;

  // DuitNow QR
  const qrImg = document.getElementById('sheetDuitNowQr');
  if (qrImg) {
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=Maybank-512345678901-RM${c.grandTotal.toFixed(2)}`;
  }
}

// Render Builder Left Items List
function renderItemsBuilderList() {
  const container = document.getElementById('builderItemsList');
  if (!container) return;

  if (state.items.length === 0) {
    container.innerHTML = `<div style="font-size: 0.78rem; color: #94a3b8; text-align: center; padding: 0.75rem;">Belum ada item ditambah.</div>`;
    return;
  }

  container.innerHTML = state.items.map((item, idx) => `
    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 0.6rem; margin-bottom: 0.5rem; font-size: 0.78rem;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start;">
        <div>
          <strong style="color: #0f172a;">${item.name}</strong>
          <div style="color: #64748b; font-size: 0.72rem;">[${item.code}] ${item.spec}</div>
        </div>
        <button type="button" class="btn btn-sm btn-danger-outline remove-item-btn" data-id="${item.id}" style="padding: 0.15rem 0.4rem; font-size: 0.7rem;">
          ✕ Buang
        </button>
      </div>

      <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 0.5rem; padding-top: 0.4rem; border-top: 1px dashed #cbd5e1;">
        <div style="display: flex; align-items: center; gap: 0.4rem;">
          <span style="color: #64748b;">Qty:</span>
          <input type="number" min="1" class="form-input item-qty-change" data-id="${item.id}" value="${item.qty}" style="width: 70px; padding: 0.2rem 0.4rem; font-weight: 700;">
          <span style="color: #64748b;">@ RM ${item.unitPrice.toFixed(2)}</span>
        </div>
        <div style="font-weight: 800; color: #1e3a8a; font-family: var(--font-mono);">
          RM ${item.amount.toFixed(2)}
        </div>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.remove-item-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      state.items = state.items.filter(i => i.id !== id);
      recalculateAndRender();
    });
  });

  container.querySelectorAll('.item-qty-change').forEach(input => {
    input.addEventListener('change', () => {
      const id = input.getAttribute('data-id');
      const val = parseInt(input.value || '1', 10);
      const target = state.items.find(i => i.id === id);
      if (target) {
        target.qty = Math.max(1, val);
        recalculateAndRender();
      }
    });
  });
}

// Populate Builder Inputs with Current State
function renderBuilderForm() {
  document.getElementById('inputInvoiceNo').value = state.invoiceNumber;
  document.getElementById('inputDate').value = state.date;
  document.getElementById('inputValidity').value = state.validity;
  document.getElementById('inputRefNo').value = state.refNo;
  document.getElementById('inputCustomerOrg').value = state.customer.org;
  document.getElementById('inputCustomerPic').value = state.customer.pic;
  document.getElementById('inputCustomerPhone').value = state.customer.phone;
  document.getElementById('inputCustomerEmail').value = state.customer.email;
  document.getElementById('inputCustomerAddress').value = state.customer.address;
  
  // Transport preset
  const transportSelect = document.getElementById('selectTransport');
  transportSelect.innerHTML = TRANSPORT_PRESETS.map(t => `
    <option value="${t.id}" data-rate="${t.rate}" ${t.id === state.transport.presetId ? 'selected' : ''}>
      ${t.name} (RM ${t.rate.toFixed(2)})
    </option>
  `).join('');
  document.getElementById('inputTransportAmount').value = state.transport.amount;

  // Services select
  const servicesSelect = document.getElementById('selectService');
  servicesSelect.innerHTML = SERVICE_PRESETS.map(s => `
    <option value="${s.id}" data-rate="${s.rate}" data-unit="${s.perUnit ? '1' : '0'}">
      ${s.name}
    </option>
  `).join('');

  // Discount & Tax
  document.getElementById('selectDiscountType').value = state.discountType;
  document.getElementById('inputDiscountVal').value = state.discountValue;
  document.getElementById('selectTax').value = state.taxRate;
}

// Event Listeners Setup
function setupEventListeners() {
  // Tab switching inside builder sidebar
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.style.display = 'none');
      btn.classList.add('active');
      const target = btn.getAttribute('data-tab');
      document.getElementById(target).style.display = 'block';
    });
  });

  // Document Mode Toggle (Quotation vs Invoice vs DO vs Receipt)
  document.querySelectorAll('.doc-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.doc-mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.docType = btn.getAttribute('data-mode');
      
      // Auto-update invoice prefix if standard
      if (state.docType === 'quotation' && state.invoiceNumber.startsWith('INV-')) {
        state.invoiceNumber = state.invoiceNumber.replace('INV-', 'QUO-');
      } else if (state.docType === 'invoice' && state.invoiceNumber.startsWith('QUO-')) {
        state.invoiceNumber = state.invoiceNumber.replace('QUO-', 'INV-');
      }
      document.getElementById('inputInvoiceNo').value = state.invoiceNumber;
      recalculateAndRender();
    });
  });

  // Search input
  const searchInput = document.getElementById('catalogSearchInput');
  searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderCatalog();
  });

  // Form input changes (Customer info)
  document.getElementById('inputInvoiceNo').addEventListener('input', e => {
    state.invoiceNumber = e.target.value;
    renderDocumentPreview();
  });
  document.getElementById('inputDate').addEventListener('change', e => {
    state.date = e.target.value;
    renderDocumentPreview();
  });
  document.getElementById('inputValidity').addEventListener('input', e => {
    state.validity = e.target.value;
    renderDocumentPreview();
  });
  document.getElementById('inputRefNo').addEventListener('input', e => {
    state.refNo = e.target.value;
    renderDocumentPreview();
  });
  document.getElementById('inputCustomerOrg').addEventListener('input', e => {
    state.customer.org = e.target.value;
    renderDocumentPreview();
  });
  document.getElementById('inputCustomerPic').addEventListener('input', e => {
    state.customer.pic = e.target.value;
    renderDocumentPreview();
  });
  document.getElementById('inputCustomerPhone').addEventListener('input', e => {
    state.customer.phone = e.target.value;
    renderDocumentPreview();
  });
  document.getElementById('inputCustomerEmail').addEventListener('input', e => {
    state.customer.email = e.target.value;
    renderDocumentPreview();
  });
  document.getElementById('inputCustomerAddress').addEventListener('input', e => {
    state.customer.address = e.target.value;
    renderDocumentPreview();
  });

  // Transport change
  document.getElementById('selectTransport').addEventListener('change', e => {
    const sel = e.target;
    const opt = sel.options[sel.selectedIndex];
    const rate = parseFloat(opt.getAttribute('data-rate') || '0');
    state.transport.presetId = sel.value;
    state.transport.name = opt.text.split('(')[0].trim();
    state.transport.amount = rate;
    document.getElementById('inputTransportAmount').value = rate;
    recalculateAndRender();
  });

  document.getElementById('inputTransportAmount').addEventListener('input', e => {
    state.transport.amount = parseFloat(e.target.value || '0');
    recalculateAndRender();
  });

  // Add Service Button
  document.getElementById('btnAddService').addEventListener('click', () => {
    const sel = document.getElementById('selectService');
    const opt = sel.options[sel.selectedIndex];
    const presetId = sel.value;
    const preset = SERVICE_PRESETS.find(s => s.id === presetId);
    if (!preset) return;

    state.services.push({
      id: 'srv-' + Date.now(),
      presetId: preset.id,
      name: preset.name,
      rate: preset.rate,
      perUnit: preset.perUnit,
      amount: preset.rate
    });
    recalculateAndRender();
  });

  // Rush fee
  document.getElementById('selectRushFee').addEventListener('change', e => {
    state.rushFee = parseFloat(e.target.value || '0');
    recalculateAndRender();
  });

  // Discount
  document.getElementById('selectDiscountType').addEventListener('change', e => {
    state.discountType = e.target.value;
    recalculateAndRender();
  });
  document.getElementById('inputDiscountVal').addEventListener('input', e => {
    state.discountValue = parseFloat(e.target.value || '0');
    recalculateAndRender();
  });

  // Tax
  document.getElementById('selectTax').addEventListener('change', e => {
    state.taxRate = parseFloat(e.target.value || '0');
    recalculateAndRender();
  });

  // Modal triggers
  document.getElementById('btnConfirmAdd').addEventListener('click', confirmAddItem);
  document.getElementById('btnCancelModal').addEventListener('click', closeModal);
  document.getElementById('modalCloseCross').addEventListener('click', closeModal);

  // Custom Item Modal
  document.getElementById('btnOpenCustomItem').addEventListener('click', () => {
    document.getElementById('customItemModal').classList.add('active');
  });
  document.getElementById('btnCancelCustom').addEventListener('click', closeModal);
  document.getElementById('btnConfirmCustom').addEventListener('click', () => {
    const name = document.getElementById('customItemName').value.trim() || 'Item Khas';
    const spec = document.getElementById('customItemSpec').value.trim() || 'Pesanan Tersuai';
    const qty = parseInt(document.getElementById('customItemQty').value || '1', 10);
    const unitPrice = parseFloat(document.getElementById('customItemPrice').value || '0');

    state.items.push({
      id: 'custom-' + Date.now(),
      catalogId: 'custom',
      code: 'CUSTOM',
      name,
      spec,
      qty,
      unitPrice,
      isTiered: false
    });

    closeModal();
    recalculateAndRender();
  });

  // Template loaders
  document.getElementById('btnTplSukan').addEventListener('click', () => loadTemplate('sukan'));
  document.getElementById('btnTplGraduasi').addEventListener('click', () => loadTemplate('graduasi'));
  document.getElementById('btnTplVip').addEventListener('click', () => loadTemplate('vip'));

  // Top Action Buttons
  document.getElementById('btnPrintPdf').addEventListener('click', () => {
    window.print();
  });

  document.getElementById('btnShareWhatsApp').addEventListener('click', shareWhatsApp);
  document.getElementById('btnSaveServer').addEventListener('click', saveInvoiceToServer);
  document.getElementById('btnOpenHistory').addEventListener('click', openHistoryModal);

  // Settings Modal
  document.getElementById('btnOpenSettings').addEventListener('click', () => {
    document.getElementById('settingsModal').classList.add('active');
    document.getElementById('cfgCompanyName').value = state.company.name;
    document.getElementById('cfgCompanyReg').value = state.company.reg;
    document.getElementById('cfgCompanyAddress').value = state.company.address;
    document.getElementById('cfgCompanyPhone').value = state.company.phone;
    document.getElementById('cfgCompanyEmail').value = state.company.email;
    document.getElementById('cfgBankName').value = state.bank.bankName;
    document.getElementById('cfgBankAccNo').value = state.bank.accountNumber;
    document.getElementById('cfgBankHolder').value = state.bank.accountHolder;
  });

  document.getElementById('btnSaveSettings').addEventListener('click', () => {
    state.company.name = document.getElementById('cfgCompanyName').value;
    state.company.reg = document.getElementById('cfgCompanyReg').value;
    state.company.address = document.getElementById('cfgCompanyAddress').value;
    state.company.phone = document.getElementById('cfgCompanyPhone').value;
    state.company.email = document.getElementById('cfgCompanyEmail').value;
    state.bank.bankName = document.getElementById('cfgBankName').value;
    state.bank.accountNumber = document.getElementById('cfgBankAccNo').value;
    state.bank.accountHolder = document.getElementById('cfgBankHolder').value;
    closeModal();
    renderDocumentPreview();
  });
}

// 1-Click Preset Template Loaders
function loadTemplate(type) {
  if (type === 'sukan') {
    state.customer = {
      org: 'SK Seksyen 19 Shah Alam',
      pic: 'Cikgu Roslan bin Md Isa (Setiausaha Sukan)',
      phone: '019-283 7192',
      email: 'skseksyen19@moe.gov.my',
      address: 'Jalan Gelora 19/46, Seksyen 19, 40300 Shah Alam, Selangor'
    };
    state.refNo = 'KPM.600-4/2/1 (42)';
    state.items = [
      {
        id: 'item-sukan-1',
        catalogId: 'acr-001',
        code: 'ACR-MEDAL',
        name: 'Colourful Acrylic Medal (Custom Die-Cut 70x70mm)',
        spec: 'Acara Balapan & Padang: Emas, Perak & Gangsa (Lanyard Songket Emas)',
        qty: 150,
        unitPrice: 7.50,
        isTiered: true,
        priceTiers: [
          { min: 100, max: 299, price: 7.50 },
          { min: 300, max: 499, price: 6.50 },
          { min: 500, max: 99999, price: 5.50 }
        ]
      },
      {
        id: 'item-sukan-2',
        catalogId: 'alt-008',
        code: 'ALT-008',
        name: 'Piala Obor Kejohanan (Torch Cup Set A/B/C)',
        spec: 'Johan, Naib Johan & Tempat Ketiga Keseluruhan Rumah Sukan',
        qty: 4,
        unitPrice: 22.00,
        isTiered: false
      },
      {
        id: 'item-sukan-3',
        catalogId: 'pmt-6027',
        code: 'PMT-6027',
        name: 'Piala Cawan Diraja Grand Champion (H: 565mm)',
        spec: 'Piala Pusingan Olahragawan & Olahragawati Harapan 2026',
        qty: 2,
        unitPrice: 220.00,
        isTiered: false
      }
    ];
    state.transport = {
      presetId: 'lorry-direct',
      name: 'Penghantaran Van / Lori Terus Ke Sekolah',
      amount: 85.00
    };
  } else if (type === 'graduasi') {
    state.customer = {
      org: 'Prasekolah Permata Hati SK Cyberjaya',
      pic: 'Puan Siti Noraisyah (Penyelaras Prasekolah)',
      phone: '012-987 6543',
      email: 'pra.skcyberjaya@moe.gov.my',
      address: 'Persiaran Bestari, Cyber 11, 63000 Cyberjaya, Selangor'
    };
    state.refNo = 'SKCJ/PRA/KONVO-2026';
    state.items = [
      {
        id: 'item-grad-1',
        catalogId: 'sm-ac021',
        code: 'SM-AC021',
        name: 'Acrylic Stand "Tahniah!" Graduasi Buku & Bintang',
        spec: 'Saiz B (H: 215 mm) | Nama Setiap Murid & Logo Prasekolah',
        qty: 75,
        unitPrice: 8.50,
        isTiered: false
      },
      {
        id: 'item-grad-2',
        catalogId: 'ws-7080',
        code: 'WS-7080',
        name: 'Flipping Songket Box Plaque (Buka Lipat Songket)',
        spec: '5" x 7" Inci | Anugerah Tokoh Kanak-Kanak Cemerlang',
        qty: 5,
        unitPrice: 19.60,
        isTiered: false
      }
    ];
    state.transport = {
      presetId: 'courier-standard',
      name: 'Kurier Standard Semenanjung (PosLaju / J&T)',
      amount: 20.00
    };
  } else if (type === 'vip') {
    state.customer = {
      org: 'SMK Taman Melawati',
      pic: 'Pengetua & Urusetia Majlis Sanjungan Budi',
      phone: '013-333 4455',
      email: 'smktm@moe.gov.my',
      address: 'Jalan Melawati 5, Taman Melawati, 53100 Kuala Lumpur'
    };
    state.refNo = 'SMKTM/VIP/PERSARAAN/26';
    state.items = [
      {
        id: 'item-vip-1',
        catalogId: 'ws-8001',
        code: 'WS-8001',
        name: 'Wood Plaque Tradisi Songket (Red / Blue)',
        spec: 'Saiz A (195x145mm) Songket Emas Merah | Plat Emas Bersadur',
        qty: 1,
        unitPrice: 16.80,
        isTiered: false
      },
      {
        id: 'item-vip-2',
        catalogId: 'ws-7003-7004',
        code: 'WS-7003',
        name: 'Songket Velvet Box (Maroon / Red / Blue)',
        spec: 'Kotak Baldu Songket Saiz A (7" x 9") Warna Maroon Diraja',
        qty: 1,
        unitPrice: 44.00,
        isTiered: false
      },
      {
        id: 'item-vip-3',
        catalogId: 'cs-014',
        code: 'CS-014',
        name: 'Plak Kristal Faceted Ice Flame (Crystal Flame)',
        spec: 'Ukiran Laser Komputer "Jasamu Dikenang, Budimu Tak Dilupa"',
        qty: 1,
        unitPrice: 68.00,
        isTiered: false
      }
    ];
    state.transport = {
      presetId: 'courier-express',
      name: 'Lalamove / GrabExpress Lembah Klang',
      amount: 40.00
    };
  }

  renderBuilderForm();
  recalculateAndRender();
}

// Generate & Share via WhatsApp
function shareWhatsApp() {
  const c = state.calculated;
  const itemsText = state.items.map((i, idx) => 
    `${idx + 1}. *${i.name}* [${i.code}]\n   ${i.spec}\n   *${i.qty} unit* x RM ${i.unitPrice.toFixed(2)} = *RM ${i.amount.toFixed(2)}*`
  ).join('\n\n');

  const text = 
`*SEBUT HARGA RASMI (OFFICIAL QUOTATION)*
No. Rujukan: *${state.invoiceNumber}*
Tarikh: ${state.date}
Kepada: *${state.customer.org || 'Pelanggan'}*
U/P: ${state.customer.pic || '-'}

Salam sejahtera. Berikut adalah senarai sebut harga bagi tempahan piala, medal & cenderamata:

${itemsText}

---------------------------------------
📦 Subtotal Produk: *RM ${c.itemsSubtotal.toFixed(2)}*
🚚 Caj Penghantaran (${state.transport.name}): *RM ${c.transportCost.toFixed(2)}*
${c.servicesTotal > 0 ? `✨ Servis & Plat Cetakan: *RM ${c.servicesTotal.toFixed(2)}*\n` : ''}${c.discountAmount > 0 ? `🎁 Diskaun Khas: *- RM ${c.discountAmount.toFixed(2)}*\n` : ''}---------------------------------------
💰 *JUMLAH KESELURUHAN: RM ${c.grandTotal.toFixed(2)}*
_(${c.words})_

🏦 *Maklumat Bayaran / Akaun Bank:*
Bank: ${state.bank.bankName}
No. Akaun: *${state.bank.accountNumber}*
Nama: ${state.bank.accountHolder}

_Sebut harga ini sah selama ${state.validity}. Pesanan Tempatan (LO/LPO Sekolah KPM) diterima._
Terima kasih!
*${state.company.name}*
${state.company.website}`;

  const phoneClean = (state.customer.phone || '').replace(/[^0-9]/g, '');
  const url = phoneClean 
    ? `https://api.whatsapp.com/send?phone=6${phoneClean.startsWith('6') ? phoneClean.slice(1) : (phoneClean.startsWith('0') ? phoneClean.slice(1) : phoneClean)}&text=${encodeURIComponent(text)}`
    : `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;

  window.open(url, '_blank');
}

// Save Invoice to Server API
async function saveInvoiceToServer() {
  const btn = document.getElementById('btnSaveServer');
  const originalText = btn.innerHTML;
  btn.innerHTML = '⏳ Menyimpan...';
  btn.disabled = true;

  try {
    const payload = {
      id: state.currentInvoiceId,
      invoiceNumber: state.invoiceNumber,
      docType: state.docType,
      status: state.status,
      date: state.date,
      validity: state.validity,
      refNo: state.refNo,
      company: state.company,
      customer: state.customer,
      items: state.items,
      transport: state.transport,
      services: state.services,
      rushFee: state.rushFee,
      discountType: state.discountType,
      discountValue: state.discountValue,
      taxRate: state.taxRate,
      bank: state.bank,
      grandTotal: state.calculated.grandTotal,
      words: state.calculated.words,
    };

    const res = await fetch('/api/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (data.success) {
      state.currentInvoiceId = data.id;
      btn.innerHTML = '✅ Berjaya Disimpan!';
      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;
      }, 2000);
      loadSavedInvoicesCount();
    } else {
      throw new Error(data.error);
    }
  } catch (err) {
    alert('Ralat menyimpan sebut harga: ' + err.message);
    btn.innerHTML = originalText;
    btn.disabled = false;
  }
}

// Invoices History Modal
async function openHistoryModal() {
  const modal = document.getElementById('invoicesListModal');
  const body = document.getElementById('invoicesListBody');
  body.innerHTML = '<div style="text-align:center; padding: 1.5rem;">Memuatkan rekod sebut harga...</div>';
  modal.classList.add('active');

  try {
    const res = await fetch('/api/invoices');
    const data = await res.json();
    if (!data.success || data.invoices.length === 0) {
      body.innerHTML = `
        <div style="text-align:center; padding: 2rem; color: #64748b;">
          Belum ada sebut harga disimpan di pangkalan data.
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <table style="width:100%; border-collapse: collapse; font-size: 0.82rem;">
        <thead>
          <tr style="background:#f1f5f9; text-align:left; border-bottom: 2px solid #cbd5e1;">
            <th style="padding: 0.5rem;">No. Invois</th>
            <th style="padding: 0.5rem;">Pelanggan</th>
            <th style="padding: 0.5rem;">Tarikh</th>
            <th style="padding: 0.5rem; text-align: right;">Jumlah (RM)</th>
            <th style="padding: 0.5rem; text-align: center;">Tindakan</th>
          </tr>
        </thead>
        <tbody>
          ${data.invoices.map(inv => `
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 0.5rem; font-weight: 700; color: #1e3a8a;">${inv.invoiceNumber}</td>
              <td style="padding: 0.5rem;">${inv.customerName}</td>
              <td style="padding: 0.5rem; color: #64748b;">${inv.date}</td>
              <td style="padding: 0.5rem; text-align: right; font-weight: 700;">RM ${inv.total.toFixed(2)}</td>
              <td style="padding: 0.5rem; text-align: center;">
                <button type="button" class="btn btn-sm btn-primary load-inv-btn" data-id="${inv.id}">Buka</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    body.querySelectorAll('.load-inv-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-id');
        const r = await fetch(`/api/invoices/${id}`);
        const d = await r.json();
        if (d.success && d.invoice) {
          const inv = d.invoice;
          state.currentInvoiceId = inv.id;
          state.docType = inv.docType || 'quotation';
          state.status = inv.status || 'draft';
          state.invoiceNumber = inv.invoiceNumber;
          state.date = inv.date;
          state.validity = inv.validity;
          state.refNo = inv.refNo || '';
          if (inv.company) state.company = inv.company;
          if (inv.customer) state.customer = inv.customer;
          if (inv.items) state.items = inv.items;
          if (inv.transport) state.transport = inv.transport;
          if (inv.services) state.services = inv.services;
          state.rushFee = inv.rushFee || 0;
          state.discountType = inv.discountType || 'fixed';
          state.discountValue = inv.discountValue || 0;
          state.taxRate = inv.taxRate || 0;

          closeModal();
          renderBuilderForm();
          recalculateAndRender();
        }
      });
    });

  } catch (err) {
    body.innerHTML = `<div style="color:red; padding:1rem;">Gagal memuatkan rekod: ${err.message}</div>`;
  }
}

async function loadSavedInvoicesCount() {
  try {
    const res = await fetch('/api/invoices');
    const data = await res.json();
    if (data.success && data.invoices) {
      const badge = document.getElementById('historyCountBadge');
      if (badge) badge.textContent = data.invoices.length;
    }
  } catch (e) {
    // ignore
  }
}
