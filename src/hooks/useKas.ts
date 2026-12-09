import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { KasTransaction, KasType } from '../lib/types'

const KAS_KEY = ['kas']

export function useKasTransactions() {
  return useQuery({
    queryKey: KAS_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('kas_transactions')
        .select('*')
        .order('date', { ascending: false })
        .order('created_at', { ascending: false })
      if (error) throw error
      return data as KasTransaction[]
    },
  })
}

export interface KasSummary {
  saldo: number
  masukBulanIni: number
  keluarBulanIni: number
}

export function ringkasKas(
  items: KasTransaction[],
  bulanKey: string,
): KasSummary {
  let saldo = 0
  let masukBulanIni = 0
  let keluarBulanIni = 0
  for (const t of items) {
    const amount = Number(t.amount)
    if (t.type === 'masuk') {
      saldo += amount
      if (t.date.slice(0, 7) === bulanKey) masukBulanIni += amount
    } else {
      saldo -= amount
      if (t.date.slice(0, 7) === bulanKey) keluarBulanIni += amount
    }
  }
  return { saldo, masukBulanIni, keluarBulanIni }
}

export function useCreateKas() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      type: KasType
      amount: number
      category: string
      note?: string | null
      date: string
    }) => {
      const { error } = await supabase.from('kas_transactions').insert({
        type: input.type,
        amount: input.amount,
        category: input.category,
        note: input.note || null,
        date: input.date,
      })
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: KAS_KEY }),
  })
}

export function useDeleteKas() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('kas_transactions').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: KAS_KEY }),
  })
}
