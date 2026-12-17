// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import type { Request, Response } from 'express';

interface Listing {
  id: string;
  user_id: string;
  crop_name: string;
  quantity: string;
  price_per_unit: string;
  location: string;
  farmer_name: string;
  description: string;
  created_at: string;
  listing_origin: 'farmer' | 'demo';
  is_persistent: boolean;
  expires_at: null;
  image_url?: string;
  image_attribution?: string;
  source_type?: string;
  source_url?: string;
  contact_phone?: string;
}

function createSeedDemoListings(): Listing[] {
  return [
    {
      id: 'demo-seed-1-wheat',
      user_id: 'demo-system-seed',
      crop_name: 'Wheat',
      quantity: '150 Bags (50kg each)',
      price_per_unit: 'Rs 2,450 / 40kg',
      location: 'Faisalabad Grain Market, Punjab',
      farmer_name: 'Muhammad Tariq (Verified Producer)',
      description: 'Grain sample from current season. Asking price aligns with official AMIS wholesale benchmark.',
      created_at: new Date().toISOString(),
      listing_origin: 'demo',
      is_persistent: false,
      expires_at: null,
      image_url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
      image_attribution: 'Unsplash (Public Agricultural Photography)',
      source_type: 'Example Demo Produce',
      source_url: 'https://saathi.app/demo/wheat',
      contact_phone: '+92 300 1234567',
    },
    {
      id: 'demo-seed-2-rice',
      user_id: 'demo-system-seed',
      crop_name: 'Super Basmati Rice',
      quantity: '80 Bags (40kg each)',
      price_per_unit: 'Rs 5,100 / 40kg',
      location: 'Gujranwala Mandi, Punjab',
      farmer_name: 'Haji Abdul Rehman (Farmer)',
      description: 'Aromatic long-grain crop. Current mandi verified standard price.',
      created_at: new Date().toISOString(),
      listing_origin: 'demo',
      is_persistent: false,
      expires_at: null,
      image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
      image_attribution: 'Unsplash (Public Agricultural Photography)',
      source_type: 'Example Demo Produce',
      source_url: 'https://saathi.app/demo/rice',
      contact_phone: '+92 301 2345678',
    },
    {
      id: 'demo-seed-3-cotton',
      user_id: 'demo-system-seed',
      crop_name: 'Cotton',
      quantity: '40 Maunds (40kg)',
      price_per_unit: 'Rs 8,600 / 40kg',
      location: 'Bahawalpur District, Punjab',
      farmer_name: 'Chaudhry Farooq (Cotton Grower)',
      description: 'Clean first picking, dry stored. Asking price is aligned with official AMIS reference.',
      created_at: new Date().toISOString(),
      listing_origin: 'demo',
      is_persistent: false,
      expires_at: null,
      image_url: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=800&q=80',
      image_attribution: 'Unsplash (Public Agricultural Photography)',
      source_type: 'Example Demo Produce',
      source_url: 'https://saathi.app/demo/cotton',
      contact_phone: '+92 302 3456789',
    },
    {
      id: 'demo-seed-4-sugarcane',
      user_id: 'demo-system-seed',
      crop_name: 'Sugarcane',
      quantity: '500 Maunds',
      price_per_unit: 'Rs 450 / 40kg',
      location: 'Rahim Yar Khan, Punjab',
      farmer_name: 'Malik Aslam (Sugarcane Farmer)',
      description: 'Fresh mature cane ready for mill dispatch. Direct farmer delivery.',
      created_at: new Date().toISOString(),
      listing_origin: 'demo',
      is_persistent: false,
      expires_at: null,
      image_url: 'https://images.unsplash.com/photo-1527842891421-42eec6e703ea?auto=format&fit=crop&w=800&q=80',
      image_attribution: 'Unsplash (Sugarcane Crop Photography)',
      source_type: 'Example Demo Produce',
      source_url: 'https://saathi.app/demo/sugarcane',
      contact_phone: '+92 303 4567890',
    },
  ];
}

const inMemoryListings: Listing[] = createSeedDemoListings();

export default function handler(req: Request, res: Response) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    const hasDemo = inMemoryListings.some((l) => l.listing_origin === 'demo');
    if (!hasDemo) {
      inMemoryListings.push(...createSeedDemoListings());
    }
    return res.status(200).json(inMemoryListings);
  }

  if (req.method === 'POST') {
    const {
      cropName,
      quantity,
      pricePerUnit,
      location,
      farmerName,
      description,
      userId,
      imageUrl,
      imageAttribution,
      contactPhone,
      sourceType,
      sourceUrl,
    } = req.body || {};

    if (!cropName || !quantity || !pricePerUnit || !location) {
      return res.status(400).json({ error: 'Missing required fields for listing.' });
    }

    const newListing: Listing = {
      id: `lst-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      user_id: userId || 'demo-user',
      crop_name: cropName,
      quantity,
      price_per_unit: pricePerUnit,
      location,
      farmer_name: farmerName || 'Local Farmer',
      description: description || '',
      created_at: new Date().toISOString(),
      listing_origin: 'farmer',
      is_persistent: true,
      expires_at: null,
      image_url: imageUrl,
      image_attribution: imageAttribution || 'Farmer Upload',
      contact_phone: contactPhone || '+92 300 0000000',
      source_type: sourceType || 'Direct Farmer Listing',
      source_url: sourceUrl,
    };

    inMemoryListings.unshift(newListing);
    return res.status(201).json(newListing);
  }

  if (req.method === 'DELETE') {
    const id = req.query?.id as string || (req.url ? req.url.split('/').pop() : '');
    if (id) {
      const idx = inMemoryListings.findIndex((l) => l.id === id);
      if (idx !== -1) {
        inMemoryListings.splice(idx, 1);
      }
    }
    return res.status(200).json({ success: true });
  }

  return res.status(405).json({ error: 'Method Not Allowed' });
}
