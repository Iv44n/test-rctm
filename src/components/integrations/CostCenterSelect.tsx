import { ChevronDown, Loader2, Search, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useCostCenters } from '@/hooks/useStarSoft'
import { cn } from '@/lib/utils'
import type { SearchCostCentersResponse } from '@/services/integrations/star-soft.service'

interface CostCenterSelectProps {
  value: SearchCostCentersResponse | null
  onChange: (costCenter: SearchCostCentersResponse | null) => void
}

export default function CostCenterSelect({
  value,
  onChange
}: CostCenterSelectProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [open, setOpen] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const {
    data: costCenters = [],
    isLoading,
    error
  } = useCostCenters(debouncedQuery)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 400)
    return () => clearTimeout(timer)
  }, [searchQuery])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
        setSearchQuery('')
        setDebouncedQuery('')
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  const handleOpen = useCallback(() => setOpen(v => !v), [])

  const handleSelect = useCallback(
    (costCenter: SearchCostCentersResponse) => {
      onChange(costCenter)
      setOpen(false)
      setSearchQuery('')
      setDebouncedQuery('')
    },
    [onChange]
  )

  const handleClear = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      onChange(null)
    },
    [onChange]
  )

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Trigger button */}
      <button
        type="button"
        onClick={handleOpen}
        className={cn(
          'flex items-center gap-1.5 w-full px-2.5 py-1.5 rounded-md border text-xs transition-all duration-150',
          'hover:border-border hover:bg-secondary/60',
          value
            ? 'border-border bg-card text-foreground font-medium shadow-sm'
            : 'border-dashed border-input bg-transparent text-muted-foreground',
          open && 'border-primary/40 ring-2 ring-ring/10 bg-card shadow-sm'
        )}
      >
        {value ? (
          <>
            <span
              className="font-mono text-[11px] text-primary shrink-0"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              {value.code}
            </span>
            <span className="text-xs text-foreground/70 flex-1 truncate text-left">
              {value.description}
            </span>
            <X
              size={11}
              onClick={handleClear}
              className="text-muted-foreground/50 hover:text-muted-foreground ml-auto shrink-0 transition-colors"
            />
          </>
        ) : (
          <>
            <span className="text-muted-foreground/70 flex-1 text-left">
              Asignar centro de costo…
            </span>
            <ChevronDown
              size={11}
              className={cn(
                'text-muted-foreground/40 shrink-0 transition-transform duration-200',
                open && 'rotate-180'
              )}
            />
          </>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 left-0 top-full mt-1.5 w-full min-w-[280px] bg-popover border border-border rounded-xl shadow-xl overflow-hidden">
          {/* Search */}
          <div className="p-2 border-b border-border/60">
            <div
              className={cn(
                'flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-all duration-150',
                'bg-muted/60 border border-border/50',
                'focus-within:bg-card focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-ring/10'
              )}
            >
              {isLoading ? (
                <Loader2
                  size={12}
                  className="text-muted-foreground/60 shrink-0 animate-spin"
                />
              ) : (
                <Search
                  size={12}
                  className="text-muted-foreground/60 shrink-0"
                />
              )}
              <input
                ref={inputRef}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Buscar por código o nombre…"
                className="flex-1 text-xs bg-transparent outline-none text-foreground placeholder:text-muted-foreground/50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    setDebouncedQuery('')
                  }}
                  className="text-muted-foreground/50 hover:text-muted-foreground transition-colors"
                >
                  <X size={11} />
                </button>
              )}
            </div>
          </div>

          {/* Results */}
          <div className="max-h-56 overflow-y-auto py-1">
            {error ? (
              <div className="px-3 py-4 text-center">
                <p className="text-xs text-destructive">
                  Error al cargar centros de costo
                </p>
              </div>
            ) : isLoading ? (
              <div className="px-3 py-4 flex items-center justify-center gap-2 text-muted-foreground">
                <Loader2 size={13} className="animate-spin" />
                <span className="text-xs">Buscando…</span>
              </div>
            ) : costCenters.length === 0 ? (
              <div className="px-3 py-4 text-center">
                <p className="text-xs text-muted-foreground">
                  {debouncedQuery
                    ? `Sin resultados para "${debouncedQuery}"`
                    : 'No hay centros de costo disponibles'}
                </p>
              </div>
            ) : (
              <>
                {!debouncedQuery && (
                  <p className="px-3 pt-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">
                    Centros de costo
                  </p>
                )}
                {costCenters.map(cc => {
                  const isSelected = value?.id === cc.id
                  return (
                    <button
                      type="button"
                      key={cc.id}
                      onClick={() => handleSelect(cc)}
                      className={cn(
                        'flex items-center gap-2.5 w-full px-3 py-2 transition-colors duration-100 text-left',
                        'hover:bg-secondary/80',
                        isSelected && 'bg-primary/6'
                      )}
                    >
                      <span
                        className={cn(
                          'shrink-0 w-1.5 h-1.5 rounded-full transition-colors',
                          isSelected ? 'bg-primary' : 'bg-border'
                        )}
                      />
                      <span
                        className={cn(
                          'font-mono text-[11px] shrink-0 w-28 tabular-nums truncate',
                          isSelected
                            ? 'text-primary font-medium'
                            : 'text-muted-foreground'
                        )}
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {cc.code}
                      </span>
                      <span
                        className={cn(
                          'text-xs flex-1 truncate leading-tight',
                          isSelected
                            ? 'text-foreground font-medium'
                            : 'text-foreground/80'
                        )}
                      >
                        {cc.description}
                      </span>
                    </button>
                  )
                })}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="px-3 py-1.5 border-t border-border/50 bg-muted/30">
            <span className="text-[10px] text-muted-foreground/50">
              {costCenters.length} resultado
              {costCenters.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
