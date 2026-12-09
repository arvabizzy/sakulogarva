import { HandCoins, LayoutDashboard, Settings, Wallet } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const items = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/talangan', label: 'Talangan', icon: HandCoins, end: false },
  { to: '/kas', label: 'Kas', icon: Wallet, end: false },
  { to: '/pengaturan', label: 'Atur', icon: Settings, end: false },
]

export default function BottomNav() {
  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur safe-bottom">
      <ul className="mx-auto flex max-w-md">
        {items.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                [
                  'flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition-colors',
                  isActive ? 'text-accent-strong' : 'text-muted',
                ].join(' ')
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={22} strokeWidth={2} className={isActive ? 'glow-icon' : ''} />
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function PageHeader({
  title,
  right,
}: {
  title: string
  right?: React.ReactNode
}) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-surface/95 px-4 py-3 backdrop-blur safe-top">
      <h1 className="text-lg font-semibold text-fg">{title}</h1>
      {right}
    </header>
  )
}
