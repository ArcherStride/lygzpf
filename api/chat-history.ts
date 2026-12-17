import type { Request, Response } from 'express';

interface SavedMessage {
  id: string;
  user_id: string;
  feature: string;
  sender: 'user' | 'ai';
  text: string;
  imageUrl?: string;
  created_at: string;
}

const inMemoryChatHistory: SavedMessage[] = [];

export default function handler(req: Request, res: Response) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    const { feature, userId } = req.query as { feature?: string; userId?: string };
    const filtered = inMemoryChatHistory.filter(
      (m) => (!feature || m.feature === feature) && (!userId || m.user_id === userId)
    );
    return res.status(200).json(filtered);
  }

  if (req.method === 'POST') {
    const { feature, sender, text, imageUrl, userId } = req.body || {};
    if (!text || !sender) {
      return res.status(400).json({ error: 'text and sender are required.' });
    }
    const msg: SavedMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      user_id: userId || 'demo-user',
      feature: feature || 'general',
      sender,
      text,
      imageUrl,
      created_at: new Date().toISOString(),
    };
    inMemoryChatHistory.push(msg);
    return res.status(201).json(msg);
  }

  if (req.method === 'DELETE') {
    const { feature, userId } = (req.query || {}) as { feature?: string; userId?: string };
    if (!feature) {
      return res.status(400).json({ error: 'feature query parameter is required.' });
    }
    const beforeCount = inMemoryChatHistory.length;
    for (let i = inMemoryChatHistory.length - 1; i >= 0; i--) {
      const m = inMemoryChatHistory[i];
      if (m.feature === feature && (!userId || m.user_id === userId)) {
        inMemoryChatHistory.splice(i, 1);
      }
    }
    return res.status(200).json({
      success: true,
      removedCount: beforeCount - inMemoryChatHistory.length,
    });
  }

  return res.status(405).json({ error: 'Method Not Allowed' });
}
