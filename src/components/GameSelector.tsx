import { useLanguage } from "@/i18n/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import crashHero from "@/assets/crash-hero.png";
import appleHero from "@/assets/apple-fortune-hero.png";
import gemsBanner from "@/assets/gems-mines-banner.png";
import mundialHero from "@/assets/mundial-hero.png";
import kamikazeHero from "@/assets/kamikaze-hero.png";
import swampHero from "@/assets/swampland-hero.jpg";
import thimblesHero from "@/assets/thimbles-hero.png";
import wolfLogo from "@/assets/wolf-logo-new.png";
import matchAnalysisHero from "@/assets/match-analysis-hero.png";
import livePredictionHero from "@/assets/live-prediction-hero.png";

interface GameSelectorProps {
  onSelectApple: () => void;
  onSelectCrash: () => void;
  onSelectGems: () => void;
  onSelectMundial: () => void;
  onSelectKamikaze: () => void;
  onSelectSwampLand: () => void;
  onSelectThimbles: () => void;
  onSelectMatchAnalysis: () => void;
  onSelectLivePrediction: () => void;
  onLogout: () => void;
}

const GameSelector = ({ onSelectApple, onSelectCrash, onSelectGems, onSelectMundial, onSelectKamikaze, onSelectSwampLand, onSelectThimbles, onSelectMatchAnalysis, onSelectLivePrediction, onLogout }: GameSelectorProps) => {
  const { lang, dir } = useLanguage();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8" dir={dir}>

      <div className="absolute top-3 left-3 z-10">
        <button
          onClick={onLogout}
          className="w-9 h-9 rounded-full border border-destructive/50 flex items-center justify-center bg-card/60 hover:bg-destructive/20 transition-all duration-300 hover:scale-110"
          title={lang === "ar" ? "تسجيل خروج" : "Logout"}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-destructive" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>

      <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
        <a
          href="https://t.me/+kYxeMVJTmBYzZGI0"
          target="_blank"
          rel="noopener noreferrer"
          className="w-9 h-9 rounded-full border border-primary/50 flex items-center justify-center bg-card/60 hover:bg-primary/20 transition-all duration-300 hover:scale-110"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-primary fill-current">
            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
          </svg>
        </a>
        <LanguageSwitcher />
      </div>

      {/* Wolf logo */}
      <div className="relative mb-5">
        <img
          src={wolfLogo}
          alt="Wolf"
          className="w-28 h-28 object-contain relative z-10"
        />
      </div>

      {/* Title */}
      <h1 className="font-orbitron font-bold text-2xl md:text-3xl mb-0.5 text-primary">
        WOLF BET
      </h1>
      <p className="text-muted-foreground font-cairo font-medium text-sm mb-1">
        {lang === "ar" ? "منصة التوقعات الذكية" : "Smart Prediction Platform"}
      </p>

      <p className="text-muted-foreground/70 font-cairo text-xs mb-6">
        {lang === "ar" ? "اختر اللعبة للبدء" : "Choose a game to start"}
      </p>

      {/* Game cards - 2-column grid layout */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
        {/* Apple of Fortune */}
        <button
          onClick={onSelectApple}
          className="relative rounded-2xl overflow-hidden group aspect-square active:scale-95 transition-transform duration-200"
        >
          <img src={appleHero} alt="Apple" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-3">
            <span className="text-white font-cairo font-bold text-sm block">{lang === "ar" ? "تفاحة الحظ" : "Apple of Fortune"}</span>
            <span className="text-white/60 font-cairo text-[10px]">{lang === "ar" ? "اكشف المسار الآمن" : "Find the safe path"}</span>
          </div>
        </button>

        {/* Crash */}
        <button
          onClick={onSelectCrash}
          className="relative rounded-2xl overflow-hidden group aspect-square active:scale-95 transition-transform duration-200"
        >
          <img src={crashHero} alt="Crash" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-3">
            <span className="text-white font-cairo font-bold text-sm block">Crash</span>
            <span className="text-white/60 font-cairo text-[10px]">{lang === "ar" ? "توقع نقطة السحب" : "Predict the cashout"}</span>
          </div>
        </button>

        {/* Gems & Mines */}
        <button
          onClick={onSelectGems}
          className="relative rounded-2xl overflow-hidden group aspect-square active:scale-95 transition-transform duration-200"
        >
          <img src={gemsBanner} alt="Gems" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-3">
            <span className="text-white font-cairo font-bold text-sm block">Gems & Mines</span>
            <span className="text-white/60 font-cairo text-[10px]">{lang === "ar" ? "اكتشف الجواهر" : "Discover the gems"}</span>
          </div>
        </button>

        {/* Mundial */}
        <button
          onClick={onSelectMundial}
          className="relative rounded-2xl overflow-hidden group aspect-square active:scale-95 transition-transform duration-200"
        >
          <img src={mundialHero} alt="Mundial" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-3">
            <span className="text-white font-cairo font-bold text-sm block">Mundial</span>
            <span className="text-white/60 font-cairo text-[10px]">{lang === "ar" ? "مسار الكرة" : "Ball path"}</span>
          </div>
        </button>

        {/* Kamikaze */}
        <button
          onClick={onSelectKamikaze}
          className="relative rounded-2xl overflow-hidden group aspect-square active:scale-95 transition-transform duration-200"
        >
          <img src={kamikazeHero} alt="Kamikaze" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-3">
            <span className="text-white font-cairo font-bold text-sm block">Kamikaze</span>
            <span className="text-white/60 font-cairo text-[10px]">{lang === "ar" ? "مسار الطائرة" : "Plane path"}</span>
          </div>
        </button>

        {/* Swamp Land */}
        <button
          onClick={onSelectSwampLand}
          className="relative rounded-2xl overflow-hidden group aspect-square active:scale-95 transition-transform duration-200"
        >
          <img src={swampHero} alt="Swamp Land" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-3">
            <span className="text-white font-cairo font-bold text-sm block">Swamp Land</span>
            <span className="text-white/60 font-cairo text-[10px]">{lang === "ar" ? "زنبق الماء" : "Lily pad"}</span>
          </div>
        </button>

        {/* Thimbles */}
        <button
          onClick={onSelectThimbles}
          className="relative rounded-2xl overflow-hidden group active:scale-95 transition-transform duration-200 col-span-2"
          style={{ aspectRatio: "2/1" }}
        >
          <img src={thimblesHero} alt="Thimbles" className="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-3">
            <span className="text-white font-cairo font-bold text-sm block">Thimbles</span>
            <span className="text-white/60 font-cairo text-[10px]">{lang === "ar" ? "خمّن الكوب الصحيح" : "Guess the right cup"}</span>
          </div>
        </button>

        {/* Match Analysis */}
        <button
          onClick={onSelectMatchAnalysis}
          className="relative rounded-2xl overflow-hidden group active:scale-95 transition-transform duration-200 aspect-square"
        >
          <img src={matchAnalysisHero} alt="Match Analysis" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-3">
            <span className="text-white font-cairo font-bold text-xs block">⚽ {lang === "ar" ? "تحليل المباريات" : "Match Analysis"}</span>
            <span className="text-white/60 font-cairo text-[10px]">{lang === "ar" ? "تحليل ذكي" : "AI analysis"}</span>
          </div>
        </button>

        {/* Live Prediction */}
        <button
          onClick={onSelectLivePrediction}
          className="relative rounded-2xl overflow-hidden group active:scale-95 transition-transform duration-200 aspect-square"
        >
          <img src={livePredictionHero} alt="Live Prediction" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute bottom-0 inset-x-0 p-3">
            <span className="text-white font-cairo font-bold text-xs block">⚡ {lang === "ar" ? "توقع مباشر" : "Live Prediction"}</span>
            <span className="text-white/60 font-cairo text-[10px]">{lang === "ar" ? "توقع فوري" : "Instant predict"}</span>
          </div>
          <div className="absolute top-2 right-2 bg-destructive/90 text-destructive-foreground text-[9px] font-orbitron font-bold px-2 py-0.5 rounded-full animate-pulse">
            LIVE
          </div>
        </button>
      </div>

      {/* Footer */}
      <p className="text-muted-foreground font-cairo text-xs mt-4">
        {lang === "ar" ? "مدعوم بالذكاء الاصطناعي" : "Powered by AI"}
      </p>
    </div>
  );
};

export default GameSelector;
