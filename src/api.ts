import type { ApiRequest, ApiResponse } from './types'

export async function callHoroscopeAPI(payload: ApiRequest): Promise<ApiResponse> {
  const res = await fetch('/api/horoscope', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
  if (!res.ok) {
    const t = await res.text()
    throw new Error(`API error ${res.status}: ${t}`)
  }
  return res.json()
}
