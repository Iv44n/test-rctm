import type { FormValues } from '@/components/integrations/StarSoftUploadDialog'
import type { INVOICE_DOCUMENT_TYPE } from '@/lib/constants'
import api from '../api'

export interface ConfigFile {
  id: number
  integrationFileType: string
  displayName: string
  fileSize: number
  fileType: string
  isActive: boolean
  uploadedAt: string
}

export interface SearchChartAccountsResponse {
  id: number
  accountCode: string
  description: string
  costCenterEnabled: boolean
}

export interface InvoiceDetailAccounting {
  account: {
    id: number
    accountCode: string
    description: string
    costCenterEnabled: boolean
  }
  costCenter: {
    id: number
    description: string
    code: string
  } | null
}

export interface InvoicesDetailsForMappingResponse {
  id: number
  description: string
  quantity: string
  unitPrice: string
  invoice: {
    number: string
    id: number
    series: string
  }
  invoiceDetailAccounting: InvoiceDetailAccounting | null
}

interface MapProductResponse {
  invoiceDetailId: number
  accountId: number
  costCenterId?: number | undefined
}

export interface SearchCostCentersResponse {
  id: number
  code: string
  description: string
}

export type SyncResult = {
  inserted: number
  updated: number
}

export type UploadPlanSuccess = SyncResult & { success: true }
export type UploadPlanFailure = { success: false; error: string }
export type UploadPlanEntry = UploadPlanSuccess | UploadPlanFailure

export type UploadPlanResult = {
  accountPlan: UploadPlanEntry
  costCenters: UploadPlanEntry
}

export const startSoftIntegrationService = {
  async uploadPlan(data: FormValues) {
    const formData = new FormData()

    formData.append('files', data.accountPlan, data.accountPlan.name)
    formData.append('files', data.costCenters, data.costCenters.name)

    formData.append(
      'fileTypeMapping',
      JSON.stringify({
        [data.accountPlan.name]: 'accountPlan',
        [data.costCenters.name]: 'costCenters'
      })
    )

    const response = await api.post<UploadPlanResult>(
      '/integrations/starsoft/upload-files',
      formData
    )
    return response.data
  },
  async getDetailsForMapping(params: {
    period: string
    currency: string
    documentType: INVOICE_DOCUMENT_TYPE
  }) {
    const response = await api.get<InvoicesDetailsForMappingResponse[]>(
      '/integrations/starsoft/export/preview',
      {
        params: {
          period: params.period,
          currency: params.currency,
          documentType: params.documentType
        }
      }
    )
    return response.data
  },
  async searchAccounts(query: string) {
    const response = await api.get<SearchChartAccountsResponse[]>(
      '/integrations/starsoft/chart-accounts',
      { params: { query } }
    )
    return response.data
  },
  async searchCostCenters(query: string) {
    const response = await api.get<SearchCostCentersResponse[]>(
      '/integrations/starsoft/cost-centers',
      { params: { query } }
    )
    return response.data
  },
  async mapProduct(data: {
    invoiceDetailId: number
    accountId: number
    costCenterId?: number | undefined
    taxClassification?: string | undefined
  }) {
    const response = await api.post<MapProductResponse>(
      `/integrations/starsoft/mapping`,
      data
    )

    return response.data
  },
  async exportPurchasesAndSuppliers({
    period,
    currency,
    documentType
  }: {
    period: string
    currency: string
    documentType: INVOICE_DOCUMENT_TYPE
  }) {
    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/api/integrations/starsoft/export`,
      {
        credentials: 'include',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          period,
          currency,
          documentType
        })
      }
    )

    if (!res.ok) {
      const json = await res.json()
      throw new Error(json.message ?? 'Error al descargar el archivo')
    }

    const disposition = res.headers.get('Content-Disposition')
    const filename =
      disposition?.match(/filename="(.+)"/)?.[1] ??
      `starsoft-${period}-MONEDA:${currency}.zip`

    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    setTimeout(() => URL.revokeObjectURL(url), 100)
  },
  async getConfigFiles() {
    const response = await api.get<ConfigFile[]>(
      '/integrations/starsoft/config-files'
    )
    return response.data
  },
  async downloadConfigFile(fileId: number) {
    const response = await api.get<{
      downloadUrl: string
      displayName: string
    }>(`/integrations/starsoft/config-files/${fileId}/download`)
    return response.data
  }
}
