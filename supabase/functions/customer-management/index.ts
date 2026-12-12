import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors });

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!url || !serviceKey || !anonKey || !token) return json({ error: "Unauthorized" }, 401);

    const authResponse = await fetch(url + "/auth/v1/user", {
      headers: { apikey: anonKey, Authorization: "Bearer " + token }
    });
    if (!authResponse.ok) return json({ error: "Unauthorized" }, 401);
    const caller = await authResponse.json();

    const adminResponse = await fetch(
      url + "/rest/v1/admin_users?user_id=eq." + encodeURIComponent(caller.id) + "&select=user_id&limit=1",
      { headers: { apikey: serviceKey, Authorization: "Bearer " + serviceKey } }
    );
    if (!adminResponse.ok) return json({ error: "Admin verification failed" }, 403);
    const adminRows = await adminResponse.json();
    if (!Array.isArray(adminRows) || adminRows.length === 0) return json({ error: "Forbidden" }, 403);

    const adminIdsResponse = await fetch(
      url + "/rest/v1/admin_users?select=user_id",
      { headers: { apikey: serviceKey, Authorization: "Bearer " + serviceKey } }
    );
    if (!adminIdsResponse.ok) return json({ error: "Admin list verification failed" }, 502);
    const adminIds = new Set<string>((await adminIdsResponse.json()).map((row: { user_id: string }) => row.user_id));

    const customers: Array<Record<string, unknown>> = [];
    for (let page = 1; page <= 100; page++) {
      const usersResponse = await fetch(
        url + "/auth/v1/admin/users?page=" + page + "&per_page=1000",
        { headers: { apikey: serviceKey, Authorization: "Bearer " + serviceKey } }
      );
      if (!usersResponse.ok) return json({ error: "Could not read customer accounts" }, 502);
      const payload = await usersResponse.json();
      const users = Array.isArray(payload.users) ? payload.users : [];
      for (const u of users) {
        const metadata = u.user_metadata || {};
        if (adminIds.has(u.id) || metadata.account_type === "admin") continue;
        customers.push({
          id: u.id,
          name: String(metadata.full_name || metadata.name || "").trim(),
          email: u.email || "",
          phone: metadata.phone || u.phone || "",
          created_at: u.created_at || null
        });
      }
      if (users.length < 1000) break;
    }
    customers.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
    return json({ total: customers.length, customers });
  } catch {
    return json({ error: "Customer list request failed" }, 400);
  }
});
