import { Receipt, ShoppingCart } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import FilterBar from '@/components/filters/FilterBar'
import { InvoiceTable } from '@/components/invoices/InvoiceTable'
import { Button } from '@/components/ui/button'
import { useIntegrationsInfo } from '@/hooks/useIntegrationsInfo'
import { filtersToParams, useInvoiceFilters } from '@/hooks/useInvoiceFilters'
import { useInvoices } from '@/hooks/useInvoices'
import { useRouter } from '@/hooks/useRouter'
import {
  CURRENCY,
  EXPORT_TYPE,
  INVOICE_DOCUMENT_TYPE,
  INVOICE_STATUS
} from '@/lib/constants'
import { cn } from '@/lib/utils'
import { invoiceService } from '@/services/invoice.service'
import { IntegrationProvider } from '@/services/user.service'

export interface Option {
  value: INVOICE_STATUS
  label: string
  className?: string
}

export interface CurrencyOption {
  value: CURRENCY
  label: string
  className?: string
}

const STATUSES_OPTIONS: Option[] = [
  {
    value: INVOICE_STATUS.PENDING_DETAILS,
    label: 'Pendiente',
    className:
      'px-2 rounded-full bg-amber-500/10 text-amber-600 border-amber-200 dark:border-amber-800 dark:text-amber-400'
  },
  {
    value: INVOICE_STATUS.WITH_DETAILS,
    label: 'Con detalles',
    className:
      'px-2 rounded-full bg-blue-500/10 text-blue-600 border-blue-200 dark:border-blue-800 dark:text-blue-400'
  },
  {
    value: INVOICE_STATUS.CONSULTED,
    label: 'Consultado',
    className:
      'px-2 rounded-full bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:border-emerald-800 dark:text-emerald-400'
  }
]

const CURRENCY_OPTIONS: CurrencyOption[] = [
  {
    value: CURRENCY.PEN,
    label: 'Soles',
    className:
      'px-2 rounded-full bg-amber-500/10 text-amber-600 border-amber-200 dark:border-amber-800 dark:text-amber-400'
  },
  {
    value: CURRENCY.USD,
    label: 'Dólares',
    className:
      'px-2 rounded-full bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:border-emerald-800 dark:text-emerald-400'
  }
]

const TABS = [
  {
    id: INVOICE_DOCUMENT_TYPE.PURCHASE_INVOICES,
    label: 'Comprobantes de Compras',
    icon: ShoppingCart,
    activeColor:
      'border-primary text-primary dark:border-primary dark:text-primary'
  },
  {
    id: INVOICE_DOCUMENT_TYPE.SALES_INVOICES,
    label: 'Comprobantes de Ventas',
    icon: Receipt,
    activeColor:
      'border-primary text-primary dark:border-primary dark:text-primary'
  }
] as const

interface TabPanelProps {
  documentType: INVOICE_DOCUMENT_TYPE
  visible: boolean
}

const VALID_TAB_IDS = new Set(TABS.map(t => t.id))

function TabPanel({ documentType, visible }: TabPanelProps) {
  const router = useRouter()
  const { filters, setFilters, resetFilters } = useInvoiceFilters(documentType)
  const {
    data: invoiceResponse,
    isLoading,
    isError,
    error,
    refetch,
    isFetching
  } = useInvoices(filters, visible)
  const { data: integrationInfo } = useIntegrationsInfo()

  const handleDownload = async (exportType: EXPORT_TYPE) => {
    if (
      !integrationInfo?.find(
        integration => integration.provider === IntegrationProvider.STARSOFT
      ) &&
      exportType === EXPORT_TYPE.STARSOFT
    ) {
      toast.warning('Integración requerida', {
        description: 'Configura StarSoft para poder exportar tus datos.',
        duration: 5000,
        action: (
          <Button
            onClick={() => router.push('/settings/integrations')}
            className="px-3 py-1.5 rounded-md bg-primary text-white text-xs font-medium hover:opacity-90 transition min-w-24"
          >
            Configurar
          </Button>
        )
      })
      return
    }

    if (exportType === EXPORT_TYPE.STARSOFT) {
      if (!filters.currency) {
        toast.info('Debe seleccionar una moneda', {
          description: 'Para exportar a StarSoft debe seleccionar una moneda'
        })
        return
      }
      const params = filtersToParams(filters)
      router.push(`/exports/starsoft?${new URLSearchParams(params)}`)
      return
    }
    try {
      await invoiceService.downloadInvoices(filters, exportType)
    } catch (err: unknown) {
      toast.error('Error al descargar facturas', {
        description: (err as Error).message
      })
    }
  }

  return (
    <div
      role="tabpanel"
      id={`panel-${documentType}`}
      className={cn('space-y-6', !visible && 'hidden')}
    >
      <FilterBar
        filters={filters}
        onFilter={setFilters}
        onClear={resetFilters}
        onDownload={handleDownload}
        onRefetch={refetch}
        isFetching={isFetching}
        statusOptions={STATUSES_OPTIONS}
        currencyOptions={CURRENCY_OPTIONS}
      />
      <InvoiceTable
        invoicesResponse={invoiceResponse}
        isLoading={isLoading}
        isFetching={isFetching}
        isError={isError}
        errorMsg={error?.message}
        invoiceTableTab={documentType}
        onPageChange={page => setFilters({ page })}
      />
    </div>
  )
}

export default function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const rawTab = searchParams.get('tab')
  const activeTab = (
    rawTab && VALID_TAB_IDS.has(rawTab as INVOICE_DOCUMENT_TYPE)
      ? rawTab
      : INVOICE_DOCUMENT_TYPE.PURCHASE_INVOICES
  ) as INVOICE_DOCUMENT_TYPE

  const handleTabChange = (tab: INVOICE_DOCUMENT_TYPE) => {
    setSearchParams(
      prev => {
        const next = new URLSearchParams(prev)
        next.set('tab', tab)
        next.set('page', '1')
        return next
      },
      { replace: true }
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">Facturas</h2>
        <p className="text-sm text-muted-foreground">
          Consulta y gestiona tus facturas electrónicas SUNAT
        </p>
      </div>

      {/* Tab triggers */}
      <div className="border-b border-border">
        <nav className="-mb-px flex w-full" aria-label="Tipos de factura">
          {TABS.map(tab => {
            const isActive = activeTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                onClick={() => handleTabChange(tab.id)}
                className={cn(
                  'inline-flex items-center gap-2 px-5 py-3 text-sm font-medium',
                  'border-b-2 transition-colors duration-150 focus-visible:outline-none',
                  'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
                  'w-full justify-center',
                  isActive
                    ? tab.activeColor
                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {tab.label}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Tab panels — siempre montados, el inactivo se oculta con `hidden` */}
      {TABS.map(tab => (
        <TabPanel
          key={tab.id}
          documentType={tab.id}
          visible={activeTab === tab.id}
        />
      ))}
    </div>
  )
}
