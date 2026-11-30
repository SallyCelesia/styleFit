import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from './src/app.js';
import { connectToDatabase, disconnectFromDatabase } from './src/config/database.js';

const currentFilePath = fileURLToPath(import.meta.url);
const serverFolderPath = path.dirname(currentFilePath);
dotenv.config({ path: path.join(serverFolderPath, '.env') });

const port = Number(process.env.PORT) || 5000;

async function startServer() {
  // Start accepting API requests only after MongoDB is connected.
  await connectToDatabase(process.env.MONGODB_URI);
  const httpServer = app.listen(port, () => {
    console.log(`StyleFit API is listening at http://localhost:${port}`);
  });

  async function stopServer(signalName) {
    console.log(`${signalName} received. Closing the API and MongoDB connection.`);
    httpServer.close(async () => {
      await disconnectFromDatabase();
      process.exit(0);
    });
  }

  process.once('SIGINT', () => stopServer('SIGINT'));
  process.once('SIGTERM', () => stopServer('SIGTERM'));
}

startServer().catch((error) => {
  console.error('Could not start the StyleFit API:', error.message);
  process.exitCode = 1;
});