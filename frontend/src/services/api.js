const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

export async function apiRequest(path, { method = 'GET', body, signal } = {}) {
  let response
  try {
    response = await fetch(`${apiUrl}${path}`, {
      method,
      credentials: 'include',
      signal,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('No pudimos conectar con KittyHome. Revisá tu conexión e intentá nuevamente.')
  }

  if (response.status === 401) {
    const error = new Error('Tu sesión venció. Iniciá sesión nuevamente.')
    error.status = 401
    throw error
  }
  if (response.status === 204) return null

  let data
  try {
    data = await response.json()
  } catch {
    throw new Error('No pudimos interpretar la respuesta de KittyHome. Intentá nuevamente.')
  }
  if (!response.ok) {
    const error = new Error(typeof data?.message === 'string' ? data.message : 'No pudimos completar la solicitud.')
    error.status = response.status
    throw error
  }
  return data
}
