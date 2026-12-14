import app from '../server/app.js';
import { connectDB } from '../server/config/db.js';
import { ensureSeededIfEmpty } from '../server/utils/seedData.js';

let initPromise = null;

async function ensureReady() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDB();
      await ensureSeededIfEmpty();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
}

export default async function handler(req, res) {
  await ensureReady();
  return app(req, res);
}
