import { BookOpen, ChevronRight, Globe, Key, ShieldCheck } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import SectionContent from '@/components/docs/SectionContent'

type SectionKey = 'api-keys' | 'sunat' | 'endpoints' | 'formats'

const SECTIONS: {
  key: SectionKey
  label: string
  icon: React.ElementType
  description: string
}[] = [
  {
    key: 'api-keys',
    label: 'API Keys',
    icon: Key,
    description: 'Autenticación para integraciones externas'
  },
  {
    key: 'sunat',
    label: 'SUNAT',
    icon: ShieldCheck,
    description: 'Cómo obtener credenciales SOL y OAuth 2.0'
  },
  {
    key: 'endpoints',
    label: 'Endpoints',
    icon: Globe,
    description: 'Referencia completa de la API REST'
  },
  {
    key: 'formats',
    label: 'Formatos',
    icon: BookOpen,
    description: 'Formatos de exportación disponibles'
  }
]

export default function DocsPage() {
  const navigate = useNavigate()
  const { section } = useParams<{ section?: string }>()
  const active = SECTIONS.find(s => s.key === section) ?? null

  if (!active)
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">
            Documentación
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Guías y referencia técnica de FacturaSUNAT
          </p>
        </div>

        <div className="rounded-2xl border border-border/60 bg-card overflow-hidden divide-y divide-border/50">
          {SECTIONS.map(({ key, label, icon: Icon, description }) => (
            <button
              type="button"
              key={key}
              onClick={() => navigate(`/docs/${key}`)}
              className="w-full flex items-center gap-4 px-5 py-4 hover:bg-muted/40 transition-colors text-left group"
            >
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {description}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground/50 group-hover:text-muted-foreground transition-colors shrink-0" />
            </button>
          ))}
        </div>
      </div>
    )

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/docs')}
          className="flex items-center justify-center h-8 w-8 rounded-xl border bg-card hover:bg-muted transition-colors shrink-0"
          aria-label="Volver a documentación"
        >
          <ChevronRight className="h-4 w-4 text-muted-foreground rotate-180" />
        </button>
        <div>
          <p className="text-xs text-muted-foreground">Documentación</p>
          <h2 className="text-lg font-bold text-foreground leading-tight">
            {active.label}
          </h2>
        </div>
      </div>

      <div className="rounded-2xl border border-border/60 bg-linear-to-br from-card to-muted/30 p-5 flex items-center gap-4">
        <div className="h-11 w-11 rounded-2xl bg-primary/10 ring-1 ring-primary/20 flex items-center justify-center shrink-0">
          <active.icon className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-base font-semibold text-foreground tracking-tight">
            {active.label}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {active.description}
          </p>
        </div>
      </div>

      <SectionContent section={active.key} />
    </div>
  )
}
