import { FileText } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useSession } from '@/hooks/useAuth'

export default function AuthLayout({
  children
}: {
  children: React.ReactNode
}) {
  const { data, isPending } = useSession()

  if (isPending)
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4"></div>
    )

  if (data) return <Navigate to="/dashboard" replace />

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="mb-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            <FileText className="text-primary" />
            <span className="text-2xl font-bold text-foreground">
              Factura<span className="text-primary"> SUNAT</span>
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Gestión de facturas electrónicas SUNAT
          </p>
        </div>
        {children}
      </div>
    </div>
  )
}
