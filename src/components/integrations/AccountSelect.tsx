import { ChevronDown, Loader2, Search } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useChartAccounts } from '@/hooks/useStarSoft'
import { cn } from '@/lib/utils'
import type { SearchChartAccountsResponse } from '@/services/integrations/star-soft.service'

interface AccountSelectProps {
  value: string | null
  onChange: (account: SearchChartAccountsResponse) => void
}

export default function AccountSelect({ value, onChange }: AccountSelectProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [open, setOpen] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const {
    data: accounts = [],
    isLoading,
    error
  } = useChartAccounts(debouncedQuery)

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
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleOpen = useCallback(() => {
    setOpen(v => !v)
  }, [])

  const handleSelect = useCallback(
    async (account: SearchChartAccountsResponse) => {
      onChange(account)
      setOpen(false)
      setSearchQuery('')
      setDebouncedQuery('')
    },
    [onChange]
  )

  const handleClear = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    setSearchQuery('')
    setDebouncedQuery('')
  }, [])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        ref={buttonRef}
        onClick={handleOpen}
        className={cn(
          'flex items-center gap-1.5 w-full min-w-[160px] px-2.5 py-1.5 rounded-md border text-xs transition-all duration-150',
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
              {value}
            </span>
            <ChevronDown
              size={11}
              className={cn(
                'text-muted-foreground/60 ml-auto shrink-0 transition-transform duration-200',
                open && 'rotate-180'
              )}
            />
          </>
        ) : (
          <>
            <span className="text-muted-foreground/70">Asignar cuenta…</span>
            <ChevronDown
              size={11}
              className={cn(
                'text-muted-foreground/40 ml-auto shrink-0 transition-transform duration-200',
                open && 'rotate-180'
              )}
            />
          </>
        )}
      </button>

      {open && (
        <div className="absolute z-50 bg-popover border border-border rounded-xl shadow-xl overflow-hidden mt-2">
          {/* Search input */}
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
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Buscar por código o nombre…"
                className="flex-1 text-xs bg-transparent outline-none text-foreground placeholder:text-muted-foreground/50"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-muted-foreground/50 hover:text-muted-foreground transition-colors text-[10px] leading-none"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Results list */}
          <div className="max-h-56 overflow-y-auto py-1">
            {error ? (
              <div className="px-3 py-4 text-center">
                <p className="text-xs text-destructive">
                  Error al cargar cuentas
                </p>
              </div>
            ) : isLoading ? (
              <div className="px-3 py-4 flex items-center justify-center gap-2 text-muted-foreground">
                <Loader2 size={13} className="animate-spin" />
                <span className="text-xs">Buscando…</span>
              </div>
            ) : accounts.length === 0 ? (
              <div className="px-3 py-4 text-center">
                <p className="text-xs text-muted-foreground">
                  {debouncedQuery
                    ? `Sin resultados para "${debouncedQuery}"`
                    : 'No hay cuentas disponibles'}
                </p>
              </div>
            ) : (
              <>
                {!debouncedQuery && (
                  <p className="px-3 pt-1 pb-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">
                    Cuentas disponibles
                  </p>
                )}
                {accounts.map(acc => {
                  // isSelected compares against the actual selected value, not the search query
                  const isSelected = value === acc.accountCode
                  return (
                    <button
                      type="button"
                      key={acc.accountCode}
                      onClick={() => handleSelect(acc)}
                      className={cn(
                        'flex items-center gap-2.5 w-full px-3 py-2 transition-colors duration-100 text-left',
                        'hover:bg-secondary/80',
                        isSelected && 'bg-primary/6'
                      )}
                    >
                      <span
                        className={cn(
                          'shrink-0 w-1.5 h-1.5 rounded-full transition-colors',
                          isSelected ? 'bg-primary' : 'bg-transparent'
                        )}
                      />
                      <span
                        className={cn(
                          'font-mono text-[11px] shrink-0 min-w-30 tabular-nums',
                          isSelected
                            ? 'text-primary font-medium'
                            : 'text-muted-foreground'
                        )}
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {acc.accountCode}
                      </span>
                      <span
                        className={cn(
                          'text-xs flex-1 truncate leading-tight',
                          isSelected
                            ? 'text-foreground font-medium'
                            : 'text-foreground/80'
                        )}
                      >
                        {acc.description}
                      </span>
                      {acc.costCenterEnabled && (
                        <span className="ml-auto shrink-0 text-[10px] px-1.5 py-0.5 rounded-full bg-warning/10 text-warning border border-warning/25 font-medium">
                          CC
                        </span>
                      )}
                    </button>
                  )
                })}
              </>
            )}
          </div>

          {/* Footer */}
          <div className="px-3 py-1.5 border-t border-border/50 bg-muted/30 flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground/50">
              {accounts.length} resultado{accounts.length !== 1 ? 's' : ''}
            </span>
            <span className="text-[10px] text-muted-foreground/40">
              <kbd className="px-1 py-0.5 rounded bg-border/60 font-mono">
                CC
              </kbd>{' '}
              = requiere centro de costo
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
