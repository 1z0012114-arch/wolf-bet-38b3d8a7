import { useState } from "react";
import FloatingDollars from "@/components/FloatingDollars";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/i18n/LanguageContext";
import wolfLogo from "@/assets/wolf-logo-new.png";
import logo1xbet from "@/assets/logo-1xbet.png";
import logoWinwin from "@/assets/logo-winwin.png";
import logoFastpari from "@/assets/logo-fastpari.png";
import logoLinebet from "@/assets/logo-linebet.png";
import logoBetandyou from "@/assets/logo-betandyou.png";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface LoginPageProps {
  onLogin: (sessionToken: string, attemptsRemaining: number) => void;
  onRegister: () => void;
}

const PLATFORMS = [
  { value: "1xbet", label: "1XBET", logo: logo1xbet },
  { value: "winwin", label: "WinWin", logo: logoWinwin },
  { value: "fastpari", label: "FastPari", logo: logoFastpari },
  { value: "linebet", label: "LineBet", logo: logoLinebet },
  { value: "betandyou", label: "BET AND YOU", logo: logoBetandyou },
];

const LoginPage = ({ onLogin, onRegister }: LoginPageProps) => {
  const [platform, setPlatform] = useState<string>("");
  const [accountId, setAccountId] = useState("");
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [connectingPlatform, setConnectingPlatform] = useState<string | null>(null);
  const [showConnecting, setShowConnecting] = useState(false);
  const [verifyingAccount, setVerifyingAccount] = useState(false);
  const [verifyStep, setVerifyStep] = useState(0);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [usersOnline] = useState(1100 + Math.floor(Math.random() * 200));
  const { t, dir } = useLanguage();

  const verifySteps = dir === "rtl" 
    ? [
        "جاري التحقق من حسابك...",
        "جاري الاتصال بالسيرفر...",
        "جاري التأكد من ربط حسابك...",
        "جاري تحميل بيانات الحساب...",
        "جاري تفعيل المحاولات...",
      ]
    : [
        "Verifying your account...",
        "Connecting to server...",
        "Verifying account link...",
        "Loading account data...",
        "Activating attempts...",
      ];

  const handleSubmit = async () => {
    if (!platform || !accountId.trim() || isLoggingIn) return;

    setIsLoggingIn(true);
    setVerifyingAccount(true);
    setVerifyStep(0);

    const stepTimer1 = setTimeout(() => setVerifyStep(1), 1800);
    const stepTimer2 = setTimeout(() => setVerifyStep(2), 3500);
    const stepTimer3 = setTimeout(() => setVerifyStep(3), 5500);
    const stepTimer4 = setTimeout(() => setVerifyStep(4), 7500);

    try {
      const { data, error } = await supabase.functions.invoke("validate-login", {
        body: { platform, accountId: accountId.trim() },
      });

      // Ensure minimum display time for UX
      await new Promise(resolve => setTimeout(resolve, 9000));

      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearTimeout(stepTimer3);
      clearTimeout(stepTimer4);
      setVerifyingAccount(false);
      setVerifyStep(0);

      if (error || !data?.success) {
        const msg = data?.message || t("errorDefault");
        setErrorMessage(msg);
        setShowErrorPopup(true);
        return;
      }

      onLogin(data.sessionToken, data.attemptsRemaining);
    } catch {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearTimeout(stepTimer3);
      clearTimeout(stepTimer4);
      setVerifyingAccount(false);
      setVerifyStep(0);
      setErrorMessage(t("connectionError"));
      setShowErrorPopup(true);
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative flex flex-col" dir={dir}>
      <FloatingDollars />

      {/* Top bar */}
      <div className="relative z-10 flex justify-between items-center p-3 border-b border-border/30">
        <div className="bg-card/60 border border-primary/30 rounded-full px-3 py-1 text-[10px] font-cairo text-primary backdrop-blur-sm">
          🟢 {t("usersOnline")}: {usersOnline}
        </div>
        <LanguageSwitcher />
        <div className="bg-card/60 border border-primary/30 rounded-full px-3 py-1 text-[10px] font-orbitron text-primary/70 backdrop-blur-sm">
          {t("version")}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10 px-5 py-6 gap-5">
        
        {/* Wolf Logo */}
        <div className="relative">
          <div className="absolute inset-[-20px] rounded-full bg-[hsl(var(--primary)/0.08)] blur-2xl animate-wolf-breathe" />
          <img
            src={wolfLogo}
            alt="Wolf Bet"
            className="w-28 h-28 object-contain relative z-10 drop-shadow-[0_0_20px_hsl(var(--primary)/0.4)]"
          />
        </div>

        {/* Title */}
        <div className="text-center">
          <h1 className="font-orbitron font-bold text-xl text-primary" style={{ textShadow: "0 0 15px hsl(var(--primary) / 0.4)" }}>
            WOLF BET
          </h1>
          <p className="text-muted-foreground/60 font-cairo text-[10px] mt-0.5">
            {t("usersOnline")}: {usersOnline} 🟢
          </p>
        </div>

        {/* Platform Selection */}
        <div className="w-full max-w-sm">
          <p className="text-muted-foreground font-cairo text-xs text-center mb-2">{dir === "rtl" ? "اختر المنصة" : "Select Platform"}</p>
          <div className="grid grid-cols-2 gap-2">
            {PLATFORMS.map((p) => (
              <label
                key={p.value}
                className={`flex items-center gap-2 cursor-pointer transition-all duration-300 px-3 py-2.5 rounded-xl border ${
                  platform === p.value
                    ? "border-primary bg-primary/10 shadow-[0_0_12px_hsl(var(--primary)/0.15)]"
                    : "border-border/50 bg-card/40 hover:border-primary/40"
                }`}
              >
                <input
                  type="radio"
                  name="platform"
                  value={p.value}
                  checked={platform === p.value}
                  onChange={(e) => {
                    const val = e.target.value;
                    const label = PLATFORMS.find(pl => pl.value === val)?.label || "";
                    setConnectingPlatform(label);
                    setShowConnecting(true);
                    setTimeout(() => {
                      setPlatform(val);
                      setShowConnecting(false);
                      setConnectingPlatform(null);
                    }, 2500);
                  }}
                  className="hidden"
                />
                <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                  platform === p.value ? "border-primary" : "border-muted-foreground/40"
                }`}>
                  {platform === p.value && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
                </div>
                <img src={p.logo} alt={p.label} className="w-5 h-5 rounded-full object-cover" />
                <span className={`font-cairo text-sm ${platform === p.value ? "text-primary font-semibold" : "text-muted-foreground"}`}>{p.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Account ID Input */}
        <div className="w-full max-w-sm">
          <div className="border border-primary/40 rounded-xl overflow-hidden flex items-center bg-card/50 backdrop-blur-sm transition-all duration-300 focus-within:border-primary focus-within:shadow-[0_0_15px_hsl(var(--primary)/0.15)]">
            <div className="bg-primary/10 px-3 py-3">
              <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder={t("enterAccountId")}
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="flex-1 bg-transparent px-3 py-3 text-foreground placeholder:text-muted-foreground/40 outline-none font-cairo text-sm"
              dir={dir}
            />
          </div>
        </div>

        {/* Start Button */}
        <button
          onClick={handleSubmit}
          disabled={isLoggingIn}
          className="w-full max-w-sm bg-gradient-to-r from-primary to-accent text-primary-foreground font-cairo font-bold py-3 rounded-xl hover:opacity-90 transition-all duration-300 active:scale-[0.98] disabled:opacity-40 shadow-[0_4px_15px_hsl(var(--primary)/0.3)] text-sm"
        >
          {isLoggingIn ? t("verifying") : `🎰 ${t("startGame")}`}
        </button>

        <p className="text-muted-foreground/60 text-[11px] font-cairo">
          {t("attemptsNote")}
        </p>

        <button
          onClick={onRegister}
          className="text-primary/60 hover:text-primary text-xs font-cairo underline underline-offset-4 transition-colors"
        >
          {t("noAccount")}
        </button>
      </div>

      {/* Error Popup Dialog */}
      <Dialog open={showErrorPopup} onOpenChange={setShowErrorPopup}>
        <DialogContent className="border-2 border-destructive bg-card glow-border-strong max-w-sm text-center">
          <DialogHeader>
            <DialogTitle className="text-destructive font-cairo text-xl flex items-center justify-center gap-2">
              {t("errorTitle")}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground font-cairo text-sm leading-relaxed pt-2" dir={dir}>
              {errorMessage}
            </DialogDescription>
          </DialogHeader>
          <button
            onClick={() => setShowErrorPopup(false)}
            className="mt-2 bg-destructive text-destructive-foreground font-cairo font-semibold px-6 py-2 rounded-lg hover:opacity-90 transition-opacity"
          >
            {t("ok")}
          </button>
        </DialogContent>
      </Dialog>

      {/* Connecting Loading Popup - platform select */}
      {showConnecting && connectingPlatform && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-sm px-4">
          <div className="border-2 border-primary rounded-xl p-8 bg-card glow-border-strong max-w-xs w-full animate-fade-in-up text-center">
            <div className="w-12 h-12 mx-auto mb-4 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            <p className="text-primary font-cairo font-bold text-base text-glow">
              {t("connectingTo")} {connectingPlatform}...
            </p>
            <p className="text-muted-foreground font-cairo text-xs mt-2">{t("pleaseWait")}</p>
          </div>
        </div>
      )}

      {/* Verifying Account Popup - login submit */}
      {verifyingAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/85 backdrop-blur-sm px-4">
          <div className="border-2 border-primary rounded-xl p-8 bg-card glow-border-strong max-w-xs w-full animate-fade-in-up text-center">
            <div className="w-14 h-14 mx-auto mb-5 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            <p className="text-primary font-cairo font-bold text-base text-glow mb-4">
              {verifySteps[verifyStep]}
            </p>
            <div className="flex items-center justify-center gap-2 mb-2">
              {verifySteps.map((_, i) => (
                <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i <= verifyStep ? "w-8 bg-primary" : "w-4 bg-muted-foreground/30"}`} />
              ))}
            </div>
            <p className="text-muted-foreground font-cairo text-xs mt-3">{t("pleaseWait")}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
