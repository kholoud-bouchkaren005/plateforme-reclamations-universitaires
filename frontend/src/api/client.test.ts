import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, apiFetch, buildApiUrl } from './client'
import type { ApiHealth } from './types'

describe('api client', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('keeps relative paths when VITE_API_URL is unset', () => {
    expect(buildApiUrl('/api/v1/health/')).toBe('/api/v1/health/')
  })

  it('prefixes relative paths when VITE_API_URL is set', () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:8000/')
    expect(buildApiUrl('/api/v1/health/')).toBe('http://localhost:8000/api/v1/health/')
    expect(buildApiUrl('api/v1/health/')).toBe('http://localhost:8000/api/v1/health/')
  })

  it('fetches mocked health endpoint via MSW', async () => {
    const data = await apiFetch<ApiHealth>('/api/v1/health/')
    expect(data).toEqual({ status: 'ok' })
  })

  it('throws ApiError on failed response', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(null, { status: 500 }))

    await expect(apiFetch('/api/v1/health/')).rejects.toThrow(ApiError)
    fetchSpy.mockRestore()
  })
})
