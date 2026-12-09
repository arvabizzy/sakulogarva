import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import { useAuth } from './context/AuthContext'
import Dashboard from './routes/Dashboard'
import KasPribadi from './routes/KasPribadi'
import Login from './routes/Login'
import Pengaturan from './routes/Pengaturan'
import TalanganDetail from './routes/TalanganDetail'
import TalanganList from './routes/TalanganList'

function Splash() {
  return (
    <div className="flex min-h-screen items-center justify-center text-muted">
      Memuat…
    </div>
  )
}

export default function App() {
  const { session, loading } = useAuth()

  if (loading) return <Splash />
  if (!session) return <Login />

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="talangan" element={<TalanganList />} />
        <Route path="talangan/:borrowerId" element={<TalanganDetail />} />
        <Route path="kas" element={<KasPribadi />} />
        <Route path="pengaturan" element={<Pengaturan />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
