import { Copy, Download, MessageCircle, Pencil, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '../components/BottomNav'
import PaymentModal from '../components/PaymentModal'
import ReceiptCard from '../components/ReceiptCard'
import { Button, Empty, Modal } from '../components/ui'
import { useLoans } from '../hooks/useLoans'
import { usePaymentMethods } from '../hooks/usePaymentMethods'
import { formatRupiah, formatTanggal } from '../lib/format'
import type { LoanWithStats } from '../lib/types'
import { bukaWhatsApp, salinTeks, susunTeksTagihan } from '../lib/whatsapp'

export default function TalanganDetail() {
  const { borrowerId } = useParams()
  const { data: loans = [], isLoading } = useLoans()
  const { data: methods = [] } = usePaymentMethods()

  const [payTarget, setPayTarget] = useState<LoanWithStats | null>(null)
  const [openTagih, setOpenTagih] = useState(false)
  const [openBukti, setOpenBukti] = useState(false)
  const [printedAt, setPrintedAt] = useState('')
  const [toast, setToast] = useState('')

  const mine = useMemo(
    () => loans.filter((l) => l.borrower_id === borrowerId),
    [loans, borrowerId],
  )
  const name = mine[0]?.borrower_name ?? 'Peminjam'
  const phone = mine[0]?.borrower_phone ?? null
  const totalSisa = mine.reduce((s, l) => s + l.remaining, 0)

  async function onSalinTagihan() {
    const ok = await salinTeks(susunTeksTagihan({ borrowerName: name, loans: mine, methods }))
    setToast(ok ? 'Info tagihan disalin.' : 'Gagal menyalin.')
    setTimeout(() => setToast(''), 2000)
  }

  function onWhatsApp() {
    bukaWhatsApp(phone, susunTeksTagihan({ borrowerName: name, loans: mine, methods }))
  }

  if (isLoading) {
    return (
      <div>
        <PageHeader title="Detail" />
        <p className="px-4 py-6 text-sm text-muted">Memuat…</p>
      </div>
    )
  }

  if (mine.length === 0) {
    return (
      <div>
        <PageHeader title="Detail" />
        <div className="px-4 py-6">
          <Empty text="Data tidak ditemukan." />
          <Link to="/talangan" className="mt-4 block text-center text-sm text-accent-strong">
            Kembali ke daftar
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title={name}
        right={
          <Link to="/talangan" className="text-xs text-muted">
            Kembali
          </Link>
        }
      />

      <div className="px-4 pt-4">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted">Total Sisa Utang</p>
          <p className="mt-1 text-2xl font-bold text-amber-700 dark:text-amber-400">
            {formatRupiah(totalSisa)}
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Button variant="outline" className="!px-2 !text-xs" onClick={() => setOpenTagih(true)}>
              Tagih
            </Button>
            <Button
              variant="outline"
              className="!px-2 !text-xs"
              onClick={() => {
                setPrintedAt(formatTanggal(new Date().toISOString()))
                setOpenBukti(true)
              }}
            >
              <Download size={14} /> Bukti
            </Button>
            <Button
              variant="outline"
              className="!px-2 !text-xs"
              onClick={() => {
                const first = mine.find((l) => l.remaining > 0)
                if (first) setPayTarget(first)
              }}
              disabled={totalSisa <= 0}
            >
              <Plus size={14} /> Bayar
            </Button>
          </div>
        </div>

        <h2 className="mt-5 text-sm font-semibold text-muted">Riwayat Transaksi</h2>
        <ul className="mt-3 space-y-3 pb-4">
          {mine.map((l) => (
            <li key={l.id} className="rounded-2xl border border-border bg-surface p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-fg">{l.category}</p>
                  <p className="text-xs text-muted">
                    Pinjam {formatTanggal(l.date_given)}
                    {l.due_date ? ` · Tempo ${formatTanggal(l.due_date)}` : ''}
                  </p>
                </div>
                <span
                  className={[
                    'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                    l.remaining > 0
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                      : 'bg-accent/15 text-accent-strong',
                  ].join(' ')}
                >
                  {l.remaining > 0 ? 'Belum Lunas' : 'Lunas'}
                </span>
              </div>

              <div className="mt-2 grid grid-cols-3 gap-1 text-center text-xs">
                <div className="rounded-lg bg-surface2 py-1.5">
                  <p className="text-muted">Pinjam</p>
                  <p className="text-fg">{formatRupiah(l.amount)}</p>
                </div>
                <div className="rounded-lg bg-surface2 py-1.5">
                  <p className="text-muted">Terbayar</p>
                  <p className="text-fg">{formatRupiah(l.paid)}</p>
                </div>
                <div className="rounded-lg bg-surface2 py-1.5">
                  <p className="text-muted">Sisa</p>
                  <p className="text-accent-strong">{formatRupiah(l.remaining)}</p>
                </div>
              </div>

              {l.payments.length > 0 && (
                <ul className="mt-2 space-y-1 border-t border-border pt-2">
                  {l.payments.map((p) => (
                    <li key={p.id} className="flex justify-between text-xs text-muted">
                      <span>
                        Cicilan {formatTanggal(p.paid_at)}
                        {p.note ? ` · ${p.note}` : ''}
                      </span>
                      <span className="text-fg">{formatRupiah(Number(p.amount))}</span>
                    </li>
                  ))}
                </ul>
              )}

              {l.remaining > 0 && (
                <Button
                  className="mt-3 w-full !py-2 !text-xs"
                  onClick={() => setPayTarget(l)}
                >
                  <Pencil size={14} /> Bayar / Cicil
                </Button>
              )}
            </li>
          ))}
        </ul>
      </div>

      {payTarget && (
        <PaymentModal
          open={!!payTarget}
          onClose={() => setPayTarget(null)}
          loan={payTarget}
          borrowerName={name}
        />
      )}

      <Modal open={openTagih} title="Kirim Tagihan" onClose={() => setOpenTagih(false)}>
        <div className="space-y-2">
          <Button className="w-full" onClick={onWhatsApp}>
            <MessageCircle size={16} /> Kirim ke WhatsApp
          </Button>
          <Button variant="outline" className="w-full" onClick={onSalinTagihan}>
            <Copy size={16} /> Salin Info Tagihan
          </Button>
          {methods.length === 0 && (
            <p className="pt-1 text-[11px] text-amber-700 dark:text-amber-400">
              Belum ada metode pembayaran. Tambahkan di menu Pengaturan.
            </p>
          )}
        </div>
      </Modal>

      <Modal open={openBukti} title="Bukti Transaksi" onClose={() => setOpenBukti(false)}>
        <ReceiptCard borrowerName={name} loans={mine} methods={methods} printedAt={printedAt} />
      </Modal>

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full border border-border bg-surface2 px-4 py-2 text-xs text-fg">
          {toast}
        </div>
      )}
    </div>
  )
}
