import { Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { Input } from '../ui/input'

const DEBOUNCE_MS = 500

type Props = {
  value: string
  onFilter: (value: string) => void
  className?: string
}

export function SearchBar({ value, onFilter, className }: Props) {
  const [local, setLocal] = useState(value)

  useEffect(() => {
    setLocal(value)
  }, [value])

  useEffect(() => {
    if (local === value) return

    const timer = setTimeout(() => onFilter(local), DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [local, onFilter, value])

  const handleClear = () => {
    setLocal('')
    onFilter('')
  }

  return (
    <div className={cn('relative w-full max-w-sm', className)}>
      <Search
        className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
        strokeWidth={1.75}
      />
      <Input
        placeholder="Buscar por RUC o proveedor..."
        value={local}
        onChange={e => setLocal(e.target.value)}
        className="pl-9 pr-8 h-9 rounded-xl border-muted bg-muted/30
                   focus-visible:ring-0 focus-visible:ring-transparent
                   focus-visible:border-border placeholder:text-sm"
      />
      {local && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-3.5 w-3.5" strokeWidth={1.75} />
        </button>
      )}
    </div>
  )
}
