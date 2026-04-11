import clsx from 'clsx'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { CalendarDays, CheckCircle2, RefreshCw, X } from 'lucide-react'
import { useState } from 'react'
import { Separator } from '@/components/ui/separator'
import type { InvoiceFilters } from '@/hooks/useInvoiceFilters'
import type { CURRENCY, EXPORT_TYPE, INVOICE_STATUS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { CurrencyOption, Option } from '@/pages/DashboardPage'
import { DownloadButton } from '../invoices/DownloadButton'
import { Checkbox } from '../ui/checkbox'
import { DateFilter } from './DateFilter'
import DocTypeFilter from './DocTypeFilter'
import FilterChip from './FilterChip'
import { SearchBar } from './SearchBar'

interface FilterBarProps {
  filters: InvoiceFilters
  onFilter: (filters: Partial<InvoiceFilters>) => void
  onClear: () => void
  onDownload?: (exportType: EXPORT_TYPE) => Promise<void>
  onRefetch: () => void
  isFetching?: boolean
  statusOptions: Option[]
  currencyOptions: CurrencyOption[]
}

function countActiveFilters(f: InvoiceFilters) {
  return [f.period, f.invoiceStatus, f.currency].filter(Boolean).length
}

export default function FilterBar({
  filters,
  onFilter,
  onClear,
  onDownload,
  onRefetch,
  isFetching = false,
  statusOptions,
  currencyOptions
}: FilterBarProps) {
  const activeCount = countActiveFilters(filters)

  // Cada chip maneja su propio open
  const [dateOpen, setDateOpen] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)
  const [currencyOpen, setCurrencyOpen] = useState(false)

  const isDateActive = !!filters.period
  const isStatusActive = !!filters.invoiceStatus
  const isCurrencyActive = !!filters.currency

  const dateLabel = filters.period
    ? format(
        new Date(
          parseInt(filters.period.slice(0, 4), 10),
          parseInt(filters.period.slice(4, 6), 10) - 1,
          1
        ),
        'MMM yyyy',
        {
          locale: es
        }
      ).replace(/^\w/, c => c.toUpperCase())
    : 'Fecha'

  const statusLabel =
    statusOptions.find(o => o.value === filters.invoiceStatus)?.label ??
    'Estado'

  const currencyLabel =
    currencyOptions.find(o => o.value === filters.currency)?.label ?? 'Moneda'

  const handleClearDate = (e: React.MouseEvent) => {
    e.stopPropagation()
    onFilter({ period: undefined, page: 1 })
    setDateOpen(false)
  }

  const handleClearStatus = (e: React.MouseEvent) => {
    e.stopPropagation()
    onFilter({ invoiceStatus: undefined, page: 1 })
    setStatusOpen(false)
  }

  const handleClearCurrency = (e: React.MouseEvent) => {
    e.stopPropagation()
    onFilter({ currency: undefined, page: 1 })
    setCurrencyOpen(false)
  }

  const handleApplyStatus = (status: INVOICE_STATUS) => {
    onFilter({ invoiceStatus: status, page: 1 })
    setStatusOpen(false)
  }

  const handleApplyCurrency = (currency: CURRENCY) => {
    onFilter({ currency, page: 1 })
    setCurrencyOpen(false)
  }

  const RefreshButton = () => (
    <button
      type="button"
      onClick={onRefetch}
      disabled={isFetching}
      title="Actualizar"
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground',
        'hover:text-foreground hover:bg-muted/50 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150'
      )}
    >
      <RefreshCw
        className={cn('h-3.5 w-3.5', isFetching && 'animate-spin')}
        strokeWidth={1.75}
      />
    </button>
  )

  return (
    <div
      className={cn(
        'flex items-center flex-wrap gap-1.5 rounded-2xl border border-border/50 bg-background/80',
        'px-3 py-2.5 shadow-[0_1px_4px_rgba(0,0,0,0.06)]'
      )}
    >
      <SearchBar
        value={filters.search}
        onFilter={search => onFilter({ search, page: 1 })}
      />

      {/* Mobile */}
      <div className="flex sm:hidden flex-1 items-center gap-1.5">
        <div className="flex-1" />
        {onDownload && <DownloadButton onDownload={onDownload} />}
        <RefreshButton />
      </div>

      {/* Desktop */}
      <div className="hidden sm:flex flex-wrap items-center gap-1.5 flex-1">
        <FilterChip
          icon={CalendarDays}
          label={dateLabel}
          active={isDateActive}
          onClear={handleClearDate}
          open={dateOpen}
          onOpenChange={setDateOpen}
        >
          <div className="p-4">
            <DateFilter
              period={filters.period}
              onFilter={period => onFilter({ period, page: 1 })}
            />
          </div>
        </FilterChip>

        <FilterChip
          icon={CheckCircle2}
          label={currencyLabel}
          active={isCurrencyActive}
          onClear={handleClearCurrency}
          open={currencyOpen}
          onOpenChange={setCurrencyOpen}
        >
          <div className="space-y-2 py-3 px-2">
            {currencyOptions.map(opt => {
              const checked = filters.currency === opt.value

              return (
                <button
                  type="button"
                  key={opt.value}
                  className={clsx(
                    'flex items-center gap-3 cursor-pointer',
                    'hover:bg-muted/40 transition-colors'
                  )}
                  onClick={() => handleApplyCurrency(opt.value)}
                >
                  <Checkbox checked={checked} />

                  <div className="flex items-center gap-2 text-sm">
                    <span className={opt.className}>{opt.label}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </FilterChip>

        <FilterChip
          icon={CheckCircle2}
          label={statusLabel}
          active={isStatusActive}
          onClear={handleClearStatus}
          open={statusOpen}
          onOpenChange={setStatusOpen}
        >
          <div className="space-y-2 py-3 px-2">
            {statusOptions.map(opt => {
              const checked = filters.invoiceStatus === opt.value

              return (
                <button
                  type="button"
                  key={opt.value}
                  className={clsx(
                    'flex items-center gap-3 cursor-pointer',
                    'hover:bg-muted/40 transition-colors'
                  )}
                  onClick={() => handleApplyStatus(opt.value)}
                >
                  <Checkbox checked={checked} />

                  <div className="flex items-center gap-2 text-sm">
                    <span className={opt.className}>{opt.label}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </FilterChip>

        <DocTypeFilter filters={filters} onFilter={onFilter} />

        <div className="flex-1" />

        <div className="flex items-center gap-1">
          {activeCount > 0 && (
            <>
              <button
                type="button"
                onClick={onClear}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all duration-150"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Limpiar</span>
                <span className="flex min-w-[18px] items-center justify-center rounded-full bg-muted px-1 text-[11px] font-semibold tabular-nums">
                  {activeCount}
                </span>
              </button>
              <Separator
                orientation="vertical"
                className="mx-1 h-4 opacity-50"
              />
            </>
          )}

          {onDownload && (
            <>
              <DownloadButton onDownload={onDownload} />
              <Separator
                orientation="vertical"
                className="mx-1 h-4 opacity-50"
              />
            </>
          )}

          <RefreshButton />
        </div>
      </div>
    </div>
  )
}
