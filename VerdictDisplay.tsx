import { Check, X, AlertTriangle, RotateCcw, Share2, DollarSign, Clock, HelpCircle, FileText } from "lucide-react";
import { Item, Answer, Verdict } from "../types";
import { useState } from "react";

interface VerdictDisplayProps {
  item: Item;
  answers: Answer[];
  verdict: Verdict;
  onReset: () => void;
  onViewHistory?: () => void;
}

export default function VerdictDisplay({
  item,
  answers,
  verdict,
  onReset,
  onViewHistory,
}: VerdictDisplayProps) {
  const { verdict: decision, score, summary, reasons, financialImpact, alternatives } = verdict;
  const [copied, setCopied] = useState(false);

  // SVG parameters for radial progress
  const radius = 45;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Determine styles based on decision
  const getVerdictDetails = (type: "YES" | "NO" | "MAYBE") => {
    switch (type) {
      case "YES":
        return {
          icon: <Check className="w-8 h-8 text-emerald-400" />,
          bgColor: "bg-emerald-500/10 border-emerald-500/20 text-emerald-100",
          textColor: "text-emerald-100",
          accentColor: "text-emerald-400",
          ringColor: "stroke-emerald-400",
          badgeBg: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30",
          title: "Approved to Buy",
          stamp: "APPROVED",
          stampColor: "border-emerald-500/30 text-emerald-400/20",
        };
      case "NO":
        return {
          icon: <X className="w-8 h-8 text-rose-400" />,
          bgColor: "bg-rose-500/10 border-rose-500/20 text-rose-100",
          textColor: "text-rose-100",
          accentColor: "text-rose-400",
          ringColor: "stroke-rose-400",
          badgeBg: "bg-rose-500/20 text-rose-300 border border-rose-500/30",
          title: "Do Not Purchase",
          stamp: "DENIED",
          stampColor: "border-rose-500/30 text-rose-400/20",
        };
      default:
        return {
          icon: <AlertTriangle className="w-8 h-8 text-amber-400" />,
          bgColor: "bg-amber-500/10 border-amber-500/20 text-amber-100",
          textColor: "text-amber-100",
          accentColor: "text-amber-400",
          ringColor: "stroke-amber-400",
          badgeBg: "bg-amber-500/20 text-amber-300 border border-amber-500/30",
          title: "Proceed with Caution",
          stamp: "CONDITIONAL",
          stampColor: "border-amber-500/30 text-amber-400/20",
        };
    }
  };

  const d = getVerdictDetails(decision);

  const handleCopyShare = () => {
    const textToCopy = `Should I Buy It? Evaluation Summary
Item: ${item.name} ($${item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })})
Verdict: ${decision} (${score}% Sanity Score)
Rationale: ${summary}
Alternative suggestion: ${alternatives}`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto" id="verdict-display-container">
      {/* Editorial Verdict Header Banner */}
      <div className={`border rounded-3xl p-6 md:p-8 mb-8 relative overflow-hidden ${d.bgColor} backdrop-blur-xl`}>
        {/* Editorial Stamp */}
        <div className={`absolute right-4 md:right-8 -bottom-2 font-display text-4xl md:text-5xl font-black border-4 px-4 py-1 rounded-xl rotate-[-12deg] tracking-wider pointer-events-none uppercase ${d.stampColor}`}>
          {d.stamp}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start md:items-center gap-4">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10 shrink-0">
              {d.icon}
            </div>
            <div>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-1.5 ${d.badgeBg}`}>
                Verdict: {decision}
              </span>
              <h1 className="font-display text-3xl font-extrabold text-white">
                {d.title}
              </h1>
              <p className="text-slate-400 font-sans text-sm mt-1">
                For your prospective purchase of <span className="font-semibold text-white">{item.name}</span> (${item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })})
              </p>
            </div>
          </div>

          {/* Radial Financial Sanity Gauge */}
          <div className="flex items-center gap-3 bg-white/5 p-3.5 rounded-2xl border border-white/10 self-start md:self-auto shrink-0 shadow-lg">
            <div className="relative w-20 h-20">
              <svg className="w-full h-full transform -rotate-90">
                {/* Background circle */}
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  className="stroke-white/5 fill-none"
                  strokeWidth={strokeWidth}
                />
                {/* Score arc */}
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  className={`fill-none ${d.ringColor} transition-all duration-1000 ease-out`}
                  strokeWidth={strokeWidth}
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display font-extrabold text-lg text-white leading-none">
                  {score}%
                </span>
                <span className="font-sans text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                  Sanity
                </span>
              </div>
            </div>
            <div>
              <h4 className="font-sans text-xs font-bold uppercase tracking-wider text-slate-300">
                Sanity Meter
              </h4>
              <p className="font-sans text-[11px] text-slate-400 max-w-[120px] leading-snug mt-0.5">
                Calculated based on 5 parameters of buying psychology.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Results Layout: Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column (2 cols wide): Detailed Breakdown & Case */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Summary Explanation */}
          <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-2xl relative">
            <h3 className="font-display text-xs font-semibold text-indigo-400 tracking-wider uppercase mb-3">
              The Advisor's Synopsis
            </h3>
            <p className="font-sans text-lg md:text-xl text-slate-200 font-medium italic leading-relaxed">
              "{summary}"
            </p>
          </div>

          {/* Core Case / Reasons */}
          <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-2xl relative">
            <h3 className="font-display text-xs font-semibold text-indigo-400 tracking-wider uppercase mb-4">
              {decision === "MAYBE" ? "Requirements & Conditions" : "Key Arguments in the Decision"}
            </h3>
            <ul className="space-y-4">
              {reasons.map((reason, index) => (
                <li key={index} className="flex gap-3 items-start">
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${d.badgeBg}`}>
                    {index + 1}
                  </span>
                  <span className="font-sans text-slate-300 text-sm md:text-base leading-relaxed">
                    {reason}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive Question Log / Reflection History */}
          <div className="bg-white/[0.03] border border-white/10 backdrop-blur-xl rounded-3xl p-6 md:p-8 relative">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-indigo-400" />
              <h3 className="font-display text-xs font-semibold text-slate-300 tracking-wider uppercase">
                Trial Testimony Log
              </h3>
            </div>
            <div className="space-y-4 divide-y divide-white/5">
              {answers.map((ans, idx) => (
                <div key={idx} className={`pt-4 ${idx === 0 ? "pt-0" : ""}`}>
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span className="font-mono text-indigo-400 tracking-wider uppercase">Q{idx + 1} • {ans.focusArea}</span>
                  </div>
                  <h4 className="font-display text-sm font-bold text-white leading-snug">
                    {ans.question}
                  </h4>
                  <p className="font-sans text-xs text-slate-400 mt-1.5 pl-3 border-l-2 border-indigo-500/40 italic">
                    "{ans.answer}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column (1 col wide): Financial Impact & Alternatives */}
        <div className="space-y-8">
          {/* Financial Impact Footprint */}
          <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 text-white rounded-3xl p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute right-0 top-0 opacity-[0.03] pointer-events-none text-white">
              <DollarSign className="w-48 h-48 -mr-12 -mt-12" />
            </div>

            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-2 text-indigo-300">
                <Clock className="w-4 h-4" />
                <span className="font-display text-xs font-semibold tracking-wider uppercase">
                  Financial Footprint
                </span>
              </div>
              <p className="font-sans text-sm text-slate-300 leading-relaxed">
                {financialImpact}
              </p>
              {item.monthlyIncome && (
                <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                      Income Share
                    </span>
                    <span className="text-sm font-mono font-bold text-white">
                      {((item.price / item.monthlyIncome) * 100).toFixed(1)}% of income
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                      Cost Buffer
                    </span>
                    <span className="text-sm font-mono font-bold text-white">
                      ${(item.monthlyIncome - item.price).toLocaleString(undefined, { maximumFractionDigits: 0 })} left
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Alternative Suggestion */}
          <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6 shadow-2xl relative">
            <div className="flex items-center gap-2 text-indigo-400 mb-3">
              <HelpCircle className="w-4 h-4 text-indigo-400" />
              <h3 className="font-display text-xs font-semibold text-indigo-400 tracking-wider uppercase">
                Conscience Alternatives
              </h3>
            </div>
            <p className="font-sans text-sm text-slate-300 leading-relaxed mb-4">
              {alternatives}
            </p>
          </div>

          {/* Actions Column panel */}
          <div className="space-y-3">
            <button
              onClick={handleCopyShare}
              className="w-full flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-slate-200 font-sans font-bold py-3 px-4 border border-white/10 rounded-xl transition-all cursor-pointer text-sm"
            >
              <Share2 className="w-4 h-4 text-indigo-400" />
              {copied ? "Copied to Clipboard!" : "Copy Decision Summary"}
            </button>

            <button
              onClick={onReset}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/40 transition-all cursor-pointer text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              Evaluate Another Item
            </button>

            {onViewHistory && (
              <button
                onClick={onViewHistory}
                className="w-full flex items-center justify-center gap-2 border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white font-sans font-medium py-3 px-4 rounded-xl transition-all cursor-pointer text-sm"
              >
                View Past Decisions Log
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
