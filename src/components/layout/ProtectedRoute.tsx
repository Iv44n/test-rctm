import { Loader2 } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useSession } from '@/hooks/useAuth'
import { useSunatCredentials } from '@/hooks/useSunatCredentials'

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )
}

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { data: session, isPending, error } = useSession()

  if (isPending) return <LoadingScreen />
  if (error || !session) return <Navigate to="/login" replace />

  return <>{children}</>
}

export function CredentialGate({ children }: { children: React.ReactNode }) {
  const { data: credentials, isLoading } = useSunatCredentials()

  if (isLoading) return <LoadingScreen />
  if (!credentials) return <Navigate to="/settings/credentials" replace />

  return <>{children}</>
}

export function CheckCredentialsRedirect() {
  const { data: credentials, isLoading } = useSunatCredentials()

  if (isLoading) return <LoadingScreen />
  if (!credentials) return <Navigate to="/settings/credentials" replace />
  return <Navigate to="/dashboard" replace />
}
