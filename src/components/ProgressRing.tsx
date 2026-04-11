export default function ProgressRing({
  value,
  max,
  complete
}: {
  value: number
  max: number
  complete: boolean
}) {
  const pct = max === 0 ? 0 : value / max
  return (
    <svg
      aria-label="Progreso"
      viewBox="0 0 36 36"
      className="w-10 h-10 -rotate-90"
    >
      <circle
        cx="18"
        cy="18"
        r="14"
        fill="none"
        stroke="hsl(var(--border))"
        strokeWidth="3"
      />
      <circle
        cx="18"
        cy="18"
        r="14"
        fill="none"
        stroke={complete ? 'hsl(var(--success))' : 'hsl(var(--primary))'}
        strokeWidth="3"
        strokeDasharray={`${pct * 87.96} 87.96`}
        strokeLinecap="round"
        className="transition-all duration-500"
      />
    </svg>
  )
}
