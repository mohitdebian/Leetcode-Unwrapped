import { GoogleGenAI, Type } from "@google/genai";
import { LeetCodeStats, AIInsights } from '../types';

export const generateInsights = async (stats: LeetCodeStats): Promise<AIInsights> => {
  if (!process.env.API_KEY) {
    console.warn("API Key missing, returning fallback insights.");
    return getFallbackInsights();
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Determine top language
    const topLang = stats.languageStats.sort((a, b) => b.problemsSolved - a.problemsSolved)[0]?.languageName || "Unknown";

    const prompt = `
      Analyze these LeetCode statistics for user "${stats.username}":
      Total Solved: ${stats.totalSolved}
      Easy: ${stats.easySolved}
      Medium: ${stats.mediumSolved}
      Hard: ${stats.hardSolved}
      Ranking: ${stats.ranking}
      Top Language: ${topLang}

      1. Create a "Spotify Wrapped" style personality profile.
      2. Analyze their stats to determine a "Focus for 2026". 
         - If they have many Easy but few Medium/Hard, suggest "Mastering Algorithms".
         - If they are balanced, suggest "System Design" or "Competitive Programming".
         - Provide 3 specific, short, actionable steps for 2026.

      Return a JSON object with:
      - personaTitle: Catchy title (e.g. "The Python Prophet").
      - personaDescription: 2 sentences describing their vibe.
      - powerAnimal: An animal representing their coding style.
      - codingStyle: One word.
      - strength: What they are good at.
      - weakness: What they likely struggle with.
      - quote: A fake inspirational quote.
      - focus2026: {
          title: "The main goal",
          description: "Why they need this.",
          roadmap: ["Step 1", "Step 2", "Step 3"]
        }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            personaTitle: { type: Type.STRING },
            personaDescription: { type: Type.STRING },
            powerAnimal: { type: Type.STRING },
            codingStyle: { type: Type.STRING },
            strength: { type: Type.STRING },
            weakness: { type: Type.STRING },
            quote: { type: Type.STRING },
            focus2026: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                roadmap: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["title", "description", "roadmap"]
            }
          },
          required: ["personaTitle", "personaDescription", "powerAnimal", "codingStyle", "strength", "weakness", "quote", "focus2026"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AIInsights;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return getFallbackInsights();
  }
};

const getFallbackInsights = (): AIInsights => ({
  personaTitle: "The Runtime Ranger",
  personaDescription: "You solve problems, but maybe not on the first try. You're persistent and that's what matters!",
  powerAnimal: "Honey Badger",
  codingStyle: "Resilient",
  strength: "Never giving up",
  weakness: "Time Complexity Analysis",
  quote: "It works on my machine.",
  focus2026: {
    title: "Graph Theory Guru",
    description: "It looks like you've mastered the basics. It's time to connect the dots—literally.",
    roadmap: [
      "Solve 20 Medium Graph problems",
      "Learn Dijkstra and Prim's Algorithm",
      "Participate in 5 Weekly Contests"
    ]
  }
});
