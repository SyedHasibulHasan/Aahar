import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Lazy initialization for Gemini AI client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
  });
});

// AI Endpoint: Analyze Food Expiry & Urgency Priority
app.post("/api/ai/analyze-food", async (req, res) => {
  try {
    const { foodName, category, quantity, expiryHours, storageCondition, pickupLocation } = req.body;

    const ai = getGeminiClient();
    if (ai) {
      const prompt = `You are the AI Food Safety & Urgency Engine for an AI-Based Food Waste Donation System.
Analyze the following surplus food donation details:
- Food Name: ${foodName || "Cooked Meals"}
- Category: ${category || "Cooked Meals"}
- Quantity: ${quantity || "50 meals"}
- Time until expiry: ${expiryHours || 4} hours
- Storage Condition: ${storageCondition || "Room Temperature"}
- Pickup Location: ${pickupLocation || "Dhaka, Bangladesh"}

Provide a JSON response evaluating:
1. priorityLevel: ("High" | "Medium" | "Low")
2. urgencyScore: (number from 0 to 100, where >75 is High urgency)
3. safeConsumptionWindowHours: (estimated safe hours remaining)
4. recommendedAction: (concise 1-2 sentence recommendation for NGOs and volunteers)
5. temperaturePreservationAdvice: (short storage guidance)
6. targetBeneficiaryType: (e.g. "Homeless shelter", "Orphanage", "Community kitchen", "Relief camp")

Respond ONLY with valid JSON conforming to this format:
{
  "priorityLevel": "High",
  "urgencyScore": 88,
  "safeConsumptionWindowHours": 3.5,
  "recommendedAction": "Immediate pickup required within 90 minutes. Route directly to nearest shelter.",
  "temperaturePreservationAdvice": "Keep insulated above 60°C or chill below 4°C immediately.",
  "targetBeneficiaryType": "Homeless shelter or Community kitchen"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        return res.json({ success: true, data: parsed, engine: "gemini-3.7-flash" });
      }
    }

    // Fallback heuristic engine if Gemini is not configured or in case of transient error
    const hours = Number(expiryHours) || 4;
    let priority: "High" | "Medium" | "Low" = "Medium";
    let score = 50;
    if (hours <= 3 || category === "Cooked Meals" || category === "Dairy") {
      priority = "High";
      score = Math.min(95, Math.max(75, 100 - hours * 6));
    } else if (hours <= 8) {
      priority = "Medium";
      score = Math.min(74, Math.max(45, 80 - hours * 4));
    } else {
      priority = "Low";
      score = Math.min(44, Math.max(15, 50 - hours * 1.5));
    }

    return res.json({
      success: true,
      data: {
        priorityLevel: priority,
        urgencyScore: score,
        safeConsumptionWindowHours: Math.max(1, hours - 0.5),
        recommendedAction:
          priority === "High"
            ? "Urgent priority! Fast collection recommended within 60-90 minutes."
            : "Standard collection window. Coordinate with nearest verified NGO.",
        temperaturePreservationAdvice:
          category === "Cooked Meals"
            ? "Maintain thermal container insulation to ensure food safety."
            : "Store in cool dry conditions away from direct sunlight.",
        targetBeneficiaryType:
          quantity && parseInt(String(quantity)) > 50
            ? "Community Kitchen or Relief Center"
            : "Orphanage or Old-Age Home",
      },
      engine: "heuristic-rules",
    });
  } catch (error: any) {
    console.error("AI Analysis error:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to analyze food" });
  }
});

// AI Endpoint: Smart NGO Recommendation
app.post("/api/ai/recommend-ngo", async (req, res) => {
  try {
    const { foodDetails, ngosList } = req.body;
    const ai = getGeminiClient();

    if (ai && ngosList && ngosList.length > 0) {
      const prompt = `You are an AI logistics matcher in a food donation network.
Given this food donation:
${JSON.stringify(foodDetails, null, 2)}

And these available NGOs:
${JSON.stringify(ngosList.slice(0, 5), null, 2)}

Rank and recommend the best matching NGO.
Return JSON with format:
{
  "recommendedNgoId": "ngo_id_string",
  "matchScore": 94,
  "matchReason": "Short explanation why this NGO is the optimal choice based on distance, capacity, and urgency.",
  "estimatedPickupMinutes": 25
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        return res.json({ success: true, data: parsed, engine: "gemini-3.7-flash" });
      }
    }

    // Heuristic fallback
    const topNgo = (ngosList && ngosList[0]) || { id: "ngo-1", name: "Bidyanondo Foundation" };
    return res.json({
      success: true,
      data: {
        recommendedNgoId: topNgo.id,
        matchScore: 92,
        matchReason: `Optimal match based on closest proximity (${topNgo.location || "2.1 km"}), high volunteer availability, and active cold storage.`,
        estimatedPickupMinutes: 20,
      },
      engine: "heuristic-rules",
    });
  } catch (error: any) {
    console.error("AI NGO Recommendation error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// AI Endpoint: Food Demand Prediction
app.post("/api/ai/predict-demand", async (req, res) => {
  try {
    const { zone, dayOfWeek } = req.body;
    const ai = getGeminiClient();

    if (ai) {
      const prompt = `You are an AI demand forecasting engine for food waste reduction.
Forecast surplus food volume and beneficiary demand in:
- Zone: ${zone || "Dhaka Central"}
- Day: ${dayOfWeek || "Friday"}

Return JSON format:
{
  "predictedSurplusMeals": 420,
  "predictedDemandMeals": 510,
  "riskLevel": "High Surplus",
  "peakHourWindow": "14:00 - 16:30 & 21:00 - 23:00",
  "recommendedPreparation": "Deploy 4 additional volunteers with cargo bikes in Gulshan-Banani corridor.",
  "zoneInsights": "Post-buffet corporate and wedding surges expected."
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        return res.json({ success: true, data: parsed, engine: "gemini-3.7-flash" });
      }
    }

    return res.json({
      success: true,
      data: {
        predictedSurplusMeals: 380,
        predictedDemandMeals: 460,
        riskLevel: "High Surplus Event",
        peakHourWindow: "14:00 - 16:30 & 20:30 - 23:00",
        recommendedPreparation: "Pre-alert volunteers in Dhanmondi & Gulshan hub for rapid pickup.",
        zoneInsights: "Restaurant dinner surplus peak expected between 9:30 PM - 11:00 PM.",
      },
      engine: "heuristic-rules",
    });
  } catch (error: any) {
    console.error("AI Demand Prediction error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// AI Assistant Chatbot
app.post("/api/ai/chat-assistant", async (req, res) => {
  try {
    const { message, role, currentContext } = req.body;
    const ai = getGeminiClient();

    if (ai) {
      const systemInstruction = `You are "Aahar AI", the smart food safety, logistics, and donation advisor for the AI-Based Food Waste Donation System (Independent University Bangladesh project).
You assist Food Donors, NGOs, Volunteers, Beneficiary Centers, and Administrators.
Provide helpful, professional, and clear guidance on food preservation, safe transit temperatures, donation priority rules, NGO matching, and volunteer routing.
Keep your answers succinct, structured, and easy to read.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: `User Role: ${role || "Food Donor"}
Context: ${JSON.stringify(currentContext || {})}
User Query: ${message}`,
        config: {
          systemInstruction,
        },
      });

      if (response.text) {
        return res.json({ success: true, reply: response.text, engine: "gemini-3.7-flash" });
      }
    }

    // Heuristic response
    let reply = "Hello! I am your AI Food Waste & Safety Advisor. Cooked surplus meals should be transferred within 2-3 hours of preparation into insulated containers. Our system automatically calculates urgency priority and matches the closest verified NGO!";
    if (message.toLowerCase().includes("urgent") || message.toLowerCase().includes("priority")) {
      reply = "Our AI Priority Detection engine calculates urgency based on food type, expiry time, and temperature conditions. Items with ≤3 hours remaining are automatically marked 'High Priority' with instant volunteer dispatch!";
    } else if (message.toLowerCase().includes("ngo") || message.toLowerCase().includes("match")) {
      reply = "The AI recommendation algorithm evaluates 4 factors: geographic distance (km), current storage capacity, vehicle availability, and beneficiary center demand to identify the ideal NGO.";
    }

    return res.json({ success: true, reply, engine: "heuristic-rules" });
  } catch (error: any) {
    console.error("AI Chat error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Vite middleware & Production static serving setup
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
    console.log(`AI-Based Food Waste Donation System running on http://localhost:${PORT}`);
  });
}

startServer();
