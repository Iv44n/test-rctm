const RESIDENCE_STATES = [
  { color: '#16a34a', label: 'Habido / Activo' },
  { color: '#ea580c', label: 'Suspensión temporal' },
  { color: '#2563eb', label: 'Pendiente / Por verificar' },
  { color: '#dc2626', label: 'No hallado' },
  { color: '#7f1d1d', label: 'No habido' },
  { color: '#6b7280', label: 'No aplicable' }
] as const

export function ResidenceLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <span className="text-[0.7rem] font-semibold uppercase tracking-widest text-muted-foreground/60 shrink-0">
        Condición domicilio
      </span>
      {RESIDENCE_STATES.map(({ color, label }) => (
        <span key={label} className="flex items-center gap-1.5">
          <span
            className="inline-block w-2 h-2 rounded-full shrink-0 ring-1 ring-white dark:ring-zinc-900"
            style={{ backgroundColor: color }}
          />
          <span className="text-[0.7rem] text-muted-foreground">{label}</span>
        </span>
      ))}
    </div>
  )
}
