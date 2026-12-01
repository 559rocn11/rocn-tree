export interface Env {
  GEMINI_API_KEY: string;
  ASSETS: Fetcher;
}

// ---- One-line config: model + timeout (change here, nothing else hardcodes them) ----
// GEMINI_MODEL_ID: the Gemini model used for live scans. One-line swap candidates:
//   'gemini-3.8-flash' - current. Free-tier, but Google-side overload can hang it 60-90s.
//   'gemini-3.5-flash' - the GA default, also free-tier.
//   'gemini-4-neon' - NEW (GA Nov 18, 2026). PAID TIER ONLY, no free tier: $3 per 1M input tokens,
//     $15 per 1M output tokens; thinking tokens bill as output. It will NOT run on a free-tier key.
//     Before switching to it: (1) enable billing on the Google Cloud project behind the key,
//     (2) buy at least $5 of prepaid API credits in AI Studio, (3) set a monthly spend cap at
//     ai.studio/spend. Do NOT enable billing or buy credits from code - Roc does that by hand.
//     Per-scan cost is cents (roughly $0.02-0.10 with thinking), so $5 is roughly 50-200 scans.
const GEMINI_MODEL_ID = 'gemini-3.8-flash';
// GEMINI_TIMEOUT_MS: fail-fast timeout on the Gemini fetch. 20000 (20s) is the shipped default -
// the frontend then shows the labeled "Demo Scan (live analysis unavailable)" fallback instead of
// hanging. Raising it to ~75000 means real scans instead of instant demo fallback when Gemini is
// slow - that is Roc's call, not a silent change.
const GEMINI_TIMEOUT_MS = 20000;

// ---- Gemini analysis -> PropertyScanData transform ----
// Gemini returns loose JSON with its own key names. This normalizes it into
// the exact shape the React frontend renders, with safe defaults so no
// field the UI reads is ever undefined. All scores and dollar figures here
// come from the Gemini analysis itself; derived numbers use the formulas
// noted inline (modeled estimates, not appraisals).
function num(v: any, d = 0): number {
  const n = typeof v === 'number' ? v : parseFloat(v);
  return Number.isFinite(n) ? n : d;
}
function str(v: any, d = ''): string {
  return typeof v === 'string' ? v : (v != null ? String(v) : d);
}
function arr<T>(v: any): T[] {
  return Array.isArray(v) ? v : [];
}
function pick(obj: any, ...keys: string[]): any {
  if (!obj || typeof obj !== 'object') return undefined;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null) return obj[k];
  }
  return undefined;
}

function toPropertyScanData(a: any, place: string): any {
  const summary = pick(a, 'propertySummary', 'summary') || {};
  const existing = arr(pick(a, 'existingTrees', 'existing_trees')).slice(0, 4).map((t: any, i: number) => {
    const benefits = pick(t, 'benefits') || {};
    const cons = pick(t, 'considerations') || {};
    const size = pick(t, 'estimatedSize', 'size') || {};
    const pos = pick(t, 'position') || {};
    const risk = str(pick(cons, 'utilityConflictRisk'), 'Low');
    const cond = str(pick(t, 'condition'), 'Unknown');
    return {
      id: str(pick(t, 'id'), 'tree-' + (i + 1)),
      label: str(pick(t, 'label'), 'TREE 0' + (i + 1)),
      likelySpecies: str(pick(t, 'likelySpecies', 'species'), 'Unknown species'),
      scientificName: str(pick(t, 'scientificName'), ''),
      confidence: Math.min(98, Math.max(50, num(pick(t, 'confidence'), 70))),
      condition: (['Healthy', 'Watch', 'Potential concern', 'Severe concern', 'Unknown'].includes(cond) ? cond : 'Unknown'),
      position: { x: num(pick(pos, 'x'), 50), y: num(pick(pos, 'y'), 50) },
      estimatedSize: {
        heightFt: num(pick(size, 'heightFt', 'height'), 10),
        canopyWidthFt: num(pick(size, 'canopyWidthFt', 'canopy'), 8),
        trunkDiameterInches: num(pick(size, 'trunkDiameterInches', 'trunk'), 6),
      },
      estimatedAge: str(pick(t, 'estimatedAge', 'age'), 'Unknown'),
      benefits: {
        shadeScore: num(pick(benefits, 'shadeScore'), 50),
        habitatScore: num(pick(benefits, 'habitatScore'), 50),
        carbonKgPerYear: num(pick(benefits, 'carbonKgPerYear'), 20),
        aestheticRating: num(pick(benefits, 'aestheticRating'), 7),
        coolingFahrenheitReduction: num(pick(benefits, 'coolingFahrenheitReduction'), 6),
      },
      considerations: {
        waterNeeds: (['Very Low', 'Low', 'Moderate', 'High'].includes(str(pick(cons, 'waterNeeds'))) ? str(pick(cons, 'waterNeeds')) : 'Moderate'),
        maintenanceLevel: (['Low', 'Moderate', 'High'].includes(str(pick(cons, 'maintenanceLevel'))) ? str(pick(cons, 'maintenanceLevel')) : 'Moderate'),
        rootInvasiveness: (['Low', 'Moderate', 'High'].includes(str(pick(cons, 'rootInvasiveness'))) ? str(pick(cons, 'rootInvasiveness')) : 'Low'),
        matureSizeFt: str(pick(cons, 'matureSizeFt'), ''),
        proximityToStructureFt: num(pick(cons, 'proximityToStructureFt'), 15),
        utilityConflictRisk: (risk === 'Medium' ? 'Moderate' : (['None Detected', 'Low', 'Moderate', 'High'].includes(risk) ? risk : 'Low')),
      },
      arboristAction: (['KEEP', 'IMPROVE', 'MONITOR', 'REPLACE'].includes(str(pick(t, 'arboristAction'))) ? str(pick(t, 'arboristAction')) : 'MONITOR'),
      actionReason: str(pick(t, 'actionReason'), ''),
    };
  });

  const recCat = (c: string): string => {
    const s = c.toLowerCase();
    if (s.includes('primary') || s.includes('shade canopy')) return 'Primary Shade';
    if (s.includes('understory') || s.includes('pollinator')) return 'Pollinator / Understory';
    if (s.includes('perimeter') || s.includes('windbreak') || s.includes('privacy')) return 'Perimeter Privacy';
    if (s.includes('edible') || s.includes('fruit') || s.includes('orchard')) return 'Edible Orchard';
    if (s.includes('secondary')) return 'Secondary Canopy';
    return 'Ornamental Feature';
  };
  const growth = (g: string): string => {
    const s = g.toLowerCase();
    if (s.startsWith('fast')) return 'Fast (3-4 ft/yr)';
    if (s.startsWith('slow')) return 'Slow (1 ft/yr)';
    return 'Moderate (1.5-2 ft/yr)';
  };
  const recommended = arr(pick(a, 'recommendedTreeAdditions', 'recommendedTrees')).slice(0, 4).map((r: any, i: number) => {
    const scores = pick(r, 'scores') || {};
    const cost = pick(r, 'costEstimate', 'cost') || {};
    const mature = pick(r, 'matureSize') || {};
    const pos = pick(r, 'targetPosition', 'position') || {};
    const h = num(pick(mature, 'heightFt', 'height'), 20);
    const w = num(pick(mature, 'canopyWidthFt', 'canopy'), 15);
    return {
      id: str(pick(r, 'id'), 'rec-' + (i + 1)),
      species: str(pick(r, 'species'), 'Recommended tree'),
      scientificName: str(pick(r, 'scientificName'), ''),
      category: recCat(str(pick(r, 'category'), '')),
      bestFor: str(pick(r, 'bestFor'), str(pick(r, 'category'), 'Shade and beauty')),
      targetPosition: { x: num(pick(pos, 'x'), 50), y: num(pick(pos, 'y'), 60), label: str(pick(pos, 'label'), 'Planting spot ' + (i + 1)) },
      matureSize: { heightFt: h, canopyWidthFt: w },
      growthRate: growth(str(pick(r, 'growthRate'), 'Moderate')),
      reasonWhy: str(pick(r, 'reasonWhy'), ''),
      shadeDirection: str(pick(r, 'shadeDirection'), ''),
      structureSeparationFt: num(pick(r, 'structureSeparationFt'), 15),
      environmentalBenefit: str(pick(r, 'environmentalBenefit'), ''),
      scores: {
        shade: num(pick(scores, 'shade'), 80),
        waterEfficiency: num(pick(scores, 'waterEfficiency'), 70),
        longevity: num(pick(scores, 'longevity'), 75),
        habitat: num(pick(scores, 'habitat'), 70),
        maintenance: num(pick(scores, 'maintenance'), 70),
        siteCompatibility: num(pick(scores, 'siteCompatibility'), 80),
        overall: num(pick(scores, 'overall'), 75),
      },
      costEstimate: {
        treeMin: num(pick(cost, 'treeMin'), 100),
        treeMax: num(pick(cost, 'treeMax'), 300),
        installMin: num(pick(cost, 'installMin'), 150),
        installMax: num(pick(cost, 'installMax'), 400),
      },
      alternatives: arr(pick(r, 'alternatives')).slice(0, 2).map((al: any) => ({
        name: str(pick(al, 'name'), ''),
        scientificName: str(pick(al, 'scientificName'), ''),
        reasonLower: str(pick(al, 'reasonLower', 'reason'), ''),
        overallScore: num(pick(al, 'overallScore'), 60),
      })),
      canopyStages: {
        now: { radiusPx: Math.round(w * 2), heightFt: Math.max(2, Math.round(h * 0.15)), opacity: 0.35 },
        yr5: { radiusPx: Math.round(w * 4), heightFt: Math.round(h * 0.4), opacity: 0.55 },
        yr10: { radiusPx: Math.round(w * 6), heightFt: Math.round(h * 0.65), opacity: 0.75 },
        yr20: { radiusPx: Math.round(w * 8), heightFt: h, opacity: 0.9 },
      },
      colorTheme: '#00FF88',
    };
  });

  const gardenCat = (c: string): string => {
    const s = c.toLowerCase();
    if (s.includes('vegetable')) return 'vegetables';
    if (s.includes('herb')) return 'herbs';
    if (s.includes('fruit')) return 'fruit';
    if (s.includes('pollinat')) return 'pollinators';
    if (s.includes('native')) return 'native';
    if (s.includes('shade')) return 'shade';
    if (s.includes('drought') || s.includes('xeriscape') || s.includes('water')) return 'drought';
    if (s.includes('privacy')) return 'privacy';
    return 'sensory';
  };
  const garden = arr(pick(a, 'recommendedGardenAdditions', 'gardenAdditions', 'gardenElements')).slice(0, 3).map((g: any, i: number) => {
    const pos = pick(g, 'position') || {};
    return {
      id: str(pick(g, 'id'), 'garden-' + (i + 1)),
      name: str(pick(g, 'name'), 'Garden zone ' + (i + 1)),
      category: gardenCat(str(pick(g, 'category'), '')),
      position: { x: num(pick(pos, 'x'), 50), y: num(pick(pos, 'y'), 70), width: num(pick(pos, 'width'), 20), height: num(pick(pos, 'height'), 15) },
      whyLocation: str(pick(g, 'whyLocation'), ''),
      plantingTiming: str(pick(g, 'plantingTiming'), ''),
      careRequirements: str(pick(g, 'careRequirements'), ''),
    };
  });

  const pps = pick(a, 'propertyPotentialScores', 'potentialScores', 'scores') || {};
  const bd = pick(pps, 'breakdown') || {};
  const dim = (k: string, d: number) => {
    const v = pick(bd, k) || {};
    return { current: num(pick(v, 'current'), d), optimized: num(pick(v, 'optimized'), d) };
  };
  const potentialScore = {
    currentOverall: num(pick(pps, 'currentOverall', 'current'), 65),
    optimizedOverall: num(pick(pps, 'optimizedOverall', 'optimized'), 90),
    breakdown: {
      shade: dim('shade', 60),
      canopy: dim('canopy', 55),
      waterEfficiency: dim('waterEfficiency', 60),
      ecology: dim('ecology', 55),
      aesthetic: dim('aesthetic', 60),
      outdoorLiving: dim('outdoorLiving', 55),
      maintenance: dim('maintenance', 65),
      climateResilience: dim('climateResilience', 60),
    },
    summary: (() => {
      const base = str(pick(pps, 'summaryExplanation', 'summary'), 'Planting the recommended trees raises shade, cooling and curb appeal.').replace(/\s*\.$/, '');
      return base + '. Modeled curb-appeal estimate, not an appraisal.';
    })(),
  };

  const sunRaw = (str(pick(summary, 'sunExposure'), '') + ' ' + str(pick(a, 'sunExposure'), '')).toLowerCase();
  const sunExposure = sunRaw.includes('west') ? 'Full West Exposure (Extreme Heat)'
    : sunRaw.includes('south') ? 'South-Facing High Sun'
    : (sunRaw.includes('partial') || sunRaw.includes('mixed')) ? 'Mixed Partial Shade'
    : 'Full Sun Basin';
  const structures = arr(pick(a, 'structures')).map((s: any) => str(s)).filter(Boolean);
  const plantingZones = arr(pick(a, 'plantingZones')).map((s: any) => str(s)).filter(Boolean);
  const utilityNotes = arr(pick(a, 'utilityHazards', 'utilityNotes')).map((s: any) => str(s)).filter(Boolean);
  const summaryText = str(pick(summary, 'summary'), '') ||
    ('Property analysis for ' + place + '. ' +
      (existing.length ? existing.length + ' existing tree(s) identified. ' : 'No existing trees identified. ') +
      (recommended.length ? recommended.length + ' tree addition(s) recommended.' : ''));

  const costEstimates = recommended.map((r: any) => ({
    category: r.species,
    low: r.costEstimate.treeMin + r.costEstimate.installMin,
    high: r.costEstimate.treeMax + r.costEstimate.installMax,
    notes: 'Tree + installation estimate. Prices vary by nursery and season.',
  }));
  const actionPlan = [
    {
      phaseNumber: 1,
      title: 'Plant the recommended trees',
      timeframe: 'This season',
      description: 'Install the top recommended trees in their marked spots.',
      items: recommended.map((r: any) => ({
        task: 'Plant ' + r.species + ' - ' + r.targetPosition.label,
        category: 'Planting',
        estimatedCost: '$' + (r.costEstimate.treeMin + r.costEstimate.installMin) + ' - $' + (r.costEstimate.treeMax + r.costEstimate.installMax),
        priority: 'High',
        notes: r.reasonWhy,
      })),
    },
    {
      phaseNumber: 2,
      title: 'Build the garden zones',
      timeframe: 'Next season',
      description: 'Add the recommended garden beds and pollinator plantings.',
      items: garden.map((g: any) => ({
        task: 'Build ' + g.name,
        category: 'Site Prep',
        estimatedCost: 'Varies',
        priority: 'Recommended',
        notes: g.whyLocation,
      })),
    },
    {
      phaseNumber: 3,
      title: 'Care and maintain',
      timeframe: 'Ongoing',
      description: 'Water, mulch and prune to keep the new canopy thriving.',
      items: existing.filter((t: any) => t.arboristAction !== 'KEEP').map((t: any) => ({
        task: t.arboristAction + ': ' + t.likelySpecies + ' - ' + t.actionReason,
        category: 'Maintenance',
        estimatedCost: 'Varies',
        priority: 'Recommended',
        notes: '',
      })),
    },
  ];

  // Derived estimates (modeled, from the analysis data itself):
  // shaded ground = total mature canopy area of recommended trees;
  // water saved = ~20 gal/sqft/yr vs turf for that shaded area;
  // cooling = average cooling effect of the existing trees.
  const lawnReduction = Math.round(recommended.reduce((s: number, r: any) => s + Math.PI * Math.pow(r.matureSize.canopyWidthFt / 2, 2), 0));
  const waterSavings = lawnReduction * 20;
  const cooling = existing.length
    ? Math.round(existing.reduce((s: number, t: any) => s + t.benefits.coolingFahrenheitReduction, 0) / existing.length)
    : 6;

  return {
    id: 'scan-pending',
    title: '',
    location: place,
    zipCode: place,
    zone: /^937/.test(place) ? 'USDA Zone 9b - Mediterranean Climate' : 'USDA Zone - verify with local extension',
    imageUrl: '',
    propertyType: 'Front Yard',
    summary: summaryText,
    sunExposure,
    structures: structures.length ? structures : ['Main Residence'],
    plantingZones: plantingZones.length ? plantingZones : ['Open yard'],
    utilityNotes,
    existingTrees: existing,
    recommendedTrees: recommended,
    gardenElements: garden,
    potentialScore,
    actionPlan,
    costEstimates,
    lawnReductionSqFt: lawnReduction,
    estimatedAnnualWaterSavingsGal: waterSavings,
    coolingImpactFahrenheit: cooling,
  };
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    
    // Health check
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({
        status: 'ok',
        hasGeminiKey: !!env.GEMINI_API_KEY,
        service: 'ROCN TREE Worker',
        timestamp: new Date().toISOString()
      }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // API endpoint for Gemini analysis
    if (url.pathname === '/api/analyze-property' && request.method === 'POST') {
      try {
        const body = await request.json();
        const { imageBase64, mimeType = 'image/jpeg', zipCode, location, goals = [] } = body;
        const place = zipCode || location || '93720';

        const apiKey = env.GEMINI_API_KEY;
        if (!apiKey || !imageBase64) {
          return new Response(JSON.stringify({
            success: false,
            fallback: true,
            message: 'No API key or image provided.'
          }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }

        const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');

        const prompt = `You are the master arborist and computational landscape vision engine for ROCN TREE.
Analyze this property image thoroughly for property optimization and arborist intelligence.
Location context: ZIP code or region ${place}. User goals: ${goals.join(', ') || 'Auto-Optimize Balanced'}.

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
4. Recommended Tree Additions (2 to 4 optimal trees tailored to location ${place}):
   - id, species, scientificName, category ("Primary Shade Canopy", "Understory Pollinator", "Perimeter Windbreak / Privacy", "Edible Fruit")
   - targetPosition: { x: number, y: number, label: string }
   - matureSize: { heightFt: number, canopyWidthFt: number }
   - growthRate: "Fast (3-4 ft/yr)" | "Moderate (1.5-2 ft/yr)" | "Slow (1 ft/yr)"
   - reasonWhy: exact spatial arborist logic
   - shadeDirection: string
   - structureSeparationFt: number
   - environmentalBenefit: string
   - scores: { shade: number, waterEfficiency: number, longevity: number, habitat: number, maintenance: number, siteCompatibility: number, overall: number }
   - costEstimate: { treeMin: number, treeMax: number, installMin: number, installMax: number }
   - alternatives: array of 2 alternatives
5. Recommended Garden Additions (2 to 3 garden zones):
   - name, category, position: { x: number, y: number, width: number, height: number }, whyLocation, plantingTiming, careRequirements
6. Property Potential Scores:
   - currentOverall: number (e.g. 58-72)
   - optimizedOverall: number (e.g. 88-96)
   - breakdown: { shade: {current: number, optimized: number}, canopy: {current: number, optimized: number}, waterEfficiency: {current: number, optimized: number}, ecology: {current: number, optimized: number}, aesthetic: {current: number, optimized: number}, outdoorLiving: {current: number, optimized: number}, maintenance: {current: number, optimized: number}, climateResilience: {current: number, optimized: number} }
   - summaryExplanation: clear description of how the optimization achieves this increase

Identify only real, verifiable tree species - never invent a species or scientific name; if you cannot identify a tree, say "Unknown species". Never invent a price or a dollar value for the property - the property lane is a curb-appeal score (0-100) only, labeled "Modeled curb-appeal estimate, not an appraisal".

Use these exact top-level JSON keys and no others: propertySummary, existingTrees, structures, plantingZones, utilityHazards, recommendedTreeAdditions, recommendedGardenAdditions, propertyPotentialScores.

Return only valid JSON.`;

        // Fail fast (see GEMINI_TIMEOUT_MS at the top of this file): the Gemini model can
        // hang 60-90s when overloaded. On timeout -> clear 504 so the frontend falls back
        // to the labeled demo scan.
        const geminiController = new AbortController();
        const geminiTimer = setTimeout(() => geminiController.abort(), GEMINI_TIMEOUT_MS);
        let response: Response;
        try {
          response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + GEMINI_MODEL_ID + ':generateContent?key=' + apiKey, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [
                { inlineData: { mimeType, data: cleanBase64 } },
                { text: prompt }
              ]
            }],
            generationConfig: {
              responseMimeType: 'application/json'
            }
          }),
            signal: geminiController.signal
          });
        } catch (e: any) {
          clearTimeout(geminiTimer);
          if (e && e.name === 'AbortError') {
            return new Response(JSON.stringify({
              success: false,
              error: 'Gemini timed out after ' + (GEMINI_TIMEOUT_MS / 1000) + 's (model overloaded). Try again in a moment - the demo scan is available meanwhile.',
              timedOut: true
            }), {
              status: 504,
              headers: { 'Content-Type': 'application/json' }
            });
          }
          throw e;
        }
        clearTimeout(geminiTimer);

        const data = await response.json();
        if (!response.ok || (data as any).error) {
          return new Response(JSON.stringify({
            success: false,
            error: (data as any).error?.message || ('Gemini API error: HTTP ' + response.status)
          }), {
            status: 502,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        let analysis: any = null;
        try {
          const text = (data as any).candidates?.[0]?.content?.parts?.[0]?.text || '';
          analysis = text ? JSON.parse(text) : null;
        } catch (e) {
          analysis = null;
        }
        if (!analysis || typeof analysis !== 'object' || Array.isArray(analysis) || Object.keys(analysis).length === 0) {
          return new Response(JSON.stringify({
            success: false,
            error: 'Gemini returned an unusable analysis. Try a clearer photo in daylight.'
          }), {
            status: 502,
            headers: { 'Content-Type': 'application/json' }
          });
        }
        const property = toPropertyScanData(analysis, place);
        return new Response(JSON.stringify({ success: true, ...property }), {
          headers: { 'Content-Type': 'application/json' }
        });
      } catch (error: any) {
        return new Response(JSON.stringify({
          success: false,
          error: error.message || 'Failed to analyze property'
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    // Default response - serve the React frontend for all non-API routes
    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status !== 404) {
      return assetResponse;
    }
    // SPA fallback: serve index.html for app routes
    if (!url.pathname.includes('.')) {
      return env.ASSETS.fetch(new Request(new URL('/index.html', url.origin), request));
    }
    return assetResponse;
  },
};