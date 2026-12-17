// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import type { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

let aiClient: GoogleGenAI | null = null;

function getAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: { 'User-Agent': 'saathi-crop-recommendation' },
      },
    });
  }
  return aiClient;
}

export default async function handler(req: Request, res: Response) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { soil, region, season, water } = (req.body || {}) as {
      soil?: string;
      region?: string;
      season?: string;
      water?: string;
    };

    if (!soil || !region || !season || !water) {
      return res.status(400).json({ error: 'soil, region, season, and water parameters are required.' });
    }

    const ai = getAI();
    if (ai) {
      try {
        const prompt = `Recommend 3 optimal crops for Pakistani agriculture with:
Region: ${region}, Season: ${season}, Soil: ${soil}, Water: ${water}.
Return ONLY a JSON array with objects containing:
[
  {
    "crop_name": "Wheat (Akbar-2019 / Dilkash-20)",
    "expected_yield": "40–48 Maunds/Acre",
    "growth_duration": "120–140 Days",
    "water_requirement": "Medium (3–4 irrigations)",
    "profitability": "high",
    "reason": "Highly resilient to prevailing conditions in ${region} during ${season}."
  }
]`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          } as never,
        });

        const raw = response.text?.trim() || '';
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return res.status(200).json({ result: parsed });
        }
      } catch (genErr) {
        console.warn('Gemini crop recommendation fallback:', genErr);
      }
    }

    // Default regional crop recommendation fallback
    return res.status(200).json({
      result: [
        {
          crop_name: 'Wheat (Akbar-2019 / Ghazi-19)',
          expected_yield: '42–50 Maunds/Acre',
          growth_duration: '125–140 Days',
          water_requirement: 'Moderate (3–4 irrigations)',
          profitability: 'high',
          reason: `Prime winter cereal perfectly suited to ${soil} soil in ${region} with robust rust resistance.`,
        },
        {
          crop_name: 'Canola / Mustard (Super Canola)',
          expected_yield: '22–28 Maunds/Acre',
          growth_duration: '110–120 Days',
          water_requirement: 'Low to Moderate (2 irrigations)',
          profitability: 'high',
          reason: 'High oil content cash crop providing swift cash turnaround and excellent soil conditioning.',
        },
        {
          crop_name: 'Gram / Chickpea (Bittal-98)',
          expected_yield: '18–24 Maunds/Acre',
          growth_duration: '115–130 Days',
          water_requirement: 'Low (Drought tolerant)',
          profitability: 'medium',
          reason: 'Nitrogen-fixing legume requiring minimal chemical inputs and ideal for rotational fertility.',
        },
      ],
    });
  } catch (err) {
    return res.status(500).json({
      error: 'Crop recommendation service error',
      message: err instanceof Error ? err.message : String(err),
    });
  }
}
