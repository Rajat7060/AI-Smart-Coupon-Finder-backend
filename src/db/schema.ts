import { sqliteTable, integer, text, real } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').unique().notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: integer('created_at').notNull(),
});

export const coupons = sqliteTable('coupons', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  code: text('code').notNull(),
  discount: text('discount').notNull(),
  type: text('type').notNull(), // PERCENT_OFF | FIXED_OFF | FREE_SHIPPING | BOGO
  store: text('store').notNull(),
  category: text('category').notNull(),
  conditions: text('conditions'),
  confidenceScore: real('confidence_score').notNull(),
  estimatedExpiry: text('estimated_expiry'),
  createdAt: integer('created_at').notNull(),
});

export const savedCoupons = sqliteTable('saved_coupons', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id),
  couponId: integer('coupon_id').notNull().references(() => coupons.id),
  savedAt: integer('saved_at').notNull(),
});

export const trendingDeals = sqliteTable('trending_deals', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  store: text('store').notNull(),
  couponId: integer('coupon_id').references(() => coupons.id),
  rank: integer('rank').notNull(),
  refreshedAt: integer('refreshed_at').notNull(),
});
