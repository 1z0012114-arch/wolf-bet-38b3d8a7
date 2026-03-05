import { useState, useRef, useEffect } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import crashHero from "@/assets/crash-hero.png";
import { supabase } from "@/integrations/supabase/client";

interface PredictionResult {
  prediction: string;
  confidence: string;
  recommendation: string;
  analysis: string;
}

const CrashPage = ({ onBack }: { onBack: () => void }) => {
  const { t, dir } = useLanguage();
  const { lang } = useLanguage();
  const [rounds, setRounds] = useState<string[]>(["", "", "", "", ""]);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPaste, setShowPaste] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (value && !/^\d*\.?\d*$/.test(value)) return;
    const updated = [...rounds];
    updated[index] = value;
    setRounds(updated);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (index === rounds.length - 1) {
        setRounds(prev => [...prev, ""]);
        setTimeout(() => inputRefs.current[index + 1]?.focus(), 50);
      } else {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handlePaste = () => {
    const values = pasteText
      .split(/[,،\s\n]+/)
      .map(v => v.trim())
      .filter(v => v && /^\d+\.?\d*$/.test(v));
    if (values.length > 0) {
      setRounds(values);
      setPasteText("");
      setShowPaste(false);
    }
  };

  const addRound = () => {
    setRounds((prev) => [...prev, ""]);
    setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }, 100);
  };

  const removeRound = (index: number) => {
    if (rounds.length <= 5) return;
    setRounds((prev) => prev.filter((_, i) => i !== index));
  };

  const filledCount = rounds.filter((r) => r.trim() !== "" && parseFloat(r) > 0).length;
  const canPredict = filledCount >= 5;

  const generatePrediction = async () => {
    if (!canPredict || isAnalyzing) return;
    setIsAnalyzing(true);
    setResult(null);
    setError(null);

    const validRounds = rounds.filter((r) => r.trim() !== "" && parseFloat(r) > 0).map(Number);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("crash-predict", {
        body: { rounds: validRounds },
      });

      if (fnError) throw new Error(fnError.message);
      if (!data?.success) throw new Error(data?.error || "Prediction failed");

      setResult({
        prediction: data.prediction,
        confidence: data.confidence,
        recommendation: data.recommendation,
        analysis: data.analysis,
      });

      // Add a new empty round field after prediction
      setRounds((prev) => [...prev, ""]);
      setTimeout(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
      }, 100);
    } catch (e: any) {
      console.error("Prediction error:", e);
      setError(lang === "ar" ? "حدث خطأ، حاول مرة أخرى" : "Error occurred, try again");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setRounds(["", "", "", "", ""]);
    setResult(null);
    setIsAnalyzing(false);
    setError(null);
  };

  const confidenceLabel = (c: string) => {
    if (c === "high") return { ar: "✅ دقة عالية", en: "✅ High Accuracy", color: "bg-green-500/20 text-green-400 border-green-500/40" };
    if (c === "medium") return { ar: "⚡ دقة متوسطة", en: "⚡ Medium Accuracy", color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/40" };
    return { ar: "⚠️ دقة منخفضة", en: "⚠️ Low Accuracy", color: "bg-red-500/20 text-red-400 border-red-500/40" };
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center pt-4 px-4 pb-24 relative" dir={dir}>
      <div className="absolute top-3 right-3 z-10">
        <LanguageSwitcher />
      </div>
      <div className="absolute top-3 left-3 z-10">
        <button onClick={onBack} className="text-primary/80 font-cairo text-sm hover:text-primary transition-colors">
          ← {lang === "ar" ? "رجوع" : "Back"}
        </button>
      </div>

      <img src={crashHero} alt="Crash" className="w-20 h-20 object-contain rounded-xl drop-shadow-[0_0_12px_hsl(30_100%_50%/0.5)] mt-4 mb-2" />
      <h1 className="text-orange-400 font-orbitron font-bold text-xl md:text-2xl mb-1">🚀 Crash Predictor</h1>
      <p className="text-muted-foreground font-cairo text-xs mb-1 text-center max-w-xs">
        {lang === "ar" ? "أدخل الراوندات للحصول على أفضل توقع" : "Enter rounds to get the best prediction"}
      </p>
      <p className="text-primary/60 font-cairo text-[10px] mb-2 text-center">
        {lang === "ar" ? `🤖 مدعوم بالذكاء الاصطناعي • ${filledCount} راوند` : `🤖 AI Powered • ${filledCount} rounds`}
      </p>

      {/* Quick paste button */}
      <button
        onClick={() => setShowPaste(!showPaste)}
        className="mb-3 text-xs font-cairo text-primary/70 hover:text-primary border border-primary/30 rounded-lg px-3 py-1.5 transition-colors bg-card/60"
      >
        {lang === "ar" ? "📋 لصق سريع للراوندات" : "📋 Quick Paste Rounds"}
      </button>

      {showPaste && (
        <div className="w-full max-w-sm mb-3 animate-fade-in">
          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder={lang === "ar" ? "الصق الراوندات هنا (مفصولة بفاصلة أو مسافة)\nمثال: 1.5, 2.3, 1.1, 4.5, 1.8" : "Paste rounds here (comma or space separated)\nExample: 1.5, 2.3, 1.1, 4.5, 1.8"}
            className="w-full bg-card/60 border border-primary/30 rounded-lg px-3 py-2.5 text-foreground font-cairo text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary transition-all duration-300 resize-none h-20"
            dir="ltr"
          />
          <button
            onClick={handlePaste}
            disabled={!pasteText.trim()}
            className="mt-2 w-full border-2 border-primary/60 rounded-xl py-2 text-primary font-cairo font-bold hover:bg-primary hover:text-primary-foreground transition-all duration-300 disabled:opacity-40 bg-card/80"
          >
            {lang === "ar" ? "✅ تطبيق" : "✅ Apply"}
          </button>
        </div>
      )}

      {/* Rounds list */}
      <div ref={scrollRef} className="w-full max-w-sm space-y-2 max-h-[40vh] overflow-y-auto pr-1" style={{ scrollbarWidth: "thin" }}>
        {rounds.map((val, i) => (
          <div key={i} className="relative flex items-center gap-2">
            <span className="text-muted-foreground/50 font-orbitron text-[10px] w-6 text-center shrink-0">{i + 1}</span>
            <input
              ref={(el) => { inputRefs.current[i] = el; }}
              type="text"
              inputMode="decimal"
              value={val}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              placeholder={lang === "ar" ? `الراوند ${i + 1}` : `Round ${i + 1}`}
              className="flex-1 bg-card/60 border border-primary/30 rounded-lg px-3 py-2.5 text-foreground font-cairo text-sm placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary focus:shadow-[0_0_8px_hsl(var(--primary)/0.2)] transition-all duration-300"
              dir="ltr"
            />
            <span className="absolute top-1/2 -translate-y-1/2 right-10 text-primary/40 text-xs font-orbitron">x</span>
            {rounds.length > 5 && (
              <button
                onClick={() => removeRound(i)}
                className="text-destructive/60 hover:text-destructive text-lg w-7 h-7 flex items-center justify-center shrink-0 transition-colors"
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>


      {/* Action buttons */}
      <div className="flex gap-3 mt-5 w-full max-w-sm">
        <button
          onClick={generatePrediction}
          disabled={!canPredict || isAnalyzing}
          className="flex-1 border-2 border-primary rounded-xl py-3 text-primary font-cairo font-bold hover:bg-primary hover:text-primary-foreground transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed animate-pulse-glow bg-card/80 backdrop-blur-sm"
        >
          {isAnalyzing
            ? lang === "ar" ? "⏳ جاري التحليل..." : "⏳ Analyzing..."
            : lang === "ar" ? "🎯 توقع" : "🎯 Predict"}
        </button>
        <button
          onClick={handleReset}
          className="border-2 border-primary/60 rounded-xl px-6 py-3 text-primary/80 font-cairo font-semibold hover:bg-primary/10 transition-all duration-300 bg-card/80 backdrop-blur-sm"
        >
          {lang === "ar" ? "مسح" : "Clear"}
        </button>
      </div>

      {!canPredict && filledCount > 0 && (
        <p className="text-muted-foreground/60 font-cairo text-[10px] mt-2">
          {lang === "ar" ? `أدخل ${5 - filledCount} راوند على الأقل للتوقع` : `Enter at least ${5 - filledCount} more rounds`}
        </p>
      )}

      {/* Analyzing */}
      {isAnalyzing && (
        <div className="mt-6 flex flex-col items-center gap-3 animate-fade-in">
          <div className="flex gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="w-2 h-8 bg-primary rounded-full animate-pulse" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
          <p className="text-primary/80 font-cairo text-sm animate-pulse">
            {lang === "ar" ? "🤖 الذكاء الاصطناعي يحلل البيانات..." : "🤖 AI analyzing data..."}
          </p>
        </div>
      )}

      {error && (
        <div className="mt-6 w-full max-w-sm animate-fade-in">
          <div className="bg-destructive/10 border border-destructive/40 rounded-xl p-4 text-center">
            <p className="text-destructive font-cairo text-sm">{error}</p>
          </div>
        </div>
      )}

      {result && !isAnalyzing && (
        <div className="mt-6 w-full max-w-sm animate-fade-in">
          <div className="bg-card border-2 border-primary rounded-2xl p-6 glow-border-strong text-center">
            <div className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-green-500 flex items-center justify-center bg-green-500/10">
              <span className="text-3xl">🚀</span>
            </div>
            <p className="text-muted-foreground font-cairo text-xs mb-2">
              {lang === "ar" ? "التوقع للراوند القادم" : "Next Round Prediction"}
            </p>
            <h2 className="text-primary font-orbitron font-bold text-4xl text-glow mb-2">{result.prediction}x</h2>
            <p className="text-primary/70 font-cairo text-sm mb-3">{result.recommendation}</p>
            <div className="flex justify-center gap-2 flex-wrap mb-3">
              <span className={`${confidenceLabel(result.confidence).color} border rounded-full px-3 py-1 text-xs font-cairo font-bold`}>
                {lang === "ar" ? confidenceLabel(result.confidence).ar : confidenceLabel(result.confidence).en}
              </span>
              <span className="bg-primary/20 text-primary border border-primary/40 rounded-full px-3 py-1 text-xs font-cairo font-bold">🤖 AI</span>
            </div>
            <p className="text-muted-foreground font-cairo text-xs">{result.analysis}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CrashPage;
