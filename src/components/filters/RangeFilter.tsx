import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { CalendarIcon, ChevronDown } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover'
import { cn } from '@/lib/utils'

interface RangeFilterProps {
  startDate?: Date
  endDate?: Date
  onApply: (start?: Date, end?: Date) => void
  onClear: () => void
}

export function RangeFilter({ startDate, endDate, onApply }: RangeFilterProps) {
  const [open, setOpen] = useState(false)
  const [localStart, setLocalStart] = useState<Date | undefined>(startDate)
  const [localEnd, setLocalEnd] = useState<Date | undefined>(endDate)
  const [tab, setTab] = useState<'start' | 'end'>('start')

  useEffect(() => {
    setLocalStart(startDate)
  }, [startDate])
  useEffect(() => {
    setLocalEnd(endDate)
  }, [endDate])

  const hasValue = startDate || endDate

  const label =
    startDate && endDate
      ? `${format(startDate, 'dd MMM', { locale: es })} – ${format(endDate, 'dd MMM yyyy', { locale: es })}`
      : startDate
        ? `Desde ${format(startDate, 'dd MMM', { locale: es })}`
        : 'Seleccionar rango'

  const handleApply = () => {
    setOpen(false)
    onApply(localStart, localEnd)
  }

  const handleClearLocal = () => {
    setLocalStart(undefined)
    setLocalEnd(undefined)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger>
        <button
          type="button"
          className={cn(
            'flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-all duration-200',
            hasValue
              ? 'border-foreground bg-foreground text-background'
              : 'border-border bg-background text-foreground hover:border-foreground/40'
          )}
        >
          <CalendarIcon className="h-3.5 w-3.5" />
          <span>{label}</span>
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 transition-transform duration-200',
              open && 'rotate-180'
            )}
          />
        </button>
      </PopoverTrigger>

      <PopoverContent
        className="w-auto p-0 rounded-2xl shadow-xl border-border/60"
        align="start"
        sideOffset={8}
      >
        <div className="p-4 space-y-3">
          {/* Start / End tabs */}
          <div className="flex items-center gap-1 rounded-xl bg-muted p-0.5">
            {(['start', 'end'] as const).map(t => (
              <button
                type="button"
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  'flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-200',
                  tab === t
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {t === 'start'
                  ? localStart
                    ? `Desde: ${format(localStart, 'dd MMM', { locale: es })}`
                    : 'Desde'
                  : localEnd
                    ? `Hasta: ${format(localEnd, 'dd MMM', { locale: es })}`
                    : 'Hasta'}
              </button>
            ))}
          </div>

          {tab === 'start' ? (
            <Calendar
              mode="single"
              selected={localStart}
              onSelect={d => {
                setLocalStart(d)
                if (localEnd && d && d > localEnd) setLocalEnd(undefined)
                setTab('end')
              }}
              locale={es}
              className="p-0 pointer-events-auto"
            />
          ) : (
            <Calendar
              mode="single"
              selected={localEnd}
              onSelect={d => setLocalEnd(d)}
              disabled={date => (localStart ? date < localStart : false)}
              locale={es}
              className="p-0 pointer-events-auto"
            />
          )}

          <div className="flex items-center justify-between pt-1 border-t border-border/60">
            <button
              type="button"
              onClick={handleClearLocal}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Limpiar
            </button>
            <Button
              size="sm"
              onClick={handleApply}
              disabled={!localStart && !localEnd}
              className="rounded-full h-7 px-4 text-xs"
            >
              Aplicar
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
