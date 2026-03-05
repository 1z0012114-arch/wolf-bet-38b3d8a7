import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// In-memory rate limiting
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const MAX_ATTEMPTS = 10;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(ip);

  if (!record || now > record.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (record.count >= MAX_ATTEMPTS) {
    return false;
  }

  record.count++;
  return true;
}

// Validate session token format: 64 hex chars
function isValidTokenFormat(token: unknown): token is string {
  return typeof token === "string" && /^[a-f0-9]{64}$/i.test(token);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Rate limiting
  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
  if (!checkRateLimit(ip)) {
    return new Response(
      JSON.stringify({ error: "Too many requests. Please try again later." }),
      { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const { platform, accountId, action, sessionToken } = await req.json();

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Validate session
    if (action === "validate-session") {
      if (!isValidTokenFormat(sessionToken)) {
        return new Response(
          JSON.stringify({ valid: false }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { data: session } = await supabaseAdmin
        .from("sessions")
        .select("id, attempts_remaining, last_reset_at")
        .eq("session_token", sessionToken)
        .gt("expires_at", new Date().toISOString())
        .maybeSingle();

      // Daily reset: if last_reset_at is from a previous day, reset attempts to 10
      if (session) {
        const lastReset = new Date(session.last_reset_at);
        const now = new Date();
        if (lastReset.toDateString() !== now.toDateString()) {
          await supabaseAdmin
            .from("sessions")
            .update({ attempts_remaining: 10, last_reset_at: now.toISOString() })
            .eq("id", session.id);
          session.attempts_remaining = 10;
        }
      }

      return new Response(
        JSON.stringify({
          valid: !!session,
          attemptsRemaining: session?.attempts_remaining ?? 0,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Play game - decrement attempts server-side
    if (action === "play-game") {
      if (!isValidTokenFormat(sessionToken)) {
        return new Response(
          JSON.stringify({ error: "Invalid session" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { data: session } = await supabaseAdmin
        .from("sessions")
        .select("id, attempts_remaining, last_reset_at")
        .eq("session_token", sessionToken)
        .gt("expires_at", new Date().toISOString())
        .maybeSingle();

      // Daily reset check
      if (session) {
        const lastReset = new Date(session.last_reset_at);
        const now = new Date();
        if (lastReset.toDateString() !== now.toDateString()) {
          await supabaseAdmin
            .from("sessions")
            .update({ attempts_remaining: 10, last_reset_at: now.toISOString() })
            .eq("id", session.id);
          session.attempts_remaining = 10;
        }
      }

      if (!session || session.attempts_remaining <= 0) {
        return new Response(
          JSON.stringify({ error: "No attempts remaining", attemptsRemaining: 0 }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { data: updated } = await supabaseAdmin
        .from("sessions")
        .update({ attempts_remaining: session.attempts_remaining - 1 })
        .eq("id", session.id)
        .select("attempts_remaining")
        .single();

      return new Response(
        JSON.stringify({
          success: true,
          attemptsRemaining: updated?.attempts_remaining ?? 0,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Login flow
    if (!platform || typeof platform !== "string" || !["1xbet", "winwin", "fastpari", "linebet", "betandyou"].includes(platform)) {
      return new Response(
        JSON.stringify({ error: "Invalid platform" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!accountId || typeof accountId !== "string") {
      return new Response(
        JSON.stringify({ error: "Invalid account ID" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const trimmed = accountId.trim();

    // Validate format: must start with 15, be 8-12 digits, and be >= minimum threshold
    const MIN_ACCOUNT_ID = 1572468747;
    if (!/^15\d{6,10}$/.test(trimmed) || Number(trimmed) < MIN_ACCOUNT_ID) {
      return new Response(
        JSON.stringify({ error: "invalid_id", message: "برجاء التاكد من تسجيل حساب جديد من خلال الروبط وإعادة المحاول" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create session
    const { data: session, error } = await supabaseAdmin
      .from("sessions")
      .insert({ platform, account_id: trimmed })
      .select("session_token, attempts_remaining")
      .single();

    if (error) {
      return new Response(
        JSON.stringify({ error: "Failed to create session" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        sessionToken: session.session_token,
        attemptsRemaining: session.attempts_remaining,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch {
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
