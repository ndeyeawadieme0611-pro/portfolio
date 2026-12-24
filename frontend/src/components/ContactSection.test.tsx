import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { ContactSection } from './ContactSection'

const MESSAGE = 'Bonjour, votre profil nous intéresse.'

function renderForm(fetchMock: typeof fetch) {
  vi.stubGlobal('fetch', fetchMock)
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ContactSection linkedinUrl="https://linkedin.com/in/awa" />
    </QueryClientProvider>,
  )
}
const field = (name: string) => screen.getByRole<HTMLInputElement>('textbox', { name })
const respond = (status: number) => vi.fn(async () => new Response('{}', { status }))

async function fillAndSend() {
  await userEvent.type(field('Nom'), 'Recruteuse')
  await userEvent.type(field('Email'), 'recrutement@example.com')
  await userEvent.type(field('Message'), MESSAGE)
  await userEvent.click(screen.getByRole('button', { name: 'Envoyer' }))
}

afterEach(() => vi.useRealTimers())

it('envoie le message, confirme et vide le formulaire', async () => {
  const fetchMock = vi.fn<typeof fetch>(async () => new Response('{}', { status: 201 }))
  renderForm(fetchMock)
  await fillAndSend()

  expect(await screen.findByText(/votre message est bien envoyé/)).toBeVisible()
  expect(field('Message')).toHaveValue('')
  const [url, init] = fetchMock.mock.calls[0]
  expect(url).toBe('http://api.test/api/contact')
  expect(init?.method).toBe('POST')
  expect(JSON.parse(String(init?.body))).toEqual({
    name: 'Recruteuse',
    email: 'recrutement@example.com',
    message: MESSAGE,
    website: '',
  })
})

it.each([
  [422, /Un champ n’est pas valide/],
  [429, /réessayez dans une heure/],
  [500, /n’a pas pu être envoyé/],
])('explique une erreur %i et garde le texte saisi', async (status, text) => {
  renderForm(respond(status))
  await fillAndSend()

  expect(await screen.findByText(text)).toBeVisible()
  expect(field('Message')).toHaveValue(MESSAGE)
  expect(screen.getByRole('link', { name: 'LinkedIn' })).toBeVisible()
})

it('explique une panne réseau', async () => {
  renderForm(vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch')))
  await fillAndSend()
  expect(await screen.findByText(/n’a pas pu être envoyé/)).toBeVisible()
})

it('prévient que l’API se réveille si l’envoi dure, sans double envoi possible', async () => {
  vi.useFakeTimers()
  const fetchMock = vi.fn<typeof fetch>(() => new Promise(() => {}))
  renderForm(fetchMock)
  const form = screen.getByRole('button', { name: 'Envoyer' }).closest('form')!

  fireEvent.submit(form)
  await act(() => vi.advanceTimersByTimeAsync(2900))
  expect(screen.getByRole('button', { name: 'Envoi en cours…' })).toBeVisible()
  expect(screen.queryByText(/se réveille/)).not.toBeInTheDocument()

  await act(() => vi.advanceTimersByTimeAsync(200))
  expect(screen.getByText(/se réveille, cela peut prendre une minute/)).toBeVisible()
  fireEvent.submit(form)
  expect(fetchMock).toHaveBeenCalledOnce()
})

it('cache le champ piège aux lecteurs d’écran et au clavier', () => {
  renderForm(respond(201))
  expect(screen.getAllByRole('textbox')).toHaveLength(3)
  expect(document.querySelector('[name=website]')).toHaveAttribute('tabindex', '-1')
})
