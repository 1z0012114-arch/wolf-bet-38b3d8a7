import { useState, useRef, useCallback, useEffect } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { supabase } from "@/integrations/supabase/client";
import kamikazeHero from "@/assets/kamikaze-hero.png";
import kamikazePlaneImg from "@/assets/kamikaze-plane.jpg";

const ROWS = 12;
const COLS = 5;
const TOTAL_CELLS = ROWS * COLS;

const MULTIPLIERS = ["x1.2", "x1.4", "x1.6", "x2", "x2.5", "x3", "x3.5", "x4", "x5", "x6", "x8", "x10"];
const SAFE_THRESHOLDS = [6, 5, 4, 3];

interface KamikazePageProps {
  onBack: () => void;
  attempts: number;
  onAttemptsChange: (a: number) => void;
  sessionToken: string;
}

const KamikazePage = ({ onBack, attempts, onAttemptsChange, sessionToken }: KamikazePageProps) => {
  const { lang, dir } = useLanguage();
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealedRows, setRevealedRows] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [planeCol, setPlaneCol] = useState(2); // plane starts center
  const [crosshairPos, setCrosshairPos] = useState<{ row: number; col: number } | null>(null);
  const [hitPositions, setHitPositions] = useState<number[]>([]); // indices of cells the plane passed through
  const [safeUpTo, setSafeUpTo] = useState(3);
  const revealTimer = useRef<NodeJS.Timeout | null>(null);

  const generatePath = useCallback(() => {
    // Generate plane path: one cell per row, moving left/right from previous
    const path: number[] = [];
    let col = Math.floor(Math.random() * COLS);
    for (let row = ROWS - 1; row >= 0; row--) {
      path.push(row * COLS + col);
      // Random movement for next row
      const moves = [col];
      if (col > 0) moves.push(col - 1);
      if (col < COLS - 1) moves.push(col + 1);
      col = moves[Math.floor(Math.random() * moves.length)];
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
    setHitPositions([]);
    setCrosshairPos(null);

    const path = generatePath();
    setHitPositions(path);
    setSafeUpTo(SAFE_THRESHOLDS[Math.floor(Math.random() * SAFE_THRESHOLDS.length)]);
    setIsRevealing(true);

    let step = 0;
    const revealNext = () => {
      step++;
      setRevealedRows(step);
      // Update crosshair position
      if (step <= path.length) {
        const cellIdx = path[step - 1];
        const row = Math.floor(cellIdx / COLS);
        const col = cellIdx % COLS;
        setCrosshairPos({ row, col });
        setPlaneCol(col);
      }
      if (step < ROWS) {
        revealTimer.current = setTimeout(revealNext, 700);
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
    setHitPositions([]);
    setCrosshairPos(null);
  };

  useEffect(() => {
    return () => {
      if (revealTimer.current) clearTimeout(revealTimer.current);
    };
  }, []);

  const getCellDisplay = (index: number) => {
    const row = Math.floor(index / COLS);
    // Reveal from bottom to top
    const isRowRevealed = row >= ROWS - revealedRows;
    const isHit = hitPositions.includes(index) && isRowRevealed;
    const isCrosshair = crosshairPos && crosshairPos.row === row && crosshairPos.col === index % COLS;

    if (isHit) {
      return (
        <div className="w-full h-full rounded-sm bg-[hsl(200_60%_35%/0.8)] border border-[hsl(200_70%_50%/0.6)] flex items-center justify-center animate-fade-in shadow-[0_0_10px_hsl(200_70%_50%/0.3)]">
          {row === ROWS - revealedRows ? (
            <span className="text-lg drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]">🛩️</span>
          ) : (
            <span className="text-sm opacity-60">🛩️</span>
          )}
        </div>
      );
    }

    return (
      <div className={`w-full h-full rounded-sm border flex items-center justify-center transition-all duration-300 ${
        isRowRevealed
          ? "bg-[hsl(195_50%_30%/0.5)] border-[hsl(195_40%_40%/0.3)]"
          : "bg-[hsl(195_50%_25%/0.6)] border-[hsl(195_40%_30%/0.4)]"
      }`}>
        {isCrosshair && isRevealing && (
          <span className="text-white/60 text-sm">⊕</span>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center pt-4 px-4 pb-28 relative" dir={dir}>
      <div className="absolute top-3 right-3 z-10">
        <LanguageSwitcher />
      </div>
      <div className="absolute top-3 left-3 z-10">
        <button onClick={onBack} className="text-orange-400/80 font-cairo text-sm hover:text-orange-400 transition-colors">
          ← {lang === "ar" ? "رجوع" : "Back"}
        </button>
      </div>

      <img src={kamikazeHero} alt="Kamikaze" className="w-full max-w-[200px] rounded-xl drop-shadow-[0_0_12px_hsl(25_80%_50%/0.3)] mt-4 mb-1" />
      
      <h2 className="text-orange-400 font-orbitron font-bold text-xl mb-1" style={{ fontFamily: "'Orbitron', sans-serif", letterSpacing: "0.1em" }}>
        KAMIKAZE
      </h2>
      <p className="text-muted-foreground font-cairo text-xs mb-2 text-center max-w-xs">
        {lang === "ar" ? "✈️ توقع مسار الطائرة" : "✈️ Predict the plane's path"}
      </p>

      {/* Attempts counter */}
      <div className="flex gap-3 mb-3">
        <div className="border border-orange-500/40 rounded-md px-3 py-1 bg-card/50">
          <p className="text-muted-foreground font-cairo text-xs">
            {lang === "ar" ? "المحاولات" : "Attempts"}: <span className="text-orange-400 font-bold">{attempts}</span>
          </p>
        </div>
      </div>

      {/* Grid area */}
      <div className="w-full max-w-md relative">
        <div className="flex gap-2">
          {/* Risk indicators */}
          <div className="flex flex-col gap-1.5 justify-between py-1">
            {[...MULTIPLIERS].reverse().map((_, i) => {
              const originalIdx = ROWS - 1 - i;
              return (
                <div
                  key={`risk-${i}`}
                  className={`px-1.5 py-2 rounded-md text-[8px] font-bold font-cairo min-w-[42px] text-center transition-all duration-300 ${
                    originalIdx >= safeUpTo
                      ? "bg-red-500/20 text-red-400 border border-red-500/40"
                      : "bg-green-500/20 text-green-400 border border-green-500/40"
                  }`}
                >
                  {originalIdx >= safeUpTo
                    ? `⚠️ ${lang === "ar" ? "خطر" : "Danger"}`
                    : `✅ ${lang === "ar" ? "آمن" : "Safe"}`}
                </div>
              );
            })}
          </div>

          {/* Multipliers */}
          <div className="flex flex-col gap-1.5 justify-between py-1">
            {[...MULTIPLIERS].reverse().map((mult, i) => {
              const originalIdx = ROWS - 1 - i;
              return (
                <div
                  key={i}
                  className={`px-2 py-2 rounded-md text-[10px] font-orbitron font-bold transition-all duration-300 min-w-[50px] text-center ${
                    revealedRows > originalIdx
                      ? "bg-orange-600/80 text-white border border-orange-400/60 shadow-[0_0_8px_hsl(25_80%_50%/0.4)]"
                      : "bg-[hsl(220_30%_18%/0.7)] text-orange-300/40 border border-orange-500/20"
                  }`}
                >
                  {mult}
                </div>
              );
            })}
          </div>

          {/* Sky/battlefield grid */}
          <div className="flex-1 rounded-xl border-2 border-[hsl(195_50%_40%/0.4)] bg-gradient-to-b from-[hsl(195_50%_30%/0.4)] to-[hsl(195_40%_20%/0.5)] p-1.5 relative overflow-hidden">
            {/* Crosshair lines */}
            {crosshairPos && isRevealing && (
              <>
                <div
                  className="absolute top-0 bottom-0 border-l border-dashed border-white/20 z-20 transition-all duration-500"
                  style={{ left: `${((crosshairPos.col + 0.5) / COLS) * 100}%` }}
                />
                <div
                  className="absolute left-0 right-0 border-t border-dashed border-white/20 z-20 transition-all duration-500"
                  style={{ top: `${((crosshairPos.row + 0.5) / ROWS) * 100}%` }}
                />
              </>
            )}

            <div className="grid grid-cols-5 gap-1 relative z-10">
              {Array.from({ length: TOTAL_CELLS }).map((_, i) => (
                <div key={i} className="aspect-square">
                  {getCellDisplay(i)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Status text */}
      {isRevealing && revealedRows > 0 && (
        <div className="mt-4 animate-fade-in">
          <p className="text-orange-400 font-orbitron text-lg font-bold animate-pulse">
            {MULTIPLIERS[revealedRows - 1] || "..."}
          </p>
          <p className="text-muted-foreground font-cairo text-xs text-center">
            {lang === "ar" ? "✈️ الطائرة تتحرك..." : "✈️ Plane moving..."}
          </p>
        </div>
      )}

      {showResult && (
        <div className="mt-4 animate-fade-in">
          <div className="bg-card border-2 border-orange-500/60 rounded-xl p-4 text-center">
            <span className="text-3xl">🎯</span>
            <p className="text-orange-400 font-cairo font-bold mt-2">
              {lang === "ar" ? "تم تحديد المسار الآمن!" : "Safe path identified!"}
            </p>
            <p className="text-orange-300 font-orbitron font-bold text-xl mt-1">
              {MULTIPLIERS[ROWS - 1]}
            </p>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="fixed bottom-6 left-0 right-0 flex justify-center gap-3 z-20 px-4">
        <button
          onClick={handleStart}
          disabled={isRevealing || attempts <= 0}
          className="border-2 border-orange-500/80 rounded-lg px-8 py-2.5 text-orange-400 font-cairo font-semibold hover:bg-orange-500/20 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed bg-card/80 backdrop-blur-sm"
        >
          {isRevealing
            ? lang === "ar" ? "⏳ جاري التحليق..." : "⏳ Flying..."
            : lang === "ar" ? "✈️ إقلاع" : "✈️ Take Off"}
        </button>
        <button
          onClick={handleReset}
          className="border-2 border-orange-500/40 rounded-lg px-6 py-2.5 text-orange-400/80 font-cairo font-semibold hover:bg-orange-500/10 transition-all duration-300 bg-card/80 backdrop-blur-sm"
        >
          {lang === "ar" ? "مسح" : "Clear"}
        </button>
      </div>
    </div>
  );
};

export default KamikazePage;
