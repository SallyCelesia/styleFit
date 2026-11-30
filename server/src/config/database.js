import mongoose from 'mongoose';

export async function connectToDatabase(connectionString) {
  if (!connectionString) {
    throw new Error('MONGODB_URI is missing. Add it to the server .env file.');
  }

  // Mongoose keeps one shared connection pool for the whole Node process.
  await mongoose.connect(connectionString);
  console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);
}

export async function disconnectFromDatabase() {
  await mongoose.disconnect();
}