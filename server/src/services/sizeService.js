import SizeChart from '../models/SizeChart.js';

const measurementKeys = ['bust', 'waist', 'hips'];

export async function getSizeChart() {
  return SizeChart.find().select('-_id').sort({ bust: 1 }).lean();
}

export async function getSizeRecommendation(dress, bodyMeasurements) {
  const sizeRows = await getSizeChart();

  // Recommend the first size whose garment measurements fit all supplied measurements.
  for (const sizeRow of sizeRows) {
    const fitsAllAreas = measurementKeys.every((area) => {
      const designEase = dress.designEase[area] ?? 0;
      const garmentMeasurement = sizeRow[area] + designEase;
      return garmentMeasurement >= bodyMeasurements[area];
    });

    if (fitsAllAreas) {
      return sizeRow;
    }
  }

  return null;
}

export async function getFitCheck(dress, sizeName, bodyMeasurements) {
  const selectedSize = await SizeChart.findOne({ size: sizeName }).select('-_id').lean();
  if (!selectedSize) return null;

  const areas = measurementKeys.map((area) => {
    const designEase = dress.designEase[area] ?? 0;
    const garmentMeasurement = selectedSize[area] + designEase;
    const ease = garmentMeasurement - bodyMeasurements[area];

    let fit = 'Relaxed';
    if (ease < 0) fit = 'Too tight';
    else if (ease < 1.5) fit = 'Snug';
    else if (ease < 8) fit = 'Good fit';

    return {
      area,
      bodyMeasurement: bodyMeasurements[area],
      garmentMeasurement,
      ease,
      fit,
    };
  });

  return { size: selectedSize.size, ukSize: selectedSize.ukSize, areas };
}