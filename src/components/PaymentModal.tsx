import { useState } from 'react'
import { formatAngkaInput, formatRupiah, parseAngkaInput, todayISO } from '../lib/format'
import { useAddPayment } from '../hooks/useLoans'
import type { LoanWithStats } from '../lib/types'
import { Button, Field, Input, Modal } from './ui'

export default function PaymentModal({
  open,
  onClose,
  loan,
  borrowerName,
}: {
  open: boolean
  onClose: () => void
  loan: LoanWithStats
  borrowerName: string
}) {
  const addPayment = useAddPayment()
  const [nominal, setNominal] = useState('')
  const [tanggal, setTanggal] = useState(todayISO())
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const amount = parseAngkaInput(nominal)
    if (amount <= 0) return setError('Nominal bayar harus lebih dari 0.')
    if (amount > loan.remaining) {
      return setError(`Melebihi sisa utang (${formatRupiah(loan.remaining)}).`)
    }
    try {
      await addPayment.mutateAsync({
        loan_id: loan.id,
        amount,
        paid_at: tanggal,
        note: note || null,
      })
      setNominal('')
      setNote('')
      setTanggal(todayISO())
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan.')
    }
  }

  return (
    <Modal open={open} title="Bayar / Cicil" onClose={onClose}>
      <div className="mb-3 rounded-xl bg-surface2 p-3 text-sm">
        <p className="text-fg">
          {borrowerName} · {loan.category}
        </p>
        <p className="text-muted">
          Sisa utang:{' '}
          <span className="font-semibold text-accent-strong">
            {formatRupiah(loan.remaining)}
          </span>
        </p>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Nominal Bayar (Rp)">
          <Input
            value={nominal}
            onChange={(e) => setNominal(formatAngkaInput(e.target.value))}
            placeholder="0"
            inputMode="numeric"
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          {[50_000, 100_000, 200_000].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setNominal(formatAngkaInput(String(v)))}
              className="rounded-lg border border-border px-2.5 py-1 text-xs text-muted hover:text-fg"
            >
              {formatRupiah(v)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setNominal(formatAngkaInput(String(loan.remaining)))}
              className="rounded-lg border border-accent-text px-2.5 py-1 text-xs text-accent-strong"
          >
            Lunasi
          </button>
        </div>
        <Field label="Tanggal Bayar">
          <Input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
        </Field>
        <Field label="Catatan (opsional)">
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="cth: transfer DANA" />
        </Field>

        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

        <Button type="submit" className="w-full" disabled={addPayment.isPending}>
          {addPayment.isPending ? 'Menyimpan…' : 'Simpan Pembayaran'}
        </Button>
      </form>
    </Modal>
  )
}
