export function renderDashboard(email: string): Response {
  const username = email.split("@")[0];
  return new Response(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Dashboard</title>
        <style>
          body {
            background-color: #f9fafb;
            min-height: 100vh;
            font-family: Arial, sans-serif;
            margin: 0;
            display: flex;
          }

          .sidebar {
            width: 16rem;
            background: linear-gradient(to bottom, #1e40af, #1e3a8a);
            color: white;
            display: flex;
            flex-direction: column;
            padding: 2rem 1rem;
            box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
          }

          .sidebar h2 {
            font-size: 1.75rem;
            font-weight: 800;
            margin-bottom: 2.5rem;
            letter-spacing: 1px;
          }

          .nav-btn {
            padding: 0.5rem 1rem;
            text-align: left;
            border-radius: 0.5rem;
            background: none;
            border: none;
            color: white;
            font-size: 1rem;
            cursor: pointer;
            transition: background 0.2s ease-in-out;
          }

          .nav-btn:hover,
          .nav-btn.active {
            background-color: #1d4ed8;
          }

          .logout-btn {
            width: 100%;
            padding: 0.5rem 1rem;
            background: white;
            color: #1e3a8a;
            font-weight: bold;
            border: none;
            border-radius: 0.5rem;
            cursor: pointer;
            transition: background 0.2s ease-in-out;
          }

          .logout-btn:hover {
            background: #e0e7ff;
          }

          .sidebar form {
            margin-top: auto;
            padding-top: 2rem;
            border-top: 1px solid #1d4ed8;
          }

          main {
            flex: 1;
            padding: 2.5rem;
            background-color: #f3f4f6;
          }

          h1 {
            font-size: 2.25rem;
            font-weight: bold;
            color: #1f2937;
            margin-bottom: 1rem;
          }

          p {
            color: #4b5563;
          }

          .card-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 1.5rem;
            margin-top: 1.5rem;
          }

          .card {
            background: white;
            border-radius: 0.75rem;
            padding: 1.5rem;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
            transition: box-shadow 0.2s ease-in-out;
          }

          .card:hover {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          }

          .card h3 {
            font-size: 1.125rem;
            font-weight: 600;
            color: #374151;
          }

          .card p {
            margin-top: 0.5rem;
            color: #6b7280;
          }

          .form-group {
            background: white;
            border-radius: 0.75rem;
            padding: 1.5rem;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
          }

          .form-group label {
            display: block;
            margin-bottom: 0.5rem;
            font-weight: 500;
            color: #374151;
          }

          .form-group input {
            width: 100%;
            padding: 0.5rem 1rem;
            border: 1px solid #d1d5db;
            border-radius: 0.5rem;
            font-size: 1rem;
          }

          .form-group input:focus {
            outline: none;
            border-color: #3b82f6;
            box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
          }
        </style>
      </head>
      <body>
        <div class="sidebar">
          <h2>My Panel</h2>
          <nav>
            <button id="dashboardBtn" class="nav-btn">📊 Dashboard</button>
            <button id="configureBtn" class="nav-btn">⚙️ Configure</button>
          </nav>
          <form action="/logout" method="POST">
            <button type="submit" class="logout-btn">🚪 Logout</button>
          </form>
        </div>

        <main>
          <div id="dashboardView">
            <h1>Hello, ${username} 👋</h1>
            <p>Welcome to your dashboard. Here’s what’s happening today.</p>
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

          <div id="configureView" style="display:none;">
            <h1>⚙️ Configure</h1>
            <p>This is the configure page where you can change your settings.</p>
            <div class="form-group">
              <label>Example Setting</label>
              <input type="text" placeholder="Enter value" />
            </div>
          </div>
        </main>

        <script>
          const dashboardBtn = document.getElementById('dashboardBtn');
          const configureBtn = document.getElementById('configureBtn');
          const dashboardView = document.getElementById('dashboardView');
          const configureView = document.getElementById('configureView');

          function setActive(btn) {
            [dashboardBtn, configureBtn].forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
          }

          dashboardBtn.addEventListener('click', () => {
            dashboardView.style.display = '';
            configureView.style.display = 'none';
            setActive(dashboardBtn);
          });

          configureBtn.addEventListener('click', () => {
            dashboardView.style.display = 'none';
            configureView.style.display = '';
            setActive(configureBtn);
          });

          setActive(dashboardBtn);
        </script>
      </body>
    </html>
  `, {
    headers: { "Content-Type": "text/html" },
  });
}
