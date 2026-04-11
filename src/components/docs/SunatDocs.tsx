import { Copy, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import DocNote from '../DocNote'

const steps = [
  {
    id: 'open',
    action: 'Abre',
    detail: (
      <>
        Ingresa a la plataforma oficial de SUNAT en{' '}
        <a
          href="https://www.sunat.gob.pe/sol.html"
          target="_blank"
          rel="noreferrer"
          className="text-primary underline underline-offset-2 hover:no-underline"
        >
          www.sunat.gob.pe
        </a>
      </>
    )
  },
  {
    id: 'select',
    action: 'Selecciona',
    detail:
      'En la pantalla principal busca "MIS TRÁMITES Y CONSULTAS" y haz clic en "Ingresar".'
  },
  {
    id: 'auth',
    action: 'Autentícate',
    detail: 'Ingresa tu RUC, usuario SOL y clave SOL para acceder al portal.'
  },
  {
    id: 'navigate',
    action: 'Navega',
    detail:
      'Ve a Empresas → Credenciales de API SUNAT → Gestión de Credenciales de API SUNAT.'
  },
  {
    action: 'Registra',
    detail: (
      <>
        En la pantalla{' '}
        <strong className="text-foreground font-medium">
          REGISTRE SU APLICACIÓN
        </strong>
        , cambia el nombre a{' '}
        <strong className="text-foreground font-medium">FacturaSUNAT</strong> y
        añade la URL:
        <code className="flex items-center gap-2 mt-2 text-[0.85rem] font-mono bg-accent px-3 py-2 rounded-lg break-all">
          https://rctm-web.casamarketapp.com
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              navigator.clipboard.writeText(
                'https://rctm-web.casamarketapp.com'
              )
              toast.success('URL copiada')
            }}
          >
            <Copy className="h-4 w-4 ml-2" />
          </button>
        </code>
      </>
    )
  },
  {
    action: 'Permisos',
    detail: (
      <>
        Marca las 3 opciones de alcance:
        <ul className="mt-1.5 space-y-1">
          {[
            'MIGE Gestión Factoring — /v1/contribuyente/controlcpe',
            'MIGE RCE y RVIE - SIRE — /v1/contribuyente/migeigv',
            'GRE Emisión de Comprobantes — /v1/contribuyente/gem'
          ].map(item => (
            <li key={item} className="flex items-start gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
              <code className="text-xs font-mono text-muted-foreground">
                {item}
              </code>
            </li>
          ))}
        </ul>
        <p className="mt-1.5">
          En la parte inferior selecciona el alcance{' '}
          <strong className="text-foreground font-medium">DESKTOP</strong>.
        </p>
      </>
    )
  },
  {
    action: 'Guarda',
    detail: (
      <>
        Guarda la aplicación y copia el{' '}
        <strong className="text-foreground font-medium">
          ID de cliente{' '}
          <span title="En SUNAT se muestra como 'ID'" className="underline">
            (ID)
          </span>
        </strong>{' '}
        y la{' '}
        <strong className="text-foreground font-medium">
          clave secreta{' '}
          <span title="En SUNAT se muestra como 'Clave'" className="underline">
            (clave)
          </span>
        </strong>
        . Luego pégalos en{' '}
        <strong className="text-foreground font-medium">
          Configuración → Credenciales
        </strong>
        .
      </>
    )
  }
]

export default function SunatDocs() {
  return (
    <div className="space-y-4">
      <DocNote type="info">
        Necesitas tener un{' '}
        <strong className="font-medium">usuario SOL activo</strong> y acceso al
        portal de SUNAT Operaciones en Línea antes de comenzar.{' '}
        <a
          href="https://www.gob.pe/11075"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2"
        >
          www.gob.pe/11075
        </a>
      </DocNote>

      <div className="rounded-2xl border border-border/60 bg-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border/50">
          <p className="text-sm font-semibold text-foreground">
            Pasos para registrar tu aplicación en SUNAT
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Obtén tus credenciales OAuth 2.0 siguiendo estos pasos.
          </p>
        </div>
        <div className="divide-y divide-border/50">
          {steps.map(({ action, detail, id }, i, arr) => (
            <div
              key={id}
              className="px-5 py-3.5 flex items-start gap-4 hover:bg-muted/20 transition-colors"
            >
              <div className="flex flex-col items-center shrink-0 pt-0.5">
                <span className="h-6 w-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                {i < arr.length - 1 && (
                  <span className="w-px flex-1 min-h-6 bg-border/60 mt-1" />
                )}
              </div>
              <div className="pb-2 flex-1 min-w-0">
                <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                  {action}
                </span>
                <p className="text-sm text-muted-foreground leading-relaxed mt-1.5">
                  {detail}
                </p>
              </div>
            </div>
          ))}
        </div>
        <div className="px-5 py-4 border-t border-border/50 bg-muted/10">
          <DocNote type="info">
            En la pantalla de inicio debes ingresar por{' '}
            <strong className="font-medium">MIS TRÁMITES Y CONSULTAS</strong>,
            no por "Mis Declaraciones y Pagos".
          </DocNote>
        </div>
      </div>

      <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 flex items-start gap-3">
        <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Tus credenciales se almacenan cifradas con AES-256. FacturaSUNAT nunca
          las comparte con terceros.
        </p>
      </div>
    </div>
  )
}
