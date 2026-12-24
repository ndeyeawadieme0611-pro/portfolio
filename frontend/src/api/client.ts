import type { Cv, Health } from './types'

const API_URL = import.meta.env.VITE_API_URL

function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  if (!API_URL) return Promise.reject(new Error('VITE_API_URL n’est pas définie'))
  return fetch(`${API_URL}${path}`, init)
}

export async function fetchCv(signal?: AbortSignal): Promise<Cv> {
  const response = await apiFetch('/api/cv', { signal })
  if (!response.ok) throw new Error(`GET /api/cv : ${response.status}`)
  return response.json()
}

export async function fetchHealth(signal?: AbortSignal): Promise<Health> {
  const response = await apiFetch('/health', { signal })
  if (!response.ok) throw new Error(`GET /health : ${response.status}`)
  return response.json()
}
