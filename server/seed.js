import { connectDB, disconnectDB } from './config/db.js';
import { seedDatabase } from './utils/seedData.js';

async function runSeed() {
  try {
    await connectDB();
    const summary = await seedDatabase({ reset: true });
    console.log('Database reset and seeded successfully:', summary);
    console.log('Demo Admin:    admin@shopnova.demo / Admin@123');
    console.log('Demo Customer: customer@shopnova.demo / Customer@123');
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    await disconnectDB();
    process.exit(1);
  }
}

runSeed();
