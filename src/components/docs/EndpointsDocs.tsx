import { useState } from 'react'

const ENDPOINTS = [
  {
    group: 'Facturas',
    items: [
      {
        method: 'GET' as const,
        path: '/api/invoices',
        desc: 'Lista facturas por periodo y tipo de documento (RCE o RVIE). Soporta paginación.',
        example: '?period=202501&documentType=RCE&page=1&limit=20',
        copyPath:
          '/api/invoices?period=202501&documentType=RCE&page=1&limit=20',
        responses: ['200'],
        tags: []
      },
      {
        method: 'GET' as const,
        path: '/api/invoices/:invoiceId',
        pathParts: [
          { text: '/api/invoices/', param: false },
          { text: ':invoiceId', param: true }
        ],
        desc: 'Retorna el detalle completo de una factura específica.',
        example: null,
        copyPath: '/api/invoices/:invoiceId',
        responses: ['200 OK', '202 Procesando'],
        tags: ['Si el detalle está en cola, devuelve 202']
      },
      {
        method: 'POST' as const,
        path: '/api/invoices/process',
        desc: 'Encola la obtención del detalle de una o varias facturas desde SUNAT.',
        example: '{ "invoiceIds": [123, 124] }',
        copyPath: '/api/invoices/process',
        responses: ['200'],
        tags: []
      }
    ]
  },
  {
    group: 'Exportación',
    items: [
      {
        method: 'GET' as const,
        path: '/api/export-invoices',
        desc: 'Exporta facturas filtradas por periodo y tipo. Formatos disponibles: CSV, JSON, Excel.',
        example: '?period=202501&documentType=RCE&format=excel',
        copyPath:
          '/api/export-invoices?period=202501&documentType=RCE&format=excel',
        responses: ['200'],
        tags: ['csv · json · excel']
      },
      {
        method: 'GET' as const,
        path: '/api/export-invoices/:invoiceId/:fileId',
        pathParts: [
          { text: '/api/export-invoices/', param: false },
          { text: ':invoiceId', param: true },
          { text: '/', param: false },
          { text: ':fileId', param: true }
        ],
        desc: 'Devuelve una URL prefirmada (presigned) para descargar archivos adjuntos de una factura.',
        example: null,
        copyPath: '/api/export-invoices/:invoiceId/:fileId',
        responses: ['200'],
        tags: ['URL temporal · S3']
      }
    ]
  },
  {
    group: 'Integraciones · StarSoft',
    items: [
      {
        method: 'GET' as const,
        path: '/api/integrations/starsoft/chart-accounts',
        desc: 'Busca cuentas contables en StarSoft por nombre o código.',
        example: '?query=6011&limit=50',
        copyPath:
          '/api/integrations/starsoft/chart-accounts?query=6011&limit=50',
        responses: ['200'],
        tags: []
      },
      {
        method: 'GET' as const,
        path: '/api/integrations/starsoft/cost-centers',
        desc: 'Busca centros de costo en StarSoft por nombre o código.',
        example: '?query=admin&limit=50',
        copyPath:
          '/api/integrations/starsoft/cost-centers?query=admin&limit=50',
        responses: ['200'],
        tags: []
      }
    ]
  }
]

const METHOD_STYLES: Record<string, string> = {
  GET: 'bg-blue-50   text-blue-800  dark:bg-blue-950  dark:text-blue-200',
  POST: 'bg-green-50  text-green-800 dark:bg-green-950 dark:text-green-200',
  PUT: 'bg-amber-50  text-amber-800 dark:bg-amber-950 dark:text-amber-200',
  PATCH: 'bg-pink-50   text-pink-800  dark:bg-pink-950  dark:text-pink-200',
  DELETE: 'bg-red-50    text-red-800   dark:bg-red-950   dark:text-red-200'
}

const RESPONSE_STYLES: Record<string, string> = {
  '2': 'bg-green-50 text-green-700 border border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800',
  '4': 'bg-red-50   text-red-700   border border-red-200   dark:bg-red-950   dark:text-red-300   dark:border-red-800',
  '202':
    'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800'
}

function getResponseStyle(code: string) {
  if (code.startsWith('202')) return RESPONSE_STYLES['202']
  if (code.startsWith('2')) return RESPONSE_STYLES['2']
  if (code.startsWith('4')) return RESPONSE_STYLES['4']
  return 'bg-muted text-muted-foreground border border-border'
}

function PathDisplay({
  path,
  pathParts
}: {
  path: string
  pathParts?: { text: string; param: boolean }[]
}) {
  if (!pathParts) {
    return (
      <span className="text-xs font-mono text-foreground break-all">
        {path}
      </span>
    )
  }
  return (
    <span className="text-xs font-mono break-all">
      {pathParts.map((part, i) =>
        part.param ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: <>
          <span key={i} className="text-muted-foreground">
            {part.text}
          </span>
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: <>
          <span key={i} className="text-foreground">
            {part.text}
          </span>
        )
      )}
    </span>
  )
}

function CopyButton({ textToCopy }: { textToCopy: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={[
        'opacity-0 group-hover:opacity-100 transition-opacity',
        'text-[10px] font-mono px-2 py-0.5 rounded-md border',
        'hover:bg-muted/60',
        copied
          ? 'text-green-600 border-green-300 dark:text-green-400 dark:border-green-700'
          : 'text-muted-foreground border-border'
      ].join(' ')}
    >
      {copied ? 'copiado' : 'copiar'}
    </button>
  )
}

export default function EndpointsDocs() {
  return (
    <div className="space-y-3">
      {/* Base URL */}
      <div className="flex items-center gap-2.5 flex-wrap rounded-xl border border-border/60 bg-muted/30 px-4 py-2.5">
        <span className="text-[10px] font-mono font-medium uppercase tracking-widest text-muted-foreground">
          Base URL
        </span>
        <span className="text-xs font-mono text-foreground">
          https://rctm-api.casamarketapp.com
        </span>
      </div>

      {/* Groups */}
      {ENDPOINTS.map(({ group, items }) => (
        <div
          key={group}
          className="rounded-xl border border-border/60 bg-card overflow-hidden"
        >
          {/* Group label */}
          <div className="px-4 pt-3 pb-1.5 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
            {group}
          </div>

          <div className="divide-y divide-border/50">
            {items.map(ep => (
              <div
                key={ep.path + ep.method}
                className="group px-4 py-3 space-y-1.5 hover:bg-muted/20 transition-colors"
              >
                {/* Method + path + copy */}
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={[
                      'inline-flex items-center justify-center text-[10px] font-mono font-medium',
                      'px-1.5 py-0.5 rounded min-w-[42px]',
                      METHOD_STYLES[ep.method] ?? ''
                    ].join(' ')}
                  >
                    {ep.method}
                  </span>
                  <PathDisplay path={ep.path} pathParts={ep.pathParts} />
                  <CopyButton textToCopy={ep.copyPath} />
                </div>

                {/* Description */}
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {ep.desc}
                </p>

                {/* Example + response codes + tags */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {ep.example && (
                    <code className="text-[11px] font-mono bg-muted/60 px-2 py-1 rounded-md text-muted-foreground border border-border/40 break-all">
                      {ep.example}
                    </code>
                  )}
                  {ep.responses.map(r => (
                    <span
                      key={r}
                      className={[
                        'text-[10px] font-mono px-1.5 py-0.5 rounded',
                        getResponseStyle(r)
                      ].join(' ')}
                    >
                      {r}
                    </span>
                  ))}
                  {ep.tags.map(t => (
                    <span
                      key={t}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground border border-border/40"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
