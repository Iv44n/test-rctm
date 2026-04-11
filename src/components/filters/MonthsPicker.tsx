import { endOfMonth, startOfMonth } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { MONTH_NAMES } from '@/lib/constants'
import { cn } from '@/lib/utils'

interface MonthsPickerProps {
  startDate?: Date
  endDate?: Date
  onChange: (start: Date, end: Date) => void
}

const toKey = (year: number, month: number) => year * 12 + month

function buildInitialKeys(startDate?: Date, endDate?: Date): Set<number> {
  if (!startDate) return new Set()

  const startKey = toKey(startDate.getFullYear(), startDate.getMonth())

  if (!endDate) return new Set([startKey])

  const endKey = toKey(endDate.getFullYear(), endDate.getMonth())
  const [lo, hi] = startKey <= endKey ? [startKey, endKey] : [endKey, startKey]

  return new Set(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i))
}

function keysToDateRange(keys: Set<number>): [Date, Date] | null {
  if (keys.size === 0) return null

  const sorted = Array.from(keys).sort((a, b) => a - b)
  const [minKey, maxKey] = [sorted[0], sorted[sorted.length - 1]]

  return [
    startOfMonth(new Date(Math.floor(minKey / 12), minKey % 12)),
    endOfMonth(new Date(Math.floor(maxKey / 12), maxKey % 12))
  ]
}

export default function MonthsPicker({
  startDate,
  endDate,
  onChange
}: MonthsPickerProps) {
  const today = useMemo(() => new Date(), [])
  const todayKey = useMemo(
    () => toKey(today.getFullYear(), today.getMonth()),
    [today]
  )

  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [selectedKeys, setSelectedKeys] = useState(() =>
    buildInitialKeys(startDate, endDate)
  )

  const handleToggle = useCallback(
    (monthIdx: number) => {
      const key = toKey(viewYear, monthIdx)

      setSelectedKeys(prev => {
        const next = new Set(prev)

        if (next.has(key)) {
          next.delete(key)
        } else {
          next.add(key)
        }

        const range = keysToDateRange(next)
        if (range) onChange(...range)

        return next
      })
    },
    [viewYear, onChange]
  )

  const isMaxYear = viewYear >= today.getFullYear()

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <NavButton onClick={() => setViewYear(y => y - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </NavButton>

        <span className="text-sm font-semibold">{viewYear}</span>

        <NavButton onClick={() => setViewYear(y => y + 1)} disabled={isMaxYear}>
          <ChevronRight className="h-4 w-4" />
        </NavButton>
      </div>

      <div className="grid grid-cols-4 gap-1">
        {MONTH_NAMES.map((name, idx) => {
          const isFuture = toKey(viewYear, idx) > todayKey
          const isActive = selectedKeys.has(toKey(viewYear, idx))

          return (
            <MonthButton
              // biome-ignore lint/suspicious/noArrayIndexKey: <>
              key={idx}
              label={name}
              active={isActive}
              disabled={isFuture}
              onClick={() => handleToggle(idx)}
            />
          )
        })}
      </div>
    </div>
  )
}

interface NavButtonProps {
  onClick: () => void
  disabled?: boolean
  children: React.ReactNode
}

function NavButton({ onClick, disabled, children }: NavButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="p-1 rounded-full hover:bg-muted transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
    >
      {children}
    </button>
  )
}

interface MonthButtonProps {
  label: string
  active: boolean
  disabled: boolean
  onClick: () => void
}

function MonthButton({ label, active, disabled, onClick }: MonthButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'rounded-lg px-1 py-2 text-xs font-medium border transition-all duration-150 select-none',
        disabled && 'opacity-25 cursor-not-allowed',
        active && 'bg-foreground text-background border-foreground',
        !active && !disabled && 'border-transparent hover:bg-muted'
      )}
    >
      {label}
    </button>
  )
}
