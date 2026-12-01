import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

// One-line config: the Gemini model for local-dev scans (the deployed worker's
// src/index.ts is the source of truth - keep them in step). Candidates:
// 'gemini-3.8-flash' (current, free-tier), 'gemini-3.5-flash' (GA default),
// 'gemini-4-neon' (PAID TIER ONLY, $3/$15 per 1M tokens, no free tier - needs
// billing on + $5 prepaid credits + a spend cap at ai.studio/spend; Roc does
// that by hand, never from code).
const GEMINI_MODEL_ID = 'gemini-3.8-flash';

app.use(express.json({ limit: '20mb' }));

// Lazy initialization of Gemini client
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    service: 'ROCN TREE Optimization Backend',
  });
});

// API Property Scan Analysis via Gemini Multimodal
app.post('/api/analyze-property', async (req, res) => {
  try {
    const { imageBase64, mimeType = 'image/jpeg', zipCode = '93720', goals = [] } = req.body;

    const ai = getGeminiClient();
    if (!ai || !imageBase64) {
      return res.status(200).json({
        success: false,
        fallback: true,
        message: 'No API key or image provided.',
      });
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');

    const prompt = `You are the master arborist and computational landscape vision engine for ROCN TREE.
Analyze this property image thoroughly for property optimization and arborist intelligence.
Location context: ZIP code or region ${zipCode}. User goals: ${goals.join(', ') || 'Auto-Optimize Balanced'}.

Identify in structured JSON:
1. Property summary: overall sun exposure, architectural style, unshaded zones, approximate square footage visible.
2. Existing trees (up to 4 identifiable trees/shrubs):
   - label (e.g. "TREE 01", "TREE 02")
   - likelySpecies & scientificName
   - confidence (percentage 50-98%)
   - condition: Healthy | Watch | Potential concern | Severe concern | Unknown
   - estimatedSize: heightFt, canopyWidthFt, trunkDiameterInches
   - estimatedAge: string
   - position: { x: number (10-90), y: number (10-90) } percentage relative to image
   - benefits: shadeScore (0-100), habitatScore (0-100), carbonKgPerYear, aestheticRating (0-10), coolingFahrenheitReduction (e.g. 4-12)
   - considerations: waterNeeds (Low/Moderate/High), maintenanceLevel (Low/Moderate/High), rootInvasiveness (Low/Moderate/High), matureSizeFt, proximityToStructureFt, utilityConflictRisk (Low/Medium/High)
   - arboristAction: KEEP | IMPROVE | MONITOR | REPLACE
   - actionReason: why this arborist determination was reached
3. Structures & Zones detected:
   - structures: array of detected items like "Main Residence (West Wall)", "Driveway", "Patio", "Fences", "Power Lines"
   - plantingZones: array of available planting areas with exposure (e.g. "West Exposure Lawn - High Sun", "South Perimeter Bed")
   - utilityHazards: array of noted risks (e.g., "Overhead service drop along north property line - verify before digging")
4. Recommended Tree Additions (2 to 4 optimal trees tailored to location ${zipCode}):
   - id, species, scientificName, category ("Primary Shade Canopy", "Understory Pollinator", "Perimeter Windbreak / Privacy", "Edible Fruit")
   - targetPosition: { x: number, y: number, label: string }
   - matureSize: { heightFt: number, canopyWidthFt: number }
   - growthRate: "Fast (3-4 ft/yr)" | "Moderate (1.5-2 ft/yr)" | "Slow (1 ft/yr)"
   - reasonWhy: exact spatial arborist logic (e.g., "Placed 18ft from west wall to cast critical 3pm-6pm afternoon summer shade without root invasion")
   - shadeDirection: string
   - structureSeparationFt: number
   - environmentalBenefit: string
   - scores: { shade: number, waterEfficiency: number, longevity: number, habitat: number, maintenance: number, siteCompatibility: number, overall: number }
   - costEstimate: { treeMin: number, treeMax: number, installMin: number, installMax: number }
   - alternatives: array of 2 alternatives [{ name: string, reasonLower: string }]
5. Recommended Garden Additions (2 to 3 garden zones):
   - name, category, position: { x: number, y: number, width: number, height: number }, whyLocation, plantingTiming, careRequirements
6. Property Potential Scores:
   - currentOverall: number (e.g. 58-72)
   - optimizedOverall: number (e.g. 88-96)
   - breakdown: { shade: {current: number, optimized: number}, canopy: {current: number, optimized: number}, waterEfficiency: {current: number, optimized: number}, ecology: {current: number, optimized: number}, aesthetic: {current: number, optimized: number}, outdoorLiving: {current: number, optimized: number}, maintenance: {current: number, optimized: number}, climateResilience: {current: number, optimized: number} }
   - summaryExplanation: clear description of how the optimization achieves this increase

Identify only real, verifiable tree species - never invent a species or scientific name; if you cannot identify a tree, say "Unknown species". Never invent a price or a dollar value for the property - the property lane is a curb-appeal score (0-100) only.

Always format computer-vision estimates as estimates requiring local verification.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL_ID,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        systemInstruction: 'You are the core vision and intelligence arborist engine for ROCN TREE. Return only valid JSON adhering to the specified schema.',
      },
    });

    const parsedJson = JSON.parse(response.text || '{}');
    return res.json({
      success: true,
      analysis: parsedJson,
    });
  } catch (error: any) {
    console.error('Gemini property analysis error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to analyze property scan',
    });
  }
});

// Start Server with Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ROCN TREE server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
