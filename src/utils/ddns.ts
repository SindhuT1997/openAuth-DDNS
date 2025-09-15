import type { Env } from "../types";
export async function updateDDNS(user: string, pass: string, clientIP: string, env: Env) {

  const userRecord  = await env.AUTH_DB.prepare(
    `SELECT username, password, domain FROM ddns_users WHERE username = ?`
  ).bind(user).first<{ username: string; password: string; domain: string }>();
//   console.log("userRecord:", userRecord);
  if (!userRecord ) {
    return `Invalid user: ${user}`;
  }

  if (pass !== userRecord.password) {
    return "Unauthorized";
  }

  const domain = userRecord.domain;
  const ip = clientIP;

  // Cloudflare API
  const cfApiToken = env.CF_API_TOKEN;
  const zoneId =  env.CF_ZONE_ID;

  // Fetch DNS records
  const getRecords = await fetch(
    `https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`,
    {
      headers: {
        Authorization: `Bearer ${cfApiToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  const data = await getRecords.json<any>();
  const record = data.result.find((r: any) => r.name === domain);

  const recordData = {
    type: "A",
    name: domain,
    content: ip,
    ttl: 300,
    proxied: false,
  };

  if (!record) {
    await fetch(`https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfApiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(recordData),
    });
  } else {
    await fetch(
      `https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records/${record.id}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${cfApiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(recordData),
      }
    );
  }

  return `Updated ${domain} to ${ip}`;
}
