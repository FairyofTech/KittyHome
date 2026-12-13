import { apiRequest } from './api.js'

export function getCats(filters = {}, signal) {
  const params = new URLSearchParams()
  for (const key of ['name', 'sex', 'minAge', 'maxAge', 'breed']) {
    const value = filters[key]
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      params.set(key, String(value).trim())
    }
  }
  const query = params.toString()
  return apiRequest(`/api/cats${query ? `?${query}` : ''}`, { signal })
}

export function getCat(id, signal) {
  return apiRequest(`/api/cats/${id}`, { signal })
}
