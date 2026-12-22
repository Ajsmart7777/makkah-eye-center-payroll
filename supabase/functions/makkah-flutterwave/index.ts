const FLW_BASE = "https://api.flutterwave.com";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-makkah-internal-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function allowedRequest(path: string, method: string) {
  const m = method.toUpperCase();
  return (
    (m === "GET" && ["/banks/NG?include_provider_type=1", "/balances"].includes(path)) ||
    (m === "POST" && ["/accounts/resolve", "/transfers"].includes(path)) ||
    (m === "GET" && /^\/transfers\?reference=[A-Za-z0-9._%:-]+$/.test(path)) ||
    (m === "GET" && /^\/transfers\/[0-9]+$/.test(path))
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const expected = Deno.env.get("MAKKAH_INTERNAL_SECRET") || "";
  const supplied = req.headers.get("x-makkah-internal-secret") || "";
  if (expected.length < 32 || supplied.length !== expected.length || supplied !== expected) {
    return json({ error: "Unauthorized" }, 401);
  }

  const key = Deno.env.get("FLUTTERWAVE_SECRET_KEY") || "";
  if (!key) return json({ error: "Flutterwave secret key is not configured" }, 503);

  try {
    const body = await req.json();
    const path = String(body?.path || "");
    const method = String(body?.method || "GET").toUpperCase();
    if (!allowedRequest(path, method)) return json({ error: "Flutterwave operation is not allowed" }, 400);

    const response = await fetch(FLW_BASE + "/v3" + path, {
      method,
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: method === "POST" ? JSON.stringify(body?.data ?? {}) : undefined,
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok || result?.status !== "success") {
      const message = String(
        result?.message || result?.error?.message || result?.data?.message ||
        "Flutterwave rejected the request"
      );
      console.error("Makkah Flutterwave request rejected", {
        path, httpStatus: response.status, providerStatus: result?.status, message,
      });
      return json({
        status: result?.status || "error",
        message,
        data: result?.data ?? null,
        http_status: response.status,
      }, response.status >= 400 ? response.status : 502);
    }

    return json({ status: "success", data: result.data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Internal error";
    console.error("Makkah Flutterwave Edge Function error", message);
    return json({ error: message }, 500);
  }
});
