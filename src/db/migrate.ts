import { db } from './index';
import { sql } from 'drizzle-orm';

export function runMigrations() {
  console.log('🔄 Running database migrations...');

  try {
    db.run(sql`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )
    `);

    db.run(sql`
      CREATE TABLE IF NOT EXISTS coupons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL,
        discount TEXT NOT NULL,
        type TEXT NOT NULL,
        store TEXT NOT NULL,
        category TEXT NOT NULL,
        conditions TEXT,
        confidence_score REAL NOT NULL,
        estimated_expiry TEXT,
        created_at INTEGER NOT NULL
      )
    `);

    db.run(sql`
      CREATE TABLE IF NOT EXISTS saved_coupons (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id),
        coupon_id INTEGER NOT NULL REFERENCES coupons(id),
        saved_at INTEGER NOT NULL
      )
    `);

    db.run(sql`
      CREATE TABLE IF NOT EXISTS trending_deals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        store TEXT NOT NULL,
        coupon_id INTEGER REFERENCES coupons(id),
        rank INTEGER NOT NULL,
        refreshed_at INTEGER NOT NULL
      )
    `);

    console.log('✅ Migrations completed successfully.');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

// Allow running standalone
if (require.main === module) {
  runMigrations();
  process.exit(0);
}
