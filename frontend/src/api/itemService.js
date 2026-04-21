import { request } from './api';

export async function fetchNearbyItems(location, radius, q = '') {
  const params = new URLSearchParams({
    lat: String(location.lat),
    lng: String(location.lng),
    radius: String(radius)
  });
  if (q) params.set('q', q);

  return request(`/items?${params.toString()}`);
}

export async function fetchAllProducts({ limit = 1200, skip = 0, category, q } = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
    skip: String(skip)
  });

  if (category) params.set('category', category);
  if (q) params.set('q', q);

  return request(`/items/all?${params.toString()}`);
}
