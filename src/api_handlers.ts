import type { Env } from "./types";
import { updateDDNS } from "./utils/ddns";
import { sendBrevoEmail } from "./utils/helpers";
import { requireAuth, generateCsrfToken } from "./utils/auth";
// import { renderDashboard } from "./components/Dashboard";
// import { renderDashboard } from "./components/Dashboard/Dashboard";
import { getPasswordConfig, savePasswordConfig } from "./utils/passwordValidation";
import { hashPassword } from "./utils/hashpassword";
import { renderDashboard } from "./dashboard";
import { v4 as uuidv4 } from 'uuid';
/**
 * Handles DDNS update requests.
 */
export async function handleDdns(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const ip = url.searchParams.get("ip") || request.headers.get("CF-Connecting-IP") || "";
  const user = url.searchParams.get("user") || "";
  const pass = url.searchParams.get("pass") || "";

  const result = await updateDDNS(user, pass, ip, env);
  return new Response(result, { status: 200 });
}

/**
 * Handles serving the static dashboard CSS file.
 */
export async function handleStatic(request: Request, env: Env): Promise<Response> {
  const css = await env.AUTH_STORAGE.get("dashboard.css");
  if (!css) {
    return new Response("CSS file not found", { status: 404 });
  }
  return new Response(css, {
    headers: { "Content-Type": "text/css" },
  });
}

/**
 * Handles the initial OAuth redirection.
 */
export async function handleOauthRedirect(url: URL): Promise<Response> {
  url.searchParams.set("redirect_uri", url.origin + "/callback");
  url.searchParams.set("client_id", "your-client-id");
  url.searchParams.set("response_type", "code");
  url.pathname = "/authorize";
  console.log("url path detect 1:",url.pathname);
  console.log("url detect 1:",url.toString());
  return Response.redirect(url.toString());
}

/**
 * Handles the OAuth callback.
 */
export async function handleOauthCallback(url: URL): Promise<Response> {
  return Response.json({
    message: "OAuth flow complete!",
    params: Object.fromEntries(url.searchParams.entries()),
  });
}

/**
 * Renders the user dashboard if authenticated.
 */
export async function handleDashboard(request: Request, env: Env): Promise<Response> {
  const authResult = await requireAuth(env, request);
  if (authResult instanceof Response) return authResult;

  const userEmail = await env.AUTH_DB.prepare(
    `SELECT email FROM user WHERE id = ?`
  ).bind(authResult.userId).first<{ email: string }>();

  if (!userEmail) {
    return new Response("User not found", { status: 404 });
  }

  const csrfToken = generateCsrfToken();
  await env.AUTH_STORAGE.put(`csrf:${authResult.userId}`, csrfToken, { expirationTtl: 3600 });

  return renderDashboard(userEmail.email, authResult.userRole, csrfToken);
}

/**
 * Handles GET request for all users.
 */
export async function handleGetUsers(request: Request, env: Env): Promise<Response> {
    const authResult = await requireAuth(env, request, ["admin", "super_user"]);
    if (authResult instanceof Response) return authResult;

    const users = await env.AUTH_DB.prepare(
        `SELECT id, email, role, enabled, created_at FROM user ORDER BY email`
    ).all<{ id: string; email: string; role: string; enabled: number; created_at: string }>();

    return Response.json(users.results || []);
}


/**
 * Handles PATCH request to update a user's role.
 */
export async function handlePatchUsers(request: Request, env: Env): Promise<Response> {
    const authResult = await requireAuth(env, request, ["admin", "super_user"]);
    if (authResult instanceof Response) return authResult;

  try {
    const { email, role, enabled } = await request.json() as { email: string; role?: string; enabled?: boolean };
        const validRoles = ["restricted_user", "admin", "super_user", "rwuser", "rouser"];
        
        if (role && !validRoles.includes(role)) {
            return new Response("Invalid role", { status: 400 });
        }

        let query = "UPDATE user SET ";
        const params = [];
        
        if (role) {
            query += "role = ?";
            params.push(role);
        }
        
        if (enabled !== undefined) {
            if (role) query += ", ";
            query += "enabled = ?";
            params.push(enabled ? 1 : 0);
        }
        
        query += " WHERE email = ?";
        params.push(email);

        await env.AUTH_DB.prepare(query).bind(...params).run();

        return new Response("User updated successfully", { status: 200 });
    } catch (error) {
        console.error("Error updating user:", error);
        return new Response("Error updating user", { status: 500 });
    }
}

// Add handleDeleteUsers function
export async function handleDeleteUsers(request: Request, env: Env): Promise<Response> {
    const authResult = await requireAuth(env, request, ["admin", "super_user"]);
    if (authResult instanceof Response) return authResult;

  try {
    const { email } = await request.json() as { email: string };
        
        // Prevent users from deleting themselves
        const authHeader = request.headers.get('Authorization');
        const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
        
        if (token) {
            const payload = JSON.parse(atob(token.split('.')[1]));
            if (payload.email === email) {
                return new Response("Cannot delete your own account", { status: 400 });
            }
        }

        await env.AUTH_DB.prepare(
            `DELETE FROM user WHERE email = ?`
        ).bind(email).run();

        return new Response("User deleted successfully", { status: 200 });
    } catch (error) {
        console.error("Error deleting user:", error);
        return new Response("Error deleting user", { status: 500 });
    }
}

/**
 * Handles GET request for password configuration.
 */
export async function handleGetPasswordConfig(request: Request, env: Env): Promise<Response> {
  const authResult = await requireAuth(env, request, ["admin", "super_user"]);
  if (authResult instanceof Response) return authResult;

  const config = await getPasswordConfig(env);
  return Response.json(config);
}

/**
 * Handles POST request to save password configuration.
 */
export async function handlePostPasswordConfig(request: Request, env: Env): Promise<Response> {
  const authResult = await requireAuth(env, request, ["admin", "super_user"]);
  if (authResult instanceof Response) return authResult;

  try {
    const config = await request.json() as Partial<import("./utils/passwordValidation").PasswordConfig>;
    const user = await env.AUTH_DB.prepare(
      `SELECT email FROM user WHERE id = ?`
    ).bind(authResult.userId).first<{ email: string }>();

    await savePasswordConfig(env, config, user?.email || authResult.userId);
    return new Response("Configuration saved successfully", { status: 200 });
  } catch (error) {
    console.error("Error saving password configuration:", error);
    return new Response("Error saving configuration", { status: 500 });
  }
}

/**
 * Handles POST request to create a new DDNS user.
 */
// export async function handlePostDdnsUsers(request: Request, env: Env): Promise<Response> {
//   const authResult = await requireAuth(env, request, ["admin", "super_user"]);
//   if (authResult instanceof Response) return authResult;

//   try {
//     const { username, password, domain } = await request.json();

//     if (!username || !password || !domain) {
//       return new Response("Missing required fields", { status: 400 });
//     }

//     const hashedPassword = await hashPassword(password);

//     await env.AUTH_DB.prepare(
//       `INSERT INTO ddns_users (username, password, domain) VALUES (?, ?, ?)`
//     ).bind(username, hashedPassword, domain).run();

//     return new Response("DDNS user created successfully", { status: 201 });
//   } catch (error) {
//     console.error("Error creating DDNS user:", error);
//     return new Response("Error creating user", { status: 500 });
//   }
// }

export async function handleGetDdnsEntries(request: Request, env: Env): Promise<Response> {
  // Requires authentication to ensure only authorized users can view the list
  const authResult = await requireAuth(env, request, ["admin", "super_user"]);
  if (authResult instanceof Response) return authResult;

  try {
    const { results } = await env.AUTH_DB.prepare("SELECT * FROM ddns_users").all();
    return new Response(JSON.stringify(results), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error("Error fetching DDNS entries:", error);
    return new Response("Error fetching entries", { status: 500 });
  }
}
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  // A real implementation would verify the password against the hash.
  // For now, this is a placeholder.
  console.warn("Using placeholder for verifyPassword. Implement a secure verification algorithm.");
  return `hashed_${password}` === hashedPassword;
}
export async function handleDdnsEntry(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const username = url.searchParams.get("username");
  const password = url.searchParams.get("password");
  const ipv4 = url.searchParams.get("ipv4");
  const ipv6 = url.searchParams.get("ipv6");

  if (!username || !password) {
    return new Response("Missing username or password", { status: 401 });
  }

  try {
    // Find the user and verify their password
    const { results } = await env.AUTH_DB.prepare(
      "SELECT * FROM ddns_users WHERE username = ?"
    ).bind(username).all();

  const user = results[0];
  if (!user || !(await verifyPassword(password as string, user.password))) {
      return new Response("Invalid username or password", { status: 401 });
    }

    // --- Cloudflare API Update Logic ---
    // This is where you would call the Cloudflare API to update the DNS records.
    // You'll need to use the `user.cf_token`, `user.cf_zone_id`, and `user.domain`.

    // Example logic (requires the Cloudflare API to be called here):
    // const cfApiUrl = `https://api.cloudflare.com/client/v4/zones/${user.cf_zone_id}/dns_records`;
    // const headers = {
    //     "Authorization": `Bearer ${user.cf_token}`,
    //     "Content-Type": "application/json"
    // };

    // 1. Find the existing DNS record for the domain (e.g., A record for IPv4)
    // 2. If it exists, update it with the new IP address.
    // 3. If it doesn't exist, create a new record.

    // Placeholder response for demonstration
    const updateStatus = {
      success: true,
      message: `DNS records for ${user.domain} updated successfully.`,
      ipv4_updated: ipv4,
      ipv6_updated: ipv6,
    };

    // End of Cloudflare API Update Logic
    return new Response(JSON.stringify(updateStatus), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error("Error updating DDNS entry:", error);
    return new Response("Error processing request", { status: 500 });
  }
}

// NOTE: This function allows an admin to delete a DDNS entry by ID.
export async function handleDeleteDdnsEntry(request: Request, env: Env,id: string): Promise<Response> {
  const authResult = await requireAuth(env, request, ["admin", "super_user"]);
  if (authResult instanceof Response) return authResult;

  try {
    // const { id } = await request.json() as { id: string };
    if (!id) {
      return new Response("Missing required field 'id'", { status: 400 });
    }

    const stmt = env.AUTH_DB.prepare("DELETE FROM ddns_users WHERE id = ?").bind(id);
    const { success } = await stmt.run();

    if (success) {
      return new Response("DDNS entry deleted successfully", { status: 200 });
    } else {
      return new Response("DDNS entry not found or could not be deleted", { status: 404 });
    }
  } catch (error) {
    console.error("Error deleting DDNS entry:", error);
    return new Response("Error deleting entry", { status: 500 });
  }
}

// NOTE: This function allows an admin to update a DDNS entry by ID.
export async function handlePutDdnsEntry(
  request: Request,
  env: Env,
  id: string
): Promise<Response> {
  const authResult = await requireAuth(env, request, ["admin", "super_user"]);
  if (authResult instanceof Response) return authResult;

  try {
    const {
      username,
      password,
      domain,
      site,
      interface: iface,
      cf_token,
      cf_zone_id,
      updateInterval,
      enabled
    } = await request.json() as {
      username?: string;
      password?: string;
      domain?: string;
      site?: string;
      interface?: string;
      cf_token?: string;
      cf_zone_id?: string;
      updateInterval?: number;
      enabled?: boolean;
    };
    const updates: string[] = [];
    const values: (string | number)[] = [];

    if (username) { updates.push("username = ?"); values.push(username); }
    if (domain) { updates.push("domain = ?"); values.push(domain); }
    if (site) { updates.push("site = ?"); values.push(site); }
    if (iface) { updates.push("interface = ?"); values.push(iface); }
    if (cf_token) { updates.push("cf_token = ?"); values.push(cf_token); }
    if (cf_zone_id) { updates.push("cf_zone_id = ?"); values.push(cf_zone_id); }
    if (password) {
      const hashedPassword = await hashPassword(password);
      updates.push("password = ?");
      values.push(hashedPassword);
    }
    // Add new fields to the update list
    if (updateInterval !== undefined) {
      updates.push("update_interval = ?");
      values.push(updateInterval);
    }
    if (enabled !== undefined) {
      updates.push("enabled = ?");
      values.push(enabled ? 1 : 0); // Convert boolean to integer
    }

    if (updates.length === 0) {
      return new Response("No fields to update", { status: 400 });
    }

    values.push(id); // from URL
    const stmt = env.AUTH_DB.prepare(
      `UPDATE ddns_users SET ${updates.join(", ")} WHERE id = ?`
    ).bind(...values);

    const { success } = await stmt.run();
    return success
      ? new Response("DDNS entry updated successfully", { status: 200 })
      : new Response("DDNS entry not found or could not be updated", { status: 404 });
  } catch (error) {
    console.error("Error updating DDNS entry:", error);
    return new Response("Error updating entry", { status: 500 });
  }
}
// NOTE: Corrected version of your original function to include all table fields.
export async function handlePostDdnsUsers(request: Request, env: Env): Promise<Response> {
  console.log("handlePostDdnsUsers called");
  const authResult = await requireAuth(env, request, ["admin", "super_user"]);
  console.log("Auth result:", authResult);
  if (authResult instanceof Response) return authResult;
  console.log("Authenticated user:", authResult.userId, "Role:", authResult.userRole);
  try {
    const { username, password, domain, site, interface: iface, cf_token, cf_zone_id, update_interval, enabled } = await request.json() as {
      username: string;
      password: string;
      domain: string;
      site: string;
      interface: string;
      cf_token: string;
      cf_zone_id: string;
      update_interval: number;
      enabled: boolean;
    };
    console.log("Request body:", { username, domain, site, iface, cf_token, cf_zone_id, update_interval, enabled });
    if (!username || !password || !domain || !site || !iface || !cf_token || !cf_zone_id || update_interval === undefined || enabled === undefined) {
      return new Response("Missing required fields", { status: 400 });
    }

    const hashedPassword = await hashPassword(password);

    await env.AUTH_DB.prepare(
      `INSERT INTO ddns_users (username, password, domain, site, interface, cf_token, cf_zone_id, update_interval, enabled) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(username, hashedPassword, domain, site, iface, cf_token, cf_zone_id, update_interval, enabled ? 1 : 0).run();

    return new Response("DDNS user created successfully", { status: 201 });
  } catch (error) {
    console.error("Error creating DDNS user:", error);
    return new Response("Error creating user", { status: 500 });
  }
}
/**
 * Handles user logout.
 */
export async function handleLogout(): Promise<Response> {
  const headers = new Headers();
  headers.append("Set-Cookie", "APP_SESSION=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
  headers.append("Location", "/");
  return new Response("Logged out", { status: 302, headers });
}


// GET all sites
export async function handleGetSites(request: Request, env: any): Promise<Response> {
  try {
    const { results } = await env.AUTH_DB.prepare("SELECT site_name FROM ddns_sites ORDER BY site_name").all();
    return new Response(JSON.stringify(results), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    console.error("Error fetching sites:", err);
    return new Response("Failed to fetch sites", { status: 500 });
  }
}

// POST new site
export async function handleAddSite(request: Request, env: any): Promise<Response> {
  try {
    const body = await request.json() as { site?: string };
    const site = body.site?.trim();
    if (!site) return new Response("Site name required", { status: 400 });

    // Check if site already exists
    const existing = await env.AUTH_DB.prepare("SELECT site_name FROM ddns_sites WHERE site_name = ?").bind(site).first();
    if (existing) {
      return new Response("Site already exists", { status: 409 });
    }

    await env.AUTH_DB.prepare("INSERT INTO ddns_sites (site_name) VALUES (?)").bind(site).run();
    return new Response("Site added", { status: 201 });
  } catch (err) {
    console.error("Error adding site:", err);
    return new Response("Failed to add site", { status: 500 });
  }
}

// GET all interfaces
export async function handleGetInterfaces(request: Request, env: any): Promise<Response> {
  try {
    const { results } = await env.AUTH_DB.prepare("SELECT interface_name FROM ddns_interfaces ORDER BY interface_name").all();
    return new Response(JSON.stringify(results), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    console.error("Error fetching interfaces:", err);
    return new Response("Failed to fetch interfaces", { status: 500 });
  }
}

// POST new interface
export async function handleAddInterface(request: Request, env: any): Promise<Response> {
  try {
    const body = await request.json() as { interface?: string };
    const iface = body.interface?.trim();
    if (!iface) return new Response("Interface name required", { status: 400 });

    // Check if interface already exists
    const existing = await env.AUTH_DB.prepare("SELECT interface_name FROM ddns_interfaces WHERE interface_name = ?").bind(iface).first();
    if (existing) {
      return new Response("Interface already exists", { status: 409 });
    }

    await env.AUTH_DB.prepare("INSERT INTO ddns_interfaces (interface_name) VALUES (?)").bind(iface).run();
    return new Response("Interface added", { status: 201 });
  } catch (err) {
    console.error("Error adding interface:", err);
    return new Response("Failed to add interface", { status: 500 });
  }
}
// Helper function for domain validation
function isValidDomain(domain: string): boolean {
  const domainRegex = /^(?!-)[A-Za-z0-9-]{1,63}(?<!-)(\.[A-Za-z]{2,})+$/;
  return domainRegex.test(domain);
}

/**
 * Handles GET request to fetch all domains.
 */
export async function handleGetDomains(request: Request, env: Env): Promise<Response> {
  const authResult = await requireAuth(env, request, ["admin", "super_user"]);
  if (authResult instanceof Response) return authResult;

  try {
    const { results } = await env.AUTH_DB.prepare(
      `SELECT id, domain, enabled, created_at FROM domains ORDER BY domain`
    ).all<{ id: string; domain: string; enabled: number; created_at: string }>();

    // D1 returns enabled as 1 or 0, so convert to boolean for the frontend
    const domains = results.map(d => ({
      ...d,
      enabled: d.enabled === 1
    }));
    return Response.json(domains);
  } catch (error) {
    console.error("Error fetching domains:", error);
    return new Response("Failed to fetch domains", { status: 500 });
  }
}

/**
 * Handles POST request to create a new domain.
 */
export async function handlePostDomain(request: Request, env: Env): Promise<Response> {
  const authResult = await requireAuth(env, request, ["admin", "super_user"]);
  if (authResult instanceof Response) return authResult;

  try {
    const { domain } = await request.json() as { domain: string };

    if (!domain || !isValidDomain(domain)) {
      return new Response("Invalid domain name", { status: 400 });
    }

    // Check for existing domain to prevent duplicates
    const existing = await env.AUTH_DB.prepare(
      `SELECT id FROM domains WHERE domain = ?`
    ).bind(domain).first();

    if (existing) {
      return new Response("Domain already exists", { status: 409 });
    }

    const newId = uuidv4();
    await env.AUTH_DB.prepare(
      `INSERT INTO domains (id, domain, enabled, created_at) VALUES (?, ?, ?, ?)`
    ).bind(newId, domain, 1, new Date().toISOString()).run();

    return new Response("Domain added successfully", { status: 201 });
  } catch (error) {
    console.error("Error adding domain:", error);
    return new Response("Failed to add domain", { status: 500 });
  }
}

/**
 * Handles PATCH request to update a domain's status.
 */
export async function handlePatchDomain(request: Request, env: Env, id: string): Promise<Response> {
  const authResult = await requireAuth(env, request, ["admin", "super_user"]);
  if (authResult instanceof Response) return authResult;

  try {
    const { enabled } = await request.json() as { enabled: boolean };

    if (typeof enabled !== 'boolean') {
      return new Response("Invalid status provided", { status: 400 });
    }

    const { success } = await env.AUTH_DB.prepare(
      `UPDATE domains SET enabled = ? WHERE id = ?`
    ).bind(enabled ? 1 : 0, id).run();

    if (!success) {
      return new Response("Domain not found", { status: 404 });
    }

    return new Response("Domain updated successfully", { status: 200 });
  } catch (error) {
    console.error("Error updating domain:", error);
    return new Response("Failed to update domain", { status: 500 });
  }
}

/**
 * Handles DELETE request to delete a domain.
 */
export async function handleDeleteDomain(request: Request, env: Env, id: string): Promise<Response> {
  const authResult = await requireAuth(env, request, ["admin", "super_user"]);
  if (authResult instanceof Response) return authResult;

  try {
    const { success } = await env.AUTH_DB.prepare(
      `DELETE FROM domains WHERE id = ?`
    ).bind(id).run();

    if (!success) {
      return new Response("Domain not found", { status: 404 });
    }

    return new Response("Domain deleted successfully", { status: 200 });
  } catch (error) {
    console.error("Error deleting domain:", error);
    return new Response("Failed to delete domain", { status: 500 });
  }
}

export async function isAllowedDomain(env: Env, email: string): Promise<boolean> {
  const domainPart = email.split("@")[1]; // ex: gmail.com
  if (!domainPart) return false;

  const row = await env.AUTH_DB.prepare(
    `SELECT id FROM domains WHERE domain = ? AND enabled = 1`
  ).bind(`@${domainPart}`).first();
  console.log("Domain check for", domainPart, "found:", row);
  return !!row;
}