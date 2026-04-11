import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  FileArchive,
  FileX,
  Loader2
} from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useInvoice } from '@/hooks/useInvoices'
import { useRouter } from '@/hooks/useRouter'
import { formatDecimal } from '@/lib/utils'
import {
  type InvoiceWithDetails,
  invoiceService
} from '@/services/invoice.service'

const DOC_TYPE: Record<string, string> = {
  '01': 'Factura',
  '03': 'Boleta'
}

const CURRENCY_SYMBOL: Record<string, string> = {
  PEN: 'S/',
  USD: '$',
  EUR: '€'
}

/*  Código de afectación IGV (SUNAT tabla 7)j
const EXEMPTION_REASON: Record<
  string,
  { label: string; variant: 'neutral' | 'info' | 'warning' }
> = {
  '10': { label: 'Gravado', variant: 'neutral' },
  '11': { label: 'Gravado – Ret. parcial', variant: 'neutral' },
  '12': { label: 'Gravado – Ret. total', variant: 'neutral' },
  '20': { label: 'Exonerado', variant: 'info' },
  '30': { label: 'Inafecto', variant: 'warning' },
  '31': { label: 'Inafecto – Ret. completa', variant: 'warning' },
  '32': { label: 'Inafecto – Transf. gratuita', variant: 'warning' },
  '33': { label: 'Inafecto – Fact. por pagar', variant: 'warning' },
  '34': { label: 'Inafecto – Transf. entre est.', variant: 'warning' },
  '35': { label: 'Inafecto – Sect. público', variant: 'warning' },
  '36': { label: 'Inafecto – Adm. gratuita', variant: 'warning' },
  '37': { label: 'Inafecto – Otros conceptos', variant: 'warning' },
  '40': { label: 'Exportación', variant: 'info' }
} */

const FILE_TYPE_LABEL: Record<string, string> = {
  xml: 'XML',
  pdf: 'PDF',
  cdr: 'CDR'
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  return `${(bytes / 1024).toFixed(1)} KB`
}

function cn(...classes: (string | false | undefined | null)[]) {
  return classes.filter(Boolean).join(' ')
}

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  success:
    'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:ring-emerald-800',
  warning:
    'bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:ring-amber-800',
  danger:
    'bg-red-50 text-red-700 ring-1 ring-red-200 dark:bg-red-950 dark:text-red-300 dark:ring-red-800',
  info: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:ring-sky-800',
  neutral: 'bg-muted text-muted-foreground ring-1 ring-border'
}

function Badge({
  variant = 'neutral',
  dot = false,
  children,
  className
}: {
  variant?: BadgeVariant
  dot?: boolean
  children: React.ReactNode
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium tracking-wide',
        BADGE_CLASSES[variant],
        className
      )}
    >
      {dot && (
        <span
          className="inline-block w-1.5 h-1.5 rounded-full bg-current opacity-70"
          aria-hidden
        />
      )}
      {children}
    </span>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-3">
      {children}
    </p>
  )
}

function MetaItem({
  label,
  value,
  mono = false
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] uppercase tracking-[0.09em] font-semibold text-muted-foreground">
        {label}
      </span>
      <span className={cn('text-sm text-foreground', mono && 'font-mono')}>
        {value}
      </span>
    </div>
  )
}

function Divider() {
  return <div className="border-t border-border/50" />
}

// ─── Detracción ───────────────────────────────────────────────────────────────

function DetractionAlert({
  detraction,
  currency
}: {
  detraction: NonNullable<InvoiceWithDetails['detraction']>
  currency: string
}) {
  const sym = CURRENCY_SYMBOL[currency] ?? currency
  return (
    <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40 p-4">
      <div className="mt-0.5 shrink-0">
        <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
      </div>

      <div className="flex flex-col gap-2 w-full min-w-0">
        <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
          Comprobante con detracción
        </p>

        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-amber-800 dark:text-amber-300">
          <div>
            <span className="opacity-70">Cód. bien/servicio</span>
            <p className="font-mono font-medium">{detraction.code}</p>
          </div>

          <div>
            <span className="opacity-70">Porcentaje</span>
            <p className="font-medium">
              {Number(detraction.percentage).toFixed(0)}%
            </p>
          </div>

          <div>
            <span className="opacity-70">Monto</span>
            <p className="font-mono font-semibold">
              {sym} {formatDecimal(Number(detraction.amount))}
            </p>
          </div>

          <div>
            <span className="opacity-70">Cta. detracciones</span>
            <p className="font-mono truncate">{detraction.bankAccount}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Cuotas de pago ──────────────────────────────────────────────────────────

function PaymentMethodSection({
  paymentMethod,
  currency
}: {
  paymentMethod: NonNullable<InvoiceWithDetails['paymentMethod']>
  currency: string
}) {
  const [open, setOpen] = useState(false)
  const sym = CURRENCY_SYMBOL[currency] ?? currency
  const hasInstallments = paymentMethod.paymentInstallments?.length > 0

  return (
    <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-muted/40 transition-colors"
      >
        <div className="flex items-center gap-3">
          <p className="text-sm font-medium ">Forma de pago</p>
          <Badge variant="neutral">{paymentMethod.type}</Badge>
        </div>
        {hasInstallments && (
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted-foreground transition-transform duration-200',
              open && 'rotate-180'
            )}
          />
        )}
      </button>

      {hasInstallments && open && (
        <>
          <Divider />
          <div className="overflow-x-auto px-5 pb-4 pt-3">
            <table className="w-full text-sm min-w-[400px]">
              <thead>
                <tr>
                  {['Cuota', 'Vencimiento', 'Importe'].map((h, i) => (
                    <th
                      key={h}
                      className={cn(
                        'pb-2 text-[10px] uppercase tracking-[0.09em] text-muted-foreground font-semibold',
                        i === 2 ? 'text-right' : 'text-left',
                        i > 0 && 'pl-6'
                      )}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {paymentMethod.paymentInstallments.map(inst => (
                  <tr key={inst.id}>
                    <td className="py-2 text-xs font-mono text-muted-foreground">
                      {inst.code}
                    </td>
                    <td className="py-2 pl-6 text-xs font-mono">
                      {inst.dueDate}
                    </td>
                    <td className="py-2 pl-6 text-xs font-mono font-medium text-right">
                      {sym} {formatDecimal(Number(inst.amount))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

// ─── Fila expandible de impuesto por línea ────────────────────────────────────

function DetailRow({
  item,
  sym,
  index
}: {
  item: InvoiceWithDetails['invoiceDetails'][number]
  sym: string
  index: number
}) {
  const [open, setOpen] = useState(false)
  const hasTaxes = item.invoiceDetailTaxes?.length > 0
  const hasCharges = item.invoiceDetailAllowanceCharges?.length > 0
  const hasExtra = hasTaxes || hasCharges

  // Resolución del código de afectación: viene de invoiceDetailTaxes si no está
  // en el campo directo del detalle.
  //const exemptionCode =
  item.invoiceDetailTaxes?.[0]?.taxExemptionReasonCode ?? undefined
  //const exemption = exemptionCode ? EXEMPTION_REASON[exemptionCode] : undefined

  return (
    <>
      <tr
        className={cn(
          'border-b border-border/40 last:border-0 transition-colors',
          open ? 'bg-muted/30' : 'hover:bg-muted/20'
        )}
      >
        {/* Índice */}
        <td className="py-3 pl-5 pr-3 text-sm font-mono text-muted-foreground/60 tabular-nums align-top">
          {String(index + 1).padStart(2, '0')}
        </td>

        {/* Descripción + código */}
        <td className="py-3 align-top">
          <p className="text-sm text-foreground leading-snug">
            {item.description || '—'}
          </p>
          {item.code && (
            <p className="mt-0.5 text-xs font-mono text-muted-foreground">
              cód: {item.code}
            </p>
          )}
          {item.isFree && (
            <Badge variant="info" className="mt-1">
              Gratuito
            </Badge>
          )}
        </td>

        {/* Cantidad + UM */}
        <td className="py-3 text-right align-top">
          <p className="text-sm font-mono tabular-nums">
            {formatDecimal(Number(item.quantity))}
          </p>
          {item.unitOfMeasure && (
            <p className="text-[11px] text-muted-foreground">
              {item.unitOfMeasure}
            </p>
          )}
        </td>

        {/* Precio unitario (sin IGV) */}
        <td className="py-3 text-right align-top text-sm font-mono tabular-nums">
          {sym} {formatDecimal(Number(item.unitPrice))}
        </td>

        {/* Precio de referencia */}
        <td className="py-3 text-right align-top text-sm font-mono tabular-nums">
          {sym} {formatDecimal(Number(item.referencePriceAmount))}
        </td>

        {/* Subtotal (lineExtensionAmount = cantidad × precio sin IGV) */}
        <td className="py-3 text-right align-top text-sm font-mono tabular-nums">
          {sym} {formatDecimal(Number(item.lineExtensionAmount))}
        </td>

        {/* Afectación IGV */}
        {/*  <td className="py-3 pr-4 text-right align-top">
          {exemption ? (
            <Badge variant={exemption.variant}>{exemption.label}</Badge>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          )}
        </td> */}

        {/* Expand toggle */}
        <td className="py-3 px-5 align-top">
          {hasExtra && (
            <button
              type="button"
              onClick={() => setOpen(v => !v)}
              className="flex items-center gap-0.5 text-muted-foreground hover:bg-accent rounded-full p-1 transition-colors"
            >
              <ChevronRight
                className={cn(
                  'h-4 w-4 transition-transform duration-150',
                  open && 'rotate-90'
                )}
              />
            </button>
          )}
        </td>
      </tr>

      {/* Panel expandido: impuestos y cargos/descuentos por línea */}
      {open && hasExtra && (
        <tr className="border-b border-border/40 bg-muted/20">
          <td />
          <td colSpan={6} className="pb-3 pt-2 pr-5">
            <div className="space-y-4">
              {/* Impuestos */}
              {hasTaxes && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.09em] font-semibold text-muted-foreground mb-2">
                    Impuestos
                  </p>
                  <div className="space-y-2">
                    {item.invoiceDetailTaxes.map(tax => (
                      <div
                        key={tax.id}
                        className="grid grid-cols-5 gap-4 text-xs"
                      >
                        <div>
                          <p className="text-muted-foreground mb-0.5">Tipo</p>
                          <p className="font-mono">
                            {tax.taxName ?? tax.taxTypeCode ?? '—'}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-0.5">Código</p>
                          <p className="font-mono">{tax.taxId ?? '—'}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-0.5">Tasa</p>
                          <p className="font-mono">
                            {formatDecimal(Number(tax.taxPercent))}%
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-0.5">
                            Base imponible
                          </p>
                          <p className="font-mono tabular-nums">
                            {formatDecimal(Number(tax.taxableAmount))}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-0.5">Monto</p>
                          <p className="font-mono tabular-nums font-medium">
                            {formatDecimal(Number(tax.taxAmount))}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cargos / Descuentos */}
              {hasCharges && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.09em] font-semibold text-muted-foreground mb-2">
                    Cargos y descuentos
                  </p>
                  <div className="space-y-2">
                    {item.invoiceDetailAllowanceCharges.map(ac => (
                      <div
                        key={ac.id}
                        className="grid grid-cols-4 gap-4 text-xs"
                      >
                        <div>
                          <p className="text-muted-foreground mb-0.5">Tipo</p>
                          <p>{ac.isCharge ? 'Cargo' : 'Descuento'}</p>
                        </div>
                        {ac.reasonCode && (
                          <div>
                            <p className="text-muted-foreground mb-0.5">
                              Cód. razón
                            </p>
                            <p className="font-mono">{ac.reasonCode}</p>
                          </div>
                        )}
                        {ac.factor != null && (
                          <div>
                            <p className="text-muted-foreground mb-0.5">
                              Factor
                            </p>
                            <p className="font-mono">
                              {formatDecimal(Number(ac.factor))}
                            </p>
                          </div>
                        )}
                        <div>
                          <p className="text-muted-foreground mb-0.5">
                            Importe
                          </p>
                          <p className="font-mono tabular-nums font-medium">
                            {formatDecimal(Number(ac.amount))}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

// ─── Skeleton loader ──────────────────────────────────────────────────────────

function InvoiceDetailSkeleton() {
  return (
    <div className="space-y-4 p-6 animate-pulse">
      <Skeleton className="h-8 w-24" />
      <div className="rounded-xl border border-border/60 p-6 space-y-4">
        <div className="flex justify-between">
          <div className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
          <Skeleton className="h-10 w-28" />
        </div>
      </div>
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  )
}

// ─── Página principal ─────────────────────────────────────────────────────────

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { data, isLoading, isError } = useInvoice(id ?? '')
  const [isDownloading, setIsDownloading] = useState<number | null>(null)

  const goBack = () => {
    if (router.canGoBack) return router.back()
    router.replace('/dashboard')
  }

  const handleDownload = async (fileId: number, fileName: string) => {
    if (!id) return
    setIsDownloading(fileId)
    try {
      const { url } = await invoiceService.getFileDownloadUrl(
        parseInt(id, 10),
        fileId
      )
      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      a.click()
    } catch {
      toast.error('Error al descargar archivo')
    } finally {
      setIsDownloading(null)
    }
  }

  // ── Estados de carga y error ──
  if (isLoading) return <InvoiceDetailSkeleton />

  if (isError || !data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <FileX className="h-12 w-12 text-muted-foreground" />
        <p className="text-lg font-medium">Factura no encontrada</p>
        <Button variant="outline" onClick={goBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver al dashboard
        </Button>
      </div>
    )
  }

  const invoice = data as InvoiceWithDetails

  // ── Derivados ──
  const sym = CURRENCY_SYMBOL[invoice.currency] ?? invoice.currency
  const docLabel = DOC_TYPE[invoice.docType] ?? invoice.docType

  const issueDate = (() => {
    const d = parseISO(invoice.issueDate as unknown as string)
    d.setMinutes(d.getMinutes() + d.getTimezoneOffset())
    return d
  })()

  const isPEN = invoice.currency === 'PEN'
  const totalPEN = isPEN
    ? Number(invoice.totalAmount)
    : Number(invoice.totalAmount) * Number(invoice.exchangeRate)

  return (
    <div className="space-y-3 animate-fade-in pb-10">
      {/* ── Navegación ── */}
      <Button variant="ghost" size="sm" onClick={goBack} className="-ml-2">
        <ArrowLeft className="mr-1.5 h-4 w-4" />
        Volver
      </Button>

      {/* ── Alerta de detracción (alta prioridad visual) ── */}
      {invoice.detraction && (
        <DetractionAlert
          detraction={invoice.detraction}
          currency={invoice.currency}
        />
      )}

      {/* ── Card principal ── */}
      <div className="rounded-xl border border-border/60 bg-card divide-y divide-border/50 overflow-hidden">
        {/* Header: número, estado, total */}
        <div className="px-6 py-5 flex items-start justify-between gap-4 flex-wrap">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <p className="text-[12px] uppercase tracking-widest font-semibold text-muted-foreground">
                {docLabel}
              </p>
              <span className="text-[10px] text-muted-foreground bg-muted px-2 py-1 rounded">
                {invoice.period}
              </span>
            </div>

            <h1 className="text-2xl font-semibold tracking-tight text-foreground font-mono">
              {invoice.series}-{invoice.number}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span>
                <span className="text-foreground font-medium">Emitida: </span>{' '}
                {format(issueDate, "dd 'de' MMMM, yyyy", { locale: es })}
              </span>
              <span className="hidden sm:inline text-border">·</span>
              <span className="font-medium text-foreground">
                {invoice.currency}
              </span>
              {!isPEN && (
                <>
                  <span className="hidden sm:inline text-border">·</span>
                  <span>
                    TC{' '}
                    <span className="font-mono text-foreground">
                      {formatDecimal(Number(invoice.exchangeRate))}
                    </span>
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Total */}
          <div className="text-right shrink-0">
            <p className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground mb-1">
              Total
            </p>
            <p className="text-3xl font-semibold tracking-tight tabular-nums font-mono">
              <span className="text-lg text-muted-foreground mr-1">S/</span>
              {formatDecimal(totalPEN)}
            </p>
            {!isPEN && (
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                {sym} {formatDecimal(Number(invoice.totalAmount))} original
              </p>
            )}
          </div>
        </div>

        {/* Emisor / Receptor */}
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border/50">
          <div className="px-6 py-5">
            <SectionLabel>Emisor (proveedor)</SectionLabel>
            <div className="space-y-3">
              <MetaItem label="RUC" value={invoice.issuerRuc} mono />
              <MetaItem label="Razón social" value={invoice.issuerName} />
            </div>
          </div>
          <div className="px-6 py-5">
            <SectionLabel>Receptor (cliente)</SectionLabel>
            <div className="space-y-3">
              <MetaItem label={'RUC'} value={invoice.receiverDocNumber} mono />
              <MetaItem label="Razón social" value={invoice.receiverName} />
            </div>
          </div>
        </div>

        {/* Resumen de montos */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-border/50">
          {[
            /*     {
              label: 'Op. gravadas',
              value: `S/ ${formatDecimal(Number(invoice.taxableAmount))}`
            },
            {
              label: 'Op. no gravadas',
              value: `S/ ${formatDecimal(Number(invoice.nonTaxableAmount))}`
            }, */
            {
              label: 'IGV (18%)',
              value: `S/ ${formatDecimal(Number(invoice.igv))}`
            },
            {
              label: 'Total',
              value: `S/ ${formatDecimal(totalPEN)}`,
              highlight: true
            }
          ].map(({ label, value, highlight }) => (
            <div key={label} className="px-5 py-4">
              <p className="text-[10px] uppercase tracking-[0.09em] font-semibold text-muted-foreground mb-1">
                {label}
              </p>
              <p
                className={cn(
                  'text-base font-mono tabular-nums font-medium',
                  highlight ? 'text-foreground' : 'text-foreground/80'
                )}
              >
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Forma de pago (con cuotas expandibles) ── */}
      {invoice.paymentMethod && (
        <PaymentMethodSection
          paymentMethod={invoice.paymentMethod}
          currency={invoice.currency}
        />
      )}

      {/* ── Tabla de ítems ── */}
      {invoice.invoiceDetails?.length > 0 && (
        <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4">
            <SectionLabel>Líneas de detalle</SectionLabel>
            <span className="text-xs text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full">
              {invoice.invoiceDetails.length}{' '}
              {invoice.invoiceDetails.length === 1 ? 'producto' : 'productos'}
            </span>
          </div>

          <Divider />

          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="border-b border-border/50 bg-muted/30">
                  <th className="py-2.5 pl-5 pr-2 text-left w-10">
                    <span className="text-[10px] uppercase tracking-[0.09em] text-muted-foreground font-semibold">
                      #
                    </span>
                  </th>
                  {[
                    ['Descripción', 'min-w-96 text-left'],
                    ['Cant. / UM', 'min-w-20 text-right'],
                    ['P. Unitario', 'min-w-32 text-right'],
                    ['Precio de referencia', 'min-w-42 text-right pr-0'],
                    ['Subtotal', 'min-w-28 text-right'],
                    //['Afectación', 'text-right'],
                    ['', 'w-12']
                  ].map(([h, align]) => (
                    <th
                      key={h}
                      className={cn(
                        'py-2.5 text-[10px] uppercase tracking-[0.09em] text-muted-foreground font-semibold',
                        align
                      )}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoice.invoiceDetails.map((item, i) => (
                  <DetailRow key={item.id} item={item} sym={sym} index={i} />
                ))}
              </tbody>
            </table>
          </div>

          {/* Totales al pie */}
          <div className="flex flex-col items-end gap-1.5 px-5 py-4 border-t border-border/50">
            {/*      <div className="flex gap-8 text-sm">
              <span className="text-muted-foreground min-w-[120px] text-right">
                Op. gravadas
              </span>
              <span className="font-mono tabular-nums min-w-[90px] text-right">
                S/ {formatDecimal(Number(invoice.taxableAmount))}
              </span>
            </div>
            <div className="flex gap-8 text-sm">
              <span className="text-muted-foreground min-w-[120px] text-right">
                Op. no gravadas
              </span>
              <span className="font-mono tabular-nums min-w-[90px] text-right">
                S/ {formatDecimal(Number(invoice.nonTaxableAmount))}
              </span>
            </div> */}
            <div className="flex gap-8 text-sm">
              <span className="text-muted-foreground min-w-[120px] text-right">
                IGV
              </span>
              <span className="font-mono tabular-nums min-w-[90px] text-right">
                S/ {formatDecimal(Number(invoice.igv))}
              </span>
            </div>
            <div className="h-px w-[240px] bg-border/50 my-1" />
            <div className="flex gap-8 text-sm font-medium">
              <span className="min-w-[120px] text-right">Total</span>
              <span className="font-mono tabular-nums min-w-[90px] text-right text-base">
                S/ {formatDecimal(totalPEN)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── Archivos del comprobante ── */}
      {invoice.invoiceFiles?.length > 0 && (
        <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
          <div className="px-5 py-4">
            <SectionLabel>Archivos del comprobante</SectionLabel>
            <div className="flex flex-wrap gap-2">
              {invoice.invoiceFiles.map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handleDownload(f.id, f.fileName)}
                  disabled={isDownloading === f.id}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border/60 bg-background text-sm text-muted-foreground cursor-pointer hover:border-border hover:text-foreground hover:bg-muted/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isDownloading === f.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin opacity-60" />
                  ) : (
                    <FileArchive className="h-3.5 w-3.5" />
                  )}
                  <span className="font-mono text-xs font-semibold">
                    {FILE_TYPE_LABEL[f.sunatFileType] ?? f.sunatFileType}
                  </span>
                  {f.fileSize != null && (
                    <span className="text-xs text-muted-foreground/80">
                      {formatBytes(f.fileSize)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
