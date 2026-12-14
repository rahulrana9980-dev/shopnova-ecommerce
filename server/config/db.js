import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import env from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let memoryServer = null;

export async function connectDB(uriOverride = null) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const targetUri = uriOverride || env.mongoUri;

  try {
    await mongoose.connect(targetUri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return mongoose.connection;
  } catch (err) {
    const canFallback =
      !uriOverride && env.useLocalMongoFallback && env.nodeEnv !== 'production';

    if (!canFallback) {
      throw err;
    }

    console.warn(
      `Primary MongoDB unreachable (${err.message}). Starting local MongoDB fallback...`
    );

    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const localDbPath = path.resolve(__dirname, '..', '.local-db');
    const binaryDir = path.resolve(
      __dirname,
      '..',
      'node_modules',
      '.cache',
      'mongodb-memory-server'
    );
    fs.mkdirSync(localDbPath, { recursive: true });
    fs.mkdirSync(binaryDir, { recursive: true });

    memoryServer = await MongoMemoryServer.create({
      binary: {
        downloadDir: binaryDir,
      },
      instance: {
        dbName: 'ecommerce_capstone',
        dbPath: localDbPath,
        storageEngine: 'wiredTiger',
      },
    });

    const fallbackUri = memoryServer.getUri();
    await mongoose.connect(fallbackUri);
    console.log(`Local persistent MongoDB fallback connected (${localDbPath})`);
    return mongoose.connection;
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
