export interface Item {
  name: string;
  price: number;
  reason: string;
  monthlyIncome?: number;
}

export interface Answer {
  question: string;
  answer: string;
  focusArea: string;
}

export interface Verdict {
  verdict: "YES" | "NO" | "MAYBE";
  score: number;
  summary: string;
  reasons: string[];
  financialImpact: string;
  alternatives: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  item: Item;
  answers: Answer[];
  verdict: Verdict;
}
