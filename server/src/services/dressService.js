import Dress from '../models/Dress.js';

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getAllDresses({ search = '', category = '', sort = '' } = {}) {
  const filter = {};
  if (category) filter.category = category;
  if (search) {
    const term = new RegExp(escapeRegExp(search.trim()), 'i');
    filter.$or = [
      { name: term }, { description: term }, { category: term },
      { fabric: term }, { color: term }, { tag: term },
    ];
  }
  const sortBy = sort === 'price-asc' ? { price: 1 }
    : sort === 'price-desc' ? { price: -1 }
      : sort === 'rating' ? { rating: -1 }
        : { id: 1 };
  return Dress.find(filter).select('-_id').sort(sortBy).lean();
}

export async function getDressById(dressId) {
  return Dress.findOne({ id: dressId }).select('-_id').lean();
}
