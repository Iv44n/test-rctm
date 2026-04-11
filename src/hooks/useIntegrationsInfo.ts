import { useQuery } from '@tanstack/react-query'
import { userService } from '../services/user.service'

export const useIntegrationsInfo = () => {
  return useQuery({
    queryKey: ['integrations'],
    queryFn: () => userService.getIntegrations(),
    staleTime: 6 * 60 * 60 * 1000,
    gcTime: 6 * 60 * 60 * 1000,
    refetchOnWindowFocus: true
  })
}
