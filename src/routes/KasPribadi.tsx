import { ArrowDownLeft, ArrowUpRight, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '../components/BottomNav'
import { Button, Empty, Field, Input, Modal, Select } from '../components/ui'
import { ringkasKas, useCreateKas, useDeleteKas, useKasTransactions } from '../hooks/useKas'
import {
  formatAngkaInput,
  formatBulan,
  formatRupiah,
  formatTanggal,
  monthKey,
  parseAngkaInput,
  todayISO,
} from '../lib/format'
import { KATEGORI_KAS, type KasType } from '../lib/types'

export default function KasPribadi() {
  const { data: items = [], isLoading } = useKasTransactions()
  const createKas = useCreateKas()
  const deleteKas = useDeleteKas()

  const [open, setOpen] = useState(false)
  const [bulan, setBulan] = useState(monthKey(todayISO()))
  const [filter, setFilter] = useState<'semua' | KasType>('semua')

  const [type, setType] = useState<KasType>('keluar')
  const [nominal, setNominal] = useState('')
  const [kategori, setKategori] = useState<string>(KATEGORI_KAS[0])
  const [note, setNote] = useState('')
  const [tanggal, setTanggal] = useState(todayISO())
  const [error, setError] = useState('')

  const summary = useMemo(() => ringkasKas(items, bulan), [items, bulan])

  const bulanTersedia = useMemo(() => {
    const set = new Set(items.map((t) => monthKey(t.date)))
    set.add(monthKey(todayISO()))
    return [...set].sort().reverse()
  }, [items])

  const terfilter = useMemo(
    () =>
      items.filter((t) => {
        if (monthKey(t.date) !== bulan) return false
        if (filter !== 'semua' && t.type !== filter) return false
        return true
      }),
    [items, bulan, filter],
  )

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const amount = parseAngkaInput(nominal)
    if (amount <= 0) return setError('Nominal harus lebih dari 0.')
    try {
      await createKas.mutateAsync({ type, amount, category: kategori, note, date: tanggal })
      setNominal('')
      setNote('')
      setTanggal(todayISO())
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan.')
    }
  }

  return (
    <div>
      <PageHeader
        title="Kas Pribadi"
        right={
          <Button variant="ghost" className="!px-2 !py-1" onClick={() => setOpen(true)}>
            <Plus size={18} />
          </Button>
        }
      />

      <div className="px-4 pt-4">
        <div className="glow rounded-2xl bg-accent p-4 text-black dark:bg-gradient-to-br dark:from-emerald-600 dark:to-emerald-900 dark:text-emerald-50">
          <p className="text-xs font-medium opacity-80">Sisa Saldo</p>
          <p className="mt-1 text-2xl font-bold">{formatRupiah(summary.saldo)}</p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-accent/25 bg-accent/10 p-3">
            <p className="flex items-center gap-1 text-xs text-accent-strong">
              <ArrowDownLeft size={14} /> Masuk
            </p>
            <p className="mt-1 font-semibold text-accent-strong">
              {formatRupiah(summary.masukBulanIni)}
            </p>
            <p className="text-[10px] text-muted">{formatBulan(bulan)}</p>
          </div>
          <div className="rounded-2xl border border-red-500/25 bg-red-500/10 p-3">
            <p className="flex items-center gap-1 text-xs text-red-500 dark:text-red-400">
              <ArrowUpRight size={14} /> Keluar
            </p>
            <p className="mt-1 font-semibold text-red-600 dark:text-red-300">
              {formatRupiah(summary.keluarBulanIni)}
            </p>
            <p className="text-[10px] text-muted">{formatBulan(bulan)}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Select value={bulan} onChange={(e) => setBulan(e.target.value)}>
            {bulanTersedia.map((b) => (
              <option key={b} value={b}>
                {formatBulan(b)}
              </option>
            ))}
          </Select>
          <Select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
            <option value="semua">Semua</option>
            <option value="masuk">Pemasukan</option>
            <option value="keluar">Pengeluaran</option>
          </Select>
        </div>

        {isLoading ? (
          <p className="mt-4 text-sm text-muted">Memuat…</p>
        ) : terfilter.length === 0 ? (
          <div className="mt-4">
            <Empty text="Belum ada transaksi bulan ini." />
          </div>
        ) : (
          <ul className="mt-4 space-y-2 pb-4">
            {terfilter.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={[
                      'flex h-9 w-9 items-center justify-center rounded-full',
                      t.type === 'masuk'
                        ? 'bg-accent/15 text-accent-strong'
                        : 'bg-red-500/15 text-red-500 dark:text-red-400',
                    ].join(' ')}
                  >
                    {t.type === 'masuk' ? (
                      <ArrowDownLeft size={16} />
                    ) : (
                      <ArrowUpRight size={16} />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-fg">{t.category}</p>
                    <p className="text-[11px] text-muted">
                      {formatTanggal(t.date)}
                      {t.note ? ` · ${t.note}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <p
                    className={
                      t.type === 'masuk'
                        ? 'text-sm font-semibold text-accent-strong'
                        : 'text-sm font-semibold text-red-500 dark:text-red-400'
                    }
                  >
                    {t.type === 'masuk' ? '+' : '−'}
                    {formatRupiah(Number(t.amount))}
                  </p>
                  <button
                    onClick={() => deleteKas.mutate(t.id)}
                    className="text-muted hover:text-red-500"
                    aria-label="Hapus"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Modal open={open} title="Tambah Transaksi" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setType('masuk')}
              className={[
                'rounded-xl border px-3 py-2 text-sm font-medium',
                type === 'masuk'
                  ? 'border-accent-text bg-accent/15 text-accent-strong'
                  : 'border-border text-muted',
              ].join(' ')}
            >
              Pemasukan
            </button>
            <button
              type="button"
              onClick={() => setType('keluar')}
              className={[
                'rounded-xl border px-3 py-2 text-sm font-medium',
                type === 'keluar'
                  ? 'border-red-500 bg-red-500/15 text-red-500 dark:text-red-400'
                  : 'border-border text-muted',
              ].join(' ')}
            >
              Pengeluaran
            </button>
          </div>

          <Field label="Nominal (Rp)">
            <Input
              value={nominal}
              onChange={(e) => setNominal(formatAngkaInput(e.target.value))}
              placeholder="0"
              inputMode="numeric"
            />
          </Field>

          <Field label="Kategori">
            <Select value={kategori} onChange={(e) => setKategori(e.target.value)}>
              {KATEGORI_KAS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Tanggal">
            <Input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
          </Field>

          <Field label="Catatan (opsional)">
            <Input value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>

          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

          <Button type="submit" className="w-full" disabled={createKas.isPending}>
            {createKas.isPending ? 'Menyimpan…' : 'Simpan'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}
