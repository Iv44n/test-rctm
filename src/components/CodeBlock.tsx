import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

function CodeBlock({
  code,
  language = 'bash'
}: {
  code: string
  language?: string
}) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div className="rounded-2xl overflow-hidden border border-border/50 bg-zinc-950 dark:bg-zinc-900">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
        <div className="flex gap-1.5">
          <span className="h-3 w-3 rounded-full bg-red-500/70" />
          <span className="h-3 w-3 rounded-full bg-yellow-500/70" />
          <span className="h-3 w-3 rounded-full bg-green-500/70" />
        </div>
        <span className="text-xs text-white/30 font-mono">{language}</span>
        <button
          type="button"
          onClick={copy}
          className="flex items-center gap-1 text-xs text-white/40 hover:text-white/80 transition-colors"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-green-400" />
              <span className="text-green-400">Copiado</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              Copiar
            </>
          )}
        </button>
      </div>
      <pre className="px-5 py-4 text-xs font-mono text-white/80 overflow-x-auto leading-relaxed">
        {code}
      </pre>
    </div>
  )
}

export default CodeBlock
