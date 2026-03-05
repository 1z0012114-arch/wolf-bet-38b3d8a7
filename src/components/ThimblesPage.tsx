import { useState, useRef, useEffect } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { supabase } from "@/integrations/supabase/client";
import thimblesHero from "@/assets/thimbles-hero.png";

interface ThimblesPageProps {
  onBack: () => void;
  attempts: number;
  onAttemptsChange: (a: number) => void;
  sessionToken: string;
}

type BetMode = "one" | "two";
type CupState = "hidden" | "revealed-ball" | "revealed-empty";

const ThimblesPage = ({ onBack, attempts, onAttemptsChange, sessionToken }: ThimblesPageProps) => {
  const { lang, dir } = useLanguage();
  const [betMode, setBetMode] = useState<BetMode>("one");
  const [isRevealing, setIsRevealing] = useState(false);
  const [isShuffling, setIsShuffling] = useState(false);
  const [cupStates, setCupStates] = useState<CupState[]>(["hidden", "hidden", "hidden"]);
  const [shufflePositions, setShufflePositions] = useState([0, 1, 2]);
  const [showResult, setShowResult] = useState<"win" | "lose" | null>(null);
  const [ballCup, setBallCup] = useState<number | null>(null);
  const [showBallUnder, setShowBallUnder] = useState<number | null>(null); // ball visible under cup before shuffle
  const revealTimer = useRef<NodeJS.Timeout | null>(null);

  const multiplier = betMode === "one" ? "x2.91" : "x1.45";

  const handlePlay = async () => {
    if (isRevealing || isShuffling || attempts <= 0) return;

    const { data, error } = await supabase.functions.invoke("validate-login", {
      body: { action: "play-game", sessionToken },
    });

    if (error || !data?.success) {
      onAttemptsChange(data?.attemptsRemaining ?? 0);
      return;
    }
    onAttemptsChange(data.attemptsRemaining);

    // Reset
    setCupStates(["hidden", "hidden", "hidden"]);
    setShufflePositions([0, 1, 2]);
    setShowResult(null);
    setBallCup(null);
    setShowBallUnder(null);

    // Determine ball placement
    const ballPos = Math.floor(Math.random() * 3);
    setBallCup(ballPos);

    // Show ball under cup first (cup lifted, ball visible)
    setShowBallUnder(ballPos);

    // Wait, then lower cup over ball, then shuffle
    revealTimer.current = setTimeout(() => {
      setShowBallUnder(null); // hide ball (cup covers it)
      revealTimer.current = setTimeout(() => {
        // Shuffle animation
        setIsShuffling(true);
        let shuffleCount = 0;
        const maxShuffles = 6;

        const doShuffle = () => {
          setShufflePositions(prev => {
            const arr = [...prev];
            const i = Math.floor(Math.random() * 3);
            let j = Math.floor(Math.random() * 3);
            while (j === i) j = Math.floor(Math.random() * 3);
            [arr[i], arr[j]] = [arr[j], arr[i]];
            return arr;
          });
          shuffleCount++;
          if (shuffleCount < maxShuffles) {
            revealTimer.current = setTimeout(doShuffle, 200);
          } else {
            setIsShuffling(false);
            // Reveal after shuffle
            revealTimer.current = setTimeout(() => {
              setIsRevealing(true);
              revealTimer.current = setTimeout(() => {
                if (betMode === "one") {
                  setCupStates(prev =>
                    prev.map((_, i) => (i === ballPos ? "revealed-ball" : "revealed-empty"))
                  );
                } else {
                  const emptyCup = Math.floor(Math.random() * 3);
                  setCupStates(prev =>
                    prev.map((_, i) => (i === emptyCup ? "revealed-empty" : "revealed-ball"))
                  );
                }
                setIsRevealing(false);
                setShowResult("win");
                revealTimer.current = setTimeout(() => {
                  setShowResult(null);
                }, 4000);
              }, 600);
            }, 400);
          }
        };

        revealTimer.current = setTimeout(doShuffle, 300);
      }, 600); // pause after covering ball
    }, 1000); // show ball for 1 second
  };

  const handleReset = () => {
    if (revealTimer.current) clearTimeout(revealTimer.current);
    setIsRevealing(false);
    setIsShuffling(false);
    setCupStates(["hidden", "hidden", "hidden"]);
    setShufflePositions([0, 1, 2]);
    setShowResult(null);
    setBallCup(null);
    setShowBallUnder(null);
  };

  useEffect(() => {
    return () => {
      if (revealTimer.current) clearTimeout(revealTimer.current);
    };
  }, []);

  const getCupOffset = (idx: number) => {
    const pos = shufflePositions[idx];
    const offsets = [-110, 0, 110];
    return offsets[pos];
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center pt-4 px-4 pb-28 relative overflow-hidden"
      dir={dir}
      style={{
        background: "linear-gradient(180deg, #1a0a2e 0%, #2d1254 40%, #1a0a2e 100%)",
      }}
    >
      {/* Bokeh background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full opacity-20 blur-xl"
            style={{
              width: `${40 + (i % 4) * 30}px`,
              height: `${40 + (i % 4) * 30}px`,
              background: i % 2 === 0 ? "hsl(270,80%,60%)" : "hsl(290,70%,50%)",
              left: `${(i * 17) % 100}%`,
              top: `${(i * 23) % 100}%`,
              animationDelay: `${i * 0.5}s`,
            }}
          />
        ))}
      </div>

      {/* Top bar */}
      <div className="absolute top-3 right-3 z-10">
        <LanguageSwitcher />
      </div>
      <div className="absolute top-3 left-3 z-10">
        <button
          onClick={onBack}
          className="text-white/80 font-cairo text-sm hover:text-white transition-colors bg-black/20 rounded-lg px-3 py-1"
        >
          ← {lang === "ar" ? "رجوع" : "Back"}
        </button>
      </div>

      {/* Hero logo */}
      <img
        src={thimblesHero}
        alt="Thimbles"
        className="w-44 h-44 object-contain rounded-2xl mt-6 mb-3 drop-shadow-[0_4px_20px_rgba(150,0,255,0.5)]"
      />

      {/* Attempts */}
      <div className="flex gap-3 mb-4">
        <div className="rounded-md px-3 py-1 bg-black/30 backdrop-blur-sm border border-white/20">
          <p className="text-white/90 font-cairo text-xs">
            {lang === "ar" ? "المحاولات" : "Attempts"}: <span className="text-purple-300 font-bold">{attempts}</span>
          </p>
        </div>
      </div>

      {/* Platform + Cups */}
      <div className="relative w-full max-w-xs flex flex-col items-center">
        {/* Cups area */}
        <div className="relative h-40 w-full flex items-end justify-center mb-0">
          {[0, 1, 2].map((cupIdx) => {
            const state = cupStates[cupIdx];
            const isLifted = state !== "hidden";
            const hasBall = state === "revealed-ball";
            const isBallVisible = showBallUnder === cupIdx; // pre-shuffle ball reveal

            return (
              <div
                key={cupIdx}
                className="absolute flex flex-col items-center transition-all duration-500"
                style={{
                  left: "50%",
                  transform: `translateX(calc(-50% + ${getCupOffset(cupIdx)}px))`,
                  bottom: 0,
                }}
              >
                {/* Ball - visible before shuffle OR after reveal */}
                {(hasBall || isBallVisible) && (
                  <div
                    className="w-7 h-7 rounded-full mb-1 animate-fade-in"
                    style={{
                      background: "radial-gradient(circle at 35% 35%, #fff 0%, #e8c020 40%, #b08000 100%)",
                      boxShadow: "0 0 16px rgba(255,200,0,0.9)",
                    }}
                  />
                )}
                {/* Empty indicator */}
                {state === "revealed-empty" && (
                  <div className="w-4 h-1 rounded-full bg-white/10 mb-2 animate-fade-in" />
                )}

                {/* Cup */}
                <div
                  className="transition-all duration-500"
                  style={{
                    transform: isLifted || isBallVisible ? "translateY(-32px)" : "translateY(0)",
                  }}
                >
                  <svg width="80" height="90" viewBox="0 0 80 90" fill="none">
                    {/* Cup body */}
                    <defs>
                      <linearGradient id={`cupGrad${cupIdx}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FFD700" />
                        <stop offset="40%" stopColor="#FFA500" />
                        <stop offset="100%" stopColor="#8B5500" />
                      </linearGradient>
                      <linearGradient id={`cupShine${cupIdx}`} x1="0" y1="0" x2="0.5" y2="1">
                        <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
                        <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                      </linearGradient>
                    </defs>
                    {/* Main cup shape */}
                    <path
                      d="M15 80 C15 80 10 50 8 30 C6 15 20 8 40 8 C60 8 74 15 72 30 C70 50 65 80 65 80 Z"
                      fill={`url(#cupGrad${cupIdx})`}
                      filter={isShuffling ? "brightness(1.2)" : "none"}
                    />
                    {/* Shine */}
                    <path
                      d="M20 75 C20 75 16 50 15 32 C14 20 24 14 40 14 C50 14 60 18 62 28"
                      stroke="rgba(255,255,255,0.3)"
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                    />
                    {/* Base */}
                    <ellipse cx="40" cy="80" rx="26" ry="6" fill="#7A4A00" />
                    <ellipse cx="40" cy="78" rx="26" ry="4" fill="#B87A00" />
                    {/* Top rim */}
                    <ellipse cx="40" cy="10" rx="32" ry="5" fill="#FFD700" />
                    <ellipse cx="40" cy="9" rx="30" ry="3.5" fill="#FFC000" />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>

        {/* Platform */}
        <div
          className="w-full h-8 rounded-b-xl relative z-0"
          style={{
            background: "linear-gradient(180deg, #3a2460 0%, #1e1030 100%)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
            borderTop: "2px solid rgba(150,80,255,0.3)",
          }}
        />
      </div>

      {/* Bet mode buttons */}
      <div className="flex gap-3 mt-5 w-full max-w-xs">
        <button
          onClick={() => !isRevealing && !isShuffling && setBetMode("two")}
          className="flex-1 py-3 rounded-lg font-cairo font-bold text-sm transition-all duration-300 active:scale-95"
          style={{
            background: betMode === "two"
              ? "linear-gradient(135deg, #4080ff 0%, #2050cc 100%)"
              : "rgba(255,255,255,0.05)",
            border: betMode === "two" ? "2px solid rgba(100,150,255,0.6)" : "2px solid rgba(255,255,255,0.1)",
            color: betMode === "two" ? "#fff" : "rgba(255,255,255,0.4)",
            boxShadow: betMode === "two" ? "0 0 15px rgba(64,128,255,0.4)" : "none",
          }}
        >
          ●● {lang === "ar" ? "كرتين" : "2 balls"} x1.45
        </button>
        <button
          onClick={() => !isRevealing && !isShuffling && setBetMode("one")}
          className="flex-1 py-3 rounded-lg font-cairo font-bold text-sm transition-all duration-300 active:scale-95"
          style={{
            background: betMode === "one"
              ? "linear-gradient(135deg, #40cc60 0%, #208040 100%)"
              : "rgba(255,255,255,0.05)",
            border: betMode === "one" ? "2px solid rgba(80,200,100,0.6)" : "2px solid rgba(255,255,255,0.1)",
            color: betMode === "one" ? "#fff" : "rgba(255,255,255,0.4)",
            boxShadow: betMode === "one" ? "0 0 15px rgba(64,200,80,0.4)" : "none",
          }}
        >
          ● {lang === "ar" ? "كرة واحدة" : "1 ball"} x2.91
        </button>
      </div>

      {/* Status */}
      {isShuffling && (
        <div className="mt-4 animate-fade-in text-center">
          <p className="text-purple-300 font-orbitron text-base font-bold animate-pulse">
            {lang === "ar" ? "🎩 الأكواب تتحرك..." : "🎩 Shuffling..."}
          </p>
        </div>
      )}

      {showResult === "win" && (
        <div className="mt-4 animate-fade-in">
          <div className="bg-black/40 backdrop-blur-sm border-2 border-purple-400/60 rounded-xl p-4 text-center">
            <span className="text-3xl">🎯</span>
            <p className="text-purple-300 font-cairo font-bold mt-2">
              {lang === "ar" ? "تم تحديد الكوب الصحيح!" : "Correct cup identified!"}
            </p>
            <p className="text-yellow-300 font-orbitron font-bold text-xl mt-1">{multiplier}</p>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="fixed bottom-6 left-0 right-0 flex justify-center gap-3 z-20 px-4">
        <button
          onClick={handlePlay}
          disabled={isRevealing || isShuffling || attempts <= 0}
          className="rounded-lg px-8 py-3 font-cairo font-bold text-white transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg active:scale-95"
          style={{
            background: isRevealing || isShuffling
              ? "linear-gradient(180deg, #5a3a90 0%, #3a2060 100%)"
              : "linear-gradient(180deg, #8040ff 0%, #5020cc 100%)",
            border: "2px solid rgba(255,255,255,0.2)",
            boxShadow: "0 4px 15px rgba(100,0,255,0.4), inset 0 1px 0 rgba(255,255,255,0.2)",
          }}
        >
          {isShuffling
            ? lang === "ar" ? "⏳ يتحرك..." : "⏳ Shuffling..."
            : isRevealing
            ? lang === "ar" ? "⏳ ينكشف..." : "⏳ Revealing..."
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

export default ThimblesPage;
