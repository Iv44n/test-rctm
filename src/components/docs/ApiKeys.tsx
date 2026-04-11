import { Zap } from 'lucide-react'
import CodeBlock from '../CodeBlock'

export default function ApiKeysDocs() {
  return (
    <div className="space-y-3">
      {[
        {
          step: '01',
          title: 'Genera una API Key',
          content: (
            <p className="text-sm text-muted-foreground">
              Ve a{' '}
              <strong className="text-foreground font-medium">
                Configuración → Integraciones
              </strong>{' '}
              y crea una nueva clave con un nombre descriptivo. Solo se muestra
              una vez.
            </p>
          )
        },
        {
          step: '02',
          title: 'Autenticación por header',
          content: (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Incluye el header{' '}
                <code className="bg-muted rounded-md px-1.5 py-0.5 text-xs font-mono">
                  x-rctm-api-key
                </code>{' '}
                en cada request:
              </p>
              <CodeBlock
                language="http"
                code={`GET /api/invoices HTTP/1.1\nHost: rctm-api.casamarketapp.com\nx-rctm-api-key: rctm_live_xxxxxxxxxxxxxxxxxxxx`}
              />
            </div>
          )
        },
        {
          step: '03',
          title: 'Ejemplo con fetch',
          content: (
            <CodeBlock
              language="javascript"
              code={`const res = await fetch("https://rctm-api.casamarketapp.com/api/invoices", {\n  headers: {\n    "x-rctm-api-key": process.env.FACTURASUNAT_API_KEY,\n  },\n});\nconst { data } = await res.json();`}
            />
          )
        }
      ].map(({ step, title, content }) => (
        <div
          key={step}
          className="rounded-2xl border border-border/60 bg-card overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-border/50 flex items-center gap-3">
            <span className="text-xs font-mono text-muted-foreground/50 select-none">
              {step}
            </span>
            <p className="text-sm font-semibold text-foreground">{title}</p>
          </div>
          <div className="px-5 py-4">{content}</div>
        </div>
      ))}
      <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 flex items-start gap-3">
        <Zap className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
        <p className="text-xs text-muted-foreground leading-relaxed">
          Nunca expongas tu API Key en código frontend o repositorios públicos.
          Úsala únicamente en entornos de servidor.
        </p>
      </div>
    </div>
  )
}
