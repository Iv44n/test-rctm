import { cn } from '@/lib/utils'

function Method({ m }: { m: 'GET' | 'POST' | 'DELETE' }) {
  const s = {
    GET: 'bg-sky-500/10 text-sky-500 ring-1 ring-sky-500/20',
    POST: 'bg-emerald-500/10 text-emerald-500 ring-1 ring-emerald-500/20',
    DELETE: 'bg-rose-500/10 text-rose-500 ring-1 ring-rose-500/20'
  }
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-mono font-semibold',
        s[m]
      )}
    >
      {m}
    </span>
  )
}

export default Method
