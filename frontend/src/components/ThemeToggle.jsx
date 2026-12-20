import { Moon, Sun } from 'lucide-react'

import { useTheme } from '../hooks/useTheme.jsx'

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme()
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-soft transition-colors hover:bg-sunken hover:text-text ${className}`}
    >
      {isDark ? <Sun className="size-[1.1rem]" aria-hidden /> : <Moon className="size-[1.1rem]" aria-hidden />}
    </button>
  )
}
