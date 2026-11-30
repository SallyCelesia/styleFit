export default function errorHandler(error, request, response, next) {
  console.error(error);

  // Give clients a useful status for invalid documents and duplicate unique values.
  if (error.name === 'ValidationError' || error.name === 'CastError' || error.type === 'entity.parse.failed') {
    return response.status(400).json({ message: error.message });
  }

  if (error.code === 11000) {
    return response.status(409).json({ message: 'A record with that unique value already exists.' });
  }

  return response.status(500).json({ message: 'An unexpected server error occurred.' });
}