import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import env from './config/env.js';
import { ensureSeededIfEmpty } from './utils/seedData.js';

let server;

async function startServer() {
  try {
    await connectDB();
    await ensureSeededIfEmpty();

    server = app.listen(env.port, () => {
      console.log(`Server running on http://localhost:${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
