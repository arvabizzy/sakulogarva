import { toPng } from 'html-to-image'
import { useRef } from 'react'
import { formatRupiah, formatTanggal } from '../lib/format'
import type { LoanWithStats, PaymentMethod } from '../lib/types'
import { Button } from './ui'

interface Props {
  borrowerName: string
  loans: LoanWithStats[]
  methods: PaymentMethod[]
  printedAt: string
}

function BarisStruk({ kiri, kanan }: { kiri: string; kanan: string }) {
  return (
    <div className="flex justify-between gap-2">
      <span>{kiri}</span>
      <span>{kanan}</span>
    </div>
  )
}

export default function ReceiptCard({ borrowerName, loans, methods, printedAt }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const aktif = loans.filter((l) => l.remaining > 0)
  const totalSisa = aktif.reduce((s, l) => s + l.remaining, 0)

  async function unduh() {
    if (!ref.current) return
    const dataUrl = await toPng(ref.current, {
      pixelRatio: 2,
      backgroundColor: '#ffffff',
    })
    const a = document.createElement('a')
    a.download = `struk-${borrowerName.replace(/\s+/g, '-').toLowerCase()}.png`
    a.href = dataUrl
    a.click()
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <div
          ref={ref}
          className="mx-auto w-[320px] bg-white p-4 text-[12px] leading-relaxed text-black"
          style={{ fontFamily: '"Courier New", monospace' }}
        >
          <div className="text-center">
            <p className="text-base font-bold tracking-widest">SAKULOG</p>
            <p className="text-[10px]">Bukti Rincian Tagihan</p>
          </div>
          <p className="my-2 text-center tracking-widest">------------------------</p>
          <BarisStruk kiri="Nama" kanan={borrowerName} />
          <BarisStruk kiri="Dicetak" kanan={printedAt} />
          <p className="my-2 tracking-widest">------------------------</p>

          {aktif.length === 0 && <p className="text-center">Tidak ada sisa utang.</p>}

          {aktif.map((l) => (
            <div key={l.id} className="mb-2">
              <BarisStruk kiri={l.category} kanan={formatRupiah(l.amount)} />
              <BarisStruk kiri="  Tgl pinjam" kanan={formatTanggal(l.date_given)} />
              {l.due_date && (
                <BarisStruk kiri="  Tempo" kanan={formatTanggal(l.due_date)} />
              )}
              <BarisStruk kiri="  Terbayar" kanan={formatRupiah(l.paid)} />
              <BarisStruk kiri="  SISA" kanan={formatRupiah(l.remaining)} />
              {l.payments.map((p) => (
                <BarisStruk
                  key={p.id}
                  kiri={`  cicil ${formatTanggal(p.paid_at)}`}
                  kanan={formatRupiah(Number(p.amount))}
                />
              ))}
            </div>
          ))}

          <p className="my-2 tracking-widest">========================</p>
          <div className="flex justify-between text-sm font-bold">
            <span>TOTAL SISA</span>
            <span>{formatRupiah(totalSisa)}</span>
          </div>
          <p className="my-2 tracking-widest">========================</p>

          {methods.length > 0 && (
            <>
              <p className="font-bold">Bayar ke:</p>
              {methods.map((m) => (
                <div key={m.id}>
                  <BarisStruk
                    kiri={m.label}
                    kanan={m.account_number ?? m.provider ?? '-'}
                  />
                  {m.account_name && <BarisStruk kiri="  a.n." kanan={m.account_name} />}
                </div>
              ))}
            </>
          )}

          <p className="mt-3 text-center">Terima kasih</p>
          <p className="text-center tracking-widest">------------------------</p>
        </div>
      </div>

      <Button variant="outline" className="w-full" onClick={unduh}>
        Unduh Bukti (PNG)
      </Button>
    </div>
  )
}
