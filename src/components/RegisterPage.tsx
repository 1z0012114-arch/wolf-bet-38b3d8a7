import { useState } from "react";
import { Send } from "lucide-react";
import FloatingDollars from "@/components/FloatingDollars";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/i18n/LanguageContext";
import logo1xbet from "@/assets/logo-1xbet.png";
import logoWinwin from "@/assets/logo-winwin.png";
import logoFastpari from "@/assets/logo-fastpari.png";
import logoLinebet from "@/assets/logo-linebet.png";
import logoBetandyou from "@/assets/logo-betandyou.png";
import videoThumb from "@/assets/video-thumbnail.png";

interface RegisterPageProps {
  onBack: () => void;
  onNext: (registered: boolean) => void;
  
}

const PLATFORMS = [
  { name: "FastPari", logo: logoFastpari, link: "https://tli.sh/bCW", promo: "WOLF17", featured: true },
  { name: "WinWin", logo: logoWinwin, link: "https://tli.sh/bIh", promo: "WOLF17", featured: true },
  { name: "1XBET", logo: logo1xbet, link: "https://tli.sh/bjw", promo: "WOLF17", featured: false },
  { name: "LineBet", logo: logoLinebet, link: "https://tli.sh/bIb", promo: "WOLF17", featured: false },
  { name: "BET AND YOU", logo: logoBetandyou, link: "https://tli.sh/bS9", promo: "WOLF17", featured: true },
];

const RegisterPage = ({ onBack, onNext }: RegisterPageProps) => {
  const [showVerification, setShowVerification] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const { t, lang, dir } = useLanguage();

  const handleCopyPromo = async (promo: string, index: number) => {
    try {
      await navigator.clipboard.writeText(promo);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = promo;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-background relative flex flex-col" dir={dir}>
      <FloatingDollars />

      {/* Header */}
      <div className="relative z-10 flex justify-between items-center p-3 border-b border-border/30">
        <a
          href="https://t.me/+kYxeMVJTmBYzZGI0"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:text-primary/80 animate-[pulse_1.5s_ease-in-out_infinite] hover:scale-125 hover:rotate-12 transition-all duration-300 drop-shadow-[0_0_8px_hsla(36,100%,50%,0.6)]"
        >
          <Send size={22} />
        </a>
        <h1 className="text-primary font-orbitron font-bold text-lg text-glow flex items-center gap-2">
          {t("wolfBet")}
        </h1>
        <LanguageSwitcher />
      </div>

      <div className="flex-1 relative z-10 px-4 py-6 space-y-4 max-w-lg mx-auto w-full">
        {/* Video Placeholder */}
        <a
          href={dir === "rtl" ? "https://youtu.be/7wzb9rOLnCc" : "https://youtu.be/W4cnsC7cBdE"}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full aspect-video rounded-lg overflow-hidden border border-border relative group block"
        >
          <img src={videoThumb} alt="Tutorial" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/40 transition-colors">
            <div className="w-14 h-14 rounded-full bg-red-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg">
              <svg className="w-7 h-7 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        </a>

        {/* Instructions */}
        <div className="border border-primary rounded-lg p-3 glow-border">
          <p className="text-muted-foreground text-sm font-cairo text-center leading-relaxed">
            {t("registerInstructions")}
          </p>
        </div>

        <div className="border border-primary rounded-lg p-3 glow-border">
          <p className="text-muted-foreground text-sm font-cairo text-center">
            {t("registerUseLinks")}
          </p>
          <p className="text-muted-foreground text-sm font-cairo text-center mt-2">
            {t("registerDeposit")}
          </p>
        </div>

        {/* Platform Links with Promo Codes */}
        <div className="space-y-5">
          {PLATFORMS.map((platform, i) => (
            <div
              key={platform.name}
              className={`relative flex items-center gap-3 animate-fade-in ${
                platform.featured
                  ? "p-3 pt-6 rounded-2xl border-2 border-primary bg-gradient-to-br from-primary/15 via-accent/5 to-primary/10 shadow-[0_0_30px_hsl(var(--primary)/0.2),inset_0_1px_0_hsl(var(--primary)/0.15)]"
                  : "py-1"
              }`}
              style={{ animationDelay: `${i * 150}ms`, animationFillMode: "both" }}
            >
              {platform.featured && (
                <>
                  {/* Corner glow accents */}
                  <div className="absolute top-0 left-0 w-8 h-8 bg-primary/20 rounded-tl-2xl rounded-br-2xl blur-sm" />
                  <div className="absolute bottom-0 right-0 w-8 h-8 bg-accent/20 rounded-br-2xl rounded-tl-2xl blur-sm" />
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                    <span className="bg-gradient-to-r from-primary to-accent text-primary-foreground text-[10px] font-cairo font-bold px-3 py-1 rounded-full shadow-[0_2px_10px_hsl(var(--primary)/0.5)] border border-primary-foreground/10">
                      ⭐ {t("recommended")}
                    </span>
                    <span className="bg-gradient-to-r from-green-500 to-emerald-600 text-white text-[10px] font-cairo font-bold px-3 py-1 rounded-full shadow-[0_2px_10px_hsl(142_70%_40%/0.4)] border border-green-400/20">
                      🏆 {t("highWinRate")}
                    </span>
                  </div>
                </>
              )}

              <button
                onClick={() => handleCopyPromo(platform.promo, i)}
                className={`border rounded-lg px-3 py-2 text-center min-w-[90px] transition-all duration-300 relative active:scale-95 ${
                  platform.featured
                    ? "bg-card border-primary/60 hover:border-primary shadow-[0_0_10px_hsl(var(--primary)/0.1)]"
                    : "bg-muted border-primary/30 hover:border-primary/60"
                }`}
              >
                <p className="text-[10px] text-muted-foreground font-cairo">{t("promoCode")}</p>
                <p className="text-primary font-orbitron font-bold text-sm">{platform.promo}</p>
                {copiedIndex === i && (
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-cairo px-2 py-0.5 rounded animate-fade-in-up">
                    {t("copied")}
                  </span>
                )}
              </button>

              <a
                href={platform.link}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex-1 rounded-full h-12 flex items-center justify-between px-4 cursor-pointer transition-all duration-300 no-underline hover:scale-[1.03] active:scale-[0.97] ${
                  platform.featured
                    ? "bg-gradient-to-r from-primary via-primary/90 to-accent shadow-[0_4px_15px_hsl(var(--primary)/0.35)]"
                    : "bg-gradient-to-r from-secondary to-accent hover:shadow-md hover:shadow-accent/20"
                }`}
              >
                <span className="text-primary-foreground font-cairo text-sm animate-[bounce_1.5s_ease-in-out_infinite]">◀</span>
                <div className="flex items-center gap-2">
                  <img src={platform.logo} alt={platform.name} className={`rounded-full object-cover ${platform.featured ? "w-7 h-7 ring-2 ring-primary-foreground/30" : "w-6 h-6"}`} />
                  <span className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                    platform.featured ? "bg-primary-foreground text-primary shadow-sm" : "bg-accent text-accent-foreground"
                  }`}>
                    {platform.name}
                  </span>
                </div>
              </a>
              <span className="text-primary text-lg animate-[bounce_1.5s_ease-in-out_infinite]" style={{ animationDelay: "0.3s" }}>➜</span>
            </div>
          ))}
        </div>

        {/* Next Button */}
        <div className="flex justify-center">
          <button
            onClick={() => setShowVerification(true)}
            className="bg-gradient-to-r from-secondary to-primary text-primary-foreground font-cairo font-semibold px-8 py-2.5 rounded-full hover:opacity-90 transition-opacity"
          >
            {t("next")}
          </button>
        </div>

        {/* Footer */}
        <div className="border border-primary rounded-lg p-2 text-center">
          <p className="text-primary text-sm font-cairo">
            {t("footer")}
          </p>
        </div>

        {/* Verification Dialog */}
        {showVerification && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm px-4">
            <div className="border-2 border-primary rounded-xl p-6 bg-card glow-border-strong max-w-sm w-full animate-fade-in-up">
              <h3 className="text-primary font-cairo font-bold text-xl text-center mb-3 text-glow">
                {t("verifyTitle")}
              </h3>
              <p className="text-primary/80 font-cairo text-sm text-center mb-2">
                {t("verifyQuestion")}
              </p>
              <p className="text-muted-foreground font-cairo text-xs text-center mb-6">
                {t("verifyNote")}
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => {
                    setShowVerification(false);
                    onNext(true);
                  }}
                  className="bg-primary text-primary-foreground font-cairo font-semibold px-6 py-2 rounded-lg hover:opacity-90 transition-opacity"
                >
                  {t("yes")}
                </button>
                <button
                  onClick={() => setShowVerification(false)}
                  className="bg-muted text-muted-foreground font-cairo font-semibold px-6 py-2 rounded-lg hover:opacity-90 transition-opacity"
                >
                  {t("no")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegisterPage;
