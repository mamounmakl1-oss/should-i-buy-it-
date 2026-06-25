import React, { useState } from "react";
import { DollarSign, ShoppingBag, Eye, ShieldAlert } from "lucide-react";
import { Item } from "../types";

interface ProposalFormProps {
  onSubmit: (item: Item) => void;
}

export default function ProposalForm({ onSubmit }: ProposalFormProps) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [reason, setReason] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Please specify the item name.");
      return;
    }
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setError("Please specify a valid price greater than $0.");
      return;
    }
    if (!reason.trim()) {
      setError("Please specify why you want to buy this item.");
      return;
    }
    if (reason.trim().length < 10) {
      setError("Please provide a more detailed reason (at least 10 characters) so the AI can ask smart questions.");
      return;
    }

    const item: Item = {
      name: name.trim(),
      price: parsedPrice,
      reason: reason.trim(),
      monthlyIncome: monthlyIncome ? parseFloat(monthlyIncome) : undefined,
    };

    setError("");
    onSubmit(item);
  };

  return (
    <div className="max-w-2xl mx-auto" id="proposal-form-container">
      {/* Decorative Brand Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 mb-4 shadow-xl shadow-indigo-500/10">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
          Should I Buy It? <span className="text-indigo-400">AI</span>
        </h1>
        <p className="font-sans text-slate-400 mt-3 text-base md:text-lg max-w-lg mx-auto leading-relaxed">
          The ultimate purchasing sanity check. Tell us what you want, and our AI financial conscience will put you through the 5-question trial.
        </p>
      </div>

      <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
        {/* Subtle decorative internal gradient */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          {error && (
            <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 text-red-200 p-4 rounded-xl text-sm transition-all duration-300 backdrop-blur-md">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Item Name Input */}
          <div className="space-y-2">
            <label htmlFor="item-name" className="block text-xs font-semibold text-indigo-400 tracking-wider uppercase">
              What are we evaluating?
            </label>
            <input
              id="item-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Espresso Machine, iPhone 17 Pro, Designer Sneakers"
              className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl font-sans text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-base"
            />
          </div>

          {/* Price & Optional Income Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Price */}
            <div className="space-y-2">
              <label htmlFor="item-price" className="block text-xs font-semibold text-indigo-400 tracking-wider uppercase">
                How much does it cost?
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-slate-400 font-sans font-medium text-base">
                  <DollarSign className="w-5 h-5 text-slate-400" />
                </span>
                <input
                  id="item-price"
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="299.00"
                  className="w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl font-sans text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-base"
                />
              </div>
            </div>

            {/* Income (Optional) */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label htmlFor="monthly-income" className="block text-xs font-semibold text-indigo-400 tracking-wider uppercase">
                  Your Monthly Income
                </label>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Optional</span>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-slate-400 font-sans font-medium text-base">
                  <DollarSign className="w-5 h-5 text-slate-400" />
                </span>
                <input
                  id="monthly-income"
                  type="number"
                  step="1"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(e.target.value)}
                  placeholder="e.g., 4500"
                  className="w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl font-sans text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-base"
                />
              </div>
            </div>
          </div>

          {/* Reason Justification */}
          <div className="space-y-2">
            <label htmlFor="item-reason" className="block text-xs font-semibold text-indigo-400 tracking-wider uppercase">
              Why do you want/need this?
            </label>
            <textarea
              id="item-reason"
              rows={4}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Be honest. Are you replacing something broken? Is it a reward? Or did you just see it on social media?"
              className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl font-sans text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-base resize-none"
            />
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Tip: The more genuine and detailed your reason, the sharper and more insightful the AI's questions will be.
            </p>
          </div>

          {/* Security / Confidentiality Note */}
          <div className="flex gap-2.5 items-start bg-white/5 p-3.5 rounded-xl border border-white/5 text-slate-400 text-xs">
            <Eye className="w-4 h-4 shrink-0 mt-0.5 text-indigo-400" />
            <span>
              Your responses remain fully confidential. Our AI analyzes your answers client-to-server to calculate your score in real-time.
            </span>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-sans font-bold py-4 px-6 rounded-xl shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/40 active:scale-[0.99] transition-all cursor-pointer text-center text-base"
          >
            Start AI Interrogation
          </button>
        </form>
      </div>
    </div>
  );
}
