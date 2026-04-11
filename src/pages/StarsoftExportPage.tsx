import {
  ArrowLeft,
  Download,
  FileOutput,
  Info,
  Layers,
  Loader2,
  Receipt,
  ServerCrash
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import z from 'zod'
import AccountSelect from '@/components/integrations/AccountSelect'
import CostCenterSelect from '@/components/integrations/CostCenterSelect'
import ProgressRing from '@/components/ProgressRing'
import { Badge } from '@/components/ui/badge'
import { useRouter } from '@/hooks/useRouter'
import {
  useExportPurchasesAndSuppliers,
  useInvoiceDetailsForMapping,
  useMappingProduct
} from '@/hooks/useStarSoft'
import { CURRENCY, INVOICE_DOCUMENT_TYPE } from '@/lib/constants'
import { cn, parseSearchParams } from '@/lib/utils'
import type {
  InvoicesDetailsForMappingResponse,
  SearchChartAccountsResponse,
  SearchCostCentersResponse
} from '@/services/integrations/star-soft.service'

interface RowState {
  invoiceDetailId: number
  account: SearchChartAccountsResponse | null
  costCenter: SearchCostCentersResponse | null
}

function isMapped(row: RowState): boolean {
  if (!row.account) return false
  if (row.account.costCenterEnabled && !row.costCenter) return false
  return true
}

function buildInitialRows(
  data: InvoicesDetailsForMappingResponse[]
): RowState[] {
  return data.map(item => ({
    invoiceDetailId: item.id,
    account: item.invoiceDetailAccounting?.account ?? null,
    costCenter: item.invoiceDetailAccounting?.costCenter ?? null
  }))
}

const TABLE_COLS = [
  { label: 'Producto', className: 'w-[200px] pl-4' },
  { label: 'Factura', className: 'w-[110px]' },
  { label: 'Código de cuenta', className: 'w-[180px]' },
  { label: 'Descripción', className: '' },
  { label: 'Centro de costo', className: 'w-[200px]' },
  { label: 'Estado', className: 'w-[110px]' }
]

const exportSchema = z.object({
  period: z
    .string()
    .regex(/^\d{6}$/, 'El período debe tener el formato YYYYMM'),
  currency: z.enum(CURRENCY),
  documentType: z.enum(INVOICE_DOCUMENT_TYPE)
})

type ExportParams = z.infer<typeof exportSchema>

export default function StarsoftExportPage() {
  const [searchParams] = useSearchParams()
  const parsed = parseSearchParams(searchParams, exportSchema)

  if (!parsed.success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
          <ServerCrash className="h-6 w-6 text-destructive" />
        </div>
        <p className="text-sm font-medium text-foreground">
          Error al cargar los parámetros de exportación
        </p>
        <p className="text-xs text-muted-foreground">{parsed.error.message}</p>
      </div>
    )
  }

  return <Main filters={parsed.data} />
}

function Main({ filters }: { filters: ExportParams }) {
  const router = useRouter()

  const {
    data: invoicesDetailsForMapping = [],
    isLoading,
    error
  } = useInvoiceDetailsForMapping({
    period: filters.period,
    currency: filters.currency,
    documentType: filters.documentType
  })

  const mapProduct = useMappingProduct()
  const [rows, setRows] = useState<RowState[]>([])

  useEffect(() => {
    if (invoicesDetailsForMapping.length > 0)
      setRows(buildInitialRows(invoicesDetailsForMapping))
  }, [invoicesDetailsForMapping])

  const updateRow = (id: number, patch: Partial<RowState>) =>
    setRows(prev =>
      prev.map(r => (r.invoiceDetailId === id ? { ...r, ...patch } : r))
    )

  const handleAccountChange = (
    id: number,
    account: SearchChartAccountsResponse | null
  ) => {
    updateRow(id, { account, costCenter: null })

    if (!account) return

    mapProduct.mutateAsync({
      invoiceDetailId: invoicesDetailsForMapping.find(r => r.id === id)
        ?.id as number,
      accountId: account.id,
      costCenterId: undefined,
      taxClassification: ''
    })
  }

  const handleCostCenterChange = (
    id: number,
    costCenter: SearchCostCentersResponse | null
  ) => {
    updateRow(id, { costCenter })

    const row = rows.find(r => r.invoiceDetailId === id)
    if (!row?.account || !costCenter) return

    mapProduct.mutateAsync({
      invoiceDetailId: invoicesDetailsForMapping.find(r => r.id === id)
        ?.id as number,
      accountId: row.account.id,
      costCenterId: costCenter.id,
      taxClassification: ''
    })
  }

  const mappedCount = rows.filter(isMapped).length
  const allMapped = rows.length > 0 && mappedCount === rows.length
  const uniqueInvoices = new Set(
    invoicesDetailsForMapping.map(r => r.invoice.number)
  ).size

  const exportPurchasesAndSuppliers = useExportPurchasesAndSuppliers()

  const handleBack = () =>
    router.canGoBack ? router.back() : router.push('/dashboard')

  const handleExport = () => {
    if (!allMapped) {
      toast.error('Faltan cuentas por asignar', {
        description: `${rows.length - mappedCount} producto(s) aún sin mapear.`
      })
      return
    }
    const period = filters.period

    exportPurchasesAndSuppliers.mutateAsync({
      period,
      currency: filters.currency,
      documentType: filters.documentType
    })
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
        <p className="text-sm">Cargando productos…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
          <ServerCrash className="h-6 w-6 text-destructive" />
        </div>
        <p className="text-sm font-medium text-foreground">
          Error al cargar los datos
        </p>
        <p className="text-xs text-muted-foreground">{error.message}</p>
      </div>
    )
  }

  return (
    <div className="space-y-5 p-6">
      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="mt-0.5 h-8 w-8 flex items-center justify-center rounded-lg border bg-card hover:bg-secondary transition-colors shrink-0 shadow-sm"
          >
            <ArrowLeft size={14} className="text-muted-foreground" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-semibold text-foreground tracking-tight">
                Exportar a StarSoft
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-primary/8 text-primary border border-primary/20">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                Vista previa
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">
              Asigna cuentas contables a los productos antes de generar los
              archivos de exportación.
            </p>
          </div>
        </div>

        {rows.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Progreso de mapeo</p>
              <p className="text-sm font-semibold">
                <span
                  className={cn(allMapped ? 'text-success' : 'text-primary')}
                >
                  {mappedCount}
                </span>
                <span className="text-muted-foreground font-normal">
                  {' '}
                  / {rows.length}
                </span>
              </p>
            </div>
            <ProgressRing
              value={mappedCount}
              max={rows.length}
              complete={allMapped}
            />
          </div>
        )}
      </div>

      {/* ── Info Card ── */}
      <div className="rounded-xl border border-info/20 bg-info/5 px-4 py-3.5 flex items-start gap-3">
        <div className="mt-0.5 h-7 w-7 rounded-lg bg-info/10 flex items-center justify-center shrink-0">
          <Info size={13} className="text-info" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap gap-4 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-info">
              <Receipt size={12} />
              <span className="font-normal opacity-75">
                Facturas seleccionadas:
              </span>
              <strong>{uniqueInvoices}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-info">
              <Layers size={12} />
              <span className="font-normal opacity-75">
                Productos a mapear:
              </span>
              <strong>{rows.length}</strong>
            </span>
          </div>
          <p className="text-xs text-info/80 leading-relaxed">
            Debes asignar una cuenta del plan contable a cada producto. Si la
            cuenta seleccionada requiere centro de costo, deberás elegir uno.
          </p>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileOutput size={14} className="text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">
              Productos a exportar
            </span>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
              {rows.length} filas
            </span>
          </div>
          {rows.length > 0 && !allMapped && (
            <span className="text-xs text-warning bg-warning/10 border border-warning/25 px-2.5 py-1 rounded-full">
              {rows.length - mappedCount} sin mapear
            </span>
          )}
        </div>

        <div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                {TABLE_COLS.map(({ label, className }) => (
                  <th
                    key={label}
                    className={cn(
                      'text-left px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground',
                      className
                    )}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {rows.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-sm text-muted-foreground"
                  >
                    No se encontraron productos para el rango de fechas
                    seleccionado.
                  </td>
                </tr>
              ) : (
                rows.map(row => {
                  const apiRow = invoicesDetailsForMapping.find(
                    r => r.id === row.invoiceDetailId
                  )
                  const mapped = isMapped(row)

                  return (
                    <tr
                      key={row.invoiceDetailId}
                      className="group hover:bg-primary/3 transition-colors duration-100"
                    >
                      <td className="pl-4 pr-3 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full shrink-0 transition-colors',
                              mapped
                                ? 'bg-success/60'
                                : 'bg-muted-foreground/30 group-hover:bg-primary/40'
                            )}
                          />
                          <span className="text-sm font-medium text-foreground truncate max-w-[170px]">
                            {apiRow?.description ?? '—'}
                          </span>
                        </div>
                      </td>

                      <td className="px-3 py-3">
                        <span
                          className="text-[11px] text-muted-foreground tabular-nums"
                          style={{ fontFamily: "'JetBrains Mono', monospace" }}
                        >
                          {`${apiRow?.invoice.series}-${apiRow?.invoice.number}`}
                        </span>
                      </td>

                      <td className="px-3 py-3">
                        <AccountSelect
                          value={row.account?.accountCode ?? null}
                          onChange={account =>
                            handleAccountChange(row.invoiceDetailId, account)
                          }
                        />
                      </td>

                      <td className="px-3 py-3">
                        {row.account ? (
                          <span className="text-xs text-muted-foreground">
                            {row.account.description}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground/30 italic">
                            —
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3">
                        {row.account?.costCenterEnabled ? (
                          <CostCenterSelect
                            value={row.costCenter}
                            onChange={cc =>
                              handleCostCenterChange(row.invoiceDetailId, cc)
                            }
                          />
                        ) : (
                          <span className="text-xs text-muted-foreground/30">
                            —
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3">
                        <Badge variant={mapped ? 'default' : 'secondary'}>
                          {mapped ? 'Mapeado' : 'Pendiente'}
                        </Badge>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {rows.length > 0 && (
          <div className="px-4 py-2.5 border-t bg-muted/20 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {mappedCount} de {rows.length} productos mapeados
            </span>
            <div className="flex gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-success/60" /> Mapeado
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-muted-foreground/30" />{' '}
                Pendiente
              </span>
              <span className="inline-flex items-center gap-1 text-warning">
                <span className="w-2 h-2 rounded-full bg-warning/70" /> CC
                requerido
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ── Export section ── */}
      <div className="flex items-center justify-between rounded-xl border bg-card px-5 py-4 shadow-sm">
        <div>
          <p className="text-sm font-medium text-foreground">
            {allMapped
              ? 'Todo listo para exportar'
              : rows.length === 0
                ? 'Sin productos para exportar'
                : `Completa el mapeo (${rows.length - mappedCount} pendientes)`}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Se descargará un ZIP con los archivos TXT compatibles con StarSoft.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={!allMapped}
          className={cn(
            'flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
            allMapped
              ? 'bg-primary text-primary-foreground hover:opacity-90 shadow-md active:scale-[0.98]'
              : 'bg-muted text-muted-foreground cursor-not-allowed border border-border'
          )}
        >
          <Download size={15} />
          Generar exportación StarSoft
        </button>
      </div>
    </div>
  )
}
