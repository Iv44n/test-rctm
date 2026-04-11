import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Globe,
  LogOut,
  Monitor,
  Pencil,
  Shield,
  Smartphone,
  Trash2,
  User,
  X
} from 'lucide-react'
import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  useDeleteUser,
  useRevokeOtherSessions,
  useSession,
  useSessions,
  useUpdateUser
} from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

const getDeviceIcon = (userAgent?: string | null) => {
  if (!userAgent) return Globe
  if (/mobile|android|iphone/i.test(userAgent)) return Smartphone
  return Monitor
}

export default function ProfilePage() {
  const { data: session } = useSession()
  const { data: sessions } = useSessions()
  const { mutateAsync: revokeOtherSessions, isPending: isRevoking } =
    useRevokeOtherSessions()
  const { mutateAsync: updateUser, isPending: isUpdatingUser } = useUpdateUser()
  const { mutateAsync: deleteUser, isPending: isDeleting } = useDeleteUser()
  const user = session?.user

  const [isEditingName, setIsEditingName] = useState(false)
  const [name, setName] = useState(user?.name ?? '')

  const currentToken = session?.session?.token
  const otherSessions = sessions?.filter(s => s.token !== currentToken) ?? []

  const initials = name
    ? name
        .split(' ')
        .map((n: string) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : (user?.email?.slice(0, 2).toUpperCase() ?? 'U')

  const handleSaveName = async () => {
    if (!name.trim() || name === user?.name) {
      setIsEditingName(false)
      return
    }
    try {
      await updateUser(name.trim())
    } finally {
      setIsEditingName(false)
    }
  }

  return (
    <div className="space-y-3">
      {/* Hero — avatar + nombre + email */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="p-4 sm:p-5 flex items-center gap-4">
          <div className="h-14 w-14 rounded-xl bg-primary text-primary-foreground text-lg font-bold flex items-center justify-center shrink-0 select-none">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold text-foreground truncate">
                {user?.name || (
                  <span className="text-muted-foreground font-normal">
                    Sin nombre
                  </span>
                )}
              </p>
            </div>

            <p className="text-xs text-muted-foreground truncate">
              {user?.email}
            </p>
            <p className="text-xs text-muted-foreground/60 mt-0.5">
              Miembro desde{' '}
              {user?.createdAt
                ? format(new Date(user.createdAt), 'MMMM yyyy', { locale: es })
                : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Cuenta */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b flex items-center gap-2">
          <User className="h-3.5 w-3.5 text-muted-foreground" />
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Cuenta
          </p>
        </div>
        <div className="divide-y divide-border">
          {/* Email */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5">
            <div className="min-w-0">
              <Label className="text-xs text-muted-foreground">
                Correo electrónico
              </Label>
              <p className="text-sm text-foreground mt-0.5 truncate">
                {user?.email}
              </p>
            </div>
            <Badge
              variant="secondary"
              className={cn(
                'shrink-0 gap-1 text-xs font-medium',
                user?.emailVerified
                  ? 'bg-green-500/10 text-green-600 border border-green-200 dark:border-green-800'
                  : 'bg-yellow-500/10 text-yellow-600 border border-yellow-200 dark:border-yellow-800'
              )}
            >
              {user?.emailVerified ? (
                <>
                  <CheckCircle2 className="h-3 w-3" />
                  Verificado
                </>
              ) : (
                <>
                  <AlertCircle className="h-3 w-3" />
                  No verificado
                </>
              )}
            </Badge>
          </div>

          {/* Nombre */}
          <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5">
            <div className="flex-1 min-w-0">
              <Label className="text-xs text-muted-foreground">Nombre</Label>
              {isEditingName ? (
                <div className="flex items-center gap-2 mt-1">
                  <Input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleSaveName()
                      if (e.key === 'Escape') {
                        setIsEditingName(false)
                        setName(user?.name ?? '')
                      }
                    }}
                    className="h-8 text-sm max-w-xs"
                    autoFocus
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 shrink-0"
                    onClick={handleSaveName}
                    disabled={isUpdatingUser}
                  >
                    <Check className="h-4 w-4 text-green-600" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 shrink-0"
                    onClick={() => {
                      setIsEditingName(false)
                      setName(user?.name ?? '')
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <p className="text-sm text-foreground mt-0.5">
                  {user?.name || '—'}
                </p>
              )}
            </div>
            {!isEditingName && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground shrink-0"
                onClick={() => setIsEditingName(true)}
              >
                <Pencil className="h-3 w-3 mr-1" />
                Editar
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Seguridad */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-3.5 w-3.5 text-muted-foreground" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Seguridad
            </p>
          </div>
          {otherSessions.length > 0 && (
            <Badge variant="secondary" className="text-xs h-5 px-1.5">
              {otherSessions.length}{' '}
              {otherSessions.length === 1 ? 'dispositivo' : 'dispositivos'}
            </Badge>
          )}
        </div>

        {/* Sesión actual */}
        <div className="px-4 sm:px-5 py-3.5 border-b">
          <p className="text-xs font-medium text-muted-foreground mb-2">
            Sesión actual
          </p>
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center shrink-0">
              <Monitor className="h-4 w-4 text-green-600" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-foreground truncate">
                {session?.session?.userAgent
                  ? session.session.userAgent
                  : 'Dispositivo actual'}
              </p>
              {session?.session?.expiresAt && (
                <p className="text-xs text-muted-foreground/70">
                  Expira el{' '}
                  {format(new Date(session.session.expiresAt), 'dd MMM yyyy', {
                    locale: es
                  })}
                </p>
              )}
            </div>
            <Badge className="ml-auto shrink-0 bg-green-500/10 text-green-600 border border-green-200 dark:border-green-800 text-xs">
              Activa
            </Badge>
          </div>
        </div>

        {/* Otras sesiones */}
        {otherSessions.length > 0 ? (
          <div className="divide-y divide-border">
            {otherSessions.map(s => {
              const DeviceIcon = getDeviceIcon(s.userAgent)
              return (
                <div
                  key={s.id}
                  className="px-4 sm:px-5 py-3 flex items-center gap-3"
                >
                  <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <DeviceIcon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-foreground truncate">
                      {s.userAgent ? s.userAgent : 'Dispositivo desconocido'}
                    </p>
                    <p className="text-xs text-muted-foreground/70">
                      {s.ipAddress && <>{s.ipAddress} · </>}
                      Expira el{' '}
                      {format(new Date(s.expiresAt), 'dd MMM yyyy', {
                        locale: es
                      })}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="px-4 sm:px-5 py-4 text-center">
            <p className="text-xs text-muted-foreground">
              No hay sesiones activas en otros dispositivos.
            </p>
          </div>
        )}

        {/* Acción */}
        {otherSessions.length > 0 && (
          <div className="px-4 sm:px-5 py-3 border-t bg-muted/20 flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => revokeOtherSessions()}
              disabled={isRevoking}
              className="gap-2 w-full sm:w-auto text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              {isRevoking
                ? 'Cerrando...'
                : `Cerrar ${otherSessions.length === 1 ? 'esta sesión' : 'todas las sesiones'}`}
            </Button>
          </div>
        )}
      </div>

      {/* Zona de peligro */}
      <div className="rounded-xl border border-destructive/30 bg-destructive/3 overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b border-destructive/20 flex items-center gap-2">
          <Trash2 className="h-3.5 w-3.5 text-destructive/60" />
          <p className="text-xs font-semibold text-destructive/70 uppercase tracking-wide">
            Zona de peligro
          </p>
        </div>
        <div className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground">
              Eliminar cuenta
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
              Se eliminarán permanentemente tu cuenta y todos tus datos. Esta
              acción no se puede deshacer.
            </p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger>
              <Button
                variant="destructive"
                size="sm"
                className="gap-2 shrink-0 w-full sm:w-auto text-xs"
                disabled={isDeleting}
              >
                <Trash2 className="h-3.5 w-3.5" />
                {isDeleting ? 'Eliminando...' : 'Eliminar cuenta'}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar tu cuenta?</AlertDialogTitle>
                <AlertDialogDescription>
                  Se eliminarán permanentemente tu cuenta y todos tus datos
                  asociados. Esta acción no se puede deshacer.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteUser()}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Sí, eliminar cuenta
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  )
}
