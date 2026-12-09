import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
      title={isDark ? 'Tema: Gelap' : 'Tema: Terang'}
      className={`flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border text-muted transition hover:text-accent-strong active:scale-95 ${className}`}
    >
      {isDark ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  )
}

export function ThemeSegmented() {
  const { theme, setTheme } = useTheme()
  const opt = (value: 'light' | 'dark', label: string, Icon: typeof Sun) => {
    const active = theme === value
    return (
      <button
        type="button"
        onClick={() => setTheme(value)}
        className={[
          'flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium transition',
          active
            ? 'border-accent-text bg-accent/10 text-accent-strong'
            : 'border-border text-muted hover:text-fg',
        ].join(' ')}
      >
        <Icon size={16} /> {label}
      </button>
    )
  }
  return (
    <div className="flex gap-2">
      {opt('light', 'Terang', Sun)}
      {opt('dark', 'Gelap', Moon)}
    </div>
  )
}
