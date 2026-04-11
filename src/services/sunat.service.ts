import api from './api'

export interface SunatCredentials {
  id: string
  ruc: string
  solUser: string
  solPassword: string
  clientId: string
  clientSecret: string
  businessName: string
}

export interface SunatCredentialsPayload {
  ruc: string
  solUser: string
  solPassword: string
  clientId: string
  clientSecret: string
}

export const sunatService = {
  getCredentials: async (): Promise<SunatCredentials | null> => {
    try {
      const { data } = await api.get('users/me/sunat-credentials')
      return data
    } catch (error: unknown) {
      if (
        error &&
        typeof error === 'object' &&
        'response' in error &&
        (error as { response?: { status?: number } }).response?.status === 404
      ) {
        return null
      }
      throw error
    }
  },

  saveCredentials: async (payload: SunatCredentialsPayload) => {
    const { data } = await api.post('users/me/sunat-credentials', payload)
    return data
  },

  updateCredentials: async (payload: Partial<SunatCredentialsPayload>) => {
    const { data } = await api.patch('users/me/sunat-credentials', payload)
    return data
  }
}
