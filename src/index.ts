import { issuer } from "@openauthjs/openauth";
import { CloudflareStorage } from "@openauthjs/openauth/storage/cloudflare";
import { PasswordProvider } from "@openauthjs/openauth/provider/password";
import { PasswordUI } from "@openauthjs/openauth/ui/password";
import { createSubjects } from "@openauthjs/openauth/subject";
import { object, string } from "valibot";

import type { Env } from "./types";
import {
  handleDdns,
  handleStatic,
  handleOauthRedirect,
  handleOauthCallback,
  handleDashboard,
  handleGetUsers,
  handlePatchUsers,
  handleDeleteUsers,
  handleGetPasswordConfig,
  handlePostPasswordConfig,
  handlePostDdnsUsers,
  handleLogout,
  handleDdnsEntry,
  handleDeleteDdnsEntry,
  handleGetDdnsEntries,
  handlePutDdnsEntry,
  handleAddInterface,
  handleAddSite,
  handleGetInterfaces,
  handleGetSites,
  handleGetDomains,
  handlePostDomain,
  handlePatchDomain,
  handleDeleteDomain,
  isAllowedDomain
} from "./api_handlers";
import { getOrCreateUser, getUserRole } from "./utils/database";
import { generateCsrfToken } from "./utils/auth";
import { validatePassword } from "./utils/passwordValidation";
import { sendBrevoEmail } from "./utils/helpers";

const subjects = createSubjects({
  user: object({
    id: string(),
  }),
});

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    const url = new URL(request.url);

    // DDNS endpoint - handled separately as it's a machine-to-machine endpoint
    if (url.pathname === "/ddns") {
      return handleDdns(request, env);
    }

    // // Serve static CSS
    // if (url.pathname === "/static/dashboard.css") {
    //   return handleStatic(request, env);
    // }


    // Route other API and UI endpoints
    switch (url.pathname) {
      case "/":
        return handleOauthRedirect(url);
      case "/callback":
        return handleOauthCallback(url);
      case "/dashboard":
        return handleDashboard(request, env);
      case "/api/users":
        if (request.method === "GET") return handleGetUsers(request, env);
        if (request.method === "PATCH") return handlePatchUsers(request, env);
        if (request.method === "DELETE") return handleDeleteUsers(request, env);
        break;
      case "/api/password-config":
        if (request.method === "GET") return handleGetPasswordConfig(request, env);
        if (request.method === "POST") return handlePostPasswordConfig(request, env);
        break;
      case "/api/ddns-users":
        if (request.method === "POST") return handlePostDdnsUsers(request, env);
        break;
      case "/api/ddns-entries":
        const id = url.pathname.split("/").pop();
        if (request.method === "GET") return handleGetDdnsEntries(request, env);
        break;
      case "/api/ddns-sites":
        if (request.method === "GET") return handleGetSites(request, env);
        if (request.method === "POST") return handleAddSite(request, env);
        break;
      case "/api/ddns-interfaces":
        if (request.method === "GET") return handleGetInterfaces(request, env);
        if (request.method === "POST") return handleAddInterface(request, env);
        break;
      case "/logout":
        if (request.method === "POST") return handleLogout();
        break;
      case "/api/domains":
        if (request.method === "GET") return handleGetDomains(request, env);
        if (request.method === "POST") return handlePostDomain(request, env);
        break;
    }
    const urlPath = url.pathname.split('/');
    // Handle dynamic paths like /api/domains/:id
    if (urlPath[1] === 'api' && urlPath[2] === 'domains' && urlPath.length === 4) {
      const domainId = urlPath[3];
      switch (request.method) {
        case 'PATCH':
          return handlePatchDomain(request, env, domainId);
        case 'DELETE':
          return handleDeleteDomain(request, env, domainId);
      }
    }
    if (url.pathname.startsWith("/api/ddns-entries/") && request.method === "PUT") {
      const id = url.pathname.split("/").pop();
      if (id) {
        return handlePutDdnsEntry(request, env, id);
      }
    }
    if (url.pathname.startsWith("/api/ddns-entries/") && request.method === "DELETE") {
      const id = url.pathname.split("/").pop();
      if (id) {
        return handleDeleteDdnsEntry(request, env, id);
      }
    }
    // --- DDNS Sites ---
    // if (url.pathname === "/api/ddns-sites" && request.method === "GET") {
    //   return handleGetSites(request, env);
    // }
    // if (url.pathname === "/api/ddns-sites" && request.method === "POST") {
    //   return handleAddSite(request, env);
    // }

    // --- DDNS Interfaces ---
    // if (url.pathname === "/api/ddns-interfaces" && request.method === "GET") {
    //   return handleGetInterfaces(request, env);
    // }
    // if (url.pathname === "/api/ddns-interfaces" && request.method === "POST") {
    //   return handleAddInterface(request, env);
    // }


    // Default OAuth and login routes handled by OpenAuthJS
    return issuer({
      storage: CloudflareStorage({
        namespace: env.AUTH_STORAGE as any,
      }),
      subjects,
      providers: {
        password: PasswordProvider(
          PasswordUI({
            validatePassword: async (password: string, email?: string) => {
              console.log("Password validation called with:", { password, email });

              // Domain validation (if email is provided)
              if (email) {
                const allowed = await isAllowedDomain(env, email);
                if (!allowed) return "This domain is not allowed for registration";
              }

              // Password validation
              const passwordError = await validatePassword(password, env);
              if (passwordError) return passwordError;

              return undefined;
            },
            sendCode: async (email, code) => {
              // console.log("email id for domain checkup", email);
              // const allowed = await isAllowedDomain(env, email);
              // if (!allowed) return "This domain is not allowed for registration";
              // Validate domain before sending code
              const allowed = await isAllowedDomain(env, email);
              // if (!allowed) {
              //   toast.error(error.message, "This domain is not allowed for registration");
              // }
              console.log("your code is", email, ":", code);
              const apiKey = env.BREVO_API_KEY;
              const fromEmail = "donotreply@kangeyalabs.com";

              const subject = "Your Verification Code";
              const htmlContent = `<p>Hello,</p><p>Your verification code is: <strong>${code}</strong></p>`;
              const textContent = `Your verification code is: ${code}`;

              try {
                const result = await sendBrevoEmail(apiKey, fromEmail, email, subject, htmlContent, textContent);
                console.log("Brevo send result:", result);
              } catch (err) {
                console.error("Failed to send email:", err);
                throw err;
              }

            },
            copy: {
              input_code: "Code (check Worker logs)",
            },
          }),
        ),
      },
      theme: {
        title: "Open Auth DDNS",
        background: "#1a1a2e",
        primary: "#8648ccff",
        favicon: "https://workers.cloudflare.com//favicon.ico",
        logo: {
          dark: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTrZDZc0Zy-4uOGXd5dhkDOxmzpAYhopD7NzcnhbZBXSeCAdXStEthQc_taB7UBH-uLmB8&usqp=CAU",
          light: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTrZDZc0Zy-4uOGXd5dhkDOxmzpAYhopD7NzcnhbZBXSeCAdXStEthQc_taB7UBH-uLmB8&usqp=CAU",
        },
      },
      success: async (ctx, value) => {
        const userId = await getOrCreateUser(env, value.email);
        const userRole = await getUserRole(env, userId);

        const csrfToken = generateCsrfToken();
        await env.AUTH_STORAGE.put(`csrf:${userId}`, csrfToken, { expirationTtl: 3600 });

        const sessionCookie = `APP_SESSION=${encodeURIComponent(userId)}; Path=/; HttpOnly; Secure; SameSite=Lax`;
        const csrfCookie = `XSRF-TOKEN=${csrfToken}; Path=/; Secure; SameSite=Lax`;

        const headers = new Headers();
        headers.append("Set-Cookie", sessionCookie);
        headers.append("Set-Cookie", csrfCookie);
        headers.append("Location", "/dashboard");

        return new Response(null, { status: 302, headers });
      },
    }).fetch(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
