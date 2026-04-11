import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

interface DateFilterProps {
  period: string
  onFilter: (period: string) => void
}

const MONTHS = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic'
]

export function DateFilter({ period, onFilter }: DateFilterProps) {
  const [viewYear, setViewYear] = useState<number>(() => {
    if (period) return parseInt(period.slice(0, 4), 10)
    return new Date().getFullYear()
  })

  const selectedYear = period ? parseInt(period.slice(0, 4), 10) : null
  const selectedMonth = period ? parseInt(period.slice(4, 6), 10) - 1 : null

  useEffect(() => {
    if (period) setViewYear(parseInt(period.slice(0, 4), 10))
  }, [period])

  const hasValue = !!period

  const handleSelect = (monthIndex: number) => {
    const newPeriod = `${viewYear}${String(monthIndex + 1).padStart(2, '0')}`
    onFilter(newPeriod)
  }

  const handleClear = () => onFilter('')

  const currentYear = new Date().getFullYear()

  return (
    <div className="w-full select-none">
      <div className="flex items-center justify-between mb-3 px-0.5">
        <button
          type="button"
          onClick={() => setViewYear(y => y - 1)}
          className="group h-8 w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-150"
          aria-label="Año anterior"
        >
          <ChevronLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold tracking-wide tabular-nums">
            {viewYear}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setViewYear(y => y + 1)}
          className="group h-8 w-8 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-150"
          aria-label="Año siguiente"
        >
          <ChevronRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1">
        {MONTHS.map((m, i) => {
          const isSelected = selectedMonth === i && selectedYear === viewYear
          const isCurrentMonth =
            i === new Date().getMonth() && viewYear === currentYear

          return (
            <button
              type="button"
              key={m}
              onClick={() => handleSelect(i)}
              className={cn(
                'relative rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-all duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                isSelected
                  ? 'bg-foreground text-background shadow-sm scale-[1.02]'
                  : isCurrentMonth
                    ? 'text-primary font-semibold hover:bg-primary/10'
                    : 'text-foreground/80 hover:bg-muted hover:text-foreground'
              )}
            >
              {m}
              {isCurrentMonth && !isSelected && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-primary" />
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-3 pt-2.5 border-t border-border/50 flex items-center justify-between min-h-[24px]">
        {hasValue ? (
          <>
            <span className="text-[12px] text-muted-foreground">
              {format(
                new Date(selectedYear ?? 0, selectedMonth ?? 0, 1),
                'MMMM yyyy',
                {
                  locale: es
                }
              ).replace(/^\w/, c => c.toUpperCase())}
            </span>
            <button
              type="button"
              onClick={handleClear}
              className="text-[12px] text-muted-foreground hover:text-foreground transition-colors underline-offset-2 hover:underline"
            >
              Limpiar
            </button>
          </>
        ) : (
          <span className="text-[12px] text-muted-foreground/50 italic">
            Sin período seleccionado
          </span>
        )}
      </div>
    </div>
  )
}
