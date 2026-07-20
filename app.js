// ==========================================
// RENT CALCULATOR - Complete Application
// ==========================================

// ---- UTILITY FUNCTIONS ----

/**
 * Generate a UUID-like string for unique IDs.
 */
function generateId() {
  return 'xxxx-xxxx-xxxx-xxxx'.replace(/x/g, () =>
    Math.floor(Math.random() * 16).toString(16)
  );
}

/**
 * Format a number as Indian Rupees currency.
 * Uses the Indian numbering system (lakhs/crores).
 */
function formatCurrency(amount) {
  if (amount == null || isNaN(amount)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Simpler ₹XX,XXX format without decimals.
 */
function formatCurrencyShort(amount) {
  if (amount == null || isNaN(amount)) return '₹0';
  return '₹' + new Intl.NumberFormat('en-IN').format(Math.round(amount));
}

/**
 * Format a date string (YYYY-MM-DD) to a readable format.
 */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Get month name from 0-indexed month number.
 */
function getMonthName(monthIndex) {
  const months = getMonthNames();
  return months[monthIndex] || '';
}

/**
 * Return array of all month names.
 */
function getMonthNames() {
  return [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
}

/**
 * Show a toast notification.
 * @param {string} message
 * @param {'success'|'error'|'info'} type
 */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  const iconMap = { success: '✅', error: '❌', info: 'ℹ️' };
  toast.innerHTML = `
    <span class="toast-icon">${iconMap[type] || 'ℹ️'}</span>
    <span class="toast-message">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">×</button>
  `;
  container.appendChild(toast);

  // Auto-remove after 4 seconds
  setTimeout(() => {
    if (toast.parentElement) {
      toast.classList.add('toast-exit');
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
}

/**
 * Close the notification banner.
 */
function closeNotification() {
  const banner = document.getElementById('notification-banner');
  if (banner) banner.classList.add('hidden');
}

/**
 * Show the notification banner with a message.
 */
function showNotification(message) {
  const banner = document.getElementById('notification-banner');
  if (!banner) return;
  const textEl = banner.querySelector('.notification-text');
  if (textEl) textEl.textContent = message;
  banner.classList.remove('hidden');
}


// ---- STATE MANAGEMENT ----

const STORAGE_KEY = 'rentCalculatorState';

/**
 * Default state structure.
 */
function getDefaultState() {
  return {
    ownerProfile: { name: '', mobile: '', email: '' },
    properties: [],
    lastNotificationDate: '',
  };
}

/**
 * Load state from localStorage. Returns default state if empty or corrupt.
 */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    
    // Update top header profile
    const headerName = document.getElementById('header-owner-name');
    if (headerName && parsed.ownerProfile && parsed.ownerProfile.name) {
      headerName.textContent = parsed.ownerProfile.name;
    }

    // Merge with defaults so new fields are always present
    return {
      ...getDefaultState(),
      ...parsed,
      ownerProfile: { ...getDefaultState().ownerProfile, ...(parsed.ownerProfile || {}) },
    };
  } catch {
    return getDefaultState();
  }
}

/**
 * Save state to localStorage.
 */
function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/**
 * Convenience getter for current state.
 */
function getState() {
  return loadState();
}


// ---- ROUTER ----

/**
 * Initialise hash-based router.
 */
function initRouter() {
  window.addEventListener('hashchange', () => {
    const view = window.location.hash.replace('#', '') || 'dashboard';
    renderView(view);
  });
}

/**
 * Navigate to a view by setting the hash.
 */
function navigateTo(view) {
  window.location.hash = view;
}

/**
 * Render the appropriate view into #main-content.
 */
function renderView(viewName) {
  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;

  updateActiveNav(viewName);

  switch (viewName) {
    case 'dashboard':
      renderDashboard();
      break;
    case 'owner':
      renderOwnerProfile();
      break;
    case 'properties':
      renderProperties();
      break;
    case 'renters':
      renderRenters();
      break;
    case 'billing':
      renderBilling();
      break;
    default:
      renderDashboard();
      break;
  }
}

/**
 * Update sidebar and mobile nav active states.
 */
function updateActiveNav(viewName) {
  // Desktop sidebar
  document.querySelectorAll('.nav-item[data-view]').forEach((item) => {
    item.classList.toggle('active', item.getAttribute('data-view') === viewName);
  });
  // Mobile nav
  document.querySelectorAll('.mobile-nav-item[data-view]').forEach((item) => {
    item.classList.toggle('active', item.getAttribute('data-view') === viewName);
  });
}


// ---- MODAL SYSTEM ----

/**
 * Open modal with title and HTML body content.
 */
function openModal(title, contentHTML) {
  const overlay = document.getElementById('modal-overlay');
  const container = document.getElementById('modal-container');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');

  if (!overlay || !container || !titleEl || !bodyEl) return;

  titleEl.textContent = title;
  bodyEl.innerHTML = contentHTML;
  overlay.classList.remove('hidden');
  container.classList.remove('hidden');
}

/**
 * Close modal. If event provided, only close when clicking the overlay background.
 */
function closeModal(event) {
  if (event && event.target && event.target.id !== 'modal-overlay') return;
  const overlay = document.getElementById('modal-overlay');
  const container = document.getElementById('modal-container');
  if (overlay) overlay.classList.add('hidden');
  if (container) container.classList.add('hidden');
}


// ---- DASHBOARD VIEW ----

function renderDashboard() {
  const state = getState();
  const mainContent = document.getElementById('main-content');

  // Compute stats
  const totalProperties = state.properties.length;
  let activeRenters = 0;
  let unpaidCount = 0;
  let monthlyRevenue = 0;
  const recentBills = [];

  state.properties.forEach((prop) => {
    if (prop.currentRenter) {
      activeRenters++;
      monthlyRevenue += Number(prop.placeRent) || 0;
    }
    const bills = prop.bills || [];
    bills.forEach((bill) => {
      if (bill.balanceAmount > 0 && bill.isFinalized) unpaidCount++;
      recentBills.push({ ...bill, propertyName: prop.name, propertyId: prop.id });
    });
  });

  // Sort recent bills by generated date descending, take 5
  recentBills.sort((a, b) => new Date(b.generatedDate) - new Date(a.generatedDate));
  const last5 = recentBills.slice(0, 5);

  // Check if any unpaid
  const hasUnpaid = unpaidCount > 0;

  mainContent.innerHTML = `
    <div class="view-header">
      <h1>Dashboard</h1>
      <p class="view-subtitle">Overview of your rental properties</p>
    </div>

    ${hasUnpaid ? `
    <div class="alert-banner alert-warning">
      <span class="alert-icon">⚠️</span>
      <span>You have <strong>${unpaidCount}</strong> unpaid bill${unpaidCount > 1 ? 's' : ''}. <a href="#billing" class="alert-link">View Billing →</a></span>
    </div>` : ''}

    <div class="stats-grid">
      <div class="stat-card stat-card-blue" onclick="navigateTo('properties')" style="cursor: pointer;">
        <div class="stat-icon">🏠</div>
        <div class="stat-info">
          <h3>${totalProperties}</h3>
          <p>Total Properties</p>
        </div>
      </div>
      <div class="stat-card stat-card-green" onclick="navigateTo('renters')" style="cursor: pointer;">
        <div class="stat-icon">👥</div>
        <div class="stat-info">
          <h3>${activeRenters}</h3>
          <p>Active Renters</p>
        </div>
      </div>
      <div class="stat-card stat-card-red">
        <div class="stat-icon">📋</div>
        <div class="stat-info">
          <h3>${unpaidCount}</h3>
          <p>Unpaid Bills</p>
        </div>
      </div>
      <div class="stat-card stat-card-purple">
        <div class="stat-icon">💰</div>
        <div class="stat-info">
          <h3>${formatCurrencyShort(monthlyRevenue)}</h3>
          <p>Monthly Revenue</p>
        </div>
      </div>
    </div>

    <div class="quick-actions">
      <h2>Quick Actions</h2>
      <div class="actions-grid">
        <button class="action-btn action-primary" onclick="navigateTo('properties'); setTimeout(openAddPropertyModal, 200)">
          <span class="action-icon">🏗️</span> Add Property
        </button>
        <button class="action-btn action-success" onclick="navigateTo('renters'); setTimeout(openAddRenterModal, 200)">
          <span class="action-icon">👤</span> Add Renter
        </button>
        <button class="action-btn action-warning" onclick="navigateTo('billing')">
          <span class="action-icon">🧾</span> Generate Bill
        </button>
        <button class="action-btn action-info" onclick="exportAllToExcel()">
          <span class="action-icon">📊</span> Export Excel
        </button>
      </div>
    </div>

    <div class="recent-section">
      <h2>Recent Bills</h2>
      ${last5.length === 0 ? '<p class="empty-state">No bills generated yet.</p>' : `
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Property</th>
              <th>Renter</th>
              <th>Rent Of</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Balance</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${last5.map((b) => `
            <tr>
              <td>${b.propertyName}</td>
              <td>${b.renterName}</td>
              <td>${getMonthName(b.rentOfMonth)} ${b.rentOfYear}</td>
              <td>${formatCurrency(b.totalAmount)}</td>
              <td>${formatCurrency(b.totalPaid)}</td>
              <td>${formatCurrency(b.balanceAmount)}</td>
              <td><span class="badge ${b.balanceAmount <= 0 ? 'badge-success' : 'badge-danger'}">${b.balanceAmount <= 0 ? 'Paid' : 'Unpaid'}</span></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>`}
    </div>

    ${renderMonthlySummary()}
  `;
}


// ---- OWNER PROFILE VIEW ----

function renderOwnerProfile() {
  const state = getState();
  const owner = state.ownerProfile;
  const mainContent = document.getElementById('main-content');

  // Build property summary rows
  const summaryRows = state.properties.map((prop) => {
    const renter = prop.currentRenter;
    const bills = prop.bills || [];
    const totalCollected = bills.reduce((sum, b) => sum + (b.totalPaid || 0), 0);
    const lastBill = bills[bills.length - 1];
    const rentStatus = !renter ? 'Vacant' : (lastBill && lastBill.balanceAmount > 0 ? 'Unpaid' : 'Paid');
    const statusClass = rentStatus === 'Vacant' ? 'badge-secondary' : (rentStatus === 'Paid' ? 'badge-success' : 'badge-danger');

    return `
      <tr>
        <td>${prop.name}</td>
        <td>${renter ? renter.name : '<em>Vacant</em>'}</td>
        <td><span class="badge ${statusClass}">${rentStatus}</span></td>
        <td>${formatCurrency(totalCollected)}</td>
      </tr>`;
  }).join('');

  mainContent.innerHTML = `
    <div class="view-header">
      <h1>Owner Profile</h1>
      <p class="view-subtitle">Manage your personal details</p>
    </div>

    <div class="card form-card">
      <h2 class="card-title">Personal Information</h2>
      <form id="owner-form" onsubmit="saveOwnerProfile(this); return false;">
        <div class="form-grid">
          <div class="form-group">
            <label for="owner-name">Full Name</label>
            <input type="text" id="owner-name" name="name" value="${escapeHTML(owner.name)}" placeholder="Enter your full name" required>
          </div>
          <div class="form-group">
            <label for="owner-mobile">Mobile Number</label>
            <input type="tel" id="owner-mobile" name="mobile" value="${escapeHTML(owner.mobile)}" placeholder="10-digit mobile" pattern="[0-9]{10}" title="Enter a valid 10-digit mobile number" required>
          </div>
          <div class="form-group">
            <label for="owner-email">Email Address</label>
            <input type="email" id="owner-email" name="email" value="${escapeHTML(owner.email)}" placeholder="owner@example.com">
          </div>
        </div>
        <button type="submit" class="btn btn-primary">💾 Save Profile</button>
      </form>
    </div>

    <div class="card">
      <h2 class="card-title">Property Summary</h2>
      ${state.properties.length === 0 ? '<p class="empty-state">No properties added yet. <a href="#properties">Add one →</a></p>' : `
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Property</th>
              <th>Current Renter</th>
              <th>Rent Status</th>
              <th>Total Collected</th>
            </tr>
          </thead>
          <tbody>${summaryRows}</tbody>
        </table>
      </div>`}
    </div>
  `;
}

function saveOwnerProfile(form) {
  const state = getState();
  state.ownerProfile.name = form.name.value.trim();
  state.ownerProfile.mobile = form.mobile.value.trim();
  state.ownerProfile.email = form.email.value.trim();
  saveState(state);
  showToast('Owner profile saved successfully!', 'success');
}


// ---- PROPERTIES VIEW ----

function renderProperties(searchTerm) {
  const state = getState();
  const mainContent = document.getElementById('main-content');
  const query = (searchTerm || '').toLowerCase();

  const typeIcons = { house: '🏠', floor: '🏢', shop: '🏪' };
  const typeBadgeClass = { house: 'badge-blue', floor: 'badge-purple', shop: 'badge-orange' };

  const filtered = state.properties.filter((prop) => {
    if (!query) return true;
    const renterName = prop.currentRenter ? prop.currentRenter.name.toLowerCase() : '';
    return prop.name.toLowerCase().includes(query) ||
           prop.address.toLowerCase().includes(query) ||
           renterName.includes(query) ||
           capitalize(prop.type).toLowerCase().includes(query);
  });

  const cards = filtered.map((prop) => {
    const renter = prop.currentRenter;
    return `
    <div class="property-card card">
      <div class="property-header">
        <h3>${escapeHTML(prop.name)}</h3>
        <span class="badge ${typeBadgeClass[prop.type] || 'badge-secondary'}">${typeIcons[prop.type] || '🏠'} ${capitalize(prop.type)}</span>
      </div>
      <div class="property-body">
        <p class="property-address">📍 ${escapeHTML(prop.address)}</p>
        <div class="property-meta">
          <span>💰 Rent: ${formatCurrencyShort(prop.placeRent)}/mo</span>
          <span>⚡ Rate: ₹${Number(prop.electricityRate).toFixed(2)}/unit</span>
        </div>
        <div class="occupancy-status">
          ${renter
            ? `<span class="badge badge-success">👤 ${escapeHTML(renter.name)}</span>`
            : '<span class="badge badge-secondary">Vacant</span>'}
        </div>
      </div>
      <div class="property-actions">
        <button class="btn btn-sm btn-outline" onclick="openEditPropertyModal('${prop.id}')">✏️ Edit</button>
        <button class="btn btn-sm btn-danger-outline" onclick="deleteProperty('${prop.id}')">🗑️ Delete</button>
        <button class="btn btn-sm btn-info-outline" onclick="generatePropertyCard('${prop.id}')">🪪 View Card</button>
      </div>
    </div>`;
  }).join('');

  mainContent.innerHTML = `
    <div class="view-header">
      <h1>Properties</h1>
      <button class="btn btn-primary" onclick="openAddPropertyModal()">➕ Add Property</button>
    </div>

    ${state.properties.length > 0 ? `
    <div class="search-bar card" style="margin-bottom: 16px; padding: 12px 16px;">
      <input type="text" id="property-search" placeholder="🔍 Search by name, address, renter..." 
             value="${escapeHTML(query)}" oninput="renderProperties(this.value)" 
             style="width: 100%; background: var(--surface-container-high); border: 1px solid var(--border-hairline); border-radius: var(--radius-sm); padding: 10px 14px; color: var(--on-surface); font-size: 14px;">
    </div>` : ''}

    ${state.properties.length === 0 ? `
    <div class="empty-hero">
      <div class="empty-icon">🏠</div>
      <h2>No Properties Yet</h2>
      <p>Add your first rental property to get started.</p>
      <button class="btn btn-primary" onclick="openAddPropertyModal()">➕ Add Property</button>
    </div>` : (filtered.length === 0 ? `
    <div class="empty-hero">
      <div class="empty-icon">🔍</div>
      <h2>No Results</h2>
      <p>No properties match "${escapeHTML(query)}"</p>
    </div>` : `
    <div class="cards-grid">${cards}</div>`)}
  `;
}

function getPropertyFormHTML(property) {
  const p = property || {};
  return `
    <form id="property-form" onsubmit="saveProperty(this, '${p.id || ''}'); return false;">
      <div class="form-group">
        <label for="prop-name">Property Name *</label>
        <input type="text" id="prop-name" name="name" value="${escapeHTML(p.name || '')}" placeholder="e.g. Ground Floor Shop" required>
      </div>
      <div class="form-group">
        <label for="prop-type">Property Type *</label>
        <select id="prop-type" name="type" required>
          <option value="">Select type</option>
          <option value="house" ${p.type === 'house' ? 'selected' : ''}>🏠 House</option>
          <option value="floor" ${p.type === 'floor' ? 'selected' : ''}>🏢 Floor</option>
          <option value="shop" ${p.type === 'shop' ? 'selected' : ''}>🏪 Shop</option>
        </select>
      </div>
      <div class="form-group">
        <label for="prop-address">Address *</label>
        <textarea id="prop-address" name="address" rows="2" placeholder="Full address" required>${escapeHTML(p.address || '')}</textarea>
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label for="prop-rent">Monthly Rent (₹) *</label>
          <input type="number" id="prop-rent" name="placeRent" value="${p.placeRent || ''}" placeholder="e.g. 5000" min="0" step="1" required>
        </div>
        <div class="form-group">
          <label for="prop-elec-rate">Electricity Rate (₹/unit) *</label>
          <input type="number" id="prop-elec-rate" name="electricityRate" value="${p.electricityRate || ''}" placeholder="e.g. 8" min="0" step="0.01" required>
        </div>
      </div>
      <div class="form-group">
        <label for="prop-terms">Terms & Conditions</label>
        <textarea id="prop-terms" name="termsAndConditions" rows="3" placeholder="Any terms or conditions...">${escapeHTML(p.termsAndConditions || '')}</textarea>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">${p.id ? '💾 Update Property' : '➕ Add Property'}</button>
      </div>
    </form>
  `;
}

function openAddPropertyModal() {
  openModal('Add New Property', getPropertyFormHTML());
}

function openEditPropertyModal(propertyId) {
  const state = getState();
  const property = state.properties.find((p) => p.id === propertyId);
  if (!property) { showToast('Property not found.', 'error'); return; }
  openModal('Edit Property', getPropertyFormHTML(property));
}

function saveProperty(form, propertyId) {
  const state = getState();
  const data = {
    name: form.name.value.trim(),
    type: form.type.value,
    address: form.address.value.trim(),
    placeRent: parseFloat(form.placeRent.value) || 0,
    electricityRate: parseFloat(form.electricityRate.value) || 0,
    termsAndConditions: form.termsAndConditions.value.trim(),
  };

  if (!data.name || !data.type || !data.address) {
    showToast('Please fill all required fields.', 'error');
    return;
  }

  if (propertyId) {
    // Update existing
    const idx = state.properties.findIndex((p) => p.id === propertyId);
    if (idx === -1) { showToast('Property not found.', 'error'); return; }
    Object.assign(state.properties[idx], data);
    showToast('Property updated successfully!', 'success');
  } else {
    // Add new
    state.properties.push({
      id: generateId(),
      ...data,
      currentRenter: null,
      archivedRenters: [],
      bills: [],
    });
    showToast('Property added successfully!', 'success');
  }

  saveState(state);
  closeModal();
  renderProperties();
}

function deleteProperty(propertyId) {
  const state = getState();
  const prop = state.properties.find((p) => p.id === propertyId);
  if (!prop) return;

  const hasBills = (prop.bills || []).length > 0;
  const hasRenter = !!prop.currentRenter;
  let msg = `Are you sure you want to delete "${prop.name}"?`;
  if (hasRenter) msg += '\n\n⚠️ This property has an active renter!';
  if (hasBills) msg += '\n\n⚠️ All associated bills will be lost!';

  if (!confirm(msg)) return;

  state.properties = state.properties.filter((p) => p.id !== propertyId);
  saveState(state);
  showToast('Property deleted.', 'info');
  renderProperties();
}


// ---- RENTERS VIEW ----

function renderRenters(searchTerm) {
  const state = getState();
  const mainContent = document.getElementById('main-content');
  const query = (searchTerm || '').toLowerCase();

  const activeRenters = [];
  const archivedRenters = [];

  state.properties.forEach((prop) => {
    if (prop.currentRenter) {
      activeRenters.push({ renter: prop.currentRenter, property: prop });
    }
    (prop.archivedRenters || []).forEach((r) => {
      archivedRenters.push({ renter: r, property: prop });
    });
  });

  const filteredActive = activeRenters.filter(({ renter, property }) => {
    if (!query) return true;
    return renter.name.toLowerCase().includes(query) ||
           property.name.toLowerCase().includes(query) ||
           renter.mobile.includes(query);
  });

  const activeCards = filteredActive.map(({ renter, property }) => {
    const bills = (property.bills || []).filter((b) => b.renterId === renter.id);
    const lastBill = bills[bills.length - 1];
    const lastReading = lastBill ? lastBill.currentUnit : renter.startingMeterReading;
    return `
    <div class="renter-card card">
      <div class="renter-header">
        <h3>👤 ${escapeHTML(renter.name)}</h3>
        <span class="badge badge-blue">${escapeHTML(property.name)}</span>
      </div>
      <div class="renter-body">
        <div class="renter-details">
          <p>📱 ${escapeHTML(renter.mobile)}</p>
          <p>🆔 Aadhar: ${escapeHTML(renter.aadhar)}</p>
          <p>📅 Start: ${renter.rentStartDate ? formatDate(renter.rentStartDate) : (renter.rentStartMonth || '—')}</p>
          <p>💰 Advance: ${formatCurrencyShort(renter.advancePaid)}</p>
          <p>⚡ Last Meter: ${lastReading}</p>
        </div>
      </div>
      <div class="renter-actions">
        <button class="btn btn-sm btn-outline" onclick="openEditRenterModal('${property.id}')">✏️ Edit</button>
        <button class="btn btn-sm btn-info-outline" onclick="navigateTo('billing'); setTimeout(() => selectBillingProperty('${property.id}'), 200)">🧾 View Bills</button>
        <button class="btn btn-sm btn-danger-outline" onclick="openEndTenancyModal('${property.id}')">🚪 End Tenancy</button>
      </div>
    </div>`;
  }).join('');

  const archivedRows = archivedRenters.map(({ renter, property }) => `
    <tr>
      <td>${escapeHTML(renter.name)}</td>
      <td>${escapeHTML(property.name)}</td>
      <td>${renter.rentStartDate ? formatDate(renter.rentStartDate) : (renter.rentStartMonth || '—')}</td>
      <td>${renter.endDate || '—'}</td>
      <td>${formatCurrencyShort(renter.advancePaid)}</td>
    </tr>`).join('');

  mainContent.innerHTML = `
    <div class="view-header">
      <h1>Renters</h1>
      <button class="btn btn-primary" onclick="openAddRenterModal()">➕ Add Renter</button>
    </div>

    ${activeRenters.length > 0 ? `
    <div class="search-bar card" style="margin-bottom: 16px; padding: 12px 16px;">
      <input type="text" id="renter-search" placeholder="🔍 Search by renter name, property, mobile..." 
             value="${escapeHTML(query)}" oninput="renderRenters(this.value)"
             style="width: 100%; background: var(--surface-container-high); border: 1px solid var(--border-hairline); border-radius: var(--radius-sm); padding: 10px 14px; color: var(--on-surface); font-size: 14px;">
    </div>` : ''}

    ${activeRenters.length === 0 ? `
    <div class="empty-hero">
      <div class="empty-icon">👥</div>
      <h2>No Active Renters</h2>
      <p>Add a renter to one of your properties.</p>
      <button class="btn btn-primary" onclick="openAddRenterModal()">➕ Add Renter</button>
    </div>` : (filteredActive.length === 0 ? `
    <div class="empty-hero">
      <div class="empty-icon">🔍</div>
      <h2>No Results</h2>
      <p>No renters match "${escapeHTML(query)}"</p>
    </div>` : `
    <div class="cards-grid">${activeCards}</div>`)}

    ${archivedRenters.length > 0 ? `
    <div class="archived-section">
      <button class="btn btn-outline btn-block" onclick="toggleArchived()">
        📦 Archived Renters (${archivedRenters.length}) <span id="archive-arrow">▼</span>
      </button>
      <div id="archived-content" class="archived-content" style="display:none;">
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Property</th>
                <th>Start</th>
                <th>End</th>
                <th>Advance</th>
              </tr>
            </thead>
            <tbody>${archivedRows}</tbody>
          </table>
        </div>
      </div>
    </div>` : ''}
  `;
}

function toggleArchived() {
  const content = document.getElementById('archived-content');
  const arrow = document.getElementById('archive-arrow');
  if (!content) return;
  if (content.style.display === 'none') {
    content.style.display = 'block';
    if (arrow) arrow.textContent = '▲';
  } else {
    content.style.display = 'none';
    if (arrow) arrow.textContent = '▼';
  }
}

function getRenterFormHTML(renter, properties, selectedPropertyId) {
  const r = renter || {};
  const propertyOptions = properties
    .filter((p) => !p.currentRenter || (selectedPropertyId && p.id === selectedPropertyId))
    .map((p) => `<option value="${p.id}" ${p.id === selectedPropertyId ? 'selected' : ''}>${escapeHTML(p.name)}</option>`)
    .join('');

  return `
    <form id="renter-form" onsubmit="saveRenter(this, '${selectedPropertyId || ''}'); return false;">
      <div class="form-group">
        <label for="renter-property">Assign to Property *</label>
        <select id="renter-property" name="propertyId" required ${selectedPropertyId ? 'disabled' : ''}>
          <option value="">Select property</option>
          ${propertyOptions}
        </select>
        ${selectedPropertyId ? `<input type="hidden" name="propertyIdHidden" value="${selectedPropertyId}">` : ''}
      </div>
      <div class="form-group">
        <label for="renter-name">Full Name (incl. S/O, D/O etc.) *</label>
        <input type="text" id="renter-name" name="name" value="${escapeHTML(r.name || '')}" placeholder="e.g. Ravi Kumar S/O Shyam" required>
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label for="renter-mobile">Mobile Number *</label>
          <input type="tel" id="renter-mobile" name="mobile" value="${escapeHTML(r.mobile || '')}" placeholder="10-digit" pattern="[0-9]{10}" title="Enter a valid 10-digit number" required>
        </div>
        <div class="form-group">
          <label for="renter-aadhar">Aadhar Number *</label>
          <input type="text" id="renter-aadhar" name="aadhar" value="${escapeHTML(r.aadhar || '')}" placeholder="XXXX-XXXX-XXXX or 12 digits" required>
        </div>
      </div>
      <div class="form-group">
        <label for="renter-address">Permanent Address *</label>
        <textarea id="renter-address" name="permanentAddress" rows="2" placeholder="Full permanent address" required>${escapeHTML(r.permanentAddress || '')}</textarea>
      </div>
      <div class="form-grid">
        <div class="form-group">
          <label for="renter-start">Rent Start Date *</label>
          <input type="date" id="renter-start" name="rentStartDate" value="${r.rentStartDate || (r.rentStartMonth ? r.rentStartMonth + '-01' : '')}" required>
        </div>
        <div class="form-group">
          <label for="renter-advance">Advance Paid (₹) *</label>
          <input type="number" id="renter-advance" name="advancePaid" value="${r.advancePaid || ''}" placeholder="e.g. 10000" min="0" step="1" required>
        </div>
      </div>
      <div class="form-group">
        <label for="renter-meter">Starting Meter Reading *</label>
        <input type="number" id="renter-meter" name="startingMeterReading" value="${r.startingMeterReading || ''}" placeholder="e.g. 1250" min="0" step="1" required>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">${r.id ? '💾 Update Renter' : '➕ Add Renter'}</button>
      </div>
    </form>
  `;
}

function openAddRenterModal() {
  const state = getState();
  const vacantProperties = state.properties.filter((p) => !p.currentRenter);
  if (vacantProperties.length === 0 && state.properties.length > 0) {
    showToast('All properties are occupied. Free up a property first.', 'error');
    return;
  }
  if (state.properties.length === 0) {
    showToast('Add a property first before adding a renter.', 'error');
    return;
  }
  openModal('Add New Renter', getRenterFormHTML(null, state.properties, ''));
}

function openEditRenterModal(propertyId) {
  const state = getState();
  const property = state.properties.find((p) => p.id === propertyId);
  if (!property || !property.currentRenter) {
    showToast('No renter found for this property.', 'error');
    return;
  }
  openModal('Edit Renter', getRenterFormHTML(property.currentRenter, state.properties, propertyId));
}

function validateAadhar(value) {
  const cleaned = value.replace(/[-\s]/g, '');
  return /^\d{12}$/.test(cleaned);
}

function formatAadhar(value) {
  const cleaned = value.replace(/[-\s]/g, '');
  if (cleaned.length === 12) {
    return cleaned.replace(/(\d{4})(\d{4})(\d{4})/, '$1-$2-$3');
  }
  return value;
}

function saveRenter(form, existingPropertyId) {
  const state = getState();
  const propertyId = existingPropertyId || form.propertyId?.value || form.propertyIdHidden?.value || '';

  if (!propertyId) {
    showToast('Please select a property.', 'error');
    return;
  }

  const propIdx = state.properties.findIndex((p) => p.id === propertyId);
  if (propIdx === -1) { showToast('Property not found.', 'error'); return; }

  // Validate Aadhar
  const aadharVal = form.aadhar.value.trim();
  if (!validateAadhar(aadharVal)) {
    showToast('Invalid Aadhar. Enter 12 digits (XXXX-XXXX-XXXX or plain).', 'error');
    return;
  }

  // Validate mobile
  const mobileVal = form.mobile.value.trim();
  if (!/^\d{10}$/.test(mobileVal)) {
    showToast('Invalid mobile number. Enter 10 digits.', 'error');
    return;
  }

  const data = {
    name: form.name.value.trim(),
    mobile: mobileVal,
    aadhar: formatAadhar(aadharVal),
    permanentAddress: form.permanentAddress.value.trim(),
    rentStartDate: form.rentStartDate.value,
    rentStartMonth: form.rentStartDate.value.slice(0, 7),
    advancePaid: parseFloat(form.advancePaid.value) || 0,
    startingMeterReading: parseFloat(form.startingMeterReading.value) || 0,
  };

  if (state.properties[propIdx].currentRenter) {
    // Updating existing renter
    Object.assign(state.properties[propIdx].currentRenter, data);
    showToast('Renter updated successfully!', 'success');
  } else {
    // New renter
    state.properties[propIdx].currentRenter = {
      id: generateId(),
      ...data,
    };
    showToast('Renter added successfully!', 'success');
  }

  saveState(state);
  closeModal();
  renderRenters();
}

// Legacy alias — redirects to the new modal-based workflow
function endTenancy(propertyId) {
  openEndTenancyModal(propertyId);
}


// ---- BILLING VIEW ----

let selectedBillingPropertyId = '';

function selectBillingProperty(propertyId) {
  selectedBillingPropertyId = propertyId;
  const selector = document.getElementById('billing-property-select');
  if (selector) {
    selector.value = propertyId;
    onBillingPropertyChange(propertyId);
  }
}

function renderBilling(searchTerm) {
  const state = getState();
  const mainContent = document.getElementById('main-content');
  const query = (searchTerm || '').toLowerCase();

  // Properties with active renters
  const propsWithRenters = state.properties.filter((p) => p.currentRenter);

  const filteredProps = propsWithRenters.filter((p) => {
    if (!query) return true;
    return p.name.toLowerCase().includes(query) ||
           p.currentRenter.name.toLowerCase().includes(query);
  });

  const options = filteredProps.map((p) =>
    `<option value="${p.id}" ${p.id === selectedBillingPropertyId ? 'selected' : ''}>${escapeHTML(p.name)} — ${escapeHTML(p.currentRenter.name)}</option>`
  ).join('');

  mainContent.innerHTML = `
    <div class="view-header">
      <h1>Billing</h1>
    </div>

    ${propsWithRenters.length > 0 ? `
    <div class="search-bar card" style="margin-bottom: 16px; padding: 12px 16px;">
      <input type="text" id="billing-search" placeholder="🔍 Search property or renter name..." 
             value="${escapeHTML(query)}" oninput="renderBilling(this.value)"
             style="width: 100%; background: var(--surface-container-high); border: 1px solid var(--border-hairline); border-radius: var(--radius-sm); padding: 10px 14px; color: var(--on-surface); font-size: 14px;">
    </div>` : ''}

    <div class="card">
      <div class="form-group">
        <label for="billing-property-select">Select Property / Renter</label>
        <select id="billing-property-select" onchange="onBillingPropertyChange(this.value)">
          <option value="">— Select a property —</option>
          ${options}
        </select>
        ${filteredProps.length === 0 ? '<p class="form-hint text-danger mt-1">No matches found.</p>' : ''}
      </div>
    </div>

    <div id="billing-content"></div>
  `;

  if (selectedBillingPropertyId) {
    setTimeout(() => onBillingPropertyChange(selectedBillingPropertyId), 50);
  }
}

function onBillingPropertyChange(propertyId) {
  selectedBillingPropertyId = propertyId;
  const container = document.getElementById('billing-content');
  if (!container) return;

  if (!propertyId) {
    container.innerHTML = '<p class="empty-state">Select a property to manage billing.</p>';
    return;
  }

  const state = getState();
  const prop = state.properties.find((p) => p.id === propertyId);
  if (!prop || !prop.currentRenter) {
    container.innerHTML = '<p class="empty-state">No active renter for this property.</p>';
    return;
  }

  const renter = prop.currentRenter;
  const bills = (prop.bills || []).filter((b) => b.renterId === renter.id);
  const lastBill = bills[bills.length - 1];
  const previousReading = lastBill ? lastBill.currentUnit : renter.startingMeterReading;
  const isShop = prop.type === 'shop';

  // Renter info summary
  const renterInfoHTML = `
    <div class="card renter-info-card">
      <h3>Renter Information</h3>
      <div class="info-grid">
        <p><strong>Name:</strong> ${escapeHTML(renter.name)}</p>
        <p><strong>Mobile:</strong> ${escapeHTML(renter.mobile)}</p>
        <p><strong>Property:</strong> ${escapeHTML(prop.name)}</p>
        <p><strong>Rent Start:</strong> ${renter.rentStartDate ? formatDate(renter.rentStartDate) : (renter.rentStartMonth || '—')}</p>
        <p><strong>Last Meter Reading:</strong> ${previousReading}</p>
        <p><strong>Monthly Rent:</strong> ${formatCurrencyShort(prop.placeRent)}</p>
      </div>
    </div>
  `;

  // New bill form
  const today = new Date().toISOString().slice(0, 10);
  const newBillFormHTML = `
    <div class="card billing-form-card">
      <h3>📝 Generate New Bill</h3>
      <form id="new-bill-form" onsubmit="finalizeBill('${propertyId}', this); return false;">
        <div class="form-grid billing-inputs">
          <div class="form-group">
            <label for="bill-current-reading">Current Meter Reading *</label>
            <input type="number" id="bill-current-reading" name="currentReading"
              min="${previousReading}" step="1" placeholder="e.g. ${previousReading + 100}"
              oninput="updateBillingPreview('${propertyId}')" required>
          </div>
          ${!isShop ? `
          <div class="form-group">
            <label for="bill-water">Water Charge (₹)</label>
            <input type="number" id="bill-water" name="waterCharge" value="0" min="0" step="1"
              oninput="updateBillingPreview('${propertyId}')">
          </div>` : ''}
          <!-- Rent paid removed, initially 0 -->
          <div class="form-group">
            <label for="bill-received-date">Received Date *</label>
            <input type="date" id="bill-received-date" name="receivedDate" value="${today}" required>
          </div>
        </div>

        <div class="billing-preview card" id="billing-preview">
          <h4>📊 Calculation Preview</h4>
          <div class="preview-grid">
            <div class="preview-item">
              <span>Previous Reading</span>
              <strong>${previousReading}</strong>
            </div>
            <div class="preview-item">
              <span>Current Reading</span>
              <strong id="pv-current">—</strong>
            </div>
            <div class="preview-item">
              <span>Units Consumed</span>
              <strong id="pv-units">—</strong>
            </div>
            <div class="preview-item">
              <span>Electricity (${previousReading} × ₹${prop.electricityRate})</span>
              <strong id="pv-elec">—</strong>
            </div>
            ${!isShop ? `
            <div class="preview-item">
              <span>Water Charge</span>
              <strong id="pv-water">₹0</strong>
            </div>` : ''}
            <div class="preview-item">
              <span>Place Rent</span>
              <strong>${formatCurrencyShort(prop.placeRent)}</strong>
            </div>
            <div class="preview-item preview-total">
              <span>Total Amount</span>
              <strong id="pv-total">—</strong>
            </div>
          </div>
        </div>

        <button type="submit" class="btn btn-primary btn-block">✅ Finalize Bill</button>
      </form>
    </div>
  `;

  // Bills table
  const billsTableHTML = renderBillsTable(prop, renter);

  // Download buttons
  const downloadHTML = `
    <div class="card download-section">
      <h3>📥 Download Options</h3>
      <div class="actions-grid">
        <button class="btn btn-info" onclick="exportRenterToExcel('${propertyId}')">📊 Export Excel Sheet</button>
      </div>
    </div>
  `;

  container.innerHTML = renterInfoHTML + newBillFormHTML + billsTableHTML + downloadHTML;
}

function updateBillingPreview(propertyId) {
  const state = getState();
  const prop = state.properties.find((p) => p.id === propertyId);
  if (!prop) return;

  const renter = prop.currentRenter;
  const bills = (prop.bills || []).filter((b) => b.renterId === renter.id);
  const lastBill = bills[bills.length - 1];
  const previousReading = lastBill ? lastBill.currentUnit : renter.startingMeterReading;
  const isShop = prop.type === 'shop';

  const currentReadingEl = document.getElementById('bill-current-reading');
  const waterEl = document.getElementById('bill-water');

  const currentReading = parseFloat(currentReadingEl?.value) || 0;
  const waterCharge = isShop ? 0 : (parseFloat(waterEl?.value) || 0);
  const units = Math.max(0, currentReading - previousReading);
  const elecAmount = units * prop.electricityRate;
  const total = prop.placeRent + elecAmount + waterCharge;

  const pvCurrent = document.getElementById('pv-current');
  const pvUnits = document.getElementById('pv-units');
  const pvElec = document.getElementById('pv-elec');
  const pvWater = document.getElementById('pv-water');
  const pvTotal = document.getElementById('pv-total');

  if (pvCurrent) pvCurrent.textContent = currentReading || '—';
  if (pvUnits) pvUnits.textContent = units;
  if (pvElec) pvElec.textContent = formatCurrencyShort(elecAmount);
  if (pvWater) pvWater.textContent = formatCurrencyShort(waterCharge);
  if (pvTotal) pvTotal.textContent = formatCurrencyShort(total);
}

function finalizeBill(propertyId, form) {
  const state = getState();
  const propIdx = state.properties.findIndex((p) => p.id === propertyId);
  if (propIdx === -1) { showToast('Property not found.', 'error'); return; }

  const prop = state.properties[propIdx];
  const renter = prop.currentRenter;
  if (!renter) { showToast('No active renter.', 'error'); return; }

  const bills = (prop.bills || []).filter((b) => b.renterId === renter.id);
  const lastBill = bills[bills.length - 1];
  const previousReading = lastBill ? lastBill.currentUnit : renter.startingMeterReading;
  const isShop = prop.type === 'shop';

  const currentReading = parseFloat(form.currentReading.value);
  const waterCharge = isShop ? 0 : (parseFloat(form.waterCharge?.value) || 0);
  const rentPaid = 0;
  const receivedDate = form.receivedDate.value;

  // Validate
  if (isNaN(currentReading) || currentReading < previousReading) {
    showToast(`Current reading must be ≥ ${previousReading}.`, 'error');
    return;
  }
  if (!receivedDate) {
    showToast('Please enter a received date.', 'error');
    return;
  }

  // Billing month = current month, rent of month = previous month
  const now = new Date();
  const billingMonth = now.getMonth();
  const billingYear = now.getFullYear();

  // Rent-of-month is previous month
  let rentOfMonth = billingMonth - 1;
  let rentOfYear = billingYear;
  if (rentOfMonth < 0) {
    rentOfMonth = 11;
    rentOfYear = billingYear - 1;
  }

  // Calculate amounts
  const unitsConsumed = currentReading - previousReading;
  const electricityAmount = unitsConsumed * prop.electricityRate;
  const totalAmount = prop.placeRent + electricityAmount + waterCharge;
  const balanceAmount = totalAmount - rentPaid;

  const bill = {
    id: generateId(),
    renterId: renter.id,
    renterName: renter.name,
    billingMonth,
    rentOfMonth,
    billingYear,
    rentOfYear,
    receivedDate,
    rentPaid,
    amountOfMonth: prop.placeRent,
    previousUnit: previousReading,
    currentUnit: currentReading,
    unitsConsumed,
    snapshotElectricityRate: prop.electricityRate,
    snapshotPlaceRent: prop.placeRent,
    electricityAmount,
    waterAmount: isShop ? null : waterCharge,
    totalAmount,
    balanceAmount,
    payments: [],
    totalPaid: 0,
    generatedDate: now.toISOString().slice(0, 10),
    isFinalized: true,
  };

  if (!prop.bills) prop.bills = [];
  prop.bills.push(bill);
  state.properties[propIdx] = prop;
  saveState(state);

  showToast(`Bill generated for ${getMonthName(rentOfMonth)} ${rentOfYear}!`, 'success');
  onBillingPropertyChange(propertyId);
}

function renderBillsTable(prop, renter) {
  const bills = (prop.bills || []).filter((b) => b.renterId === renter.id);

  if (bills.length === 0) {
    return '<div class="card"><h3>📋 Monthly Bills</h3><p class="empty-state">No bills generated yet for this renter.</p></div>';
  }

  // Compute totals
  let totalRentPaid = 0, totalAmountOfMonth = 0, totalElec = 0, totalWater = 0, totalAmount = 0, totalBalance = 0, totalPaidAll = 0;

  const rows = bills.map((b) => {
    totalRentPaid += b.totalPaid || 0;
    totalAmountOfMonth += b.amountOfMonth || 0;
    totalElec += b.electricityAmount || 0;
    totalWater += (b.waterAmount || 0);
    totalAmount += b.totalAmount || 0;
    totalBalance += b.balanceAmount || 0;
    totalPaidAll += b.totalPaid || 0;

    return `
    <tr class="swipe-row">
      <div class="swipe-action swipe-action-right">💳<br>Pay</div>
      <div class="swipe-action swipe-action-left">💬<br>Share</div>
      <td>${getMonthName(b.billingMonth)} ${b.billingYear}</td>
      <td>${getMonthName(b.rentOfMonth)} ${b.rentOfYear}</td>
      <td>${formatDate(b.receivedDate)}</td>
      <td>${formatCurrency(b.amountOfMonth)}</td>
      <td>${b.previousUnit}</td>
      <td>${b.currentUnit}</td>
      <td>${b.unitsConsumed}</td>
      <td>₹${b.snapshotElectricityRate}</td>
      <td>${formatCurrency(b.electricityAmount)}</td>
      <td>${b.waterAmount != null ? formatCurrency(b.waterAmount) : '—'}</td>
      <td>${formatCurrency(b.totalAmount)}</td>
      <td>${formatCurrency(b.totalPaid)}</td>
      <td class="${b.balanceAmount > 0 ? 'text-danger' : 'text-success'}">${formatCurrency(b.balanceAmount)}</td>
      <td>
        <div class="bill-row-actions">
          ${b.balanceAmount > 0 ? `<button class="btn btn-xs btn-outline" data-swipe-pay onclick="recordPayment('${prop.id}', '${b.id}')">💳 Paid amount</button>` : ''}
          <button class="btn btn-xs btn-info-outline" data-swipe-wa onclick="shareBillOnWhatsApp('${prop.id}', '${b.id}')">💬 WhatsApp</button>
          <button class="btn btn-xs btn-outline" onclick="downloadBillPdf('${prop.id}', '${b.id}')">📄 PDF</button>
          <button class="btn btn-xs btn-outline" onclick="printBill('${prop.id}', '${b.id}')">🖨️ Print</button>
        </div>
      </td>
    </tr>`;
  }).join('');

  return `
    <div class="card">
      <h3>📋 Monthly Bills</h3>
      <div class="table-responsive">
        <table class="data-table bills-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>Rent Of Month</th>
              <th>Received Date</th>
              <th>Amount Of Month</th>
              <th>Prev Unit</th>
              <th>Curr Unit</th>
              <th>Units</th>
              <th>Rate</th>
              <th>Elec Amount</th>
              <th>Water</th>
              <th>Total Amount</th>
              <th>Paid</th>
              <th>Balance</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
          <tfoot>
            <tr class="totals-row">
              <td colspan="3"><strong>TOTAL</strong></td>
              <td><strong>${formatCurrency(totalAmountOfMonth)}</strong></td>
              <td colspan="4"></td>
              <td><strong>${formatCurrency(totalElec)}</strong></td>
              <td><strong>${formatCurrency(totalWater)}</strong></td>
              <td><strong>${formatCurrency(totalAmount)}</strong></td>
              <td><strong>${formatCurrency(totalPaidAll)}</strong></td>
              <td class="${totalBalance > 0 ? 'text-danger' : 'text-success'}"><strong>${formatCurrency(totalBalance)}</strong></td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;
}

function recordPayment(propertyId, billId) {
  const state = getState();
  const prop = state.properties.find((p) => p.id === propertyId);
  if (!prop) return;

  const bill = (prop.bills || []).find((b) => b.id === billId);
  if (!bill) return;

  const today = new Date().toISOString().slice(0, 10);

  openModal('Record Payment', `
    <div class="payment-info">
      <p><strong>Bill:</strong> ${getMonthName(bill.rentOfMonth)} ${bill.rentOfYear}</p>
      <p><strong>Total Amount:</strong> ${formatCurrency(bill.totalAmount)}</p>
      <p><strong>Already Paid:</strong> ${formatCurrency(bill.totalPaid)}</p>
      <p><strong>Balance Due:</strong> ${formatCurrency(bill.balanceAmount)}</p>
    </div>
    <form id="payment-form" onsubmit="savePayment('${propertyId}', '${billId}', this); return false;">
      <div class="form-group">
        <label for="payment-amount">Payment Amount (₹) *</label>
        <input type="number" id="payment-amount" name="amount" min="1" max="${bill.balanceAmount}" step="1" placeholder="Amount" required>
      </div>
      <div class="form-group">
        <label for="payment-date">Payment Date *</label>
        <input type="date" id="payment-date" name="date" value="${today}" required>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button type="submit" class="btn btn-primary">💳 Record Payment</button>
      </div>
    </form>
  `);
}

function savePayment(propertyId, billId, form) {
  const state = getState();
  const propIdx = state.properties.findIndex((p) => p.id === propertyId);
  if (propIdx === -1) return;

  const billIdx = (state.properties[propIdx].bills || []).findIndex((b) => b.id === billId);
  if (billIdx === -1) return;

  const amount = parseFloat(form.amount.value) || 0;
  const date = form.date.value;

  if (amount <= 0) { showToast('Enter a valid amount.', 'error'); return; }

  const bill = state.properties[propIdx].bills[billIdx];
  if (amount > bill.balanceAmount) {
    showToast(`Amount cannot exceed balance of ${formatCurrency(bill.balanceAmount)}.`, 'error');
    return;
  }

  bill.payments.push({ date, amount });
  bill.totalPaid += amount;
  bill.balanceAmount = bill.totalAmount - bill.totalPaid;

  saveState(state);
  closeModal();
  showToast(`Payment of ${formatCurrency(amount)} recorded.`, 'success');
  onBillingPropertyChange(propertyId);
}

// ---- BILL PDF GENERATION ----

function computeTotal(b) {
  const electricity = +(b.units * b.rate).toFixed(2);
  const total = +(b.placeRent + electricity + b.waterCharge).toFixed(2);
  return { electricity, total };
}

function inr(n) {
  return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function generateBillPdf(b) {
  if (!window.jspdf) {
    throw new Error("jsPDF missing");
  }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const w = doc.internal.pageSize.getWidth();
  const M = 56;
  let y = 72;

  // Title
  doc.setFont("times", "bold");
  doc.setFontSize(18);
  doc.text("MONTHLY RENT BILL", w / 2, y, { align: "center" });
  y += 8;
  doc.setDrawColor(192, 146, 61);
  doc.setLineWidth(1.2);
  doc.line(M, y, w - M, y);
  doc.line(M, y + 3, w - M, y + 3);
  y += 24;

  // Owner / Property columns
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text("OWNER", M, y);
  doc.text("PROPERTY", w / 2, y);
  doc.setTextColor(20);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text(b.ownerName, M, y + 16);
  doc.text(b.ownerPhone, M, y + 32);
  doc.text(b.propertyName, w / 2, y + 16);
  doc.text(b.propertyAddress, w / 2, y + 32);
  y += 52;

  doc.setDrawColor(60);
  doc.setLineWidth(0.5);
  doc.line(M, y, w - M, y);
  y += 16;

  // Tenant block
  doc.setFontSize(10);
  const tenantLines = [
    ["Tenant:", b.tenantName],
    ["Mobile:", b.tenantMobile],
    ["Billing Month:", b.billingMonth],
    ["Rent For:", b.rentFor],
  ];
  for (const [k, v] of tenantLines) {
    doc.setTextColor(120);
    doc.text(k, M, y);
    doc.setTextColor(20);
    doc.text(v, M + 90, y);
    y += 15;
  }
  y += 6;
  doc.line(M, y, w - M, y);
  y += 20;

  // Items header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text("ITEM", M, y);
  doc.text("DETAILS", M + 160, y);
  doc.text("AMOUNT", w - M, y, { align: "right" });
  y += 6;
  doc.setLineWidth(0.6);
  doc.line(M, y, w - M, y);
  y += 16;

  const { electricity, total } = computeTotal(b);
  const items = [
    ["Place Rent", "Monthly", inr(b.placeRent)],
    ["Electricity", `${b.units} units × ₹${b.rate.toFixed(2)}`, inr(electricity)],
    ["Water Charge", "Fixed", inr(b.waterCharge)],
  ];
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(20);
  for (const [item, details, amt] of items) {
    doc.text(item, M, y);
    doc.setTextColor(90);
    doc.text(details, M + 160, y);
    doc.setTextColor(20);
    doc.text(amt, w - M, y, { align: "right" });
    y += 16;
    doc.setDrawColor(220);
    doc.setLineWidth(0.3);
    doc.line(M, y - 6, w - M, y - 6);
  }

  // Total
  y += 6;
  doc.setDrawColor(192, 146, 61);
  doc.setLineWidth(1.2);
  doc.line(M, y, w - M, y);
  doc.line(M, y + 3, w - M, y + 3);
  y += 22;
  doc.setFont("times", "bold");
  doc.setFontSize(14);
  doc.text("TOTAL", M, y);
  doc.text(inr(total), w - M, y, { align: "right" });

  // Footer meta
  y += 32;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text(`Meter: ${b.meterPrev} → ${b.meterCurrent}  (${b.units} units)`, M, y);
  doc.text(`Date Generated: ${b.dateGenerated}`, w - M, y, { align: "right" });

  // Stamp
  doc.setDrawColor(b.status === "PAID" ? 47 : b.status === "DUE" ? 177 : 192, b.status === "PAID" ? 110 : b.status === "DUE" ? 75 : 146, b.status === "PAID" ? 86 : b.status === "DUE" ? 54 : 61);
  doc.setLineWidth(1.5);
  const sx = w - M - 40;
  const sy = 100;
  doc.circle(sx, sy, 34);
  doc.setFont("times", "bold");
  doc.setFontSize(14);
  doc.setTextColor(
    b.status === "PAID" ? 47 : b.status === "DUE" ? 177 : 192,
    b.status === "PAID" ? 110 : b.status === "DUE" ? 75 : 146,
    b.status === "PAID" ? 86 : b.status === "DUE" ? 54 : 61
  );
  doc.text(b.status, sx, sy + 5, { align: "center" });

  return doc;
}

function billTextSummary(b) {
  const { electricity, total } = computeTotal(b);
  return [
    `*Monthly Rent Bill*`,
    `${b.propertyName} · ${b.billingMonth}`,
    `Rent for: ${b.rentFor}`,
    ``,
    `Tenant: ${b.tenantName}`,
    ``,
    `Place Rent:  ${inr(b.placeRent)}`,
    `Electricity: ${inr(electricity)}  (${b.units} × ₹${b.rate.toFixed(2)})`,
    `Water:       ${inr(b.waterCharge)}`,
    `---------------------------`,
    `*Total:      ${inr(total)}*`,
    ``,
    `Meter: ${b.meterPrev} → ${b.meterCurrent}`,
    `Status: ${b.status}`,
    `— Rent Calc`,
  ].join("\n");
}

function getBillDataPayload(propertyId, billId) {
  const state = getState();
  const prop = state.properties.find((p) => p.id === propertyId);
  if (!prop) { showToast('Property not found.', 'error'); return null; }
  const bill = (prop.bills || []).find((b) => b.id === billId);
  if (!bill) { showToast('Bill not found.', 'error'); return null; }
  const owner = state.ownerProfile || {};
  
  let renter = {};
  if (prop.currentRenter && prop.currentRenter.id === bill.renterId) {
    renter = prop.currentRenter;
  } else {
    renter = (prop.archivedRenters || []).find((r) => r.id === bill.renterId) || {};
  }

  return {
    ownerName: owner.name || 'Owner',
    ownerPhone: owner.mobile || '',
    propertyName: prop.name || 'Property',
    propertyAddress: prop.address || '',
    tenantName: bill.renterName || 'Tenant',
    tenantMobile: renter.mobile || '',
    billingMonth: `${getMonthName(bill.billingMonth)} ${bill.billingYear}`,
    rentFor: `${getMonthName(bill.rentOfMonth)} ${bill.rentOfYear}`,
    placeRent: bill.snapshotPlaceRent || 0,
    units: bill.unitsConsumed || 0,
    rate: bill.snapshotElectricityRate || 0,
    waterCharge: bill.waterAmount || 0,
    meterPrev: bill.previousUnit || 0,
    meterCurrent: bill.currentUnit || 0,
    dateGenerated: formatDate(bill.generatedDate),
    status: bill.balanceAmount <= 0 ? "PAID" : bill.totalPaid > 0 ? "PARTIAL" : "DUE"
  };
}

async function shareBillOnWhatsApp(propertyId, billId) {
  const b = getBillDataPayload(propertyId, billId);
  if (!b) return;

  const text = billTextSummary(b);
  const filename = `Bill-${b.tenantName.split(" ")[0] || "Tenant"}-${b.billingMonth.replace(/\s+/g, "")}.pdf`;
  
  let doc = null;
  let file = null;

  try {
    doc = generateBillPdf(b);
    const blob = doc.output("blob");
    file = new File([blob], filename, { type: "application/pdf" });
  } catch (err) {
    console.warn("PDF generation failed, falling back to text-only WhatsApp share.");
  }

  const nav = navigator;
  if (
    file &&
    typeof nav.share === "function" &&
    typeof nav.canShare === "function" &&
    nav.canShare({ files: [file] })
  ) {
    try {
      await nav.share({
        files: [file],
        title: "Monthly Rent Bill",
        text,
      });
      return { method: "native-share" };
    } catch (err) {
      if (err.name === "AbortError") {
        return { method: "cancelled" };
      }
    }
  }

  if (file && doc) {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } else {
    showToast("PDF Library missing. Generating text-only WhatsApp message.", "info");
  }

  const cleanPhone = (b.tenantMobile || "").replace(/[^\d]/g, "");
  let finalPhone = cleanPhone;
  if (finalPhone.length === 10) finalPhone = '91' + finalPhone;
  const waUrl = finalPhone
    ? `https://wa.me/${finalPhone}?text=${encodeURIComponent(text)}`
    : `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(waUrl, "_blank", "noopener,noreferrer");
  return { method: "download-and-link" };
}

function downloadBillPdf(propertyId, billId) {
  const b = getBillDataPayload(propertyId, billId);
  if (!b) return;
  try {
    const doc = generateBillPdf(b);
    const filename = `Bill-${b.tenantName.split(" ")[0] || "Tenant"}-${b.billingMonth.replace(/\s+/g, "")}.pdf`;
    doc.save(filename);
  } catch (err) {
    showToast("PDF Library is missing. Please check your internet connection.", "error");
  }
}


// ---- PROPERTY CARD PDF ----

function generatePropertyCard(propertyId) {
  const state = getState();
  const prop = state.properties.find((p) => p.id === propertyId);
  if (!prop) { showToast('Property not found.', 'error'); return; }

  const owner = state.ownerProfile;
  const typeLabel = capitalize(prop.type);
  
  let occupancyHtml = '<span class="status-unpaid">Vacant</span>';
  if (prop.currentRenter) {
    occupancyHtml = `<span class="status-paid">Occupied by ${prop.currentRenter.name}</span>`;
  }

  const html = `
    <div class="property-profile-card">
      <div style="border-bottom: 1px solid var(--border-hairline); padding-bottom: 16px; margin-bottom: 16px;">
        <h3 style="margin: 0; color: var(--primary);">${prop.name}</h3>
        <p style="margin: 4px 0 0; color: var(--text-secondary); font-size: 14px;">📍 ${prop.address}</p>
      </div>
      
      <div class="info-grid" style="margin-bottom: 24px;">
        <div class="preview-item">
          <span>Property Type</span>
          <strong>${typeLabel}</strong>
        </div>
        <div class="preview-item">
          <span>Monthly Rent</span>
          <strong>${formatCurrency(prop.placeRent)}</strong>
        </div>
        <div class="preview-item">
          <span>Electricity Rate</span>
          <strong>₹${prop.electricityRate} / unit</strong>
        </div>
        <div class="preview-item">
          <span>Status</span>
          <strong>${occupancyHtml}</strong>
        </div>
      </div>
      
      ${prop.termsAndConditions ? `
        <div style="margin-bottom: 24px;">
          <h4 style="margin: 0 0 8px; font-size: 14px; text-transform: uppercase; color: var(--text-muted);">Terms & Conditions</h4>
          <p style="margin: 0; font-size: 14px; line-height: 1.5; color: var(--on-surface-variant); padding: 12px; background: var(--surface-container-high); border-radius: var(--radius-sm);">${escapeHTML(prop.termsAndConditions)}</p>
        </div>
      ` : ''}
      
      <div style="border-top: 1px solid var(--border-hairline); padding-top: 16px;">
        <h4 style="margin: 0 0 12px; font-size: 14px; text-transform: uppercase; color: var(--text-muted);">Owner Contact</h4>
        <div style="display: flex; gap: 16px; font-size: 14px;">
          ${owner.name ? `<div>👤 ${owner.name}</div>` : ''}
          ${owner.mobile ? `<div>📞 ${owner.mobile}</div>` : ''}
          ${owner.email ? `<div>✉️ ${owner.email}</div>` : ''}
        </div>
      </div>
    </div>
  `;

  openModal('Property Details', html);
}


// ---- EXCEL EXPORT ----

/**
 * Export ALL data as a multi-sheet xlsx workbook.
 */
function exportAllToExcel() {
  const state = getState();

  if (state.properties.length === 0) {
    showToast('No data to export.', 'info');
    return;
  }

  try {
    const wb = XLSX.utils.book_new();

    // Summary sheet
    const summaryData = [
      ['RENT CALCULATOR — FULL EXPORT'],
      ['Generated', new Date().toLocaleDateString('en-IN')],
      [],
      ['Owner Name', state.ownerProfile.name],
      ['Mobile', state.ownerProfile.mobile],
      ['Email', state.ownerProfile.email],
      [],
      ['PROPERTIES SUMMARY'],
      ['Name', 'Type', 'Address', 'Monthly Rent', 'Elec Rate', 'Current Renter', 'Total Bills', 'Total Collected'],
    ];

    state.properties.forEach((prop) => {
      const bills = prop.bills || [];
      const totalCollected = bills.reduce((s, b) => s + (b.totalPaid || 0), 0);
      summaryData.push([
        prop.name,
        capitalize(prop.type),
        prop.address,
        prop.placeRent,
        prop.electricityRate,
        prop.currentRenter ? prop.currentRenter.name : 'Vacant',
        bills.length,
        totalCollected,
      ]);
    });

    const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
    summaryWs['!cols'] = [
      { wch: 20 }, { wch: 10 }, { wch: 30 }, { wch: 14 },
      { wch: 10 }, { wch: 20 }, { wch: 12 }, { wch: 16 },
    ];
    XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

    // Per-property renter sheets
    state.properties.forEach((prop) => {
      const renter = prop.currentRenter;
      if (!renter) return;

      const ws = buildRenterSheet(prop, renter);
      const sheetName = (prop.name || 'Property').substring(0, 28).replace(/[\\\/\?\*\[\]]/g, '_');
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
    });

    XLSX.writeFile(wb, `Rent_Records_${new Date().toISOString().slice(0, 10)}.xlsx`);
    showToast('Excel exported successfully!', 'success');
  } catch (err) {
    console.error('Excel export error:', err);
    showToast('Failed to export Excel. Make sure SheetJS is loaded.', 'error');
  }
}

/**
 * Export a single renter's sheet.
 */
function exportRenterToExcel(propertyId) {
  const state = getState();
  const prop = state.properties.find((p) => p.id === propertyId);
  if (!prop) { showToast('Property not found.', 'error'); return; }

  const renter = prop.currentRenter;
  if (!renter) { showToast('No active renter.', 'error'); return; }

  try {
    const wb = XLSX.utils.book_new();
    const ws = buildRenterSheet(prop, renter);
    const sheetName = (renter.name || 'Renter').substring(0, 28).replace(/[\\\/\?\*\[\]]/g, '_');
    XLSX.utils.book_append_sheet(wb, ws, sheetName);

    XLSX.writeFile(wb, `Rent_${renter.name.replace(/\s+/g, '_')}_${prop.name.replace(/\s+/g, '_')}.xlsx`);
    showToast('Excel sheet exported!', 'success');
  } catch (err) {
    console.error('Excel export error:', err);
    showToast('Failed to export Excel.', 'error');
  }
}

/**
 * Build an AOA sheet for a renter, matching the demo Excel format.
 */
function buildRenterSheet(prop, renter) {
  const state = getState();
  const owner = state.ownerProfile;
  const bills = (prop.bills || []).filter((b) => b.renterId === renter.id);

  const aoa = [];

  // Header section
  aoa.push(['RENT RECORD']);
  aoa.push([]);
  aoa.push(['NAME:', renter.name]);
  aoa.push(['MOBILE / AADHAR:', `${renter.mobile} / ${renter.aadhar}`]);
  aoa.push(['PERMANENT ADDRESS:', renter.permanentAddress]);
  aoa.push(['PROPERTY:', `${prop.name}, ${prop.address}`]);
  aoa.push(['RENT START:', renter.rentStartDate ? formatDate(renter.rentStartDate) : (renter.rentStartMonth || '—')]);
  aoa.push(['RENT ADVANCE:', `₹${renter.advancePaid}`]);
  aoa.push(['MONTHLY RENT:', `₹${prop.placeRent}/Month + Light + Water`]);
  if (prop.termsAndConditions) {
    aoa.push(['TERMS:', prop.termsAndConditions]);
  }
  aoa.push(['METER READING START FROM:', renter.startingMeterReading]);
  if (owner.name) {
    aoa.push(['OWNER:', `${owner.name} | ${owner.mobile}`]);
  }
  aoa.push([]);

  // Table headers — reordered: Paid between Total Amount and Balance
  aoa.push([
    'Month', 'Rent Of Month', 'Received Date',
    'Amount Of Month (Rs)', 'Previous Unit', 'Current Unit',
    'Unit', 'Rate', 'Electricity Amount',
    'Water Amount', 'Total Amount (Rs)', 'Paid (Rs)', 'Balance Amount (Rs)',
  ]);

  const headerRowIndex = aoa.length - 1; // 0-indexed row of table header
  const dataStartRow = headerRowIndex + 1;

  // Data rows
  bills.forEach((b) => {
    aoa.push([
      `${getMonthName(b.billingMonth)} ${b.billingYear}`,
      `${getMonthName(b.rentOfMonth)} ${b.rentOfYear}`,
      b.receivedDate,
      b.amountOfMonth,
      b.previousUnit,
      b.currentUnit,
      b.unitsConsumed,
      b.snapshotElectricityRate,
      b.electricityAmount,
      b.waterAmount != null ? b.waterAmount : '',
      b.totalAmount,
      b.totalPaid,
      b.balanceAmount,
    ]);
  });

  const dataEndRow = aoa.length - 1; // 0-indexed last data row

  // Totals row placeholder — will be replaced with SUM formulas
  aoa.push([
    'TOTAL', '', '', '', '', '', '', '', '', '', '', '', '',
  ]);

  const totalsRowIndex = aoa.length - 1;

  // Payment History Section
  aoa.push([]);
  aoa.push(['PAYMENT HISTORY']);
  aoa.push(['Bill Month', 'Payment Date', 'Amount (Rs)', 'Note']);

  let hasPayments = false;
  bills.forEach((b) => {
    const payments = b.payments || [];
    if (payments.length > 0) {
      hasPayments = true;
      payments.forEach((p) => {
        aoa.push([
          `${getMonthName(b.rentOfMonth)} ${b.rentOfYear}`,
          p.date || '',
          p.amount || 0,
          p.note || '',
        ]);
      });
    }
  });

  if (!hasPayments) {
    aoa.push(['No payments recorded yet.', '', '', '']);
  }

  const ws = XLSX.utils.aoa_to_sheet(aoa);

  // Inject SUM formulas into the totals row
  // Column mapping (0-indexed): D=3(AOM), I=8(Elec), J=9(Water), K=10(Total), L=11(Paid), M=12(Balance)
  const formulaCols = [3, 8, 9, 10, 11, 12];
  const colLetters = ['D', 'I', 'J', 'K', 'L', 'M'];
  const excelTotalsRow = totalsRowIndex + 1; // 1-indexed for Excel
  const excelDataStart = dataStartRow + 1;
  const excelDataEnd = dataEndRow + 1;

  formulaCols.forEach((colIdx, i) => {
    const cellRef = XLSX.utils.encode_cell({ r: totalsRowIndex, c: colIdx });
    const colLetter = colLetters[i];
    ws[cellRef] = { t: 'n', f: `SUM(${colLetter}${excelDataStart}:${colLetter}${excelDataEnd})` };
  });

  // Column widths
  ws['!cols'] = [
    { wch: 16 }, { wch: 16 }, { wch: 14 },
    { wch: 18 }, { wch: 14 }, { wch: 14 },
    { wch: 8 }, { wch: 8 }, { wch: 18 },
    { wch: 14 }, { wch: 18 }, { wch: 14 }, { wch: 18 },
  ];

  // Merge cells for header section title
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 12 } }, // Title row
  ];

  return ws;
}


// ---- NOTIFICATION SYSTEM ----

function checkMonthlyNotification(isManual = false) {
  const state = getState();
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10);

  if (today.getDate() === 1 && state.lastNotificationDate !== dateStr) {
    showNotification('🔔 It\'s a new month! Please enter meter readings to generate bills.');
    state.lastNotificationDate = dateStr;
    saveState(state);

    // Browser notification
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        sendBrowserNotification();
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then((perm) => {
          if (perm === 'granted') sendBrowserNotification();
        });
      }
    }
  } else if (isManual) {
    let unpaidCount = 0;
    (state.properties || []).forEach(p => {
       const bills = p.bills || [];
       if (bills.length > 0) {
         const lastBill = bills[bills.length - 1];
         if (lastBill.balanceAmount > 0) unpaidCount++;
       }
    });
    
    if (unpaidCount > 0) {
      showNotification(`🔔 Reminder: You have ${unpaidCount} property/properties with unpaid balances.`);
    } else {
      showNotification('🔔 All caught up! Next automated reminder will be on the 1st of next month.');
    }
  }
}

function sendBrowserNotification() {
  try {
    new Notification('Rent Calculator', {
      body: 'It\'s a new month! Please enter meter readings to generate bills.',
      icon: '🏠',
    });
  } catch {
    // Silently ignore if notifications are not supported
  }
}


// ---- HELPER FUNCTIONS ----

/**
 * Escape HTML entities to prevent XSS.
 */
function escapeHTML(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Capitalize first letter of a string.
 */
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}


// ---- MONTHLY SUMMARY (Dashboard) ----

function renderMonthlySummary() {
  const state = getState();
  const now = new Date();
  const months = [];

  // Last 6 months
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ month: d.getMonth(), year: d.getFullYear() });
  }

  const rows = months.map(({ month, year }) => {
    let billed = 0, collected = 0;
    state.properties.forEach((prop) => {
      (prop.bills || []).forEach((b) => {
        if (b.billingMonth === month && b.billingYear === year) {
          billed += b.totalAmount || 0;
          collected += b.totalPaid || 0;
        }
      });
    });
    const outstanding = billed - collected;
    return `
      <tr>
        <td>${getMonthName(month)} ${year}</td>
        <td>${formatCurrency(billed)}</td>
        <td>${formatCurrency(collected)}</td>
        <td class="${outstanding > 0 ? 'text-danger' : 'text-success'}">${formatCurrency(outstanding)}</td>
      </tr>`;
  }).join('');

  return `
    <div class="card" style="margin-top: 24px;">
      <h2>📅 Monthly Summary (Last 6 Months)</h2>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>Total Billed</th>
              <th>Total Collected</th>
              <th>Outstanding</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>
  `;
}


// ---- MOVE-OUT WORKFLOW (Modal) ----

function openEndTenancyModal(propertyId) {
  const state = getState();
  const prop = state.properties.find((p) => p.id === propertyId);
  if (!prop || !prop.currentRenter) { showToast('No renter found.', 'error'); return; }

  const renter = prop.currentRenter;
  const bills = (prop.bills || []).filter((b) => b.renterId === renter.id);
  const totalDues = bills.reduce((sum, b) => sum + (b.balanceAmount || 0), 0);
  const advance = renter.advancePaid || 0;

  let deduction = Math.min(advance, totalDues);
  let refund = advance > totalDues ? advance - totalDues : 0;
  let remainingDues = totalDues - deduction;

  const html = `
    <div class="move-out-summary">
      <div style="border-bottom: 1px solid var(--border-hairline); padding-bottom: 16px; margin-bottom: 16px;">
        <h3 style="margin: 0; color: var(--primary);">${escapeHTML(renter.name)}</h3>
        <p style="margin: 4px 0 0; color: var(--text-secondary); font-size: 14px;">📍 ${escapeHTML(prop.name)}</p>
      </div>

      <div class="info-grid" style="margin-bottom: 24px;">
        <div class="preview-item">
          <span>Total Outstanding Dues</span>
          <strong class="${totalDues > 0 ? 'text-danger' : 'text-success'}">${formatCurrency(totalDues)}</strong>
        </div>
        <div class="preview-item">
          <span>Advance Paid</span>
          <strong>${formatCurrency(advance)}</strong>
        </div>
        <div class="preview-item">
          <span>Advance Deduction</span>
          <strong>- ${formatCurrency(deduction)}</strong>
        </div>
        ${refund > 0 ? `
        <div class="preview-item">
          <span>Refund to Tenant</span>
          <strong class="text-success">${formatCurrency(refund)}</strong>
        </div>` : ''}
        ${remainingDues > 0 ? `
        <div class="preview-item">
          <span>Remaining Unpaid</span>
          <strong class="text-danger">${formatCurrency(remainingDues)}</strong>
        </div>` : ''}
      </div>

      <div style="background: var(--surface-container-high); border-radius: var(--radius-sm); padding: 12px; margin-bottom: 20px;">
        <p style="margin: 0; font-size: 13px; color: var(--on-surface-variant);">
          ${deduction > 0 ? `✅ ₹${deduction.toLocaleString('en-IN')} will be deducted from the advance to cover outstanding dues.` : ''}
          ${refund > 0 ? `<br>💰 Refund ₹${refund.toLocaleString('en-IN')} to ${renter.name}.` : ''}
          ${remainingDues > 0 ? `<br>⚠️ ₹${remainingDues.toLocaleString('en-IN')} remains unpaid after advance deduction.` : ''}
          ${totalDues === 0 && advance > 0 ? `💰 Full advance of ₹${advance.toLocaleString('en-IN')} should be refunded to ${renter.name}.` : ''}
          ${totalDues === 0 && advance === 0 ? '✅ No outstanding dues. Clean exit.' : ''}
        </p>
      </div>

      <div class="form-actions">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="confirmEndTenancy('${propertyId}', true)">📦 Archive & End</button>
        <button class="btn btn-danger-outline" onclick="confirmEndTenancy('${propertyId}', false)">🗑️ Delete & End</button>
      </div>
    </div>
  `;

  openModal('End Tenancy — Settlement', html);
}

function confirmEndTenancy(propertyId, shouldArchive) {
  const state = getState();
  const prop = state.properties.find((p) => p.id === propertyId);
  if (!prop || !prop.currentRenter) return;

  const renter = prop.currentRenter;
  const advance = renter.advancePaid || 0;

  // Deduct advance from unpaid bills (oldest first)
  if (advance > 0) {
    let remainingAdvance = advance;
    const renterBills = (prop.bills || []).filter((b) => b.renterId === renter.id && b.balanceAmount > 0);
    
    renterBills.forEach((bill) => {
      if (remainingAdvance <= 0) return;
      const billIdx = prop.bills.findIndex((b) => b.id === bill.id);
      if (billIdx === -1) return;

      const deduction = Math.min(remainingAdvance, bill.balanceAmount);
      prop.bills[billIdx].totalPaid += deduction;
      prop.bills[billIdx].balanceAmount = prop.bills[billIdx].totalAmount - prop.bills[billIdx].totalPaid;
      prop.bills[billIdx].payments.push({
        date: new Date().toISOString().slice(0, 10),
        amount: deduction,
        note: 'Advance deduction on tenancy end',
      });
      remainingAdvance -= deduction;
    });
  }

  if (shouldArchive) {
    if (!prop.archivedRenters) prop.archivedRenters = [];
    prop.archivedRenters.push({
      ...renter,
      endDate: new Date().toISOString().slice(0, 10),
    });
  }

  prop.currentRenter = null;
  saveState(state);
  closeModal();
  showToast(`Tenancy ended for ${renter.name}. ${shouldArchive ? 'Records archived.' : 'Records deleted.'}`, 'info');
  renderRenters();
}


// ---- SIDEBAR TOGGLE ----

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar) return;
  sidebar.classList.toggle('collapsed');
  localStorage.setItem('sidebarCollapsed', sidebar.classList.contains('collapsed') ? '1' : '0');
}

function restoreSidebarState() {
  const collapsed = localStorage.getItem('sidebarCollapsed');
  if (collapsed === '1') {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.add('collapsed');
  }
}


// ---- DATA BACKUP & RESTORE ----

function exportBackup() {
  const state = getState();
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `RentCalc_Backup_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast('Backup downloaded successfully!', 'success');
}

function importBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!confirm('⚠️ Restoring backup will REPLACE all current data. Are you sure?')) {
    event.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      // Basic validation
      if (!data.ownerProfile || !Array.isArray(data.properties)) {
        showToast('Invalid backup file format.', 'error');
        return;
      }
      saveState(data);
      showToast('Data restored successfully! Refreshing...', 'success');
      setTimeout(() => {
        window.location.hash = 'dashboard';
        window.location.reload();
      }, 1000);
    } catch (err) {
      showToast('Failed to parse backup file. Make sure it is a valid JSON file.', 'error');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}


// ---- PRINT BILL ----

function printBill(propertyId, billId) {
  const b = getBillDataPayload(propertyId, billId);
  if (!b) return;

  const { electricity, total } = computeTotal(b);

  const printHTML = `
    <div class="card" id="print-bill-content" style="max-width: 700px; margin: 0 auto;">
      <h2 style="text-align: center; margin-bottom: 4px;">MONTHLY RENT BILL</h2>
      <hr style="border-color: var(--primary); margin-bottom: 16px;">
      
      <div class="info-grid" style="margin-bottom: 16px;">
        <div class="preview-item"><span>Owner</span><strong>${b.ownerName}</strong></div>
        <div class="preview-item"><span>Phone</span><strong>${b.ownerPhone}</strong></div>
        <div class="preview-item"><span>Property</span><strong>${b.propertyName}</strong></div>
        <div class="preview-item"><span>Address</span><strong>${b.propertyAddress}</strong></div>
      </div>
      <div class="info-grid" style="margin-bottom: 16px;">
        <div class="preview-item"><span>Tenant</span><strong>${b.tenantName}</strong></div>
        <div class="preview-item"><span>Mobile</span><strong>${b.tenantMobile}</strong></div>
        <div class="preview-item"><span>Billing Month</span><strong>${b.billingMonth}</strong></div>
        <div class="preview-item"><span>Rent For</span><strong>${b.rentFor}</strong></div>
      </div>

      <table class="data-table" style="margin-bottom: 16px;">
        <thead>
          <tr><th>Item</th><th>Details</th><th style="text-align:right">Amount</th></tr>
        </thead>
        <tbody>
          <tr><td>Place Rent</td><td>Monthly</td><td style="text-align:right">${inr(b.placeRent)}</td></tr>
          <tr><td>Electricity</td><td>${b.units} units × ₹${b.rate.toFixed(2)}</td><td style="text-align:right">${inr(electricity)}</td></tr>
          <tr><td>Water Charge</td><td>Fixed</td><td style="text-align:right">${inr(b.waterCharge)}</td></tr>
        </tbody>
        <tfoot>
          <tr class="totals-row"><td colspan="2"><strong>TOTAL</strong></td><td style="text-align:right"><strong>${inr(total)}</strong></td></tr>
        </tfoot>
      </table>

      <p style="font-size: 12px; color: var(--on-surface-variant);">
        Meter: ${b.meterPrev} → ${b.meterCurrent} (${b.units} units) &nbsp;|&nbsp;
        Date: ${b.dateGenerated} &nbsp;|&nbsp;
        Status: <strong>${b.status}</strong>
      </p>
    </div>
  `;

  // Temporarily inject print content and trigger print
  const mainContent = document.getElementById('main-content');
  const savedHTML = mainContent.innerHTML;
  mainContent.innerHTML = printHTML;
  window.print();
  mainContent.innerHTML = savedHTML;
}


// ---- MOBILE SWIPE GESTURES ----

function initSwipeGestures() {
  document.addEventListener('touchstart', handleTouchStart, { passive: true });
  document.addEventListener('touchmove', handleTouchMove, { passive: false });
  document.addEventListener('touchend', handleTouchEnd, { passive: true });
}

let swipeStartX = 0;
let swipeStartY = 0;
let swipeCurrentRow = null;
let swipeDeltaX = 0;

function handleTouchStart(e) {
  const row = e.target.closest('.swipe-row');
  if (!row) return;
  swipeCurrentRow = row;
  swipeStartX = e.touches[0].clientX;
  swipeStartY = e.touches[0].clientY;
  swipeDeltaX = 0;
}

function handleTouchMove(e) {
  if (!swipeCurrentRow) return;
  const dx = e.touches[0].clientX - swipeStartX;
  const dy = e.touches[0].clientY - swipeStartY;

  // If vertical scroll, cancel swipe
  if (Math.abs(dy) > Math.abs(dx)) {
    swipeCurrentRow = null;
    return;
  }

  e.preventDefault();
  swipeDeltaX = dx;

  const content = swipeCurrentRow.querySelector('.swipe-content');
  if (content) {
    const clampedDx = Math.max(-90, Math.min(90, dx));
    content.style.transform = `translateX(${clampedDx}px)`;
  }

  // Show/hide action indicators
  const leftAction = swipeCurrentRow.querySelector('.swipe-action-left');
  const rightAction = swipeCurrentRow.querySelector('.swipe-action-right');
  if (leftAction) leftAction.classList.toggle('visible', dx < -30);
  if (rightAction) rightAction.classList.toggle('visible', dx > 30);
}

function handleTouchEnd() {
  if (!swipeCurrentRow) return;
  const content = swipeCurrentRow.querySelector('.swipe-content');
  const leftAction = swipeCurrentRow.querySelector('.swipe-action-left');
  const rightAction = swipeCurrentRow.querySelector('.swipe-action-right');

  if (swipeDeltaX < -60) {
    // Swipe left → WhatsApp
    const waBtn = swipeCurrentRow.querySelector('[data-swipe-wa]');
    if (waBtn) waBtn.click();
  } else if (swipeDeltaX > 60) {
    // Swipe right → Record Payment
    const payBtn = swipeCurrentRow.querySelector('[data-swipe-pay]');
    if (payBtn) payBtn.click();
  }

  // Reset
  if (content) content.style.transform = '';
  if (leftAction) leftAction.classList.remove('visible');
  if (rightAction) rightAction.classList.remove('visible');
  swipeCurrentRow = null;
  swipeDeltaX = 0;
}

document.addEventListener('DOMContentLoaded', () => {
  // 1. Load state (ensures localStorage is initialized)
  loadState();

  // 2. Set up navigation event listeners on sidebar and mobile nav
  document.querySelectorAll('.nav-item[data-view]').forEach((item) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const view = item.getAttribute('data-view');
      navigateTo(view);
    });
  });
  document.querySelectorAll('.mobile-nav-item[data-view]').forEach((item) => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const view = item.getAttribute('data-view');
      navigateTo(view);
    });
  });

  // 3. Modal overlay click-to-close
  const overlay = document.getElementById('modal-overlay');
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
  }

  // 4. Notification close button
  const notifBanner = document.getElementById('notification-banner');
  if (notifBanner) {
    const closeBtn = notifBanner.querySelector('.notification-close');
    if (closeBtn) closeBtn.addEventListener('click', closeNotification);
  }

  // 5. Initialize router
  initRouter();

  // 6. Check monthly notification
  checkMonthlyNotification();

  // 7. Restore sidebar state
  restoreSidebarState();

  // 8. Initialize mobile swipe gestures
  initSwipeGestures();

  // 9. Render initial view from hash, or default to dashboard
  const initialView = window.location.hash.replace('#', '') || 'dashboard';
  renderView(initialView);
});
