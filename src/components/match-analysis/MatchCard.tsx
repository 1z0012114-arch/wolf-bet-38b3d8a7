import { Zap } from "lucide-react";

interface Fixture {
  id: number;
  date: string;
  status: string;
  statusLong: string;
  league: { id: number; name: string; country: string; logo: string; flag: string };
  home: { id: number; name: string; logo: string };
  away: { id: number; name: string; logo: string };
  goals: { home: number | null; away: number | null };
}

interface MatchCardProps {
  fixture: Fixture;
  isAr: boolean;
  onAnalyze: (home: string, away: string) => void;
}

const MatchCard = ({ fixture, isAr, onAnalyze }: MatchCardProps) => {
  const matchTime = new Date(fixture.date).toLocaleTimeString(isAr ? "ar-EG" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const isLive = ["1H", "2H", "HT", "ET", "P", "LIVE"].includes(fixture.status);
  const isFinished = ["FT", "AET", "PEN"].includes(fixture.status);

  return (
    <div className="bg-card border border-border rounded-xl p-3 hover:border-primary/40 transition-colors">
      {/* League */}
      <div className="flex items-center gap-1.5 mb-2">
        {fixture.league.logo && (
          <img src={fixture.league.logo} alt="" className="w-4 h-4 object-contain" />
        )}
        <span className="text-[10px] text-muted-foreground font-cairo truncate">
          {fixture.league.name} • {fixture.league.country}
        </span>
        {isLive && (
          <span className="ml-auto text-[9px] bg-red-500/20 text-red-400 px-1.5 py-0.5 rounded-full font-bold animate-pulse">
            LIVE
          </span>
        )}
        {isFinished && (
          <span className="ml-auto text-[9px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">
            FT
          </span>
        )}
        {!isLive && !isFinished && (
          <span className="ml-auto text-[10px] text-primary font-orbitron font-bold">{matchTime}</span>
        )}
      </div>

      {/* Teams */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <img src={fixture.home.logo} alt="" className="w-7 h-7 object-contain shrink-0" />
          <span className="text-xs font-cairo font-semibold text-foreground truncate">{fixture.home.name}</span>
        </div>
        
        <div className="text-center shrink-0 px-2">
          {(isLive || isFinished) && fixture.goals.home !== null ? (
            <span className="font-orbitron font-bold text-sm text-primary">
              {fixture.goals.home} - {fixture.goals.away}
            </span>
          ) : (
            <span className="text-muted-foreground text-[10px] font-cairo">VS</span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
          <span className="text-xs font-cairo font-semibold text-foreground truncate text-right">{fixture.away.name}</span>
          <img src={fixture.away.logo} alt="" className="w-7 h-7 object-contain shrink-0" />
        </div>
      </div>

      {/* Analyze Button */}
      <button
        onClick={() => onAnalyze(fixture.home.name, fixture.away.name)}
        className="w-full mt-2.5 py-1.5 rounded-lg bg-primary/10 border border-primary/30 text-primary font-cairo font-bold text-[11px] flex items-center justify-center gap-1.5 hover:bg-primary/20 transition-colors active:scale-[0.98]"
      >
        <Zap className="w-3.5 h-3.5" />
        {isAr ? "تحليل ذكي" : "AI Analysis"}
      </button>
    </div>
  );
};

export default MatchCard;
export type { Fixture };
