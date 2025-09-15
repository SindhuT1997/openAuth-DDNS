import { escapeHtml } from "../../utils/helpers";

interface SidebarProps {
  email: string;
  role: string;
  csrfToken: string;
  onViewChange: (view: string) => void;
  currentView: string;
}

export function Sidebar({ email, role, csrfToken, onViewChange, currentView }: SidebarProps) {
  const safeEmail = escapeHtml(email);
  const safeRole = escapeHtml(role);
  const username = safeEmail.split("@")[0];
  
  return `
    <div class="sidebar">
      <h2>My Panel</h2>
      <nav>
        <button id="dashboardBtn" class="nav-btn ${currentView === 'dashboard' ? 'active' : ''}" onclick="window.changeView('dashboard')">
          <span class="icon"><i class="material-icons">dashboard</i></span>Dashboard
        </button>
        ${safeRole === "admin" || safeRole === "super_user" ? `
        <details class="nav-details">
          <summary class="nav-btn"><span class="icon"><i class="material-icons">settings</i></span> Configuration</summary>
          <div class="nested-menu">
            <button id="globalAppBtn" class="nav-btn nested-btn ${currentView === 'globalApp' ? 'active' : ''}" onclick="window.changeView('globalApp')">
              <span class="icon"><i class="material-icons">lock</i></span> Global Settings
            </button>
            <button id="generalAppBtn" class="nav-btn nested-btn ${currentView === 'generalApp' ? 'active' : ''}" onclick="window.changeView('generalApp')">
              <span class="icon"><i class="material-icons">tune</i></span> General Settings
            </button>
          </div>
        </details>
        ` : ""}
        ${safeRole === "admin" || safeRole === "super_user" ? `
        <button id="usersBtn" class="nav-btn ${currentView === 'users' ? 'active' : ''}" onclick="window.changeView('users')">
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
  `;
}