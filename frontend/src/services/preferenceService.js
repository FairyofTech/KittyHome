import { apiRequest } from './api.js'

export function getPreferences(signal) {
  return apiRequest('/api/preferences', { signal })
}
