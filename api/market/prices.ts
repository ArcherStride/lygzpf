import type { Request, Response } from 'express';
import { getNormalizedGovernmentMarketPrices } from '../../server/marketPriceService';

export default async function handler(req: Request, res: Response) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const forceRefresh = req.query?.refresh === 'true';
    const data = await getNormalizedGovernmentMarketPrices(forceRefresh);
    return res.status(200).json(data);
  } catch (err) {
    console.error('❌ [/api/market/prices] Error retrieving market prices:', {
      timestamp: new Date().toISOString(),
      error: err instanceof Error ? err.message : String(err),
      stack: err instanceof Error ? err.stack : undefined,
    });

    try {
      const fallbackData = await getNormalizedGovernmentMarketPrices(false);
      return res.status(200).json(fallbackData);
    } catch {
      return res.status(200).json({
        prices: [],
        sources: [],
        isLiveGovernmentData: false,
        lastSync: new Date().toISOString(),
        error: 'Market price service temporarily using baseline data',
      });
    }
  }
}
