import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  type SunatCredentialsPayload,
  sunatService
} from '@/services/sunat.service'

export function useSunatCredentials() {
  return useQuery({
    queryKey: ['sunat-credentials'],
    queryFn: sunatService.getCredentials,
    staleTime: 2 * 60 * 60 * 1000,
    gcTime: 2 * 60 * 60 * 1000,
    refetchOnWindowFocus: true
  })
}

export function useSaveSunatCredentials() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (payload: SunatCredentialsPayload) =>
      sunatService.saveCredentials(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sunat-credentials'] })
      toast.success('Credenciales guardadas', {
        description:
          'Tus credenciales SUNAT han sido registradas correctamente.'
      })
      navigate('/dashboard')
    },
    onError: error => {
      toast.error('Error al guardar las credenciales', {
        description: error.message || 'No se pudieron guardar las credenciales.'
      })
    }
  })
}

export function useUpdateSunatCredentials() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: (payload: Partial<SunatCredentialsPayload>) =>
      sunatService.updateCredentials(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sunat-credentials'] })
      toast.success('Credenciales actualizadas', {
        description:
          'Tus credenciales SUNAT han sido actualizadas correctamente.'
      })
      navigate('/dashboard')
    },
    onError: () => {
      toast.error('Error al actualizar las credenciales', {
        description: 'No se pudieron actualizar las credenciales.'
      })
    }
  })
}
