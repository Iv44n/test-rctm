import { Download, FileArchive, Loader2 } from 'lucide-react'
import { useState } from 'react'
import {
  type InvoiceWithDetails,
  invoiceService
} from '@/services/invoice.service'
import { Button } from '../ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'

export function InvoiceFiles({
  files,
  invoiceId
}: {
  files: InvoiceWithDetails['invoiceFiles']
  invoiceId: number
}) {
  const [loadingId, setLoadingId] = useState<number | null>(null)

  const fileConfig: Record<
    string,
    { label: string; variant: 'default' | 'outline' | 'secondary' }
  > = {
    xml: { label: 'XML', variant: 'outline' },
    cdr: { label: 'CDR', variant: 'secondary' },
    pdf: { label: 'PDF', variant: 'default' }
  }

  const handleDownload = async (fileId: number, fileName: string) => {
    setLoadingId(fileId)
    try {
      const { url } = await invoiceService.getFileDownloadUrl(invoiceId, fileId)
      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      a.click()
    } catch {
      console.error('Error al descargar archivo')
    } finally {
      setLoadingId(null)
    }
  }

  if (!files?.length) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <FileArchive className="h-5 w-5" />
          Archivos
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-3">
          {files.map(file => {
            const config = fileConfig[file.sunatFileType] ?? {
              label: file.sunatFileType.toUpperCase(),
              variant: 'outline'
            }
            const isLoading = loadingId === file.id

            return (
              <Button
                key={file.id}
                variant={config.variant}
                size="sm"
                disabled={isLoading}
                onClick={() => handleDownload(file.id, file.fileName)}
                className="gap-2"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                {config.label}
                <span className="text-xs text-muted-foreground font-mono hidden sm:inline">
                  {file.fileName.split('-').slice(-1)[0]}
                </span>
              </Button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
