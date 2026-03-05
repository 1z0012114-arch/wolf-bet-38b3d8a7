import { useState } from "react";
import FloatingDollars from "@/components/FloatingDollars";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/i18n/LanguageContext";
import wolfLogo from "@/assets/wolf-logo-new.png";

interface PromoCodeModalProps {
  onConfirm: (registered: boolean) => void;
}

const PromoCodeModal = ({ onConfirm }: PromoCodeModalProps) => {
  const [copied, setCopied] = useState(false);
  const { t, dir } = useLanguage();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText("WOLF17");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textArea = document.createElement("textarea");
      textArea.value = "WOLF17";
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-background relative flex flex-col" dir={dir}>
      <FloatingDollars />

      {/* Top bar */}
      <div className="relative z-10 flex justify-between items-center p-3 border-b border-border/30">
        <div className="bg-card/60 border border-primary/30 rounded-full px-3 py-1 text-[10px] font-cairo text-primary backdrop-blur-sm">
          🟢 {t("usersOnline")}: {1100 + Math.floor(Math.random() * 200)}
        </div>
        <LanguageSwitcher />
        <div className="bg-card/60 border border-primary/30 rounded-full px-3 py-1 text-[10px] font-orbitron text-primary/70 backdrop-blur-sm">
          {t("version")}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10 px-5 py-8 gap-6">
        
        {/* Wolf Logo */}
        <div className="relative">
          <div className="absolute inset-[-15px] rounded-full bg-[hsl(var(--primary)/0.08)] blur-2xl animate-wolf-breathe" />
          <img
            src={wolfLogo}
            alt="Wolf Bet"
            className="w-20 h-20 object-contain relative z-10 drop-shadow-[0_0_15px_hsl(var(--primary)/0.4)]"
          />
        </div>

        {/* Title */}
        <h2 className="text-primary font-orbitron font-bold text-lg" style={{ textShadow: "0 0 12px hsl(var(--primary) / 0.4)" }}>
          {t("activatePlatform")}
        </h2>

        {/* Promo Card */}
        <div className="w-full max-w-sm rounded-2xl border border-primary/30 bg-card/60 backdrop-blur-sm p-5 space-y-4">
          
          {/* Promo Code */}
          <div className="text-center space-y-2">
            <p className="text-muted-foreground/70 font-cairo text-xs">{t("yourPromoCode")}</p>
            <button
              onClick={handleCopy}
              className="relative bg-gradient-to-r from-primary to-accent text-primary-foreground px-6 py-2 rounded-xl font-orbitron font-bold text-base hover:opacity-90 transition-all active:scale-95 shadow-[0_4px_15px_hsl(var(--primary)/0.3)]"
            >
              WOLF17
              {copied && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-card border border-primary text-primary text-[10px] font-cairo px-2 py-0.5 rounded-full whitespace-nowrap animate-fade-in-up shadow-md">
                  ✓ {t("copied")}
                </span>
              )}
            </button>
            <p className="text-muted-foreground/50 font-cairo text-[10px]">{dir === "rtl" ? "اضغط للنسخ" : "Tap to copy"}</p>
          </div>

          {/* Instructions */}
          <div className="space-y-2">
            <div className="flex items-start gap-2 bg-muted/30 rounded-xl px-3 py-2.5">
              <span className="text-primary text-sm mt-0.5">🎁</span>
              <p className="text-muted-foreground font-cairo text-xs leading-relaxed">
                {t("linkPromo")}
              </p>
            </div>
            <div className="flex items-start gap-2 bg-muted/30 rounded-xl px-3 py-2.5">
              <span className="text-primary text-sm mt-0.5">💰</span>
              <p className="text-muted-foreground font-cairo text-xs leading-relaxed">
                {t("depositNote")}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full max-w-sm space-y-3">
          <button
            onClick={() => onConfirm(true)}
            className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground font-cairo font-bold py-3 rounded-xl hover:opacity-90 transition-all active:scale-[0.98] shadow-[0_4px_15px_hsl(var(--primary)/0.3)] text-sm"
          >
            ✅ {t("registeredWithPromo")}
          </button>
          <button
            onClick={() => onConfirm(false)}
            className="w-full border border-destructive/30 bg-destructive/5 text-destructive font-cairo font-semibold py-2.5 rounded-xl hover:bg-destructive/10 transition-all text-xs"
          >
            ⚠️ {t("notRegisteredWithPromo")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PromoCodeModal;
