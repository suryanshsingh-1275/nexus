import { useState, useEffect, lazy } from 'react'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { LogoutButton } from '@/components/LogoutButton'

const LoginPage = lazy(() => import('@/pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'))
const WorkflowListPage = lazy(() => import('@/pages/workflows/WorkflowListPage'))
const WorkflowCreatePage = lazy(() => import('@/pages/workflows/WorkflowCreatePage'))
const WorkflowDetailPage = lazy(() => import('@/pages/workflows/WorkflowDetailPage'))
const ExecutionDetailPage = lazy(() => import('@/pages/executions/ExecutionDetailPage'))

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isAuthenticated) navigate('/login')
  }, [isAuthenticated, navigate])

  if (!isAuthenticated) return null
  return <>{children}</>
}

function App() {
  const { isAuthenticated, user } = useAuthStore()
  const [selectedOrg, setSelectedOrg] = useState<string | null>(
    localStorage.getItem('selectedOrganizationId')
  )

  return (
    <Router>
      <div className="min-h-screen bg-white text-slate-900">
        <header className="border-b border-slate-200 px-6 py-4 flex items-center justify-between bg-slate-50/50">
          <span className="text-xl font-semibold tracking-tight">NEXUS</span>
          <nav className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <a href="/workflows" className="hover:text-violet-600 transition-colors">
                  Workflows
                </a>
                <button
                  onClick={() => {
                    const org = prompt('Enter organization ID:')
                    if (org) {
                      localStorage.setItem('selectedOrganizationId', org)
                      setSelectedOrg(org)
                    }
                  }}
                  className="text-sm text-slate-600 hover:text-violet-600 underline"
                >
                  Select Organization
                </button>
                {selectedOrg && (
                  <span className="text-xs text-slate-400 bg-slate-200 px-2 py-1 rounded">
                    Org: {selectedOrg}
                  </span>
                )}
                <LogoutButton />
              </>
            ) : (
              <>
                <a href="/login" className="hover:text-violet-600 transition-colors">
                  Login
                </a>
                <a href="/register" className="hover:text-violet-600 transition-colors">
                  Register
                </a>
              </>
            )}
          </nav>
        </header>
        <main className="max-w-6xl mx-auto px-6 py-8">
          <Routes>
            {!isAuthenticated && (
              <>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </>
            )}
            <Route
              path="/workflows"
              element={
                <ProtectedRoute>
                  <WorkflowListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/workflows/create"
              element={
                <ProtectedRoute>
                  <WorkflowCreatePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/workflows/:id"
              element={
                <ProtectedRoute>
                  <WorkflowDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/executions/:id"
              element={
                <ProtectedRoute>
                  <ExecutionDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/"
              element={
                isAuthenticated ? <Navigate to="/workflows" replace /> : <Navigate to="/login" replace />
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
