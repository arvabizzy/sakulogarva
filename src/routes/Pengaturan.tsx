import { LogOut, Plus, Trash2, Wallet } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../components/BottomNav'
import { ThemeSegmented } from '../components/ThemeToggle'
import { Button, Empty, Field, Input, Modal, Select } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useCreatePaymentMethod, useDeletePaymentMethod, usePaymentMethods } from '../hooks/usePaymentMethods'
import type { PaymentType } from '../lib/types'

const labelType: Record<PaymentType, string> = {
  dana: 'DANA / E-Wallet',
  bank: 'Rekening Bank',
  cash: 'Tunai',
  lain: 'Lain-lain',
}

export default function Pengaturan() {
  const { session, signOut } = useAuth()
  const { data: methods = [], isLoading } = usePaymentMethods()
  const createPm = useCreatePaymentMethod()
  const deletePm = useDeletePaymentMethod()

  const [open, setOpen] = useState(false)
  const [label, setLabel] = useState('')
  const [type, setType] = useState<PaymentType>('dana')
  const [provider, setProvider] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [accountName, setAccountName] = useState('')
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!label.trim()) return setError('Label wajib diisi.')
    try {
      await createPm.mutateAsync({
        label,
        type,
        provider,
        account_number: accountNumber,
        account_name: accountName,
      })
      setLabel('')
      setProvider('')
      setAccountNumber('')
      setAccountName('')
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan.')
    }
  }

  return (
    <div>
      <PageHeader title="Pengaturan" />

      <div className="px-4 pt-4">
        <h2 className="text-sm font-semibold text-muted">Tema</h2>
        <div className="mt-2 rounded-2xl border border-border bg-surface p-3">
          <ThemeSegmented />
          <p className="mt-2 text-[11px] text-muted">
            Pilihan tersimpan di perangkat ini, default gelap.
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted">Metode Pembayaran</h2>
          <Button variant="ghost" className="!px-2 !py-1" onClick={() => setOpen(true)}>
            <Plus size={16} /> Tambah
          </Button>
        </div>
        <p className="mt-1 text-[11px] text-muted">
          Tujuan pembayaran yang tampil saat Anda menagih.
        </p>

        {isLoading ? (
          <p className="mt-3 text-sm text-muted">Memuat…</p>
        ) : methods.length === 0 ? (
          <div className="mt-3">
            <Empty text="Belum ada metode pembayaran." />
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {methods.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface2 text-accent-text">
                    <Wallet size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-fg">{m.label}</p>
                    <p className="text-[11px] text-muted">
                      {labelType[m.type]}
                      {m.account_number ? ` · ${m.account_number}` : ''}
                      {m.account_name ? ` (${m.account_name})` : ''}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => deletePm.mutate(m.id)}
                  className="text-muted hover:text-red-500"
                  aria-label="Hapus"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs text-muted">Masuk sebagai</p>
          <p className="mt-0.5 text-sm text-fg">{session?.user.email}</p>
          <Button variant="danger" className="mt-3 w-full" onClick={signOut}>
            <LogOut size={16} /> Keluar
          </Button>
        </div>

        <p className="mt-6 pb-4 text-center text-[10px] text-muted">
          SakuLog · Mode Pribadi
        </p>
      </div>

      <Modal open={open} title="Tambah Metode Pembayaran" onClose={() => setOpen(false)}>
        <form onSubmit={submit} className="space-y-3">
          <Field label="Label" hint="cth: DANA Saya, BCA">
            <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="DANA Saya" />
          </Field>
          <Field label="Jenis">
            <Select value={type} onChange={(e) => setType(e.target.value as PaymentType)}>
              {(Object.keys(labelType) as PaymentType[]).map((t) => (
                <option key={t} value={t}>
                  {labelType[t]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Provider (opsional)">
            <Input value={provider} onChange={(e) => setProvider(e.target.value)} placeholder="DANA / BCA" />
          </Field>
          <Field label="Nomor / No. Rekening">
            <Input
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="08xxxxxxxxxx / 1234567890"
              inputMode="numeric"
            />
          </Field>
          <Field label="Nama Pemilik (opsional)">
            <Input value={accountName} onChange={(e) => setAccountName(e.target.value)} />
          </Field>

          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

          <Button type="submit" className="w-full" disabled={createPm.isPending}>
            {createPm.isPending ? 'Menyimpan…' : 'Simpan'}
          </Button>
        </form>
      </Modal>
    </div>
  )
}
