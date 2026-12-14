import { useAuthStore } from '@/store/authStore'

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore()

  if (!isAuthenticated) return null

  return <>{children}</>
}

export default ProtectedRoute
