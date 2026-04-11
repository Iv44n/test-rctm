import { Copy, Key, Plus, Trash, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  useApiKeys,
  useCreateApiKey,
  useDeleteApiKey
} from '@/hooks/useApiKeys'

export default function ApiKeysPage() {
  const { data, isLoading } = useApiKeys()
  const { createApiKey, isCreatingApiKey, createdApiKey } = useCreateApiKey()
  const { deleteApiKey, isDeletingApiKey } = useDeleteApiKey()

  const [generatedKey, setGeneratedKey] = useState<string | null>(null)
  const [keyName, setKeyName] = useState('')

  useEffect(() => {
    if (createdApiKey?.key) {
      setGeneratedKey(createdApiKey.key)
    }
  }, [createdApiKey])

  const handleGenerate = () => {
    if (!keyName.trim()) {
      toast.info('Ingresa un nombre para la API Key')
      return
    }
    createApiKey(keyName)
    setKeyName('')
  }

  const copyToClipboard = async () => {
    if (!generatedKey) return
    await navigator.clipboard.writeText(generatedKey)
    toast.success('API Key copiada al portapapeles')
  }

  return (
    <div className="space-y-4">
      {/* Info header */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="p-4 sm:p-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <Zap className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">Claves API</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Genera y administra claves para autenticar solicitudes desde
              servicios externos.
            </p>
          </div>
        </div>
      </div>

      {/* Aviso */}
      <div className="flex items-start gap-2 rounded-lg border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
        <Key className="h-3.5 w-3.5 mt-0.5 shrink-0" />
        <span>
          La clave solo se muestra una vez al generarla. Guárdala en un lugar
          seguro.
        </span>
      </div>

      {/* Crear nueva clave */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b flex items-center gap-2">
          <Plus className="h-3.5 w-3.5 text-muted-foreground" />
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Nueva clave
          </p>
        </div>

        <div className="px-4 sm:px-5 py-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              value={keyName}
              onChange={e => setKeyName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') handleGenerate()
              }}
              placeholder="Ej: Servidor Producción"
              className="flex-1"
            />
            <Button
              onClick={handleGenerate}
              disabled={isCreatingApiKey}
              className="w-full sm:w-auto"
            >
              {isCreatingApiKey ? 'Generando...' : 'Generar clave'}
            </Button>
          </div>

          {/* Clave generada */}
          {generatedKey && (
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Badge className="bg-emerald-600 text-white hover:bg-emerald-600 text-xs">
                  Clave generada — cópiala ahora
                </Badge>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={copyToClipboard}
                  className="h-7 gap-1.5 text-xs"
                >
                  <Copy className="h-3 w-3" /> Copiar
                </Button>
              </div>
              <code className="block text-xs break-all font-mono bg-background px-3 py-2.5 rounded-lg border">
                {generatedKey}
              </code>
            </div>
          )}
        </div>
      </div>

      {/* Lista de claves */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b flex items-center gap-2">
          <Key className="h-3.5 w-3.5 text-muted-foreground" />
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Claves existentes
          </p>
        </div>

        {isLoading ? (
          <div className="px-4 sm:px-5 py-4 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: <>
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : !data || data.apiKeys.length === 0 ? (
          <div className="px-4 sm:px-5 py-8 text-center">
            <Key className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              No tienes claves API creadas.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {data.apiKeys.map(key => (
              <div
                key={key.id}
                className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-muted/30 transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-foreground">
                      {key.name ?? 'Sin nombre'}
                    </span>
                    <Badge
                      variant={key.enabled ? 'secondary' : 'destructive'}
                      className={
                        key.enabled
                          ? 'bg-green-500/10 text-green-600 border border-green-200 dark:border-green-800 text-xs'
                          : 'text-xs'
                      }
                    >
                      {key.enabled ? 'Activa' : 'Deshabilitada'}
                    </Badge>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground">
                    {key.prefix ?? '—'}••••••••
                  </p>
                  <p className="text-xs text-muted-foreground/60">
                    Creada el{' '}
                    {new Date(key.createdAt).toLocaleDateString('es-PE')}
                    {key.expiresAt && (
                      <>
                        {' '}
                        · Expira el{' '}
                        {new Date(key.expiresAt).toLocaleDateString('es-PE')}
                      </>
                    )}
                  </p>
                </div>
                <div className="flex gap-5">
                  <div className="text-xs text-muted-foreground text-right">
                    <span className="font-medium text-foreground">
                      {key.requestCount / 2}
                    </span>
                    <br />
                    solicitudes
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isDeletingApiKey}
                    onClick={() => deleteApiKey(key.id)}
                    className="h-7 gap-1.5 text-xs text-red-500 hover:text-red-600 bg-red-500/10 hover:bg-red-500/20"
                  >
                    <Trash className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
