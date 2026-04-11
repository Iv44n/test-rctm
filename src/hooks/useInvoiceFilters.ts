import { useCallback, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import z from 'zod'
import {
  CURRENCY,
  INVOICE_DOCUMENT_TYPE,
  INVOICE_STATUS
} from '@/lib/constants'

export const invoiceFiltersSchema = z.object({
  search: z.string().optional().default(''),
  page: z.coerce.number().default(1),
  limit: z.coerce
    .number()
    .default(20)
    .transform(v => Math.min(v, 20)),
  invoiceStatus: z.enum(INVOICE_STATUS).optional(),
  currency: z.enum(CURRENCY).optional(),
  period: z
    .string()
    .regex(/^\d{6}$/)
    .default(new Date().toISOString().slice(0, 7).replace('-', '')),
  documentType: z
    .enum(INVOICE_DOCUMENT_TYPE)
    .default(INVOICE_DOCUMENT_TYPE.PURCHASE_INVOICES),
  docType: z.string().optional()
})

export type InvoiceFilters = z.infer<typeof invoiceFiltersSchema>

const URL_FIELDS = [
  'search',
  'page',
  'limit',
  'invoiceStatus',
  'currency',
  'period',
  'docType'
] as const
type UrlField = (typeof URL_FIELDS)[number]

function currentPeriod() {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}${month}`
}

function getDefaultFilters(docType: INVOICE_DOCUMENT_TYPE): InvoiceFilters {
  return {
    search: '',
    page: 1,
    limit: 20,
    invoiceStatus: undefined,
    currency: undefined,
    period: currentPeriod(),
    documentType: docType,
    docType: undefined
  }
}

function applyDefaultsFilters(
  filters: InvoiceFilters,
  docType: INVOICE_DOCUMENT_TYPE
): InvoiceFilters {
  return {
    ...filters,
    period: filters.period || currentPeriod(),
    documentType: docType
  }
}

export function filtersToParams(
  filters: InvoiceFilters
): Record<string, string> {
  const entries: Record<string, string> = {}
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === '') continue
    entries[key] = String(value)
  }
  return entries
}

function readPrefixedParams(
  searchParams: URLSearchParams
): Record<string, string> {
  const result: Record<string, string> = {}
  for (const field of URL_FIELDS) {
    const value = searchParams.get(`${field}`)
    if (value !== null) result[field] = value
  }
  return result
}

function writePrefixedParams(
  prev: URLSearchParams,
  updates: Partial<Pick<InvoiceFilters, UrlField>>
): URLSearchParams {
  const next = new URLSearchParams(prev)
  for (const field of URL_FIELDS) {
    if (!(field in updates)) continue
    const value = updates[field as UrlField]
    const urlKey = `${field}`
    if (value === undefined || value === '') {
      next.delete(urlKey)
    } else {
      next.set(urlKey, String(value))
    }
  }
  return next
}

export function useInvoiceFilters(documentType: INVOICE_DOCUMENT_TYPE) {
  const [searchParams, setSearchParams] = useSearchParams()
  const initializedRef = useRef(false)
  const prevDocumentTypeRef = useRef(documentType)

  // biome-ignore lint/correctness/useExhaustiveDependencies: <>
  useEffect(() => {
    const docTypeChanged = prevDocumentTypeRef.current !== documentType
    prevDocumentTypeRef.current = documentType

    if (!initializedRef.current) {
      initializedRef.current = true
      const rawObject = readPrefixedParams(searchParams)
      const parsed = invoiceFiltersSchema.parse(rawObject)
      const withDefaults = applyDefaultsFilters(parsed, documentType)

      setSearchParams(
        prev =>
          writePrefixedParams(
            prev,
            withDefaults as Partial<Pick<InvoiceFilters, UrlField>>
          ),
        { replace: true }
      )
      return
    }

    if (docTypeChanged) {
      setSearchParams(prev => writePrefixedParams(prev, { page: 1 }), {
        replace: true
      })
    }
  }, [documentType])

  const rawObject = readPrefixedParams(searchParams)
  const rawFilters = invoiceFiltersSchema.parse(rawObject)
  const filters = applyDefaultsFilters(rawFilters, documentType)

  const setFilters = useCallback(
    (updates: Partial<InvoiceFilters>) => {
      setSearchParams(
        prev =>
          writePrefixedParams(
            prev,
            updates as Partial<Pick<InvoiceFilters, UrlField>>
          ),
        { replace: true }
      )
    },
    [setSearchParams]
  )

  const resetFilters = useCallback(() => {
    const defaults = getDefaultFilters(documentType)
    setSearchParams(
      prev =>
        writePrefixedParams(
          prev,
          defaults as Partial<Pick<InvoiceFilters, UrlField>>
        ),
      { replace: true }
    )
  }, [setSearchParams, documentType])

  return { filters, setFilters, resetFilters }
}
