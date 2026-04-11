import { ShieldCheck, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

function DocNote({
  type,
  children
}: {
  type: 'info' | 'warning'
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs leading-relaxed',
        type === 'warning'
          ? 'bg-amber-500/5 border border-amber-500/20 text-amber-700 dark:text-amber-400'
          : 'bg-blue-500/5 border border-blue-500/20 text-blue-700 dark:text-blue-400'
      )}
    >
      {type === 'warning' ? (
        <Zap className="h-3.5 w-3.5 shrink-0 mt-0.5" />
      ) : (
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 mt-0.5" />
      )}
      <span>{children}</span>
    </div>
  )
}

export default DocNote
