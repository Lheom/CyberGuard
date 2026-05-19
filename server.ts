import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini Setup
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/classify", async (req, res) => {
    try {
      const { description } = req.body;
      if (!description) {
        return res.status(400).json({ error: "Description is required" });
      }

      const prompt = `You are an expert in Bangladesh cybercrime law and digital forensics. 
Analyse this incident description and classify it.

Description: "${description}"

Respond ONLY with a valid JSON object in this exact format, no other text:
{
  "primaryType": "one of: Financial Fraud | Harassment/Threats | Identity Theft | Hacking | CSAM | SIM Swap | Mobile Banking Fraud | Other",
  "confidence": number between 0 and 100,
  "alternativeTypes": ["up to 2 other possible types from the same list"],
  "severity": "High | Medium | Low",
  "reasoning": "one sentence explaining why, in plain English",
  "isMinorVictimLikely": boolean,
  "urgencyFlag": boolean
}`;

      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      const clean = text.replace(/```json|```/g, "").trim();
      res.json(JSON.parse(clean));
    } catch (error) {
      console.error("Classification error:", error);
      res.status(500).json({ error: "Failed to classify description" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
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
