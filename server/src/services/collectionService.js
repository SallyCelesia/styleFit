import Collection from '../models/Collection.js';

export async function getAllCollections() {
  return Collection.find().select('-_id').sort({ id: 1 }).lean();
}

export async function getCollectionById(collectionId) {
  return Collection.findOne({ id: collectionId }).select('-_id').lean();
}