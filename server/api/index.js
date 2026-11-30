import app from '../src/app.js';
import { connectToDatabase } from '../src/config/database.js';

const frontendOrigin = 'https://style-fit-frontend.vercel.app';
const corsHeaders = {
  'Access-Control-Allow-Origin': frontendOrigin,
  'Access-Control-Allow-Methods': 'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

let databaseConnection;

export default async function handler(request, response) {
  for (const [name, value] of Object.entries(corsHeaders)) {
    response.setHeader(name, value);
  }

  if (request.method === 'OPTIONS') {
    response.statusCode = 204;
    return response.end();
  }

  try {
    databaseConnection ??= connectToDatabase(process.env.MONGODB_URI);
    await databaseConnection;
    return app(request, response);
  } catch (error) {
    databaseConnection = undefined;
    console.error('Could not connect to MongoDB:', error.message);
    return response.status(503).json({ message: 'Backend database unavailable.' });
  }
}
