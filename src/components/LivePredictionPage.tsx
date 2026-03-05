import { useState } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import wolfLogo from "@/assets/wolf-logo-new.png";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Zap, Trophy, Target, AlertTriangle, Shield } from "lucide-react";

interface LivePredictionPageProps {
  onBack: () => void;
}

interface Prediction {
  winner: string;
  score: string;
  confidence: number;
  firstHalf: string;
  btts: string;
  overUnder: string;
  corners: string;
  cards: string;
  quickTip: string;
  dangerAlert: string;
}

const LivePredictionPage = ({ onBack }: LivePredictionPageProps) => {
  const { lang, dir } = useLanguage();
  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [error, setError] = useState("");

  const isAr = lang === "ar";

  const handlePredict = async () => {
    if (!team1.trim() || !team2.trim()) {
      setError(isAr ? "يرجى إدخال اسم الفريقين" : "Please enter both team names");
      return;
    }

    setLoading(true);
    setError("");
    setPrediction(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("live-prediction", {
        body: { team1: team1.trim(), team2: team2.trim(), lang },
      });

      if (fnError || data?.error) {
        setError(isAr ? "حدث خطأ، حاول مرة أخرى" : "An error occurred, try again");
        return;
      }

      setPrediction(data.prediction);
    } catch {
      setError(isAr ? "خطأ في الاتصال" : "Connection error");
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceColor = (c: number) => {
    if (c >= 75) return "text-green-400";
    if (c >= 50) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col" dir={dir}>
      {/* Header */}
      <div className="relative z-10 flex justify-between items-center p-3 border-b border-border/30">
        <button onClick={onBack} className="text-primary hover:text-primary/80 transition-all">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-primary font-orbitron font-bold text-lg flex items-center gap-2">
          <Zap className="w-5 h-5" />
          {isAr ? "توقع مباشر" : "Live Prediction"}
        </h1>
        <LanguageSwitcher />
      </div>

      <div className="flex-1 px-4 py-5 max-w-lg mx-auto w-full space-y-4 overflow-y-auto">
        {/* Logo */}
        <div className="flex justify-center">
          <img src={wolfLogo} alt="Wolf" className="w-16 h-16 object-contain" />
        </div>

        {/* Input Section */}
        <div className="border border-primary/40 rounded-xl p-4 bg-card/50 glow-border space-y-3">
          <p className="text-primary font-cairo font-bold text-center text-sm mb-2">
            {isAr ? "⚡ أدخل الفريقين واحصل على توقع فوري" : "⚡ Enter teams & get instant prediction"}
          </p>

          <input
            type="text"
            value={team1}
            onChange={(e) => setTeam1(e.target.value)}
            placeholder={isAr ? "الفريق الأول (مثال: الأهلي)" : "Team 1 (e.g. Real Madrid)"}
            className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground font-cairo text-sm placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none transition-colors"
          />

          <div className="flex items-center justify-center">
            <span className="text-primary font-orbitron font-bold text-lg">VS</span>
          </div>

          <input
            type="text"
            value={team2}
            onChange={(e) => setTeam2(e.target.value)}
            placeholder={isAr ? "الفريق الثاني (مثال: الزمالك)" : "Team 2 (e.g. Barcelona)"}
            className="w-full bg-background border border-border rounded-lg px-4 py-3 text-foreground font-cairo text-sm placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none transition-colors"
            onKeyDown={(e) => e.key === "Enter" && handlePredict()}
          />

          <button
            onClick={handlePredict}
            disabled={loading}
            className="w-full py-3 rounded-xl font-cairo font-bold text-sm bg-gradient-to-r from-primary to-secondary text-primary-foreground hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                {isAr ? "جاري التوقع..." : "Predicting..."}
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                {isAr ? "🔥 توقع الآن" : "🔥 Predict Now"}
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="border border-destructive/50 rounded-xl p-3 bg-destructive/10 text-center">
            <p className="text-destructive font-cairo text-sm">{error}</p>
          </div>
        )}

        {/* Prediction Results */}
        {prediction && (
          <div className="space-y-3 animate-fade-in">
            {/* Winner & Score */}
            <div className="border border-primary rounded-xl p-4 bg-card/60 glow-border text-center">
              <Trophy className="w-8 h-8 text-primary mx-auto mb-2" />
              <p className="text-muted-foreground font-cairo text-xs mb-1">
                {isAr ? "الفائز المتوقع" : "Predicted Winner"}
              </p>
              <p className="text-primary font-cairo font-bold text-xl">{prediction.winner}</p>
              <p className="text-foreground font-orbitron font-bold text-2xl mt-1">{prediction.score}</p>
              <div className="mt-2">
                <span className={`font-cairo font-bold text-sm ${getConfidenceColor(prediction.confidence)}`}>
                  {isAr ? `الثقة: ${prediction.confidence}%` : `Confidence: ${prediction.confidence}%`}
                </span>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-2">
              <div className="border border-border rounded-xl p-3 bg-card/40 text-center">
                <p className="text-muted-foreground font-cairo text-[10px] mb-1">
                  {isAr ? "الشوط الأول" : "1st Half"}
                </p>
                <p className="text-foreground font-orbitron font-bold text-sm">{prediction.firstHalf}</p>
              </div>
              <div className="border border-border rounded-xl p-3 bg-card/40 text-center">
                <p className="text-muted-foreground font-cairo text-[10px] mb-1">
                  {isAr ? "كلاهما يسجل" : "BTTS"}
                </p>
                <p className="text-foreground font-cairo font-bold text-sm">{prediction.btts}</p>
              </div>
              <div className="border border-border rounded-xl p-3 bg-card/40 text-center">
                <p className="text-muted-foreground font-cairo text-[10px] mb-1">
                  {isAr ? "أوفر/أندر" : "Over/Under"}
                </p>
                <p className="text-foreground font-cairo font-bold text-sm">{prediction.overUnder}</p>
              </div>
              <div className="border border-border rounded-xl p-3 bg-card/40 text-center">
                <p className="text-muted-foreground font-cairo text-[10px] mb-1">
                  {isAr ? "الركنيات" : "Corners"}
                </p>
                <p className="text-foreground font-orbitron font-bold text-sm">{prediction.corners}</p>
              </div>
            </div>

            {/* Cards */}
            <div className="border border-border rounded-xl p-3 bg-card/40 flex items-center justify-between">
              <span className="text-muted-foreground font-cairo text-xs">
                {isAr ? "🟨 البطاقات المتوقعة" : "🟨 Expected Cards"}
              </span>
              <span className="text-foreground font-orbitron font-bold text-sm">{prediction.cards}</span>
            </div>

            {/* Quick Tip */}
            <div className="border border-primary/40 rounded-xl p-3 bg-primary/5">
              <div className="flex items-center gap-2 mb-1">
                <Target className="w-4 h-4 text-primary" />
                <span className="text-primary font-cairo font-bold text-xs">
                  {isAr ? "نصيحة سريعة" : "Quick Tip"}
                </span>
              </div>
              <p className="text-foreground font-cairo text-sm">{prediction.quickTip}</p>
            </div>

            {/* Danger Alert */}
            {prediction.dangerAlert && (
              <div className="border border-destructive/40 rounded-xl p-3 bg-destructive/5">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                  <span className="text-destructive font-cairo font-bold text-xs">
                    {isAr ? "تحذير" : "Warning"}
                  </span>
                </div>
                <p className="text-foreground font-cairo text-sm">{prediction.dangerAlert}</p>
              </div>
            )}

            {/* Disclaimer */}
            <div className="border border-border rounded-xl p-2 bg-card/30 text-center">
              <p className="text-muted-foreground font-cairo text-[10px]">
                {isAr
                  ? "⚠️ التوقعات إحصائية ولا تضمن الربح • العب بمسؤولية"
                  : "⚠️ Predictions are statistical & don't guarantee profit • Play responsibly"}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LivePredictionPage;
