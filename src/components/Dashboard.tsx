import { escapeHtml } from "../utils/helpers";

export function renderDashboard(email: string, role: string, csrfToken: string): Response {
  const safeEmail = escapeHtml(email);
  const safeRole = escapeHtml(role);
  const username = safeEmail.split("@")[0];
  
  return new Response(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Dashboard</title>
        <link rel="stylesheet" href="/dashboard.css">
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
      </head>
      <body>
        <div class="sidebar">
          <h2>My Panel</h2>
          <nav>
            <button id="dashboardBtn" class="nav-btn active">
              <span class="icon"><i class="material-icons">dashboard</i></span>Dashboard
            </button>
            ${safeRole === "admin" || safeRole === "super_user" ? `
             <details class="nav-details">
              <summary class="nav-btn">
                <span class="label">
                  <span class="icon"><i class="material-icons">settings</i></span> Configuration
                </span>
              </summary>
              <div class="nested-menu">
                <button id="globalAppBtn" class="nav-btn nested-btn">
                  <span class="icon"><i class="material-icons">lock</i></span> Global Settings
                </button>
                <details class="nav-details">
                  <summary class="nav-btn has-children">
                    <span class="label">
                      <span class="icon"><i class="material-icons">tune</i></span> Application Settings
                    </span>
                  </summary>
                  <div class="nested-menu">
                    <button id="ddnsServiceBtn" class="nav-btn nested-btn">
                      <span class="icon"><i class="material-icons">cloud_upload</i></span> DDNS Service
                    </button>
                  </div>
                </details>
              </div>
            </details>
            ` : ""}
            ${safeRole === "admin" || safeRole === "super_user" ? `
            <button id="usersBtn" class="nav-btn">
              <span class="icon"><i class="fas fa-users"></i></span> Users
            </button>
            ` : ""}
          </nav>
          <form id="logoutForm" action="/logout" method="POST">
            <input type="hidden" name="csrfToken" value="${csrfToken}" />
            <button type="submit" class="logout-btn">
              <span class="icon"><i class="material-icons">logout</i></span> Logout
            </button>
          </form>
        </div>

        <main>
          <div id="dashboardView" class="view active">
            <h1>Hello, ${username} </h1>
            <p>Welcome to your dashboard. Here's what's happening today.</p>
            <div class="card-grid">
              <div class="card">
                <h3>Stats</h3>
                <p>View your recent activity and stats.</p>
              </div>
              <div class="card">
                <h3>Tasks</h3>
                <p>Check your pending and completed tasks.</p>
              </div>
              <div class="card">
                <h3>Settings</h3>
                <p>Customize your preferences here.</p>
              </div>
            </div>
          </div>

          ${safeRole === "admin" || safeRole === "super_user" ? `
          <div id="globalAppView" class="view">
            </div>

          <div id="generalAppView" class="view">
            <h1>Application Settings</h1>
            <p>Manage general system settings.</p>
            
          </div>
          ` : ''}
          ${safeRole === "admin" || safeRole === "super_user" ? `
          <div id="ddnsServiceView" class="view ddns-view">
              <div class="view-header">
                  <h1>Dynamic DNS</h1>
                  <button id="createDdnsBtn" class="primary-btn">
                      <i class="material-icons">add</i> Create New DDNS Entry
                  </button>
              </div>
              <div id="ddnsTableContainer" class="table-container">
                  <table>
                      <thead>
                          <tr>
                              <th>Site</th>
                              <th>Interface</th>
                              <th>Username</th>
                              <th>Domain Name</th>
                              <th>Update Interval</th>
                              <th>Status</th>
                              <th>Action</th>
                          </tr>
                      </thead>
                      <tbody id="ddnsTableBody">
                          <tr>
                              <td colspan="7" style="text-align: center; padding: 2rem;">
                                  <div class="loading"></div>
                                  Loading DDNS users...
                              </td>
                          </tr>
                      </tbody>
                  </table>
              </div>
          </div>
          ` : ''}
          ${safeRole === "admin" || safeRole === "super_user" ? `
        <div id="ddnsFormModal" class="modal" style="display: none;">
            <div class="modal-content">
                <span class="close-btn">&times;</span>
                <h2 id="ddnsFormTitle">Create New DDNS Entry</h2>
                <form id="ddnsUserForm" class="ddns-form">
                <input type="hidden" id="ddns-entry-id" name="id" />
                    <input type="hidden" name="csrfToken" value="${csrfToken}" />
                    <div class="form-grid">
                        <div class="form-field">
                            <label for="ddns-site">Site</label>
                            <select id="ddns-site" name="site" required>
                                <option value="India">India</option>
                                <option value="US">US</option>
                            </select>
                        </div>
                        <div class="form-field">
                            <label for="ddns-interface">Interface</label>
                            <input type="text" id="ddns-interface" name="interface" placeholder="e.g., WAN" required />
                        </div>
                        <div class="form-field">
                            <label for="ddns-username">Username</label>
                            <input type="text" id="ddns-username" name="username" placeholder="Enter username" required />
                        </div>
                        <div class="form-field">
                            <label for="ddns-password">Password</label>
                            <input type="password" id="ddns-password" name="password" placeholder="Enter password" required />
                        </div>
                        <div class="form-field full-width">
                            <label for="ddns-domain">Domain</label>
                            <input type="text" id="ddns-domain" name="domain" placeholder="e.g., example.com" required />
                        </div>
                        <div class="form-field full-width">
                            <label for="ddns-cf-token">CF Token</label>
                            <input type="text" id="ddns-cf-token" name="cf_token" placeholder="Enter Cloudflare API Token" />
                        </div>
                        <div class="form-field">
                            <label for="ddns-cf-zone-id">CF Zone ID</label>
                            <input type="text" id="ddns-cf-zone-id" name="cf_zone_id" placeholder="Enter Cloudflare Zone ID" />
                        </div>
                        <div class="form-field">
                            <label for="ddns-update-interval">Update Interval</label>
                            <input type="number" id="ddns-update-interval" name="updateInterval" min="1" value="15" placeholder="minutes" required />
                        </div>
                        <div class="form-field checkbox-field">
                            <label for="ddns-enabled">Enabled</label>
                            <input type="checkbox" id="ddns-enabled" name="enabled" checked />
                        </div>
                    </div>
                    <div class="button-container">
                        <button type="submit" class="save-btn">Save DDNS Entry</button>
                        <button type="button" class="cancel-btn">Cancel</button>
                    </div>
                </form>
            </div>
        </div>
        ` : ''}

          ${safeRole === "admin" || safeRole === "super_user" ? `
          <div id="usersView" class="view">
            <h1>👥 User Management</h1>
            <p>Manage user roles and permissions.</p>
            <div id="usersTableContainer">
              <table>
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody id="usersTableBody">
                  <tr><td colspan="3" style="text-align: center; padding: 2rem;">Click the Users button to load users</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          ` : ''}
        </main>

        <script>
          const CSRF_TOKEN = "${csrfToken}";
          const CURRENT_USER_ROLE = "${safeRole}";
          const CURRENT_USER_EMAIL = "${safeEmail}";
          
          ${getDashboardScript()}
        </script>
      </body>
    </html>
  `, {
    headers: { "Content-Type": "text/html" },
  });
}

function getDashboardScript(): string {
  return `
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

     // --- DDNS Modal Functions ---
  function initDdnsModal() {
      const ddnsFormModal = document.getElementById('ddnsFormModal');
      const ddnsForm = document.getElementById('ddnsUserForm');
      const createDdnsBtn = document.getElementById('createDdnsBtn');
      const closeDdnsModalBtn = document.querySelector('#ddnsFormModal .close-btn');
      const cancelDdnsModalBtn = document.querySelector('#ddnsFormModal .cancel-btn');
      
      // Show modal for creating new entry
      if (createDdnsBtn) {
          createDdnsBtn.addEventListener('click', () => {
              showDdnsModal('create');
          });
      }

      // Close modal buttons
      if (closeDdnsModalBtn) {
          closeDdnsModalBtn.addEventListener('click', hideDdnsModal);
      }

      if (cancelDdnsModalBtn) {
          cancelDdnsModalBtn.addEventListener('click', hideDdnsModal);
      }
      
      // Close modal when clicking outside
      if (ddnsFormModal) {
          ddnsFormModal.addEventListener('click', (event) => {
              if (event.target === ddnsFormModal) {
                  hideDdnsModal();
              }
          });
      }

      // Form submission
      if (ddnsForm) {
          ddnsForm.addEventListener('submit', handleDdnsFormSubmit);
      }
  }

  function showDdnsModal(mode = 'create', entryData = null) {
      const ddnsFormModal = document.getElementById('ddnsFormModal');
      const ddnsForm = document.getElementById('ddnsUserForm');
      const formTitle = document.getElementById('ddnsFormTitle');
      
      if (!ddnsFormModal || !ddnsForm) return;
      
      // Reset form and set mode
      ddnsForm.reset();
      ddnsForm.dataset.mode = mode;
      
      if (mode === 'create') {
          formTitle.textContent = 'Create New DDNS Entry';
          if (document.getElementById('ddns-entry-id')) {
            document.getElementById('ddns-entry-id').value = '';
        }
      } else if (mode === 'edit' && entryData) {
          formTitle.textContent = 'Edit DDNS Entry';
          populateDdnsForm(entryData);
      }
      
      ddnsFormModal.style.display = 'block';
  }

  function hideDdnsModal() {
      const ddnsFormModal = document.getElementById('ddnsFormModal');
      if (ddnsFormModal) {
          ddnsFormModal.style.display = 'none';
      }
  }

  function populateDdnsForm(entryData) {
      // Fill form fields with existing data for editing
      document.getElementById('ddns-entry-id').value = entryData.id || '';
      document.getElementById('ddns-site').value = entryData.site || 'India';
      document.getElementById('ddns-interface').value = entryData.interface || '';
      document.getElementById('ddns-username').value = entryData.username || '';
      document.getElementById('ddns-password').value = entryData.password || '';
      document.getElementById('ddns-domain').value = entryData.domain || '';
      document.getElementById('ddns-cf-token').value = entryData.cf_token || '';
      document.getElementById('ddns-cf-zone-id').value = entryData.cf_zone_id || '';
      document.getElementById('ddns-update-interval').value = entryData.update_interval || 15;
      document.getElementById('ddns-enabled').checked = entryData.enabled !== false;
  }

  async function handleDdnsFormSubmit(e) {
      e.preventDefault();
      
      const form = e.target;
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());
      const mode = form.dataset.mode;
      
      // Convert checkbox value to boolean
      data.enabled = data.enabled === 'on';
      const id = form.querySelector('#ddns-entry-id').value;
      const url = mode === 'create' ? '/api/ddns-users' : '/api/ddns-entries/\${data.id}';
      const method = mode === 'create' ? 'POST' : 'PUT';
      
      const submitBtn = form.querySelector('.save-btn');
      const originalText = submitBtn.textContent;
      
      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving...';
      
      try {
          const response = await fetch(url, {
              method: method,
              headers: {  
                  'Content-Type': 'application/json',
                  'X-CSRF-Token': CSRF_TOKEN
              },
              body: JSON.stringify(data)
          });

          if (response.ok) {
              showMessage('DDNS entry saved successfully!', 'success');
              hideDdnsModal();
              loadDdnsEntries(); // Refresh the table
          } else {
              const error = await response.text();
              showMessage(error || 'Failed to save DDNS entry.', 'error');
          }
      } catch (error) {
          showMessage('An error occurred. Please try again.', 'error');
          console.error('Error saving DDNS entry:', error);
      } finally {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
      }
  }

  // Enhanced loadDdnsEntries function
  async function loadDdnsEntries() {
      const tableBody = document.getElementById('ddnsTableBody');
      if (!tableBody) return;

      tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem;"><div class="loading"></div>Loading DDNS entries...</td></tr>';

      try {
          const response = await fetch('/api/ddns-entries', {
              headers: { 'X-CSRF-Token': CSRF_TOKEN }
          });
          
          if (!response.ok) {
              throw new Error('HTTP error! status: \${response.status}');
          }

          const ddnsEntries = await response.json();
          
          if (ddnsEntries.length === 0) {
              tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem;">No DDNS entries found.</td></tr>';
              return;
          }

          tableBody.innerHTML = ddnsEntries.map(entry => \`
              <tr data-entry-id="\${entry.id}">
                  <td>\${escapeHtml(entry.site || 'N/A')}</td>
                  <td>\${escapeHtml(entry.interface || 'N/A')}</td>
                  <td>\${escapeHtml(entry.username || 'N/A')}</td>
                  <td>\${escapeHtml(entry.domain || 'N/A')}</td>
                  <td>\${entry.updateInterval || 15} minutes</td>
                 <td>
                  <label class="toggle-switch">
                    <input type="checkbox" class="ddns-toggle" data-entry-id="\${entry.id}" \${entry.enabled ? "checked" : ""}>
                    <span class="slider"></span>
                  </label>
                </td>
                  <td>
                      <button class="edit-btn" data-entry='\${JSON.stringify(entry).replace(/'/g, "&#39;")}'>
                          <i class="material-icons">edit</i>
                      </button>
                      <button class="delete-btn" data-entry-id="\${entry.id}">
                          <i class="material-icons">delete</i>
                      </button>
                  </td>
              </tr>
          \`).join('');

          // Add event listeners for edit and delete buttons
          attachDdnsTableListeners();

      } catch (error) {
          console.error('Failed to load DDNS entries:', error);
          tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #ef4444; padding: 2rem;">Failed to load entries. Please try again.</td></tr>';
      }
  }

  function attachDdnsTableListeners() {
  
      // Edit buttons
      document.querySelectorAll('.edit-btn').forEach(btn => {
          btn.addEventListener('click', () => {
              const entryData = JSON.parse(btn.dataset.entry.replace(/&#39;/g, "'"));
              showDdnsModal('edit', entryData);
          });
      });

      // Delete buttons
      document.querySelectorAll('.delete-btn').forEach(btn => {
          btn.addEventListener('click', async () => {
              const entryId = btn.dataset.entryId;
              if (confirm('Are you sure you want to delete this DDNS entry?')) {
                  await deleteDdnsEntry(entryId);
              }
          });
      });
      
  }
  async function deleteDdnsEntry(entryId) {
    try {
      const response = await fetch('/api/ddns-entries/\${entryId}', {
        method: 'DELETE',
        headers: {
          'X-CSRF-Token': CSRF_TOKEN
        }
      });

      if (response.ok) {
        showMessage('DDNS entry deleted successfully!', 'success');
        loadDdnsEntries(); // Refresh the table
      } else {
        const error = await response.text();
        showMessage(error || 'Failed to delete DDNS entry.', 'error');
      }
    } catch (error) {
      showMessage('An error occurred while deleting the entry.', 'error');
      console.error('Error deleting DDNS entry:', error);
    }
  }
    // --- Password configuration functions ---
    async function loadPasswordConfig() {
      isLoading = true;
      const view = elements.globalAppView;
      view.innerHTML = '<div class="loading-state" style="text-align:center; padding: 2rem;"><div class="loading"></div>Loading configuration...</div>';

      try {
        const res = await fetch('/api/password-config', {
          headers: { 'X-CSRF-Token': CSRF_TOKEN,'Content-Type': 'application/json' }
        });
        
        if (res.ok) {
          const config = await res.json();
          initialPasswordConfig = config; // Store initial config
          view.innerHTML = renderPasswordConfigForm(config);
          attachPasswordConfigListeners();
        } else {
          view.innerHTML = '<p class="error-message">Failed to load password configuration. Please try again.</p>';
        }
      } catch (error) {
        view.innerHTML = '<p class="error-message">Error loading configuration. Check your connection.</p>';
        console.error('Error loading password configuration:', error);
      } finally {
        isLoading = false;
      }
    }
    
    function renderPasswordConfigForm(config) {
        const { min_length = 8, require_alpha = true, require_numeric = true, require_special = true, min_alpha = 1, min_numeric = 1, min_special = 1 } = config || {};
        return \`
          <h1>Password Policy</h1>
          <p>Configure password validation requirements for all users.</p>
          <div class="config-form">
            <div class="form-row">
              <div class="form-field">
                <label>Requirements</label>
                <div class="checkbox-group">
                  <label for="requireAlpha">
                    <input type="checkbox" id="requireAlpha" name="requireAlpha" \${require_alpha ? 'checked' : ''} />
                    Require letters -   
                  </label>
                  <label for="minAlpha">Minimum Letters Required :   </label>
                  <input type="number" id="minAlpha" name="minAlpha" min="0" max="99" value="\${min_alpha}" />
                </div>
                <div class="checkbox-group">
                  <label for="requireNumeric">
                    <input type="checkbox" id="requireNumeric" name="requireNumeric" \${require_numeric ? 'checked' : ''} />
                    Require numbers -   
                  </label>
                  <label for="minNumeric">Minimum Numbers Required :   </label>
                  <input type="number" id="minNumeric" name="minNumeric" min="0" max="99" value="\${min_numeric}" />
                </div>
                <div class="checkbox-group">
                  <label for="requireSpecial">
                    <input type="checkbox" id="requireSpecial" name="requireSpecial" \${require_special ? 'checked' : ''} />
                    Require special characters -   
                  </label>
                  <label for="minSpecial">Minimum Special Characters Required :   </label>
                  <input type="number" id="minSpecial" name="minSpecial" min="0" max="99" value="\${min_special}" />
                </div>
                <div class="checkbox-group">
                  <label for="minLength">
                    Minimum Password Length
                  </label>
                  <input type="number" id="minLength" name="minLength" min="1" max="50" value="\${min_length}" />
                </div>
              </div>
            </div>


            <div style="display: flex; align-items: center; gap: 1rem; width: 25%;">
                <button id="generatePassword" class="save-btn">Generate Password</button>
                <div class="password-container">
                  <div id="generatedPasswordDisplay" class="password-display"></div>
                  <button id="copyPassword" class="copy-btn" title="Copy password">
                    <i class="material-icons">content_copy</i>
                  </button>
                </div>
            </div>

            <div class="button-group">
              <button id="savePasswordConfig" class="save-btn" disabled>Save</button>
              <button id="resetPasswordConfig" class="save-btn" disabled>Reset</button>
            </div>
          </div>
        \`;
    }

    function attachPasswordConfigListeners() {
      elements.savePasswordConfigBtn = document.getElementById('savePasswordConfig');
      elements.resetPasswordConfigBtn = document.getElementById('resetPasswordConfig');
      elements.generatePasswordBtn = document.getElementById('generatePassword');
      elements.generatedPasswordDisplay = document.getElementById('generatedPasswordDisplay');
      
      const copyBtn = document.getElementById('copyPassword');
const passwordDisplay = document.getElementById('generatedPasswordDisplay');

if (copyBtn) {
  copyBtn.addEventListener('click', () => {
    const pwd = passwordDisplay.textContent;
    if (!pwd) return;

    navigator.clipboard.writeText(pwd).then(() => {
      copyBtn.classList.add('copied');
      setTimeout(() => copyBtn.classList.remove('copied'), 1500);
    }).catch(() => {
      // Optional: handle error, e.g., show an error message
    });
  });
}
  
      const formFields = document.querySelectorAll('#globalAppView .config-form input');

      // Add event listener for any input change
      formFields.forEach(field => {
        field.addEventListener('input', checkChanges);
        field.addEventListener('change', checkChanges);
      });

      // Add click listeners for buttons
      if (elements.savePasswordConfigBtn) {
        elements.savePasswordConfigBtn.addEventListener('click', savePasswordConfig);
      }
      if (elements.resetPasswordConfigBtn) {
        elements.resetPasswordConfigBtn.addEventListener('click', resetPasswordConfig);
      }
      if (elements.generatePasswordBtn) {
        elements.generatePasswordBtn.addEventListener('click', () => {
          const generatedPassword = generatePasswordFromConfig();
          if (elements.generatedPasswordDisplay) {
            elements.generatedPasswordDisplay.textContent = generatedPassword;
          }
        });
      }
    }

    // Check if any value has changed from the initial state
    function checkChanges() {
      if (!initialPasswordConfig) return;

      const currentConfig = {
        min_length: parseInt(document.getElementById('minLength').value),
        require_alpha: document.getElementById('requireAlpha').checked,
        require_numeric: document.getElementById('requireNumeric').checked,
        require_special: document.getElementById('requireSpecial').checked,
        min_alpha: parseInt(document.getElementById('minAlpha').value),
        min_numeric: parseInt(document.getElementById('minNumeric').value),
        min_special: parseInt(document.getElementById('minSpecial').value)
      };

      const hasChanged = 
        currentConfig.min_length !== initialPasswordConfig.min_length ||
        currentConfig.require_alpha !== initialPasswordConfig.require_alpha ||
        currentConfig.require_numeric !== initialPasswordConfig.require_numeric ||
        currentConfig.require_special !== initialPasswordConfig.require_special ||
        currentConfig.min_alpha !== initialPasswordConfig.min_alpha ||
        currentConfig.min_numeric !== initialPasswordConfig.min_numeric ||
        currentConfig.min_special !== initialPasswordConfig.min_special;

      elements.savePasswordConfigBtn.disabled = !hasChanged;
      elements.resetPasswordConfigBtn.disabled = !hasChanged;
      elements.generatePasswordBtn.disabled = hasChanged;
    }

    // Reset password settings to their initial values
    function resetPasswordConfig() {
      if (initialPasswordConfig) {
        document.getElementById('minLength').value = initialPasswordConfig.min_length;
        document.getElementById('requireAlpha').checked = initialPasswordConfig.require_alpha;
        document.getElementById('requireNumeric').checked = initialPasswordConfig.require_numeric;
        document.getElementById('requireSpecial').checked = initialPasswordConfig.require_special;
        document.getElementById('minAlpha').value = initialPasswordConfig.min_alpha;
        document.getElementById('minNumeric').value = initialPasswordConfig.min_numeric;
        document.getElementById('minSpecial').value = initialPasswordConfig.min_special;
        
        // After resetting, disable the buttons again
        checkChanges();
      }
    }

    function generatePasswordFromConfig() {
      const config = {
          min_length: parseInt(document.getElementById('minLength').value),
          require_alpha: document.getElementById('requireAlpha').checked,
          require_numeric: document.getElementById('requireNumeric').checked,
          require_special: document.getElementById('requireSpecial').checked,
          min_alpha: parseInt(document.getElementById('minAlpha').value),
          min_numeric: parseInt(document.getElementById('minNumeric').value),
          min_special: parseInt(document.getElementById('minSpecial').value)
      };

      const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const numbers = '0123456789';
      const specials = '!@#$%^&*()_+-=[]{};:,.?';

      let password = '';
      let charSet = '';
      let remainingLength = config.min_length;

      // Ensure minimum required characters are met first
      if (config.require_alpha) {
          charSet += letters;
          for (let i = 0; i < config.min_alpha; i++) {
              password += letters[Math.floor(Math.random() * letters.length)];
              remainingLength--;
          }
      }
      if (config.require_numeric) {
          charSet += numbers;
          for (let i = 0; i < config.min_numeric; i++) {
              password += numbers[Math.floor(Math.random() * numbers.length)];
              remainingLength--;
          }
      }
      if (config.require_special) {
          charSet += specials;
          for (let i = 0; i < config.min_special; i++) {
              password += specials[Math.floor(Math.random() * specials.length)];
              remainingLength--;
          }
      }

      // Fill the rest of the password length with a mix of all required character sets
      if (charSet.length === 0) {
          // If no requirements are set, just use letters and numbers
          charSet = letters + numbers;
      }

      for (let i = 0; i < remainingLength; i++) {
          password += charSet[Math.floor(Math.random() * charSet.length)];
      }

      // Shuffle the password to ensure randomness
      const passwordArray = password.split('');
      for (let i = passwordArray.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [passwordArray[i], passwordArray[j]] = [passwordArray[j], passwordArray[i]];
      }

      return passwordArray.join('');
    }
      async function savePasswordConfig() {
        if (isSaving) return;
        isSaving = true;
        const saveBtn = elements.savePasswordConfigBtn;
        const originalText = saveBtn.innerHTML;
        saveBtn.innerHTML = '<div class="loading"></div>Saving...';
        saveBtn.disabled = true;
        elements.resetPasswordConfigBtn.disabled = true;

        const config = {
            min_length: parseInt(document.getElementById('minLength').value),
            require_alpha: document.getElementById('requireAlpha').checked,
            require_numeric: document.getElementById('requireNumeric').checked,
            require_special: document.getElementById('requireSpecial').checked,
            min_alpha: parseInt(document.getElementById('minAlpha').value),
            min_numeric: parseInt(document.getElementById('minNumeric').value),
            min_special: parseInt(document.getElementById('minSpecial').value)
        };

        try {
            const res = await fetch('/api/password-config', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': CSRF_TOKEN
                },
                body: JSON.stringify(config)
            });
            
            if (res.ok) {
                // Update the initial state after a successful save
                initialPasswordConfig = config;
                checkChanges();
            } else {
                throw new Error('Failed to save configuration.');
            }
        } catch (error) {
            showMessage(error.message || 'Error saving configuration. Please try again.', 'error');
            console.error('Error saving password configuration:', error);
        } finally {
            isSaving = false;
            saveBtn.innerHTML = originalText;
            checkChanges();
        }
    }

    async function loadUsers() {
      if (isLoading) return;
      isLoading = true;
      const container = elements.usersTableContainer;
      container.innerHTML = '<table><thead><tr><th>Email</th><th>Role</th><th>Actions</th></tr></thead><tbody id="usersTableBody"><tr><td colspan="3" style="text-align: center; padding: 2rem;"><div class="loading"></div>Loading users...</td></tr></tbody></table>';
      const tableBody = document.getElementById('usersTableBody');
      
      try {
        const res = await fetch('/api/users', { headers: { 'X-CSRF-Token': CSRF_TOKEN,'Content-Type': 'application/json' } });
        
        if (res.ok) {
          const users = await res.json();
          renderUsersTable(users, tableBody);
        } else if (res.status === 401) {
          showMessage('Session expired. Please log in again.', 'error');
          setTimeout(() => window.location.href = '/', 2000);
        } else if (res.status === 403) {
          showMessage('You do not have permission to view users.', 'error');
          tableBody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 2rem;">Access denied</td></tr>';
        } else {
          throw new Error('Failed to load users');
        }
      } catch (error) {
        tableBody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #ef4444; padding: 2rem;">Error loading users. Please try again.</td></tr>';
        console.error('Error loading users:', error);
      } finally {
        isLoading = false;
      }
    }

    function renderUsersTable(users, tableBody) {
      if (!tableBody) return;
      const filteredUsers = users.filter(user => user.role !== "super_user");
      
      if (!filteredUsers || filteredUsers.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 2rem;">No users found</td></tr>';
        return;
      }

      tableBody.innerHTML = filteredUsers.map(user => {
        const safeUserEmail = escapeHtml(user.email);
        const safeUserRole = escapeHtml(user.role);
        const isCurrentUser = safeUserEmail === CURRENT_USER_EMAIL;
        
        const disableSelect = isCurrentUser;
        
        const optionsHtml = \`
          <option value="restricted_user" \${safeUserRole === 'restricted_user' ? 'selected' : ''}>Restricted User</option>
          <option value="admin" \${safeUserRole === 'admin' ? 'selected' : ''}>Admin</option>
          <option value="rwuser" \${safeUserRole === 'rwuser' ? 'selected' : ''}>RW User</option>
          <option value="rouser" \${safeUserRole === 'rouser' ? 'selected' : ''}>RO User</option>
        \`;

        return \`
          <tr>
            <td>\${safeUserEmail}\${isCurrentUser ? ' <span style="color:#a78bfa;">(You)</span>' : ''}</td>
            <td>
              <select data-email="\${safeUserEmail}" data-original-role="\${safeUserRole}" \${disableSelect ? 'disabled' : ''}>
                \${optionsHtml}
              </select>
            </td>
            <td>
              <button data-email="\${safeUserEmail}" class="save-btn" \${disableSelect ? 'style="display:none;"' : 'disabled'}>Save</button>
              \${disableSelect ? '<span style="color:#b3b3b3;font-size:0.875rem;">(Cannot change your own role)</span>' : ''}
            </td>
          </tr>
        \`;
      }).join('');
      
      attachUserTableListeners();
    }

    function attachUserTableListeners() {
      document.querySelectorAll('select[data-email]').forEach(select => {
        select.addEventListener('change', function() {
          const originalRole = this.getAttribute('data-original-role');
          const currentRole = this.value;
          const saveBtn = this.closest('tr').querySelector('.save-btn');
          if (saveBtn) {
            saveBtn.disabled = originalRole === currentRole;
          }
        });
      });

      document.querySelectorAll('.save-btn').forEach(btn => {
        btn.addEventListener('click', async function() {
          const email = this.getAttribute('data-email');
          const select = this.closest('tr').querySelector('select');
          const role = select ? select.value : '';
          
          if (!email || !role || isSaving) return;
          
          if (role === "super_user" && CURRENT_USER_ROLE !== "super_user") {
            showMessage('Only super users can assign super_user role.', 'error');
            return;
          }

          const originalText = this.textContent;
          this.disabled = true;
          this.innerHTML = '<div class="loading"></div>Saving...';

          try {
            const res = await fetch('/api/users', {
              method: 'PATCH',
              headers: { 
                'Content-Type': 'application/json',
                'X-CSRF-Token': CSRF_TOKEN
              },
              body: JSON.stringify({ email, role })
            });
            
            if (res.ok) {
              if (select) select.setAttribute('data-original-role', role);
              showMessage('User role updated successfully!', 'success');
              this.disabled = true;
            } else if (res.status === 403) {
              throw new Error('You do not have permission to update users.');
            } else {
              throw new Error('Failed to update user.');
            }
          } catch (error) {
            showMessage(error.message || 'Error updating user role. Please try again.', 'error');
            console.error('Error updating user:', error);
          } finally {
            this.innerHTML = originalText;
            if (!this.disabled) this.disabled = false;
          }
        });
      });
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
    
    // --- Initialization and Event Listeners ---
    Object.keys(viewMap).forEach(viewName => {
      const { btn } = viewMap[viewName];
      if (btn) {
        btn.addEventListener('click', () => showView(viewName));
      }
    });
    
    document.addEventListener('DOMContentLoaded', () => {
    initDdnsModal();
    const urlParams = new URLSearchParams(window.location.search);
    const initialView = urlParams.get('view');
    if (initialView && viewMap[initialView]) {
        showView(initialView);
}});
  `;
}