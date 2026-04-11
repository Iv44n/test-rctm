import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { ZodType } from 'zod'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDecimal(value: string | number): string {
  let str = Number(value).toFixed(4)

  while (str.endsWith('0') && str.split('.')[1].length > 2) {
    str = str.slice(0, -1)
  }

  return str
}

export function formatDate(d: Date) {
  return d.toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

export function parseSearchParams<T>(
  searchParams: URLSearchParams,
  schema: ZodType<T>
) {
  const raw = Object.fromEntries(searchParams.entries())
  return schema.safeParse(raw)
}
