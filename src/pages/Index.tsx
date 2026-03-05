import { useState, useCallback, useEffect } from "react";
import SplashScreen from "@/components/SplashScreen";
import LoginPage from "@/components/LoginPage";
import RegisterPage from "@/components/RegisterPage";
import PromoCodeModal from "@/components/PromoCodeModal";
import GamePage from "@/components/GamePage";
import CrashPage from "@/components/CrashPage";
import GemsPage from "@/components/GemsPage";
import MundialPage from "@/components/MundialPage";
import KamikazePage from "@/components/KamikazePage";
import SwampLandPage from "@/components/SwampLandPage";
import ThimblesPage from "@/components/ThimblesPage";

import MatchAnalysisPage from "@/components/MatchAnalysisPage";
import LivePredictionPage from "@/components/LivePredictionPage";
import GameSelector from "@/components/GameSelector";
import { supabase } from "@/integrations/supabase/client";

type Screen = "splash" | "login" | "register" | "promo" | "selector" | "game" | "crash" | "gems" | "mundial" | "kamikaze" | "swampland" | "thimbles" | "matchanalysis" | "liveprediction";

const Index = () => {
  const [screen, setScreen] = useState<Screen>("register");
  const [attempts, setAttempts] = useState(10);
  const [sessionToken, setSessionToken] = useState<string | null>(null);

  useEffect(() => {
    const token = sessionStorage.getItem("wolf_session");
    if (token && /^[a-f0-9]{64}$/i.test(token)) {
      supabase.functions.invoke("validate-login", {
        body: { action: "validate-session", sessionToken: token },
      }).then(({ data }) => {
        if (data?.valid) {
          setSessionToken(token);
          setAttempts(data.attemptsRemaining);
          setScreen("selector");
        } else {
          sessionStorage.removeItem("wolf_session");
        }
      });
    }
  }, []);

  const handleSplashComplete = useCallback(() => {
    setScreen("login");
  }, []);

  const handleLogin = useCallback((token: string, attemptsRemaining: number) => {
    setSessionToken(token);
    setAttempts(attemptsRemaining);
    sessionStorage.setItem("wolf_session", token);
    sessionStorage.setItem("wolf_login_time", Date.now().toString());
    setScreen("selector");
  }, []);

  const handleLogout = useCallback(() => {
    sessionStorage.removeItem("wolf_session");
    sessionStorage.removeItem("wolf_login_time");
    setSessionToken(null);
    setScreen("login");
  }, []);

  if (screen === "splash") {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  if (screen === "register") {
    return (
      <RegisterPage
        onBack={() => setScreen("login")}
        
        onNext={(registered) => {
          if (registered) {
            setScreen("promo");
          }
        }}
      />
    );
  }

  if (screen === "promo") {
    return (
      <PromoCodeModal
        onConfirm={(registered) => {
          if (registered) {
            setScreen("login");
          } else {
            setScreen("register");
          }
        }}
      />
    );
  }


  if (screen === "selector" && sessionToken) {
    return (
      <GameSelector
        onSelectApple={() => setScreen("game")}
        onSelectCrash={() => setScreen("crash")}
        onSelectGems={() => setScreen("gems")}
        onSelectMundial={() => setScreen("mundial")}
        onSelectKamikaze={() => setScreen("kamikaze")}
        onSelectSwampLand={() => setScreen("swampland")}
        onSelectThimbles={() => setScreen("thimbles")}
        
        onSelectMatchAnalysis={() => setScreen("matchanalysis")}
        onSelectLivePrediction={() => setScreen("liveprediction")}
        onLogout={handleLogout}
      />
    );
  }

  if (screen === "matchanalysis") {
    return <MatchAnalysisPage onBack={() => sessionToken ? setScreen("selector") : setScreen("register")} />;
  }

  if (screen === "liveprediction") {
    return <LivePredictionPage onBack={() => sessionToken ? setScreen("selector") : setScreen("register")} />;
  }


  if (screen === "thimbles" && sessionToken) {
    return <ThimblesPage onBack={() => setScreen("selector")} attempts={attempts} onAttemptsChange={setAttempts} sessionToken={sessionToken} />;
  }

  if (screen === "swampland" && sessionToken) {
    return <SwampLandPage onBack={() => setScreen("selector")} attempts={attempts} onAttemptsChange={setAttempts} sessionToken={sessionToken} />;
  }

  if (screen === "kamikaze" && sessionToken) {
    return <KamikazePage onBack={() => setScreen("selector")} attempts={attempts} onAttemptsChange={setAttempts} sessionToken={sessionToken} />;
  }

  if (screen === "mundial" && sessionToken) {
    return <MundialPage onBack={() => setScreen("selector")} attempts={attempts} onAttemptsChange={setAttempts} sessionToken={sessionToken} />;
  }

  if (screen === "gems" && sessionToken) {
    return <GemsPage onBack={() => setScreen("selector")} attempts={attempts} onAttemptsChange={setAttempts} sessionToken={sessionToken} />;
  }

  if (screen === "crash" && sessionToken) {
    return <CrashPage onBack={() => setScreen("selector")} />;
  }

  if (screen === "game" && sessionToken) {
    return <GamePage attempts={attempts} onAttemptsChange={setAttempts} sessionToken={sessionToken} onBack={() => setScreen("selector")} />;
  }

  return (
    <LoginPage
      onLogin={handleLogin}
      onRegister={() => setScreen("register")}
    />
  );
};

export default Index;
