import { useState, useCallback, useEffect, useRef } from "react";
import { SafeApple, BombApple, HiddenApple } from "./AppleCell";
import { supabase } from "@/integrations/supabase/client";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/i18n/LanguageContext";

type CellType = "safe" | "bomb" | "";

const ROWS = 10;
const COLS = 5;
const MULTIPLIERS = ["x 349.68", "x 69.93", "x 27.97", "x 11.18", "x 6.71", "x 4.02", "x 2.41", "x 1.93", "x 1.54", "x 1.23"];
const SAFE_THRESHOLDS = [9, 8, 6, 4]; // safe up to row index: 1.23x only, up to 1.93x, up to 4.02x, up to 6.71x

interface GamePageProps {
  attempts: number;
  onAttemptsChange: (a: number) => void;
  sessionToken: string;
  onBack: () => void;
}

const GamePage = ({ attempts, onAttemptsChange, sessionToken, onBack }: GamePageProps) => {
  const [grid, setGrid] = useState<CellType[][]>([]);
  const [revealedRows, setRevealedRows] = useState<number>(0);
  const [isRevealing, setIsRevealing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [safeUpTo, setSafeUpTo] = useState(6);
  const [showDepositError, setShowDepositError] = useState(false);
  const [depositLockActive, setDepositLockActive] = useState(true);
  const revealTimer = useRef<NodeJS.Timeout | null>(null);
  const { t, dir } = useLanguage();

  // 5-minute deposit lock timer from login
  useEffect(() => {
    const loginTime = sessionStorage.getItem("wolf_login_time");
    if (loginTime) {
      const elapsed = Date.now() - parseInt(loginTime, 10);
      const remaining = 30 * 1000 - elapsed;
      if (remaining <= 0) {
        setDepositLockActive(false);
      } else {
        setDepositLockActive(true);
        const timer = setTimeout(() => setDepositLockActive(false), remaining);
        return () => clearTimeout(timer);
      }
    } else {
      sessionStorage.setItem("wolf_login_time", Date.now().toString());
      const timer = setTimeout(() => setDepositLockActive(false), 30 * 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const getBombCount = (rowIndex: number): number => {
    if (rowIndex === 0) return 4;
    if (rowIndex <= 2) return 3;
    if (rowIndex <= 5) return 2;
    return 1;
  };

  const generateGrid = useCallback(() => {
    const newGrid: CellType[][] = [];
    for (let r = 0; r < ROWS; r++) {
      const row: CellType[] = Array(COLS).fill("safe") as CellType[];
      const bombCount = getBombCount(r);
      const indices = [0, 1, 2, 3, 4];
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      for (let b = 0; b < bombCount; b++) {
        row[indices[b]] = "bomb";
      }
      newGrid.push(row);
    }
    return newGrid;
  }, []);

  useEffect(() => {
    const emptyGrid: CellType[][] = [];
    for (let r = 0; r < ROWS; r++) {
      emptyGrid.push(Array(COLS).fill(""));
    }
    setGrid(emptyGrid);
  }, []);

  const handleStart = async () => {
    if (attempts <= 0 || isRevealing) return;
    // Show deposit error if within 5-minute lock period
    if (depositLockActive) {
      setShowDepositError(true);
      return;
    }

    const { data, error } = await supabase.functions.invoke("validate-login", {
      body: { action: "play-game", sessionToken },
    });

    if (error || !data?.success) {
      onAttemptsChange(data?.attemptsRemaining ?? 0);
      return;
    }

    onAttemptsChange(data.attemptsRemaining);

    setRevealedRows(0);
    setShowSuccess(false);
    setGameStarted(false);

    const newGrid = generateGrid();
    setGrid(newGrid);
    // Random safe threshold each round
    const randomThreshold = SAFE_THRESHOLDS[Math.floor(Math.random() * SAFE_THRESHOLDS.length)];
    setSafeUpTo(randomThreshold);
    setGameStarted(true);
    setIsRevealing(true);

    let revealed = 0;
    const reveal = () => {
      revealed++;
      setRevealedRows(revealed);
      if (revealed < ROWS) {
        revealTimer.current = setTimeout(reveal, 400);
      } else {
        setIsRevealing(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      }
    };
    revealTimer.current = setTimeout(reveal, 600);
  };

  const handleReset = () => {
    if (revealTimer.current) clearTimeout(revealTimer.current);
    setGameStarted(false);
    setIsRevealing(false);
    setRevealedRows(0);
    setShowSuccess(false);
    const emptyGrid: CellType[][] = [];
    for (let r = 0; r < ROWS; r++) {
      emptyGrid.push(Array(COLS).fill(""));
    }
    setGrid(emptyGrid);
  };

  const isRowRevealed = (rowIndex: number) => {
    return rowIndex >= ROWS - revealedRows;
  };

  const currentHighlightRow = ROWS - revealedRows - 1;

  // For each revealed row, pick only ONE safe cell to show as apple
  const revealedSafeIndex = useRef<Record<number, number>>({});

  useEffect(() => {
    revealedSafeIndex.current = {};
  }, [grid]);

  const getSafeIndexForRow = (ri: number, row: CellType[]): number => {
    if (revealedSafeIndex.current[ri] !== undefined) return revealedSafeIndex.current[ri];
    const safeIndices = row.map((c, i) => (c === "safe" ? i : -1)).filter(i => i !== -1);
    const picked = safeIndices[Math.floor(Math.random() * safeIndices.length)];
    revealedSafeIndex.current[ri] = picked;
    return picked;
  };

  const renderCell = (cell: CellType, ri: number, ci: number) => {
    const revealed = isRowRevealed(ri);
    const isNext = ri === currentHighlightRow && isRevealing;

    if (!revealed) {
      return (
        <div className={`w-full aspect-square rounded-full transition-all duration-300 ${
          isNext ? "scale-110 drop-shadow-[0_0_8px_hsl(var(--primary))]" : ""
        }`}>
          <HiddenApple />
        </div>
      );
    }

    // Only show the one chosen safe apple, hide everything else
    const safeIdx = getSafeIndexForRow(ri, grid[ri]);
    if (ci === safeIdx && cell === "safe") {
      return (
        <div className="w-full aspect-square rounded-full animate-reveal-cell">
          <SafeApple />
        </div>
      );
    }

    // All other cells show as obscured/empty
    return (
      <div className="w-full aspect-square rounded-full animate-reveal-cell opacity-30">
        <HiddenApple />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center pt-4 px-3 pb-24 relative" dir={dir}>
      <div className="absolute top-3 right-3 z-10">
        <LanguageSwitcher />
      </div>

      <h1 className="text-primary font-orbitron font-bold text-xl md:text-2xl text-glow mb-2">
        {t("appleOfFortune")}
      </h1>
      <p className="text-muted-foreground font-cairo text-xs mb-3">{t("gameSubtitle")}</p>

      <div className="flex gap-3 mb-3">
        <div className="border border-primary rounded-md px-3 py-1 bg-card/50">
          <p className="text-muted-foreground font-cairo text-xs">
            {t("attemptsLabel")}: <span className="text-primary font-bold">{attempts}</span>
          </p>
        </div>
        {isRevealing && (
          <div className="border border-green-500/60 rounded-md px-3 py-1 bg-green-950/30 animate-pulse">
            <p className="text-green-400 font-cairo text-xs font-bold">{t("drawing")}</p>
          </div>
        )}
        {showSuccess && (
          <div className="border border-primary/60 rounded-md px-3 py-1 bg-primary/10">
            <p className="text-primary font-cairo text-xs font-bold">{t("drawSuccess")}</p>
          </div>
        )}
      </div>

      <div className="relative w-full max-w-sm">
        <div className="rounded-xl p-2">
          {grid.map((row, ri) => (
            <div key={ri} className={`flex items-center gap-2 mb-2 transition-all duration-300 ${
              ri === currentHighlightRow && isRevealing ? "scale-[1.03]" : ""
            }`}>
              {/* Risk indicator */}
              <div className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold font-cairo min-w-[40px] text-center ${
                ri < safeUpTo
                  ? "bg-red-500/20 text-red-400 border border-red-500/40"
                  : "bg-green-500/20 text-green-400 border border-green-500/40"
              }`}>
                {ri < safeUpTo ? `⚠️ ${t("danger")}` : `✅ ${t("safe")}`}
              </div>

              <div
                className={`rounded-full px-2.5 py-1.5 text-center min-w-[70px] transition-all duration-300 shrink-0 ${
                  isRowRevealed(ri)
                    ? "bg-[hsl(100_40%_25%/0.8)]"
                    : ri === currentHighlightRow && isRevealing
                    ? "bg-[hsl(90_60%_40%/0.9)] shadow-lg shadow-[hsl(90_60%_40%/0.3)]"
                    : "bg-[hsl(200_10%_30%/0.6)]"
                }`}
              >
                <span className={`font-orbitron text-[11px] font-bold ${
                  isRowRevealed(ri) ? "text-white" : ri === currentHighlightRow && isRevealing ? "text-white" : "text-white/70"
                }`}>{MULTIPLIERS[ri]}</span>
              </div>

              <div className="flex-1 flex gap-1.5">
                {row.map((cell, ci) => (
                  <div key={`${ri}-${ci}`} className="flex-1 bg-transparent">
                    {renderCell(cell, ri, ci)}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {showSuccess && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm rounded-xl z-10">
            <div className="bg-card border-2 border-primary rounded-xl p-6 glow-border-strong animate-fade-in text-center max-w-xs">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-green-500 flex items-center justify-center">
                <span className="text-3xl">🏆</span>
              </div>
              <h3 className="text-primary font-cairo font-bold text-xl mb-2 text-glow">{t("generationDone")}</h3>
              <p className="text-muted-foreground font-cairo text-sm mb-1">{t("generationSuccess")}</p>
              <p className="text-muted-foreground font-cairo text-xs">{t("remainingAttempts")}: {attempts}</p>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-6 left-0 right-0 flex justify-center gap-3 z-20 px-4">
        <button
          onClick={handleStart}
          disabled={attempts <= 0 || isRevealing}
          className="border-2 border-primary rounded-lg px-8 py-2.5 text-primary font-cairo font-semibold hover:bg-primary hover:text-primary-foreground transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed animate-pulse-glow bg-card/80 backdrop-blur-sm"
        >
          {t("start")}
        </button>
        <button
          onClick={handleReset}
          className="border-2 border-primary/60 rounded-lg px-8 py-2.5 text-primary/80 font-cairo font-semibold hover:bg-primary/10 transition-all duration-300 bg-card/80 backdrop-blur-sm"
        >
          {t("reset")}
        </button>
        <button
          onClick={onBack}
          className="border-2 border-muted-foreground/40 rounded-lg px-6 py-2.5 text-muted-foreground font-cairo font-semibold hover:bg-muted/20 transition-all duration-300 bg-card/80 backdrop-blur-sm"
        >
          ↩️
        </button>
      </div>

      {showDepositError && (
        <div className="fixed inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm z-50">
          <div className="bg-card border-2 border-destructive rounded-xl p-6 glow-border-strong animate-fade-in text-center max-w-xs mx-4">
            <div className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-destructive flex items-center justify-center">
              <span className="text-3xl">⚠️</span>
            </div>
            <h3 className="text-destructive font-cairo font-bold text-lg mb-3">{t("errorTitle")}</h3>
            <p className="text-muted-foreground font-cairo text-sm mb-4">{t("depositError")}</p>
            <button
              onClick={() => setShowDepositError(false)}
              className="border-2 border-primary rounded-lg px-8 py-2 text-primary font-cairo font-semibold hover:bg-primary hover:text-primary-foreground transition-all duration-300"
            >
              {t("ok") || "OK"}
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default GamePage;
