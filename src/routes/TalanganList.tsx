import { HandCoins, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/BottomNav'
import LoanForm from '../components/LoanForm'
import { Button, Empty, Input } from '../components/ui'
import { groupByBorrower, useLoans } from '../hooks/useLoans'
import { formatRupiah } from '../lib/format'

export default function TalanganList() {
  const { data: loans = [], isLoading } = useLoans()
  const [openForm, setOpenForm] = useState(false)
  const [q, setQ] = useState('')

  const groups = useMemo(() => {
    const all = groupByBorrower(loans)
    const key = q.trim().toLowerCase()
    if (!key) return all
    return all.filter((g) => g.borrower.name.toLowerCase().includes(key))
  }, [loans, q])

  return (
    <div>
      <PageHeader
        title="Talangan"
        right={
          <Button variant="ghost" className="!px-2 !py-1" onClick={() => setOpenForm(true)}>
            <Plus size={18} />
          </Button>
        }
      />

      <div className="px-4 pt-4">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama…"
            className="!pl-9"
          />
        </div>

        {isLoading ? (
          <p className="mt-4 text-sm text-muted">Memuat…</p>
        ) : groups.length === 0 ? (
          <div className="mt-4">
            <Empty text={q ? 'Nama tidak ditemukan.' : 'Belum ada talangan.'} />
          </div>
        ) : (
          <ul className="mt-4 space-y-2">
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
                      <p className="text-xs text-muted">{g.loans.length} transaksi</p>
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
