import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { apiKeyService } from '@/services/api-key.service'

export function useApiKeys() {
  return useQuery({
    queryKey: ['api-keys'],
    queryFn: apiKeyService.list,
    staleTime: 60 * 1000,
    gcTime: 60 * 1000,
    refetchOnWindowFocus: true
  })
}

export function useCreateApiKey() {
  const queryClient = useQueryClient()

  const {
    mutateAsync: createApiKey,
    isPending: isCreatingApiKey,
    data: createdApiKey,
    ...rest
  } = useMutation({
    mutationFn: apiKeyService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-keys'] })
      toast.success('API Key creada correctamente')
    },
    onError: error => {
      toast.error(error?.message || 'Error al crear la API Key')
    }
  })

  return { createApiKey, isCreatingApiKey, createdApiKey, ...rest }
}

export function useDeleteApiKey() {
  const queryClient = useQueryClient()

  const {
    mutateAsync: deleteApiKey,
    isPending: isDeletingApiKey,
    ...rest
  } = useMutation({
    mutationFn: apiKeyService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['api-keys'] })
      toast.success('API Key eliminada correctamente')
    },
    onError: error => {
      toast.error(error?.message || 'Error al eliminar la API Key')
    }
  })

  return { deleteApiKey, isDeletingApiKey, ...rest }
}
