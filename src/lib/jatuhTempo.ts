import { differenceInCalendarDays, parseISO } from 'date-fns'
import type { LoanWithStats } from './types'

export interface JatuhTempoItem {
  loan: LoanWithStats
  days: number
  borrowerName: string
}

/** Utang yang jatuh tempo H-1, hari ini, atau sudah lewat. */
export function hitungJatuhTempo(
  loans: LoanWithStats[],
  nameOf: (borrowerId: string) => string,
): JatuhTempoItem[] {
  const today = new Date()
  const items: JatuhTempoItem[] = []
  for (const loan of loans) {
    if (loan.remaining <= 0 || !loan.due_date) continue
    const days = differenceInCalendarDays(parseISO(loan.due_date), today)
    if (days <= 1) {
      items.push({ loan, days, borrowerName: nameOf(loan.borrower_id) })
    }
  }
  return items.sort((a, b) => a.days - b.days)
}
