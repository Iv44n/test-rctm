import { ChevronDown, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'

export default function FilterChip({
  icon: Icon,
  label,
  active,
  onClear,
  children,
  open,
  onOpenChange
}: {
  icon: React.ElementType
  label: string
  active: boolean
  onClear: (e: React.MouseEvent) => void
  children: React.ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger>
        <button
          type="button"
          className={cn(
            'group inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium',
            'transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
            !active &&
              'border-border/60 bg-background text-foreground/70 hover:border-border hover:text-foreground hover:bg-muted/40',
            active &&
              'border-transparent bg-foreground text-background shadow-sm'
          )}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          <span className="max-w-[140px] truncate text-sm">{label}</span>
          {active ? (
            <button
              type="button"
              aria-label="Limpiar"
              onClick={onClear}
              className="ml-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/15 hover:bg-white/30 transition-colors duration-150"
            >
              <X className="h-3 w-3" strokeWidth={2.5} />
            </button>
          ) : (
            <ChevronDown className="h-3 w-3 opacity-40" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        className="w-auto p-0 rounded-xl border border-border/50 bg-background/95 backdrop-blur-xl shadow-[0_8px_32px_-4px_rgba(0,0,0,0.12),0_2px_8px_-2px_rgba(0,0,0,0.08)]"
      >
        {children}
      </PopoverContent>
    </Popover>
  )
}
