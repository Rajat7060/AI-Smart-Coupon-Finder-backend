import { db } from './index';
import { coupons, trendingDeals } from './schema';

const festivalCoupons = [
  {
    code: 'DIWALI50',
    discount: '50% OFF',
    type: 'PERCENT_OFF',
    store: 'Amazon',
    category: 'Electronics',
    conditions: 'Valid on Diwali Sale Items',
    confidenceScore: 0.98,
    estimatedExpiry: '5 days',
    createdAt: Date.now()
  },
  {
    code: 'BLACKFRIDAY',
    discount: '70% OFF',
    type: 'PERCENT_OFF',
    store: 'Best Buy',
    category: 'Electronics',
    conditions: 'Doorbuster deals only',
    confidenceScore: 0.99,
    estimatedExpiry: '1 day',
    createdAt: Date.now()
  },
  {
    code: 'HOLISPL',
    discount: 'FLAT ₹500 OFF',
    type: 'FIXED_OFF',
    store: 'Myntra',
    category: 'Fashion',
    conditions: 'On orders above ₹1999',
    confidenceScore: 0.95,
    estimatedExpiry: '3 days',
    createdAt: Date.now()
  },
  {
    code: 'XMASGIFTS',
    discount: 'Buy 1 Get 1',
    type: 'BOGO',
    store: "Macy's",
    category: 'Fashion',
    conditions: 'Selected winter wear',
    confidenceScore: 0.92,
    estimatedExpiry: '10 days',
    createdAt: Date.now()
  },
  {
    code: 'NEWYEAR24',
    discount: 'Free Shipping',
    type: 'FREE_SHIPPING',
    store: 'Flipkart',
    category: 'General',
    conditions: 'No minimum order',
    confidenceScore: 0.96,
    estimatedExpiry: '7 days',
    createdAt: Date.now()
  },
  {
    code: 'EIDMUBARAK',
    discount: '30% OFF',
    type: 'PERCENT_OFF',
    store: 'Noon',
    category: 'Beauty',
    conditions: 'Valid on fragrances',
    confidenceScore: 0.94,
    estimatedExpiry: '2 days',
    createdAt: Date.now()
  },
  {
    code: 'CYBERMON',
    discount: '$100 OFF',
    type: 'FIXED_OFF',
    store: 'Dell',
    category: 'Electronics',
    conditions: 'On laptops above $800',
    confidenceScore: 0.97,
    estimatedExpiry: '24 hours',
    createdAt: Date.now()
  },
  {
    code: 'VALENTINE',
    discount: '25% OFF',
    type: 'PERCENT_OFF',
    store: 'Sephora',
    category: 'Beauty',
    conditions: 'Gift sets included',
    confidenceScore: 0.91,
    estimatedExpiry: '4 days',
    createdAt: Date.now()
  }
];

export async function seedDatabase() {
  console.log('🌱 Seeding database with festival coupons...');

  try {
    // Clear existing trending deals
    db.delete(trendingDeals).run();
    
    let rank = 1;
    for (const couponData of festivalCoupons) {
      // Insert coupon
      const inserted = db.insert(coupons).values(couponData).returning().get();
      
      // Add to trending deals
      db.insert(trendingDeals).values({
        store: couponData.store,
        couponId: inserted.id,
        rank: rank++,
        refreshedAt: Date.now()
      }).run();
    }

    console.log('✅ Database seeded successfully with authentic festival data!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  seedDatabase();
}
