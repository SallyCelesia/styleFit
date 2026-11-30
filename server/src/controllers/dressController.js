import { getAllDresses, getDressById } from '../services/dressService.js';

export async function listDresses(request, response) {
  const dresses = await getAllDresses({
    search: typeof request.query.search === 'string' ? request.query.search : '',
    category: typeof request.query.category === 'string' ? request.query.category : '',
    sort: typeof request.query.sort === 'string' ? request.query.sort : '',
  });
  response.status(200).json({ data: dresses });
}

export async function getDress(request, response) {
  const dress = await getDressById(request.params.dressId);

  if (!dress) {
    return response.status(404).json({ message: 'Dress not found.' });
  }

  return response.status(200).json({ data: dress });
}