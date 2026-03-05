import { useState, useRef } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import wolfLogo from "@/assets/wolf-logo-new.png";
import matchHero from "@/assets/match-analysis-hero.png";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, BarChart3, CalendarDays, PenLine, RefreshCw } from "lucide-react";
import TodayMatches from "./match-analysis/TodayMatches";
import ManualInput from "./match-analysis/ManualInput";
import AnalysisResults, { type Analysis } from "./match-analysis/AnalysisResults";

interface MatchAnalysisPageProps {
  onBack: () => void;
}

const COOLDOWN_MS = 10000; // 10 second cooldown between requests

const MatchAnalysisPage = ({ onBack }: MatchAnalysisPageProps) => {
  const { lang, dir } = useLanguage();
  const [tab, setTab] = useState<"today" | "manual">("today");
  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [error, setError] = useState("");
  const [retryAfter, setRetryAfter] = useState(0);
  const lastRequestTime = useRef(0);

  const isAr = lang === "ar";

  const handleAnalyze = async (t1?: string, t2?: string) => {
    const home = t1 || team1.trim();
    const away = t2 || team2.trim();
    if (!home || !away) {
      setError(isAr ? "يرجى إدخال اسم الفريقين" : "Please enter both team names");
      return;
    }

    // Client-side cooldown
    const now = Date.now();
    const elapsed = now - lastRequestTime.current;
    if (elapsed < COOLDOWN_MS) {
      const waitSec = Math.ceil((COOLDOWN_MS - elapsed) / 1000);
      setError(isAr ? `انتظر ${waitSec} ثواني قبل طلب تحليل جديد` : `Wait ${waitSec} seconds before requesting another analysis`);
      return;
    }

    lastRequestTime.current = now;
    setTeam1(home);
    setTeam2(away);
    setError("");
    setRetryAfter(0);
    setLoading(true);
    setAnalysis(null);

    const timeoutId = setTimeout(() => {
      setLoading(false);
      setError(isAr ? "انتهت مهلة التحليل، حاول مرة أخرى" : "Analysis timed out, please try again");
    }, 35000);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("match-analysis", {
        body: { team1: home, team2: away, lang },
      });
      clearTimeout(timeoutId);

      if (fnError) {
        // Check if it's a FunctionsHttpError with status info
        const msg = fnError.message || "";
        if (msg.includes("429") || msg.includes("rate") || msg.includes("Too many")) {
          setRetryAfter(60);
          throw new Error(isAr ? "تم الوصول للحد الأقصى للطلبات مؤقتاً، حاول بعد دقيقة" : "Rate limit reached, try again in a minute");
        }
        throw fnError;
      }

      if (data?.retryAfter) setRetryAfter(data.retryAfter);
      if (data?.error) throw new Error(data.error);

      if (data?.analysis) {
        setAnalysis(data.analysis);
      } else {
        throw new Error(isAr ? "لم يتم الحصول على نتائج" : "No results received");
      }
    } catch (e: any) {
      clearTimeout(timeoutId);
      setError(e.message || (isAr ? "حدث خطأ في جلب بيانات المباراة، يرجى المحاولة لاحقاً" : "Failed to fetch match data, please try again later"));
    } finally {
      setLoading(false);
    }
  };

  const handleFixtureAnalyze = (home: string, away: string) => {
    setAnalysis(null);
    handleAnalyze(home, away);
  };

  const tabs = [
    { id: "today" as const, label: isAr ? "📅 مباريات اليوم" : "📅 Today's Matches", icon: CalendarDays },
    { id: "manual" as const, label: isAr ? "✍️ إدخال يدوي" : "✍️ Manual Input", icon: PenLine },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col items-center px-4 py-6" dir={dir}>
      {/* Header */}
      <div className="w-full max-w-md flex items-center justify-between mb-4">
        <button onClick={onBack} className="text-primary hover:text-primary/80 transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2">
          <img src={wolfLogo} alt="Wolf" className="w-8 h-8 object-contain" />
          <span className="font-orbitron font-bold text-primary text-sm">WOLF BET</span>
        </div>
        <LanguageSwitcher />
      </div>

      {/* Hero Banner */}
      <div className="w-full max-w-md rounded-2xl overflow-hidden mb-4 relative">
        <img src={matchHero} alt="Match Analysis" className="w-full h-28 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute bottom-3 inset-x-0 text-center">
          <h1 className="font-orbitron font-bold text-lg text-primary flex items-center justify-center gap-2">
            <BarChart3 className="w-5 h-5" />
            {isAr ? "تحليل المباريات" : "AI Match Analysis"}
          </h1>
        </div>
      </div>

      {/* Tabs - hide when loading or showing results */}
      {!loading && !analysis && (
        <div className="w-full max-w-md flex gap-2 mb-4">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setError(""); }}
              className={`flex-1 py-2.5 rounded-xl font-cairo text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                tab === t.id
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                  : "bg-card border border-border text-muted-foreground hover:border-primary/40"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* Tab Content */}
      <div className="w-full max-w-md">
        {/* Today's Matches */}
        {tab === "today" && !loading && !analysis && (
          <TodayMatches isAr={isAr} onAnalyze={handleFixtureAnalyze} />
        )}

        {/* Manual Input */}
        {tab === "manual" && !loading && !analysis && (
          <ManualInput
            team1={team1}
            team2={team2}
            setTeam1={setTeam1}
            setTeam2={setTeam2}
            loading={loading}
            onAnalyze={() => handleAnalyze()}
            error={error}
            isAr={isAr}
          />
        )}

        {/* Global Error (for Today tab) */}
        {error && tab === "today" && !loading && !analysis && (
          <div className="mt-3 text-destructive text-xs font-cairo text-center bg-destructive/10 rounded-lg p-4">
            <p className="mb-3">{error}</p>
            {retryAfter > 0 && (
              <p className="text-muted-foreground text-[10px] mb-2">
                {isAr ? `⏱ حاول مرة أخرى بعد ${retryAfter} ثانية` : `⏱ Try again after ${retryAfter} seconds`}
              </p>
            )}
            <button
              onClick={() => { setError(""); setRetryAfter(0); }}
              className="text-primary font-cairo text-xs hover:underline flex items-center gap-1 mx-auto"
            >
              <RefreshCw className="w-3 h-3" />
              {isAr ? "حسناً" : "OK"}
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center py-12 gap-3">
            <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            <p className="text-foreground font-cairo text-sm font-bold">
              {isAr ? "جاري تحليل المباراة..." : "Analyzing match..."}
            </p>
            <p className="text-muted-foreground font-cairo text-xs">
              {team1} vs {team2}
            </p>
            <p className="text-muted-foreground/50 font-cairo text-[10px] mt-2">
              {isAr ? "قد يستغرق التحليل حتى 30 ثانية" : "Analysis may take up to 30 seconds"}
            </p>
          </div>
        )}

        {/* Results */}
        {analysis && (
          <div className="space-y-3">
            <button
              onClick={() => { setAnalysis(null); setError(""); }}
              className="text-primary font-cairo text-xs hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" />
              {isAr ? "رجوع للمباريات" : "Back to matches"}
            </button>
            <AnalysisResults analysis={analysis} team1={team1} team2={team2} isAr={isAr} />
          </div>
        )}
      </div>

      {/* Footer */}
      <p className="text-muted-foreground/50 font-cairo text-[10px] mt-6 mb-4">
        🐺 WOLF BET – AI Match Analysis
      </p>
    </div>
  );
};

export default MatchAnalysisPage;
