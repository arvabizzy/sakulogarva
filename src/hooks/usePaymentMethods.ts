import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import type { PaymentMethod, PaymentType } from '../lib/types'

const PM_KEY = ['payment_methods']

export function usePaymentMethods() {
  return useQuery({
    queryKey: PM_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .order('created_at', { ascending: true })
      if (error) throw error
      return data as PaymentMethod[]
    },
  })
}

export function useCreatePaymentMethod() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      label: string
      type: PaymentType
      provider?: string | null
      account_number?: string | null
      account_name?: string | null
    }) => {
      const { error } = await supabase.from('payment_methods').insert({
        label: input.label,
        type: input.type,
        provider: input.provider || null,
        account_number: input.account_number || null,
        account_name: input.account_name || null,
      })
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: PM_KEY }),
  })
}

export function useDeletePaymentMethod() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('payment_methods').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: PM_KEY }),
  })
}
