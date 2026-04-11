import { Building2, User } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

export function SunatCredentialsBadge({
  ruc,
  bussinessName,
  isLoading,
  isError
}: {
  ruc: string
  bussinessName: string
  isLoading: boolean
  isError: boolean
}) {
  if (isError) return null

  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-border/50 bg-background/80 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2.5 shadow-[0_1px_4px_rgba(0,0,0,0.06)] min-w-0">
      {/* RUC — siempre visible */}
      <div className="flex items-center gap-1.5 text-sm shrink-0">
        <Building2
          className="h-3.5 w-3.5 text-muted-foreground shrink-0"
          strokeWidth={1.75}
        />
        {isLoading ? (
          <Skeleton className="h-4 w-20" />
        ) : (
          <span className="font-semibold tabular-nums">{ruc}</span>
        )}
      </div>

      {/* Separador + razón social — solo en sm+ */}
      <div className="hidden sm:flex items-center gap-2.5 min-w-0">
        <div className="h-4 w-px bg-border/60 shrink-0" />
        <div className="flex items-center gap-1.5 text-sm min-w-0">
          <User
            className="h-3.5 w-3.5 text-muted-foreground shrink-0"
            strokeWidth={1.75}
          />
          {isLoading ? (
            <Skeleton className="h-4 w-24" />
          ) : (
            <span
              className="text-muted-foreground truncate max-w-[160px]"
              title={bussinessName}
            >
              {bussinessName}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
