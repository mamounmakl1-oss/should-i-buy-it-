import { useState, useEffect } from "react";
import { History, ShoppingBag, Landmark, Sparkles, RefreshCw } from "lucide-react";
import { Item, Answer, Verdict, HistoryItem } from "./types";
import ProposalForm from "./components/ProposalForm";
import InterrogationCard from "./components/InterrogationCard";
import VerdictDisplay from "./components/VerdictDisplay";
import DecisionHistory from "./components/DecisionHistory";

type ViewState = "FORM" | "TRIAL" | "VERDICT" | "HISTORY";

export default function App() {
  const [view, setView] = useState<ViewState>("FORM");
  const [item, setItem] = useState<Item | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const [currentFocusArea, setCurrentFocusArea] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem("should_i_buy_it_history_v1");
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (err) {
      console.error("Failed to load history from localStorage:", err);
    }
  }, []);

  // Save history to localStorage whenever it changes
  const saveHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    try {
      localStorage.setItem("should_i_buy_it_history_v1", JSON.stringify(newHistory));
    } catch (err) {
      console.error("Failed to save history to localStorage:", err);
    }
  };

  // 1. User submits the initial item details form
  const handleFormSubmit = async (submittedItem: Item) => {
    setItem(submittedItem);
    setAnswers([]);
    setVerdict(null);
    setError(null);
    setView("TRIAL");
    setIsLoading(true);

    try {
      const response = await fetch("/api/decision/question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item: submittedItem, answers: [] }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to initiate AI interrogation.");
      }

      const data = await response.json();
      setCurrentQuestion(data.question);
      setCurrentFocusArea(data.focusArea);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong while starting the trial.");
      setView("FORM");
    } finally {
      setIsLoading(false);
    }
  };

  // 2. User submits an answer to the current AI question
  const handleAnswerSubmit = async (answerText: string) => {
    if (!item) return;

    const newAnswer: Answer = {
      question: currentQuestion,
      answer: answerText,
      focusArea: currentFocusArea,
    };

    const updatedAnswers = [...answers, newAnswer];
    setAnswers(updatedAnswers);
    setIsLoading(true);
    setError(null);

    try {
      if (updatedAnswers.length < 5) {
        // Fetch next question
        const response = await fetch("/api/decision/question", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ item, answers: updatedAnswers }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to generate next question.");
        }

        const data = await response.json();
        setCurrentQuestion(data.question);
        setCurrentFocusArea(data.focusArea);
      } else {
        // We've answered all 5 questions. Call final verdict.
        const response = await fetch("/api/decision/verdict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ item, answers: updatedAnswers }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || "Failed to analyze results and generate verdict.");
        }

        const verdictData: Verdict = await response.json();
        setVerdict(verdictData);

        // Save to Decision History Log
        const newHistoryItem: HistoryItem = {
          id: Math.random().toString(36).substring(2, 11) + Date.now().toString(36),
          timestamp: Date.now(),
          item,
          answers: updatedAnswers,
          verdict: verdictData,
        };

        const updatedHistory = [newHistoryItem, ...history];
        saveHistory(updatedHistory);
        setView("VERDICT");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred during the trial.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setItem(null);
    setAnswers([]);
    setVerdict(null);
    setError(null);
    setView("FORM");
  };

  const handleClearHistory = () => {
    saveHistory([]);
  };

  // Re-inspect a past decision audit
  const handleSelectHistoryItem = (historyItem: HistoryItem) => {
    setItem(historyItem.item);
    setAnswers(historyItem.answers);
    setVerdict(historyItem.verdict);
    setView("VERDICT");
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans antialiased flex flex-col justify-between selection:bg-indigo-500/30 selection:text-white relative overflow-hidden" id="main-application-root">
      {/* Animated/Static Glass Blur Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-purple-600/15 rounded-full blur-[150px] pointer-events-none"></div>
      <div className="absolute top-[20%] right-[10%] w-[300px] h-[300px] bg-emerald-500/8 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Premium Frosted Glass Navigation Header */}
      <header className="border-b border-white/10 bg-white/5 backdrop-blur-md sticky top-0 z-40 relative">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={handleReset}>
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <span className="text-white font-bold text-xl">$</span>
            </div>
            <div>
              <span className="font-sans font-bold text-lg text-white tracking-tight leading-none block">
                Should I Buy It? <span className="text-indigo-400">AI</span>
              </span>
              <span className="text-[9px] font-mono text-slate-400 tracking-widest uppercase block mt-1">
                Mindful Purchase Conscious
              </span>
            </div>
          </div>

          {/* Quick Actions / Navigation */}
          <div className="flex items-center gap-3">
            {view !== "HISTORY" ? (
              <button
                onClick={() => setView("HISTORY")}
                className="flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all cursor-pointer"
              >
                <History className="w-3.5 h-3.5 text-indigo-400" />
                History Log ({history.length})
              </button>
            ) : (
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                Evaluate Item
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex-grow py-8 md:py-12 px-4 md:px-6">
        {error && view !== "TRIAL" && (
          <div className="max-w-2xl mx-auto mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-200 rounded-xl text-sm flex justify-between items-center gap-4 backdrop-blur-md">
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="font-semibold underline hover:text-white shrink-0 cursor-pointer text-xs"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Dynamic State Views */}
        {view === "FORM" && <ProposalForm onSubmit={handleFormSubmit} />}

        {view === "TRIAL" && (
          <div className="space-y-4">
            {error && (
              <div className="max-w-2xl mx-auto p-4 bg-red-500/10 border border-red-500/20 text-red-200 rounded-xl text-sm flex justify-between items-center gap-4 backdrop-blur-md">
                <span className="font-medium">Trial Interrupted: {error}</span>
                <button
                  onClick={() => item && handleFormSubmit(item)}
                  className="inline-flex items-center gap-1.5 font-bold text-xs bg-white/10 text-white border border-white/20 px-3 py-1.5 rounded-lg hover:bg-white/20 cursor-pointer transition-all"
                >
                  <RefreshCw className="w-3 h-3" />
                  Retry Question
                </button>
              </div>
            )}
            <InterrogationCard
              item={item!}
              answers={answers}
              currentQuestion={currentQuestion}
              currentFocusArea={currentFocusArea}
              isLoading={isLoading}
              onAnswerSubmit={handleAnswerSubmit}
              onBackToForm={handleReset}
            />
          </div>
        )}

        {view === "VERDICT" && verdict && (
          <VerdictDisplay
            item={item!}
            answers={answers}
            verdict={verdict}
            onReset={handleReset}
            onViewHistory={() => setView("HISTORY")}
          />
        )}

        {view === "HISTORY" && (
          <DecisionHistory
            history={history}
            onClearHistory={handleClearHistory}
            onSelectHistoryItem={handleSelectHistoryItem}
            onBack={() => setView("FORM")}
          />
        )}
      </main>

      {/* Premium Frosted Glass Footer */}
      <footer className="border-t border-white/5 bg-white/[0.02] backdrop-blur-sm py-6 relative z-10">
        <div className="max-w-6xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>AI Model Online • Privacy Mode Active • Encrypted Analysis</span>
          </div>
          <div>
            <span>&copy; {new Date().getFullYear()} Should I Buy It AI. Empowering mindful shopping.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
