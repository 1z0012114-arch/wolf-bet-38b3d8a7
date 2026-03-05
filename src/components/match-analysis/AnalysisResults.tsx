import { TrendingUp, Shield, Target, Zap, AlertTriangle } from "lucide-react";

interface Suggestion {
  type: string;
  pick: string;
  confidence: number;
  reason: string;
}

interface Analysis {
  summary: string;
  matchTrend: string;
  expectedGoals: string;
  bothTeamsScore: string;
  tacticalRead: string;
  team1Form: string;
  team2Form: string;
  headToHead: string;
  suggestions: Suggestion[];
}

interface AnalysisResultsProps {
  analysis: Analysis;
  team1: string;
  team2: string;
  isAr: boolean;
}

const getConfidenceColor = (c: number) => {
  if (c >= 75) return "text-green-400 border-green-500/50 bg-green-500/10";
  if (c >= 55) return "text-yellow-400 border-yellow-500/50 bg-yellow-500/10";
  return "text-red-400 border-red-500/50 bg-red-500/10";
};

const getConfidenceBar = (c: number) => {
  if (c >= 75) return "bg-green-500";
  if (c >= 55) return "bg-yellow-500";
  return "bg-red-500";
};

const AnalysisResults = ({ analysis, team1, team2, isAr }: AnalysisResultsProps) => (
  <div className="w-full space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
    {/* Summary */}
    <div className="bg-card border border-border rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <TrendingUp className="w-4 h-4 text-primary" />
        <h2 className="font-cairo font-bold text-sm text-foreground">
          {isAr ? "📊 ملخص التحليل" : "📊 Analysis Summary"}
        </h2>
      </div>
      <p className="text-muted-foreground font-cairo text-xs leading-relaxed">{analysis.summary}</p>
    </div>

    {/* Stats Grid */}
    <div className="grid grid-cols-3 gap-2">
      <div className="bg-card border border-border rounded-xl p-3 text-center">
        <span className="text-[10px] text-muted-foreground font-cairo block mb-1">
          {isAr ? "اتجاه المباراة" : "Match Trend"}
        </span>
        <span className="text-primary font-cairo font-bold text-xs">{analysis.matchTrend}</span>
      </div>
      <div className="bg-card border border-border rounded-xl p-3 text-center">
        <span className="text-[10px] text-muted-foreground font-cairo block mb-1">
          {isAr ? "أهداف متوقعة" : "Expected Goals"}
        </span>
        <span className="text-primary font-orbitron font-bold text-sm">{analysis.expectedGoals}</span>
      </div>
      <div className="bg-card border border-border rounded-xl p-3 text-center">
        <span className="text-[10px] text-muted-foreground font-cairo block mb-1">
          {isAr ? "كلا الفريقين يسجل" : "BTTS"}
        </span>
        <span className="text-primary font-cairo font-bold text-xs">{analysis.bothTeamsScore}</span>
      </div>
    </div>

    {/* Head to Head */}
    <div className="bg-card border border-border rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <Shield className="w-4 h-4 text-primary" />
        <h2 className="font-cairo font-bold text-sm text-foreground">
          {isAr ? "المواجهات المباشرة" : "Head to Head"}
        </h2>
      </div>
      <p className="text-muted-foreground font-cairo text-xs leading-relaxed">{analysis.headToHead}</p>
    </div>

    {/* Team Forms */}
    <div className="grid grid-cols-2 gap-2">
      <div className="bg-card border border-border rounded-xl p-3">
        <span className="text-[10px] text-primary font-cairo font-bold block mb-1">{team1}</span>
        <p className="text-muted-foreground font-cairo text-[10px] leading-relaxed">{analysis.team1Form}</p>
      </div>
      <div className="bg-card border border-border rounded-xl p-3">
        <span className="text-[10px] text-primary font-cairo font-bold block mb-1">{team2}</span>
        <p className="text-muted-foreground font-cairo text-[10px] leading-relaxed">{analysis.team2Form}</p>
      </div>
    </div>

    {/* Tactical */}
    <div className="bg-card border border-border rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <Target className="w-4 h-4 text-primary" />
        <h2 className="font-cairo font-bold text-sm text-foreground">
          {isAr ? "القراءة التكتيكية" : "Tactical Read"}
        </h2>
      </div>
      <p className="text-muted-foreground font-cairo text-xs leading-relaxed">{analysis.tacticalRead}</p>
    </div>

    {/* Suggestions */}
    <div className="bg-card border border-primary/30 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <Zap className="w-4 h-4 text-primary" />
        <h2 className="font-cairo font-bold text-sm text-foreground">
          {isAr ? "🎯 اقتراحات الرهانات" : "🎯 Betting Suggestions"}
        </h2>
      </div>
      <div className="space-y-2.5">
        {analysis.suggestions?.map((s, i) => (
          <div key={i} className={`border rounded-xl p-3 ${getConfidenceColor(s.confidence)}`}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-cairo font-bold text-xs">{s.type}</span>
              <span className="font-orbitron text-xs font-bold">{s.confidence}%</span>
            </div>
            <div className="w-full bg-border/30 rounded-full h-1.5 mb-2">
              <div
                className={`h-1.5 rounded-full transition-all duration-700 ${getConfidenceBar(s.confidence)}`}
                style={{ width: `${s.confidence}%` }}
              />
            </div>
            <p className="font-cairo text-[11px] font-semibold mb-0.5">{s.pick}</p>
            <p className="font-cairo text-[10px] opacity-70">{s.reason}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Disclaimer */}
    <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/30 rounded-xl p-3">
      <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
      <p className="text-destructive font-cairo text-[10px] leading-relaxed">
        {isAr
          ? "⚠️ جميع التحليلات مبنية على بيانات وإحصائيات، ولا يوجد ضمان ربح 100%. العب بمسؤولية."
          : "⚠️ All analyses are based on data and statistics. There is no guarantee of 100% profit. Play responsibly."}
      </p>
    </div>
  </div>
);

export default AnalysisResults;
export type { Analysis, Suggestion };
