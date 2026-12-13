import { apiRequest } from './api.js'

export function getFavorites(signal) {
  return apiRequest('/api/favorites', { signal })
}

export function addFavorite(catId) {
  return apiRequest('/api/favorites', { method: 'POST', body: { catId } })
}

export function removeFavorite(catId) {
  return apiRequest(`/api/favorites/${catId}`, { method: 'DELETE' })
}
