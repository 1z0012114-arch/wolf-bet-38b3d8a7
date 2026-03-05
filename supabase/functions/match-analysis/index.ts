import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { team1, team2, lang } = await req.json();
    if (!team1 || !team2) {
      return new Response(JSON.stringify({ error: "Both teams are required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isArabic = lang === "ar";
    const cacheKey = `${team1.toLowerCase().trim()}_vs_${team2.toLowerCase().trim()}_${lang}`;

    // Check cache first (valid for 60 minutes)
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: cached } = await supabase
      .from("match_analysis_cache")
      .select("analysis, created_at")
      .eq("match_key", cacheKey)
      .single();

    if (cached) {
      const age = Date.now() - new Date(cached.created_at).getTime();
      if (age < 60 * 60 * 1000) { // 60 minutes
        console.log("Returning cached analysis for:", cacheKey);
        return new Response(JSON.stringify({ analysis: cached.analysis, cached: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      // Delete stale cache
      await supabase.from("match_analysis_cache").delete().eq("match_key", cacheKey);
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = isArabic
      ? `أنت محلل رياضي محترف متخصص في كرة القدم. قم بتحليل المباراة بين الفريقين المعطيين بناءً على معرفتك بالإحصائيات والبيانات التاريخية.

أجب بصيغة JSON فقط بالهيكل التالي:
{
  "summary": "ملخص تحليلي شامل للمباراة (3-4 أسطر)",
  "matchTrend": "مفتوحة / دفاعية / متكافئة",
  "expectedGoals": "رقم مثل 2.5",
  "bothTeamsScore": "نسبة مئوية مثل 65%",
  "tacticalRead": "قراءة تكتيكية مبسطة (2-3 أسطر)",
  "team1Form": "وصف مختصر لأداء الفريق الأول في آخر المباريات",
  "team2Form": "وصف مختصر لأداء الفريق الثاني في آخر المباريات",
  "headToHead": "ملخص المواجهات المباشرة السابقة",
  "suggestions": [
    {
      "type": "نوع الرهان",
      "pick": "الاختيار المحدد",
      "confidence": رقم من 1-100,
      "reason": "السبب باختصار"
    }
  ]
}

قدم 6-8 اقتراحات رهانات متنوعة. رتبها من الأعلى ثقة للأقل.`
      : `You are a professional sports analyst specializing in football/soccer. Analyze the match between the given teams based on your knowledge of statistics and historical data.

Reply in JSON only with this structure:
{
  "summary": "Comprehensive analytical summary (3-4 lines)",
  "matchTrend": "Open / Defensive / Balanced",
  "expectedGoals": "number like 2.5",
  "bothTeamsScore": "percentage like 65%",
  "tacticalRead": "Brief tactical read (2-3 lines)",
  "team1Form": "Brief description of team 1 recent form",
  "team2Form": "Brief description of team 2 recent form",
  "headToHead": "Summary of head-to-head record",
  "suggestions": [
    {
      "type": "Bet type like Over/Under 2.5",
      "pick": "The specific pick",
      "confidence": number 1-100,
      "reason": "Brief reason"
    }
  ]
}

Provide 6-8 diverse betting suggestions. Sort by highest confidence first.`;

    // Use only 2 models with short timeouts to stay within edge function time limit (~25s)
    const models = ["google/gemini-2.5-flash-lite", "openai/gpt-5-nano"];
    let lastError = "";
    const globalStart = Date.now();

    for (let i = 0; i < models.length; i++) {
      const model = models[i];

      // Guard: stop if we've used more than 20s total
      if (Date.now() - globalStart > 20000) {
        console.log("Global timeout reached, stopping model attempts");
        break;
      }

      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);

        const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: `Analyze: ${team1} vs ${team2}` },
            ],
          }),
          signal: controller.signal,
        });

        clearTimeout(timeout);

        if (response.status === 429 || response.status === 500) {
          await response.text();
          console.log(`${response.status} for ${model}, trying next`);
          lastError = `${response.status} from ${model}`;
          continue;
        }

        if (response.status === 402) {
          await response.text();
          return new Response(JSON.stringify({ error: isArabic ? "رصيد غير كافٍ" : "Insufficient credits" }), {
            status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        if (!response.ok) {
          const t = await response.text();
          console.error(`Model ${model} error:`, response.status, t);
          lastError = `AI error: ${response.status}`;
          continue;
        }

        const data = await response.json();
        const content = data.choices?.[0]?.message?.content || "";

        let analysis;
        try {
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            analysis = JSON.parse(jsonMatch[0]);
          } else {
            throw new Error("No JSON found");
          }
        } catch {
          console.error("Parse failed:", content.slice(0, 200));
          lastError = "Failed to parse";
          continue;
        }

        // Save to cache (fire and forget)
        supabase.from("match_analysis_cache").upsert({
          match_key: cacheKey, team1, team2,
          lang: lang || "en", analysis,
          created_at: new Date().toISOString(),
        }, { onConflict: "match_key" }).then(({ error }) => {
          if (error) console.error("Cache save error:", error);
        });

        return new Response(JSON.stringify({ analysis }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } catch (e) {
        console.error(`${model} exception:`, e);
        lastError = e instanceof Error ? e.message : "Unknown error";
      }
    }

    return new Response(JSON.stringify({ 
      error: isArabic ? "خدمة التحليل غير متاحة حالياً، يرجى المحاولة بعد دقائق" : "Analysis service temporarily unavailable, please try again in a few minutes",
      retryAfter: 120
    }), {
      status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("match-analysis error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
