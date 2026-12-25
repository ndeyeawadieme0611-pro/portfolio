import type { ContactMessage, Cv, Health } from './types'

const API_URL = import.meta.env.VITE_API_URL

/** Le réveil de l'API peut prendre une minute : au-delà de ce délai, on abandonne l'envoi. */
const CONTACT_TIMEOUT_MS = 90_000

/** Réponse d'erreur de l'API, avec son code HTTP. */
export class ApiError extends Error {
  readonly status: number

  constructor(request: string, status: number) {
    super(`${request} : ${status}`)
    this.status = status
  }
}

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

export async function sendContactMessage(message: ContactMessage): Promise<void> {
  const response = await apiFetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(CONTACT_TIMEOUT_MS),
  })
  if (!response.ok) throw new ApiError('POST /api/contact', response.status)
}
