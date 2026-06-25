import { Calendar, Trash2, ChevronDown, ChevronUp, DollarSign, PiggyBank, Eye, BarChart3, AlertCircle } from "lucide-react";
import { HistoryItem } from "../types";
import { useState } from "react";

interface DecisionHistoryProps {
  history: HistoryItem[];
  onClearHistory: () => void;
  onSelectHistoryItem: (item: HistoryItem) => void;
  onBack: () => void;
}

export default function DecisionHistory({
  history,
  onClearHistory,
  onSelectHistoryItem,
  onBack,
}: DecisionHistoryProps) {
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedItemId(expandedItemId === id ? null : id);
  };

  // Calculate high-fidelity stats
  const totalEvaluations = history.length;
  const yesCount = history.filter((h) => h.verdict.verdict === "YES").length;
  const noCount = history.filter((h) => h.verdict.verdict === "NO").length;
  const maybeCount = history.filter((h) => h.verdict.verdict === "MAYBE").length;

  // Total money saved is the sum of prices of items that received a "NO" verdict!
  const fundsSaved = history
    .filter((h) => h.verdict.verdict === "NO")
    .reduce((acc, h) => acc + h.item.price, 0);

  const averageScore =
    totalEvaluations > 0
      ? Math.round(history.reduce((acc, h) => acc + h.verdict.score, 0) / totalEvaluations)
      : 0;

  const formatDate = (timestamp: number) => {
    const d = new Date(timestamp);
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getBadgeStyle = (verdict: "YES" | "NO" | "MAYBE") => {
    switch (verdict) {
      case "YES":
        return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
      case "NO":
        return "bg-rose-500/15 text-rose-300 border-rose-500/30";
      default:
        return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in" id="decision-history-container">
      {/* Back Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onBack}
          className="text-sm font-medium text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          &larr; Back to Evaluation
        </button>
        {history.length > 0 && (
          <button
            onClick={() => {
              if (window.confirm("Are you sure you want to clear your entire decision history log? This cannot be undone.")) {
                onClearHistory();
              }
            }}
            className="text-xs text-red-400 hover:text-red-300 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-400" />
            Clear Log
          </button>
        )}
      </div>

      {/* Decorative Title */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold text-white tracking-tight">
          Your Decision History Log
        </h1>
        <p className="text-slate-400 font-sans text-sm mt-1">
          A persistent archive of your purchase trials. Look back to measure your financial discipline.
        </p>
      </div>

      {history.length === 0 ? (
        /* Empty State */
        <div className="bg-white/5 border border-white/10 rounded-3xl p-12 text-center max-w-lg mx-auto shadow-2xl backdrop-blur-xl">
          <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mx-auto text-indigo-400 mb-4 border border-white/5">
            <PiggyBank className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg font-bold text-white mb-1">
            No Evaluations on Record
          </h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto leading-relaxed mb-6">
            You haven't run any items through the financial trial yet. Run your first item and start tracking your purchasing trends.
          </p>
          <button
            onClick={onBack}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-bold py-2.5 px-5 rounded-xl text-sm transition-all shadow-lg shadow-indigo-600/30 cursor-pointer"
          >
            Submit an Item
          </button>
        </div>
      ) : (
        /* Log Active Content */
        <div className="space-y-8 relative z-10">
          {/* Stats Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Total items */}
            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl shadow-2xl flex items-center gap-4 backdrop-blur-xl">
              <div className="p-2.5 bg-white/5 border border-white/5 rounded-xl text-slate-300 shrink-0">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                  Evaluated
                </span>
                <span className="text-xl font-display font-extrabold text-white">
                  {totalEvaluations} items
                </span>
              </div>
            </div>

            {/* Funds Avoided (NO Verdicts) */}
            <div className="bg-gradient-to-br from-emerald-500/10 to-indigo-500/10 border border-emerald-500/20 text-white p-5 rounded-2xl shadow-2xl flex items-center gap-4 md:col-span-2 overflow-hidden relative backdrop-blur-xl">
              <div className="absolute right-0 top-0 opacity-[0.03] pointer-events-none">
                <PiggyBank className="w-24 h-24 -mr-4 -mt-4 text-white" />
              </div>
              <div className="p-2.5 bg-white/5 border border-white/5 rounded-xl text-emerald-400 shrink-0 relative z-10">
                <PiggyBank className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="relative z-10">
                <span className="block text-[10px] text-emerald-200 uppercase tracking-widest font-bold">
                  Impulse Costs Avoided
                </span>
                <span className="text-2xl font-display font-black text-emerald-400">
                  ${fundsSaved.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Average Sanity Score */}
            <div className="bg-white/5 border border-white/10 p-5 rounded-2xl shadow-2xl flex items-center gap-4 backdrop-blur-xl">
              <div className="p-2.5 bg-white/5 border border-white/5 rounded-xl text-slate-300 shrink-0">
                <AlertCircle className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                  Avg Sanity
                </span>
                <span className="text-xl font-display font-extrabold text-white">
                  {averageScore}%
                </span>
              </div>
            </div>
          </div>

          {/* List of past decisions */}
          <div className="bg-white/5 border border-white/10 rounded-3xl shadow-2xl overflow-hidden divide-y divide-white/5 backdrop-blur-xl">
            {history.map((h) => {
              const isExpanded = expandedItemId === h.id;
              return (
                <div key={h.id} className="transition-colors hover:bg-white/[0.02]">
                  {/* Summary row */}
                  <div
                    onClick={() => toggleExpand(h.id)}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer select-none"
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-2 bg-white/5 border border-white/5 text-slate-400 rounded-xl shrink-0 mt-0.5">
                        <Calendar className="w-4 h-4 text-indigo-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-display text-base font-bold text-white">
                            {h.item.name}
                          </h3>
                          <span className="text-xs text-slate-500 font-mono font-medium">
                            {formatDate(h.timestamp)}
                          </span>
                        </div>
                        <p className="text-indigo-400 text-xs font-mono font-bold mt-0.5">
                          Cost: ${h.item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase border ${getBadgeStyle(h.verdict.verdict)}`}>
                        {h.verdict.verdict} ({h.verdict.score}%)
                      </span>
                      <div className="text-slate-500">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>

                  {/* Expanded detail section */}
                  {isExpanded && (
                    <div className="px-5 pb-5 pt-1 bg-white/[0.01] border-t border-white/5 space-y-4">
                      {/* Reason and Synopsis */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                          <span className="block text-[10px] text-indigo-400 uppercase tracking-widest font-bold mb-1">
                            Your Original Intention
                          </span>
                          <p className="text-xs text-slate-300 leading-relaxed italic">
                            "{h.item.reason}"
                          </p>
                        </div>
                        <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                          <span className="block text-[10px] text-indigo-400 uppercase tracking-widest font-bold mb-1">
                            The Advisor's Verdict
                          </span>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {h.verdict.summary}
                          </p>
                        </div>
                      </div>

                      {/* Alternatives / Actions footer */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/5 text-xs">
                        <div className="text-slate-300">
                          <span className="font-bold text-indigo-400">Alternative Idea:</span> {h.verdict.alternatives}
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectHistoryItem(h);
                          }}
                          className="flex items-center gap-1 text-xs text-white font-bold shrink-0 cursor-pointer bg-indigo-600 hover:bg-indigo-500 px-3.5 py-1.5 rounded-lg transition-all shadow-lg shadow-indigo-600/20"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          View Full Audit Case
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
