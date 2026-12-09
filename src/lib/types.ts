export type LoanStatus = 'belum_lunas' | 'lunas'
export type PaymentType = 'dana' | 'bank' | 'cash' | 'lain'
export type KasType = 'masuk' | 'keluar'

export interface Borrower {
  id: string
  user_id: string
  name: string
  phone: string | null
  created_at: string
}

export interface Loan {
  id: string
  user_id: string
  borrower_id: string
  amount: number
  category: string
  date_given: string
  due_date: string | null
  status: LoanStatus
  created_at: string
}

export interface Payment {
  id: string
  user_id: string
  loan_id: string
  amount: number
  paid_at: string
  note: string | null
  created_at: string
}

export interface PaymentMethod {
  id: string
  user_id: string
  label: string
  type: PaymentType
  provider: string | null
  account_number: string | null
  account_name: string | null
  created_at: string
}

export interface KasTransaction {
  id: string
  user_id: string
  type: KasType
  amount: number
  category: string
  note: string | null
  date: string
  created_at: string
}

/** Loan + turunan (dihitung di app). */
export interface LoanWithStats extends Loan {
  paid: number
  remaining: number
  payments: Payment[]
  borrower_name: string
  borrower_phone: string | null
}

export const KATEGORI_TALANGAN = [
  'Pulsa',
  'Token Listrik',
  'Akulaku',
  'Kuota Internet',
  'Belanja',
  'Lain-lain',
] as const

export const KATEGORI_KAS = [
  'Gaji',
  'Uang Saku',
  'Bonus',
  'Makan',
  'Transport',
  'Belanja',
  'Tagihan',
  'Lain-lain',
] as const
