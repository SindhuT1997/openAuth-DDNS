import { escapeHtml, showMessage } from "../../utils/helpers";

interface UsersProps {
  csrfToken: string;
  currentUserRole: string;
  currentUserEmail: string;
}

export function renderUsers({ csrfToken, currentUserRole, currentUserEmail }: UsersProps): string {
  // This function generates the HTML and the inline script for the Users view.
  return `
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
    <script>
      (function() {
        const CSRF_TOKEN = "${csrfToken}";
        const CURRENT_USER_ROLE = "${currentUserRole}";
        const CURRENT_USER_EMAIL = "${currentUserEmail}";
        let isLoading = false;
        let isSaving = false;

        async function loadUsers() {
          if (isLoading) return;
          isLoading = true;
          const container = document.getElementById('usersTableContainer');
          if (container) {
            container.innerHTML = '<table><thead><tr><th>Email</th><th>Role</th><th>Actions</th></tr></thead><tbody id="usersTableBody"><tr><td colspan="3" style="text-align: center; padding: 2rem;"><div class="loading"></div>Loading users...</td></tr></tbody></table>';
          }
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
              if (tableBody) tableBody.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 2rem;">Access denied</td></tr>';
            } else {
              throw new Error('Failed to load users');
            }
          } catch (error) {
            if (tableBody) tableBody.innerHTML = '<tr><td colspan="3" style="text-align: center; color: #ef4444; padding: 2rem;">Error loading users. Please try again.</td></tr>';
            console.error('Error loading users:', error);
          } finally {
            isLoading = false;
          }
        }

        function renderUsersTable(users: any[], tableBody: HTMLElement | null) {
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
            
            const disableSelect = isCurrentUser || (currentUserRole !== "admin" && currentUserRole !== "super_user");
            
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
              const saveBtn = this.closest('tr')?.querySelector<HTMLButtonElement>('.save-btn');
              if (saveBtn) {
                saveBtn.disabled = originalRole === currentRole;
              }
            });
          });

          document.querySelectorAll('.save-btn').forEach(btn => {
            btn.addEventListener('click', async function() {
              const email = this.getAttribute('data-email');
              const select = this.closest('tr')?.querySelector<HTMLSelectElement>('select');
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
      })();
    </script>
  `;
}