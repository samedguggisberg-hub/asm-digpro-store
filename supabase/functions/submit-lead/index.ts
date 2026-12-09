import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const allowedOrigin = Deno.env.get("STOREFRONT_ORIGIN");
const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
let windowStartedAt = Date.now();
let submissionsInWindow = 0;

function response(body: string, status: number, origin: string | null) {
  const headers = new Headers({
    "Content-Type": "application/json",
    "Vary": "Origin",
  });
  if (origin && origin === allowedOrigin) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "content-type");
  }
  return new Response(body, { status, headers });
}

function isText(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;
}

serve(async (request) => {
  const origin = request.headers.get("origin");
  if (request.method === "OPTIONS") {
    return response("", origin === allowedOrigin ? 204 : 403, origin);
  }
  if (request.method !== "POST" || !allowedOrigin || origin !== allowedOrigin) {
    return response('{"error":"Request not allowed."}', 403, origin);
  }
  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Lead endpoint is missing Supabase server secrets.");
    return response('{"error":"Lead service is not configured."}', 503, origin);
  }

  const now = Date.now();
  if (now - windowStartedAt >= 60_000) {
    windowStartedAt = now;
    submissionsInWindow = 0;
  }
  if (submissionsInWindow >= 30) {
    return response('{"error":"Please try again shortly."}', 429, origin);
  }

  let payload: Record<string, unknown>;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 8_192) {
      return response('{"error":"Request body is too large."}', 413, origin);
    }
    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return response('{"error":"Invalid request body."}', 400, origin);
    }
    payload = parsed as Record<string, unknown>;
  } catch {
    return response('{"error":"Invalid request body."}', 400, origin);
  }

  if (typeof payload.website === "string" && payload.website.trim()) {
    return response("", 204, origin);
  }
  if (
    !isText(payload.client_name, 100) ||
    !isText(payload.business_type, 120) ||
    !isText(payload.service_requested, 500) ||
    !isText(payload.budget_ghs_usd, 80) ||
    !isText(payload.contact_email, 254) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.contact_email)
  ) {
    return response('{"error":"Please check the submitted details."}', 400, origin);
  }

  submissionsInWindow += 1;
  try {
    const result = await fetch(`${supabaseUrl.replace(/\/+$/, "")}/rest/v1/agency_leads`, {
      method: "POST",
      headers: {
        "apikey": serviceRoleKey,
        "Authorization": `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        "Prefer": "return=minimal",
      },
      body: JSON.stringify({
        client_name: payload.client_name.trim(),
        business_type: payload.business_type.trim(),
        service_requested: payload.service_requested.trim(),
        budget_ghs_usd: payload.budget_ghs_usd.trim(),
        contact_email: payload.contact_email.trim(),
        status: "New",
      }),
    });
    if (!result.ok) {
      console.error("Supabase rejected a storefront lead:", result.status);
      return response('{"error":"Could not save your request."}', 502, origin);
    }
    return response("{}", 201, origin);
  } catch (error) {
    console.error("Storefront lead submission failed:", error);
    return response('{"error":"Could not save your request."}', 502, origin);
  }
});
