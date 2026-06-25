import React, { useState, useEffect } from "react";
import { MessageSquare, ArrowLeft, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { Item, Answer } from "../types";

interface InterrogationCardProps {
  item: Item;
  answers: Answer[];
  currentQuestion: string;
  currentFocusArea: string;
  isLoading: boolean;
  onAnswerSubmit: (answerText: string) => void;
  onBackToForm: () => void;
}

// Creative witty loading phrases to show while AI is generating questions or evaluating
const LOADING_MESSAGES = [
  "Calculating the opportunity cost of your dreams...",
  "Peeling back layers of persuasive marketing copy...",
  "Consulting the ledger of financial responsibility...",
  "Estimating how many future hours of labor this represents...",
  "Measuring the shelf-life of your instant gratification...",
  "Weighing this item against long-term financial security...",
  "Analyzing if this is a need, a want, or an Instagram ad byproduct...",
];

export default function InterrogationCard({
  item,
  answers,
  currentQuestion,
  currentFocusArea,
  isLoading,
  onAnswerSubmit,
  onBackToForm,
}: InterrogationCardProps) {
  const [answer, setAnswer] = useState("");
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);

  const questionNum = answers.length + 1;

  // Cycle through loading messages for visual polish
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingMsgIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answer.trim() || isLoading) return;
    onAnswerSubmit(answer.trim());
    setAnswer("");
  };

  // Determine focus area color badge
  const getFocusBadgeColor = (area: string) => {
    const cleanArea = (area || "").toLowerCase();
    if (cleanArea.includes("financial")) {
      return "bg-amber-500/15 border-amber-500/30 text-amber-300";
    }
    if (cleanArea.includes("priorities") || cleanArea.includes("goals")) {
      return "bg-blue-500/15 border-blue-500/30 text-blue-300";
    }
    return "bg-indigo-500/15 border-indigo-500/30 text-indigo-300";
  };

  return (
    <div className="max-w-2xl mx-auto" id="interrogation-card-container">
      {/* Top Navigation Row */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBackToForm}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Cancel Trial & Start Over
        </button>
        <span className="font-mono text-xs text-indigo-300 bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl">
          {item.name} • ${item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </span>
      </div>

      {/* Main Questionnaire Card */}
      <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden relative min-h-[400px] flex flex-col justify-between">
        
        {/* Progress Bar */}
        <div className="w-full bg-white/5 h-2 relative">
          <div
            className="bg-indigo-500 h-full transition-all duration-500 ease-out shadow-[0_0_12px_rgba(99,102,241,0.5)]"
            style={{ width: `${(questionNum / 5) * 100}%` }}
          />
        </div>

        {isLoading ? (
          /* High-Fidelity Loading State */
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-6">
            <div className="relative">
              <Loader2 className="w-12 h-12 text-indigo-400 animate-spin" />
              <Sparkles className="w-5 h-5 text-amber-400 absolute -right-1 -top-1 animate-pulse" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display text-xl font-bold text-white">
                The Financial Judge is deliberating...
              </h3>
              <p className="font-sans text-slate-400 text-sm max-w-sm mx-auto h-12 animate-fade-in transition-all leading-relaxed">
                {LOADING_MESSAGES[loadingMsgIdx]}
              </p>
            </div>
          </div>
        ) : (
          /* Active Question State */
          <form onSubmit={handleSubmit} className="p-6 md:p-8 flex-1 flex flex-col justify-between space-y-6 relative z-10">
            <div className="space-y-4">
              {/* Question Index & Focus Area Badge */}
              <div className="flex items-center justify-between">
                <span className="font-sans text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Question {questionNum} of 5
                </span>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${getFocusBadgeColor(currentFocusArea)}`}>
                  {currentFocusArea || "Reflection"}
                </span>
              </div>

              {/* Display Question Text */}
              <div className="pt-2">
                <h2 className="font-display text-2xl md:text-3xl font-bold text-white leading-tight tracking-tight">
                  {currentQuestion}
                </h2>
              </div>
            </div>

            {/* Response Form Controls */}
            <div className="space-y-4 pt-4">
              <div className="relative">
                <textarea
                  required
                  rows={4}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Express your true thoughts here..."
                  className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl font-sans text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-base resize-none pr-10"
                />
                <span className="absolute right-4 bottom-4 text-slate-500 pointer-events-none">
                  <MessageSquare className="w-5 h-5" />
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Provide an honest answer so the trial can evaluate you accurately.</span>
                <span>{answer.length} characters</span>
              </div>
            </div>

            {/* Action Button Row */}
            <div className="pt-4 border-t border-white/5 flex justify-end">
              <button
                type="submit"
                disabled={!answer.trim() || isLoading}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-white/5 disabled:text-slate-500 disabled:border-white/5 disabled:shadow-none text-white font-sans font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-indigo-600/30 transition-all cursor-pointer text-sm"
              >
                {questionNum === 5 ? "Submit Final Answer & Get Verdict" : "Next Question"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
