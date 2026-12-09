import { format, parseISO } from 'date-fns'
import { id as localeId } from 'date-fns/locale'

export function formatRupiah(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value || 0)
}

/** "200000" -> "200.000" untuk dipakai di input teks. */
export function formatAngkaInput(value: string): string {
  const digits = value.replace(/\D/g, '')
  if (!digits) return ''
  return Number(digits).toLocaleString('id-ID')
}

export function parseAngkaInput(value: string): number {
  return Number(value.replace(/\D/g, '')) || 0
}

export function formatTanggal(iso: string | null | undefined): string {
  if (!iso) return '-'
  try {
    return format(parseISO(iso), 'd MMM yyyy', { locale: localeId })
  } catch {
    return iso
  }
}

export function formatTanggalPanjang(iso: string | null | undefined): string {
  if (!iso) return '-'
  try {
    return format(parseISO(iso), 'EEEE, d MMMM yyyy', { locale: localeId })
  } catch {
    return iso
  }
}

export function todayISO(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7)
}

export function formatBulan(key: string): string {
  try {
    return format(parseISO(`${key}-01`), 'MMMM yyyy', { locale: localeId })
  } catch {
    return key
  }
}
