/**
 * Opt-in DEMONSTRATION Dataset Seeder.
 * Every seeded price row is explicitly tagged dataStatus: 'demonstration'
 * so it is NEVER mixed into verified or historical charts.
 *
 * Usage: npm run seed:demo
 */
import { connectToDatabase } from '@/lib/db/connect';
import { MarketPriceModel, ProductModel, VarietyModel } from '@/lib/db/models';
import { DEFAULT_PRODUCTS, DEFAULT_VARIETIES } from '@/lib/content/defaults';

async function main() {
  const conn = await connectToDatabase();
  if (!conn) {
    console.error('MONGODB_URI is not configured.');
    process.exit(1);
  }

  // Upsert editable default catalog (zero unverified lab claims)
  for (const v of DEFAULT_VARIETIES) {
    const { id: _id, ...rest } = v;
    await VarietyModel.findOneAndUpdate({ slug: v.slug }, { $setOnInsert: rest }, { upsert: true });
  }
  for (const p of DEFAULT_PRODUCTS) {
    const { id: _id, ...rest } = p;
    await ProductModel.findOneAndUpdate({ slug: p.slug }, { $setOnInsert: rest }, { upsert: true });
  }

  const demoRows = [
    {
      tradingDate: '2026-12-24',
      marketName: 'Guntur Mirchi Yard',
      varietySlug: 'teja-s17',
      varietyName: 'Teja (S17)',
      tableType: 'general',
      grade: 'best',
      minPrice: 17000,
      maxPrice: 19500,
      modalPrice: 18250,
      avgPrice: null,
      arrivalBags: 12000,
      arrivalQuintals: null,
      unit: 'INR/quintal',
      sourceName: 'DEMO SEED (NOT REAL MARKET DATA)',
      sourceType: 'manual',
      dataStatus: 'demonstration',
      recordedAtIst: new Date('2026-12-24T12:00:00+05:30'),
      notes: 'Synthetic test record for chart rendering only.',
    },
    {
      tradingDate: '2026-12-26',
      marketName: 'Guntur Mirchi Yard',
      varietySlug: 'teja-s17',
      varietyName: 'Teja (S17)',
      tableType: 'general',
      grade: 'best',
      minPrice: 17200,
      maxPrice: 19800,
      modalPrice: 18500,
      avgPrice: null,
      arrivalBags: 11400,
      arrivalQuintals: null,
      unit: 'INR/quintal',
      sourceName: 'DEMO SEED (NOT REAL MARKET DATA)',
      sourceType: 'manual',
      dataStatus: 'demonstration',
      recordedAtIst: new Date('2026-12-26T12:00:00+05:30'),
      notes: 'Synthetic test record for chart rendering only.',
    },
    {
      tradingDate: '2026-12-26',
      marketName: 'Guntur Mirchi Yard',
      varietySlug: 'sannam-334',
      varietyName: 'Sannam 334',
      tableType: 'general',
      grade: 'best',
      minPrice: 15800,
      maxPrice: 18200,
      modalPrice: 17000,
      avgPrice: null,
      arrivalBags: 8600,
      arrivalQuintals: null,
      unit: 'INR/quintal',
      sourceName: 'DEMO SEED (NOT REAL MARKET DATA)',
      sourceType: 'manual',
      dataStatus: 'demonstration',
      recordedAtIst: new Date('2026-12-26T12:00:00+05:30'),
      notes: 'Synthetic test record for chart rendering only.',
    },
  ];

  for (const row of demoRows) {
    await MarketPriceModel.findOneAndUpdate(
      {
        tradingDate: row.tradingDate,
        marketName: row.marketName,
        varietySlug: row.varietySlug,
        tableType: row.tableType,
        grade: row.grade,
        dataStatus: row.dataStatus,
      },
      { $setOnInsert: row },
      { upsert: true }
    );
  }

  console.log('Seeded catalog + strictly labelled demonstration records.');
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
