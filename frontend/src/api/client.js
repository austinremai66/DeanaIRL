// Thin wrapper around fetch() for talking to the Django API.
//
// Everything is requested as a relative path ("/api/products/") rather than
// a full URL like "http://127.0.0.1:8000/api/products/". In dev, Vite's
// proxy (see vite.config.js) forwards /api/* to Django. That means this
// file doesn't need to know or care what host/port Django is running on.

const BASE_URL = '/api'

/**
 * Runs a fetch() against the API and throws a readable Error if the
 * response isn't ok, instead of leaving every caller to check
 * response.ok itself. DRF returns JSON error bodies (e.g. field
 * validation messages), so we try to surface that JSON in the error
 * message rather than just a generic "400 Bad Request".
 */
async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  if (!response.ok) {
    let detail
    try {
      detail = JSON.stringify(await response.json())
    } catch {
      detail = response.statusText
    }
    throw new Error(`Request to ${path} failed (${response.status}): ${detail}`)
  }

  // 204 No Content etc. would have no body to parse.
  if (response.status === 204) return null
  return response.json()
}

export function getProducts() {
  return request('/products/')
}

export function getProduct(slug) {
  return request(`/products/${slug}/`)
}

export function createOrder(order) {
  return request('/orders/', {
    method: 'POST',
    body: JSON.stringify(order),
  })
}

export function getOrder(id) {
  return request(`/orders/${id}/`)
}
