import { useState } from 'react'
import { authAPI } from '@/services/auth.api'
import { useAuthStore } from '@/store/authStore'

export const LogoutButton = () => {
  const [loading, setLoading] = useState(false)
  const logout = useAuthStore((state) => state.logout)

  const handleLogout = async () => {
    setLoading(true)
    try {
      await authAPI.logout()
    } catch {
      // ignore errors, always clear local state
    } finally {
      logout()
      setLoading(false)
      window.location.href = '/login'
    }
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="text-sm text-slate-600 hover:text-violet-600 underline"
    >
      {loading ? 'Signing out...' : 'Sign out'}
    </button>
  )
}

export default LogoutButton
