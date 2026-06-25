import "dotenv/config";
import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini Client
// We use 'gemini-3.5-flash' as recommended for basic/structured text tasks
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const app = express();
const PORT = 3000;

app.use(express.json());

// API Endpoints
app.post("/api/decision/question", async (req, res) => {
  try {
    const { item, answers } = req.body;

    if (!item || !item.name || !item.price || !item.reason) {
      return res.status(400).json({ error: "Missing required item details (name, price, reason)" });
    }

    const qNum = (answers || []).length + 1;
    if (qNum > 5) {
      return res.status(400).json({ error: "All 5 questions have already been asked." });
    }

    let focus = "";
    if (qNum <= 2) {
      focus = "Financial Situation (affordability, cost-to-income comparison, working hours needed to earn this amount, or budget impact).";
    } else if (qNum <= 4) {
      focus = "Priorities & Goals (opportunity cost, long-term trade-offs, alternative uses of this money, or whether this aligns with their core values/goals).";
    } else {
      focus = "Need vs. Want (emotional drivers, utility, the 'sleep on it' rule, or what life looks like 3 months from now without this item).";
    }

    const historyText = (answers || []).length > 0
      ? (answers || []).map((a: any, i: number) => `Q${i + 1}: ${a.question}\nA${i + 1}: ${a.answer}`).join("\n\n")
      : "No questions asked yet. This is the very first question.";

    const prompt = `
We are helping a user decide if they should buy an item.
Item Name: "${item.name}"
Price: $${item.price}
User's reason for wanting it: "${item.reason}"
${item.monthlyIncome ? `User's monthly income: $${item.monthlyIncome}` : "User's monthly income: Not provided"}

This is question #${qNum} of 5.
Focus Area for this question: ${focus}

So far, the user has answered the following questions:
${historyText}

Based on the item details, price, reason, and previous conversation, generate a highly contextual, smart, slightly playful, and deeply reflective question that helps them think critically about this purchase. Avoid generic questions like 'Can you afford this?'. Instead, make it tailored specifically to "${item.name}" and their answers so far. Try to keep it conversational, direct, and under 25 words if possible.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            question: {
              type: Type.STRING,
              description: "The next targeted question to ask the user, tailored specifically to their item, reason, and previous answers.",
            },
            focusArea: {
              type: Type.STRING,
              description: "One of: 'Financial Situation', 'Priorities & Goals', 'Need vs. Want'.",
            },
          },
          required: ["question", "focusArea"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini API");
    }

    const result = JSON.parse(text);
    res.json(result);
  } catch (error: any) {
    console.error("Error generating question:", error);
    res.status(500).json({ error: error.message || "Failed to generate question" });
  }
});

app.post("/api/decision/verdict", async (req, res) => {
  try {
    const { item, answers } = req.body;

    if (!item || !item.name || !item.price || !item.reason) {
      return res.status(400).json({ error: "Missing required item details (name, price, reason)" });
    }
    if (!answers || answers.length < 5) {
      return res.status(400).json({ error: "All 5 answers must be provided for a final verdict." });
    }

    const prompt = `
Analyze this purchasing proposal and deliver a final, definitive verdict.
Item Name: "${item.name}"
Price: $${item.price}
User's reason for wanting it: "${item.reason}"
${item.monthlyIncome ? `User's monthly income: $${item.monthlyIncome}` : "User's monthly income: Not provided"}

Here are the user's answers to our 5 smart reflective questions:
${answers.map((a: any, i: number) => `Q${i + 1}: ${a.question}\nA${i + 1}: ${a.answer}`).join("\n\n")}

Evaluate this purchase as an objective, sharp, yet empathetic financial advisor who cuts through consumer hype.
Determine a final verdict:
- 'YES' if the purchase is highly justified, affordable, and matches their goals.
- 'NO' if it is a waste of money, highly impulsive, or financially irresponsible.
- 'MAYBE' if it is acceptable only under strict, actionable conditions (e.g., wait 30 days, buy used, or save up first).

Calculate a financial sanity score from 0 (terrible impulsive idea) to 100 (fully justified, smart purchase).
Explain the summary, list 3-4 key reasons or conditions, estimate the concrete financial footprint (e.g. working hours or income percentage), and offer a constructive, creative alternative.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an objective, sharp, yet empathetic financial advisor who cuts through consumer hype. Analyze the purchase item, price, why they want it, monthly income, and their answers to 5 reflective questions. Deliver a clear, authoritative final verdict: YES (if truly justified, fits their lifestyle/finances), NO (if highly impulsive, wasteful, or they can't afford it), or MAYBE (under specific, strict actionable conditions). Provide constructive, personalized alternatives.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: {
              type: Type.STRING,
              description: "Must be exactly one of: 'YES', 'NO', or 'MAYBE'.",
            },
            score: {
              type: Type.INTEGER,
              description: "A financial sanity score from 0 (terrible impulsive idea) to 100 (logical, fully justified, smart purchase).",
            },
            summary: {
              type: Type.STRING,
              description: "A concise 2-sentence summary explaining the rationale of the verdict.",
            },
            reasons: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of 3-4 key reasons justifying the verdict, or conditions if the verdict is 'MAYBE'.",
            },
            financialImpact: {
              type: Type.STRING,
              description: "A clear calculation or breakdown of the financial impact. E.g., how many hours of work at average wage, or what percentage of monthly income.",
            },
            alternatives: {
              type: Type.STRING,
              description: "A constructive alternative choice or actionable suggestion (e.g., 'Put $200 in an index fund', 'Sleep on it for 14 days', 'Buy used instead').",
            },
          },
          required: ["verdict", "score", "summary", "reasons", "financialImpact", "alternatives"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini API");
    }

    const result = JSON.parse(text);
    res.json(result);
  } catch (error: any) {
    console.error("Error generating verdict:", error);
    res.status(500).json({ error: error.message || "Failed to generate verdict" });
  }
});

// Serve frontend with Vite in development, or as static files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
