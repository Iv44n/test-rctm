import { useCallback, useEffect } from 'react'
import type { NavigateOptions, To } from 'react-router-dom'
import { useLocation, useNavigate } from 'react-router-dom'

let navigationIndex = 0

export function useRouter() {
  const navigate = useNavigate()
  const location = useLocation()

  // biome-ignore lint/correctness/useExhaustiveDependencies: <>
  useEffect(() => {
    navigationIndex++
  }, [location.key])

  const canGoBack = navigationIndex > 1

  const push = useCallback(
    (to: To, options?: Omit<NavigateOptions, 'replace'>) =>
      navigate(to, options),
    [navigate]
  )

  const replace = useCallback(
    (to: To, options?: Omit<NavigateOptions, 'replace'>) =>
      navigate(to, { ...options, replace: true }),
    [navigate]
  )

  const back = useCallback(
    (fallback?: To) => {
      if (navigationIndex > 1) {
        navigate(-1)
      } else if (fallback) {
        navigate(fallback, { replace: true })
      }
    },
    [navigate]
  )

  return { push, replace, back, canGoBack }
}
