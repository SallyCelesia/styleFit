import { deleteOutfitComponent, listOutfitComponents, saveOutfitComponent } from '../services/outfitComponentService.js';

export async function getOutfitComponents(request, response) {
  return response.status(200).json({ data: await listOutfitComponents() });
}

function validateComponent(input) {
  return input && typeof input.name === 'string' && input.name.trim()
    && ['Neck', 'Sleeve', 'Bottom'].includes(input.type)
    && typeof input.description === 'string' && input.description.trim()
    && typeof input.image === 'string' && input.image.trim();
}

export async function createOutfitComponent(request, response) {
  const input = request.body ?? {};
  if (!validateComponent(input)) return response.status(400).json({ message: 'Name, section, description, and image are required.' });
  const component = await saveOutfitComponent(null, input);
  return response.status(201).json({ data: component });
}

export async function updateOutfitComponent(request, response) {
  const input = request.body ?? {};
  if (!validateComponent(input)) return response.status(400).json({ message: 'Name, section, description, and image are required.' });
  const component = await saveOutfitComponent(request.params.componentId, input);
  return response.status(200).json({ data: component });
}

export async function removeOutfitComponent(request, response) {
  const removed = await deleteOutfitComponent(request.params.componentId);
  if (!removed) return response.status(404).json({ message: 'Outfit component not found.' });
  return response.status(200).json({ message: 'Outfit component deleted.' });
}
