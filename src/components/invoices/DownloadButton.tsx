import {
  ChevronDown,
  Download,
  FileJson,
  FileSpreadsheet,
  Loader2,
  Sheet
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { EXPORT_TYPE } from '@/lib/constants'
import { cn } from '@/lib/utils'

const StarSoftIcon = () => (
  <svg
    aria-label="StarSoft"
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
  >
    <rect width="16" height="16" rx="3" fill="#ede9fe" />
    <path
      d="M8 3l1.2 2.6 2.8.4-2 2 .5 2.8L8 9.5l-2.5 1.3.5-2.8-2-2 2.8-.4z"
      fill="#7c3aed"
      opacity="0.9"
    />
  </svg>
)

const formats = [
  {
    id: EXPORT_TYPE.JSON,
    label: 'JSON',
    description: 'Datos estructurados',
    icon: FileJson
  },
  {
    id: EXPORT_TYPE.CSV,
    label: 'CSV',
    description: 'Compatible con Excel',
    icon: Sheet
  },
  {
    id: EXPORT_TYPE.XLSX,
    label: 'Excel',
    description: 'Hoja de cálculo .xlsx',
    icon: FileSpreadsheet
  },
  {
    id: EXPORT_TYPE.STARSOFT,
    label: 'StarSoft',
    description: 'Documentos para StarSoft',
    icon: StarSoftIcon
  }
]

export function DownloadButton({
  onDownload
}: {
  onDownload: (format: EXPORT_TYPE) => Promise<void> | void
}) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSelect = async (formatId: EXPORT_TYPE) => {
    setOpen(false)
    setLoading(formatId)
    try {
      await onDownload(formatId)
    } finally {
      setLoading(null)
    }
  }

  const activeFormat = formats.find(f => f.id === loading)

  return (
    <div ref={ref} className="relative inline-block z-10">
      <button
        type="button"
        onClick={() => !loading && setOpen(v => !v)}
        disabled={!!loading}
        className={cn(
          'flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-medium transition-all',
          'shadow-sm hover:shadow-md',
          loading
            ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed'
            : 'bg-white border-slate-200 text-slate-800 cursor-pointer hover:border-slate-300',
          open && 'ring-2 ring-blue-50 shadow-sm'
        )}
      >
        {loading ? (
          <Loader2 size={15} className="text-blue-500 animate-spin" />
        ) : (
          <Download size={15} className="text-blue-500" />
        )}

        <span>
          {loading ? `Exportando ${activeFormat?.label}…` : 'Exportar'}
        </span>

        {!loading && (
          <ChevronDown
            size={13}
            className={cn(
              'text-slate-400 transition-transform duration-200',
              open && 'rotate-180'
            )}
          />
        )}
      </button>

      {open && (
        <div className="absolute top-[calc(100%+6px)] right-0 min-w-[204px] bg-white border border-slate-200 rounded-xl shadow-xl animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="p-1.5 z-50">
            {formats.map(({ id, label, description, icon: Icon }) => (
              <button
                type="button"
                key={id}
                onClick={() => handleSelect(id)}
                className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-md hover:bg-slate-50 transition-colors text-left"
              >
                <Icon
                  size={16}
                  className="text-blue-500 shrink-0"
                  strokeWidth={1.8}
                />
                <span>
                  <span className="block text-[13px] font-semibold text-slate-900">
                    {label}
                  </span>
                  <span className="block text-[11px] text-slate-400 mt-px">
                    {description}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
