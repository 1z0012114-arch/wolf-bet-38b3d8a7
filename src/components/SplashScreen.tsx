import { useState, useEffect } from "react";
import wolfLogo from "@/assets/wolf-logo.png";
import { useLanguage } from "@/i18n/LanguageContext";

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen = ({ onComplete }: SplashScreenProps) => {
  const [progress, setProgress] = useState(0);
  const [usersOnline] = useState(1100 + Math.floor(Math.random() * 200));
  const { t } = useLanguage();

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500);
          return 100;
        }
        return prev + Math.random() * 1.5 + 0.5;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-background flex flex-col items-center justify-center z-50">
      <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
        <div className="border border-primary rounded-md px-3 py-1 text-sm font-cairo text-primary">
          {t("usersOnline")}: {usersOnline}
        </div>
        <div className="border border-primary rounded-md px-3 py-1 text-sm font-orbitron text-primary">
          {t("version")}
        </div>
      </div>

      <div className="mb-16">
        <img
          src={wolfLogo}
          alt="Wolf Bet Logo"
          className="w-48 h-48 md:w-64 md:h-64 object-contain mix-blend-lighten rounded-2xl drop-shadow-[0_0_30px_hsla(36,100%,50%,0.4)]"
        />
      </div>

      <div className="w-64 md:w-80 space-y-2">
        <p className="text-center text-primary font-cairo text-lg text-glow">
          {Math.min(Math.floor(progress), 100)}%
        </p>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden border border-primary/30">
          <div
            className="h-full bg-gradient-to-r from-secondary to-primary rounded-full transition-all duration-100"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
