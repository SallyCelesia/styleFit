import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcrypt';
import { connectToDatabase, disconnectFromDatabase } from '../src/config/database.js';
import Customer from '../src/models/Customer.js';
import Collection from '../src/models/Collection.js';
import Dress from '../src/models/Dress.js';
import SizeChart from '../src/models/SizeChart.js';
import FittingSession from '../src/models/FittingSession.js';
import { readJsonFile } from '../src/utils/jsonFileStore.js';

const currentFilePath = fileURLToPath(import.meta.url);
const serverFolderPath = path.resolve(path.dirname(currentFilePath), '..');
dotenv.config({ path: path.join(serverFolderPath, '.env') });

const bcryptRounds = 12;

async function upsertRows(model, rows, keyName) {
  if (rows.length === 0) {
    console.log(`${model.modelName}: no JSON rows to seed.`);
    return;
  }

  const bulkOperations = rows.map((row) => ({
    updateOne: {
      filter: { [keyName]: row[keyName] },
      update: { $set: row },
      upsert: true,
    },
  }));

  const result = await model.bulkWrite(bulkOperations);
  console.log(`${model.modelName}: seeded ${result.upsertedCount} new and updated ${result.modifiedCount} existing records.`);
}

async function seedAdminAccount() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in server/.env before seeding.');
  }

  // Only the bcrypt hash is stored in MongoDB. The plain password stays in .env.
  const passwordHash = await bcrypt.hash(password, bcryptRounds);
  await Customer.findOneAndUpdate(
    { email },
    { $set: { name: process.env.ADMIN_NAME?.trim() || 'StyleFit Admin', email, passwordHash, role: 'admin' } },
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true },
  );

  console.log(`Admin account is ready: ${email}`);
}

async function seedCustomerAccount() {
  const name = process.env.CUSTOMER_NAME?.trim() || 'StyleFit Customer';
  const email = process.env.CUSTOMER_EMAIL?.trim().toLowerCase();
  const password = process.env.CUSTOMER_PASSWORD;
  if (!email || !password) {
    throw new Error('CUSTOMER_EMAIL and CUSTOMER_PASSWORD must be set in server/.env before seeding.');
  }
  const passwordHash = await bcrypt.hash(password, bcryptRounds);
  await Customer.findOneAndUpdate(
    { email },
    { $set: { name, email, passwordHash } },
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true },
  );
  console.log(`Customer account is ready: ${email}`);
}

async function seedDatabase() {
  await connectToDatabase(process.env.MONGODB_URI);

  const collections = await readJsonFile('collections.json');
  const dresses = await readJsonFile('dresses.json');
  const sizeRows = await readJsonFile('size-chart.json');
  const fittingSessions = await readJsonFile('fitting-sessions.json');

  await upsertRows(Collection, collections, 'id');
  await upsertRows(Dress, dresses, 'id');
  await upsertRows(SizeChart, sizeRows, 'size');
  await upsertRows(FittingSession, fittingSessions, 'id');
  await seedAdminAccount();
  await seedCustomerAccount();
}

try {
  await seedDatabase();
  console.log('MongoDB seed completed.');
} catch (error) {
  console.error('MongoDB seed failed:', error.message);
  process.exit(1);
} finally {
  await disconnectFromDatabase();
}
