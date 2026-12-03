// Tenký wrapper nad fetch pro volání REST API pod /api.
const BASE = '/api';

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // Server vrací chyby jako { error: "..." }
    throw new Error(data?.error || `Chyba ${res.status}`);
  }
  return data;
}

export const api = {
  health: () => request('/v1/health'),
  listPlaces: () => request('/places'),
  getPlace: (id) => request(`/places/${id}`),
  createPlace: (place) => request('/places', { method: 'POST', body: place }),
  updatePlace: (id, place) => request(`/places/${id}`, { method: 'PUT', body: place }),
  deletePlace: (id) => request(`/places/${id}`, { method: 'DELETE' }),
};
