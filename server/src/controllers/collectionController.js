import { getAllCollections, getCollectionById } from '../services/collectionService.js';

export async function listCollections(request, response) {
  const collections = await getAllCollections();
  response.status(200).json({ data: collections });
}

export async function getCollection(request, response) {
  const collection = await getCollectionById(request.params.collectionId);

  if (!collection) {
    return response.status(404).json({ message: 'Collection not found.' });
  }

  return response.status(200).json({ data: collection });
}