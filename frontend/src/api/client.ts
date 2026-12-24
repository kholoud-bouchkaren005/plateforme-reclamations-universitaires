export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

function csrfToken(): string | undefined {
  return document.cookie
    .split('; ')
    .find((item) => item.startsWith('reclamations_csrftoken='))
    ?.split('=')
    .slice(1)
    .join('=')
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase()
  const headers = new Headers(init.headers)
  if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method)) {
    const token = csrfToken()
    if (token) headers.set('X-CSRFToken', decodeURIComponent(token))
  }
  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers,
    credentials: 'same-origin',
  })
  if (!response.ok) throw new ApiError(response.status, `API request failed (${response.status})`)
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}
