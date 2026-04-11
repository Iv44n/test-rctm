import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  FileX,
  Loader2
} from 'lucide-react'
import { useMemo } from 'react'
import { type INVOICE_DOCUMENT_TYPE, INVOICE_STATUS } from '@/lib/constants'
import type { InvoiceResponse } from '@/services/invoice.service'
import { Button } from '../ui/button'
import { Skeleton } from '../ui/skeleton'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '../ui/table'
import InvoiceRow from './InvoiceRow'
import { ResidenceLegend } from './ResidenceLegend'
import { StatCard } from './StatCard'

interface InvoiceTableProps {
  invoicesResponse?: InvoiceResponse
  isLoading: boolean
  isFetching: boolean
  isError: boolean
  invoiceTableTab: INVOICE_DOCUMENT_TYPE
  errorMsg?: string
  onPageChange: (page: number) => void
}

const TABLE_HEADERS = [
  'T. Comprobante',
  'Fecha emisión',
  'N° comprobante',
  'RUC',
  'Razón Social',
  'Moneda',
  'T. Cambio',
  'IGV (S/)',
  'T. Pago',
  'Total',
  'Detracción',
  'Estado',
  ''
] as const

const DEFAULT_STATS = {
  total: 0,
  withDetails: 0,
  pending: 0,
  withDetraction: 0,
  taxableAmount: '0.00',
  igv: '0.00',
  nonTaxableAmount: '0.00',
  isc: '0.00',
  otherCharges: '0.00',
  icbper: '0.00',
  totalAmount: '0.00'
}

function buildPageNumbers(
  totalPages: number,
  currentPage: number
): (number | '...')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const pages: (number | '...')[] = [1]
  if (currentPage > 3) pages.push('...')
  for (
    let i = Math.max(2, currentPage - 1);
    i <= Math.min(totalPages - 1, currentPage + 1);
    i++
  ) {
    pages.push(i)
  }
  if (currentPage < totalPages - 2) pages.push('...')
  pages.push(totalPages)
  return pages
}

function gt0(val?: string | null): boolean {
  return parseFloat(val ?? '0') > 0
}

function SyncBanner({ total }: { total?: number }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 text-blue-800 dark:border-blue-900/50 dark:bg-blue-950/50 dark:text-blue-300">
      <Loader2 className="h-5 w-5 shrink-0 animate-spin" />
      <div className="flex flex-col">
        <p className="text-sm font-medium">
          {total !== undefined
            ? `Sincronizando con SUNAT - SIRE (${total} cargados hasta ahora)`
            : 'Sincronizando con SUNAT - SIRE'}
        </p>
        <p className="text-xs opacity-80">
          {total !== undefined
            ? 'Continúa procesándose en segundo plano...'
            : 'Obteniendo comprobantes de SUNAT - SIRE, aparecerán aquí en breve...'}
        </p>
      </div>
    </div>
  )
}

function StatsSection({ stats }: { stats: typeof DEFAULT_STATS }) {
  const conditionalItems = [
    gt0(stats.isc) && { label: 'ISC', value: stats.isc },
    gt0(stats.otherCharges) && {
      label: 'Otros cargos',
      value: stats.otherCharges
    },
    gt0(stats.icbper) && { label: 'ICBPER', value: stats.icbper }
  ].filter(Boolean) as { label: string; value: string }[]

  return (
    <div className="space-y-3">
      {/* Comprobantes */}
      <div className="space-y-1.5">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
          Comprobantes
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatCard label="Total" value={stats.total} sub="en este período" />
          <StatCard
            label="Con detalles"
            value={stats.withDetails}
            sub={`de ${stats.total} comprobantes`}
            accent="teal"
          />
          <StatCard
            label="Sin detalles"
            value={stats.pending}
            sub="pendientes"
            accent="amber"
          />
          <StatCard
            label="Con detracción"
            value={stats.withDetraction}
            sub={`de ${stats.total} comprobantes`}
            accent="blue"
          />
        </div>
      </div>

      {/* Montos */}
      <div className="space-y-1.5">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
          Montos (S/)
        </p>

        {/* Fila fija: siempre 4 columnas */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatCard
            label="Monto gravado"
            value={stats.taxableAmount}
            isCurrency
          />
          <StatCard label="IGV neto" value={stats.igv} isCurrency />
          <StatCard
            label="No gravado"
            value={stats.nonTaxableAmount}
            isCurrency
          />
          {/* 4ta celda: primer condicional o vacío invisible para mantener el grid */}
          {conditionalItems[0] ? (
            <StatCard
              label={conditionalItems[0].label}
              value={conditionalItems[0].value}
              isCurrency
            />
          ) : (
            <div aria-hidden="true" />
          )}
        </div>

        {/* Fila extra solo si hay más de 1 condicional */}
        {conditionalItems.length > 1 && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {conditionalItems.slice(1).map(item => (
              <StatCard
                key={item.label}
                label={item.label}
                value={item.value}
                isCurrency
              />
            ))}
          </div>
        )}

        {/* Total: siempre su propia fila, destacado */}
        <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/40 dark:bg-emerald-950/30 px-4 py-3 flex items-baseline justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            Total
          </p>
          <div className="text-right">
            <p className="text-2xl font-medium tabular-nums text-emerald-800 dark:text-emerald-300">
              {Math.round(parseFloat(stats.totalAmount)).toLocaleString(
                'es-PE'
              )}
            </p>
            <p className="text-[11px] text-emerald-600/80 dark:text-emerald-500">
              S/{' '}
              {parseFloat(stats.totalAmount).toLocaleString('es-PE', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Pagination({
  page,
  totalPages,
  isFetching,
  onPageChange
}: {
  page: number
  totalPages: number
  isFetching: boolean
  onPageChange: (page: number) => void
}) {
  const pageNumbers = useMemo(
    () => buildPageNumbers(totalPages, page),
    [totalPages, page]
  )

  if (totalPages <= 1) return null

  return (
    <nav aria-label="Paginación de facturas">
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          disabled={page === 1 || isFetching}
          aria-label="Página anterior"
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Button>

        {pageNumbers.map((p, i) =>
          p === '...' ? (
            <span
              key={`ellipsis-${
                // biome-ignore lint/suspicious/noArrayIndexKey: <>
                i
              }`}
              className="px-1 text-sm text-muted-foreground"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <Button
              key={p}
              variant={p === page ? 'default' : 'outline'}
              size="sm"
              className="h-8 w-8 p-0 text-sm"
              aria-label={`Ir a página ${p}`}
              aria-current={p === page ? 'page' : undefined}
              disabled={isFetching}
              onClick={() => onPageChange(p as number)}
            >
              {p}
            </Button>
          )
        )}

        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          disabled={page === totalPages || isFetching}
          aria-label="Página siguiente"
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  )
}

export function InvoiceTable({
  invoicesResponse,
  isLoading,
  isFetching,
  isError,
  errorMsg,
  invoiceTableTab,
  onPageChange
}: InvoiceTableProps) {
  const invoices = invoicesResponse?.invoices ?? []
  const page = invoicesResponse?.page ?? 1
  const limit = invoicesResponse?.limit ?? 20
  const total = invoicesResponse?.total ?? 0
  const totalPages = invoicesResponse?.totalPages ?? 1

  const syncStatus = invoicesResponse?.syncStatus ?? 'completed'
  const isSyncing = syncStatus === 'processing' || syncStatus === 'pending'

  const stats = useMemo(() => {
    if (invoicesResponse?.stats) return invoicesResponse.stats

    const count = invoices.length
    const withDetails = invoices.filter(
      i => i.invoiceStatus === INVOICE_STATUS.WITH_DETAILS
    ).length
    const withDetraction = invoices.filter(i => i.detraction).length

    return {
      ...DEFAULT_STATS,
      total: count,
      withDetails,
      pending: count - withDetails,
      withDetraction
    }
  }, [invoices, invoicesResponse?.stats])

  const startIdx = (page - 1) * limit + 1
  const endIdx = Math.min(page * limit, total)

  // ── Loading state ──
  if (isLoading || (invoices.length === 0 && isSyncing)) {
    return (
      <div className="space-y-4">
        {isSyncing && <SyncBanner />}
        <div className="space-y-2" aria-busy="true">
          {Array.from({ length: 5 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: <>
            <Skeleton key={i} className="h-14 w-full rounded-md" />
          ))}
        </div>
      </div>
    )
  }

  // ── Error state ──
  if (isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center py-20 text-destructive"
      >
        <div className="mb-4 rounded-full bg-destructive/10 p-4">
          <AlertCircle className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="text-base font-semibold">
          {errorMsg ?? 'Error al cargar facturas'}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Intenta de nuevo más tarde.
        </p>
      </div>
    )
  }

  // ── Empty state ──
  if (invoices.length === 0) {
    return (
      <div
        role="status"
        className="flex flex-col items-center justify-center py-20 text-muted-foreground"
      >
        <div className="mb-4 rounded-full bg-muted p-4">
          <FileX className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="text-base font-semibold text-foreground">
          No se encontraron facturas
        </p>
        <p className="mt-1 text-sm">Ajusta los filtros o consulta más tarde.</p>
      </div>
    )
  }

  // ── Main render ──
  return (
    <div className="space-y-4">
      {isSyncing && <SyncBanner total={total} />}

      <StatsSection stats={stats} />

      <div className="rounded-lg border border-dashed border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 px-4 py-2.5">
        <ResidenceLegend />
      </div>

      <div className="relative overflow-x-auto rounded-md">
        {isFetching && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/60 backdrop-blur-[1px] rounded-md">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary">
              {TABLE_HEADERS.map(header => (
                <TableHead
                  key={header}
                  scope="col"
                  className="text-xs uppercase tracking-wide text-muted-foreground font-medium h-12 text-left"
                >
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map(invoice => (
              <InvoiceRow
                key={invoice.id}
                invoice={invoice}
                invoiceTableTab={invoiceTableTab}
              />
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Mostrando{' '}
          <span className="font-medium text-foreground">
            {startIdx} – {endIdx}
          </span>{' '}
          de <span className="font-medium text-foreground">{total}</span>{' '}
          comprobante{total !== 1 ? 's' : ''}
        </p>
        <Pagination
          page={page}
          totalPages={totalPages}
          isFetching={isFetching}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  )
}
