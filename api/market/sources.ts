// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import type { Request, Response } from 'express';
import { getGovernmentSourceStatuses } from '../../server/marketPriceService';

export default function handler(req: Request, res: Response) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  return res.status(200).json({ sources: getGovernmentSourceStatuses() });
}
