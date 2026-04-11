import api from './api'

export enum IntegrationStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  REQUIRED_CONFIGURATION = 'REQUIRED_CONFIGURATION'
}

export enum IntegrationProvider {
  STARSOFT = 'STARSOFT'
}

export interface Integration {
  id: number
  userId: string
  status: IntegrationStatus
  updatedAt: Date
  createdAt: Date
  provider: IntegrationProvider
}

export const userService = {
  getIntegrations: async (): Promise<Integration[]> => {
    try {
      const { data } = await api.get('users/me/integrations')
      return data
    } catch (error: unknown) {
      if (
        error &&
        typeof error === 'object' &&
        'response' in error &&
        (error as { response?: { status?: number } }).response?.status === 404
      ) {
        return []
      }
      throw error
    }
  }
}
