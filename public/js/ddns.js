// Import common functions if needed
const { escapeHtml, showMessage } = require('./common.js');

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
    
    const url = mode === 'create' ? '/api/ddns-users' : '/api/ddns-entries/${data.id}';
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
                'X-CSRF-Token': window.CSRF_TOKEN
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
            headers: { 'X-CSRF-Token': window.CSRF_TOKEN }
        });
        
        if (!response.ok) {
            throw new Error('HTTP error! status: ${response.status}');
        }

        const ddnsEntries = await response.json();
        
        if (ddnsEntries.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 2rem;">No DDNS entries found.</td></tr>';
            return;
        }

        tableBody.innerHTML = ddnsEntries.map(entry => `
            <tr data-entry-id="${entry.id}">
                <td>${escapeHtml(entry.site || 'N/A')}</td>
                <td>${escapeHtml(entry.interface || 'N/A')}</td>
                <td>${escapeHtml(entry.username || 'N/A')}</td>
                <td>${escapeHtml(entry.domain || 'N/A')}</td>
                <td>${entry.updateInterval || 15} minutes</td>
                <td>${entry.enabled ? 'Yes' : 'No'}</td>
                <td>
                    <button class="edit-btn" data-entry='${JSON.stringify(entry).replace(/'/g, "&#39;")}'>
                        <i class="material-icons">edit</i>
                    </button>
                    <button class="delete-btn" data-entry-id="${entry.id}">
                        <i class="material-icons">delete</i>
                    </button>
                </td>
            </tr>
        `).join('');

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
        const response = await fetch(`/api/ddns-entries/${entryId}`, {
            method: 'DELETE',
            headers: { 'X-CSRF-Token': window.CSRF_TOKEN }
        });

        if (response.ok) {
            showMessage('DDNS entry deleted successfully!', 'success');
            loadDdnsEntries(); // Refresh the table
        } else {
            const error = await response.text();
            showMessage(error || 'Failed to delete DDNS entry.', 'error');
        }
    } catch (error) {
        showMessage('An error occurred. Please try again.', 'error');
        console.error('Error deleting DDNS entry:', error);
    }
}

// Export for use in other modules if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    initDdnsModal,
    showDdnsModal,
    hideDdnsModal,
    populateDdnsForm,
    handleDdnsFormSubmit,
    loadDdnsEntries,
    attachDdnsTableListeners,
    deleteDdnsEntry
  };
}