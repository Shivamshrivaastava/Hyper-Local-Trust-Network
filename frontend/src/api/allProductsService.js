import { request } from './api';

export async function fetchAllProducts(page = 0, limit = 100) {
  const params = new URLSearchParams({
    limit: String(limit),
    skip: String(page * limit)
  });
  return request(`/items/all?${params.toString()}`);
}

export async function fetchProductsByCategory(category, page = 0, limit = 100) {
  const params = new URLSearchParams({
    category,
    limit: String(limit),
    skip: String(page * limit)
  });
  return request(`/items/category?${params.toString()}`);
}
