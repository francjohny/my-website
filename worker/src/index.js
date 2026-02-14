/**
 * Cloudflare Worker proxy for OpenAI API.
 * Keeps the API key server-side — never exposed to the browser.
 *
 * Secrets (set via `npx wrangler secret put OPENAI_API_KEY`):
 *   - OPENAI_API_KEY: Your OpenAI API key
 *
 * Environment variables (set in wrangler.toml):
 *   - ALLOWED_ORIGINS: Comma-separated list of allowed origins
 */

const DEFAULT_ALLOWED_ORIGINS = [
  "https://francjohny.github.io",
  "http://localhost:3000",
  "http://localhost:3001",
];

export default {
  async fetch(request, env) {
    const allowedOrigins = env.ALLOWED_ORIGINS
      ? env.ALLOWED_ORIGINS.split(",").map((o) => o.trim())
      : DEFAULT_ALLOWED_ORIGINS;

    const origin = request.headers.get("Origin") || "";
    const isAllowed = allowedOrigins.includes(origin);

    const corsHeaders = {
      "Access-Control-Allow-Origin": isAllowed ? origin : "null",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    // ── Preflight ────────────────────────────────────────────────────────
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // ── Only POST allowed ────────────────────────────────────────────────
    if (request.method !== "POST") {
      return new Response("Method not allowed", {
        status: 405,
        headers: corsHeaders,
      });
    }

    // ── Origin check ─────────────────────────────────────────────────────
    if (!isAllowed) {
      return new Response("Forbidden", { status: 403 });
    }

    // ── API key check ────────────────────────────────────────────────────
    if (!env.OPENAI_API_KEY) {
      return new Response("Server misconfigured: missing API key", {
        status: 500,
        headers: corsHeaders,
      });
    }

    // ── Forward to OpenAI ────────────────────────────────────────────────
    try {
      const body = await request.text();

      const openaiResponse = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${env.OPENAI_API_KEY}`,
          },
          body,
        }
      );

      // Stream the response back with CORS headers
      return new Response(openaiResponse.body, {
        status: openaiResponse.status,
        headers: {
          ...corsHeaders,
          "Content-Type":
            openaiResponse.headers.get("Content-Type") || "text/event-stream",
          "Cache-Control": "no-cache",
        },
      });
    } catch (err) {
      return new Response(`Proxy error: ${err.message}`, {
        status: 502,
        headers: corsHeaders,
      });
    }
  },
};
