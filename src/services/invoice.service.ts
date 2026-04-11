import type { InvoiceFilters } from '@/hooks/useInvoiceFilters'
import type { INVOICE_STATUS } from '@/lib/constants'
import api from './api'

export interface InvoiceFile {
  id: number
  fileName: string
  fileSize: number | null
  sunatFileType: string // 'xml' | 'pdf' | 'cdr'
  uploadedAt: string
}

export interface Invoice {
  id: number
  userId: string

  // Emisor
  issuerRuc: string
  issuerName: string
  issuerDocType: string

  // Período SIRE (YYYYMM)
  period: string
  sireCar: string

  // Documento
  issueDate: string // ISO date string
  docType: string // '01' Factura | '03' Boleta
  series: string
  number: string

  // Receptor
  receiverDocNumber: string
  receiverName: string

  // Montos (Decimal serializado como string)
  taxableAmount: string
  igv: string
  nonTaxableAmount: string
  totalAmount: string

  currency: string // 'PEN' | 'USD' | 'EUR'
  exchangeRate: string // Decimal como string

  // Estados
  status: string // Estado SIRE: '0' anulado | '1' aceptado | '2' pendiente
  invoiceStatus: INVOICE_STATUS
}

export interface InvoiceResponse {
  invoices: (Invoice & {
    paymentMethod: {
      type: string
      amount: string
    } | null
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
  })[]
  total: number
  page: number
  limit: number
  totalPages: number
  stats?: {
    total: number
    withDetails: number
    pending: number
    withDetraction: number
    taxableAmount: string
    igv: string
    totalAmount: string
    nonTaxableAmount: string
    otherCharges: string
    icbper: string
    isc: string
  }
  syncStatus?: 'pending' | 'processing' | 'partial' | 'completed' | 'error'
}

export interface InvoiceDetailTax {
  id: number
  invoiceDetailId: number
  taxableAmount: string // Decimal como string
  taxAmount: string // Decimal como string
  taxCategoryId: string // Código de categoría SUNAT
  taxPercent: string // Decimal como string (ej. "18.000000")
  taxExemptionReasonCode: string | null // '10' Gravado | '20' Exonerado | '30' Inafecto…
  taxId: string | null // '1000' IGV | '2000' ISC | '7152' ICBPER
  taxName: string | null // 'IGV' | 'ISC' | 'ICBPER'
  taxTypeCode: string | null // 'VAT' | 'ISC' | 'ICBPER'
}

export interface InvoiceDetailAllowanceCharge {
  id: number
  invoiceDetailId: number
  isCharge: boolean // true = cargo | false = descuento
  amount: string // Decimal como string
  baseAmount: string | null
  factor: string | null
  reasonCode: string | null
}

export interface InvoiceDetail {
  id: number
  invoiceId: number
  createdAt: string
  updatedAt: string

  description: string // Descripción del bien/servicio
  quantity: string // Decimal como string
  unitOfMeasure: string // Unidad de medida (ej. 'NIU', 'ZZ')
  code: string | null // Código interno del bien/servicio
  unitPrice: string // Precio unitario SIN IGV — Decimal como string
  lineExtensionAmount: string // cantidad × unitPrice — Decimal como string
  referencePriceAmount: string // Decimal como string
  referencePriceTypeCode: string | null
  isFree: boolean // true = operación gratuita

  invoiceDetailTaxes: InvoiceDetailTax[]
  invoiceDetailAllowanceCharges: InvoiceDetailAllowanceCharge[]
}

export interface InvoiceDetraction {
  id: number
  invoiceId: number
  bankAccount: string // Número de cuenta de detracciones
  code: string // Código de bien/servicio SUNAT
  percentage: string // Decimal como string (ej. "12.000000")
  amount: string // Decimal como string
}

export interface PaymentInstallment {
  id: number
  paymentMethodId: number
  code: string // 'Cuota001', 'Cuota002'…
  amount: string // Decimal como string
  dueDate: string // Fecha de vencimiento (string SUNAT)
}

export interface InvoicePaymentMethod {
  id: number
  invoiceId: number
  type: string // 'Contado' | 'Credito'
  amount: string | null // Decimal como string
  paymentInstallments: PaymentInstallment[]
}

export interface InvoiceWithDetails extends Invoice {
  invoiceDetails: InvoiceDetail[]
  invoiceFiles: InvoiceFile[]
  detraction: InvoiceDetraction | null
  paymentMethod: InvoicePaymentMethod | null
}

export type InvoiceStatusResponse =
  | { status: INVOICE_STATUS.WITH_DETAILS; message: string }
  | InvoiceWithDetails

export const invoiceService = {
  getInvoices: async (filters: InvoiceFilters): Promise<InvoiceResponse> => {
    const { data } = await api.get(`/invoices`, {
      params: filters
    })

    return data
  },

  getInvoiceById: async (id: string): Promise<InvoiceStatusResponse> => {
    const { data } = await api.get<InvoiceStatusResponse>(`/invoices/${id}`)
    return data
  },

  downloadInvoices: async (
    {
      period,
      documentType,
      docType,
      search,
      currency,
      page,
      limit
    }: InvoiceFilters,
    formatFile: string
  ): Promise<void> => {
    const params = new URLSearchParams({
      period,
      format: formatFile,
      documentType,
      ...(docType && { docType }),
      ...(search && { search }),
      ...(currency && { currency }),
      ...(page && { page: page.toString() }),
      ...(limit && { limit: limit.toString() })
    })

    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/api/export-invoices?${params}`,
      { credentials: 'include', method: 'GET' }
    )

    if (!response.ok) {
      const json = await response.json()
      throw new Error(json.message ?? 'Error al descargar las facturas')
    }

    const disposition = response.headers.get('Content-Disposition')
    const filename =
      disposition?.match(/filename="(.+)"/)?.[1] ?? `facturas.${formatFile}`

    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    setTimeout(() => URL.revokeObjectURL(url), 100)
  },

  getFileDownloadUrl: async (
    invoiceId: number,
    fileId: number
  ): Promise<{ url: string }> => {
    const { data } = await api.get<{ url: string }>(
      `/export-invoices/${invoiceId}/${fileId}`
    )
    return data
  }
}
