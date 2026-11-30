import { randomUUID } from 'node:crypto';
import FittingSession from '../models/FittingSession.js';

export async function getAllFittingSessions() {
  return FittingSession.find().sort({ createdAt: -1 }).select('-_id').lean();
}

export async function getFittingSessionById(sessionId) {
  return FittingSession.findOne({ id: sessionId }).select('-_id').lean();
}

export async function createFittingSession(sessionDetails) {
  const now = new Date();
  const fittingSession = await FittingSession.create({
    id: randomUUID(),
    ...sessionDetails,
    createdAt: now,
    updatedAt: now,
  });

  // Convert the Mongoose document into a plain API response object.
  const sessionData = fittingSession.toObject();
  delete sessionData._id;
  delete sessionData.__v;
  return sessionData;
}

export async function updateFittingSession(sessionId, changes) {
  return FittingSession.findOneAndUpdate(
    { id: sessionId },
    { $set: changes },
    { returnDocument: 'after', runValidators: true },
  ).select('-_id').lean();
}

export async function deleteFittingSession(sessionId) {
  const deleteResult = await FittingSession.deleteOne({ id: sessionId });
  return deleteResult.deletedCount > 0;
}