import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

// Ensure GEMINI_API_KEY is available or output a warning.
if (!process.env.GEMINI_API_KEY) {
  console.warn("WARNING: GEMINI_API_KEY is not defined in environment variables. Vision captioning will run in demo/offline simulation mode.");
}

const app = express();
const PORT = 3000;

// Increase payload limits for base64 image transfers
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Server-side lazy initializer for Google Gen AI
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

// Full-stack API Route for caption generation and vision intelligence
app.post("/api/generate-caption", async (req, res) => {
  try {
    const { imageBase64, mediaType = "image/jpeg", style = "Gen-Z", sliders = {}, context = "" } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "No image payload provided" });
    }

    const wit = sliders.wit !== undefined ? sliders.wit : 85;
    const sarcasm = sliders.sarcasm !== undefined ? sliders.sarcasm : 32;
    const professionalism = sliders.professionalism !== undefined ? sliders.professionalism : 60;

    // Check if API key is present, if not, generate premium mock data to prevent crashes
    if (!process.env.GEMINI_API_KEY) {
      console.log("Simulating vision analysis due to missing GEMINI_API_KEY");
      // Simulate slow vision analysis network latency
      await new Promise((resolve) => setTimeout(resolve, 2000));
      return res.json(getMockAnalysis(style, wit, sarcasm, professionalism));
    }

    const prompt = `
You are the "Intelligence Engine" of Caption Me, a modern professional AI visual captioning software.
Analyze the user's uploaded photograph and perform a complete context analysis, visual metadata extraction, and customized caption crafting.

We need caption outputs tailored to the style: "${style}".
Also adhere to these custom Brand Voice tuning parameters:
- Wit level: ${wit}% (0% means direct/literal descriptions, 100% means clever, high-wit wordplay)
- Sarcasm level: ${sarcasm}% (0% means earnest and sincere, 100% means dryly sarcastic or playful banter)
- Professionalism level: ${professionalism}% (0% means casual, lowercase, heavy internet slang/abbreviations, 100% means formal, articulate, and business-focused)

Additional background context about the user's brand, niche, or lifestyle to incorporate:
"${context || 'No specific brand context provided.'}"

Your output MUST be a single valid JSON object containing exactly the following keys, with no markdown code blocks surrounding the JSON (do NOT output \`\`\`json ... \`\`\`):
{
  "metadata": {
    "resolution": "e.g. 3024 × 4032 (provide an estimate based on composition/aspect ratio)",
    "lighting": "e.g. Natural/Soft, Low-key, High-contrast, Backlit, Ambient, etc. (deduce from lighting in image)",
    "dominantColor": "e.g. #E5E2E1 (hex code of the most prominent color present)"
  },
  "vibes": ["vibe1", "vibe2", "vibe3"], // exactly 3 tags describing the image's aesthetic vibe (e.g., "Minimalist", "Serene", "Cosmopolitan", "Rustic", "Moody", "Warm")
  "captions": ["Option A", "Option B", "Option C", "Option D", "Option E"], // exactly 5 distinct caption options that represent different shades of the specified style and brand tuning
  "logs": [
    "Detecting primary subject... [e.g. Product/Office]",
    "Mapping color histogram... Success.",
    "Analyzing spatial composition...",
    "Context: [deduced summary of setting/ambience]"
  ] // exactly 4 system-like analytical logs that describe your sequential observation process of the image
}

Make sure all captions are high-end, highly engaging, and look like they were custom-written by a professional branding strategist.
`;

    const client = getAiClient();
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: mediaType,
                data: imageBase64
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text || "";
    // Clean potential markdown quotes
    const cleanedJsonText = text.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
    const resultObj = JSON.parse(cleanedJsonText);
    return res.json(resultObj);

  } catch (error: any) {
    console.error("Caption generation failed:", error);
    return res.status(500).json({
      error: "Error processing vision captioning",
      details: error?.message || String(error)
    });
  }
});

// Helper function to return high-quality mock data when no API key is provided
function getMockAnalysis(style: string, wit: number, sarcasm: number, professionalism: number) {
  const isDark = professionalism < 40;
  
  const presets: Record<string, string[]> = {
    "Gen-Z": [
      `giving main character energy today. no thoughts, just pure vibes ✨`,
      `it’s the aesthetic for me honestly 💅`,
      `unlocked a new level of wabi-sabi lifestyle. very demure, very mindful`,
      `rent-free in my mind. 💅💅💅`,
      `this setup resides in my head 24/7.`
    ],
    "Minimal": [
      "whispers of morning light.",
      "geometry and silence.",
      "curated spacing.",
      "simple structures, peaceful minds.",
      "less is always more."
    ],
    "Humor": [
      `I followed my heart and it led me right here. 🍕`,
      `My keyboard is 90% aesthetic and 10% actually working.`,
      `Legend says if you look at this desk long enough, you get work done.`,
      `Woke up. Curated some shadows. Went back to bed.`,
      `This photo took 45 minutes to align. Sincerity is overrated.`
    ],
    "Pro": [
      "Precision in every frame. The workspace aesthetic remains unmatched.",
      "Where structural design meets productive clarity.",
      "A testament to modern minimalism and curated craftsmanship.",
      "Refining focus. Designing layouts that promote seamless workflows.",
      "A quiet tribute to clean architecture and daily intent."
    ]
  };

  const selectedCaptions = presets[style] || presets["Minimal"];

  return {
    metadata: {
      resolution: "3024 × 4032",
      lighting: "Natural/Soft",
      dominantColor: "#E5E2E1"
    },
    vibes: ["Minimalist", "Serene", "Wabi-Sabi"],
    captions: selectedCaptions,
    logs: [
      "Detecting primary subject... [Product/Office]",
      "Mapping color histogram... Success.",
      "Analyzing spatial composition...",
      "Context: Daylight, depth-of-field low."
    ]
  };
}

// Serve static build assets and integrate Vite middleware in development
async function startServer() {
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
