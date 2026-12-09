import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { Borrower, Loan, LoanWithStats, Payment } from '../lib/types'

interface LoanRow extends Loan {
  borrowers: Pick<Borrower, 'id' | 'name' | 'phone'> | null
  payments: Payment[]
}

export interface BorrowerGroup {
  borrower: Pick<Borrower, 'id' | 'name' | 'phone'>
  loans: LoanWithStats[]
  totalAmount: number
  totalPaid: number
  totalRemaining: number
  hasOverdue: boolean
}

function toStats(row: LoanRow): LoanWithStats {
  const payments = [...(row.payments ?? [])].sort((a, b) =>
    a.paid_at < b.paid_at ? 1 : -1,
  )
  const paid = payments.reduce((s, p) => s + Number(p.amount), 0)
  const amount = Number(row.amount)
  return {
    id: row.id,
    user_id: row.user_id,
    borrower_id: row.borrower_id,
    amount,
    category: row.category,
    date_given: row.date_given,
    due_date: row.due_date,
    status: row.status,
    created_at: row.created_at,
    paid,
    remaining: Math.max(amount - paid, 0),
    payments,
    borrower_name: row.borrowers?.name ?? '-',
    borrower_phone: row.borrowers?.phone ?? null,
  }
}

const LOANS_KEY = ['loans']

export function useLoans() {
  return useQuery({
    queryKey: LOANS_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('loans')
        .select('*, borrowers(id,name,phone), payments(*)')
        .order('date_given', { ascending: false })
      if (error) throw error
      return (data as unknown as LoanRow[]).map(toStats)
    },
  })
}

/** Kelompokkan loan per orang. */
export function groupByBorrower(loans: LoanWithStats[]): BorrowerGroup[] {
  const map = new Map<string, BorrowerGroup>()
  const today = new Date().toISOString().slice(0, 10)
  for (const loan of loans) {
    let group = map.get(loan.borrower_id)
    if (!group) {
      group = {
        borrower: {
          id: loan.borrower_id,
          name: loan.borrower_name,
          phone: loan.borrower_phone,
        },
        loans: [],
        totalAmount: 0,
        totalPaid: 0,
        totalRemaining: 0,
        hasOverdue: false,
      }
      map.set(loan.borrower_id, group)
    }
    group.loans.push(loan)
    group.totalAmount += loan.amount
    group.totalPaid += loan.paid
    group.totalRemaining += loan.remaining
    if (loan.remaining > 0 && loan.due_date && loan.due_date < today) {
      group.hasOverdue = true
    }
  }
  return [...map.values()].sort((a, b) => b.totalRemaining - a.totalRemaining)
}

export function useCreateLoan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      borrowerName: string
      borrowerPhone?: string | null
      amount: number
      category: string
      date_given: string
      due_date: string | null
    }) => {
      const { data: userData } = await supabase.auth.getUser()
      const userId = userData.user?.id
      if (!userId) throw new Error('Belum login')

      const name = input.borrowerName.trim()
      const { data: existing } = await supabase
        .from('borrowers')
        .select('id')
        .eq('user_id', userId)
        .ilike('name', name)
        .maybeSingle()

      let borrowerId = existing?.id as string | undefined
      if (!borrowerId) {
        const { data: created, error: bErr } = await supabase
          .from('borrowers')
          .insert({ name, phone: input.borrowerPhone || null })
          .select('id')
          .single()
        if (bErr) throw bErr
        borrowerId = created.id
      }

      const { error } = await supabase.from('loans').insert({
        borrower_id: borrowerId,
        amount: input.amount,
        category: input.category,
        date_given: input.date_given,
        due_date: input.due_date || null,
      })
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: LOANS_KEY }),
  })
}

export function useAddPayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      loan_id: string
      amount: number
      paid_at: string
      note?: string | null
    }) => {
      const { error } = await supabase.from('payments').insert({
        loan_id: input.loan_id,
        amount: input.amount,
        paid_at: input.paid_at,
        note: input.note || null,
      })
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: LOANS_KEY }),
  })
}

export function useDeleteLoan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (loanId: string) => {
      const { error } = await supabase.from('loans').delete().eq('id', loanId)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: LOANS_KEY }),
  })
}

export function useBorrowers() {
  return useQuery({
    queryKey: ['borrowers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('borrowers')
        .select('*')
        .order('name', { ascending: true })
      if (error) throw error
      return data as Borrower[]
    },
  })
}
