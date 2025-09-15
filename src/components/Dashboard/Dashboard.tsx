import { escapeHtml } from "../../utils/helpers";
import { renderGeneralSettings } from "../GeneralSettings/GeneralSettings";
import { renderGlobalSettings } from "../GlobalSettings/GlobalSettings";
import { renderUsers } from "../Users/Users";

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
        <link rel="stylesheet" href="/Dashboards.css">
        <link rel="stylesheet" href="/GeneralSettings.css">
        <link rel="stylesheet" href="/GlobalSettings.css">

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
                      <span class="icon"><i class="material-icons">tune</i></span> General Settings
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

          ${safeRole === "admin" || safeRole === "super_user" ? renderGlobalSettings({ csrfToken }) : ""}
          ${safeRole === "admin" || safeRole === "super_user" ? renderGeneralSettings({ csrfToken }) : ""}
          ${safeRole === "admin" || safeRole === "super_user" ? renderUsers({ csrfToken, currentUserRole: safeRole, currentUserEmail: safeEmail }) : ""}
        </main>

        <script>
          const viewMap = {
            dashboard: { 
              btn: document.getElementById('dashboardBtn'), 
              view: document.getElementById('dashboardView') 
            },
            globalApp: { 
              btn: document.getElementById('globalAppBtn'), 
              view: document.getElementById('globalAppView'), 
              action: () => { window.loadPasswordConfig?.(); }
            },
            ddnsService: { 
              btn: document.getElementById('ddnsServiceBtn'), 
              view: document.getElementById('ddnsServiceView'), 
              action: () => { window.attachDdnsUserFormListeners?.(); }
            },
            users: { 
              btn: document.getElementById('usersBtn'), 
              view: document.getElementById('usersView'), 
              action: () => { window.loadUsers?.(); }
            }
          };

          function showView(viewName) {
            Object.values(viewMap).forEach(({ btn, view }) => {
              if (view) view.classList.remove('active');
              if (btn) btn.classList.remove('active');
            });
            
            const nestedBtns = document.querySelectorAll('.nested-btn');
            nestedBtns.forEach(btn => btn.classList.remove('active'));

            const { btn, view, action } = viewMap[viewName] || {};
            if (view) view.classList.add('active');
            if (btn) btn.classList.add('active');

            if (btn && btn.closest('.nav-details')) {
              btn.closest('.nav-details').open = true;
            }

            if (action) action();

            const newUrl = new URL(window.location.href);
            newUrl.searchParams.set('view', viewName);
            window.history.replaceState({ view: viewName }, '', newUrl);
          }
          
          Object.keys(viewMap).forEach(viewName => {
            const { btn } = viewMap[viewName];
            if (btn) {
              btn.addEventListener('click', () => showView(viewName));
            }
          });

          const urlParams = new URLSearchParams(window.location.search);
          const viewParam = urlParams.get('view');
          const initialView = viewParam && viewMap[viewParam] ? viewParam : 'dashboard';
          showView(initialView);
        </script>
      </body>
    </html>
  `, {
    headers: { "Content-Type": "text/html" },
  });
}
