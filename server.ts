import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini client to avoid crashes if API key is not yet set up
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY system environment variable is not defined.");
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Copy audit and CRO recommendation using Gemini
app.post("/api/strategy/audit", async (req, res) => {
  try {
    const { copy, tone, context } = req.body;
    if (!copy) {
      return res.status(400).json({ error: "No copy provided for auditing" });
    }

    const ai = getGeminiClient();
    const systemPrompt = `You are a high-end Digital Brand and Conversion Rate Optimization (CRO) expert for Chick-fil-A. 
Your goal is to turn generic or low-converting copy into high-appeal, premium, hospitable, brand-aligned Chick-fil-A copy.
Chick-fil-A brand values focus on: premium quality ingredients (pressure cooked in 100% peanut oil, hand-breaded), exceptional customer service ("My Pleasure"), warmth, community loyalty, speed and precision.

Analyze the user's provided copy, point out weaknesses, optimize it based on the requested tone/context, and provide high-converting SEO tags and an A/B testing hypothesis.`;

    const userPrompt = `
Copy to audit: "${copy}"
Target Tone: ${tone || 'Wospitable & Quality-Focused'}
Customer/Environmental Context: ${context || 'General visitors'}

Generate a structured analysis following the requested schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            evaluation: {
              type: Type.STRING,
              description: "A professional CRO critique identifying missed opportunities in the original copy."
            },
            optimizedCopy: {
              type: Type.STRING,
              description: "The rewritten, beautiful, brand-aligned Chick-fil-A high-converting copy."
            },
            score: {
              type: Type.INTEGER,
              description: "Estimated conversion efficiency score from 1 to 100."
            },
            seoSuggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3-4 high-intent SEO search keywords to include."
            },
            abTestHypothesis: {
              type: Type.STRING,
              description: "An A/B testing structure (control vs variant, and metric to measure) based on this rewrite."
            }
          },
          required: ["evaluation", "optimizedCopy", "score", "seoSuggestions", "abTestHypothesis"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI client");
    }

    const parsedJson = JSON.parse(text);
    res.json(parsedJson);

  } catch (err: any) {
    console.error("Gemini Audit Error:", err);
    res.status(500).json({ 
      error: "Failed to perform copy audit", 
      details: err.message || "An unexpected error occurred." 
    });
  }
});

// Vite Dev vs Production Static Servers
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Vite loading in Middleware mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving compiled production assets...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}).catch(err => {
  console.error("Vite setup fallback error:", err);
});
