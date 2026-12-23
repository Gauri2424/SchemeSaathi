const { connectDB, isDbConnected } = require('../config/db');
const Scheme = require('../models/Scheme');
const { VERIFIED_SCHEMES } = require('../data/verifiedSchemes');

async function seed() {
  await connectDB();
  if (!isDbConnected()) {
    console.error('[Seed] Cannot seed: MongoDB is not connected. Check MONGODB_URI in backend/.env');
    process.exit(1);
  }

  let upserted = 0;
  for (const scheme of VERIFIED_SCHEMES) {
    await Scheme.updateOne(
      { schemeId: scheme.schemeId },
      { $set: scheme },
      { upsert: true }
    );
    upserted += 1;
  }

  console.log(`[Seed] Successfully synced ${upserted} verified schemes into MongoDB.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
