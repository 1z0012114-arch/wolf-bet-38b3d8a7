import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const API_BASE = "https://v3.football.api-sports.io";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const FOOTBALL_API_KEY = Deno.env.get("FOOTBALL_API_KEY");
    if (!FOOTBALL_API_KEY) throw new Error("FOOTBALL_API_KEY is not configured");

    const { action, date, league, search } = await req.json();

    if (action === "fixtures") {
      const targetDate = date || new Date().toISOString().split("T")[0];
      let url = `${API_BASE}/fixtures?date=${targetDate}`;
      if (league) url += `&league=${league}`;

      const res = await fetch(url, {
        headers: { "x-apisports-key": FOOTBALL_API_KEY },
      });

      if (!res.ok) {
        const t = await res.text();
        console.error("API-Football error:", res.status, t);
        throw new Error(`API-Football error: ${res.status}`);
      }

      const data = await res.json();
      const fixtures = (data.response || []).map((f: any) => ({
        id: f.fixture.id,
        date: f.fixture.date,
        status: f.fixture.status.short,
        statusLong: f.fixture.status.long,
        league: {
          id: f.league.id,
          name: f.league.name,
          country: f.league.country,
          logo: f.league.logo,
          flag: f.league.flag,
        },
        home: {
          id: f.teams.home.id,
          name: f.teams.home.name,
          logo: f.teams.home.logo,
        },
        away: {
          id: f.teams.away.id,
          name: f.teams.away.name,
          logo: f.teams.away.logo,
        },
        goals: {
          home: f.goals.home,
          away: f.goals.away,
        },
      }));

      // Filter by search if provided
      let filtered = fixtures;
      if (search) {
        const s = search.toLowerCase();
        filtered = fixtures.filter((f: any) =>
          f.home.name.toLowerCase().includes(s) ||
          f.away.name.toLowerCase().includes(s) ||
          f.league.name.toLowerCase().includes(s)
        );
      }

      return new Response(JSON.stringify({ fixtures: filtered }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "leagues") {
      const res = await fetch(`${API_BASE}/leagues?current=true&type=league`, {
        headers: { "x-apisports-key": FOOTBALL_API_KEY },
      });
      if (!res.ok) throw new Error(`API-Football leagues error: ${res.status}`);
      const data = await res.json();
      const leagues = (data.response || []).slice(0, 50).map((l: any) => ({
        id: l.league.id,
        name: l.league.name,
        country: l.country.name,
        logo: l.league.logo,
        flag: l.country.flag,
      }));

      return new Response(JSON.stringify({ leagues }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Invalid action" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("football-fixtures error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
