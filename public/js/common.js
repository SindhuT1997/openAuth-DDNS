// Client-side HTML escaping for security
function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// A single source of truth for all view-related elements
const elements = {
  dashboardBtn: document.getElementById('dashboardBtn'),
  globalAppBtn: document.getElementById('globalAppBtn'),
  ddnsServiceBtn: document.getElementById('ddnsServiceBtn'),
  usersBtn: document.getElementById('usersBtn'),
  dashboardView: document.getElementById('dashboardView'),
  globalAppView: document.getElementById('globalAppView'),
  generalAppView: document.getElementById('generalAppView'),
  ddnsServiceView: document.getElementById('ddnsServiceView'),
  usersView: document.getElementById('usersView'),
  savePasswordConfigBtn: null,
  resetPasswordConfigBtn: null,
  generatePasswordBtn: null,
  generatedPasswordDisplay: null,
  logoutForm: document.getElementById('logoutForm'),
  usersTableBody: document.getElementById('usersTableBody'),
  usersTableContainer: document.getElementById('usersTableContainer')
};

// Store initial password config state
let initialPasswordConfig = null;

// View and Button mapping
const viewMap = {
  dashboard: { btn: elements.dashboardBtn, view: elements.dashboardView },
  globalApp: { btn: elements.globalAppBtn, view: elements.globalAppView, action: loadPasswordConfig },
  ddnsService: { btn: elements.ddnsServiceBtn, view: elements.ddnsServiceView ,action: loadDdnsEntries },
  users: { btn: elements.usersBtn, view: elements.usersView, action: loadUsers }
};

// State management for loading/saving states
let isSaving = false;
let isLoading = false;

// View management function
function showView(viewName) {
  if (isLoading || isSaving) return; // Prevent view change during an operation

  // Remove 'active' class from all views and nav buttons
  Object.values(viewMap).forEach(({ btn, view }) => {
    if (view) view.classList.remove('active');
    if (btn) btn.classList.remove('active');
  });
  // Handle the nested menu buttons
  const nestedBtns = document.querySelectorAll('.nested-btn');
  nestedBtns.forEach(btn => btn.classList.remove('active'));

  const { btn, view, action } = viewMap[viewName] || {};
  if (view) view.classList.add('active');
  if (btn) btn.classList.add('active');

  // Expand the parent 'details' element if a nested button is clicked
  if (btn && btn.closest('.nav-details')) {
    btn.closest('.nav-details').open = true;
  }

  // Execute action if it exists
  if (action) {
    action();
  }

  // Update URL without reloading
  const newUrl = new URL(window.location.href);
  newUrl.searchParams.set('view', viewName);
  window.history.replaceState({ view: viewName }, '', newUrl);
}

function showMessage(message, type) {
  const existingMessage = document.querySelector('.main-message-container');
  if (existingMessage) existingMessage.remove();

  const container = document.createElement('div');
  container.className = 'main-message-container ' + (type === 'error' ? 'error-message' : 'success-message');
  container.textContent = message;

  const main = document.querySelector('main');
  if (main) {
    main.prepend(container);
  }

  setTimeout(() => container.remove(), 5000);
}

// Initialize all modules
function initializeApp() {
  // Initialize all modules
  if (typeof initDdnsModal === 'function') initDdnsModal();
  
  // Set up view navigation
  Object.keys(viewMap).forEach(viewName => {
    const { btn } = viewMap[viewName];
    if (btn) {
      btn.addEventListener('click', () => showView(viewName));
    }
  });
  
  // Set initial view
  document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const initialView = urlParams.get('view');
    if (initialView && viewMap[initialView]) {
        showView(initialView);
    }
  });
}

// Export for use in other modules if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    escapeHtml,
    elements,
    viewMap,
    isSaving,
    isLoading,
    showView,
    showMessage,
    initializeApp
  };
}