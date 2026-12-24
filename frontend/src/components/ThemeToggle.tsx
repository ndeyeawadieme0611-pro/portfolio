import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../theme/useTheme'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const Icon = theme === 'dark' ? Sun : Moon

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'}
      className="cursor-pointer rounded-full border border-border bg-surface p-2.5 text-muted hover:text-accent"
    >
      <Icon aria-hidden="true" size={20} />
    </button>
  )
}
