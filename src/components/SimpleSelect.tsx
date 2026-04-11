import { cn } from '@/lib/utils'

export default function SimpleSelect<T extends string>({
  value,
  options,
  onChange,
  placeholder = 'Seleccionar…'
}: {
  value: T | null
  options: readonly T[]
  onChange: (v: T) => void
  placeholder?: string
}) {
  return (
    <select
      value={value ?? ''}
      onChange={e => onChange(e.target.value as T)}
      className={cn(
        'text-xs rounded-md border px-2 py-1.5 outline-none transition-all cursor-pointer appearance-none',
        'hover:border-border focus:border-ring focus:ring-2 focus:ring-ring/10',
        value
          ? 'border-border bg-card text-foreground'
          : 'border-dashed border-input bg-transparent text-muted-foreground'
      )}
    >
      {!value && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map(o => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  )
}
