import app from '../src/app.js';
import { connectToDatabase } from '../src/config/database.js';
import { allowedOrigins, corsOptions } from '../src/config/cors.js';

function applyCorsHeaders(request, response) {
  const origin = request.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    response.setHeader('Access-Control-Allow-Origin', origin);
  }
  response.setHeader('Access-Control-Allow-Methods', corsOptions.methods.join(', '));
  response.setHeader('Access-Control-Allow-Headers', corsOptions.allowedHeaders.join(', '));
  response.setHeader('Vary', 'Origin');
}

let databaseConnection;

export default async function handler(request, response) {
  applyCorsHeaders(request, response);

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
