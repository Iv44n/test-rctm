import { cn } from '@/lib/utils'

const ACCENT_STYLES: Record<string, string> = {
  teal: 'border-l-2 border-l-emerald-500',
  amber: 'border-l-2 border-l-amber-500',
  blue: 'border-l-2 border-l-blue-500',
  green: 'border-l-2 border-l-green-600'
}

interface StatCardProps {
  label: string
  value?: number | string
  sub?: string
  isCurrency?: boolean
  accent?: keyof typeof ACCENT_STYLES
}

export function StatCard({
  label,
  value,
  sub,
  isCurrency,
  accent
}: StatCardProps) {
  const num = parseFloat(String(value ?? 0))

  const display = isCurrency
    ? Math.round(num).toLocaleString('es-PE')
    : String(value ?? '—')

  const fullAmount = isCurrency
    ? `S/ ${num.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : sub

  return (
    <div
      className={cn(
        'rounded-lg bg-muted/50 px-4 py-3 space-y-0.5',
        accent && ACCENT_STYLES[accent]
      )}
    >
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-medium">
        {label}
      </p>
      <p className="text-xl font-medium tabular-nums text-foreground">
        {display}
      </p>
      <p className="text-[10px] text-muted-foreground/70">{fullAmount}</p>
    </div>
  )
}
