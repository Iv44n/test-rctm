import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { ArrowUpRight, FileText, Receipt, RotateCcw } from 'lucide-react'
import { memo, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { INVOICE_DOCUMENT_TYPE, INVOICE_STATUS } from '@/lib/constants'
import { formatDecimal } from '@/lib/utils'
import type { Invoice } from '@/services/invoice.service'
import { TableCell, TableRow } from '../ui/table'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '../ui/tooltip'

const STATUS_CONFIG: Record<
  INVOICE_STATUS,
  {
    label: string
    variant: 'default' | 'destructive' | 'outline' | 'secondary'
    badgeClass: string
    dotClass: string
    lockedMsg?: string
  }
> = {
  CONSULTED: {
    label: 'Consultada',
    variant: 'default',
    badgeClass:
      'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800',
    dotClass: 'bg-emerald-500',
    lockedMsg: 'La factura aún no tiene detalles'
  },
  PENDING_DETAILS: {
    label: 'Pendiente',
    variant: 'destructive',
    badgeClass:
      'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800',
    dotClass: 'bg-amber-500 animate-pulse',
    lockedMsg: 'La factura está en proceso de obtención de detalles'
  },
  WITH_DETAILS: {
    label: 'Con detalles',
    variant: 'secondary',
    badgeClass:
      'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800',
    dotClass: 'bg-blue-500'
  },
  NOT_FOUND_IN_SUNAT: {
    label: 'No hallado',
    variant: 'destructive',
    badgeClass:
      'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800',
    dotClass: 'bg-red-500'
  }
}

function toLocalDate(isoDate: unknown): Date {
  const date = parseISO(isoDate as string)
  date.setMinutes(date.getMinutes() + date.getTimezoneOffset())
  return date
}

type ResidenceInfo = {
  color: string
  bgColor: string
  label: string
}

function getResidenceInfo(description: string): ResidenceInfo {
  const desc = description.toLowerCase()

  if (desc.includes('habido') && !desc.includes('no')) {
    return { color: '#16a34a', bgColor: '#dcfce7', label: description }
  } else if (desc.includes('activo')) {
    return { color: '#16a34a', bgColor: '#dcfce7', label: description }
  } else if (desc.includes('suspensión') || desc.includes('suspension')) {
    return { color: '#ea580c', bgColor: '#ffedd5', label: description }
  } else if (desc.includes('pendiente') || desc.includes('por verificar')) {
    return { color: '#2563eb', bgColor: '#dbeafe', label: description }
  } else if (desc.includes('no hallado') && !desc.includes('no habido')) {
    return { color: '#dc2626', bgColor: '#fee2e2', label: description }
  } else if (desc.includes('no habido')) {
    return { color: '#7f1d1d', bgColor: '#fef2f2', label: description }
  } else if (desc.includes('no aplicable')) {
    return { color: '#6b7280', bgColor: '#f3f4f6', label: description }
  }
  return { color: '#111827', bgColor: '#f9fafb', label: description }
}

type ContributorProps = {
  contributor: {
    residenceCondition: { description: string }
  } | null
}

function ContributorDot({ contributor }: ContributorProps) {
  if (!contributor) return null

  const info = getResidenceInfo(contributor.residenceCondition.description)

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <span
            role="img"
            aria-label={info.label}
            className="inline-flex shrink-0 w-2 h-2 rounded-full ring-1 ring-white dark:ring-zinc-900 mt-[3px]"
            style={{ backgroundColor: info.color }}
          />
        </TooltipTrigger>
        <TooltipContent
          side="top"
          className="text-xs rounded-md shadow-md"
          style={{ color: info.color, backgroundColor: info.bgColor }}
          render={
            <div>
              <span>{info.label}</span>
              <div
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45"
                style={{ backgroundColor: info.bgColor }}
              />
            </div>
          }
        />
      </Tooltip>
    </TooltipProvider>
  )
}

type InvoiceRowProps = {
  invoice: Invoice & {
    paymentMethod: { type: string; amount: string } | null
    detraction: {
      amount: string
      bankAccount: string
      code: string
      percentage: string
    } | null
    issuerContributor: {
      id: number
      ruc: string
      companyName: string
      address: string
      ssco: boolean
      createdAt: string
      updatedAt: string
      residenceCondition: {
        id: number
        createdAt: string
        description: string
      }
    } | null
  }
  invoiceTableTab: INVOICE_DOCUMENT_TYPE
}

export const DOCUMENT_TYPE_CONFIG: Record<
  string,
  {
    label: string
    icon: React.ReactNode
    badgeClass: string
    dotClass: string
  }
> = {
  '01': {
    label: 'Factura',
    icon: <FileText size={12} strokeWidth={1.5} />,
    badgeClass: 'bg-blue-50 text-blue-700 border border-blue-200',
    dotClass: 'bg-blue-500'
  },
  '03': {
    label: 'Boleta',
    icon: <Receipt size={12} strokeWidth={1.5} />,
    badgeClass: 'bg-green-50 text-green-700 border border-green-200',
    dotClass: 'bg-green-500'
  },
  '07': {
    label: 'Nota de Crédito',
    icon: <RotateCcw size={12} strokeWidth={1.5} />,
    badgeClass: 'bg-red-50 text-red-700 border border-red-200',
    dotClass: 'bg-red-500'
  },
  '08': {
    label: 'Nota de Débito',
    icon: <ArrowUpRight size={12} strokeWidth={1.5} />,
    badgeClass: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
    dotClass: 'bg-yellow-500'
  },
  '53': {
    label: 'Courier / Importación',
    icon: <FileText size={12} strokeWidth={1.5} />,
    badgeClass: 'bg-purple-50 text-purple-700 border border-purple-200',
    dotClass: 'bg-purple-500'
  }
}

const InvoiceRow = memo(function InvoiceRow({
  invoice,
  invoiceTableTab
}: InvoiceRowProps) {
  const navigate = useNavigate()
  const status = STATUS_CONFIG[invoice.invoiceStatus]

  if (!DOCUMENT_TYPE_CONFIG[invoice.docType]) {
    console.warn(`docType desconocido: ${invoice.docType}`, invoice)
  }

  const documentType = DOCUMENT_TYPE_CONFIG[invoice.docType] ?? {
    label: invoice.docType ?? 'Desconocido',
    icon: <FileText size={12} strokeWidth={1.5} />,
    badgeClass: 'bg-zinc-50 text-zinc-700 border border-zinc-200',
    dotClass: 'bg-zinc-400'
  }

  const isClickable = invoice.invoiceStatus === INVOICE_STATUS.WITH_DETAILS

  const date = useMemo(
    () => toLocalDate(invoice.issueDate),
    [invoice.issueDate]
  )

  const handleClick = useCallback(() => {
    if (isClickable) {
      navigate(`/invoice/${invoice.id}`)
    } else {
      toast.info('Factura en proceso', { description: status.lockedMsg })
    }
  }, [isClickable, navigate, invoice.id, status.lockedMsg])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleClick()
      }
    },
    [handleClick]
  )

  const paymentMethod = useMemo(
    () => invoice.paymentMethod?.type ?? '-',
    [invoice.paymentMethod?.type]
  )

  const isHighValue =
    parseFloat(invoice.totalAmount as unknown as string) >= 10000

  if (!documentType || !invoice.docType) {
    return null
  }

  return (
    <TableRow
      role="row"
      tabIndex={0}
      aria-label={`Factura ${invoice.series}-${invoice.number}, ${invoice.receiverName}`}
      aria-disabled={!isClickable}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={[
        'group h-11 border-b border-zinc-100 dark:border-zinc-800/60',
        'text-[0.8rem] transition-all duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
        isClickable
          ? 'cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
          : 'cursor-not-allowed',
        !isClickable && 'opacity-55'
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Tipo de comprobante */}
      <TableCell className="w-[110px] text-zinc-500 dark:text-zinc-400 tabular-nums">
        <span
          className={[
            'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.7rem]',
            documentType?.badgeClass
          ].join(' ')}
        >
          {documentType?.icon}
          {documentType?.label}
        </span>
      </TableCell>
      {/* Date */}
      <TableCell className="w-[110px] text-zinc-500 dark:text-zinc-400 tabular-nums">
        {format(date, 'dd MMM yyyy', { locale: es })}
      </TableCell>

      {/* Series-Number */}
      <TableCell className="w-[110px]">
        <span className="font-mono text-[0.75rem] font-semibold tracking-wide text-zinc-700 dark:text-zinc-300">
          {invoice.series}-{invoice.number}
        </span>
      </TableCell>

      {/* RUC */}
      <TableCell className="w-[110px]">
        <span className="font-mono text-[0.75rem] tabular-nums text-zinc-600 dark:text-zinc-400">
          {invoiceTableTab === INVOICE_DOCUMENT_TYPE.PURCHASE_INVOICES
            ? invoice.issuerRuc
            : invoice.receiverDocNumber}
        </span>
      </TableCell>

      {/* Issuer name + state dot */}
      <TableCell className="max-w-[200px]">
        <div className="flex items-start gap-0 min-w-0">
          <ContributorDot contributor={invoice.issuerContributor} />
          <span className="truncate font-medium text-zinc-800 dark:text-zinc-200 leading-snug">
            {invoiceTableTab === INVOICE_DOCUMENT_TYPE.PURCHASE_INVOICES
              ? invoice.issuerName
              : invoice.receiverName}
          </span>
        </div>
      </TableCell>

      {/* Currency */}
      <TableCell className="w-[60px]">
        <span className="rounded-sm bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-1.5 py-0.5 text-[0.7rem] font-semibold tracking-widest">
          {invoice.currency}
        </span>
      </TableCell>

      {/* Exchange rate */}
      <TableCell className="w-[80px] tabular-nums text-zinc-500 dark:text-zinc-400 text-left">
        {invoice.exchangeRate ?? '-'}
      </TableCell>

      {/* IGV */}
      <TableCell className="w-[80px] tabular-nums text-zinc-500 dark:text-zinc-400 text-left">
        {invoice.igv != null ? `S/ ${formatDecimal(invoice.igv)}` : '-'}
      </TableCell>

      {/* Payment method */}
      <TableCell className="w-[110px] text-zinc-500 dark:text-zinc-400 text-left">
        {paymentMethod !== '-' ? (
          <span className="rounded-full border border-zinc-200 dark:border-zinc-700 px-2 py-0.5 text-[0.7rem] text-zinc-600 dark:text-zinc-300">
            {paymentMethod}
          </span>
        ) : (
          <span className="text-zinc-300 dark:text-zinc-600">—</span>
        )}
      </TableCell>

      {/* Total */}
      <TableCell className="w-[120px] text-left">
        <span
          className={[
            'tabular-nums font-semibold',
            isHighValue
              ? 'text-zinc-900 dark:text-zinc-100'
              : 'text-zinc-700 dark:text-zinc-300'
          ].join(' ')}
        >
          <span className="text-[0.7rem] font-normal text-zinc-400">S/ </span>
          {formatDecimal(invoice.totalAmount)}
        </span>
      </TableCell>

      {/* Detraction */}
      <TableCell className="w-[120px] text-left">
        <span
          className={[
            'tabular-nums font-semibold',
            isHighValue
              ? 'text-zinc-900 dark:text-zinc-100'
              : 'text-zinc-700 dark:text-zinc-300'
          ].join(' ')}
        >
          {invoice.detraction ? (
            <span className="text-zinc-400">
              <span className="text-primary mr-1">
                S/ {formatDecimal(invoice.detraction.amount)}
              </span>
              {' - '}
              {invoice.detraction.percentage}%
            </span>
          ) : (
            '-'
          )}
        </span>
      </TableCell>

      {/* Status badge */}
      <TableCell className="w-[140px]">
        <span
          className={[
            'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.7rem] font-medium whitespace-nowrap',
            status?.badgeClass
          ].join(' ')}
        >
          <span
            className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${status.dotClass}`}
          />
          {status.label}
        </span>
      </TableCell>

      {/* Chevron hint (only for clickable rows) */}
      <TableCell className="w-8 pr-3 pl-0">
        {isClickable && (
          <svg
            role="img"
            aria-label="Chevron hint"
            className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-500 dark:text-zinc-600 dark:group-hover:text-zinc-400 transition-colors"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 5l7 7-7 7"
            />
          </svg>
        )}
      </TableCell>
    </TableRow>
  )
})

export default InvoiceRow
