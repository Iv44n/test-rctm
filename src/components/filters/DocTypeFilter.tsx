import clsx from 'clsx'
import { FileText } from 'lucide-react'
import { useState } from 'react'
import type { InvoiceFilters } from '@/hooks/useInvoiceFilters'
import { Checkbox } from '../ui/checkbox'
import FilterChip from './FilterChip'

const DOC_TYPE_OPTIONS = [
  { value: '01', label: 'Factura' },
  { value: '03', label: 'Boleta' },
  { value: '07', label: 'Nota de Crédito' }
]

interface DocTypeFilterProps {
  filters: InvoiceFilters
  onFilter: (updates: Partial<InvoiceFilters>) => void
}

export default function DocTypeFilter({
  filters,
  onFilter
}: DocTypeFilterProps) {
  const [open, setOpen] = useState(false)

  const isActive = !!filters.docType
  const label =
    DOC_TYPE_OPTIONS.find(o => o.value === filters.docType)?.label ??
    'Tipo Doc.'

  const handleApply = (value: string) => {
    // Toggle: clicking the already-selected option clears it
    onFilter({
      docType: filters.docType === value ? undefined : value,
      page: 1
    })
    setOpen(false)
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onFilter({ docType: undefined, page: 1 })
    setOpen(false)
  }

  return (
    <FilterChip
      icon={FileText}
      label={label}
      active={isActive}
      onClear={handleClear}
      open={open}
      onOpenChange={setOpen}
    >
      <div className="space-y-2 py-3 px-2">
        {DOC_TYPE_OPTIONS.map(opt => {
          const checked = filters.docType === opt.value

          return (
            <button
              type="button"
              key={opt.value}
              className={clsx(
                'flex w-full items-center gap-3 rounded-md px-2 py-1 cursor-pointer',
                'hover:bg-muted/40 transition-colors'
              )}
              onClick={() => handleApply(opt.value)}
            >
              <Checkbox checked={checked} />
              <span className="text-sm">{opt.label}</span>
            </button>
          )
        })}
      </div>
    </FilterChip>
  )
}
