import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { invoiceService } from '@/services/invoice.service'
import type { InvoiceFilters } from './useInvoiceFilters'

export function useInvoices(
  { documentType, ...filters }: InvoiceFilters,
  enabled: boolean
) {
  return useQuery({
    queryKey: ['invoices', documentType, JSON.stringify(filters)],
    queryFn: () => invoiceService.getInvoices({ documentType, ...filters }),
    staleTime: 1000 * 60 * 5,
    placeholderData: keepPreviousData,
    enabled,
    refetchInterval: query =>
      query.state.data?.syncStatus === 'processing' ||
      query.state.data?.syncStatus === 'pending'
        ? 3000
        : false
  })
}

export function useInvoice(id: string) {
  return useQuery({
    queryKey: ['invoice', id],
    queryFn: () => invoiceService.getInvoiceById(id),
    enabled: !!id
  })
}
