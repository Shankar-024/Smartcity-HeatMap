import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/common/Layout'
import AdminLayout from './components/admin/AdminLayout'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import AdminRegister from './pages/auth/AdminRegister'
import Dashboard from './pages/user/Dashboard'
import SubmitComplaint from './pages/user/SubmitComplaint'
import MyComplaints from './pages/user/MyComplaints'
import ComplaintDetail from './pages/user/ComplaintDetail'
import HeatmapView from './pages/user/HeatmapView'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminComplaints from './pages/admin/AdminComplaints'
import AdminUsers from './pages/admin/AdminUsers'

const Loader = () => (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center">
    <div className="text-center">
      <div className="w-10 h-10 border-2 border-slate-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-3" />
      <p className="text-sm text-slate-500 font-medium">Loading…</p>
    </div>
  </div>
)

const Protected = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth()
  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />
  return children
}

const PublicOnly = ({ children }) => {
  const { user, loading } = useAuth()
  if (loading) return <Loader />
  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          gutter={8}
          toastOptions={{
            duration: 4000,
            style: {
              background: '#fff',
              color: '#0f172a',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              fontSize: '13px',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontWeight: 500,
              boxShadow: '0 4px 24px rgba(0,0,0,0.1)',
              padding: '12px 16px',
            },
            success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
            error:   { iconTheme: { primary: '#dc2626', secondary: '#fff' } },
          }}
        />
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login"          element={<PublicOnly><Login /></PublicOnly>} />
          <Route path="/register"       element={<PublicOnly><Register /></PublicOnly>} />
          <Route path="/admin-register" element={<PublicOnly><AdminRegister /></PublicOnly>} />

          <Route element={<Protected><Layout /></Protected>}>
            <Route path="/dashboard"       element={<Dashboard />} />
            <Route path="/complaints"      element={<MyComplaints />} />
            <Route path="/complaints/:id"  element={<ComplaintDetail />} />
            <Route path="/submit"          element={<SubmitComplaint />} />
            <Route path="/heatmap"         element={<HeatmapView />} />
          </Route>

          <Route element={<Protected adminOnly><AdminLayout /></Protected>}>
            <Route path="/admin"            element={<AdminDashboard />} />
            <Route path="/admin/complaints" element={<AdminComplaints />} />
            <Route path="/admin/users"      element={<AdminUsers />} />
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
