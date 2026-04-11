import api from './api'

interface ApiKey {
  id: string
  configId: string
  name: string | null
  start: string | null
  prefix: string | null
  key: string
  referenceId: string
  refillInterval: number | null
  refillAmount: number | null
  lastRefillAt: Date | null
  enabled: boolean
  rateLimitEnabled: boolean
  rateLimitTimeWindow: number | null
  rateLimitMax: number | null
  requestCount: number
  remaining: number | null
  lastRequest: Date | null
  expiresAt: Date | null
  createdAt: Date
  updatedAt: Date
  // biome-ignore lint/suspicious/noExplicitAny: <metadata is a json object>
  metadata: Record<string, any> | null
  permissions?:
    | ({
        [key: string]: string[]
      } | null)
    | undefined
}

export const apiKeyService = {
  async create(name: string) {
    const { data } = await api.post<ApiKey>('/api-key/create', { name })
    return data
  },
  async getApiKey(keyId: string) {
    const { data } = await api.get<Omit<ApiKey, 'key'>>(`/api-key/get`, {
      params: { id: keyId }
    })
    return data
  },
  async update(input: { keyId: string; name: string }) {
    const { data } = await api.post<Omit<ApiKey, 'key'>>(
      `/api-key/update`,
      input
    )
    return data
  },
  async list() {
    const { data } = await api.get<{
      apiKeys: Omit<ApiKey, 'key'>[]
      total: number
      limit?: number
      offset?: number
    }>('/api-key/list')
    return data
  },
  async delete(keyId: string) {
    const { data } = await api.post<{ success: boolean }>(`/api-key/delete`, {
      keyId
    })
    return data
  }
}
