import { Request, Response } from 'express';
import { db } from '../db';
import { savedCoupons, coupons } from '../db/schema';
import { eq, and } from 'drizzle-orm';

export const saveCoupon = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const { couponId } = req.body;

    if (!couponId) {
      res.status(400).json({ success: false, error: 'Coupon ID required' });
      return;
    }

    const saved = db.insert(savedCoupons).values({
      userId,
      couponId,
      savedAt: Date.now()
    }).returning().get();

    res.json({ success: true, savedCoupon: saved });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getSaved = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.id;

    const saved = db.select({
      id: savedCoupons.id,
      userId: savedCoupons.userId,
      savedAt: savedCoupons.savedAt,
      coupon: coupons
    })
    .from(savedCoupons)
    .innerJoin(coupons, eq(savedCoupons.couponId, coupons.id))
    .where(eq(savedCoupons.userId, userId))
    .all();

    res.json({ success: true, savedCoupons: saved });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteSaved = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const { id } = req.params;

    const existing = db.select().from(savedCoupons).where(and(
      eq(savedCoupons.id, Number(id)),
      eq(savedCoupons.userId, userId)
    )).get();

    if (!existing) {
      res.status(404).json({ success: false, error: 'Saved coupon not found or unauthorized' });
      return;
    }

    db.delete(savedCoupons).where(eq(savedCoupons.id, Number(id))).run();

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
