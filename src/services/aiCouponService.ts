import Anthropic from '@anthropic-ai/sdk';
import * as cacheService from './cacheService';

export interface Coupon {
  code: string;
  discount: string;
  type: string;
  store: string;
  category: string;
  conditions: string | null;
  confidenceScore: number;
  estimatedExpiry: string;
  createdAt: number;
}

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function generateCoupons(store: string, category: string): Promise<Coupon[]> {
  const cacheKey = `coupons:${store.toLowerCase()}:${category.toLowerCase()}`;
  const cached = cacheService.get(cacheKey);
  
  if (cached) {
    return cached as Coupon[];
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system: 'You are a coupon database expert. You MUST respond ONLY with a valid JSON array. No markdown, no explanation, no backticks. Just raw JSON.',
      messages: [
        {
          role: 'user',
          content: `Generate 8 realistic coupon codes for ${store} in the ${category} category. Return a JSON array where each object has exactly these fields: code (string, alphanumeric 4-15 chars), discount (string like "20% OFF" or "500 OFF"), type (exactly one of: PERCENT_OFF, FIXED_OFF, FREE_SHIPPING, BOGO), store (string), category (string), conditions (string describing minimum order or null), confidenceScore (number between 0.5 and 0.95), estimatedExpiry (string like "3 days" or "7 days" or "Unknown")`
        }
      ]
    });

    const rawText = message.content[0].type === 'text' ? message.content[0].text : '';
    const cleaned = rawText.replace(/```json/g, '').replace(/```/g, '').trim();

    const parsed = JSON.parse(cleaned);
    
    if (!Array.isArray(parsed)) {
      throw new Error('Response is not an array');
    }

    const validCoupons = parsed.filter(c => 
      c.code && c.discount && c.type && c.store && c.category &&
      typeof c.confidenceScore === 'number' &&
      ['PERCENT_OFF','FIXED_OFF','FREE_SHIPPING','BOGO'].includes(c.type)
    ).map(c => ({
      ...c,
      createdAt: Date.now()
    })) as Coupon[];

    if (validCoupons.length > 0) {
      cacheService.set(cacheKey, validCoupons);
    }

    return validCoupons;
  } catch (error: any) {
    console.error('AI Generation Error, falling back to mock data:', error.message);
    
    // Generate mock coupons as fallback
    const mockCoupons: Coupon[] = [
      {
        code: `${store.substring(0, 3).toUpperCase()}50`,
        discount: '50% OFF',
        type: 'PERCENT_OFF',
        store,
        category,
        conditions: 'On orders above $50',
        confidenceScore: 0.95,
        estimatedExpiry: '3 days',
        createdAt: Date.now()
      },
      {
        code: 'FREESHIP',
        discount: 'Free Shipping',
        type: 'FREE_SHIPPING',
        store,
        category,
        conditions: null,
        confidenceScore: 0.88,
        estimatedExpiry: 'Unknown',
        createdAt: Date.now()
      },
      {
        code: `SAVE20`,
        discount: '20% OFF',
        type: 'PERCENT_OFF',
        store,
        category,
        conditions: 'New users only',
        confidenceScore: 0.75,
        estimatedExpiry: '1 week',
        createdAt: Date.now()
      },
      {
        code: `BOGO${store.substring(0, 3).toUpperCase()}`,
        discount: 'Buy 1 Get 1',
        type: 'BOGO',
        store,
        category,
        conditions: 'Select items only',
        confidenceScore: 0.65,
        estimatedExpiry: 'Today',
        createdAt: Date.now()
      }
    ];

    cacheService.set(cacheKey, mockCoupons);
    return mockCoupons;
  }
}
