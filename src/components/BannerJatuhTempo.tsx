import { AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { JatuhTempoItem } from '../lib/jatuhTempo'
import { formatRupiah, formatTanggal } from '../lib/format'

export default function BannerJatuhTempo({ items }: { items: JatuhTempoItem[] }) {
  if (!items.length) return null
  return (
    <div className="mx-4 mt-4 rounded-2xl border border-red-500/40 bg-red-500/10 p-3">
      <div className="flex items-center gap-2 text-red-600 dark:text-red-300">
        <AlertTriangle size={18} />
        <span className="text-sm font-semibold">
          {items.length} talangan perlu ditagih
        </span>
      </div>
      <ul className="mt-2 space-y-1.5">
        {items.map(({ loan, days, borrowerName }) => (
          <li key={loan.id} className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm text-fg">{borrowerName}</p>
              <p className="text-[11px] text-red-600 dark:text-red-300/90">
                {days < 0
                  ? `Terlambat ${Math.abs(days)} hari`
                  : days === 0
                    ? 'Jatuh tempo hari ini'
                    : 'Jatuh tempo besok'}{' '}
                · {formatTanggal(loan.due_date)} · {formatRupiah(loan.remaining)}
              </p>
            </div>
            <Link
              to={`/talangan/${loan.borrower_id}`}
              className="shrink-0 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white"
            >
              Lihat
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
