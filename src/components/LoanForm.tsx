import { useState } from 'react'
import { KATEGORI_TALANGAN } from '../lib/types'
import { formatAngkaInput, parseAngkaInput, todayISO } from '../lib/format'
import { useBorrowers, useCreateLoan } from '../hooks/useLoans'
import { Button, Field, Input, Modal, Select } from './ui'

export default function LoanForm({
  open,
  onClose,
  defaultName,
}: {
  open: boolean
  onClose: () => void
  defaultName?: string
}) {
  const { data: borrowers = [] } = useBorrowers()
  const createLoan = useCreateLoan()

  const [name, setName] = useState(defaultName ?? '')
  const [phone, setPhone] = useState('')
  const [nominal, setNominal] = useState('')
  const [kategori, setKategori] = useState<string>(KATEGORI_TALANGAN[0])
  const [tanggal, setTanggal] = useState(todayISO())
  const [tempo, setTempo] = useState('')
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const amount = parseAngkaInput(nominal)
    if (!name.trim()) return setError('Nama peminjam wajib diisi.')
    if (amount <= 0) return setError('Nominal harus lebih dari 0.')
    try {
      await createLoan.mutateAsync({
        borrowerName: name,
        borrowerPhone: phone || null,
        amount,
        category: kategori,
        date_given: tanggal,
        due_date: tempo || null,
      })
      setName('')
      setPhone('')
      setNominal('')
      setTempo('')
      setKategori(KATEGORI_TALANGAN[0])
      setTanggal(todayISO())
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan.')
    }
  }

  return (
    <Modal open={open} title="Tambah Talangan" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Nama Peminjam" hint="Pilih dari daftar atau ketik nama baru">
          <Input
            list="daftar-nama"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="cth: Budi"
            autoComplete="off"
          />
          <datalist id="daftar-nama">
            {borrowers.map((b) => (
              <option key={b.id} value={b.name} />
            ))}
          </datalist>
        </Field>

        <Field label="No. WhatsApp (opsional)">
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="08xxxxxxxxxx"
            inputMode="tel"
          />
        </Field>

        <Field label="Nominal (Rp)">
          <Input
            value={nominal}
            onChange={(e) => setNominal(formatAngkaInput(e.target.value))}
            placeholder="0"
            inputMode="numeric"
          />
        </Field>

        <Field label="Keterangan / Kategori">
          <Select value={kategori} onChange={(e) => setKategori(e.target.value)}>
            {KATEGORI_TALANGAN.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Tanggal Minta">
            <Input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
            />
          </Field>
          <Field label="Jatuh Tempo (opsional)">
            <Input type="date" value={tempo} onChange={(e) => setTempo(e.target.value)} />
          </Field>
        </div>

        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

        <Button type="submit" className="w-full" disabled={createLoan.isPending}>
          {createLoan.isPending ? 'Menyimpan…' : 'Simpan Talangan'}
        </Button>
      </form>
    </Modal>
  )
}
