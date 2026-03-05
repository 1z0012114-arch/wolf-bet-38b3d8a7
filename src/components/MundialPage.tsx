import { useState, useRef, useCallback, useEffect } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { supabase } from "@/integrations/supabase/client";
import mundialHero from "@/assets/mundial-hero.png";

type CellState = "hidden" | "player" | "miss";

const ROWS = 5;
const COLS = 4;
const TOTAL_CELLS = ROWS * COLS;

const MULTIPLIERS = ["x1.25", "x1.77", "x3.55", "x14.2", "x56.8"];
const SAFE_THRESHOLDS = [3, 2, 1]; // max safe up to x3.55

const PLAYER_NAMES = [
  "MESSI", "RONALDO", "NEYMAR", "MBAPPÉ", "SALAH",
  "HAALAND", "VINI JR", "BELLINGHAM", "DE BRUYNE", "MODRIC",
  "MABIL", "HRUSTIC", "KANE", "LEWANDOWSKI", "PEDRI",
  "GAVI", "SAKA", "FODEN", "RODRI", "DÍAZ"
];

interface MundialPageProps {
  onBack: () => void;
  attempts: number;
  onAttemptsChange: (a: number) => void;
  sessionToken: string;
}

const MundialPage = ({ onBack, attempts, onAttemptsChange, sessionToken }: MundialPageProps) => {
  const { lang, dir } = useLanguage();
  const [grid, setGrid] = useState<CellState[]>(Array(TOTAL_CELLS).fill("hidden"));
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealedRows, setRevealedRows] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [playerPositions, setPlayerPositions] = useState<{ index: number; name: string }[]>([]);
  const [safeUpTo, setSafeUpTo] = useState(3);
  const revealTimer = useRef<NodeJS.Timeout | null>(null);

  const generateGrid = useCallback(() => {
    const positions: { index: number; name: string }[] = [];
    const usedNames = new Set<string>();

    // One player per row (5 rows, pick random col in each row)
    for (let row = 0; row < ROWS; row++) {
      const col = Math.floor(Math.random() * COLS);
      const index = row * COLS + col;
      let name: string;
      do {
        name = PLAYER_NAMES[Math.floor(Math.random() * PLAYER_NAMES.length)];
      } while (usedNames.has(name));
      usedNames.add(name);
      positions.push({ index, name });
    }

    return positions;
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
    setGrid(Array(TOTAL_CELLS).fill("hidden"));

    const positions = generateGrid();
    setPlayerPositions(positions);
    setSafeUpTo(SAFE_THRESHOLDS[Math.floor(Math.random() * SAFE_THRESHOLDS.length)]);
    setIsRevealing(true);

    let row = 0;
    const revealNext = () => {
      row++;
      setRevealedRows(row);
      if (row < ROWS) {
        revealTimer.current = setTimeout(revealNext, 600);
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
    setGrid(Array(TOTAL_CELLS).fill("hidden"));
    setIsRevealing(false);
    setRevealedRows(0);
    setShowResult(false);
    setPlayerPositions([]);
  };

  useEffect(() => {
    return () => {
      if (revealTimer.current) clearTimeout(revealTimer.current);
    };
  }, []);

  const getCellDisplay = (index: number) => {
    const row = Math.floor(index / COLS);
    // Reveal from bottom to top: row 4 first, then 3, 2, 1, 0
    const isRowRevealed = row >= ROWS - revealedRows;
    const playerInfo = playerPositions.find((p) => p.index === index);

    if (!isRowRevealed) {
      return (
        <div className="w-full h-full rounded-lg bg-[hsl(120_40%_30%/0.5)] border border-[hsl(120_40%_35%/0.4)] flex items-center justify-center backdrop-blur-sm active:scale-90 transition-transform duration-150">
          <div className="w-10 h-12 rounded bg-[hsl(120_30%_25%/0.6)] border border-[hsl(120_30%_30%/0.3)]" />
        </div>
      );
    }

    if (playerInfo) {
      return (
        <div className="w-full h-full rounded-lg bg-[hsl(120_50%_35%/0.7)] border-2 border-green-400/60 flex flex-col items-center justify-center animate-fade-in shadow-[0_0_12px_hsl(120_60%_50%/0.4)] active:scale-90 transition-transform duration-150">
          <span className="text-xl">⚽</span>
          <span className="text-[9px] font-orbitron font-bold text-green-200 bg-orange-600/90 px-2 py-0.5 rounded mt-1 leading-none">
            {playerInfo.name}
          </span>
        </div>
      );
    }

    return (
      <div className="w-full h-full rounded-lg bg-[hsl(120_40%_28%/0.4)] border border-[hsl(120_30%_35%/0.3)] flex items-center justify-center animate-fade-in active:scale-90 transition-transform duration-150">
        <div className="w-8 h-10 rounded bg-[hsl(120_25%_22%/0.5)] border border-[hsl(120_20%_30%/0.2)]" />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center pt-4 px-3 pb-28 relative" dir={dir}>
      <div className="absolute top-3 right-3 z-10">
        <LanguageSwitcher />
      </div>
      <div className="absolute top-3 left-3 z-10">
        <button onClick={onBack} className="text-green-400/80 font-cairo text-sm hover:text-green-400 transition-colors">
          ← {lang === "ar" ? "رجوع" : "Back"}
        </button>
      </div>

      {/* Smaller hero image */}
      <img src={mundialHero} alt="Mundial" className="w-48 rounded-lg drop-shadow-[0_0_10px_hsl(120_60%_50%/0.3)] mt-8 mb-1" />
      
      <h2 className="text-green-400 font-orbitron font-bold text-base mb-0.5">MUNDIAL</h2>
      <p className="text-muted-foreground font-cairo text-[10px] mb-2 text-center">
        {lang === "ar" ? "⚽ اختر حقلاً للتمرير واكشف اللاعبين" : "⚽ Pick a field to pass and reveal players"}
      </p>

      {/* Attempts counter */}
      <div className="mb-2">
        <div className="border border-green-500/40 rounded-full px-4 py-1 bg-card/50">
          <p className="text-muted-foreground font-cairo text-xs">
            {lang === "ar" ? "المحاولات" : "Attempts"}: <span className="text-green-400 font-bold">{attempts}</span>
          </p>
        </div>
      </div>

      {/* Multiplier levels + Grid - BIGGER */}
      <div className="w-full max-w-sm relative">
        <div className="flex gap-1.5">
          {/* Risk indicators */}
          <div className="flex flex-col gap-1 justify-between py-0.5">
            {[...MULTIPLIERS].reverse().map((_, i) => {
              const originalIdx = ROWS - 1 - i;
              return (
                <div
                  key={`risk-${i}`}
                  className={`px-1 py-2 rounded-md text-[7px] font-bold font-cairo min-w-[38px] text-center transition-all duration-300 ${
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
          <div className="flex flex-col gap-1 justify-between py-0.5">
            {[...MULTIPLIERS].reverse().map((mult, i) => {
              const originalIdx = ROWS - 1 - i;
              return (
                <div
                  key={i}
                  className={`px-1.5 py-2 rounded-md text-[9px] font-orbitron font-bold transition-all duration-300 text-center ${
                    revealedRows > originalIdx
                      ? "bg-blue-600/80 text-white border border-blue-400/60 shadow-[0_0_8px_hsl(220_80%_50%/0.4)]"
                      : "bg-[hsl(220_30%_20%/0.6)] text-blue-300/50 border border-blue-500/20"
                  }`}
                >
                  {mult}
                </div>
              );
            })}
          </div>

          {/* Football field grid - BIGGER */}
          <div className="flex-1 rounded-xl border-2 border-green-500/30 bg-gradient-to-b from-[hsl(120_45%_30%/0.3)] to-[hsl(120_40%_25%/0.4)] p-3 relative overflow-hidden">
            {/* Field lines */}
            <div className="absolute inset-x-2 top-1/2 border-t border-white/10" />
            <div className="absolute inset-x-[25%] top-0 h-[15%] border-b border-l border-r border-white/10 rounded-b-sm" />
            <div className="absolute inset-x-[25%] bottom-0 h-[15%] border-t border-l border-r border-white/10 rounded-t-sm" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 border border-white/10 rounded-full" />

            <div className="grid grid-cols-4 gap-2.5 relative z-10">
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
      {isRevealing && (
        <div className="mt-4 animate-fade-in">
          <p className="text-green-400 font-orbitron text-lg font-bold animate-pulse">
            {MULTIPLIERS[revealedRows - 1] || "..."}
          </p>
          <p className="text-muted-foreground font-cairo text-xs text-center">
            {lang === "ar" ? "⚽ جاري التمرير..." : "⚽ Passing..."}
          </p>
        </div>
      )}

      {showResult && (
        <div className="mt-4 animate-fade-in">
          <div className="bg-card border-2 border-green-500/60 rounded-xl p-4 text-center">
            <span className="text-3xl">🏆</span>
            <p className="text-green-400 font-cairo font-bold mt-2">
              {lang === "ar" ? "لقد فزت! التقط المكاسب" : "You won! Collect winnings"}
            </p>
            <p className="text-green-300 font-orbitron font-bold text-xl mt-1">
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
          className="border-2 border-green-500/80 rounded-lg px-8 py-2.5 text-green-400 font-cairo font-semibold hover:bg-green-500/20 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed bg-card/80 backdrop-blur-sm"
        >
          {isRevealing
            ? lang === "ar" ? "⏳ جاري التمرير..." : "⏳ Passing..."
            : lang === "ar" ? "⚽ بدء اللعب" : "⚽ Start Game"}
        </button>
        <button
          onClick={handleReset}
          className="border-2 border-green-500/40 rounded-lg px-6 py-2.5 text-green-400/80 font-cairo font-semibold hover:bg-green-500/10 transition-all duration-300 bg-card/80 backdrop-blur-sm"
        >
          {lang === "ar" ? "مسح" : "Clear"}
        </button>
      </div>
    </div>
  );
};

export default MundialPage;
