import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { INVOICE_DOCUMENT_TYPE } from '@/lib/constants'
import { startSoftIntegrationService } from '@/services/integrations/star-soft.service'

const chartAccountsQueryKey = 'chart-accounts'

export function useChartAccounts(query: string) {
  return useQuery({
    queryKey: [chartAccountsQueryKey, query],
    queryFn: () => startSoftIntegrationService.searchAccounts(query),
    placeholderData: []
  })
}

const costCentersQueryKey = 'cost-centers'

export function useCostCenters(query: string) {
  return useQuery({
    queryKey: [costCentersQueryKey, query],
    queryFn: () => startSoftIntegrationService.searchCostCenters(query),
    placeholderData: []
  })
}

const invoiceDetailsForMappingQueryKey = 'invoice-details-for-mapping'

export const useInvoiceDetailsForMapping = (params: {
  period: string
  currency: string
  documentType: INVOICE_DOCUMENT_TYPE
}) => {
  return useQuery({
    queryKey: [invoiceDetailsForMappingQueryKey, params],
    queryFn: () => startSoftIntegrationService.getDetailsForMapping(params)
  })
}

export const useMappingProduct = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: {
      invoiceDetailId: number
      accountId: number
      costCenterId?: number | undefined
      taxClassification?: string | undefined
    }) => startSoftIntegrationService.mapProduct(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [invoiceDetailsForMappingQueryKey]
      })
      toast.success('Producto mapeado', {
        description: 'El producto ha sido mapeado correctamente.'
      })
    },
    onError: error => {
      toast.error('Error al mappear el producto', {
        description: error.message || 'No se pudo mapear el producto.'
      })
    }
  })
}

export const useExportPurchasesAndSuppliers = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: {
      period: string
      currency: string
      documentType: INVOICE_DOCUMENT_TYPE
    }) => startSoftIntegrationService.exportPurchasesAndSuppliers(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [invoiceDetailsForMappingQueryKey]
      })
      toast.success('Exportación exitosa', {
        description: 'La exportación se ha realizado correctamente.'
      })
    },
    onError: error => {
      toast.error('Error al exportar', {
        description: error.message || 'No se pudo exportar la información.'
      })
    }
  })
}

export const useConfigFiles = () => {
  return useQuery({
    queryKey: ['starsoft-config-files'],
    queryFn: () => startSoftIntegrationService.getConfigFiles()
  })
}

export const useDownloadConfigFile = () => {
  return useMutation({
    mutationFn: (fileId: number) =>
      startSoftIntegrationService.downloadConfigFile(fileId),
    onSuccess: data => {
      // Actually download the file using the presigned URL
      const link = document.createElement('a')
      link.href = data.downloadUrl
      link.download = data.displayName
      // Many times presigned urls need target blank if we can't force download header easily,
      // but clicking it usually handles it.
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    },
    onError: error => {
      toast.error('Error al descargar', {
        description: error.message || 'No se pudo descargar el archivo.'
      })
    }
  })
}
