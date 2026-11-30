import { getAllDresses, getDressById } from '../services/dressService.js';
import {
  createFittingSession,
  deleteFittingSession,
  getAllFittingSessions,
  getFittingSessionById,
  updateFittingSession,
} from '../services/fittingSessionService.js';

function isValidMeasurements(measurements) {
  return measurements && ['height', 'bust', 'waist', 'hips'].every((area) => Number.isFinite(measurements[area]));
}

export async function listFittingSessions(request, response) {
  const sessions = await getAllFittingSessions();
  response.status(200).json({ data: sessions });
}

export async function getFittingSession(request, response) {
  const session = await getFittingSessionById(request.params.sessionId);
  if (!session) return response.status(404).json({ message: 'Fitting session not found.' });
  return response.status(200).json({ data: session });
}

export async function createSession(request, response) {
  const { dressId, size, color, measurements } = request.body;

  if (!dressId || !size || !color || !isValidMeasurements(measurements)) {
    return response.status(400).json({ message: 'dressId, size, color, and numeric height, bust, waist, and hips measurements are required.' });
  }

  const dress = await getDressById(dressId);
  if (!dress) return response.status(404).json({ message: 'Dress not found.' });
  const savedColor = dress.colors.find((item) => item.name === color);
  if (!savedColor) return response.status(400).json({ message: 'The selected color is not available for this dress.' });

  const session = await createFittingSession({ dressId, size, color, measurements });
  return response.status(201).json({ data: session });
}

export async function updateSession(request, response) {
  const { size, color, measurements } = request.body;
  const changes = {};

  if (size !== undefined) changes.size = size;
  if (measurements !== undefined) {
    if (!isValidMeasurements(measurements)) {
      return response.status(400).json({ message: 'measurements must include numeric height, bust, waist, and hips values.' });
    }
    changes.measurements = measurements;
  }
  if (color !== undefined) changes.color = color;

  const existingSession = await getFittingSessionById(request.params.sessionId);
  if (!existingSession) return response.status(404).json({ message: 'Fitting session not found.' });

  const dress = await getDressById(existingSession.dressId);
  if (changes.color && !dress.colors.some((item) => item.name === changes.color)) {
    return response.status(400).json({ message: 'The selected color is not available for this dress.' });
  }

  const session = await updateFittingSession(request.params.sessionId, changes);
  return response.status(200).json({ data: session });
}

export async function deleteSession(request, response) {
  const wasDeleted = await deleteFittingSession(request.params.sessionId);
  if (!wasDeleted) return response.status(404).json({ message: 'Fitting session not found.' });
  return response.status(200).json({ message: 'Fitting session deleted.' });
}