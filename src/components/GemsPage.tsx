import { useState, useRef, useCallback, useEffect } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import gemsBanner from "@/assets/gems-mines-banner.png";
import gemsHero from "@/assets/gems-hero.png";

type CellState = "hidden" | "gem" | "mine";

const GRID_SIZE = 5;
const TOTAL_CELLS = GRID_SIZE * GRID_SIZE;

// Multiplier table based on gems found (2 mines config like the screenshot)
const MULTIPLIERS = [
  "x1.07", "x1.17", "x1.28", "x1.41", "x1.56",
  "x1.74", "x1.96", "x2.23", "x2.58", "x3.03",
  "x3.63", "x4.47", "x5.64", "x7.38", "x10.09",
  "x14.72", "x23.55", "x42.39", "x90.83", "x242.22",
  "x968.88", "x7751.04", "x∞"
];

interface GemsPageProps {
  onBack: () => void;
  attempts: number;
  onAttemptsChange: (a: number) => void;
  sessionToken: string;
}

const GemsPage = ({ onBack, attempts, onAttemptsChange, sessionToken }: GemsPageProps) => {
  const { lang, dir } = useLanguage();
  const [mineCount, setMineCount] = useState(2);
  const [grid, setGrid] = useState<CellState[]>(Array(TOTAL_CELLS).fill("hidden"));
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [safeIndices, setSafeIndices] = useState<number[]>([]);
  const revealTimer = useRef<NodeJS.Timeout | null>(null);

  // How many safe gems to reveal based on mine count
  const getSafeRevealCount = (mines: number) => {
    if (mines <= 1) return 6;
    if (mines === 2) return 5;
    if (mines === 3) return 4;
    return 3; // 5+ mines
  };

  const generateGrid = useCallback(() => {
    const mines = new Set<number>();
    while (mines.size < mineCount) {
      mines.add(Math.floor(Math.random() * TOTAL_CELLS));
    }

    const newGrid: CellState[] = Array(TOTAL_CELLS).fill("hidden");
    const allSafe: number[] = [];

    for (let i = 0; i < TOTAL_CELLS; i++) {
      if (mines.has(i)) {
        newGrid[i] = "mine";
      } else {
        newGrid[i] = "gem";
        allSafe.push(i);
      }
    }

    // Only pick a limited number of safe cells to reveal
    const revealCount = getSafeRevealCount(mineCount);
    const shuffled = [...allSafe].sort(() => Math.random() - 0.5);
    const safeToReveal = shuffled.slice(0, revealCount);

    return { grid: newGrid, safeIndices: safeToReveal };
  }, [mineCount]);

  const handleStart = () => {
    if (isRevealing) return;

    setShowResult(false);
    setRevealedCount(0);

    const { grid: newGrid, safeIndices: safe } = generateGrid();
    setGrid(newGrid);
    setSafeIndices(safe);
    setIsRevealing(true);

    let count = 0;
    const revealNext = () => {
      count++;
      setRevealedCount(count);
      if (count < safe.length) {
        revealTimer.current = setTimeout(revealNext, 300);
      } else {
        setIsRevealing(false);
        setShowResult(true);
        setTimeout(() => setShowResult(false), 3000);
      }
    };
    revealTimer.current = setTimeout(revealNext, 400);
  };

  const handleReset = () => {
    if (revealTimer.current) clearTimeout(revealTimer.current);
    setGrid(Array(TOTAL_CELLS).fill("hidden"));
    setIsRevealing(false);
    setRevealedCount(0);
    setShowResult(false);
    setSafeIndices([]);
  };

  useEffect(() => {
    return () => {
      if (revealTimer.current) clearTimeout(revealTimer.current);
    };
  }, []);

  const getCellDisplay = (index: number) => {
    const cellValue = grid[index];
    
    if (cellValue === "hidden") {
      return (
        <div className="w-full h-full rounded-lg bg-[hsl(210_30%_15%)] border border-[hsl(210_40%_25%)] flex items-center justify-center" />
      );
    }

    // Only show cells that are in our safeIndices list
    const safeOrder = safeIndices.indexOf(index);
    const isInSafeList = safeOrder !== -1;
    const isRevealed = isInSafeList && safeOrder < revealedCount;

    if (!isRevealed) {
      return (
        <div className="w-full h-full rounded-lg bg-[hsl(210_30%_15%)] border border-[hsl(210_40%_25%)] flex items-center justify-center" />
      );
    }

    return (
      <div className="w-full h-full rounded-lg bg-[hsl(190_60%_20%)] border border-cyan-500/50 flex items-center justify-center animate-fade-in shadow-[0_0_10px_hsl(190_80%_50%/0.3)]">
        <span className="text-xl md:text-2xl">💎</span>
      </div>
    );
  };

  const safeRevealTarget = getSafeRevealCount(mineCount);
  const currentMultiplier = revealedCount > 0 && revealedCount <= MULTIPLIERS.length
    ? MULTIPLIERS[revealedCount - 1]
    : "x1.00";

  return (
    <div className="min-h-screen bg-background flex flex-col items-center pt-4 px-4 pb-28 relative" dir={dir}>
      <div className="absolute top-3 right-3 z-10">
        <LanguageSwitcher />
      </div>
      <div className="absolute top-3 left-3 z-10">
        <button onClick={onBack} className="text-cyan-400/80 font-cairo text-sm hover:text-cyan-400 transition-colors">
          ← {lang === "ar" ? "رجوع" : "Back"}
        </button>
      </div>

      <img src={gemsBanner} alt="Gems & Mines" className="w-full max-w-xs rounded-xl drop-shadow-[0_0_12px_hsl(190_80%_50%/0.3)] mt-4 mb-3" />
      <p className="text-muted-foreground font-cairo text-xs mb-3 text-center max-w-xs">
        {lang === "ar" ? "اكتشف الجواهر وتجنب الألغام" : "Discover gems and avoid mines"}
      </p>

      {/* Mine count selector */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-muted-foreground font-cairo text-xs">
          {lang === "ar" ? "عدد الألغام:" : "Mines:"}
        </span>
        {[1, 2, 3, 5].map((count) => (
          <button
            key={count}
            onClick={() => !isRevealing && setMineCount(count)}
            className={`w-8 h-8 rounded-lg font-orbitron text-xs font-bold transition-all duration-300 ${
              mineCount === count
                ? "bg-cyan-500/30 text-cyan-400 border-2 border-cyan-500/60"
                : "bg-card/60 text-muted-foreground border border-muted-foreground/30 hover:border-cyan-500/40"
            }`}
          >
            {count}
          </button>
        ))}
      </div>

      {/* Stats bar */}
      <div className="flex gap-3 mb-3 text-xs font-cairo">
        <div className="border border-cyan-500/30 rounded-md px-3 py-1 bg-card/50">
          <span className="text-muted-foreground">💎 </span>
          <span className="text-cyan-400 font-bold">{revealedCount}/{safeRevealTarget}</span>
        </div>
        <div className="border border-red-500/30 rounded-md px-3 py-1 bg-card/50">
          <span className="text-muted-foreground">💣 </span>
          <span className="text-red-400 font-bold">{mineCount}</span>
        </div>
      </div>

      {/* 5x5 Grid */}
      <div className="w-full max-w-xs">
        <div className="grid grid-cols-5 gap-1.5">
          {Array.from({ length: TOTAL_CELLS }).map((_, i) => (
            <div key={i} className="aspect-square">
              {getCellDisplay(i)}
            </div>
          ))}
        </div>
      </div>

      {/* Multiplier display during reveal */}
      {isRevealing && revealedCount > 0 && (
        <div className="mt-4 animate-fade-in">
          <p className="text-cyan-400 font-orbitron text-2xl font-bold animate-pulse">
            {currentMultiplier}
          </p>
          <p className="text-muted-foreground font-cairo text-xs text-center">
            {lang === "ar" ? "🔍 جاري الكشف..." : "🔍 Revealing..."}
          </p>
        </div>
      )}

      {showResult && (
        <div className="mt-4 animate-fade-in">
          <div className="bg-card border-2 border-cyan-500/60 rounded-xl p-4 text-center">
            <span className="text-3xl">🏆</span>
            <p className="text-cyan-400 font-cairo font-bold mt-2">
              {lang === "ar" ? "تم الكشف عن المسار الآمن!" : "Safe path revealed!"}
            </p>
            <p className="text-muted-foreground font-cairo text-xs mt-1">
              {lang === "ar" ? `اسحب عند ${currentMultiplier} أو قبل` : `Cash out at ${currentMultiplier} or before`}
            </p>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="fixed bottom-6 left-0 right-0 flex justify-center gap-3 z-20 px-4">
        <button
          onClick={handleStart}
          disabled={isRevealing}
          className="border-2 border-cyan-500/80 rounded-lg px-8 py-2.5 text-cyan-400 font-cairo font-semibold hover:bg-cyan-500/20 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed bg-card/80 backdrop-blur-sm"
        >
          {isRevealing
            ? lang === "ar" ? "⏳ جاري الكشف..." : "⏳ Revealing..."
            : lang === "ar" ? "🔍 كشف المسار" : "🔍 Reveal Path"}
        </button>
        <button
          onClick={handleReset}
          className="border-2 border-cyan-500/40 rounded-lg px-6 py-2.5 text-cyan-400/80 font-cairo font-semibold hover:bg-cyan-500/10 transition-all duration-300 bg-card/80 backdrop-blur-sm"
        >
          {lang === "ar" ? "مسح" : "Clear"}
        </button>
      </div>
    </div>
  );
};

export default GemsPage;
