import { Search } from "lucide-react";

interface ManualInputProps {
  team1: string;
  team2: string;
  setTeam1: (v: string) => void;
  setTeam2: (v: string) => void;
  loading: boolean;
  onAnalyze: () => void;
  error: string;
  isAr: boolean;
}

const ManualInput = ({ team1, team2, setTeam1, setTeam2, loading, onAnalyze, error, isAr }: ManualInputProps) => (
  <div className="space-y-3">
    <div className="flex gap-3 items-center">
      <div className="flex-1">
        <label className="text-xs text-muted-foreground font-cairo mb-1 block">
          {isAr ? "الفريق الأول" : "Team 1"}
        </label>
        <input
          value={team1}
          onChange={(e) => setTeam1(e.target.value)}
          placeholder={isAr ? "مثال: الأهلي" : "e.g. Al Ahly"}
          className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm font-cairo text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/60 transition-colors"
        />
      </div>
      <span className="text-primary font-orbitron font-bold text-sm mt-5">VS</span>
      <div className="flex-1">
        <label className="text-xs text-muted-foreground font-cairo mb-1 block">
          {isAr ? "الفريق الثاني" : "Team 2"}
        </label>
        <input
          value={team2}
          onChange={(e) => setTeam2(e.target.value)}
          placeholder={isAr ? "مثال: الزمالك" : "e.g. Zamalek"}
          className="w-full bg-card border border-border rounded-xl px-3 py-2.5 text-sm font-cairo text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/60 transition-colors"
        />
      </div>
    </div>

    <button
      onClick={onAnalyze}
      disabled={loading}
      className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-cairo font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-60 transition-all active:scale-[0.98]"
    >
      {loading ? (
        <>
          <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
          {isAr ? "جاري التحليل..." : "Analyzing..."}
        </>
      ) : (
        <>
          <Search className="w-4 h-4" />
          {isAr ? "تحليل المباراة" : "Analyze Match"}
        </>
      )}
    </button>

    {error && (
      <div className="text-destructive text-xs font-cairo text-center bg-destructive/10 rounded-lg p-2">
        {error}
      </div>
    )}
  </div>
);

export default ManualInput;
