import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient
} from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { authService } from '@/services/auth.service'

export function useSignUpEmail() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: authService.signUpEmail,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['session'] })
      navigate('/check-credentials')
      toast.success('Cuenta creada exitosamente', {
        description: 'Se creó la cuenta exitosamente'
      })
    },
    onError: error => {
      toast.error('Error al crear la cuenta', {
        description: error.message
      })
    }
  })
}

export function useSignInEmail() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: authService.signInEmail,
    onSuccess: data => {
      queryClient.invalidateQueries({ queryKey: ['session'] })
      navigate('/check-credentials')
      toast.success(`¡Bienvenido de nuevo ${data.user.name}!`)
    },
    onError: error => {
      toast.error('Error al iniciar sesión', {
        description: error.message
      })
    }
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: authService.signOut,
    onSuccess: data => {
      if (!data.success) {
        toast.error('Error al cerrar sesión', {
          description: 'No se pudo cerrar sesión'
        })
        return
      }
      queryClient.clear()
      navigate('/login')
    },
    onError: error => {
      toast.error('Error al cerrar sesión', {
        description: error.message
      })
    }
  })
}

export const useSession = () => {
  return useQuery({
    queryKey: ['session'],
    queryFn: () => authService.getSession(),
    retry: false,
    staleTime: 6 * 60 * 60 * 1000,
    gcTime: 6 * 60 * 60 * 1000,
    refetchOnWindowFocus: true
  })
}

export function useSessions() {
  return useQuery({
    queryKey: ['sessions'],
    queryFn: authService.listSessions,
    staleTime: 1000 * 60 * 5,
    placeholderData: keepPreviousData
  })
}

export function useRevokeOtherSessions() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: authService.revokeOtherSessions,
    onSuccess: data => {
      if (!data.success) {
        toast.error('Error al revocar sesiones', {
          description: 'Intenta nuevamente'
        })
        return
      }

      queryClient.invalidateQueries({ queryKey: ['sessions'] })
      toast.success('Sesiones revocadas exitosamente', {
        description: 'Ahora solo tienes una sesión activa'
      })
    },
    onError: error => {
      toast.error('Error al revocar sesiones', {
        description: error.message
      })
    }
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (name: string) => authService.updateUser(name),
    onSuccess: data => {
      if (!data.status) {
        toast.error('Error al actualizar el usuario', {
          description: 'Intenta nuevamente'
        })
        return
      }
      queryClient.invalidateQueries({ queryKey: ['session'] })
      toast.success('Usuario actualizado exitosamente', {
        description: 'Se actualizó la información del usuario'
      })
    },
    onError: error => {
      toast.error('Error al actualizar el usuario', {
        description: error.message
      })
    }
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: authService.deleteUser,
    onSuccess: data => {
      if (!data.success) {
        toast.error('Error al eliminar la cuenta', {
          description: data.message
        })
        return
      }
      queryClient.clear()
      navigate('/login')
      toast.success('Cuenta eliminada exitosamente', {
        description: 'Tu cuenta ha sido eliminada exitosamente'
      })
    },
    onError: error => {
      toast.error('Error al eliminar la cuenta', {
        description: error.message
      })
    }
  })
}
