import { HandCoins, Plus } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import BannerJatuhTempo from '../components/BannerJatuhTempo'
import LoanForm from '../components/LoanForm'
import { PageHeader } from '../components/BottomNav'
import ThemeToggle from '../components/ThemeToggle'
import { Button } from '../components/ui'
import { groupByBorrower, useLoans } from '../hooks/useLoans'
import { formatRupiah } from '../lib/format'
import { hitungJatuhTempo } from '../lib/jatuhTempo'

export default function Dashboard() {
  const { data: loans = [], isLoading } = useLoans()
  const [openForm, setOpenForm] = useState(false)

  const groups = useMemo(() => groupByBorrower(loans), [loans])
  const nameOf = useCallback(
    (id: string) => groups.find((g) => g.borrower.id === id)?.borrower.name ?? '-',
    [groups],
  )
  const tempo = useMemo(() => hitungJatuhTempo(loans, nameOf), [loans, nameOf])

  const totalPiutang = groups.reduce((s, g) => s + g.totalRemaining, 0)
  const belumLunas = groups.filter((g) => g.totalRemaining > 0)

  return (
    <div>
      <PageHeader title="Dashboard" right={<ThemeToggle />} />
      <BannerJatuhTempo items={tempo} />

      <div className="px-4 pt-4">
        <div className="glow rounded-2xl bg-accent p-4 text-black dark:bg-gradient-to-br dark:from-emerald-600 dark:to-emerald-900 dark:text-emerald-50">
          <p className="text-xs font-medium opacity-80">Total Piutang Berjalan</p>
          <p className="mt-1 text-3xl font-bold">{formatRupiah(totalPiutang)}</p>
          <p className="mt-1 text-xs opacity-80">
            {belumLunas.length} orang belum lunas
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted">Per Orang</h2>
          <Button variant="ghost" className="!px-2 !py-1" onClick={() => setOpenForm(true)}>
            <Plus size={16} /> Talangan
          </Button>
        </div>

        {isLoading ? (
          <p className="mt-3 text-sm text-muted">Memuat…</p>
        ) : groups.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted">
            Belum ada talangan. Tap tombol di atas.
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {groups.map((g) => (
              <li key={g.borrower.id}>
                <Link
                  to={`/talangan/${g.borrower.id}`}
                  className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface2 text-accent-text">
                      <HandCoins size={18} />
                    </span>
                    <div>
                      <p className="font-medium text-fg">{g.borrower.name}</p>
                      <p className="text-xs text-muted">
                        {g.loans.length} transaksi
                        {g.hasOverdue ? ' · ada tempo lewat' : ''}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p
                      className={
                        g.totalRemaining > 0
                          ? 'font-semibold text-amber-700 dark:text-amber-400'
                          : 'font-semibold text-accent-strong'
                      }
                    >
                      {formatRupiah(g.totalRemaining)}
                    </p>
                    <p className="text-[11px] text-muted">
                      {g.totalRemaining > 0 ? 'Sisa' : 'Lunas'}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <LoanForm open={openForm} onClose={() => setOpenForm(false)} />
    </div>
  )
}
