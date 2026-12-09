import { formatRupiah, formatTanggal } from './format'
import type { LoanWithStats, PaymentMethod } from './types'

export interface TagihanData {
  borrowerName: string
  loans: LoanWithStats[]
  methods: PaymentMethod[]
}

/** Susun teks rincian tagihan (dipakai untuk salin & WhatsApp). */
export function susunTeksTagihan({ borrowerName, loans, methods }: TagihanData): string {
  const aktif = loans.filter((l) => l.remaining > 0)
  const totalSisa = aktif.reduce((s, l) => s + l.remaining, 0)

  const baris: string[] = []
  baris.push(`*Rincian Tagihan - ${borrowerName}*`)
  baris.push('')
  aktif.forEach((l) => {
    baris.push(`• ${l.category} — sisa ${formatRupiah(l.remaining)}`)
    baris.push(`  (pinjam ${formatRupiah(l.amount)} · ${formatTanggal(l.date_given)})`)
    if (l.due_date) baris.push(`  Tempo: ${formatTanggal(l.due_date)}`)
  })
  baris.push('')
  baris.push(`*Total sisa: ${formatRupiah(totalSisa)}*`)

  if (methods.length) {
    baris.push('')
    baris.push('Pembayaran bisa ke:')
    methods.forEach((m) => {
      const no = m.account_number ? ` ${m.account_number}` : ''
      const nm = m.account_name ? ` (a.n. ${m.account_name})` : ''
      baris.push(`- ${m.label}${no}${nm}`)
    })
  }

  baris.push('')
  baris.push('Terima kasih 🙏')
  return baris.join('\n')
}

export function bukaWhatsApp(phone: string | null | undefined, teks: string) {
  const nomor = (phone || '').replace(/\D/g, '')
  const base = nomor ? `https://wa.me/${nomor}` : 'https://wa.me/'
  const url = `${base}?text=${encodeURIComponent(teks)}`
  window.open(url, '_blank', 'noopener')
}

export async function salinTeks(teks: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(teks)
    return true
  } catch {
    return false
  }
}
