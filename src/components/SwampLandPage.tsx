import { useState, useRef, useCallback, useEffect } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { supabase } from "@/integrations/supabase/client";
import swampHero from "@/assets/swampland-hero.jpg";
import lilyPadImg from "@/assets/lily-pad.png";
import frogImg from "@/assets/swamp-frog.png";

const ROWS = 4;
const COLS = 5;
const TOTAL_CELLS = ROWS * COLS;

const MULTIPLIERS = ["x1.3", "x2.17", "x5.43", "x27.16"];
const SAFE_THRESHOLDS = [2];

interface SwampLandPageProps {
  onBack: () => void;
  attempts: number;
  onAttemptsChange: (a: number) => void;
  sessionToken: string;
}

const SwampLandPage = ({ onBack, attempts, onAttemptsChange, sessionToken }: SwampLandPageProps) => {
  const { lang, dir } = useLanguage();
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealedRows, setRevealedRows] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [safeCells, setSafeCells] = useState<number[]>([]);
  const [safeUpTo, setSafeUpTo] = useState(2);
  const revealTimer = useRef<NodeJS.Timeout | null>(null);

  const generatePath = useCallback(() => {
    const path: number[] = [];
    for (let row = ROWS - 1; row >= 0; row--) {
      const col = Math.floor(Math.random() * COLS);
      path.push(row * COLS + col);
    }
    return path;
  }, []);

  const handleStart = async () => {
    if (isRevealing || attempts <= 0) return;

    const { data, error } = await supabase.functions.invoke("validate-login", {
      body: { action: "play-game", sessionToken },
    });

    if (error || !data?.success) {
      onAttemptsChange(data?.attemptsRemaining ?? 0);
      return;
    }

    onAttemptsChange(data.attemptsRemaining);

    setShowResult(false);
    setRevealedRows(0);
    setSafeCells([]);

    const path = generatePath();
    setSafeCells(path);
    setSafeUpTo(SAFE_THRESHOLDS[Math.floor(Math.random() * SAFE_THRESHOLDS.length)]);
    setIsRevealing(true);

    let step = 0;
    const revealNext = () => {
      step++;
      setRevealedRows(step);
      if (step < ROWS) {
        revealTimer.current = setTimeout(revealNext, 800);
      } else {
        setIsRevealing(false);
        setShowResult(true);
        setTimeout(() => setShowResult(false), 4000);
      }
    };
    revealTimer.current = setTimeout(revealNext, 500);
  };

  const handleReset = () => {
    if (revealTimer.current) clearTimeout(revealTimer.current);
    setIsRevealing(false);
    setRevealedRows(0);
    setShowResult(false);
    setSafeCells([]);
  };

  useEffect(() => {
    return () => {
      if (revealTimer.current) clearTimeout(revealTimer.current);
    };
  }, []);

  const getCellDisplay = (index: number) => {
    const row = Math.floor(index / COLS);
    const isRowRevealed = row >= ROWS - revealedRows;
    const isSafe = safeCells.includes(index) && isRowRevealed;

    if (isSafe) {
      return (
        <div className="w-full h-full rounded-full flex items-center justify-center animate-fade-in relative">
          <img src={lilyPadImg} alt="" className="absolute inset-0 w-full h-full object-contain" />
          <img src={frogImg} alt="🐸" className="w-8 h-8 object-contain relative z-10 drop-shadow-[0_0_8px_rgba(0,255,0,0.6)]" />
        </div>
      );
    }

    return (
      <div className="w-full h-full rounded-full flex items-center justify-center relative">
        <img
          src={lilyPadImg}
          alt=""
          className={`w-full h-full object-contain transition-all duration-300 ${
            isRowRevealed ? "opacity-50 grayscale" : "opacity-90 hover:opacity-100 hover:scale-105"
          }`}
        />
      </div>
    );
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center pt-4 px-4 pb-28 relative"
      dir={dir}
      style={{
        background: "linear-gradient(180deg, #3AACDE 0%, #2A8AB8 30%, #1E6E4A 70%, #0D3B2A 100%)",
      }}
    >
      {/* Top bar */}
      <div className="absolute top-3 right-3 z-10">
        <LanguageSwitcher />
      </div>
      <div className="absolute top-3 left-3 z-10">
        <button onClick={onBack} className="text-white/80 font-cairo text-sm hover:text-white transition-colors bg-black/20 rounded-lg px-3 py-1">
          ← {lang === "ar" ? "رجوع" : "Back"}
        </button>
      </div>

      {/* Hero logo */}
      <img src={swampHero} alt="Swamp Land" className="w-44 h-44 object-contain rounded-2xl mt-6 mb-2 drop-shadow-[0_4px_20px_rgba(0,0,0,0.4)]" />

      {/* Wooden sign instruction */}
      <div
        className="w-full max-w-sm rounded-lg px-4 py-2 mb-3 text-center"
        style={{
          background: "linear-gradient(180deg, #C4975A 0%, #A37B48 50%, #8B6538 100%)",
          border: "3px solid #6B4D2E",
          boxShadow: "0 4px 12px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)",
        }}
      >
        <p className="text-white font-cairo font-bold text-sm drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
          {lang === "ar" ? "🐸 اختر زنبق الماء" : "🐸 Choose the lily pad"}
        </p>
      </div>

      {/* Attempts */}
      <div className="flex gap-3 mb-3">
        <div className="rounded-md px-3 py-1 bg-black/30 backdrop-blur-sm border border-white/20">
          <p className="text-white/90 font-cairo text-xs">
            {lang === "ar" ? "المحاولات" : "Attempts"}: <span className="text-green-300 font-bold">{attempts}</span>
          </p>
        </div>
      </div>

      {/* Game grid area */}
      <div className="w-full max-w-md relative">
        <div className="flex gap-2">
          {/* Risk indicators */}
          <div className="flex flex-col gap-2 justify-between py-1">
            {[...MULTIPLIERS].reverse().map((_, i) => {
              const originalIdx = ROWS - 1 - i;
              return (
                <div
                  key={`risk-${i}`}
                  className={`px-1.5 py-3 rounded-md text-[8px] font-bold font-cairo min-w-[42px] text-center transition-all duration-300 ${
                    originalIdx >= safeUpTo
                      ? "bg-red-600/40 text-red-200 border border-red-500/50"
                      : "bg-green-600/40 text-green-200 border border-green-500/50"
                  }`}
                >
                  {originalIdx >= safeUpTo
                    ? `⚠️ ${lang === "ar" ? "خطر" : "Danger"}`
                    : `✅ ${lang === "ar" ? "آمن" : "Safe"}`}
                </div>
              );
            })}
          </div>

          {/* Grid with lily pads */}
          <div
            className="flex-1 rounded-xl p-2 relative overflow-hidden"
            style={{
              background: "linear-gradient(180deg, rgba(30,110,74,0.6) 0%, rgba(20,80,55,0.8) 100%)",
              border: "2px solid rgba(100,180,120,0.3)",
            }}
          >
            {/* Water ripple effect */}
            <div className="absolute inset-0 opacity-20">
              <div className="absolute inset-0" style={{
                background: "radial-gradient(ellipse at 30% 50%, rgba(100,200,255,0.3) 0%, transparent 60%), radial-gradient(ellipse at 70% 30%, rgba(100,200,255,0.2) 0%, transparent 50%)",
              }} />
            </div>

            <div className="grid grid-cols-5 gap-1.5 relative z-10">
              {Array.from({ length: TOTAL_CELLS }).map((_, i) => (
                <div key={i} className="aspect-square">
                  {getCellDisplay(i)}
                </div>
              ))}
            </div>
          </div>

          {/* Multipliers */}
          <div className="flex flex-col gap-2 justify-between py-1">
            {[...MULTIPLIERS].reverse().map((mult, i) => {
              const originalIdx = ROWS - 1 - i;
              return (
                <div
                  key={i}
                  className={`px-2 py-3 rounded-md text-[11px] font-orbitron font-bold transition-all duration-300 min-w-[55px] text-center ${
                    revealedRows > originalIdx
                      ? "bg-green-500/80 text-white border border-green-300/60 shadow-[0_0_10px_rgba(0,200,0,0.4)]"
                      : "bg-black/30 text-white/50 border border-white/10"
                  }`}
                >
                  {mult}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Frog at bottom */}
      <div className="mt-3">
        <img src={frogImg} alt="Frog" className="w-14 h-14 object-contain animate-bounce drop-shadow-[0_4px_10px_rgba(0,0,0,0.4)]" />
      </div>

      {/* Status */}
      {isRevealing && revealedRows > 0 && (
        <div className="mt-2 animate-fade-in">
          <p className="text-green-300 font-orbitron text-lg font-bold animate-pulse">
            {MULTIPLIERS[revealedRows - 1] || "..."}
          </p>
          <p className="text-white/60 font-cairo text-xs text-center">
            {lang === "ar" ? "🐸 الضفدع يقفز..." : "🐸 Frog jumping..."}
          </p>
        </div>
      )}

      {showResult && (
        <div className="mt-3 animate-fade-in">
          <div className="bg-black/40 backdrop-blur-sm border-2 border-green-400/60 rounded-xl p-4 text-center">
            <span className="text-3xl">🎯</span>
            <p className="text-green-300 font-cairo font-bold mt-2">
              {lang === "ar" ? "تم تحديد المسار الآمن!" : "Safe path identified!"}
            </p>
            <p className="text-green-200 font-orbitron font-bold text-xl mt-1">
              {MULTIPLIERS[ROWS - 1]}
            </p>
          </div>
        </div>
      )}

      {/* Action buttons - wooden style */}
      <div className="fixed bottom-6 left-0 right-0 flex justify-center gap-3 z-20 px-4">
        <button
          onClick={handleStart}
          disabled={isRevealing || attempts <= 0}
          className="rounded-lg px-8 py-3 font-cairo font-bold text-white transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg active:scale-95"
          style={{
            background: isRevealing ? "linear-gradient(180deg, #6B8B3D 0%, #4A6B2A 100%)" : "linear-gradient(180deg, #7EC850 0%, #5AA030 100%)",
            border: "2px solid rgba(255,255,255,0.2)",
            boxShadow: "0 4px 15px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.3)",
          }}
        >
          {isRevealing
            ? lang === "ar" ? "⏳ جاري القفز..." : "⏳ Jumping..."
            : "▶"}
        </button>
        <button
          onClick={handleReset}
          className="rounded-lg px-6 py-3 font-cairo font-semibold text-white transition-all duration-300 active:scale-95"
          style={{
            background: "linear-gradient(180deg, #E8833A 0%, #C06828 100%)",
            border: "2px solid rgba(255,255,255,0.2)",
            boxShadow: "0 4px 15px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.3)",
          }}
        >
          {lang === "ar" ? "مسح" : "Clear"}
        </button>
      </div>
    </div>
  );
};

export default SwampLandPage;
