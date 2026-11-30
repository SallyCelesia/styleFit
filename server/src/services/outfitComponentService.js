import { randomUUID } from 'node:crypto';
import OutfitComponent from '../models/OutfitComponent.js';

export function listOutfitComponents() {
  return OutfitComponent.find().sort({ type: 1, name: 1 }).select('-_id').lean();
}

export async function saveOutfitComponent(id, input) {
  const componentId = id ?? randomUUID();
  return OutfitComponent.findOneAndUpdate(
    { id: componentId },
    { $set: { id: componentId, name: input.name.trim(), type: input.type, description: input.description.trim(), image: input.image } },
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true },
  ).select('-_id').lean();
}

export async function deleteOutfitComponent(id) {
  const result = await OutfitComponent.deleteOne({ id });
  return result.deletedCount > 0;
}
