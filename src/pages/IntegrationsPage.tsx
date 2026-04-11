import { ChevronRight, Zap } from 'lucide-react'
import { useState } from 'react'
import StarSoftUploadDialog from '@/components/integrations/StarSoftUploadDialog'
import { useIntegrationsInfo } from '@/hooks/useIntegrationsInfo'
import { cn } from '@/lib/utils'
import {
  IntegrationStatus as ApiIntegrationStatus,
  IntegrationProvider
} from '@/services/user.service'

type UiIntegrationStatus =
  | 'connected'
  | 'disconnected'
  | 'requires_config'
  | 'coming_soon'

interface IntegrationDef {
  key: string
  name: string
  description: string
  logo: string
  category: string
  provider: IntegrationProvider | null
}

const INTEGRATIONS: IntegrationDef[] = [
  {
    key: 'starsoft',
    name: 'StarSoft',
    description:
      'Importa tu plan de cuentas y centros de costo directamente desde StarSoft ERP.',
    logo: 'SS',
    category: 'ERP',
    provider: IntegrationProvider.STARSOFT
  }
]

const statusConfig: Record<
  UiIntegrationStatus,
  { label: string; className: string }
> = {
  connected: {
    label: 'Conectado',
    className: 'bg-emerald-50 text-emerald-700 border border-emerald-200'
  },
  disconnected: {
    label: 'No conectado',
    className: 'bg-gray-100 text-gray-500 border border-gray-200'
  },
  requires_config: {
    label: 'Configuración requerida',
    className: 'bg-amber-50 text-amber-600 border border-amber-200'
  },
  coming_soon: {
    label: 'Próximamente',
    className: 'bg-gray-100 text-gray-400 border border-gray-200'
  }
}

function resolveStatus(
  provider: IntegrationProvider | null,
  apiStatus: ApiIntegrationStatus | undefined
): UiIntegrationStatus {
  if (!provider) return 'coming_soon'
  if (!apiStatus) return 'disconnected'

  switch (apiStatus) {
    case ApiIntegrationStatus.ACTIVE:
      return 'connected'
    case ApiIntegrationStatus.REQUIRED_CONFIGURATION:
      return 'requires_config'
    case ApiIntegrationStatus.INACTIVE:
      return 'disconnected'
    default:
      return 'disconnected'
  }
}

export default function IntegrationsPage() {
  const [openDialog, setOpenDialog] = useState<string | null>(null)
  const { data: integrations = [], isLoading } = useIntegrationsInfo()

  const categories = [...new Set(INTEGRATIONS.map(i => i.category))]

  const connectedCount = INTEGRATIONS.filter(def => {
    const api = integrations.find(i => i.provider === def.provider)
    return resolveStatus(def.provider, api?.status) === 'connected'
  }).length

  return (
    <div>
      <div className="space-y-4">
        <div className="rounded-lg border bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
              <Zap className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Integraciones
              </p>
              <p className="text-xs text-gray-500">
                Conecta tus herramientas ERP y sistemas contables para
                sincronizar datos.
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-white px-5 py-3 flex items-center gap-2">
          <Zap className="h-3.5 w-3.5 text-gray-400 shrink-0" />
          <p className="text-xs text-gray-500">
            {isLoading
              ? 'Cargando integraciones...'
              : connectedCount > 0
                ? `Tienes ${connectedCount} integración${connectedCount !== 1 ? 'es' : ''} activa${connectedCount !== 1 ? 's' : ''}.`
                : 'No tienes integraciones activas. Configura una para comenzar a sincronizar datos.'}
          </p>
        </div>

        {categories.map(category => (
          <div
            key={category}
            className="rounded-lg border bg-white overflow-hidden"
          >
            <div className="flex items-center gap-2 border-b px-5 py-3">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                {category}
              </span>
            </div>

            <div className="divide-y">
              {INTEGRATIONS.filter(i => i.category === category).map(def => {
                const apiEntry = integrations.find(
                  i => i.provider === def.provider
                )
                const uiStatus = resolveStatus(def.provider, apiEntry?.status)
                const status = statusConfig[uiStatus]
                const isComingSoon = uiStatus === 'coming_soon'

                return (
                  <button
                    type="button"
                    key={def.key}
                    disabled={isComingSoon || isLoading}
                    onClick={() => {
                      if (def.key === 'starsoft') setOpenDialog('starsoft')
                    }}
                    className={cn(
                      'w-full flex items-center gap-4 px-5 py-4 text-left transition-colors',
                      !isComingSoon &&
                        !isLoading &&
                        'hover:bg-gray-50 cursor-pointer',
                      (isComingSoon || isLoading) &&
                        'cursor-not-allowed opacity-60'
                    )}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-gray-50 text-[10px] font-bold text-gray-600">
                      {def.logo}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium text-gray-900">
                          {def.name}
                        </span>
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-[10px] font-medium',
                            status.className
                          )}
                        >
                          {status.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5 truncate">
                        {def.description}
                      </p>
                    </div>

                    {!isComingSoon && (
                      <ChevronRight className="h-4 w-4 shrink-0 text-gray-300" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {openDialog === 'starsoft' && (
        <StarSoftUploadDialog onClose={() => setOpenDialog(null)} />
      )}
    </div>
  )
}
