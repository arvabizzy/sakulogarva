import { Lock, PiggyBank } from 'lucide-react'
import { useState } from 'react'
import { Button, Field, Input } from '../components/ui'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col justify-center px-6 py-10 safe-top">
      <div className="mb-8 text-center">
        <div className="glow mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-black">
          <PiggyBank size={30} />
        </div>
        <h1 className="text-2xl font-bold text-fg">SakuLog</h1>
        <p className="mt-1 text-sm text-muted">Catatan talangan & kas pribadi</p>
      </div>

      <form onSubmit={submit} className="space-y-3">
        <Field label="Email">
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            autoComplete="username"
            required
          />
        </Field>
        <Field label="Password">
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            required
          />
        </Field>

        {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

        <Button type="submit" className="w-full" disabled={loading}>
          <Lock size={16} />
          {loading ? 'Masuk…' : 'Masuk'}
        </Button>
      </form>

      <p className="mt-6 text-center text-[11px] text-muted">
        Akses terbatas. Akun hanya dibuat oleh pemilik.
      </p>
    </div>
  )
}
