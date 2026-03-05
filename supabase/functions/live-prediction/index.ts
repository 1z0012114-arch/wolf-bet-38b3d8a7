import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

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
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = isArabic
      ? `أنت خبير توقعات كرة قدم. أعطني توقع مباشر وسريع للمباراة بين الفريقين.

أجب بصيغة JSON فقط:
{
  "winner": "اسم الفريق الفائز أو تعادل",
  "score": "النتيجة المتوقعة مثل 2-1",
  "confidence": رقم من 1-100,
  "firstHalf": "توقع الشوط الأول مثل 1-0",
  "btts": "نعم أو لا (كلا الفريقين يسجلان)",
  "overUnder": "أوفر 2.5 أو أندر 2.5",
  "corners": "عدد الركنيات المتوقع",
  "cards": "عدد البطاقات المتوقع",
  "quickTip": "نصيحة سريعة للمراهن في سطر واحد",
  "dangerAlert": "تحذير مهم إن وجد أو فارغ"
}`
      : `You are a football prediction expert. Give me a quick live prediction for the match.

Reply in JSON only:
{
  "winner": "Winning team name or Draw",
  "score": "Predicted score like 2-1",
  "confidence": number 1-100,
  "firstHalf": "First half prediction like 1-0",
  "btts": "Yes or No (Both Teams To Score)",
  "overUnder": "Over 2.5 or Under 2.5",
  "corners": "Expected corners count",
  "cards": "Expected cards count",
  "quickTip": "Quick tip for the bettor in one line",
  "dangerAlert": "Important warning if any or empty"
}`;

    const models = ["google/gemini-2.5-flash-lite", "openai/gpt-5-nano"];
    let lastError = "";
    const globalStart = Date.now();

    for (const model of models) {
      if (Date.now() - globalStart > 20000) break;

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
              { role: "user", content: `${team1} vs ${team2}` },
            ],
            temperature: 0.7,
            max_tokens: 800,
          }),
          signal: controller.signal,
        });

        clearTimeout(timeout);

        if (!response.ok) {
          lastError = `${model}: ${response.status}`;
          continue;
        }

        const result = await response.json();
        const content = result.choices?.[0]?.message?.content || "";
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          lastError = `${model}: no JSON`;
          continue;
        }

        const prediction = JSON.parse(jsonMatch[0]);
        return new Response(JSON.stringify({ prediction }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      } catch (e) {
        lastError = `${model}: ${e.message}`;
        continue;
      }
    }

    return new Response(JSON.stringify({ error: lastError || "All models failed" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
