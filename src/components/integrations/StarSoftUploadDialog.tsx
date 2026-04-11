import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileBox,
  FileSpreadsheet,
  Loader2,
  Upload,
  X
} from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import { useConfigFiles, useDownloadConfigFile } from '@/hooks/useStarSoft'
import { cn } from '@/lib/utils'
import { startSoftIntegrationService } from '@/services/integrations/star-soft.service'

const schema = z.object({
  accountPlan: z.instanceof(File, { message: 'Selecciona un archivo' }),
  costCenters: z.instanceof(File, { message: 'Selecciona un archivo' })
})

export type FormValues = z.infer<typeof schema>

const FIELDS = [
  { name: 'accountPlan', label: 'Plan de cuentas' },
  { name: 'costCenters', label: 'Centros de costo' }
] as const

function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return '0 Bytes'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${Number.parseFloat((bytes / k ** i).toFixed(dm))} ${sizes[i]}`
}

export default function StarSoftUploadDialog({
  onClose
}: {
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const { data: configFiles, isLoading: isLoadingFiles } = useConfigFiles()
  const { mutate: downloadFile, isPending: isDownloading } =
    useDownloadConfigFile()

  const hasFiles = configFiles && configFiles.length > 0
  const [view, setView] = useState<'list' | 'upload' | 'success'>(
    hasFiles ? 'list' : 'upload'
  )

  const { control, handleSubmit, reset } = useForm<FormValues>({
    resolver: zodResolver(schema)
  })

  const {
    mutate,
    isPending,
    data: uploadResult
  } = useMutation({
    mutationFn: startSoftIntegrationService.uploadPlan,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] })
      queryClient.invalidateQueries({ queryKey: ['starsoft-config-files'] })
      setView('success')
    }
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border bg-white shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-4 bg-gray-50/50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border bg-white text-xs font-bold text-blue-600 shadow-sm">
              SS
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Configuración StarSoft
              </p>
              <p className="text-xs text-gray-500">
                Archivos base de integración
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
          >
            <X className="h-4 w-4 text-gray-500" />
          </button>
        </div>

        {/* Navigation Tabs */}
        {view !== 'success' && (hasFiles || view === 'list') && (
          <div className="flex px-5 pt-3 border-b border-gray-100">
            <button
              type="button"
              onClick={() => setView('list')}
              className={cn(
                'pb-3 text-sm font-medium px-1 mr-6 transition-colors border-b-2',
                view === 'list'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              )}
            >
              Archivos actuales
            </button>
            <button
              type="button"
              onClick={() => {
                reset()
                setView('upload')
              }}
              className={cn(
                'pb-3 text-sm font-medium px-1 transition-colors border-b-2',
                view === 'upload'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              )}
            >
              Subir nueva versión
            </button>
          </div>
        )}

        <div className="overflow-y-auto p-5">
          {view === 'list' && (
            <div className="space-y-4">
              {isLoadingFiles ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3 text-gray-400">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <p className="text-sm">Cargando archivos...</p>
                </div>
              ) : !configFiles || configFiles.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3 text-gray-400 text-center">
                  <FileBox className="h-10 w-10 stroke-1 text-gray-300" />
                  <div>
                    <p className="text-sm font-medium text-gray-600">
                      No hay archivos configurados
                    </p>
                    <p className="text-xs">
                      Sube tus archivos para comenzar la sincronización.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setView('upload')}
                    className="mt-2 text-sm font-medium text-blue-600 bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100"
                  >
                    Subir archivos
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {configFiles.map(file => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between p-3 border rounded-xl bg-gray-50/50 hover:bg-gray-50 transition-colors group"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-emerald-100 text-emerald-600 rounded-lg">
                          <FileSpreadsheet className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p
                            className="text-sm font-medium text-gray-900 truncate"
                            title={file.displayName}
                          >
                            {file.displayName}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5">
                            <span className="font-medium px-1.5 py-0.5 bg-gray-200 rounded-md">
                              {file.integrationFileType ===
                              'STARSOFT_CHART_ACCOUNTS'
                                ? 'Plan de cuentas'
                                : 'Centros de costo'}
                            </span>
                            <span>{formatBytes(file.fileSize)}</span>
                            <span>•</span>
                            <span>
                              {format(
                                new Date(file.uploadedAt),
                                'dd/MM/yyyy HH:mm'
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadFile(file.id)}
                        disabled={isDownloading}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors ml-2 shrink-0"
                        title="Descargar archivo"
                      >
                        {isDownloading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Download className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  ))}

                  <div className="bg-blue-50 rounded-lg p-3 mt-4 border border-blue-100 flex gap-2">
                    <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-blue-800">
                      Tus archivos de configuración están listos. El sistema
                      está sincronizando información.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {view === 'upload' && (
            <form
              onSubmit={handleSubmit(data => mutate(data))}
              className="space-y-4"
            >
              {hasFiles && (
                <div className="bg-amber-50 rounded-lg p-3 border border-amber-100 mb-4">
                  <p className="text-xs text-amber-800 font-medium">
                    Nota: Al subir una nueva versión, los archivos actuales
                    serán reemplazados.
                  </p>
                </div>
              )}

              {FIELDS.map(({ name, label }) => (
                <Controller
                  key={name}
                  control={control}
                  name={name}
                  render={({ field, fieldState }) => (
                    <div className="space-y-1.5">
                      <label
                        htmlFor={name}
                        className="text-xs font-semibold text-gray-700"
                      >
                        {label} <span className="text-red-500">*</span>
                      </label>
                      <label
                        className={cn(
                          'flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-all',
                          fieldState.error
                            ? 'border-red-300 bg-red-50/50 hover:bg-red-50'
                            : field.value
                              ? 'border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50'
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50',
                          'group'
                        )}
                      >
                        <div
                          className={cn(
                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                            field.value
                              ? 'bg-emerald-200/50 text-emerald-700'
                              : 'bg-gray-100 text-gray-500 group-hover:bg-gray-200'
                          )}
                        >
                          {field.value ? (
                            <FileSpreadsheet className="h-4 w-4" />
                          ) : (
                            <Upload className="h-4 w-4" />
                          )}
                        </div>
                        <span
                          className={cn(
                            'text-sm truncate flex-1',
                            field.value
                              ? 'text-emerald-900 font-medium'
                              : 'text-gray-500'
                          )}
                        >
                          {field.value
                            ? field.value.name
                            : 'Seleccionar archivo (.xls, .xlsx)'}
                        </span>
                        {field.value && (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                        )}
                        <input
                          type="file"
                          accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                          className="hidden"
                          onChange={e => field.onChange(e.target.files?.[0])}
                        />
                      </label>
                      {fieldState.error && (
                        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                          <X className="h-3 w-3" /> {fieldState.error.message}
                        </p>
                      )}
                    </div>
                  )}
                />
              ))}

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow-md disabled:opacity-60 disabled:hover:shadow-sm"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" /> Procesando e
                      importando...
                    </>
                  ) : (
                    'Guardar configuración'
                  )}
                </button>
              </div>
            </form>
          )}

          {view === 'success' && uploadResult && (
            <div className="space-y-4">
              <div className="flex flex-col items-center justify-center p-6 text-center space-y-3">
                <div className="h-12 w-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Archivos importados
                </h3>
                <p className="text-sm text-gray-500">
                  La sincronización se completó. Revisa el resumen de los datos
                  actualizados.
                </p>
              </div>

              <div className="space-y-3 bg-gray-50 rounded-xl p-4 border border-gray-100">
                {/* Account Plan Result */}
                <div className="bg-white rounded-lg p-3 border shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <FileSpreadsheet className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-900">
                      Plan de cuentas
                    </span>
                  </div>
                  {uploadResult.accountPlan.success ? (
                    <div className="flex items-center gap-4 text-xs text-emerald-700">
                      <span>
                        <span className="font-semibold">
                          {uploadResult.accountPlan.inserted}
                        </span>{' '}
                        insertados
                      </span>
                      <span>
                        <span className="font-semibold">
                          {uploadResult.accountPlan.updated}
                        </span>{' '}
                        actualizados
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{uploadResult.accountPlan.error}</span>
                    </div>
                  )}
                </div>

                {/* Cost Centers Result */}
                <div className="bg-white rounded-lg p-3 border shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <FileSpreadsheet className="h-4 w-4 text-gray-500" />
                    <span className="text-sm font-medium text-gray-900">
                      Centros de costo
                    </span>
                  </div>
                  {uploadResult.costCenters.success ? (
                    <div className="flex items-center gap-4 text-xs text-emerald-700">
                      <span>
                        <span className="font-semibold">
                          {uploadResult.costCenters.inserted}
                        </span>{' '}
                        insertados
                      </span>
                      <span>
                        <span className="font-semibold">
                          {uploadResult.costCenters.updated}
                        </span>{' '}
                        actualizados
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-red-600">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>{uploadResult.costCenters.error}</span>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setView('list')}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-4 py-3 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-200"
              >
                Continuar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
