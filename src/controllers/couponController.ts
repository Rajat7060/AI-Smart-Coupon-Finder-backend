import { Request, Response, NextFunction } from 'express';
import { db } from '../db';
import { coupons, trendingDeals } from '../db/schema';
import { eq, desc, inArray } from 'drizzle-orm';
import * as aiCouponService from '../services/aiCouponService';
import * as scraperService from '../services/scraperService';

export const search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const q = req.query.q as string;
    if (!q || q.trim() === '') {
      res.status(400).json({ success: false, error: 'Query is required', code: 'MISSING_QUERY' });
      return;
    }

    const query = q.trim().slice(0, 200);
    const inputType = query.startsWith('http') ? 'url' : 'keyword';
    
    let storeName = query;
    if (inputType === 'url') {
      storeName = scraperService.extractStoreFromUrl(query);
    }

    const generatedCoupons = await aiCouponService.generateCoupons(storeName, 'General');

    // Insert into DB avoiding duplicates
    for (const coupon of generatedCoupons) {
      try {
        await db.insert(coupons).values(coupon);
      } catch (e) {
        // Skip duplicate unique constraint errors
      }
    }

    // Fetch the coupons from DB to get their assigned IDs
    const codes = generatedCoupons.map((c) => c.code);
    const finalCoupons = await db
      .select()
      .from(coupons)
      .where(inArray(coupons.code, codes));

    res.json({ 
      success: true, 
      coupons: finalCoupons.length > 0 ? finalCoupons : generatedCoupons, 
      detectedStore: storeName, 
      inputType 
    });
  } catch (error: any) {
    next(error);
  }
};

export const trending = async (req: Request, res: Response): Promise<void> => {
  try {
    // Attempt to get trending deals joined with coupons
    const trendingList = db
      .select({
        coupon: coupons
      })
      .from(trendingDeals)
      .innerJoin(coupons, eq(trendingDeals.couponId, coupons.id))
      .orderBy(trendingDeals.rank)
      .all()
      .map(row => row.coupon);

    if (trendingList.length === 0) {
      // Fallback: generate some for Amazon if empty
      const fallbackCoupons = await aiCouponService.generateCoupons('Amazon', 'General');
      for (const coupon of fallbackCoupons) {
        try {
          await db.insert(coupons).values(coupon);
        } catch (e) { }
      }
      res.json({ success: true, coupons: fallbackCoupons });
      return;
    }

    res.json({ success: true, coupons: trendingList });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message, code: 'SERVER_ERROR' });
  }
};

export const categories = async (req: Request, res: Response): Promise<void> => {
  res.json({ 
    success: true, 
    categories: ['Electronics','Fashion','Food & Dining','Travel','Beauty','Home & Kitchen','Sports','Books','Gaming','Grocery','Health','General'] 
  });
};
