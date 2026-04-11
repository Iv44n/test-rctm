import { ArrowLeft, Code2, KeyRound, Plug, User } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { cn } from '@/lib/utils'
import IntegrationsPage from '@/pages/IntegrationsPage'
import SunatCredentialsPage from '@/pages/SunatCredentialsPage'
import ApiKeysPage from './ApiKeysPage'
import ProfilePage from './ProfilePage'

const TABS = [
  { key: 'profile', label: 'Perfil', icon: User },
  { key: 'credentials', label: 'Credenciales', icon: KeyRound },
  { key: 'integrations', label: 'Integraciones', icon: Plug },
  { key: 'apikeys', label: 'API Keys', icon: Code2 }
] as const

type Tab = (typeof TABS)[number]['key']

export default function SettingsPage() {
  const { tab } = useParams<{ tab?: string }>()
  const navigate = useNavigate()
  const active = (TABS.some(t => t.key === tab) ? tab : 'profile') as Tab

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex items-start gap-6">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="mt-0.5 flex items-center justify-center h-8 w-8 rounded-lg border bg-card hover:bg-muted transition-colors shrink-0"
          aria-label="Volver al dashboard"
        >
          <ArrowLeft className="h-4 w-4 text-muted-foreground" />
        </button>
        <div className="hidden sm:block">
          <h2 className="text-2xl font-bold text-foreground">Configuración</h2>
          <p className="text-sm text-muted-foreground">
            Administra tu perfil, credenciales e integraciones
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-muted p-1 w-full sm:w-fit overflow-x-auto">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            type="button"
            key={key}
            onClick={() => navigate(`/settings/${key}`)}
            className={cn(
              'flex flex-1 sm:flex-none items-center justify-center sm:justify-start gap-2 rounded-md px-3 sm:px-4 py-2 sm:py-1.5 text-sm font-medium transition-all duration-200 whitespace-nowrap',
              active === key
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="hidden xs:inline sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div>
        {active === 'profile' && <ProfilePage />}
        {active === 'credentials' && <SunatCredentialsPage />}
        {active === 'integrations' && <IntegrationsPage />}
        {active === 'apikeys' && <ApiKeysPage />}
      </div>
    </div>
  )
}
