import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Search, Calendar, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import MatchCard, { type Fixture } from "./MatchCard";

interface TodayMatchesProps {
  isAr: boolean;
  onAnalyze: (home: string, away: string) => void;
}

const TodayMatches = ({ isAr, onAnalyze }: TodayMatchesProps) => {
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [dateOffset, setDateOffset] = useState(0); // 0=today, 1=tomorrow, etc.

  const getDate = (offset: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().split("T")[0];
  };

  const fetchFixtures = async () => {
    setLoading(true);
    setError("");
    try {
      const { data, error: fnErr } = await supabase.functions.invoke("football-fixtures", {
        body: { action: "fixtures", date: getDate(dateOffset) },
      });
      if (fnErr) throw fnErr;
      if (data?.error) throw new Error(data.error);
      setFixtures(data?.fixtures || []);
    } catch (e: any) {
      setError(e.message || (isAr ? "فشل تحميل المباريات" : "Failed to load matches"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFixtures();
  }, [dateOffset]);

  const filtered = search
    ? fixtures.filter(
        (f) =>
          f.home.name.toLowerCase().includes(search.toLowerCase()) ||
          f.away.name.toLowerCase().includes(search.toLowerCase()) ||
          f.league.name.toLowerCase().includes(search.toLowerCase())
      )
    : fixtures;

  // Group by league
  const grouped = filtered.reduce((acc, f) => {
    const key = `${f.league.id}-${f.league.name}`;
    if (!acc[key]) acc[key] = { league: f.league, matches: [] };
    acc[key].matches.push(f);
    return acc;
  }, {} as Record<string, { league: Fixture["league"]; matches: Fixture[] }>);

  const dateButtons = [
    { offset: 0, label: isAr ? "اليوم" : "Today" },
    { offset: 1, label: isAr ? "غداً" : "Tomorrow" },
    { offset: 2, label: isAr ? "بعد غد" : "Day After" },
  ];

  return (
    <div className="space-y-3">
      {/* Date Selector */}
      <div className="flex gap-2">
        {dateButtons.map((d) => (
          <button
            key={d.offset}
            onClick={() => setDateOffset(d.offset)}
            className={`flex-1 py-2 rounded-xl font-cairo text-xs font-bold transition-colors flex items-center justify-center gap-1 ${
              dateOffset === d.offset
                ? "bg-primary text-primary-foreground"
                : "bg-card border border-border text-muted-foreground hover:border-primary/40"
            }`}
          >
            <Calendar className="w-3 h-3" />
            {d.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={isAr ? "ابحث عن فريق أو دوري..." : "Search team or league..."}
          className="w-full bg-card border border-border rounded-xl pl-9 pr-3 py-2.5 text-sm font-cairo text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/60 transition-colors"
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-10 gap-2">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
          <span className="text-muted-foreground font-cairo text-xs">
            {isAr ? "جاري تحميل المباريات..." : "Loading matches..."}
          </span>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="flex flex-col items-center gap-2 py-6">
          <AlertCircle className="w-6 h-6 text-destructive" />
          <p className="text-destructive text-xs font-cairo text-center">{error}</p>
          <button
            onClick={fetchFixtures}
            className="flex items-center gap-1 text-primary text-xs font-cairo hover:underline"
          >
            <RefreshCw className="w-3 h-3" />
            {isAr ? "إعادة المحاولة" : "Retry"}
          </button>
        </div>
      )}

      {/* No Results */}
      {!loading && !error && filtered.length === 0 && (
        <div className="text-center py-8">
          <p className="text-muted-foreground font-cairo text-sm">
            {isAr ? "لا توجد مباريات في هذا اليوم" : "No matches found for this day"}
          </p>
        </div>
      )}

      {/* Fixtures grouped by league */}
      {!loading && !error && Object.values(grouped).map(({ league, matches }) => (
        <div key={league.id} className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            {league.flag && <img src={league.flag} alt="" className="w-4 h-3 object-contain" />}
            {league.logo && <img src={league.logo} alt="" className="w-4 h-4 object-contain" />}
            <span className="text-[11px] font-cairo font-bold text-foreground">{league.name}</span>
            <span className="text-[10px] text-muted-foreground font-cairo">({matches.length})</span>
          </div>
          {matches.map((f) => (
            <MatchCard key={f.id} fixture={f} isAr={isAr} onAnalyze={onAnalyze} />
          ))}
        </div>
      ))}

      {/* Match count */}
      {!loading && !error && filtered.length > 0 && (
        <p className="text-center text-muted-foreground/50 font-cairo text-[10px]">
          {isAr ? `${filtered.length} مباراة` : `${filtered.length} matches`}
        </p>
      )}
    </div>
  );
};

export default TodayMatches;
