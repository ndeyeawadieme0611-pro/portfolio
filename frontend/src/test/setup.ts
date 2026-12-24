import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

beforeEach(() => {
  localStorage.clear()
  delete document.documentElement.dataset.theme
  // jsdom ne fournit pas matchMedia : on simule un appareil en thème clair, animations actives.
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  // jsdom ne fournit pas non plus IntersectionObserver : par défaut, rien n'entre dans l'écran.
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
})

afterEach(() => cleanup())
