import { escapeHtml, showMessage } from "../../utils/helpers";

interface GeneralSettingsProps {
  csrfToken: string;
}

export function renderGeneralSettings({ csrfToken }: GeneralSettingsProps): string {
  // This function generates the HTML for the DDNS form and its inline script.
  return `
    <div id="generalAppView" class="view">
      <h1>General Settings</h1>
      <p>Manage general system settings.</p>
      <div class="config-section ddns-form-container">
        <h2>Add DDNS User</h2>
        <form id="addDdnsUserForm" class="config-form">
          <input type="hidden" name="csrfToken" value="${escapeHtml(csrfToken)}" />
          <div class="form-grid">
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
              <input type="text" id="ddns-domain" name="domain" placeholder="Enter domain (e.g., example.com)" required />
            </div>
          </div>
          <div class="button-container">
            <button type="submit" class="save-btn">Add User</button>
          </div>
        </form>
      </div>
    </div>
    <script>
      (function() {
        const CSRF_TOKEN = "${escapeHtml(csrfToken)}";

        window.attachDdnsUserFormListeners = function() {
          const form = document.getElementById('addDdnsUserForm');
          if (form) {
            form.addEventListener('submit', async function(e) {
              e.preventDefault();
              const formData = new FormData(form);
              const userData = Object.fromEntries(formData.entries());
              const submitBtn = form.querySelector('button[type="submit"]');
              const originalText = submitBtn.textContent;
              
              if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Adding...';
              }

              try {
                const res = await fetch('/api/ddns-users', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': CSRF_TOKEN
                  },
                  body: JSON.stringify({
                    username: userData.username,
                    password: userData.password,
                    domain: userData.domain
                  })
                });

                if (res.ok) {
                  const message = await res.text();
                  showMessage(message || 'DDNS user added successfully!', 'success');
                  form.reset();
                } else {
                  const errorMessage = await res.text();
                  throw new Error(errorMessage || 'Failed to add DDNS user.');
                }
              } catch (error) {
                showMessage(error.message || 'Error adding user. Please try again.', 'error');
                console.error('Error adding DDNS user:', error);
              } finally {
                if (submitBtn) {
                  submitBtn.disabled = false;
                  submitBtn.textContent = originalText;
                }
              }
            });
          }
        };
        // Call the listener function immediately to attach listeners on page load
        attachDdnsUserFormListeners();
      })();
    </script>
  `;
}