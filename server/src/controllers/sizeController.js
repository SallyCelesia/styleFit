import { getAllDresses, getDressById } from '../services/dressService.js';
import { getFitCheck, getSizeChart, getSizeRecommendation } from '../services/sizeService.js';

export async function listSizes(request, response) {
  const sizeChart = await getSizeChart();
  response.status(200).json({ data: sizeChart });
}

export async function recommendSize(request, response) {
  const { dressId, measurements } = request.body;

  if (!dressId || !measurements) {
    return response.status(400).json({ message: 'dressId and measurements are required.' });
  }

  const requiredAreas = ['bust', 'waist', 'hips'];
  const hasEveryArea = requiredAreas.every((area) => Number.isFinite(measurements[area]));
  if (!hasEveryArea) {
    return response.status(400).json({ message: 'measurements must include numeric bust, waist, and hips values.' });
  }

  const dress = await getDressById(dressId);
  if (!dress) {
    return response.status(404).json({ message: 'Dress not found.' });
  }

  const recommendation = await getSizeRecommendation(dress, measurements);
  return response.status(200).json({
    data: {
      dressId,
      recommendedSize: recommendation?.size ?? null,
      ukSize: recommendation?.ukSize ?? null,
      message: recommendation ? 'A size was found for these measurements.' : 'Measurements are above the available size range.',
    },
  });
}

export async function checkFit(request, response) {
  const { dressId, size, measurements } = request.body;

  if (!dressId || !size || !measurements) {
    return response.status(400).json({ message: 'dressId, size, and measurements are required.' });
  }

  const requiredAreas = ['bust', 'waist', 'hips'];
  const hasEveryArea = requiredAreas.every((area) => Number.isFinite(measurements[area]));
  if (!hasEveryArea) {
    return response.status(400).json({ message: 'measurements must include numeric bust, waist, and hips values.' });
  }

  const dress = await getDressById(dressId);
  if (!dress) {
    return response.status(404).json({ message: 'Dress not found.' });
  }

  const fitCheck = await getFitCheck(dress, size, measurements);
  if (!fitCheck) {
    return response.status(404).json({ message: 'Size not found.' });
  }

  return response.status(200).json({ data: { dressId, ...fitCheck } });
}